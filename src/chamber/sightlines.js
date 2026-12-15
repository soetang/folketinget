import {belowFloor} from '../render/floor-cover.js'

// Keep the near plane clear of the carpet and rear panelling. Both
// occlusion tests require positive depths from the chamber floor.
export function chamberFloorView(camera){
 const {x,y,z}=camera.position,e=camera.projectionMatrix.elements
 return y>10.07&&y<10.9&&x>28.08&&x<53.92&&z> -77.92&&z< -63.2&&
   camera.near*Math.hypot(1,1/e[0],1/e[5])<.6
}

// With positive depths, each projected extreme comes from either the
// nearest or farthest face of the batch.
function low(origin,value,a,b){
 return origin+(value-origin)*(value<origin?a:b)
}
function high(origin,value,a,b){
 return origin+(value-origin)*(value>origin?a:b)
}

// Carpet, then marble landing. Never bridge the threshold or stair wells.
const floors=[[28.08,53.92,-77.92,-62.08],[34.08,47.92,-60.92,-45.08]]

export function behindRearWall(box,eye){
 return box.max.y<8.34&&belowFloor(floors,box,eye,8.4)||behindPanels(box,eye)||behindEndBay(box,eye)
}

function behindPanels({min,max},{x,y,z}){
 // Keep mixed batches including the leaves, sill and their shade planes.
 if(min.z<=-62.25)return false
 const a=(-62.48-z)/(min.z-z),b=(-62.48-z)/(max.z-z)
 const left=low(x,min.x,a,b),right=high(x,max.x,a,b)
 // buildRearDoor and the Skejten linings span 9.1 m either side.
 // Leave the gallery open. The central oak head starts at 11.005 m.
 if(left<=31.96||right>=50.04||high(y,max.y,a,b)>=12.35)return false
 const bottom=low(y,min.y,a,b)
 return bottom>8.46&&(right<39.82||left>42.18||bottom>11.07)
}

// Beyond the paintings the oak wall bays sit farther back. Keep the
// recess between the two sections, and batches crossing either jamb.
function behindEndBay({min,max},{x,y,z}){
 if(min.z<=-61.7)return false
 const a=(-61.93-z)/(min.z-z),b=(-61.93-z)/(max.z-z)
 const left=low(x,min.x,a,b),right=high(x,max.x,a,b)
 return left>28.1&&right<53.9&&(right<37.9||left>44.1)&&
   low(y,min.y,a,b)>8.46&&high(y,max.y,a,b)<12.35
}
