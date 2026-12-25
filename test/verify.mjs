import {checkWalkerShader} from './walker-shader.mjs'
import {checkSightlineMap,checkLayerDepth} from './check-map.mjs'
import {checkIndoorOrder,checkExteriorOrder,checkCasterFrame} from './instance-order.mjs'
import {checkWaterfront} from './waterfront.mjs'
import {checkDrinkingNormals} from './drinking-normals.mjs'
import {checkPalaceCover,checkPalaceClearance} from './palace-cover.mjs'
import {bakeExterior} from '../src/render/bake-exterior.js'
// Exercise the actual simulation and controls in a minimal DOM without WebGL.
import {checkSightlines,checkGateWing,checkUpperFloors} from './speaker-sightlines.mjs'
import assert from 'node:assert/strict'
import { prepareRoom, cullRoom, revealForBake } from '../src/visibility.js'
import {groundFloor} from '../src/navigation/assembly.js'
import './coplanar-check.mjs'
import {survey} from './flicker-regions.mjs'
import { boot } from './host.mjs'

let app, target, total = 0, passed = 0, frames = 0
const state = () => app.state()
const $ = id => app.$(id)
const down = (code, repeat=false) => app.key('keydown', code, repeat)
const up = code => app.key('keyup', code)
const tap = code => { down(code); up(code) }
const step = ms => { frames++; return app.step(ms) }
const near = (a,b,tol,msg) => assert(Math.abs(a-b) <= tol, `${msg}: ${a} vs ${b} ±${tol}`)
const layer = s => s.mode === 'royal' && !s.upper ? 'arrival' : s.mode === 'visitor' ? s.visitorLayer :
  s.mode !== 'inside' ? s.mode : s.stair ? 'stairs' : s.upper ? 'upper' : 'ground'
function test(name, fn) {
  total++
  target = 'start'
  try {
    fn()
    passed++
    console.log('PASS', name)
  } catch (e) {
    process.exitCode = 1
    console.error('FAIL', name, 'toward', target, e.stack, state())
  }
}

const assertHall = s => assert(s.hall, 'missing hall')
const assertSceneForLayer = {
  lobby: s => assert(s.ground&&s.interior&&!s.riding,'missing side stair or upper landing'),
  arrival: s => assert(s.arrival,'missing Drabantsalen'),
  royal: s => assert(s.royal,'missing royal suite'),
  gallery: assertHall,
  link: assertHall,
  red: s => assert(s.red && !s.gallery && !s.interior && !s.outside, 'red scene dispatch'),
  outside: s => assert(s.outside, 'missing exterior'),
  upper: s => assert((s.interior || s.place===5) && s.hall, 'upper scene dispatch'),
  ground: s => assert(s.ground, 'ground scene dispatch'),
}

function at(s, expected, floor, id) {
  if (expected) assert.equal(layer(s), expected, 'wrong layer')
  if (floor != null) near(s.y, floor+1.67, .045, 'eye height')
  if (id === 'lobby') assert.equal(typeof s.place, 'string', 'expected a lobby')
  else if (id != null) assert.equal(s.place, id, 'wrong location')
  assert(app.valid(s.x,s.z), 'invalid position')
  if (s.mode === 'visitor') assert(s.visitor && s.gallery, 'visitor dispatch')
  assertSceneForLayer[expected]?.(s)
}

function selection(id) {
  const buttons = $('destinations').children
  assert.deepEqual(buttons.flatMap((b,i) => b.getAttribute('aria-current') === 'location' ? [i] : []), [id])
  assert.equal($('inside').classList.contains('active'), id === 5)
  assert.equal($('outside').classList.contains('active'), id === 0 || id === 7)
  const label = buttons[id].textContent
  const suffix = id===26 ? ' (nu mødelokale, formentlig 1-133)' : ''
  assert(label && $('area').textContent.endsWith(label+suffix), 'area and selected destination disagree')
}

function chamber(s) {
  at(s,'upper',8.43,5)
  near(s.x,41,.08,'chamber x')
  near(s.z,-64.1,.08,'chamber z')
  assert(s.gallery && !s.visitor && !s.action, 'chamber visibility or stale action')
  selection(5)
}

function assertWalkingStep(prev, s, fast, exterior) {
  assert(Math.hypot(s.x-prev.x,s.z-prev.z)>.001, 'blocked')
  assert(Math.abs(s.y-prev.y)<(fast ? .46 : .4), 'abrupt height change')
  assert(app.valid(s.x,s.z), 'invalid walking position')
  if (exterior) assert.equal(layer(s),'outside','left exterior')
}

function walkingStep(prev, distance, exterior, {sprint, precise, boarding}) {
  const fast = sprint && distance>.85
  if (sprint && !fast) up('ShiftLeft')
  const s = step(fast ? 90 : precise ? 10 : 25)
  // Boarding hands control to the lift before the walker reaches the waypoint.
  if (boarding && (s.waiting || s.riding)) return
  assertWalkingStep(prev,s,fast,exterior)
  return s
}

function approach(s, x, z, exterior, options) {
  const tolerance = options.precise ? .015 : .08
  let distance = Math.hypot(s.x-x,s.z-z)
  app.face(Math.atan2(s.x-x,s.z-z))
  down('KeyW')
  if (options.sprint) down('ShiftLeft')
  try {
    for (let i=0; distance>tolerance && i<2400; i++) {
      s = walkingStep(s,distance,exterior,options)
      if (!s) return
      distance = Math.hypot(s.x-x,s.z-z)
    }
  } finally {
    up('KeyW')
    if (options.sprint) up('ShiftLeft')
  }
  assert(!options.boarding, 'walk did not trigger boarding')
  assert(distance<=tolerance, 'missed waypoint')
  return s
}

// Only seed the first point. Follow the real endpoint after every reversal,
// dismount, stair transition and stand-up. No teleportation between legs.
function walk([x,z,expected,floor,id], options={}) {
  target = `(${x}, ${z}) ${expected ?? ''}`
  const start = state()
  const exterior = expected === 'outside' && start.mode === 'outside'
  const end = approach(start,x,z,exterior,options)
  if (end) at(end,expected,floor,id)
  return end
}

function trip(name, path, turn=()=>{}) {
  test(name, () => {
    const [x,z,...rest] = path[0]
    app.seed(x,z)
    at(step(),...rest)
    for (const point of path.slice(1)) walk(point)
    turn()
    for (const point of path.slice(0,-1).reverse()) walk(point)
  })
}

function push(angle, axis, limit) {
  target = `guard ${axis}=${limit}`
  app.face(angle)
  down('KeyW'); down('ShiftLeft')
  try {
    for (let i=0;i<4;i++) step(90)
  } finally { up('KeyW'); up('ShiftLeft') }
  const s = state()
  assert(app.valid(s.x,s.z), 'guard left invalid position')
  near(s[axis],limit,.1,'did not stop at guard')
}

// Exercise both real page initializers, not just visit(5) after startup.
app = boot('#folketingssalen')
test('gate and foyer layers keep opaque depth ownership',()=>checkLayerDepth(app.doors))
test('Exterior / wall coverage and unobstructed tower passage',()=>checkPalaceCover(app.doors.out))
test('Rigsdagsgården / continuous gate-side backing',()=>checkGateWing(app.doors))
test('Upper rooms / opaque floors and open wells',()=>checkUpperFloors(app.doors))
test('Talerstolen / continuous opaque wall and floor sections',()=>checkSightlines(app.doors))
test('direct hash before first frame and after late assets', () => {
  assert(state().loading)
  assert.equal(layer(state()), 'upper')
  chamber(step())
  assert(!state().loading, 'first frame did not dismiss loading')
  app.finish()
  chamber(step())
})
app = boot()
test('default start / chamber button before first frame / late assets', () => {
  const s = state()
  assert(s.loading && s.mode==='outside' && s.z===119, 'default spawn')
  $('inside').click()
  assert(state().loading && layer(state())==='upper')
  chamber(step())
  app.finish()
  chamber(step())
})
test('scan stable gate, stair divider and landing across render layers',()=>{
  const {jamb,divider,landing,northFlight,southFlight}=survey(app.doors)
  for(const flight of [northFlight,southFlight]){
    // The stone treads end at x=39 and 43; the plaster string must
    // have a separate plane on both sides, including the half-landings.
    const overlaps=flight.filter(h=>Math.abs(h.normal[0])>.999&&
      h.polygon.every(([x])=>Math.abs(Math.abs(x-41)-2)<.0001)&&
      h.pair.map(o=>o.color).sort().join()==='d9d8d1,f6efdf')
    assert.equal(overlaps.length,0,'Plaster and stone compete on the stair cheek')
  }
  assert.equal(jamb.length,0,'Plaster overlaps the lower Dronningetrappen jamb')
  assert.equal(divider.length,0,'Stair ends visible on the divider')
  // Only test the exposed cheeks. Joints inside the newel at the head
  // are not evidence of visible flicker.
  for(const [x,side,z] of [[-37.1,1,13.57],[-34.35,-1,17.01]]){
    const hits=landing.filter(h=>h.normal[0]*side>.99&&
      h.polygon.every(p=>Math.abs(p[0]-x)<.001)&&h.polygon.some(p=>p[1]>8.271&&p[2]>z&&p[2]<18.701))
    assert.equal(hits.length,0,`Overlapping landing faces at x=${x}`)
  }
})
test('context loss suspends the walk and invalidates both static shadows', () => {
  const {canvas,sun,doors:{daylight}} = app
  app.visit(0)
  for (let cycle=0; cycle<2; cycle++) {
    down('KeyW')
    const {x,z} = step()
    const time = app.time()
    sun.shadow.needsUpdate = daylight.shadow.needsUpdate = false
    canvas.dispatchEvent(new Event('webglcontextlost'))
    down('KeyD')
    canvas.onwheel({deltaY:-100,preventDefault(){}})
    app.paused(5000)
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    assert(sun.shadow.needsUpdate && daylight.shadow.needsUpdate)
    down('KeyW',true)
    step()
    assert.equal(app.time(),time)
    step()
    assert.deepEqual([state().x,state().z],[x,z])
    up('KeyW')
    up('KeyD')
    down('KeyW')
    step()
    assert.notEqual(state().z,z)
    up('KeyW')
  }
})
test('walking keeps the lens fixed across Ridebanen and the portrait chamber doorway',()=>{
  const {camera} = app.doors
  function cross(yaw, endZ, fov) {
    app.face(yaw)
    step()
    const projection = camera.projectionMatrix.clone()
    assert.equal(camera.fov,fov)
    down('KeyW')
    try {
      for (let i=0; i<100 && (state().z-endZ)*Math.cos(yaw)>0; i++) {
        step()
        assert(camera.projectionMatrix.equals(projection),'zoom while walking')
      }
    } finally { up('KeyW') }
    near(state().z,endZ,.15,'crossed doorway or hedge lane')
    for (let i=0; i<10; i++) {
      step()
      assert(camera.projectionMatrix.equals(projection),'zoom after stopping')
    }
  }
  try {
    app.resize(1716,961)
    app.seed(19,67.2)
    cross(-Math.atan2(3,1),64.9,68)
    app.resize(390,844)
    assert.equal(camera.fov,86)
    app.visit(5)
    cross(Math.PI,-58.5,86)
    cross(0,-64,86)
    app.resize(844,390)
    assert.equal(camera.fov,68)
  } finally { app.resize(1200,800) }
})
test('a failed shadow bake restores the renderer and the camera detail level',()=>{
  const full={},far={},mesh={geometry:far}
  function render(){
    assert.equal(mesh.geometry,full)
    throw Error('interrupted')
  }
  const renderer={shadowMap:{render},render(){this.shadowMap.render()}}
  assert.throws(()=>bakeExterior(renderer,null,null,[{mesh,full}]),/interrupted/)
  assert.equal(mesh.geometry,far)
  assert.equal(renderer.shadowMap.render,render)
})
test('a sudden turn finishes a partially measured room before culling or a shadow bake', () => {
  const {T} = app.doors
  const room = new T.Scene()
  const batch = new T.InstancedMesh(new T.BoxGeometry(1,2,3), new T.MeshBasicMaterial(), 1200)
  batch.userData.tower = false
  const tilted = new T.Matrix4().makeShear(.12,0,.4,0,0,.3).scale(new T.Vector3(-2,.8,1))
  for (let i=0;i<batch.count;i++) batch.setMatrixAt(i,tilted.setPosition(i===1199 ? 0 : 80,0,-12))
  room.add(batch)
  room.updateMatrixWorld()
  const eye = new T.PerspectiveCamera(68,1,.095,300)
  assert(prepareRoom(room))
  assert.equal(batch.boundingBox,null,'partial box escaped to the renderer')
  cullRoom(eye,room)
  assert(batch.visible,'the final instance is in the doorway')
  const measured = batch.boundingBox.clone()
  batch.computeBoundingBox()
  assert(measured.equals(batch.boundingBox),'instance bounds differ from Three')
  assert(!prepareRoom(room))
  eye.rotation.y = Math.PI
  cullRoom(eye,room)
  assert(!batch.visible)
  revealForBake(room)
  assert(batch.visible)
  cullRoom(eye,room)
  assert(!batch.visible,'shadow bake left the cached view invalid')
})

