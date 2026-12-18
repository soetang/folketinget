// In-memory host for the modular walk. No network, DOM library, graphics or clocks.
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../', import.meta.url))
const dir = join(root, 'src')
const html = readFileSync(join(root, 'docs/index.html'), 'utf8')

// Keep the actual scene construction (including every block(), member bound,
// lift cabin and lamp), controls, frame loop, and scene dispatch. Skip only
// visual work. Leave imports referenced so esbuild checks the module graph.
const sources = new Map()
function instrument(name) {
  const file = join(dir,name)
  sources.set(file,readFileSync(file,'utf8'))
  return (pattern, replacement) => {
    const source = sources.get(file)
    assert.equal(source.match(pattern)?.length, 1, `Expected one hook in ${name}: ${pattern}`)
    sources.set(file,source.replace(pattern, replacement))
  }
}

const statue = instrument('assets/sculptures/christian-ix.js')
statue(/new GLTFLoader\(\)\.load/g, `
GLTFLoader.prototype.load = url => { T.DefaultLoadingManager.itemStart(url); host.pending.push(url) }
$&`)
const geometry = instrument('render/geometry.js')
geometry(/draw\(el\.getContext\(['"]2d['"]\)\)/g, 'if (!host.fast) $&')
geometry(/\bskyCanvas\(\)/g, 'host.fast ? host.blank : $&')
geometry(/\btextureCanvas\(n\)/g, 'host.fast ? host.blank : $&')
const layers = instrument('render/layers.js')
layers(/^ updateOutdoorRounds\(p\)/gm, 'if (!host.fast) $&')
layers(/\bcullRoom\(C,/g, 'if (!host.fast || host.cull) $&')
layers(/for\(const root of movingRoots\.get\(scene\)\)/g, 'if (!host.fast) $&')

// The desk top is one indexed sweep: each strip of the profile contributes
// two triangles per writing place. The officers share one pad for seat and back.
const seating = instrument('chamber/seating.js')
seating(/obj\(pad,leather,x,y\+\.512/g, 'host.officerPad=pad; $&')
const desks = instrument('chamber/desks.js')
desks(/pos\.length=uv\.length=color\.length=index\.length=0/g,
  'host.deskTop=g; host.facesPerPlace=2*(section.length-1); $&')
desks(/deskRun\.submit\(\)/g, `$&
host.furniture={T,cushion,deskDisplay,deskTop:host.deskTop,facesPerPlace:host.facesPerPlace,
  officerPad:host.officerPad,metal:geometry.mat(iron),oak:chamberFinish.oak.map}`)

const art = instrument('assets/paintings/gallery-landscapes.js')
art(/export function\* landscapeSteps\(index\) \{/g, '$& if (host.fast) return host.blank')
const world = instrument('world.js')
world(/new T\.WebGLRenderer\(\{[^}]*\}\)/g, 'host.renderer')
world(/\bpmPortrait\(pmItems\[i\]\)/g, '(host.fast ? host.blank : $&)')
world(/walkers\.forEach\(/g, 'if (!host.fast) $&')
world(/$/g, `
host.app = {
  sun, canvas, time:()=>tm,
  doors: { T, arrival:royal.arrival, suite:royal.suite, speaker:actors.chamberSpeaker, camera: C, interior: rooms.interior, hall, visitor, ground, out, redHall, daylight },
  resize(width,height) {
    innerWidth = window.innerWidth = width
    innerHeight = window.innerHeight = height
    onresize()
  },
  furniture: {...host.furniture,hall},
  visit, valid, stops, movingObstacles,
  foyerWalkers(time) {
    return actors.movingRoots.get(ground).filter(root=>actors.bodyPose.has(root)).map(root=>{
      actors.bodyPose.get(root)(time,false)
      return root.position.clone().add(ground.position)
    })
  },
  linkHit(origin,direction,limit) {
    const ray = new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction).normalize(),0,limit)
    const facade = out.children.filter(o => o.isInstancedMesh && !o.material.transparent)
    return ray.intersectObjects(facade,false)[0]?.point.toArray()
  },
  stairViewX(z,down,along) {
    const origin = new T.Vector3(43.408,10.10,z)
    const ray = new T.Raycaster(origin,new T.Vector3(-1,-down,along).normalize(),0,18)
    const solids = []
    for (const scene of [ground,rooms.interior]) scene.traverseVisible(o=>{
      if (o.isMesh && !o.material.transparent && o.material.visible) solids.push(o)
    })
    return ray.intersectObjects(solids,false)[0]?.point.x
  },
  entranceStoneX(slope) {
    const origin = new T.Vector3(54.6,4.07,-18.5)
    const ray = new T.Raycaster(origin,new T.Vector3(-1,0,slope).normalize())
    const backing = out.children.filter(o => o.material===geometry.stone)
    return ray.intersectObjects(backing,false)[0]?.point.x
  },
  seed(x,z) { visit(0); C.position.set(x,1.67,z) },
  face(angle, tilt=0) { yaw=angle; pitch=tilt },
  finish() {
    for (const url of host.pending.splice(0)) T.DefaultLoadingManager.itemEnd(url)
  },
  state() {
    const {x,y,z}=C.position
    const scenes=host.renderer.scenes
    return {x,y,z,mode,visitorLayer,stair,upper,place,waiting:!!waiting,riding:!!riding,
      row:seatView?.row,seatZ:seatView?.z,action:!$('enter').hidden,
      portrait:!$('portraitPrompt').hidden,focusCount:canvas.focusCount,
      loading:!$('loading').hidden,law:!$('lawPrompt').hidden,art:!$('artPrompt').hidden,
      royal:scenes.has(royal.suite),arrival:scenes.has(royal.arrival),
      red:scenes.has(redHall),sceneCount:scenes.size,
      hall:scenes.has(hall),visitor:scenes.has(visitor),ground:scenes.has(ground),
      outside:scenes.has(out),interior:scenes.has(rooms.interior),gallery:publicGallery.visible,
      gate:courtLeaf.rotation.y}
  }
}`)
const bundle = (await build({
  entryPoints: [join(dir,'world.js')],
  plugins: [{
    name: 'simulation',
    setup(builder) {
      builder.onLoad({filter: /\.js$/}, ({path}) => {
        if (sources.has(path)) return {contents:sources.get(path)}
      })
    },
  }],
  nodePaths: [join(root, 'node_modules')],
  bundle: true, platform: 'browser', format: 'iife', write: false,
})).outputFiles[0].text
console.log("world.js", 'probe bundle', createHash('sha256').update(bundle).digest('hex').slice(0, 12))
const program = `
  let {innerWidth,innerHeight}=window
  const {history,devicePixelRatio,matchMedia,addEventListener,requestAnimationFrame}=window
  let onblur,onresize
  ${bundle}
`

// Small DOM subset for the actual controls and injected dialogs. Missing ids
// return null; don't fabricate destinations, prompts or initial visibility.
class Element extends EventTarget {
  children = []
  attributes = {}
  dataset = {}
  style = {}
  hidden = false
  open = false
  classes = new Set()
  classList = {
    contains: key => this.classes.has(key),
    toggle: (key, on = !this.classes.has(key)) => on ? this.classes.add(key) : this.classes.delete(key),
  }
  constructor(tag) { super(); this.tag = tag }
  append(...nodes) { this.children.push(...nodes.filter(node => node instanceof Element)) }
  insertBefore(node, ref) {
    this.children = this.children.filter(n => n !== node)
    this.children.splice(this.children.indexOf(ref), 0, node)
  }
  insertAdjacentHTML(_, text) {
    const stack = [this]
    for (const [,close,tag,attrs] of text.matchAll(/<(\/?)([\w-]+)\b([^>]*)>/g)) {
      if (close) { stack.pop(); continue }
      const node = new Element(tag)
      node.id = attrs.match(/\bid=["']([^"']+)["']/)?.[1]
      node.hidden = /\shidden(?:\s|$)/.test(attrs)
      for (const key of attrs.match(/\bclass=["']([^"']+)["']/)?.[1].split(' ') ?? []) node.classes.add(key)
      stack.at(-1).append(node)
      if (!attrs.endsWith('/') && !['br','hr','input','img'].includes(tag)) stack.push(node)
    }
  }
  querySelectorAll(tag) {
    return this.children.flatMap(n => [
      ...(tag === n.tag || tag === '#'+n.id || (tag === 'dialog[open]' && n.open) ? [n] : []),
      ...n.querySelectorAll(tag),
    ])
  }
  querySelector(tag) { return this.querySelectorAll(tag)[0] ?? null }
  setAttribute(name, value) { this.attributes[name] = String(value) }
  getAttribute(name) { return this.attributes[name] }
  getContext() { return { drawImage() {} } }
  click() { this.onclick?.({detail:0}) }
  showModal() { this.open = true }
  close() { this.open = false; this.onclose?.() }
  focus() { this.focusCount = (this.focusCount || 0) + 1 }
}

export function boot(hash='', {cull=false,onDraw}={}) {
  const body = new Element('body')
  body.insertAdjacentHTML('beforeend', html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)[1])
  const ids = new Map()
  const $ = id => {
    if (!ids.has(id)) ids.set(id, body.querySelector('#'+id))
    return ids.get(id)
  }
  const document = {
    body, head: new Element('head'), getElementById: $,
    querySelector: tag => body.querySelector(tag),
    querySelectorAll: selector => {
      assert.equal(selector, '#pad button')
      return $('pad').querySelectorAll('button')
    },
    createElement: tag => new Element(tag),
    createElementNS: (_, tag) => new Element(tag),
    addEventListener() {},
  }
  let frame, now = 0
  const listeners = []
  const window = {
    location: new URL('https://walk.invalid/'+hash),
    history: { replaceState(_state,_title,url) { window.location.href = url.href } },
    innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1,
    matchMedia: () => ({matches:false}),
    addEventListener(type, fn, capture=false) { listeners.push({type, fn, capture}) },
    requestAnimationFrame(fn) { assert(!frame, 'duplicate frame loop'); frame = fn; return fn },
    cancelAnimationFrame(id) { if (frame === id) frame = null },
  }
  const host = {
    fast: true, cull, pending: [], blank: new Element('canvas'),
    renderer: {
      domElement: new Element('canvas'), shadowMap: {}, scenes: new Set(),
      setPixelRatio() {}, setSize() {},
      clear() { this.scenes.clear() },
      render(scene,camera) { this.scenes.add(scene); onDraw?.(scene,camera) },
    },
  }
  const execute = new Function('host', 'window', 'globalThis', 'document', program + '\n//# sourceURL=' + (hash ? 'linked' : 'default') + '-world.js')
  execute(host, window, window, document)
  listeners.sort((a,b) => Number(b.capture)-Number(a.capture))
  return {
    ...host.app, $,
    hash: () => window.location.hash,
    follow(hash) {
      window.location.hash = hash
      for (const listener of listeners) if (listener.type==='hashchange') listener.fn()
    },
    key(type, code, repeat=false) {
      let stopped = false
      const event = {code, key:code.startsWith('Key') ? code.slice(3).toLowerCase() : code,
        repeat, preventDefault() {}, stopImmediatePropagation() { stopped=true }}
      for (const listener of listeners) {
        if (!stopped && listener.type === type) listener.fn(event)
      }
    },
    paused(ms) {
      assert(!frame, 'frame scheduled during context loss')
      now += ms
    },
    step(ms=25) {
      const next = frame
      frame = null
      next(now += ms)
      return host.app.state()
    },
  }
}
