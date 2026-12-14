import * as T from 'three'
import {sculpture} from '../render/sculpture.js'

// Bake a soft raking light into the cast: the hall has no shadow maps
// from its windows, and the incised detail needs to read from the aisle.
export function plasterCast(){
 return sculpture((rgb,n,i,tint)=>{
  const l=tint*(.61-.194*n.getX(i)+.326*n.getY(i)+.115*n.getZ(i))
  rgb.push(l,l*.937,l*.858)
 })
}

// Work in unit local coordinates so the same section turns with the bay.
// Keep the normals split: the soffit sees less sky than the leading arris.
export function shadedBlock(obj,finish,light,segments=[]){
 const block=new T.BoxGeometry(1,1,1,...segments)
 const {position,normal}=block.attributes
 const colors=[]
 for(let i=0;i<position.count;i++){
  const l=light(position.getX(i)+.5,position.getY(i)+.5,position.getZ(i)+.5,
   normal.getX(i),normal.getY(i),normal.getZ(i))
  colors.push(l,l,l)
 }
 block.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const paint=finish.clone()
 paint.vertexColors=true
 return (...placement)=>obj(block,paint,...placement)
}

// +Z faces the room. Carry a little light round the nose of each course,
// then lose it progressively toward the bearing and under the next lip.
export function galleryReturn(obj,cream){
 return shadedBlock(obj,cream,(_x,y,z,nx,ny,nz)=>{
  if(ny<0)return .36+.46*z
  if(nz>0)return .98-.19*y
  if(nx)return (.55+.43*z)*(1-.16*y)
  return .93
 })
}
