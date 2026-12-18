// Run with node test/doors.mjs. Distances are world metres.
import assert from 'node:assert/strict'
import { boot } from './host.mjs'

// Vandrehallen first draws the hall with the upper gallery hidden. After
// facing away, the first chamber frame must show both agenda screens, even
// though they do not cast shadows in the second bake.
function checkChamberArrival() {
  const walk = boot('#vandrehallen',{cull:true})
  const {hall,daylight} = walk.doors
  const screens = hall.children.filter(o => o.material?.map?.image?.width===960 &&
    o.material.map.image.height===540 && !o.castShadow)
  assert.equal(screens.reduce((n,o)=>n+o.count,0),2)
  assert(walk.step().hall)
  daylight.shadow.needsUpdate=false // Simulate the renderer finishing the bake.
  walk.visit(4)
  walk.step()
  assert(screens.every(o=>!o.visible),'route did not exercise culling')
  walk.visit(5)
  assert(walk.step().gallery && daylight.shadow.needsUpdate)
  assert(screens.every(o=>o.visible),'agenda missing on the first chamber frame')
  daylight.shadow.needsUpdate=false
  walk.step()
  assert(screens.every(o=>o.visible),'agenda missing after the bake')
}
checkChamberArrival()

const app = boot('#tilhoererlogen')
const { T, camera, hall, visitor, ground, out } = app.doors
const ray = new T.Raycaster()
const failures = []

function solids(...scenes) {
  const meshes = []
  for (const scene of scenes) scene.traverseVisible(mesh => {
    if (mesh.isMesh && mesh.material.visible && !mesh.material.transparent && mesh.material.depthWrite)
      meshes.push(mesh)
  })
  return meshes
}

function cast(direction, meshes, far) {
  ray.set(camera.position, direction.normalize())
  ray.near = camera.near
  ray.far = far
  return ray.intersectObjects(meshes, false)
}

// Look towards UDGANG from the gallery passage. Aim inside the plaster
// thickness, away from trim edges. Allow 1 mm for the finished opening,
// but detect coincident faces to 50 µm even at the far end of the passage.
let samples = 0, ties = 0, misses = 0
for (const z of [-57, -49, -44, -42]) {
  camera.position.set(41, 17.88, z)
  app.face(Math.PI)
  const frame = app.step()
  assert(frame.gallery && frame.hall && frame.visitor && app.valid(41, z))
  const meshes = solids(hall, visitor)
  for (const [x,y] of [[39.9,16.78],[42.1,16.78],[39.9,17.92],[42.1,17.92],[41.18,19.21]]) {
    const target = new T.Vector3(x, y, -40.45)
    const hits = cast(target.clone().sub(camera.position), meshes, -z - 39)
    const first = hits[0]
    samples++
    if (!first || first.point.distanceTo(target) > .001) {
      misses++
      failures.push(`Exit from z=${z}: missing or obstructed reveal at ${target.toArray()}`)
    } else if (hits.some(hit => hit.distance - first.distance < .00005 &&
        (hit.object !== first.object || hit.instanceId !== first.instanceId))) {
      ties++
      failures.push(`Exit from z=${z}: tied faces at ${target.toArray()}`)
    }
  }
}
console.log(`Tilhørerlogen: ${samples} rays, ${ties} ties, ${misses} misses`)
assert.equal(samples, 20)

// From the outside landing both scenes draw together. Compare the nearest
// exterior face with the actual interior along the stairs and west passage.
let views = 0, blocked = 0
for (const x of [57.7, 58.46]) {
  app.seed(x, -17.36)
  app.face(Math.PI / 2)
  const frame = app.step()
  assert(frame.outside && frame.ground && frame.visitor && app.valid(x, -17.36))
  assert(Math.abs(frame.y - 4.07) < .001, "landing eye height")
  const inside = solids(ground, visitor)
  const outside = solids(out)
  for (const slope of [-1, -.43, -.30, 0, .50, 1]) {
    const direction = new T.Vector3(-1, 0, slope)
    const [room] = cast(direction, inside, 32)
    const [wall] = cast(direction, outside, 32)
    views++
    if (!room || wall && wall.distance <= room.distance + .001) {
      blocked++
      failures.push(`Foyer from x=${x}, slope=${slope}: exterior x=${wall?.point.x}, interior x=${room?.point.x}`)
    }
  }
}
console.log(`East foyer: ${views} rays, ${blocked} blocked or missing`)
assert.equal(views, 12)
// Walk out through the new side return, then look back through it. The
// gallery stem is reached by turning north, not through this opening.
app.visit(15)
const {redHall}=app.doors
function advance(yaw,frames){
  app.face(yaw)
  app.key('keydown','KeyW')
  for(let i=0;i<frames;i++)app.step(25)
  app.key('keyup','KeyW')
}
advance(0,34)
for(const station of ['passage','reveal','landing']){
  if(station==='reveal')advance(-Math.PI/2,31)
  if(station==='landing')advance(-Math.PI/2,17)
  const east=station!=='landing'
  app.face(east?-Math.PI/2:Math.PI/2)
  const frame=app.step()
  const {x,z}=camera.position
  assert(frame.red && frame.visitor && app.valid(x,z),station)
  assert.equal(frame.mode,east?'red':'visitor')
  const meshes=solids(visitor,redHall,...(frame.hall?[hall]:[]))
  for(const slope of [-.22,0,.22]){
    const [hit]=cast(new T.Vector3(east?1:-1,0,slope),meshes,15)
    assert(hit && (east?hit.point.x>46.8:hit.point.x<41),
      `obstructed or missing side return at ${station}: ${hit?.point.toArray()}`)
  }
}
const threshold=solids(visitor,redHall)
for(const z of [-28.65,-28,-27.35])for(const x of [44.36,44.57,44.59,44.9,45.19,45.21,45.55]){
  camera.position.set(x,17.2,z)
  const [floor]=cast(new T.Vector3(0,-1,0),threshold,2)
  const [ceiling]=cast(new T.Vector3(0,1,0),threshold,5)
  assert(floor && Math.abs(floor.point.y-15.53)<.02 && ceiling, `open threshold at ${x},${z}`)
}
console.log('Logetrappen: 9 reciprocal doorway rays, 21 floor and ceiling pairs')

