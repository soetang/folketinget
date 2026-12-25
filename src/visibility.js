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

// Build consecutive ranges during the same bounded preparation slices.
// A slice may finish mid-range. Only completed ranges enter world space.
function runsFor(mesh){
 const {geometry,material,count}=mesh
 const faces=(geometry.index??geometry.attributes.position).count/3
 if(count<2||faces<48||faces*count<6000)return
 if(material.isShaderMaterial||material.displacementMap||mesh.instanceColor||mesh.morphTexture)return
 const size=Math.max(1,Math.floor(640/faces))
 return {size,count,boxes:[]}
}

function measureRuns(batch,begin,end){
 const {mesh,runs}=batch
 const {size,boxes,count}=runs
 while(begin<end){
  const index=Math.floor(begin/size)
  const box=boxes[index]??=new Box3()
  const limit=Math.min((index+1)*size,count)
  const stop=Math.min(end,limit)
  includeInstances(box,mesh,begin,stop)
  if(stop===limit){
   batch.box.union(box)
   box.applyMatrix4(mesh.matrixWorld).expandByScalar(.01)
  }
  begin=stop
 }
}

function hidden(box,plane,occluded,eye){
 return !frustum.intersectsBox(box)||clipped(box,plane)||!!occluded?.(box,eye)
}

// Pack in the original order. Remember the source index at each slot
// so a moving camera with unchanged survivors never dirties the buffer.
function trim({mesh,runs},plane,occluded,eye){
 const {boxes,count,size}=runs
 let n=0,changed=false
 for(let i=0;i<boxes.length;i++){
  if(hidden(boxes[i],plane,occluded,eye))continue
  if(copyRun(mesh,runs,i,n))changed=true
  n++
 }
 if(changed)mesh.instanceMatrix.needsUpdate=true
 mesh.count=n*size
 if(n&&runs.order[n-1]===boxes.length-1)mesh.count-=boxes.length*size-count
 return !n
}

function copyRun(mesh,runs,i,n){
 if(runs.order[n]===i)return false
 runs.order[n]=i
 const width=runs.size*16
 const length=Math.min(width,runs.source.length-i*width)
 for(let k=0;k<length;k++)mesh.instanceMatrix.array[n*width+k]=runs.source[i*width+k]
 return true
}

function restore({mesh,runs}){
 mesh.count=runs.count
 mesh.instanceMatrix.array.set(runs.source)
 mesh.instanceMatrix.needsUpdate=true
 for(let i=0;i<runs.order.length;i++)runs.order[i]=i
}

function staticBatches(room){
 const batches=[]
 room.traverse(mesh=>{
  // Only flush() tags static indoor batches. Moving lift trim is untagged.
  if(!mesh.isInstancedMesh||mesh.userData.tower!==false||!mesh.visible||!mesh.frustumCulled)return
  batches.push({mesh,runs:runsFor(mesh),box:null,culled:false})
 })
 const state={batches,next:0,instance:0,projection:new Matrix4(),plane:null}
 cache.set(room,state)
 return state
}

function measure(state,budget){
 const batch=state.batches[state.next],{mesh}=batch
 if(!batch.box)batch.box=new Box3()
 const begin=state.instance,end=Math.min(mesh.count,begin+budget)
 if(batch.runs)measureRuns(batch,begin,end)
 else includeInstances(batch.box,mesh,begin,end)
 state.instance=end
 if(end===mesh.count){
  mesh.boundingBox=batch.box
  batch.box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
  if(batch.runs){
   // Freeze the full sphere for Three's sort key and frustum test.
   if(!mesh.boundingSphere)mesh.computeBoundingSphere()
   const {runs}=batch
   runs.source=mesh.instanceMatrix.array.slice()
   runs.order=runs.boxes.map((_,i)=>i)
   runs.ready=true
  }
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

function unsupported(mesh,occluded){
 return occluded?.accepts&&(!occluded.accepts(mesh.material)||mesh.morphTexture)
}

function outsideView(batch,plane,occluded,eye){
 const {mesh,box}=batch
 if(!frustum.intersectsBox(box)||(!mesh.material.isShaderMaterial&&clipped(box,plane)))return true
 if(unsupported(mesh,occluded))occluded=undefined
 if(occluded?.(box,eye))return true
 return !!batch.runs&&trim(batch,plane,occluded,eye)
}

// A shadow bake bypasses cullRoom. The same render also draws lit surfaces
// and screens for the new camera. Restore full counts and release this cache's flags.
export function revealForBake(room){
 const state=cache.get(room)
 if(!state)return
 for(const batch of state.batches){
  if(batch.runs?.ready)restore(batch)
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
  const {mesh}=batch
  if(!mesh.visible&&!batch.culled)continue
  batch.culled=outsideView(batch,plane,occluded,camera.position)
  mesh.visible=!batch.culled
 }
}
