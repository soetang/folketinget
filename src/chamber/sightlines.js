import {onSpeakerRoute} from './session.js'

// The speaker looks over the desks towards the rear door. Only use these
// sections from the stair and landing, well clear of the near plane.
export function speakerView(camera){
 const {x,y,z}=camera.position,e=camera.projectionMatrix.elements
 return y>10.07&&y<10.9&&onSpeakerRoute(x-41,z+73)&&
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

function belowFloor({min,max},{x,y,z}){
 const a=(y-8.4)/(y-max.y),b=(y-8.4)/(y-min.y)
 const left=low(x,min.x,a,b),right=high(x,max.x,a,b)
 const north=low(z,min.z,a,b),south=high(z,max.z,a,b)
 // Carpet, then marble landing. Never bridge the threshold or stair wells.
 if(north> -77.92&&south< -62.08)return left>28.08&&right<53.92
 return north> -60.92&&south< -45.08&&left>34.08&&right<47.92
}

export function behindRearWall(box,eye){
 return box.max.y<8.34&&belowFloor(box,eye)||behindPanels(box,eye)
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