// A walkable gap also needs a clear line of sight. Check both faces of
// the casing: the dado and the painted frieze are separate from the wall.
function checkHallDoor(x,z,direction) {
  for(const sign of [-1,1]){
    const dx=sign*direction
    camera.position.set(x-dx,10.1,z)
    app.face(-dx*Math.PI/2)
    const frame=app.step()
    assert(frame.upper && frame.interior && app.valid(x,z))
    const meshes=solids(app.doors.interior,ground,hall)
    for(const y of [9.24,10.1,10.36]){
      camera.position.y=y
      const [hit]=cast(new T.Vector3(dx,0,0),meshes,60)
      assert(hit && hit.distance>1.75,`blocked or unbounded view through ${x},${z} at ${y}, direction ${dx}`)
    }
  }
}
app.visit(2)
checkHallDoor(48,-22.3,1)
checkHallDoor(48,-14.55,1)
checkHallDoor(35.4,-57.1,-1)
console.log('Vandrehallen: 18 reciprocal doorway rays')
assert.equal(failures.length, 0, failures.join('\n'))

// The inner doorway sits off centre in the portrait wall. Look past the
// open leaves from both sides, including behind the right-hand portrait.
function checkClockDoor(){
  const meshes=solids(app.doors.interior)
  for(const dx of [-1,1]){
    const x=33.5-dx*2
    app.face(-dx*Math.PI/2)
    camera.position.set(x,10.1,-57.1)
    const frame=app.step()
    assert(frame.upper && frame.interior && app.valid(x,-57.1))
    for(const z of [-58.4,-57.1,-55.8]){
      for(const y of [8.55,9.5,10.1,10.97,11.74,13.07]){
        camera.position.set(x,y,z)
        const [hit]=cast(new T.Vector3(dx,0,0),meshes,2.5)
        if(z===-57.1 && y<11.1)assert(!hit,'obstructed clock doorway')
        else assert(hit && Math.abs(hit.point.x-33.5)<.4,
          `open clock surround at ${x},${y},${z}`)
      }
    }
  }
}
checkClockDoor()
console.log('Clock passage: 36 reciprocal jamb, lintel and opening rays')

// Oblique views expose the end of the schedule-board wall. If the panel,
// rail and plaster share an end face, the visible finish changes with each step.
function checkScheduleCorner(){
  app.visit(2)
  const meshes=solids(app.doors.interior)
  for(const [x,z] of [[39.4,-50.35],[38.15,-51.15],[37.1,-51.85]]){
    assert(app.valid(x,z),'schedule approach no longer walkable')
    camera.position.set(x,10.1,z)
    for(const y of [8.54,9.24,10.01,10.14]){
      const target=new T.Vector3(35.3,y,-52.72)
      const hits=cast(target.clone().sub(camera.position),meshes,6)
      const first=hits[0]
      assert(first && first.point.distanceTo(target)<.001,`missing corner at ${x},${y},${z}`)
      const tied=hits.some(hit=>hit.distance-first.distance<.00005 &&
        (hit.object!==first.object || hit.instanceId!==first.instanceId))
      assert(!tied,`competing wall finishes at ${x},${y},${z}`)
    }
  }
}
checkScheduleCorner()

// The two casings have different apertures. Check the complete passage,
// including shallow upward views and the underside from inside the reveal.
function checkChamberView(sign){
  const z=sign>0?-64.1:-59
  camera.position.set(41,10.1,z)
  app.face(sign>0?Math.PI:0)
  const frame=app.step()
  assert(frame.hall && frame.interior && app.valid(41,z))
  const meshes=solids(app.doors.interior,hall)
  for(const x of [40.6,41,41.4]){
    camera.position.set(x,10.1,z)
    for(const rise of [0,.16]){
      const [hit]=cast(new T.Vector3(0,rise,sign),meshes,4.5)
      assert(!hit,`blocked chamber view at ${x},${z}, slope ${rise}: ${hit?.point.toArray()}`)
    }
  }
  checkSoffit(sign)
}

