import {includeInstances} from './render/instance-bounds.js'
import {Box3,Frustum,Matrix4,Vector3} from 'three'

const cache=new WeakMap()
const frustum=new Frustum(),viewProjection=new Matrix4(),corner=new Vector3()

// Standard materials discard the negative half-space in the fragment
// shader. Skip a whole batch only if even its farthest corner is outside.
export function clipped(box,plane){
 if(!plane)return false
 const {x,y,z}=plane.normal
 corner.set(x<0?box.min.x:box.max.x,y<0?box.min.y:box.max.y,z<0?box.min.z:box.max.z)
 return plane.distanceToPoint(corner)<-.01
}

function staticBatches(room){
 const batches=[]
 room.traverse(mesh=>{
  // Only flush() tags static indoor batches. Moving lift trim is untagged.
  if(!mesh.isInstancedMesh||mesh.userData.tower!==false||!mesh.visible||!mesh.frustumCulled)return
  batches.push({mesh,box:null,culled:false})
 })
 const state={batches,next:0,instance:0,projection:new Matrix4(),plane:null}
 cache.set(room,state)
 return state
}

function measure(state,budget){
 const batch=state.batches[state.next],{mesh}=batch
 if(!batch.box)batch.box=new Box3()
 const begin=state.instance,end=Math.min(mesh.count,begin+budget)
 includeInstances(batch.box,mesh,begin,end)
 state.instance=end
 if(end===mesh.count){
  mesh.boundingBox=batch.box
  batch.box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
  state.next++
  state.instance=0
 }
 return end-begin
}

// Only the likely next room receives a slice, after the current view.
// No renderer calls, material uploads, timers or speculative shadow work.
export function prepareRoom(room){
 const state=cache.get(room)??staticBatches(room)
 if(state.next===state.batches.length)return false
 const until=performance.now()+.45
 // Cap both work and time; charge a few instances for each batch switch.
 let budget=864
 do{
  budget-=measure(state,Math.min(96,budget))+8
 }while(budget>0&&state.next<state.batches.length&&performance.now()<until)
 return true
}

// A quick turn or direct map jump must never wait for the next slice.
function finishRoom(state){
 while(state.next<state.batches.length)measure(state,Infinity)
}

function outsideView(mesh,box,plane){
 return !frustum.intersectsBox(box)||(!mesh.material.isShaderMaterial&&clipped(box,plane))
}

// A shadow bake bypasses cullRoom. The same render also draws lit surfaces
// and screens for the new camera. Release only this cache's visibility flags.
export function revealForBake(room){
 const state=cache.get(room)
 if(!state)return
 for(const batch of state.batches){
  if(batch.culled)batch.mesh.visible=true
  batch.culled=false
 }
 state.valid=false
}

function sameView(state,plane,occluded){
 return state.valid&&state.occluded===occluded&&state.plane===plane&&state.projection.equals(viewProjection)
}

export function cullRoom(camera,room,plane,occluded){
 if(!room.visible)return
 camera.updateWorldMatrix(true,false)
 viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const state=cache.get(room)??staticBatches(room)
 // The room transforms and section planes are fixed. A stationary camera
 // can reuse visibility while the lift, walkers and other actors move.
 if(sameView(state,plane,occluded))return
 finishRoom(state)
 state.valid=true
 state.occluded=occluded
 state.plane=plane
 state.projection.copy(viewProjection)
 frustum.setFromProjectionMatrix(viewProjection)
 for(const batch of state.batches){
  const {mesh,box}=batch
  if(!mesh.visible&&!batch.culled)continue
  batch.culled=outsideView(mesh,box,plane)||!!occluded?.(box,camera.position)
  mesh.visible=!batch.culled
 }
}
