import {Frustum,Matrix4} from 'three'

const cache=new WeakMap()
const frustum=new Frustum(),viewProjection=new Matrix4()

function staticBatches(room){
 const batches=[]
 room.updateWorldMatrix(true,true)
 room.traverse(mesh=>{
  // Only flush() tags static indoor batches. Moving lift trim is untagged.
  if(!mesh.isInstancedMesh||mesh.userData.tower!==false||!mesh.visible||!mesh.frustumCulled)return
  mesh.computeBoundingBox()
  const box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
  batches.push({mesh,box,culled:false})
 })
 cache.set(room,batches)
 return batches
}

export function cullRooms(camera,rooms){
 camera.updateWorldMatrix(true,false)
 viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 frustum.setFromProjectionMatrix(viewProjection)
 // Group visibility and per-pass clipping remain independent of the camera frustum.
 for(const room of rooms){
  if(!room.visible)continue
  const batches=cache.get(room)??staticBatches(room)
  for(const batch of batches){
   const {mesh,box}=batch
   if(!mesh.visible&&!batch.culled)continue
   batch.culled=!frustum.intersectsBox(box)
   mesh.visible=!batch.culled
  }
 }
}