test('sightlines respect vertical extent, openings, floors and camera clearance',checkSightlineMap)
test('retain shadow caster streams until the renderer advances',checkCasterFrame)
test('turning keeps the original indoor instance order and restores all casters',checkIndoorOrder)
test('outdoor cells retain ordered transforms across a turn and a full shadow bake',checkExteriorOrder)

test('Rigsdagsgården / pass the bicycles, then look back through the east entrance',()=>{
  try {
    app.resize(1652,948)
    app.seed(75,16.24)
    app.face(-.45,-.16)
    down('KeyW')
    for(let i=0;i<80;i++){
      const s=step(60)
      assert(s.outside&&!s.ground&&!s.visitor&&!s.interior,'loaded rooms behind the camera')
    }
    assert(state().z< -7,'did not pass the entrance trigger')
    up('KeyW')
    for(const [w,h] of [[1652,948],[390,844],[844,390]]){
      app.resize(w,h)
      app.seed(71.1,-17.36)
      app.face(Math.PI/2,.13)
      const s=step()
      assert(s.ground&&s.visitor&&s.interior,'missing rooms through the open entrance')
      app.face(-Math.PI/2,0)
      assert(!step().ground,'kept drawing a doorway behind the camera')
    }
  } finally { up('KeyW'); app.resize(1200,800) }
})
test('Rigsdagsgården / grazing the projecting entry capitals and the upper return',()=>{
  try{
    app.resize(390,844)
    for(const [z,capital] of [[5.64,-10.39],[-40.36,-24.33]]){
      app.seed(66.1,z)
      const length=Math.hypot(66.1-58.085,capital-z)
      app.face(Math.atan2(66.1-58.085,z-capital),Math.atan2(6.96-1.67,length))
      assert(step().ground,'missing terrace capital')
    }
    app.seed(68.1,-33.86)
    app.face(Math.PI/2,.83)
    const s=step()
    assert(s.interior&&!s.ground&&!s.visitor,'only the upper return is in view')
  }finally{app.resize(1200,800)}
})

test('chamber spawn faces the aisle / key and touch pad',()=>{
  for (const touch of [false,true]) {
    $('inside').click()
    chamber(step())
    if (touch) $('pad').querySelectorAll('button')[0].click()
    else tap('KeyW')
    const s = step()
    at(s,'upper',8.43,5)
    assert(s.z < -64.14 && Math.abs(s.x-41)<.02,'forward did not enter the aisle')
  }
})
// Inspect live hall instances, not reservations, occupant counts or the
// visitor galleries. Coordinates below are in metres relative to the hall.
function chamberInstances(visit) {
  const {T,hall} = app.furniture
  hall.updateMatrixWorld(true)
  const matrix = new T.Matrix4()
  for (const mesh of hall.children) {
    if (!mesh.isInstancedMesh) continue
    for (let i=0; i<mesh.count; i++) {
      mesh.getMatrixAt(i,matrix)
      visit(mesh,matrix.premultiply(mesh.matrix))
    }
  }
}

test('chamber / each floor chair has its own desk surface and terminal', () => {
  const {T,hall,cushion,deskDisplay,deskTop,facesPerPlace} = app.furniture
  const chairs = [], terminals = [], places = new Set()
  chamberInstances(({geometry,material},m) => {
    if (m.elements[13]>2) return // gallery chairs can reuse the same cushion
    if (geometry===cushion) chairs.push(m.clone())
    if (deskDisplay.includes(material)) terminals.push(new T.Vector3().setFromMatrixPosition(m))
  })
  const tops = hall.children.filter(m => m.geometry===deskTop)
  const count = tops.reduce((n,m) => n + m.count*m.geometry.index.count/(3*facesPerPlace),0)
  assert.deepEqual([chairs.length,terminals.length,count],[190,190,190],'floor chairs / terminals / desk sections')
  assert.equal(chairs.filter(m=>m.elements[12]<0).length,96,'left bank places')
  const ray = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.15)
  for (const chair of chairs) {
    const e = chair.elements
    // Extruded cushions lie flat. Their local X axis is across the desk.
    const facing = new T.Vector3(e[2],0,-e[0]).normalize()
    const center = new T.Vector3().setFromMatrixPosition(chair)
    const screens = terminals.filter(p => {
      const d = p.clone().sub(center), depth = facing.dot(d)
      return depth>.55 && depth<1 && d.y>.35 && d.y<.75 && Math.abs(facing.z*d.x-facing.x*d.z)<.06
    })
    assert.equal(screens.length,1,`terminal ahead of chair at ${e[12]}, ${e[14]}`)
    terminals.splice(terminals.indexOf(screens[0]),1)
    ray.ray.origin.copy(screens[0]).addScaledVector(facing,-.2).applyMatrix4(hall.matrixWorld)
    const hit = ray.intersectObjects(tops,false)[0]
    assert(hit,`no writing surface ahead of chair at ${e[12]}, ${e[14]}`)
    places.add(`${hit.object.id}/${hit.instanceId}/${Math.floor(hit.faceIndex/facesPerPlace)}`)
  }
  assert.equal(places.size,190,'two chairs share a desk section')
})

function monitorFoot(e) {
  return Math.abs(e[0]-.26)<.001 && Math.abs(e[5]-.03)<.001 && Math.abs(e[10]-.19)<.001
}

test('chamber / four seated dais stations, separate from the lectern', () => {
  const {T,hall,officerPad,metal,oak} = app.furniture
  const chairs = [], feet = []
  chamberInstances(({geometry,material},m) => {
    const e = m.elements
    // Filter the upright back pads. Locate each monitor by its metal foot.
    if (e[13]>2.5 || e[14]>-1.6 || e[12]>1 || e[12]<-7) return
    if (geometry===officerPad && Math.abs(e[9])>.7) chairs.push(new T.Vector3().setFromMatrixPosition(m))
    if (material===metal && monitorFoot(e))
      feet.push(new T.Vector3().setFromMatrixPosition(m))
  })
  assert.deepEqual([chairs.length,feet.length],[4,4],'dais chairs / monitor bases')
  assert.equal(chairs.filter(p=>p.x< -3.34).length,2,'two staff chairs beyond the steps')
  const counters = hall.children.filter(m => m.isInstancedMesh && m.material.map===oak)
  const ray = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.1)
  for (const chair of chairs) {
    const matches = feet.filter(p=>Math.abs(p.x-chair.x)<.45 && p.z-chair.z>.35 && p.z-chair.z<1.25 && p.y>chair.y+.22 && p.y<chair.y+.8)
    assert.equal(matches.length,1,`dais workstation facing ${chair.x}, ${chair.z}`)
    const [foot] = matches
    feet.splice(feet.indexOf(foot),1)
    ray.ray.origin.set(foot.x,foot.y+.04,foot.z-.12).applyMatrix4(hall.matrixWorld)
    assert(ray.intersectObjects(counters,false).length,`missing desktop under monitor at ${foot.x}, ${foot.z}`)
  }
})

test('chamber / central aisle clear in geometry and walking rules', () => {
  app.visit(5)
  chamber(step())
  const {T} = app.furniture
  // Check a continuous 1.10 m corridor. A single desk mesh spans both
  // banks, so a bounding box alone would report a blocked aisle.
  const lane = new T.Box3(new T.Vector3(-.5499,.06,-1),new T.Vector3(.5499,1.9,9.48))
  const box = new T.Box3(), tri = new T.Triangle()
  chamberInstances(({geometry:g},m) => {
    if (!g.boundingBox) g.computeBoundingBox()
    if (!lane.intersectsBox(box.copy(g.boundingBox).applyMatrix4(m))) return
    const p = g.attributes.position
    const vertex = (v,i) => v.fromBufferAttribute(p,g.index ? g.index.getX(i) : i).applyMatrix4(m)
    for (let i=0; i<(g.index?.count ?? p.count); i+=3) {
      vertex(tri.a,i); vertex(tri.b,i+1); vertex(tri.c,i+2)
      if (lane.intersectsTriangle(tri)) assert.fail(`aisle obstruction: ${g.type} near ${tri.a.toArray()}`)
    }
  })
  for (const x of [-.25,0,.25]) for (let cm=-100; cm<=948; cm+=2)
    assert(app.valid(41+x,-73+cm/100),`blocked chamber lane at ${x}, ${cm/100}`)
})

test('chamber aisle / dais and desks / lobby / re-entry', () => {
  app.visit(5)
  chamber(step())
  walk([41,-68,'upper',8.43,5])
  for (const side of [-1,1]) assert(!app.valid(41+side*1.5,-68),'unblocked desk bank')
  walk([41,-73,'upper',8.43,5])
  push(0,'z',-74.06)
  const lobby = walk([41,-54,'upper',8.43,'lobby'])
  assert(!lobby.gallery && !$('inside').classList.contains('active'), 'stale chamber in lobby')
  chamber(walk([41,-64.1,'upper',8.43,5]))
})

function sitFromBehind(to){
  // Reach each chair from the cross aisle without first squeezing down
  // a side stair. Exercise both keyboard and touch, including a held key.
  for(const [i,z] of [-71.14,-70.38,-69.62,-68.86].entries()){
    const start=to(26.19,z,13.27)
    assert.match($('enter').textContent,/Sæt dig bagest/)
    if(i===0)$('enter').click()
    else tap(i===1?'e':'KeyE')
    down('KeyE',true)
    const seated=step()
    near(seated.x,27.08,.01,'behind chair to rear rank')
    near(seated.z,z,.01,'nearest chair')
    near(seated.y,14.44,.01,'rear seated eye')
    assert.equal($('boxSeats').hidden,false)
    tap('KeyE')
    const back=step()
    near(back.x,start.x,.01,'same cross aisle')
    near(back.z,start.z,.01,'same approach position')
  }
}

test('Kongelogen / climb, use both aisles, sit in both ranks and descend',()=>{
  app.follow('#kongelogen')
  at(step(),'upper',8.43)
  const to=(x,z,floor)=>walk([x,z,null,floor],{precise:true})
  const stairs=[[23.28,-60.16,8.43],[23.28,-56.2,10.925],[24.82,-56.2,10.925],[24.82,-60.35,13.42],[24.8,-65.55,13.42]]
  for(const p of stairs)to(...p)
  to(24.66,-70,13.42)
  assert(!app.valid(25.4,-68.13)&&!app.valid(25.4,-71.87),'bypass through the side walls')
  assert(!app.valid(26.77,-70),'walked into the rear rank')
  assert(!state().action,'seating offered through the closed partition')
  to(26.19,-70,13.27)
  sitFromBehind(to)
  for(const z of [-68.13,-71.87]){
    to(26.19,z,13.27)
    for(const [x,y] of [[27.05,13.12],[27.96,12.76]]){
      const aisle=to(x,z,y)
      assert.equal(aisle.mode,'box')
      assert(aisle.hall&&aisle.action)
      tap('KeyE')
      const seated=step()
      near(seated.y,y+1.32,.01,'seated eye')
      for(let j=0;j<3;j++){
        $(z< -70?'boxNext':'boxPrev').click()
        step()
      }
      near(Math.abs(state().z-seated.z),2.28,.01,'seat spacing')
      $('enter').click()
      const back=step()
      near(back.z,aisle.z,.01,'same aisle')
      near(back.x,aisle.x,.01,'same rank')
    }
    to(26.19,z,13.27)
  }
  to(26.19,-70,13.27)
  to(24.66,-70,13.42)
  for(const p of stairs.reverse())to(...p)
  assert.equal(to(23.28,-61.8,8.43).mode,'inside')
})

test('Talerstolen / walk up, speak, leave the microphone and descend',()=>{
  app.visit(20)
  step()
  assert(app.doors.speaker.visible,'no speaker for the audience')
  app.visit(5)
  step()
  assert(!app.doors.speaker.visible,'lectern already occupied on entering the chamber')
  app.follow('#talerstolen')
  at(step(),'upper',8.43,5)
  const stairs=[[44.02,-74.45,8.43],[44.02,-75.99,9.2],[42.74,-75.99,9.2]]
  for(const [x,z,y] of stairs)walk([x,z,'upper',y,5],{precise:true})
  assert(!app.doors.speaker.visible,'lectern occupied on the platform')
  assert(!app.valid(42.74,-75.4),'walked through the lectern')
  assert(!app.valid(43.6,-75.1),'entered through the handrail')
  assert.match($('enter').textContent,/Hold tale/)
  tap('KeyE')
  step()
  assert.match($('enter').textContent,/Afslut tale/)
  for(const [x,z,y] of stairs.slice(0,2).reverse())walk([x,z,'upper',y,5],{precise:true})
  assert(!state().action)
  walk([44.02,-73,'upper',8.43,5])
  walk([41,-73,'upper',8.43,5])
  walk([41,-64.1,'upper',8.43,5])
})

