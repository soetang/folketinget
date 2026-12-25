import {outerE,entryZ,foyerTie} from '../exterior/palace-plan.js'

// Project the entire box onto a finite wall. Keep any route around
// the ends, above its top, below its base or through the rough cut.
function lower(a,near,far){return a/(a<0?near:far)}
function upper(a,near,far){return a/(a>0?near:far)}

function blocked({min,max},eye,depth,near,far,left,right,base,top,axis,half,head){
 if(near<depth+.18)return false
 const l=eye.z+depth*lower(min.z-eye.z,near,far)
 const r=eye.z+depth*upper(max.z-eye.z,near,far)
 if(l<left||r>right)return false
 const b=eye.y+depth*lower(min.y-eye.y,near,far)
 const t=eye.y+depth*upper(max.y-eye.y,near,far)
 if(b<base||t>top)return false
 return r<axis-half||l>axis+half||b>head
}

// courtRange(+1), frontRange and return wing share the east face.
// stoneCourses backs the middle 14 m at x=outerE-.05 .. outerE+.09.
// Keep the full rough cut including the transom and both rebates.
export function stone(box,eye){
 return blocked(box,eye,eye.x-outerE,eye.x-box.max.x,eye.x-box.min.x,
   -78.3,42.4,.15,24.85,entryZ,1.77,6.94)
}

export function clearOfWall(camera,distance){
 const e=camera.projectionMatrix.elements
 return distance>Math.max(.7,camera.near*Math.hypot(1,1/e[0],1/e[5])+.2)
}

// passages/run and gate in foyer.js: ground is raised by 2.4 m.
// Neither clipped exterior stone nor glass is a reverse occluder.
export function reverseView(camera){
 return clearOfWall(camera,foyerTie.x-camera.position.x)&&clearOfWall(camera,camera.position.y-2.43)
}

// Only use the second wall when ground is also drawn.
export function bothWalls(box,eye){
 return stone(box,eye)||blocked(box,eye,eye.x-foyerTie.x,eye.x-box.max.x,eye.x-box.min.x,
   -25.4,-11.6,2.48,8.16,foyerTie.z,1.73,5.98)
}

// Restrict projection to fragments surviving courtyardClip. From
// directly above the unbroken 9.85 x 14 m paving, rays below the
// plaster already hit the floor before they can leave the vestibule.
export function fromFoyer(box,eye){
 const floor=eye.x>44.85&&eye.z> -25.3&&eye.z< -11.7&&eye.y>3
 return blocked(box,eye,foyerTie.x-eye.x,Math.max(box.min.x,outerE-.02)-eye.x,box.max.x-eye.x,
   -25.4,-11.6,floor?-Infinity:2.48,8.16,foyerTie.z,1.73,5.98)
}
