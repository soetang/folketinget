// Run with python3 test/run.py --timeout 420 -- node test/mobile-stress.mjs
// Test the built site, including the production animation loop and real WebGL.
// SwiftShader stresses throughput, not the memory limit of a specific phone.
/* global document, window */
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

function observe(){
  const stats={frames:0,lost:0,restored:0,peakTouches:0}
  const active=new Set()
  window.stats=stats
  document.addEventListener('pointerdown',e=>{
    active.add(e.pointerId)
    stats.peakTouches=Math.max(stats.peakTouches,active.size)
  },true)
  for(const name of ['pointerup','pointercancel']){
    document.addEventListener(name,e=>active.delete(e.pointerId),true)
  }
  document.addEventListener('webglcontextlost',()=>stats.lost++,true)
  document.addEventListener('webglcontextrestored',()=>stats.restored++,true)
  function count(){
    if(document.getElementById('loading')?.hidden)stats.frames++
    globalThis.requestAnimationFrame(count)
  }
  globalThis.requestAnimationFrame(count)
}

async function serve(page){
  const files=new Map()
  for(const file of ['index.html','bundle.js','load-error.js','assets/horse.glb']){
    files.set('/'+file,await readFile('docs/'+file))
  }
  await page.route('**/*',route=>{
    const url=new URL(route.request().url()),body=files.get(url.pathname)
    if(url.origin!=='http://walk.local'||!body)return route.abort()
    const contentType=url.pathname.endsWith('.html')?'text/html':
      url.pathname.endsWith('.js')?'text/javascript':'model/gltf-binary'
    return route.fulfill({body,contentType})
  })
  await page.addInitScript(observe)
}

async function sample(page,label){
  const state=await page.evaluate(async ()=>{
    // Sample after the game tick, before the drawing buffer is discarded.
    await new Promise(resolve=>globalThis.requestAnimationFrame(resolve))
    const canvas=document.querySelector('canvas[data-position]')
    const gl=canvas.getContext('webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    const line=new Uint8Array(canvas.width*4)
    gl.readPixels(0,canvas.height>>1,canvas.width,1,gl.RGBA,gl.UNSIGNED_BYTE,line)
    const colors=new Set(new Uint32Array(line.buffer)).size
    return {...window.stats,colors,position:canvas.dataset.position,time:Math.round(globalThis.performance.now()),
      size:[canvas.width,canvas.height],renderer:info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      error:gl.getError(),lostNow:gl.isContextLost()}
  })
  console.log(label,state)
  assert.equal(state.error,0)
  assert.equal(state.lostNow,false)
  assert.ok(state.colors>1,'Uniform scanline: check for blank scene')
  return state
}

async function frames(page,n){
  const start=await page.evaluate(()=>window.stats.frames)
  await page.waitForFunction(end=>window.stats.frames>=end,start+n)
}

async function thumbs(page){
  const session=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const rect=await page.locator('#stick').boundingBox()
  const left={id:1,x:rect.x+rect.width/2,y:rect.y+rect.height/2}
  const right={id:2,x:295,y:312}
  await send('touchStart',left)
  await send('touchStart',left,right)
  for(const x of [248,158,89,210,295]){
    await send('touchMove',{...left,y:left.y-48},{...right,x})
    await frames(page,2)
  }
  await send('touchEnd')
  await session.detach()
  await frames(page,2)
}

async function interrupt(page){
  await page.keyboard.down('w')
  await frames(page,2)
  const before=await page.evaluate(async()=>{
    await new Promise(resolve=>globalThis.requestAnimationFrame(resolve))
    const c=document.querySelector('canvas[data-position]'),gl=c.getContext('webgl2')
    const held=c.dataset.position
    window.lose=gl.getExtension('WEBGL_lose_context')
    window.lose.loseContext()
    return held
  })
  await page.waitForFunction(()=>window.stats.lost===1)
  await frames(page,6)
  const after=await page.locator('canvas[data-position]').getAttribute('data-position')
  console.log('while lost',before,after)
  await page.keyboard.up('w')
  await page.evaluate(()=>window.lose.restoreContext())
  await page.waitForFunction(()=>window.stats.restored===1)
  await frames(page,4)
  const restored=await sample(page,'forced recovery')
  assert.equal(after,before,'Walk continued while the canvas was unavailable')
  assert.equal(restored.position,before,'Restoration displaced the walker')
  assert.equal(restored.lost,1)
  assert.equal(restored.restored,1)
  return restored
}

async function run(browser){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  page.setDefaultTimeout(150000)
  let loads=0
  const errors=[]
  page.on('load',()=>loads++)
  page.on('crash',()=>console.error('Renderer process crashed'))
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
  await serve(page)
  await page.goto('http://walk.local/index.html#kongeporten',{waitUntil:'commit'})
  await page.waitForFunction(()=>window.stats.frames>=2)
  const start=await sample(page,'ready')
  assert.match(start.renderer,/SwiftShader/i)
  const restored=await interrupt(page)
  assert.notEqual(start.position,restored.position)
  await thumbs(page)
  const moved=await sample(page,'two thumbs')
  assert.notEqual(moved.position,restored.position)
  assert.equal(moved.peakTouches,2)
  assert.equal(moved.lost,1)
  assert.deepEqual(errors,[])
  assert.equal(loads,1)
}

const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{await run(browser)}finally{await browser.close()}
