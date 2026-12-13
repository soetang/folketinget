import {Frustum,Matrix4,Vector3} from 'three'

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
  mesh.computeBoundingBox()
  const box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
  batches.push({mesh,box,culled:false})
 })
 const state={batches,projection:new Matrix4(),plane:null}
 cache.set(room,state)
 return state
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