function checkSoffit(sign){
  camera.position.set(41,10.1,sign>0?-62:-60.9)
  app.face(sign>0?Math.PI:0,1.4)
  const frame=app.step()
  assert(frame.hall && frame.interior)
  camera.position.y=10.1
  const meshes=solids(app.doors.interior,hall)
  const [head]=cast(new T.Vector3(0,1,.08*sign),meshes,2)
  assert(head && Math.abs(head.point.y-(sign>0?11.005:11.09))<.001,'open or lowered chamber soffit')
}

function checkChamberThreshold(){
  app.visit(5)
  for(const sign of [-1,1])checkChamberView(sign)
  for(const side of [-1,1]){
    for(const z of [-62.5,-62,-61.32,-61,-60.65,-60.25])
      assert(app.valid(41+side*.4,z),'pinched chamber threshold')
    for(const [x,z] of [[1,-62],[.82,-61],[1.24,-60.25],[2.46,-60.3]])
      assert(!app.valid(41+side*x,z),'walked through chamber joinery')
  }
}
checkChamberThreshold()
console.log('Chamber: 12 reciprocal rays, both soffits and walking clearances')
console.log('Schedule board: 12 oblique rays, one visible wall finish each')

// Photo of the clock wall and RA 94618413: check the opening, not the
// outer sides of the timber piers or the floor of the upper seats.
function checkPressOpening() {
  hall.updateMatrixWorld(true)
  const solids = hall.children.filter(o => o.isMesh && !o.material.transparent)
  function recessed(u,y) {
    const origin = hall.localToWorld(new T.Vector3(11.45,y,3+u))
    const probe = new T.Raycaster(origin,new T.Vector3(1,0,0),0,4)
    const hit = probe.intersectObjects(solids,false)[0]
    assert(hit,'missing press lining')
    return hit.distance>1.75
  }
  for(const s of [-1,1]){
    assert(recessed(s*.9,2.56) && recessed(s*.9,3.8),'clear centre')
    assert(!recessed(s*1.04,3.3),'inner jamb')
    assert(!recessed(s*.5,2.46) && !recessed(s*.5,4.06),'writing ledge and soffit')
    assert(recessed(s*4.76,3.54) && !recessed(s*4.76,2.35),'side desk')
  }
}
checkPressOpening()

// Both curved oak fronts flank the steps, even when only the left
// counter is staffed. Check the bead, the clear aisle and both returns.
function checkDaisCounters(){
  app.visit(5)
  hall.updateMatrixWorld(true)
  const oak=hall.children.filter(o=>o.isMesh&&o.material.map===app.furniture.oak)
  for(const side of [-1,1]){
    for(const x of [3.58,4.85,6.12]){
      const origin=hall.localToWorld(new T.Vector3(side*x,1.76,-2.4))
      const probe=new T.Raycaster(origin,new T.Vector3(0,0,-1),0,.45)
      const hit=probe.intersectObjects(oak,false)[0]
      assert(hit&&Math.abs(hit.distance-.398)<.005,'missing rounded counter rim')
      assert(!app.valid(41+side*x,-75.76),'walked into the dais counter')
    }
    for(let i=0;i<=120;i++)
      assert(app.valid(41+side*(3.6+i*.025),-75.5),'blocked cross aisle below the counter')
  }
}
checkDaisCounters()

// A clear opening can still flicker when its lining shares a face with
// the plaster. Check the first visible surface from both approaches.
function checkStoneLining(){
  app.visit(34)
  app.step()
  out.updateMatrixWorld(true)
  const meshes=solids(out)
  function check(x,y,z){
    const target=new T.Vector3(x,y,z)
    const [first,...rest]=cast(target.clone().sub(camera.position),meshes,6)
    assert(first&&first.point.distanceTo(target)<.001,`missing lining at ${target.toArray()}`)
    assert(!rest.some(hit=>hit.distance-first.distance<.00005&&hit.object.material!==first.object.material),
      `overlapping finishes at ${target.toArray()}`)
  }
  for(const side of [-1,1]){
    camera.position.set(77.16,1.85,100.88+side*2)
    for(const z of [100.8,100.96]){
      check(76.36,1.53,z)
      check(77.96,1.53,z)
      check(77.21,2.58,z)
    }
  }
  for(const side of [-1,1]){
    camera.position.set(77.16+side*1.25,1.5,100.707)
    check(77.16+side*.9,1.5,100.707)
  }
  app.visit(8)
  app.step()
  for(const center of [61.31,71.19])for(const side of [-1,1]){
    camera.position.set(94.41,.75,center+side*1.62)
    check(97.01,.75,center+side*1.62)
    camera.position.set(94.41,1.67,center+side)
    for(const x of [97.14,97.36,97.61])check(x,.78,center+side*.8)
  }
}
checkStoneLining()