test('Spørgetime / table, both sides, microphone and restoration of the aisle',()=>{
  app.follow('#folketingssalen')
  assert(!step().action)
  walk([41,-73,'upper',8.43,5],{precise:true})
  assert.match($('enter').textContent,/Start spørgetime/)
  assert(app.valid(41,-73),'table appeared before activation')
  tap('KeyE')
  assert.equal(app.hash(),'#spoergetime')
  at(step(),'upper',8.43,5)
  assert(!app.valid(41,-73),'missing movable table')
  $('enter').click()
  step()
  assert.match($('enter').textContent,/Afslut tale/)
  $('enter').click()
  step()
  assert.match($('enter').textContent,/Hold tale/)
  for(const [x,z] of [[40.02,-72.15],[41.95,-72.15],[41.95,-73.86],[40.02,-73.86],[40.02,-73]])
    walk([x,z,'upper',8.43,5],{precise:true})
  app.follow('#folketingssalen')
  chamber(step())
  assert(app.valid(41,-73),'table still in ordinary chamber')
  walk([41,-73,'upper',8.43,5],{precise:true})
  $('enter').click()
  assert.match(step().action?$('enter').textContent:'',/Hold tale/)
  assert(!app.valid(41,-73),'touch did not set up the table')
})

for(const side of [37.6,43.56,44.39]){
  test(`Hovedtrappen / turn behind the lamp and return via ${side}`,()=>{
    app.visit(10)
    const path=[[41,-28.15],[side,-28.15],[side,-30.3],[side,-40.29]]
    for(const [x,z] of [...path,...path.slice(0,-1).reverse()])
      walk([x,z,'ground',3.63],{precise:true})
    assert(!app.valid(41,-35),'crossed through the stair')
    assert(!app.valid(36.16,-29),'stepped off the raised passage')
    assert(!app.valid(44.95,-31),'entered the visitor stair through the wall')
    walk([41,-23,'ground',2.83])
  })
}
for(const side of [37.5,43.5]){
  test(`Snapstinget / four and eight rises, side passage ${side}, café and return`,()=>{
    app.visit(9)
    const route=[[51,-18.5],[41,-18.5],[41,-13],[41,-9],[side,-9],[side,-6.36]]
    const axis=side<41?37.5:44.5
    const door=axis<41?38.3:43.7
    route.push([axis,-4.56],[axis,9.8],[door,9.8],[door,16],[39.8,16],[39.8,24.3])
    for(const [x,z] of [...route.slice(1),...route.slice(0,-1).reverse()])
      walk([x,z,'ground',z===-13?2.83:z< -13?2.43:3.63],{precise:true})
  })
}
test('Snapstinget / café to both sides of the Restaurant buffet',()=>{
  app.follow('#snapstinget')
  const loop=[[39.65,18.7],[29.5,18.7],[29.5,17.65],[21.5,17.65],[21.5,19.59],
    [29.5,19.59],[29.5,18.7],[39.65,18.7],[39.65,24.28]]
  for(const [x,z] of loop)walk([x,z,'ground',3.63],{precise:true})
  assert(!app.valid(25.68,18.7),'walked through the buffet')
})
test('Snapstinget / descend between the chairs and return from the Ridebane windows',()=>{
  app.follow('#snapstinget')
  at(step(),'ground',3.63,33)
  for(const z of [27,31.2,35,37,35,31.2,27,24.28])
    walk([39.65,z,'ground',z===31.2?3.33:3.63,33],{precise:true})
  for(const x of [35,39.7,44.6])assert(!app.valid(x,38.85),'through a window table')
  for(const x of [37.2,42.1])assert(!app.valid(x,31.2),'through a railing')
})
test('destination links and fallback',()=>{
  const hashes = new Set()
  for (const [i,button] of $('destinations').children.entries()) {
    target = 'link '+i
    $('maptoggle').click()
    button.click()
    const {x,z} = step(), hash = app.hash()
    assert.equal(!hash,i===0,'default link')
    hashes.add(hash)
    $(i===5?'outside':'inside').click(); step()
    app.follow(hash)
    const s = step()
    assert(s.x===x && s.z===z && s.place===i,'wrong link destination')
  }
  assert.equal(hashes.size,app.stops.length)
  app.follow('#logetrappen')
  assert.equal(step().place,21,'old visitor stair link')
  app.follow('#__unknown__')
  at(step(),'outside',0,0)
})
test('all map buttons / selected stop / plan / dispatch / prompts', () => {
  const levels = {
    royal:[29,30,31,32],arrival:[28],
    outside:[0,1,6,7,8,16,17,18,19,27,34], ground:[9,10,12,13,33], red:[15],
    upper:[2,3,4,5,11,14,23,24,25,26], gallery:[20,22], lower:[21],
  }
  assert.equal($('destinations').children.length,app.stops.length)
  assert.equal(app.stops.length,Object.values(levels).flat().length)
  for (const [level,ids] of Object.entries(levels)) for (const id of ids) {
    target = `stop ${id}`
    tap('KeyM'); step()
    assert(!$('atlas').hidden)
    $('destinations').children[id].click()
    const s = step()
    assert($('atlas').hidden, 'map stayed open')
    at(s,level,({royal:8.43,arrival:2.73,outside:Number(id===34)*.18,ground:[12,13,33].includes(id)?3.63:2.43,red:15.53,upper:8.43,lower:2.43,gallery:id===20?15.5:16.21})[level],id)
    selection(id)
    assert.equal(s.law,id===14)
    assert.equal(s.art,id===3)
    assert.equal(s.portrait,id===23)
    assert.equal(s.action,id===13 || id===20)
    tap('KeyM'); step()
    assert.equal($('chart').dataset.plan,({outside:'grounds',gallery:'visitor',lower:'visitor'})[level] ?? level)
    assert($('chart').querySelector('svg').innerHTML.length>0, 'empty plan')
    const {left,top,rotate} = $('dot').style
    assert(left && top && !/NaN|Infinity/.test(left+top),'invalid map marker')
    assert(Number.isFinite(parseFloat(rotate)), 'invalid marker heading')
    tap('Escape')
  }
})

const royalEntry=[
 [-62.1,-22.39,'outside'],[-57.85,-22.39],[-54.5,-24.5],[-42.5,-24.5,'arrival',.65],[-42.5,-33,'arrival',2.73,28],
 [-42.5,-58.6,'arrival',2.73,28],[-29.2,-58.6,'arrival',2.73],
 [-29.2,-52.6,'arrival',4.087],[-20,-52.6,'arrival',6.801],
 [-20,-62.9,'royal',8.43],[0,-62.9,'royal',8.43],[0,-57,'royal',8.43],
 [0,-71,'royal',8.43,29]
]
test('Dronningeporten / exterior backing clears Drabantsalen and the stair turn',()=>{
  // The exterior is still drawn from the approach. Check the same sightline
  // with the outdoor layer present all the way through to the mirror.
  for(const [z,y] of [[-24.5,2.32],[-32.99,4.4],[-33.01,4.4],[-47,4.4]]){
    const d=[0,4.74-y,-61.72-z]
    assert.equal(app.linkHit([-42.5,y,z],d,Math.hypot(...d)),undefined,`mirror blocked from ${z}`)
  }
  assert.equal(app.linkHit([-29.2,4.4,-58.6],[0,0,1],2),undefined,'stone inside Kongetrappen')
  assert.equal(app.linkHit([-16.4,4.4,-59],[1,0,0],10.7),undefined,'blocked Kongeporten landing')
})
test('Dronningeporten / historical right turn to the reception landing and back',()=>{
  const branch='Dronningetrappen · historisk forbindelse'
  const route=[
    [-42.5,-24.5,'arrival',.65],[-42.5,-21.4,'arrival',.77,branch],
    [-42.5,-17.8,'arrival',2.73,branch],[-42.5,-12,'arrival',2.73,branch],
    [-42.5,-3,'arrival',2.73,branch],[-42.5,5.04,'arrival',2.73,branch],
    [-42.5,7.56,'arrival',3.21,branch],[-37.25,7.56,'arrival',3.21,branch],
    [-33.06,7.56,'arrival',4.65,branch],[-33.06,13.4,'arrival',5.91,branch],
    [-33.06,17.85,'arrival',5.91,branch],[-35.725,17.85,'arrival',5.91,branch],
    [-35.725,15.18,'arrival',7.17,branch],[-35.725,11.65,'royal',8.43,'Dronningetrappen'],
    [-38.6,11.65,'royal',8.43],[-38.6,21,'royal',8.43,'Alexandersalen']
  ]
  app.visit(28)
  step()
  for(const p of [...route,...route.slice(0,-1).reverse()]){
    const s=walk(p,{precise:true})
    tap('KeyM')
    const chart=$('chart')
    assert.equal(chart.dataset.plan,s.upper?'royal':'arrival')
    assert.match(chart.querySelector('svg').innerHTML,/Dronningetrappen/)
    tap('Escape')
    if(s.z>11)assert(s.royal&&s.arrival&&!s.outside,'missing stair layer or exterior backing')
    if(s.z> -17&&s.z<5){
      assert(!app.valid(-40.5,-3),'through support')
      assert(!app.valid(-39,-12),'bypass vestibule')
      assert(!app.valid(-34.5,14),'through stair divider')
    }
    if(s.upper){
      assert(!app.valid(-33.06,13.4),'through rope')
      assert(!app.valid(-37.1,15),'over gallery rail')
    }
  }
  walk([-42.5,-33,'arrival',2.73,28])
})
trip('Dronningeporten / across Kongetrappen and Tårngalleriet to Tronsalen',royalEntry)
trip('Kongeporten / across Indre Slotsgård and through the royal wicket',[
 [0,-52,'outside'],[0,-23.84,'outside'],[-27,-23.84,'outside'],[-34.23,-23.84,'outside',.108],
 [-35.33,-23.84,'arrival'],[-37,-23.84,'arrival'],[-39.73,-24.5,'arrival',.65],[-42.5,-24.5,'arrival',.65],
 [-42.5,-33,'arrival',2.73,28]
],()=>{
 assert(!app.valid(-34.83,-24.5),'walked through central meeting stile')
 assert(!app.valid(-34.83,-25.16),'walked through closed court leaf')
})
trip('Kongeporten / left across the landing and under the gallery to Kongetrappen',[
 [0,-52,'outside'],[0,-59,'outside',0],[-5.45,-59,'outside',1.26],
 [-8,-59,'arrival',1.26,'Kongeporten · historisk forbindelse'],[-16.4,-59,'arrival',2.73],
 [-16.4,-62.9,'arrival',2.73],[-29.2,-62.9,'arrival',2.73],[-29.2,-58.6,'arrival',2.73],
 [-29.2,-52.6,'arrival',4.087],
 [-20,-52.6,'arrival',6.801],[-20,-62.9,'royal',8.43],[-29.2,-62.9,'royal',8.43]
])
trip('Kongeporten / facing the opposite stairs from the royal side',[
 [-5.4,-59,'outside',1.26],[0,-59,'outside',0],[5.5,-59,'outside',1.26],
 [10.7,-59,'outside',1.26],[15.1,-59,'outside',3.23]
],()=>assert(!app.valid(19,-59),'walked through the far doorway'))
test('Kongeporten / through the lower lobby and both staircases to Kongelogen and back',()=>{
  app.follow('#kongeporten')
  at(step(),'outside',0,16)
  const route=[
    [0,-59,'outside',0],[10.7,-59,'outside',1.26],[15.1,-59,'outside',3.23],
    [17.01,-59,'ground',3.23],[17.01,-61.4,'ground',3.56],[17.01,-63.1,'ground',3.63],
    [20.1,-63.1,'ground',3.63,13],[23.28,-63.1,'ground',3.63],
    [23.28,-59,'lobby',3.63],[23.28,-54,'lobby',6.03],[24.82,-54,'lobby',6.03],
    [24.82,-59,'lobby',8.43],[24.82,-60.45,'upper',8.43],[23.28,-60.45,'upper',8.43],
    [23.28,-56.2,'box',10.925],[24.82,-56.2,'box',10.925],[24.8,-70,'box',13.42],
    [26.19,-70,'box',13.27],[26.19,-68.13,'box',13.27],[27.05,-68.13,'box',13.12]
  ]
  function leg(point){
    const s=walk(point,{precise:point[2]!=='outside'})
    if(s.x>=10&&s.x<=21)assert(s.outside&&s.ground,'open gate scene seam')
    if(s.x>=10&&s.x<=17.3&&s.z> -60)assert(s.arrival,'missing opposite stair')
    if(s.mode==='lobby'){
      assert.equal(s.place,'Trappen ved paternosteren')
      assert(!app.valid(24.05,-56),'crossed stair spine')
    }
  }
  for(const p of route)leg(p)
  assert(state().action&&state().hall,'no seat at the end of the walk')
  for(const p of route.slice(0,-1).reverse())leg(p)
  walk([0,-52,'outside',0,16])
})

