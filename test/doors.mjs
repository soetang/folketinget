// Run with node test/doors.mjs. Distances are world metres.
import assert from 'node:assert/strict'
import { boot } from './host.mjs'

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
for (const x of [54.6, 55.36]) {
  app.seed(x, -18.5)
  app.face(Math.PI / 2)
  const frame = app.step()
  assert(frame.outside && frame.ground && frame.visitor && app.valid(x, -18.5))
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
assert.equal(failures.length, 0, failures.join('\n'))
