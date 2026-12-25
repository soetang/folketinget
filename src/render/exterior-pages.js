import {Box3,DynamicDrawUsage} from 'three'
import {includeInstances} from './instance-bounds.js'

function unsupported({material,instanceColor,morphTexture}){
 return material.transparent||material.transmission||material.isShaderMaterial||
   material.displacementMap||instanceColor||morphTexture
}

// Only flush() matrices with no other per-instance streams. Keep the
// original mesh, sorting sphere and geometry selection for every draw.
export function exteriorPages(mesh){
 const {geometry,count}=mesh
 const triangles=(geometry.index??geometry.attributes.position).count/3
 if(count<2||count*triangles<3000||unsupported(mesh))return
 const {pages,owners}=partition(mesh)
 if(pages.length<2)return
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 const original=mesh.instanceMatrix
 let packed,visible=count
 function select(inView,plane){
  let changed=false
  for(const page of pages){
   const keep=inView(page,plane)
   if(keep!==page.visible){
    visible+=keep?page.size:-page.size
    page.visible=keep
    changed=true
   }
  }
  if(changed&&visible&&visible<count)pack()
  return visible>0
 }
 // Spatial membership never changes the submission order. Only upload
 // when the surviving set changes; the full buffer stays ready for bakes.
 function pack(){
  packed??=original.clone().setUsage(DynamicDrawUsage)
  const src=original.array,dst=packed.array
  let k=0
  for(let i=0;i<count;i++){
   if(!owners[i].visible)continue
   for(let j=i*16;j<i*16+16;j++)dst[k++]=src[j]
  }
  packed.clearUpdateRanges()
  packed.addUpdateRange(0,k)
  packed.needsUpdate=true
 }
 function apply(){
  if(visible===count)return false
  mesh.count=visible
  mesh.instanceMatrix=packed
  return true
 }
 function restore(){
  mesh.count=count
  mesh.instanceMatrix=original
 }
 return {select,apply,restore}
}

function partition(mesh){
 const pages=[],owners=[]
 const cells=new Map(),m=mesh.instanceMatrix.array
 // Cell coordinates only choose membership. Test the actual expanded
 // bounds, including any geometry that extends beyond the cell.
 for(let i=0;i<mesh.count;i++){
  const k=i*16+12
  const key=Math.floor(m[k]/4)+','+Math.floor(m[k+1]/4)+','+Math.floor(m[k+2]/4)
  let page=cells.get(key)
  if(!page){
   page={box:new Box3(),occludable:true,size:0,visible:true}
   cells.set(key,page)
   pages.push(page)
  }
  includeInstances(page.box,mesh,i,i+1)
  page.size++
  owners.push(page)
 }
 for(const page of pages)page.box.applyMatrix4(mesh.matrixWorld).expandByScalar(.01)
 return {pages,owners}
}