test('royal suite / salons, great hall and both library doors',()=>{
  app.visit(29)
  step()
  const route=[[0,-71],[-48.9,-71],[-48.9,-26.3],[-48.9,-71],[-38.6,-71],[-38.6,-39,30],
    [-38.6,-15],[-46.6,-15,32],[-46.6,.4,32],[-38.6,.4],[-38.6,11.65],[-28.95,11.65],[-28.95,22,31],
    [-28.95,32],[-38.6,32],[-49,32],[-38.6,32],[-38.6,11.65],[-38.6,.4],
    [-38.6,-62.9,30],[-20,-62.9]]
  for(const [x,z,id] of route)walk([x,z,'royal',8.43,id])
})
test('Taffelsalen / table between the two side doors and return to the green room',()=>{
  app.visit(32)
  at(step(),'royal',8.43,32)
  assert(!app.valid(-49.15,-7.9),'walked through dining table')
  const aisle=[[-46.6,-18.95],[-46.6,.4],[-38.6,.4],[-38.6,-15],[-46.6,-15]]
  for(const [x,z] of aisle)walk([x,z,'royal',8.43])
  for(const [x,z] of aisle.slice(0,-1).reverse())walk([x,z,'royal',8.43])
  walk([-49.15,-18.95,'royal',8.43,32])
})
test('portrait link / upper plan / reader and controls', () => {
  const link = '#statsministerportraetter'
  app.follow(link)
  const start = step()
  at(start,'upper',8.43,23)
  selection(23)
  const prompt = $('portraitPrompt'), dialog = $('portraitViewer')
  assert(start.portrait && !start.law && !start.art && !start.action)
  tap('KeyM')
  assert(!step().portrait)
  assert.equal($('chart').dataset.plan,'upper')
  assert.match($('chart').querySelector('svg').innerHTML,/Portrætter/)
  tap('KeyF')
  assert(!dialog.open)
  $('destinations').children[23].click()
  assert(step().portrait)
  assert.equal(app.hash(),link)
  down('KeyW')
  tap('KeyF')
  const opened = step()
  assert(dialog.open && !opened.portrait)
  assert.equal(opened.x,start.x)
  assert.equal(opened.z,start.z)
  const title = () => dialog.querySelector('h2').textContent
  const first = checkPortraitSequence(prompt,dialog,title)
  tap('Escape')
  const closed = step()
  up('KeyW')
  assert(!dialog.open && closed.portrait && closed.focusCount>opened.focusCount)
  assert.equal(closed.x,start.x)
  assert.equal(closed.z,start.z)
  prompt.click()
  assert(dialog.open && title()===first)
  dialog.querySelector('button').click()
  checkPortraitRange(prompt,dialog,title)
})

function checkPortraitSequence(prompt,dialog,title) {
  const first = title()
  assert.match(first,/Thorning-Schmidt/)
  assert(prompt.getAttribute('aria-label').includes(first))
  const names = new Set()
  for (let i=0; i<16; i++) {
    names.add(title())
    assert.match(dialog.querySelector('p').textContent,/^Statsminister .*\d{4}/)
    tap('ArrowRight')
  }
  assert.equal(names.size,16)
  assert.equal(title(),first)
  tap('ArrowLeft')
  assert.notEqual(title(),first)
  tap('KeyR'); tap('KeyM'); tap('KeyD')
  assert($('atlas').hidden && dialog.open)
  return first
}

function checkPortraitRange(prompt,dialog,title) {
  app.face(0,-1.3)
  assert(!step().portrait)
  tap('KeyF')
  assert(!dialog.open,'looking down should not open a portrait')
  walk([48,17.9,'upper',8.43,23])
  walk([42.4,17.9,'upper',8.43,23])
  app.face(-Math.PI/2,.24)
  assert(!step().portrait,'too far from the painting')
  walk([39,17.9,'upper',8.43,23])
  walk([39,17.23,'upper',8.43,23])
  app.face(Math.PI/2,.24)
  assert(step().portrait)
  prompt.click()
  assert(dialog.open)
  assert.match(title(),/Nyrup/)
  app.follow('#landstingssalen')
  const next = step()
  at(next,'upper',8.43,11)
  assert(!dialog.open && !next.portrait)
}

test('portrait bay / continuous row, square pier and closed side door', () => {
  app.visit(23)
  step()
  assert(!app.valid(45.3,19.9) && !app.valid(41,15.5), 'walked through a support')
  assert(!app.valid(51.5,23.5) && !app.valid(53.3,19.9), 'walked through door or glazing')
  function look(x,z,angle,name) {
    walk([x,z,'upper',8.43,23])
    app.face(angle,.24)
    assert(step().portrait)
    assert.match($('portraitPrompt').getAttribute('aria-label'),name)
  }
  look(52.18,18.65,0,/Kampmann/)
  look(46.43,18.65,0,/Schlüter/)
  look(46.48,21.1,Math.PI,/Eriksen/)
  walk([46.48,17.9,'upper',8.43,23])
  walk([44.3,17.9,'upper',8.43,23])
  walk([44.3,16.84,'upper',8.43,23], {precise:true})
  app.face(-1.23,.24)
  assert(!step().portrait, 'selected Schlüter through the plaster return')
})

test('reading desk alias / conversation and reading room links',()=>{
  app.follow('#laesesalen')
  const desk=step()
  at(desk,'upper',8.43,4)
  assert.equal(desk.x,44.65)
  assert.equal(desk.z,-1)
  for(const [id,hash,name] of [
    [4,'#laesepulten','Læsepulten'],[24,'#samtalevaerelset','Samtaleværelset'],
    [25,'#laesevaerelserne','Læseværelserne'],[26,'#landstingets-laesesal','Landstingets Læsesal']
  ]){
    tap('KeyM')
    const button=$('destinations').children[id]
    assert.equal(button.textContent,name)
    if(id===26)assert.equal(button.getAttribute('aria-description'),'nu mødelokale, formentlig 1-133')
    button.click()
    at(step(),'upper',8.43,id)
    assert.equal(app.hash(),hash)
    selection(id)
    const label=name+(id===26?' (nu mødelokale, formentlig 1-133)':'')
    assert($('chart').querySelector('svg').getAttribute('aria-label').includes(label))
  }
})

test('covered walker samples use the same interpolation in both shader stages',()=>checkWalkerShader(app.doors))
test('foyer walkers remain over clear level ground through both turns',()=>{
  app.visit(9)
  assert.equal(app.foyerWalkers(0).length,4)
  for(let i=0;i<=320;i++){
    for(const {x,y,z} of app.foyerWalkers(i/10)){
      assert(app.valid(x,z),'walker crossed a barrier at '+[x,z])
      for(const dz of [-.32,0,.32])near(y,groundFloor(x,z+dz),.005,'stride left the floor')
    }
  }
})
test('clock passage / outer aisles, open centre and back into Landstingssalen',()=>{
  app.visit(11)
  step()
  const room=26
  const route=[[41,19.75,23],[34.5,19.75,'Passagen under uret'],[30,19.75,room],
    [30.74,19.75,room],[30.74,16.63,room],[21.75,16.63,room],
    [21.75,22.87,room],[30.74,22.87,room],[30.74,19.75,room]]
  for(const [x,z,id] of route){
    walk([x,z,'upper',8.43,id])
    if(id===room)assert.equal($('area').textContent,'Du er her: Landstingets Læsesal (nu mødelokale, formentlig 1-133)')
  }
  walk([25.5,19.75,'upper',8.43,room])
  push(Math.PI/2,'x',25.3)
  assert(!app.valid(32.4,20.44)&&!app.valid(34.5,18.64),'jamb or side panelling')
  assert(!app.valid(29.3,20.8)&&!app.valid(25.25,18.2),'short and long tables')
  assert(!app.valid(27.475,22.08),'chair')
  assert(!app.valid(27.88,18.735)&&!app.valid(27.88,20.765),'paired floor displays')
  assert(!app.valid(24.8,19.75),'large floor display')
  assert(app.valid(26.2,18.87)&&app.valid(26.2,20.63),'open centre')
  assert(!app.valid(30.8,24)&&!app.valid(20.6,17.57),'side door or window')
  tap('KeyM')
  const plan=$('chart').querySelector('svg').innerHTML
  assert.match(plan,/Landstingets Læsesal · mødelokale/)
  assert.match(plan,/Læseværelserne/)
  assert.match(plan,/Gennemgangsværelset/)
  assert.match(plan,/Samtaleværelset/)
  assert.match(plan,/Læsepulten/)
  selection(room)
  tap('Escape')
  for(const [x,z,id] of route.slice(0,3).reverse())walk([x,z,'upper',8.43,id])
  walk([41,25.5,'upper',8.43,11])
})

test('virtual gallery / direct link, all five studies and exit to another stop',()=>{
  app.follow('#galleriet')
  assert(step().art)
  const viewer = $('artViewer')
  assert.match($('artPrompt').getAttribute('aria-label'), /Virtuelt galleri: Skovbrynet/)
  $('artPrompt').click()
  assert(viewer.open && !step().art)
  tap('ArrowLeft')
  assert.equal($('artTitle').textContent,'Engen')
  $('artPrev').click()
  assert.equal($('artTitle').textContent,'Morgendis')
  assert.match(viewer.querySelector('canvas').getAttribute('aria-label'), /disen/)
  $('artPrev').click()
  assert.equal($('artTitle').textContent,'Kystlys')
  tap('ArrowLeft')
  assert.equal($('artTitle').textContent,'Ved vandet')
  $('artNext').click()
  tap('ArrowRight')
  assert.equal($('artTitle').textContent,'Morgendis')
  tap('Escape')
  assert(!viewer.open && step().art)
  tap('KeyF')
  assert(viewer.open)
  app.follow('#vandrehallen')
  assert(!viewer.open && !step().art)
})

function reader(kind) {
  const law = kind==='law'
  if (law) app.face(-Math.PI/2,-.65)
  const dialog = $(law ? 'lawBook' : 'artViewer')
  assert(step()[kind], 'missing F prompt')
  tap('KeyF')
  const s = step()
  assert(dialog.open && !s[kind], 'reader not open')
  if (law) {
    const numbers = dialog.querySelector('article').querySelectorAll('strong').map(n=>Number(n.textContent.match(/\d+/)?.[0]))
    assert.deepEqual(numbers,Array.from({length:17},(_,i)=>23+i),'section numbers')
  } else {
    assert.match(dialog.querySelector('canvas').getAttribute('aria-label'), /bøge/, 'painting needs a description')
  }
  down('KeyW')
  const after = step()
  up('KeyW')
  assert(after.x===s.x && after.z===s.z,'movement during reading')
  dialog.querySelector('button').click()
  assert(!dialog.open && step()[kind],'reader close')
  app.face(0)
  assert(!step()[kind],'stale prompt')
}
test('a new link dismisses the law reader and clears its shortcut',()=>{
  app.follow('#grundloven')
  assert(step().law)
  tap('KeyF')
  assert($('lawBook').open)
  app.follow('#laesesalen')
  assert(!$('lawBook').open)
  at(step(),'upper',8.43,4)
  app.follow('#grundloven')
  assert(step().law)
  app.follow('#laesesalen')
  tap('KeyF') // before the next animation frame
  assert(!$('lawBook').open)
  at(step(),'upper',8.43,4)
})

for (const [id,kind] of [[14,'law'],[3,'art']]) test(`direct ${kind} / F / movement lock / close`,()=>{
  app.visit(id)
  reader(kind)
})

