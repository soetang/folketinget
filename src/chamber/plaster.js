import {sculpture} from '../render/sculpture.js'

// Bake a soft raking light into the cast: the hall has no shadow maps
// from its windows, and the incised detail needs to read from the aisle.
export function plasterCast(){
 return sculpture((rgb,n,i,tint)=>{
  const l=tint*(.61-.194*n.getX(i)+.326*n.getY(i)+.115*n.getZ(i))
  rgb.push(l,l*.937,l*.858)
 })
}
