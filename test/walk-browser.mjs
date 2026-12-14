import assert from 'node:assert/strict'
import { join } from 'node:path'

// Observe the built page's WebGL calls, without replacing the renderer or
// relying on names in the minified bundle. Three caches unchanged uniforms.
function observeGL() {
  const proto = WebGL2RenderingContext.prototype
  const views = new WeakSet()
  const modelViews = new WeakSet()
  let camera, calls = 0, hdrSamples = 0, lost = false
  addEventListener('webglcontextlost', () => {
    lost = true
    console.error('WebGL context lost')
  }, true)
  const find = proto.getUniformLocation
  proto.getUniformLocation = function(program, name) {
    const location = find.call(this, program, name)
    if (location && name === 'viewMatrix') views.add(location)
    if (location && name === 'modelViewMatrix') modelViews.add(location)
    return location
  }
  // Only modelViewMatrix is active for some indoor materials. For those
  // rooms use their static model-to-world transform, including the half
  // turn of the red corridor. Never use a destination's expected camera.
  // Origin followed by cosine and sine of the rotation about Y.
  const world = [0,0,0,1,0]
  const vandrehallen = [41,8.4,-18.5,0,-1]
  const rooms = {
    '#landstingssalen':[41,8.4,35,1,0],
    '#den-roede-gang':[45.45,0,10.62,-1,0],
    '#logens-foyer':[41,8.4,-55,1,0],
    '#statsministerportraetter':vandrehallen,
    '#laesepulten':vandrehallen,
    '#samtalevaerelset':vandrehallen,
    '#laesevaerelserne':vandrehallen,
    '#landstingets-laesesal':vandrehallen,
  }
  const upload = proto.uniformMatrix4fv
  proto.uniformMatrix4fv = function(location, transpose, m) {
    if (views.has(location)) recordCamera(this.canvas, m, world)
    else if (modelViews.has(location)) {
      const room = rooms[window.location.hash]
      if (room) recordCamera(this.canvas, m, room)
    }
    return upload.apply(this, arguments)
  }

  function recordCamera(canvas, m, [ox,oy,oz,c,s]) {
    if (!canvas.dataset.position) return
    // Inverse rigid transform. Ignore shadow cameras; the walk supplies
    // its own horizontal position to centimetre precision.
    const axis = i => -(m[i]*m[12] + m[i+1]*m[13] + m[i+2]*m[14])
    const [x,z] = canvas.dataset.position.split(',').map(Number)
    const eyeX = ox+c*axis(0)+s*axis(8), eyeZ = oz+c*axis(8)-s*axis(0)
    if (Math.hypot(eyeX-x, eyeZ-z) < .01) {
      camera = { x:eyeX, y:oy+axis(4), z:eyeZ,
        yaw:Math.atan2(c*m[2]+s*m[10],c*m[10]-s*m[2]), pitch:-Math.asin(m[6]) }
    }
  }
  const storage = proto.renderbufferStorageMultisample
  proto.renderbufferStorageMultisample = function(target, samples, format) {
    if (format === this.RGBA16F) hdrSamples = samples
    return storage.apply(this, arguments)
  }
  for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
    const draw = proto[name]
    proto[name] = function() {
      calls++
      return draw.apply(this, arguments)
    }
  }
  window.walkSample = () => {
    const canvas = document.querySelector('body > canvas')
    const gl = canvas.getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      camera, position:canvas.dataset.position, area:document.querySelector('#area').textContent,
      hash:location.hash, held:document.querySelector('#stick')?.classList.contains('held') ?? false,
      gl:{
        renderer:gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
        width:gl.drawingBufferWidth, height:gl.drawingBufferHeight,
        antialias:gl.getContextAttributes()?.antialias, hdrSamples, calls,
        lost:lost || gl.isContextLost(), error:gl.getError(),
      },
    }
  }
}