const entrance = [[72,-17.36,'outside',0,8],[57.6,-17.36],[54.5,-18.5],[52,-18.5,'ground',2.43,9]]
const foyer = [...entrance,[41,-18.5,'ground',2.43,9]]
// From the flags across the broad approach, then both level rail breaks
// inside each well. The same points are walked in reverse by trip().
function grandStair(dir){
  const z = run => -18.5+dir*(8.5+run)
  return [
    [41,z(-5.48),'ground',2.43,10],
    [41,z(-4.72),'ground',2.63,10],
    [41,z(-3.98),'ground',2.83,10],
    [41,z(-2.89),'ground',2.83,10],
    [41,z(-1.28),'ground',3.23,10],
    [41,z(.58),'ground',3.63,10],
    [41,z(1.70),'ground',3.63,10],
    [41,z(6.39),'stairs',5.58,10],
    [41,z(6.84),'stairs',5.58,10],
    [41,z(10.12),'stairs',6.93,10],
    [41,z(10.56),'stairs',6.93,10],
    [41,z(16),'upper',8.43]
  ]
}
const north = grandStair(-1), south = grandStair(1)
test('Hovedtrappen / apron cheeks, level upper crossing and direct arrival',()=>{
  app.visit(10)
  at(step(),'ground',2.43,10)
  for(const z of [-25.6,-11.4]){
    for(const x of [38.95,43.05])assert(!app.valid(x,z),'entry through apron handrail')
  }
  walk([41,-26.65,'ground',3.521,10])
  walk([41,-24.1,'ground',2.83,10])
  app.visit(2)
  at(step(),'upper',8.43,2)
  for(const z of [-18.5,-25.8,-11.2,-18.5])walk([42.15,z,'upper',8.43])
})
const aisle = [...foyer,...north,[44,-43,'upper',8.43],[44,-36,'upper',8.43,3]]
test('east entrance / exterior stone clears both stairs and the west passage',()=>{
  // From just outside the open doors, the first exterior backing along
  // these eye-level rays should be the far wall, not a cut through the hall.
  for (const slope of [-1,-.43,-.30,.50,1]) {
    near(app.entranceStoneX(slope),34.29,.1,`east wing backing at slope ${slope}`)
  }
})
trip('entrance',foyer)
trip('Forhallen / open pair and crossing behind both niches', [...entrance,
  [46,-18.5,'ground',2.43],[46,-17.96],[43.4,-17.96],[43.4,-14.2,'ground',2.816],
  [43.4,-22.8,'ground',2.816]],()=>{
  for(const z of [-14.2,-22.8]){
    assert(!app.valid(44.65,z),'walked through a sculpture')
    assert(app.valid(46,z),'outer approach blocked')
  }
  assert(!app.valid(45.22,-17.54),'walked through a door pull')
})
for(const side of [-1,1])trip('north stairs / lobby / chamber '+side, [...foyer,...north,
  [41,-45,'upper',8.43,2],[41+side*1.12,-49,'upper',8.43,2],
  [41+side*1.12,-52.2,'upper',8.43,2],[41+side*1.12,-53.2,'upper',8.43,'lobby'],
  [41,-54,'upper',8.43,'lobby'],[41,-63,'upper',8.43,5],[41,-73,'upper',8.43,5]])
test('Vandrehallen / north landing pier and gallery equipment',()=>{
  app.visit(3)
  at(step(),'upper',8.43,3)
  assert(app.valid(41,-45),'old landing pier still blocks approach')
  for(const z of [-51.6,-52.2,-52.8])assert(!app.valid(41,z),'walked through landing pier')
  for(const side of [-1,1]){
    assert(app.valid(41+side*3,-49),'old lobby restriction in the last hall bay')
    assert(app.valid(41+side*3,-52),'old transverse wall still blocks the landing')
    assert(app.valid(41+side*1.5,-53),'old leaves still block the landing')
    assert(!app.valid(41+side*3,-61),'walked through the chamber wall')
    assert(!app.valid(41+side*1.5,-62),'walked through folded door leaf')
  }
  assert(!app.valid(47.4,-48.5),'walked against the side door handle')
  assert(!app.valid(45.2,-36),'walked through gallery wall')
  assert(!app.valid(44.8,-28.1),'walked through bust pedestal')
  walk([43.81,-47,'upper',8.43,2])
  for(const z of [-40.84,-36,-28.1])for(const x of [43.5,44.5])
    assert(app.valid(x,z),`gallery pinched at ${x}, ${z}`)
})
trip('chamber landing / both arches around the square pier', [...foyer,...north,
  [42.12,-43,'upper',8.43],[42.12,-55,'upper',8.43,'lobby'],
  [50,-55,'upper',8.43,'lobby'],[50,-59.25,'upper',8.43,'lobby'],
  [41,-59.25,'upper',8.43,'lobby'],[41,-63,'upper',8.43,5]],()=>{
    for(const x of [35,46.75])assert(!app.valid(x,-52.36),'camera too close to return trim')
    assert(!app.valid(44,-59.48),'walked against the splayed door')
    assert(!app.valid(46.3,-56.9),'walked through the square pier')
    assert(!app.valid(53,-55),'walked through the window sill')
    assert(!app.valid(37.4,-59.6),'walked behind the curved desk')
    assert(!app.valid(45,-60.3),'walked onto the bench')
    assert(!app.valid(47.2,-60.16),'walked through threshold bust')
    assert(!app.valid(48.8,-60.26),'walked onto the second settee')
    assert(!app.valid(50.04,-59.94),'clipped the far arm of the settee')
    assert(!app.valid(51.6,-60.36),'walked against the glazed door pull')
    for(const z of [-58.07,-58.87,-59.7])
      assert(app.valid(51.22,z),'blocked the turn beyond the settee')
    for(const z of [-59.23,-58.4,-57.49])
      assert(app.valid(44.94,z),'blocked the view back through the arch')
})
trip('south stairs / portraits / Landstingssalen', [...foyer,...south,
  [41,13,'upper',8.43,2],[42.5,13,'upper',8.43,2],[42.5,17.9,'upper',8.43,23],
  [48,17.9,'upper',8.43,23],[50.25,19.9,'upper',8.43,23],[48,21.9,'upper',8.43,23],
  [41,21.9,'upper',8.43,23],[41,23,'upper',8.43,23],[41,28,'upper',8.43,11]])
trip('west window aisle / enclosed end', [...foyer,
  [36,-20.9,'ground',2.43],[36,-23.5,'ground',2.43],[32.2,-23.5,'ground',2.43],[32.2,-40.2,'ground',2.43]],()=>{
  assert(!app.valid(32.2,-41),'low aisle crossed into the wardrobe')
})

function cloakroom(side){
  const lane=side<41?39:43
  return [...foyer,[41,-28.15,'ground',3.63],[side,-28.15,'ground',3.63],
    [side,-43,'ground',3.63],[lane,-43,'ground',3.63],[lane,-52.25,'ground',3.63],
    [lane,-56.75,'ground',3.63],[41,-56.75,'ground',3.63]]
}
for(const side of [37.66,43.56]){
  trip(`Fællessalen / arch via ${side}, six steps and stage`, [...cloakroom(side),
    [41,-61,'ground',3.63],[41,-62.12,'ground',3.63,12],
    ...Array.from({length:6},(_,i)=>[41,-62.5-i*.3,'ground',3.48-i*.15,12]),
    [41,-69,'ground',2.73,12],[33,-69,'ground',3.18],[31,-69,'ground',3.63,12],
    [31,-65,'ground',3.63]],()=>{
    assert(!app.valid(41,-52.25),'walked through the pier')
    assert(!app.valid(27.29,-60),'walked into the bronze plinth')
    assert(!app.valid(41.87,-63),'walked across the rail')
    assert(!app.valid(43.99,-42),'entered visitor stair')
  })
  trip(`Portrait passage / via ${side} to bank threshold`, [...cloakroom(side),
    [28.5,-56.75,'ground',3.63],[28.5,-63.1,'ground',3.63],[26.05,-63.1,'ground',3.63]])
}
trip('ground side landing / private doors / partition', [...entrance,[48,-18.5,'ground',2.43],
  [48,-9.25,'ground',2.43,'Sidegang']],()=>{
  walk([45.7,-9.25,'ground',2.43,'Sidegang'])
  push(Math.PI/2,'x',45.31)
  walk([52.3,-9.25,'ground',2.43,'Sidegang'])
  push(-Math.PI/2,'x',52.69)
  walk([49,-8,'ground',2.43,'Sidegang'])
  push(Math.PI,'z',-7.65)
  assert(!app.valid(49,-7) && !app.valid(49,25),'walkable beyond side landing')
  tap('KeyM')
  const plan=$('chart').querySelector('svg').innerHTML
  assert.match(plan,/Sidegang/)
  tap('Escape')
  walk([48,-9.25,'ground',2.43,'Sidegang'])
})
// Pass between the chairs and the centreline plinth, then rejoin the aisle.
const pastHearth = [[44,-26],[45.2,-25.4],[45.2,-22],[42.2,-22],[42.2,-15],[45.2,-15]].map(([x,z])=>[x,z,'upper',8.43])
trip('upper hall between landings', [...foyer,...north,[44,-43,'upper',8.43],
  ...pastHearth,[45.2,6,'upper',8.43],[41,6,'upper',8.43]])
trip('gallery / Grundloven reader', [...aisle,[44,-26,'upper',8.43],[45.2,-24.5,'upper',8.43,14]],()=>reader('law'))
trip('Samtaleværelset / both doors and the window aisle around the table', [...aisle,
  [44,-26,'upper',8.43],[45.2,-24.5,'upper',8.43,14],[45.2,-22.3,'upper',8.43,2],
  [49.75,-22.3,'upper',8.43,24],[49.75,-23.4,'upper',8.43,24],
  [53.15,-23.4,'upper',8.43,24],
  [53.15,-18.5,'upper',8.43,24],[49.75,-18.5,'upper',8.43,24],
  [49.75,-14.55,'upper',8.43,24],[45.2,-14.55,'upper',8.43,2]],()=>{
    assert(!app.valid(51.45,-21.6),'walked through the round table')
    assert(!app.valid(48,-18.5),'opening through the chimney')
    walk([45.8,-17.2,'upper',8.43,2])
    push(-Math.PI/2,'x',46.48)
    walk([45.2,-14.55,'upper',8.43,2])
})
test('Samtaleværelset / Grundloven is out of sight behind the wall',()=>{
  app.visit(14)
  assert(step().law,'missing prompt in front of the case')
  walk([45.2,-22.3,'upper',8.43,2])
  walk([49.75,-22.3,'upper',8.43,24])
  walk([49.75,-24.19,'upper',8.43,24],{precise:true})
  // Round the open leaf and face the book within reading range.
  push(Math.PI/2,'x',48.59)
  app.face(1.2,-.32)
  assert(!step().law,'Grundloven prompt through the wall')
  tap('KeyF')
  assert(!$('lawBook').open,'opened Grundloven through the wall')
})
test('1926 offices / through the shared lobby, Bureau and Budstuen',()=>{
  app.visit(3)
  step()
  const route=[[43.81,-43],[49.43,-43,'Forrum til Rigsdagens Bureau'],
    [49.43,-48.85],[52,-48.85,'Bureauchefens værelse'],[49.43,-48.85],
    [49.43,-44.05],[52,-44.05,'Kontorchefens værelse'],[49.43,-44.05],
    [49.43,-35.6,'Rigsdagens Bureau · Ekspeditionskontoret'],[49.43,-32,'Budstuen'],
    [52,-32],[49.43,-32],[49.43,-35.6],[43.81,-35.6,3]]
  for(const [x,z,name] of route)walk([x,z,'upper',8.43,typeof name==='string'?name+' (1926, skitse)':name])
  assert(!app.valid(51.6,-38.7),'walked through the dispatch desk')
  assert(!app.valid(49,-28.2),'walked into the stair enclosure')
})
test('1926 offices / both chair rooms beyond the reading desk',()=>{
  app.visit(4)
  step()
  for(const [z,name] of [[-4.95,'Kassererkontoret'],[3,'Folketingets formands værelse'],[6.95,'Forrum til Landstingets formand']]){
    walk([45.2,z,'upper'])
    walk([49.65,z,'upper',8.43,name+' (1926, skitse)'])
    if(z===6.95){
      walk([51.15,z,'upper'])
      walk([51.15,11,'upper',8.43,'Landstingets formands værelse (1926, skitse)'])
      walk([51.15,z,'upper'])
    }
    walk([45.2,z,'upper'])
  }
  assert(!app.valid(47,-1),'walked through Læsepulten')
  assert(!app.valid(51.3,-1.08),'walked through the salon table')
})
test('Læseværelserne / clock passage and return to Folketingssalen',()=>{
  app.visit(5)
  chamber(step())
  const passage=[[41,-57.1],[29,-57.1],[29,-59.65],[24.82,-59.65],[24.82,-60.6],[23.75,-60.6],[23.75,-64]]
  const lobby=([x,z])=>walk([x,z,'upper',8.43,'lobby'])
  for(const point of passage)lobby(point)
  const room=walk([23.75,-67,'upper',8.43,25])
  assert(room.interior && !room.gallery && !room.visitor,'reading room replaced by chamber')
  assert(!app.valid(26.05,-67),'shortcut through the chamber wall')
  // Cross the wide arch beside the four tables, walk around the high
  // communal table, and return through the same arch towards the foyer.
  const circuit=[[24.3,-67.1],[24.3,-71.2],[16,-71.2],[16,-68],[10,-68],[10,-75.6],[16,-75.6],
    [16,-71.2],[24.3,-71.2],[24.3,-67.1],[23.75,-67]]
  for(const [x,z] of circuit)walk([x,z,'upper',8.43,25])
  assert(!app.valid(12,-71.2),'walked through the communal table')
  assert(!app.valid(13,-66.35),'walked through the sink cabinet')
  assert(!app.valid(12.88,-71.6),'walked through a stool')
  assert(app.valid(8.5,-71.2),'old cabinet still blocks the print wall')
  for(const point of passage.reverse())lobby(point)
  chamber(walk([41,-64.1,'upper',8.43,5]))
})
function hallSightline(){
  app.visit(2)
  at(step(),'upper',8.43,2)
  const {T,interior}=app.doors
  const solids=[]
  interior.traverseVisible(o=>{
    if(o.isMesh && o.material.visible && !o.material.transparent)solids.push(o)
  })
  return function hit(x,z,dx,dy,dz){
    const ray=new T.Raycaster(new T.Vector3(x,10.1,z),new T.Vector3(dx,dy,dz).normalize(),0,18)
    return ray.intersectObjects(solids,false)[0]?.point
  }
}
test('1926 offices / open sightlines through both gallery walls',()=>{
  const hit=hallSightline()
  // The old nave backing must also be open behind each pair of leaves.
  for(const z of [-43,-35.6,-4.95,3,6.95]){
    const view=hit(44,z,1,0,0)
    assert(view && view.x>49 && view.x<55,`office doorway or backing at ${z}: ${view?.x}`)
  }
})
test('Vandrehallen / clear Landsting approach to the raised shaft',()=>{
  const hit=hallSightline()
  // From the door aisle the raised shaft must be the first silhouette.
  near(hit(44.89,4.71,41-44.89,0,15.5-4.71).z,15.1,.12,'landing shaft obscured or absent')
  for(const x of [38.28,43.72]){
    // Sight across the stair head from the window aisle, then up at
    // the crown. Catch a residual capital or a hole in the soffit.
    const view=hit(38.44,-.21,x-38.44,0,8.21)
    assert(!view || view.z>10,'obstructed landing')
    near(hit(x,8.2,0,1,0).y,15,.1,'broken aisle vault')
  }
  assert(!app.valid(41,15.5) && !app.valid(45.3,19.9),'walked through a portrait-bay support')
})
test('Vandrehallen / views below both opposite stair balustrades',()=>{
  app.visit(2)
  at(step(),'upper',8.43,2)
  // From each upper aisle, look under the opposite lip at x=39.
  // Rails and piers may mask individual rays. A missing wall is not depth.
  for (const z of [-32.25,-5.35]) {
    assert(app.valid(43.408,z),`blocked viewpoint at z=${z}`)
    let deep = 0
    for (const down of [.49,.55,.61,.67]) for (const along of [-.6,-.3,0,.3,.6]) {
      const x = app.stairViewX(z,down,along)
      assert(Number.isFinite(x),`missing stair return at ${z}, ${down}, ${along}`)
      // The Landsting passage ends at the panelled wall x=36.4;
      // the opposite flight still looks through the open court arcade.
      if (x<(z< -20?36:37.1)) deep++
    }
    assert(deep>0,`no view into the court-side passage at z=${z}`)
  }
})
trip('Vandrehallen / reading desk', [...aisle,...pastHearth.slice(0,4),
  [41,-18.5,'upper',8.43,2],[42.2,-18.5,'upper',8.43],
  ...pastHearth.slice(4),[45.2,-1,'upper',8.43,4]])

