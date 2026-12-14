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

// The matrices written by flush() are affine. Each coordinate is a sum
// of three independent terms, so pick the extreme corner per axis. Keep
// Three's add order, including for mirrored and sheared stair instances.
function cornerCoordinate({min,max},m,i,upper){
 const x=m[i],y=m[i+4],z=m[i+8]
 return x*((x<0)===upper?min.x:max.x)+
   y*((y<0)===upper?min.y:max.y)+
   z*((z<0)===upper?min.z:max.z)+m[i+12]
}

// Pause even within a large batch. Keep its partial bounds private while
// a map jump, turn or shadow bake can interrupt the approach.
function includeInstances(box,shape,matrices,begin,end){
 if(shape.isEmpty())return
 for(let i=16*begin;i<16*end;i+=16){
  box.min.x=Math.min(box.min.x,cornerCoordinate(shape,matrices,i,false))
  box.min.y=Math.min(box.min.y,cornerCoordinate(shape,matrices,i+1,false))
  box.min.z=Math.min(box.min.z,cornerCoordinate(shape,matrices,i+2,false))
  box.max.x=Math.max(box.max.x,cornerCoordinate(shape,matrices,i,true))
  box.max.y=Math.max(box.max.y,cornerCoordinate(shape,matrices,i+1,true))
  box.max.z=Math.max(box.max.z,cornerCoordinate(shape,matrices,i+2,true))
 }
}
function measure(state,budget){
 const batch=state.batches[state.next],{mesh}=batch
 const shape=mesh.geometry
 if(!shape.boundingBox)shape.computeBoundingBox()
 if(!batch.box)batch.box=new Box3()
 const begin=state.instance,end=Math.min(mesh.count,begin+budget)
 includeInstances(batch.box,shape.boundingBox,mesh.instanceMatrix.array,begin,end)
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

export function cullRoom(camera,room,plane){
 if(!room.visible)return
 camera.updateWorldMatrix(true,false)
 viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const state=cache.get(room)??staticBatches(room)
 // The room transforms and section planes are fixed. A stationary camera
 // can reuse visibility while the lift, walkers and other actors move.
 if(state.valid&&state.plane===plane&&state.projection.equals(viewProjection))return
 finishRoom(state)
 state.valid=true
 state.plane=plane
 state.projection.copy(viewProjection)
 frustum.setFromProjectionMatrix(viewProjection)
 for(const batch of state.batches){
  const {mesh,box}=batch
  if(!mesh.visible&&!batch.culled)continue
  batch.culled=outsideView(mesh,box,plane)
  mesh.visible=!batch.culled
 }
}