export async function walk(context, origin, suite, directory, run) {
  const { errors } = run
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === origin) return route.continue()
    errors.push(`Blocked external request: ${url}`)
    return route.abort()
  })
  await context.addInitScript(observeGL)
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('crash', () => errors.push('Page crashed'))
  page.on('response', r => { if (!r.ok()) errors.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', r => errors.push(`${r.failure()?.errorText} ${r.url()}`))

  const mobile = run.device === 'mobile'
  const start = suite === 'doors' ? '#forhallen' : mobile ? '#folketingssalen' : ''
  await page.goto(origin+'/'+start, { waitUntil:'load' })
  assert.equal(errors.length, 0, 'Page failed to load')
  await page.waitForFunction(() => document.querySelector('#loading')?.hidden)
  const $ = selector => page.locator(selector)
  const activate = locator => mobile ? locator.tap() : locator.click()
  const frames = count => page.evaluate(async count => {
    while (count-- > 0) await new Promise(requestAnimationFrame)
  }, count)

  async function sample(name, screenshot=false) {
    const view = await page.evaluate(() => window.walkSample())
    const { camera, gl, position } = view
    run.views.push({ name, ...view })
    assert(!gl.lost && !gl.error && gl.calls > 0, `WebGL failure at ${name}`)
    assert(camera && Object.values(camera).every(Number.isFinite), `No camera at ${name}`)
    const [x,z] = position.split(',').map(Number)
    assert(Math.hypot(camera.x-x,camera.z-z) < .01, `Stale view matrix at ${name}`)
    if (screenshot) {
      const file = `${run.device}-${name}.png`
      await page.screenshot({ path:join(directory,file) })
      run.views.at(-1).screenshot = file
    }
    assert.equal(errors.length, 0, `Page errors at ${name}`)
    return view
  }

  async function map(open) {
    await activate($(open ? '#maptoggle' : '#dismiss'))
    await $('#atlas').waitFor({ state:open ? 'visible' : 'hidden' })
    assert.equal(await $('#maptoggle').getAttribute('aria-expanded'), String(open))
    if (mobile) assert.equal(await $('#stick').isVisible(), !open)
    if (open) assert(await $('#chart svg').isVisible(), 'Empty map')
  }

  async function visit(name) {
    await map(true)
    await activate($('#destinations').getByRole('button', { name, exact:true }))
    await $('#atlas').waitFor({ state:'hidden' })
    await frames(2)
    assert.equal(await $('#destinations [aria-current="location"]').textContent(), name)
  }

  async function movementUI() {
    // The accessible pad stays in the DOM, clipped to 1px until focused.
    // Playwright's isVisible() alone would count it as a second control.
    const pad = await page.evaluate(() => {
      const rect = document.getElementById('pad')?.getBoundingClientRect()
      return !!rect && rect.width > 1 && rect.height > 1
    })
    const keys = await $('footer span:first-child kbd:visible').allTextContents()
    return { stick:await $('#stick').isVisible(), pad, keys:keys.join('') }
  }

  async function touchAndLook() {
    // CDP retains both touch ids during the look gesture. Two synthetic
    // mouse drags would not test pointer capture or concurrent movement.
    const ring = await $('#stick').boundingBox()
    assert(ring && ring.width > 100, 'Missing joystick')
    const cdp = await context.newCDPSession(page)
    const send = (type,...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    const centre = { id:1, x:ring.x+ring.width/2, y:ring.y+ring.height/2 }
    const forward = { ...centre, y:centre.y-ring.width*.29 }
    await send('touchStart', centre)
    await send('touchMove', forward)
    await page.waitForFunction(() => +document.querySelector('body > canvas').dataset.position.split(',')[1] < -64.18)
    await send('touchStart', forward, { id:2, x:305, y:300 })
    const beforeLook = +(await $('body > canvas').getAttribute('data-position')).split(',')[1]
    await send('touchMove', forward, { id:2, x:261, y:329 })
    await frames(2)
    const moving = await sample('stick-and-look')
    await send('touchEnd')
    assert(moving.held && moving.camera.z < beforeLook-.005, 'Stick stopped during look')
    assert(moving.camera.yaw > .04 && moving.camera.pitch < -.015, 'Second touch failed to turn camera')

  }

  async function keyboardAndLook() {
    await page.keyboard.down('w')
    await page.waitForFunction(() => +document.querySelector('body > canvas').dataset.position.split(',')[1] < 118.75)
    await page.keyboard.up('w')
    const { width, height } = run.viewport
    await page.mouse.move(width/2, height/2)
    await page.mouse.down()
    await page.mouse.move(width/2-60, height/2)
    await page.mouse.up()
  }

  async function smoke() {
    run.controls = await movementUI()
    assert.deepEqual(run.controls, { stick:mobile, pad:false, keys:mobile ? '' : 'WASD' })
    const initial = await sample(mobile ? 'folketingssalen' : 'ridebanen', true)
    assert.equal(initial.position, mobile ? '41.00,-64.10' : '0.00,119.00')
    assert.equal(initial.hash, start)
    if (mobile) await touchAndLook()
    else await keyboardAndLook()
    await frames(2)
    const released = await sample('released')
    if (!mobile) assert(released.camera.yaw > .1, 'Canvas drag failed to turn camera')
    assert(!released.held && released.camera.z < initial.camera.z-.08, 'No forward movement')
    await frames(3)
    const stopped = await sample('stopped')
    assert(stopped.gl.calls > released.gl.calls, 'Rendering stalled')
    assert.equal(stopped.position, released.position, 'Still moving after release')
    await map(true)
    assert((await $('#destinations button').count()) >= 28, 'Missing map destinations')
    if (mobile) assert(await $('#destinations button').evaluateAll(buttons => buttons.every(button =>
      button.offsetWidth >= 44 && button.offsetHeight >= 44 &&
      button.scrollWidth <= button.clientWidth && button.scrollHeight <= button.clientHeight
    )), 'Small or overflowing map destination')
    await map(false)
    assert.deepEqual(await movementUI(), run.controls, 'Movement guide changed after closing map')
    assert.equal((await sample('map-closed')).position, stopped.position)
  }

  // The wheel queues up to two metres via the normal collision and layer
  // checks. Wait for each move by position, independent of GPU frame rate.
  async function wheel(axis, target, direction) {
    const { width, height } = run.viewport
    await page.mouse.move(width/2, height/2)
    let current = +(await $('body > canvas').getAttribute('data-position')).split(',')[axis]
    while (Math.abs(current-target) > .015) {
      const delta = Math.max(-2, Math.min(2, target-current))
      const next = current+delta
      // Chromium receives device pixels from Playwright but dispatches
      // CSS pixels to the canvas (half the delta on the 2x phone).
      await page.mouse.wheel(0, -direction*delta*run.deviceScaleFactor/.011)
      await page.waitForFunction(({axis,next}) => {
        const value = +document.querySelector('body > canvas').dataset.position.split(',')[axis]
        return Math.abs(value-next) <= .015
      }, {axis,next}, {timeout:30000})
      current = next
    }
  }

  async function turn(sign) {
    // 785 CSS pixels at the canvas's .004 radians/pixel, in three drags
    // short enough to work at phone width. Reverse to restore the pose.
    for (const distance of [260,260,265]) {
      const { width, height } = run.viewport
      await page.mouse.move(width/2+sign*distance/2, height/2-sign*7)
      await page.mouse.down()
      await page.mouse.move(width/2-sign*distance/2, height/2+sign*7)
      await page.mouse.up()
    }
    await frames(2)
  }

  async function doors() {
    if (suite === 'full') await visit('Forhallen')
    // Back through the east entrance onto the terrace, then walk in.
    await wheel(0,56,-1)
    assert((await sample('foyer-outside', true)).area.endsWith('Rigsdagsgården'))
    await wheel(0,53,-1)
    assert((await sample('foyer-inside', true)).area.endsWith('Forhallen'))

    await visit('Trappe til tilhørerpladserne')
    await turn(1)
    assert(Math.abs((await sample('visitor-exit', true)).camera.yaw) > 3, 'Expected to face the foyer')
    await wheel(1,-22.8,1)
    await turn(-1)
    assert((await sample('visitor-return', true)).area.endsWith('Forhallen'))
    await wheel(1,-27,-1)
    assert((await sample('visitor-reentry')).area.endsWith('Trappe til tilhørerpladserne'))

    await visit('Folketingssalen')
    await wheel(1,-59,-1)
    assert((await sample('chamber-door', true)).area.endsWith('Foyeren ved Folketingssalen'))
    await wheel(1,-63.5,-1)
    assert.equal((await sample('chamber-entry', true)).area, 'Du er her: Folketingssalen')
  }

  async function tour() {
    const names = await $('#destinations button').allTextContents()
    assert.equal(new Set(names).size, names.length)
    for (const name of names) {
      console.log(`  ${name}`)
      await visit(name)
      const view = await sample(name)
      const id = name.toLowerCase().replaceAll('æ','ae').replaceAll('ø','oe').replaceAll('å','aa').replaceAll(' ','-')
      assert.equal(view.hash, name === 'Ridebanen' ? '' : '#'+id)
      if (name === 'Statsministerportrætter') {
        await activate($('#portraitPrompt'))
        const viewer = $('#portraitViewer')
        const title = viewer.locator('h2')
        const first = await title.innerText()
        assert(first.length > 0)
        await activate(viewer.locator('[aria-label="Næste portræt"]'))
        assert.notEqual(await title.innerText(), first)
        await activate(viewer.locator('[aria-label="Forrige portræt"]'))
        assert.equal(await title.innerText(), first)
        await activate(viewer.locator('[aria-keyshortcuts="Escape"]'))
        await viewer.waitFor({ state:'hidden' })
        await $('#portraitPrompt').waitFor()
      }
      if (name === 'Paternoster') {
        await activate($('#enter'))
        await $('#enter').filter({ hasText:'På vej op' }).waitFor()
        await $('#enter').filter({ hasText:'Ned til stuen' }).waitFor()
        const exit = await sample('lift-exit')
        assert(Math.abs(exit.camera.y-view.camera.y-6) < .05, 'Lift failed to reach first floor')
      }
    }
  }

  if (suite !== 'doors') await smoke()
  if (suite !== 'smoke') await doors()
  if (suite === 'full') await tour()
  await sample('finish')
}