function ride(ascending) {
  if (ascending) walk([20.1,-61],{boarding:true})
  else {
    assert(state().action,'missing lift action')
    app.face(0)
    tap('KeyE')
  }
  target = ascending ? 'lift up' : 'lift down'
  const s = followCabin(ascending)
  at(s,ascending?'upper':'ground',ascending?8.43:3.63,13)
  assert(Math.abs(s.x-20.1)<1 && s.z< -61.59 && s.z> -64,'wrong lift exit')
  step()
}

function followCabin(ascending) {
  let s = state(), midTrip = false
  for (let i=0;i<1200 && (s.waiting || s.riding);i++) {
    if (s.riding && Math.abs(s.y-7.1)<.1) {
      // Facing the doors from the landing, left goes up and right goes down.
      near(s.x,ascending?21.01:19.19,.03,'wrong paternoster cabin')
      near(s.z,-60.08,.03,'outside the moving cabin')
      midTrip = true
    }
    const prev = s
    s = step()
    assert(Math.abs(s.y-prev.y)<.2,'lift height discontinuity')
  }
  assert(midTrip && !s.waiting && !s.riding,'incomplete lift trip')
  return s
}
trip('paternoster / via Fællessalen to the clock passage and back', [...cloakroom(37.66),
  [28.5,-56.75,'ground',3.63],[28.5,-63.1,'ground',3.63],[20.1,-63.1,'ground',3.63,13]],()=>{
  for(const x of [26.05,37])assert(!app.valid(x,-59.65),'walked through the return stair')
  ride(true)
  const hall=[[20.1,-62.56],[24.82,-62.56],[24.82,-59.65],[29,-59.65],[29,-57.1],[41,-57.1]]
  for(const [x,z] of hall.slice(1))walk([x,z,'upper',8.43])
  for(const [x,z] of hall.slice(0,-1).reverse())walk([x,z,'upper',8.43])
  ride(false)
  walk([20.1,-63.1,'ground',3.63,13])
})
test('map jump cancels lift and clears pending interaction',()=>{
  app.visit(13); step(); tap('KeyE')
  assert(state().waiting)
  for(let i=0;i<250 && !state().riding;i++) step()
  assert(state().riding)
  $('inside').click(); tap('KeyE')
  chamber(step())
})

function sit(row,side) {
  target = `seat row ${row+1}, side ${side}`
  const z = -61.98+row*1.25
  const prompt = $('enter').textContent
  assert(state().action && prompt,'missing seat action')
  tap('KeyE')
  const s = step()
  assert(s.row===row,'wrong seat') // Math.round can produce -0 in front of row 0
  assert(s.action && $('enter').textContent && $('enter').textContent!==prompt,'missing stand action')
  near(s.seatZ,z,.01,'seat center')
  near(s.x,41+side*1.19,.01,'seat bank')
  near(s.z,z-.13-.14*row,.01,'seat z')
  near(s.y,15.5+.44*row+1.24,.021,'seated height')
  down('KeyW'); down('KeyE',true)
  const hold = step(90)
  up('KeyE'); up('KeyW')
  assert(hold.row===row && hold.x===s.x && hold.z===s.z,'movement or repeat dislodged seat')
  if (side<0) $('enter').click()
  else tap('KeyE')
  const aisle = step()
  at(aisle,'gallery',15.5+.34*row,20)
  assert(aisle.row==null && Math.abs(aisle.x-41)<.61,'did not stand in open aisle')
}
const visitorStair = [...entrance,[48,-18.5,'ground',2.43],[48,-26.765,'lower',2.43,21],
  [53.55,-26.765,'lower',4.68],[53.55,-28.935,'middle',4.68],
  [46.1,-28.935,'middle',8.43],[46.1,-26.765,'high',8.43],
  [53.55,-26.765,'high',11.98],[53.55,-28.935,'return',11.98],
  [46.1,-28.935,'return',15.53],[46.1,-28,'return',15.53]]
const galleryFoyer = [...visitorStair.slice(0,-1),[46.1,-30.65,'return',15.53],
  [51,-30.65,'return',15.53],[51,-35,'link',16.21],[51,-38.5,'gallery',16.21,22],[41,-38.5,'gallery',16.21,22]]
test('red corridor / canonical and legacy links / second-floor plan',()=>{
  for(const hash of ['#partigangen','#den-roede-gang']){
    app.follow(hash)
    const s=step()
    at(s,'red',15.53,15)
    selection(15)
    assert(!s.action && !s.portrait && s.sceneCount===1)
    tap('KeyM')
    const plan=$('chart').querySelector('svg').innerHTML
    assert.match(plan,/2\. sal/)
    assert.match(plan,/Den Røde Gang/)
    assert.match(plan,/Gruppeværelse/)
    $('destinations').children[15].click()
    assert.equal(app.hash(),'#den-roede-gang')
  }
  app.follow('#statsministerportraetter')
  assert(step().portrait)
  selection(23)
})

function checkDoorStep(direction) {
  const prev=state(),s=step()
  near(prev.x-s.x,direction*2.95*.025,1e-8,'threshold travel')
  near(s.z,prev.z,1e-8,'threshold alignment')
  near(s.y,17.2,.019,'flat sill')
  const view=app.doors.camera.rotation
  assert.equal(view.y,Math.PI/2)
  assert.equal(view.x,.12)
  assert(!s.action && app.valid(s.x,s.z))
  return s
}

trip('public stairs / open door / meeting room circuit / return',visitorStair,()=>{
  assert(!state().action)
  tap('KeyM')
  assert.match($('chart').querySelector('svg').innerHTML,/Den Røde Gang/)
  tap('Escape')
  // Face west across the landing. Keep a single held key through the
  // reveal; even a small snap, turn, or input reset would change this trace.
  app.face(Math.PI/2,.12)
  down('KeyW')
  for(let i=0;i<48;i++){
    if(i===27)tap('KeyE')
    const s=checkDoorStep(1)
    if(s.x>43)assert(s.red)
  }
  up('KeyW')
  at(state(),'red',15.53,15)
  walk([42.58,-1,'red',15.53,15],{sprint:true})
  push(Math.PI,'z',-.4)
  walk([42.58,-12,'red'])
  push(Math.PI/2,'x',41.12)
  walk([42.58,-15,'red'])
  const room=walk([39.18,-15,'red',15.53,'Gruppeværelse'])
  assert(!room.action)
  push(Math.PI/2,'x',38.73)
  for(const [x,z] of [[39.18,-10],[32.98,-10],[32.98,-20],[39.18,-20],[39.18,-15],[42.58,-15]])
    walk([x,z,'red',15.53])
  walk([42.58,-28,'red',15.53,15])
  // Back through the door with one held thumb gesture, keeping the view fixed.
  const stick=$('stick')
  stick.getBoundingClientRect=()=>({left:0,top:0,width:140,height:140})
  stick.setPointerCapture=()=>{}
  app.face(Math.PI/2,.12)
  stick.onpointerdown({button:0,pointerType:'touch',pointerId:1,clientX:70,clientY:130})
  for(let i=0;i<48;i++)checkDoorStep(-1)
  stick.onpointerup({pointerId:1})
  at(step(),'return',15.53,21)
})

test('upper door / solid jambs / lower gate stays separate',()=>{
  app.visit(15)
  const s=step()
  near(s.x,42.58,1e-8,'red axis')
  near(s.z,-25.5,1e-8,'red stop')
  assert.equal(app.doors.camera.rotation.y,Math.PI)
  tap('KeyM')
  near(parseFloat($('dot').style.rotate),Math.PI/2,1e-8,'red plan heading')
  assert.match($('chart').querySelector('svg').innerHTML,/Til trappen/)
  app.face(0)
  step()
  near(parseFloat($('dot').style.rotate),-Math.PI/2,1e-8,'reverse plan heading')
  tap('Escape')
  for(const z of [-29.05,-26.95]){
    walk([42.58,z,'red'])
    push(-Math.PI/2,'x',44.04)
    walk([42.58,z,'red'])
  }
  for(const z of [-28.65,-27.35]){
    walk([42.58,z,'red'],{precise:true})
    walk([46.1,z,'return',15.53,21],{sprint:true})
    walk([42.58,z,'red'],{sprint:true})
  }
  walk([42.58,-28,'red'])
  walk([46.1,-28,'return',15.53,21],{sprint:true})
  assert(!app.valid(48,-26),'passed through upper wall at lower gate')
  walk([46.1,-30.65,'return',15.53])
  walk([51,-30.65,'return',15.53])
  walk([51,-35,'link',16.21])
  walk([51,-30.65,'return',15.53])
  walk([46.1,-30.65,'return',15.53])
  walk([46.1,-28,'return',15.53])
  walk([42.58,-28,'red',15.53,15],{sprint:true})
})
for (const [row,z] of [-62.58,-60.73,-59.48].entries()) {
  trip(`visitor switchback / gallery / row ${row+1}`, [...galleryFoyer,[41,z,'gallery',15.5+row*.34,20]],
    ()=>sit(row,state().x<41?-1:1))
}
test('reset between frames clears seated action',()=>{
  app.visit(20); step(); tap('KeyE')
  assert.equal(step().row,0)
  tap('KeyR'); tap('KeyE')
  const s = step()
  at(s,'outside',0,0)
  assert(!s.action && s.row==null)
})

// At either jamb, push against the wall before sprinting through the gap.
for (const side of [-1,1]) for (let row=0;row<3;row++) {
  test(`bank ${side} row ${row+1} / rail and stair edges`,()=>{
    app.visit(22); step()
    function to(x,z,level,sprint=false) {
      return walk([x,z,level],{precise:true,sprint})
    }
    const a=41+side*.58, z=-61.98+1.25*row-.53
    to(a,-38.5,'gallery')
    to(a,z,'gallery')
    to(41+side*.84,z,'gallery')
    sit(row,side)
    assert(!to(state().x,-38.5,'gallery').action,'stale seat prompt')
    to(51+side*1.08,-38.5,'gallery')
    push(Math.PI,'z',-37.39)
    const b=51+side*.74, east=53.55+side*.24, west=46.1+side*.32
    const north=-28.935+side*.4,south=-26.765+side*.4
    to(b,state().z,'gallery')
    to(b,-30.65,'return',true)
    push(Math.PI,'z',-30.24)
    to(west,state().z,'return')
    to(west,north,'return')
    to(east,north,'return',true)
    if(!row)push(-Math.PI/2,'x',53.85)
    to(east,south,'high')
    to(west,south,'high',true)
    if(!row)push(Math.PI/2,'x',45.65)
    to(west,north,'middle')
    to(east,north,'middle',true)
    to(east,south,'lower')
    to(48+side*.65,south,'lower',true)
    const s = to(48+side*.65,-25.25,'ground',true)
    near(s.y,4.1,.021,'lower exit')
  })
}
trip('lower stair exit and re-entry', [...entrance,[48,-18.5,'ground',2.43],[48,-27,'lower',2.43]])

