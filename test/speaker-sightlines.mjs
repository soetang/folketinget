import {slabs,finishes,upperFloorCover} from '../src/render/upper-floor.js'
import assert from 'node:assert/strict'
import {BackSide,Matrix4} from 'three'
import {behindRearWall} from '../src/chamber/sightlines.js'

// Only opaque, axis-aligned solids can certify a section of the rear wall.
// Use the actual built instances: a wider door or raised sill must break the proof.
function opaque({geometry,material}){
 return (geometry.type==='BoxGeometry'||geometry.type==='PlaneGeometry')&&
  material.visible&&!material.transparent&&material.depthWrite&&!material.alphaTest
}

function validInstance(mesh,matrix,floors){
 if(!floors)return true
 return mesh.userData.tower===false&&mesh.material.side!==BackSide&&!mesh.material.displacementMap&&
  (mesh.geometry.type!=='PlaneGeometry'||matrix.elements[9]>0)
}

function solids(scene,low=8.39,high=12.4,floors=false){
 const result=[],matrix=new Matrix4()
 scene.traverseVisible(mesh=>{
  if(!mesh.isInstancedMesh||!opaque(mesh))return
  const {geometry}=mesh
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   matrix.premultiply(mesh.matrixWorld)
   if(!validInstance(mesh,matrix,floors))continue
   const box=geometry.boundingBox.clone().applyMatrix4(matrix)
   if(box.max.y<low||box.min.y>high)continue
   if(matrix.elements.slice(0,12).filter(n=>Math.abs(n)>1e-8).length===3)result.push(box)
  }
 })
 return result
}

function edges(boxes,k,a,b){
 const ends=boxes.flatMap(box=>[box.min[k],box.max[k]])
 return [...new Set([a,...ends.filter(x=>x>a&&x<b),b])].sort((x,y)=>x-y)
}

// A rectangle covering each open cell covers the entire section, edges included.
function cover(boxes,axis,w,u,l,r,v,b,t){
 const cross=boxes.filter(({min,max})=>min[axis]<=w&&max[axis]>=w&&
  min[u]<r&&max[u]>l&&min[v]<t&&max[v]>b)
 const xs=edges(cross,u,l,r),ys=edges(cross,v,b,t)
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
  assert(cross.some(({min,max})=>min[u]<=xs[i-1]&&max[u]>=xs[i]&&min[v]<=ys[j-1]&&max[v]>=ys[j]),
   `Uncovered ${axis}=${w} at ${u}=${xs[i-1]}, ${v}=${ys[j-1]}`)
 }
}

export function checkSightlines({hall,interior}){
 const walls=solids(hall)
 cover(walls,'z',-62.48,'x',31.96,39.82,'y',8.46,12.35)
 cover(walls,'z',-62.48,'x',42.18,50.04,'y',8.46,12.35)
 cover(walls,'z',-62.48,'x',39.82,42.18,'y',11.07,12.35)
 cover(walls,'z',-61.93,'x',28.1,37.9,'y',8.46,12.35)
 cover(walls,'z',-61.93,'x',44.1,53.9,'y',8.46,12.35)
 cover(walls,'y',8.4,'x',28.08,53.92,'z',-77.92,-62.08)
 cover(solids(interior),'y',8.4,'x',34.08,47.92,'z',-60.92,-45.08)
 const eye={x:41,y:10.87,z:-76}
 const behind=(x,y)=>behindRearWall({min:{x,y,z:-59},max:{x:x+.2,y:y+.2,z:-58}},eye)
 assert(!behind(41,10),'visible through the doors')
 assert(!behind(41,14),'visible above the panels')
 assert(behind(36,10),'hidden behind the rear wall')
}
export function checkGateWing({out}){
 const boxes=solids(out,0,25)
 // The courses meet at y=8.08, rounded separately to float32. Any ray
 // clearing the first section climbs at least 5 mm before the second:
 // (.039 / (85 - 57.599)) * (8.079 - 3) > .006.
 cover(boxes,'x',57.599,'z',-78.4,-24.46,'y',.1,8.079)
 cover(boxes,'x',57.56,'z',-78.4,-24.46,'y',8.081,24.9)
}

export function checkUpperFloors({interior}){
 const boxes=solids(interior,8.39,8.431,true)
 // Check half the runtime inset to avoid outer-edge transform roundoff.
 for(const [l,r,n,s] of slabs)cover(boxes,'y',8.4,'x',l+.04,r-.04,'z',n+.04,s-.04)
 const thin=boxes.filter(({min,max})=>min.y>=8.429&&max.y<=8.431)
 for(const [l,r,n,s] of finishes){
  assert(thin.some(({min,max})=>min.x<=l&&max.x>=r&&min.z<=n&&max.z>=s),
   'Missing upper finish at '+[l,n])
 }
 const position={x:41,y:10.1,z:-18.5}
 const camera={position,near:.095,projectionMatrix:new Matrix4()}
 const hidden=upperFloorCover(camera)
 const batch=(x,z,y=7)=>hidden({min:{x,y,z},max:{x:x+.1,y:y+.1,z:z+.1}},position)
 assert(batch(41,-18))
 assert(!batch(41,-18,8.4),'batch straddles floor')
 assert(!batch(41,-48)&&!batch(41,11),'open stair wells')
 assert(!upperFloorCover({...camera,near:1}),'near plane cuts the floor')
}