const outside = ([x,z,id,y=0]) => [x,z,'outside',y,id]
const ridebanen = [[0,119,0],[0,104,18],[0,67],[-7,67],[-7,55,17],[-7,44],[0,44]]
const court = [[0,20,1],[0,-42.25],[0,-52,16],[0,-94,6],[0,-85]]
const east = [[78.78,-85],[78.78,-66,19],[78.78,-38],[78.78,-17.36,8],[78.78,7],[92.3,7],[92.3,44],[73,44]]
trip('Slotspladsen / palace-side passage to Prins Jørgens Gård and back', [
  [-59.61,-90],[-59.61,-74],[-59.61,-67.25],[-59.61,-60],[-59.61,-55]
].map(outside))
trip('Rigsdagsgården / covered Ridebanen turn and back', [
  [67.37,45.28],[67.86,79.31],[66.94,81.86],[65.31,83.53],[63.37,85.01],
  [60.99,85.45],[59.25,85.56],[59.11,154.03]
].map(([x,z])=>outside([x,z,undefined,z<47?0:.18])),()=>{
  for(const [x,z] of [[65.5,79.38],[61.22,83.66],[60.15,134.72],[70.21,78],[71.95,96]])
    assert(!app.valid(x,z),`east loggia support or stable wall at ${x},${z}`)
})
trip('Ridebanen / De Kongelige Stalde / coach gallery and back', [
  [51,132.54],[54,132.54],[58,132.54,undefined,.18],[62,132.54,34,.18],
  [77.16,132.54,34,.18],[77.16,128,34,.18],[77.16,100.88,34,.18],[77.16,73,34,.18]
].map(outside),()=>{
  for(const [x,z] of [[77.21,71],[73.21,110],[80.21,122],[65.21,129],[-61.45,132.54],[66.21,107.5],[84.21,132.54]])
    assert(!app.valid(x,z),`stable boundary at ${x},${z}`)
})
const west = [[-78.31,-85],[-78.31,-68,19],[-78.31,-30],[-92,-30],[-92,44]]
for (const [name,route] of [['east',east],['west',west]]) {
  trip(`Ridebanen / tower / Kongeporten / Slotspladsen / ${name} loop`,
    [...ridebanen,...court,...route,...ridebanen.slice().reverse()].map(outside))
}
for (const side of [-1,1]) {
  test(`Ridebanen / pavilion setback ${side} / main gate and wicket`,()=>{
    app.visit(0)
    at(step(),'outside',0,0)
    for (const point of ridebanen.slice(1)) walk(outside(point))
    const to = (x,z) => walk(outside([side*x,z]))

    // Test the projecting front first, then enter the recess beside it.
    to(40.5,44)
    push(0,'z',side<0?43.72:43.53)
    to(40.5,44)
    to(22.25,44)
    to(22.25,34)
    push(-side*Math.PI/2,'x',side<0?-27.14:27.36)
    to(22.25,34)
    to(22.25,28.5)
    push(0,'z',side<0?27.63:27.36)

    // Clear the obstacles in front of the grille before crossing to the axis.
    to(22.25,31)
    to(0,31)
    to(0,22)
    to(0,31)
    to(14.67,31)
    to(14.67,22)
    to(14.67,31)
    to(0,31)
  })
}
test('courtyard blind bays and bridge parapets block passage',()=>{
  app.visit(0)
  assert(app.valid(77.1,36.8),'blocked centre recess')
  for(const x of [76.1,77.1,78.1]) assert(!app.valid(x,37.9),'open gallery door')
  for(const x of [68.9,84,86.6]) assert(!app.valid(x,36.95),'open pier or wicket cheek')
  for(const x of [-8.1,7.6]) assert(!app.valid(x,218.4),'open parapet')
})
for (const [name,side] of [['west',-1],['east',1]]) {
  trip(`Ridebanen / ${name} crossing and low arcade`,
    [[side*83,44],[side*58.6,44],[side*58.6,65]].map(outside))
  test(`${name} crossing clears the stonework but keeps both arcade piers`,()=>{
    app.visit(0)
    // The transverse opening should reveal the whole carriage-door recess.
    for(const x of [57.35,58.74,60.3])for(const y of [1.67,3.32]){
      assert.equal(app.linkHit([side*x,y,65],[0,0,1],6),undefined,'wall cuts through the transverse arch')
    }
    for (const z of [43.72,44,45.9]) {
      assert.equal(app.linkHit([side*52,1.67,z],[side,0,0],36),undefined,`blocked crossing at z=${z}`)
    }
    for (const z of [41.77,42.4]) assert(!app.valid(side<0?-66.56:65.5,z),'open pier base')
  })
}
test('east arch opens through the link; west gallery remains enclosed',()=>{
  app.visit(0)
  for (const x of [60.05,61.9,63.75]) {
    assert.equal(app.linkHit([x,1.67,65],[0,0,-1],30),undefined,`blocked east lane x=${x}`)
  }
  for (const x of [-60.5,-64.25]) assert(!app.valid(x,34),'open west gallery')
  const sash = app.linkHit([-55,1.67,55],[-7,4,-19.2],20)
  assert(sash,'missing west gallery')
  near(sash[2],41.14,.2,'west gallery hidden behind the arcade')
})
test('Ridebanen / arch and gallery seen from the arena and the east corner',()=>{
  app.visit(0)
  const arena = [40,1.67,80]
  assert.equal(app.linkHit(arena,[22,2,-44],50),undefined,'east view blocked from arena')
  assert.equal(app.linkHit([51,1.67,55],[10.9,1.2,-18.45],22),undefined,'east reveal blocked')
  const west = app.linkHit([-40,1.67,80],[-22,4,-44],50)
  assert(west,'missing west elevation')
  near(west[2],41.14,.2,'west arcade masks the middle sash')
})
const westAxis = -22.39
trip('Dronningeporten / apron, open doors and return to the court', [
  [-69.35,westAxis,'outside',0],[-65.75,westAxis,'outside',.347],[-58.95,westAxis,'outside',.65],[-57.85,westAxis],[-54.5,-24.5],
  [-51,-24.5,'arrival',.65]
],()=>{
  assert(!app.valid(-54.35,-24.5+1.25),'walked through jamb')
})
for (const side of [-1,1]) {
  test(`Dronningeporten / plinth ${side} and diagonal return across the apron`,()=>{
    app.seed(-65.75,westAxis+side*7)
    at(step(),'outside',0)
    push(-Math.PI/2,'x',-65.31)
    const foot = outside([-67.85,westAxis+side*6])
    walk(foot)
    walk([-60.35,westAxis,'outside',.65])
    walk(foot)
  })
}
trip('Prins Jørgens Gård / between the stands and plinth, around the side stair', [
  [-68.4,-12.75],[-66.2,-12.75],[-66.2,-1],[-60.5,12],[-60.5,15],[-60.5,22.2],[-59,22.2],
].map(outside),()=>{
  for (const [x,z] of [[-67.4,-13.4],[-67.4,-7],[-58.87,17.35],[-58.87,21.15]]) {
    assert(!app.valid(x,z),'walked through ironwork or side steps')
  }
  const landing = app.linkHit([-58.87,3,17.35],[0,-1,0],3)
  assert(landing,'missing side landing')
  near(landing[1],1.65,.02,'side landing height')
})
trip('Thorvaldsens Museum / court steps, bollard gap and west arcade', [
  [-74.25,-.79],[-74.96,-.79],[-75.91,-.79],[-86.95,10],[-92.05,18],
  [-92.05,28],[-88.31,39.5],[-88.31,44],[-83,44],
].map(outside),()=>{
  for(const x of [-86,-87.6,-89.2,-94.1]){
    const top=app.linkHit([x,1.67,21],[0,-1,0],2)
    near(top?.[1],.78,.04,'stone bollard height')
    assert(!app.valid(x,21),'walked through bollard')
  }
  assert(!app.valid(-93.6,26.5),'walked through lane lamp')
  const post=app.linkHit([-78,1.67,-.79],[-9.6,-1.2,21.79],26)
  near(post?.[2],20.83,.08,'step return masks the second bollard')
  assert.equal(app.linkHit([-92.05,1.67,17],[0,0,1],28),undefined,'blocked museum lane')
})
trip('Museum lane / square, Stormbroen and Stormgade landing', [
  [-88.31,39.5],[-88.31,55,'Bertel Thorvaldsens Plads'],
  [-87.4,85,'Bertel Thorvaldsens Plads'],[-110,85],[-110,141],
  [-101,161],[-101,193,'Vindebrogade'],[-101,211,'Stormbroen',.046],[-101,233,'Stormbroen',.046],[-101,237,'Stormgade'],
].map(outside),()=>{
  for(const [x,z] of [[-100.96,123.89],[-110,51],[-112,211],[-84,211],[-102,243]])
    assert(!app.valid(x,z),'crossed basin, steps, parapet or outer boundary')
  for(const [x,z] of [[-150,61],[-142,100],[-124,159],[-120,198]]){
    assert(!app.valid(x,z),'walked onto the canal')
    near(app.linkHit([x,1.67,z],[0,-1,0],5)?.[1],-1.9,.02,'paving across canal')
  }
  assert(!app.linkHit([-94,1.67,205],[0,0,1],90),'closed Stormgade sightline')
})
trip('Slotspladsen / chapel approach and return',
  [[0,-94],[-15,-92],[-76.22,-92],[-76.22,-102.66],[-89,-102.66]].map(outside))
test('Slotspladsen / walking shoulders follow the street and relocated pedestal',()=>{
  app.visit(0)
  assert(app.valid(-89,-102.66) && !app.valid(-91,-102.66),'chapel boundary')
  assert(!app.linkHit([-89,1.67,-102.66],[-47.065,-.48,-1.175],47.2),'blocked view to Højbro')
  // Palace-frame limits including the steep eastern approach.
  for(const [x,z] of [[-89,-104.25],[0,-139.75],[85,-167.15],[90,-169.75]]){
    assert(app.valid(x,z+.05),`lost shoulder at ${x}`)
    assert(!app.valid(x,z-.05),`walked onto Børsgade at ${x}`)
  }
  assert(app.valid(0,-110) && !app.valid(-.893,-119.64),'Frederik VII footprint')
})
checkWaterfront(test,app,near)
test('Rigsdagsgården: clear lanes, split arcade and recessed door',()=>{
  app.visit(0)
  for(const x of [61.9,67.88,70.52,85.48,92.3])
    assert.equal(app.linkHit([x,2.48,31],[0,0,1],11),undefined,`blocked gallery lane ${x}`)
  const door=app.linkHit([77.1,2.48,33],[0,0,1],6)
  assert(door && door[2]>37.5 && door[2]<38.5,'missing door behind the landing')
  const pier=app.linkHit([68.9,1.67,33],[0,0,1],6)
  assert(pier && pier[2]>36.8 && pier[2]<37.8,'missing support between low arches')
})
const galleryDiagonal=[[92.34,29.32],[67.76,28.72,null,.81],[67.367,45.283]].map(outside)
trip('mapped gallery diagonal / road to Ridebanen',galleryDiagonal)
trip('mapped gallery diagonal / Ridebanen to road',[...galleryDiagonal].reverse())
trip('outer arches and the stepped gallery',
  [[73,44],[61.9,44],[61.9,24.5],[92.3,24.5],[92.3,44],[85.48,44],
   [85.48,34,null,.81],[85.48,29,null,.81],[77.1,29,null,.81],[77.1,36.8,null,.81]].map(outside))
for(const x of [67.88,70.52])
  trip(`low gallery arch at ${x}`,[[x,24.5],[x,32,null,.81],[x,44]].map(outside))
trip('Tøjhusgade / beyond the archive and back through the stepped wicket',
  [[96.1,24.5,8,.115],[92.3,24.5,8],[92.3,32,8],[92.3,37,8],
   [92.3,44,'Tøjhusgade'],[92.3,78,'Tøjhusgade'],
   [92.3,109,'Tøjhusgade'],[86.2,109,'Tøjhusgade'],
   [86.2,44,'Tøjhusgade'],[85.48,44,'Tøjhusgade'],[85.48,34,8,.81],[85.48,29,8,.81]].map(outside),()=>{
    for(const x of [84.46,97])assert(!app.valid(x,85),'walked through street wall')
    assert(app.valid(92.3,112),'short of the crossing')
    assert(!app.valid(92.3,112.1),'past the pedestrian route')
    for(const x of [88.61,89.49,94.71,95.59])assert(!app.valid(x,46.6),'walked through bollard')
  })
trip('Rigsdagsgården / walk behind the archive lamps',
  [[96.1,-49,8,.115],[96.1,-3.765,8],[96.1,20.44,8,.115],[96.1,25,8,.115]].map(outside),()=>{
    for(const z of [-49,-41,-33,-25,-17,-9,1,11,20.44])assert(!app.valid(95.03,z),'walked through lantern')
    assert(!app.valid(96.9,20.44),'too close to the archive wall')
  })
test('Rigsdagsgården / raised flags, lantern and open views along both street routes',()=>{
  app.visit(8)
  const lamp=[96.1,1.785,20.44]
  near(app.linkHit(lamp,[0,-1,0],2)?.[1],.115,.005,'archive paving')
  near(app.linkHit(lamp,[-1,0,0],2)?.[0],95.03,.12,'lamp post')
  assert.equal(app.linkHit([96.1,1.785,-49],[0,0,1],74),undefined,'blocked archive walk')
  assert.equal(app.linkHit([92.3,1.67,32],[0,0,1],77),undefined,'blocked outer arch')
  assert.equal(app.linkHit([86.2,1.67,109],[0,0,-1],67),undefined,'blocked return walk')
  assert.equal(app.linkHit([85.48,2.48,34],[0,0,1],6),undefined,'low wicket lintel')
})
trip('Rigsdagsgården corner passage to Slotspladsen',
  [[61.4,-59,8],[61.4,-67.75],[61.4,-74],[61.4,-82,6]].map(outside))
for(const x of [60.99,61.81])
  trip(`pedestrian passage lane ${x}`,[[x,-65,8],[x,-81,6]].map(outside))
test('corner passage keeps both returns and the other end door solid',()=>{
  app.visit(0)
  for(const x of [60.44,62.36,64.53,95.11])for(const z of [-67.75,-72.25])
    assert(!app.valid(x,z),`open wall at ${x}, ${z}`)
})
trip('Slotspladsen to parliament entrance',[[78.78,-90],[78.78,-38],[78.78,-17.36]].map(outside).concat(foyer))
test('Kongeporten opens on approach and closes after exit',()=>{
  app.visit(1)
  assert(step().gate<.2, 'gate stayed open')
  walk(outside([0,-42]))
  near(state().gate,Math.PI/2,.02,'closed gate')
  walk(outside([0,-63]))
  assert(state().gate<.2, 'gate stayed open')
})
trip('Marble bridge center',[[0,119],[0,181],[0,219,7],[0,233,7]].map(outside))
for (const side of [-1,1]) {
  const axis=side<0?-7.8:7.43, rear=side<0?200.67:200.5
  const flag=side<0?-6.65:6.23
  trip(`raised bridge footway ${side}`,[
    [side*12,236],[side*12,232.85,null,.077],[side*11,232,null,.077],
    [side*9.5,232,null,.077],[side*7.9,231.5,null,.077],
    [flag,229,null,.077],[flag,208,null,.077],[axis,203,null,.10],
    [axis,rear,null,.18],[axis,196,null,.18],[axis,193],[axis,177],[0,171],[0,119]
  ].map(outside))
  trip(`Kongeporten raised aisle ${side} / around the stair cheeks`,[
    [side*4,-74,null,.145],[side*4,-65.7,null,.145],[side*1.6,-65.7],
    [side*1.6,-51.5],[side*4,-51.5,null,.145],[side*4,-48,null,.145]
  ].map(outside),()=>assert(!app.valid(side*4,-60.52),'walked through a stair cheek'))
  trip(`Kongeporten edge ${side}`,[[side*1.6,-85],[side*1.6,-35]].map(outside))
}
for (const [name,dir] of [['north',-1],['south',1]]) {
  test(`Vandrehallen / ${name} guard pier and both side aisles`,()=>{
    app.visit(2)
    at(step(),'upper',8.43,2)
    const to = (x,run) => walk([x,-18.5+dir*run,'upper',8.43])
    if(dir>0){
      push(Math.PI,'z',-16.31)
      to(39.8,2)
      to(39.8,6)
    }
    // The central pier stops a direct approach just before the cross-guard.
    to(41,6)
    push(dir<0?0:Math.PI,'z',-18.5+dir*6.8)
    to(41,6)
    // Follow the former column line past the alcoves, cross the high landing
    // and return on the opposite side. Both inner rails must still hold.
    to(38.28,6)
    to(38.28,15)
    push(-Math.PI/2,'x',38.6)
    to(38.28,15)
    // Step off the aisle into each open recess. The middle Landsting
    // bay faces the newspaper cabinet across the stair; it isn't stop 4.
    const bays=dir<0?[11.1875,15.5625,19.9375,24.3125]:[13.5,17.5,21.5]
    for(const run of bays){
      to(38.28,run)
      walk([36.3,-18.5+dir*run,'upper',8.43,'Samtalerum i Vandrehallen'])
      assert(!app.valid(35.5,-18.5+dir*run),'walked through a conversation table')
      to(38.28,run)
    }
    const crossing=dir>0?29:24
    to(38.28,crossing)
    to(43.72,crossing)
    to(43.72,15)
    push(Math.PI/2,'x',43.4)
    to(43.72,15)
    to(43.72,6)
    if(dir>0){
      to(42.2,6)
      to(42.2,0)
    }else to(41,6)
    to(41,0)
  })
}
test('Ridebanen / slide around diagonal fence corners on both sides without crossing',()=>{
  for(const side of [-1,1]){
    app.seed(side*4,74.5)
    app.face(-side*Math.PI/2)
    down('KeyW')
    try{
      for(let i=0;i<52;i++){
        const s=step(25),x=side*s.x
        // Front diagonal: x+z=81.1, then the horizontal rail at z=74.
        const u=Math.max(4.6,Math.min(7.1,(x-s.z+81.1)/2))
        assert(Math.hypot(x-u,s.z-(81.1-u))>=.345-1e-8,'cut the fence corner')
        if(x>7.1)assert(s.z<=73.655,'crossed the front rail')
      }
      assert(side*state().x>10,'caught on a diagonal rail')
    }finally{up('KeyW')}
  }
})
checkPalaceClearance(test,app)

test('Marmorbroen / climb and descend both city-bank returns without a recessed strip',()=>{
  const {T,out}=app.doors
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.3)
  const faces=[]
  out.updateMatrixWorld(true)
  out.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent||!mesh.material.visible)return
    const box=new T.Box3().setFromObject(mesh)
    if(box.max.z>=232&&box.min.z<=234&&box.min.y<.2&&box.max.y>=0)faces.push(mesh)
  })
  for(const x of [-13,-12,-11,10.5,12,13]){
    // The stone beneath each footfall should rise continuously, including
    // the joint where the top step used to drop back to the paving.
    let previous=0
    for(const z of [233.56,233.25,233.01,232.86]){
      ray.ray.origin.set(x,.2,z)
      const height=ray.intersectObjects(faces,false)[0]?.point.y
      assert(height>=previous-.001&&height<.1,`Unexpected drop or obstruction at ${x}, ${z}`)
      previous=height
    }
    assert(previous>.07)
    app.seed(x,235.61)
    for(const heading of [0,Math.PI]){
      app.face(heading)
      down('KeyW')
      try{
        for(let i=0;i<25;i++){
          const s=step(25)
          assert(app.valid(s.x,s.z))
          near(s.x,x,.001,'sideways deflection')
        }
      }finally{up('KeyW')}
      near(state().z,heading?235.61:231.985,.05,'bridge approach')
    }
  }
})

test('steering into a bridge rail, carriageway wall or stair cheek keeps forward progress',()=>{
  function along(x,dir){
    app.face(-dir*(Math.PI/2-.23))
    const start=state()
    down('KeyW')
    try{
      for(let i=0;i<12;i++){
        const s=step(50)
        assert(app.valid(s.x,s.z)&&dir*(s.x-x)<=.0001,'crossed the barrier')
      }
    }finally{up('KeyW')}
    const speed=start.mode==='outside'?5.8:2.95
    assert(start.z-state().z>speed*.6*.42,'stalled against the barrier')
  }
  app.visit(0)
  app.seed(6.96,214)
  along(7.01,1)
  app.seed(-5.04,-68)
  along(-5.05,-1)
  app.visit(10)
  walk([41,-26.65,'ground',3.521,10])
  walk([42.4,-26.65,'ground',3.521,10],{precise:true})
  along(42.42,1)
})

test('glancing contact slides past a Vandrehallen column and allows reversal',()=>{
  app.visit(2)
  // Glance off the rounded clearance of the axial hearth pier.
  app.face(Math.PI-.17)
  down('KeyW')
  let s
  for(let i=0;i<22;i++){
    s=step(90)
    assert(Math.hypot(s.x-41,s.z+15.5)>=.81,'cut through the column')
    assert(app.valid(s.x,s.z))
  }
  up('KeyW')
  assert(s.z> -14.65, 'stuck on the diagonal face of the column')
  down('KeyS')
  const reverse=step(90)
  up('KeyS')
  assert(reverse.z<s.z-.1,'could not step away')
})

test('same thumb can leave the queue; stale holds cannot reboard the lift',()=>{
  app.visit(13); step()
  const ring=$('stick')
  ring.getBoundingClientRect=()=>({left:0,top:0,width:117,height:117})
  ring.setPointerCapture=()=>{}
  const touch=(type,id,dy)=>ring['onpointer'+type]({
    pointerId:id,pointerType:'touch',button:0,clientX:58.5,clientY:58.5+dy
  })
  const queue=()=>{
    for(let i=0;i<30&&!state().waiting;i++)step(30)
    assert(state().waiting,'stick did not reach lift queue')
    return state()
  }
  touch('down',1,-40)
  const start=queue()
  touch('move',1,40)
  const back=step(30)
  assert(!back.waiting&&!back.riding&&back.z<start.z,'same thumb could not back out')

  const exit = checkStaleLiftHolds(touch,ring,queue)
  checkDownQueueExit(touch,exit)
})

function checkStaleLiftHolds(touch,ring,queue) {
  touch('move',1,-40)
  queue()
  for(let i=0;i<200&&state().waiting;i++)step(30)
  assert(state().riding&&!ring.classList.contains('held'),'boarding kept the stick')
  touch('up',1,0)
  touch('down',2,40)
  down('KeyS')
  for(let i=0;i<350&&state().riding;i++)step(30)
  const exit=state()
  assert(exit.upper&&!exit.riding,'failed to dismount')
  touch('move',2,40)
  down('KeyS',true)
  for(let i=0;i<5;i++)step(30)
  up('KeyS'); touch('up',2,0)
  assert(!state().waiting,'stale hold requeued the lift')
  assert(!state().riding,'stale hold reboarded the lift')
  assert.equal(state().z,exit.z,'stale hold moved off landing')
  return exit
}

function checkDownQueueExit(touch,exit) {
  // Facing out after the ride. Allow the down queue to align with the right cabin.
  $('enter').click()
  for(let i=0;i<16;i++)step(30)
  assert(state().waiting)
  touch('down',3,-40)
  const away=step(30)
  touch('up',3,0)
  assert(!away.waiting&&!away.riding&&away.z<exit.z&&app.valid(away.x,away.z),
    'cancelling the down queue trapped the walker against the wall')
}

test('walking past the paternoster does not queue a ride',()=>{
  app.visit(13)
  walk([22.55,-63.87,'ground'])
  const start=walk([22.55,-62.15,'ground'])
  const end=walk([18.75,start.z,'ground'])
  assert(!end.waiting&&!end.riding,'caught by a passing cabin')
})

test('backing out of a lift queue cancels waiting',()=>{
  app.visit(13);step();tap('KeyE')
  const start=state()
  assert(start.waiting)
  down('KeyS')
  const s=step(80)
  up('KeyS')
  assert(!s.riding&&!s.waiting&&s.z<start.z,'unable to back away from the lift')
})

test('both drinking poses retain exact full-mesh normals',checkDrinkingNormals)

test('a moving horse cannot pin the walker or be walked through',()=>{
  app.visit(0)
  const horse=[0,118.7,.76,1.3]
  app.movingObstacles.push(horse)
  try {
    down('KeyW')
    near(step(90).z,119,.001,'moved into the horse')
    up('KeyW')
    down('KeyS')
    for(let i=0;i<3;i++)step(90)
    up('KeyS')
    assert(state().z>120&&app.valid(state().x,state().z),'unable to step out of overlap')
    down('KeyW')
    for(let i=0;i<5;i++)step(90)
    up('KeyW')
    assert(state().z>=120,'reentered occupied space')
  }finally{app.movingObstacles.pop()}
})

console.log(`${passed}/${total} passed; ${frames} simulated frames`)
