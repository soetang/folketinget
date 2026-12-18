import {bendStart,onBend} from './south-plan.js'

// Plan of the east loggia. The arcade and the stable are separate walks;
// the only doorway between them is the visitor entrance at z=132.54.
export const eastRide={short:65.5,shoulder:79.38,inner:56.9,turn:83.66,end:bendStart}

export function onRideWalk(x,z){
 if(z>bendStart)return onBend(x,z)
 return x<0?westWalk(-x,z):eastWalk(x,z)
}
function eastWalk(x,z){
 const {short,shoulder,inner,turn,end}=eastRide
 if(z<45.2||z>end)return false
 if(z<shoulder)return x>=66.65&&x<=short+3.26
 if(z<turn+3.62){
  const u=Math.max(0,x-(short-turn+shoulder)),v=z-shoulder
  return x>=inner+1.45&&Math.hypot(u,v)<=turn-shoulder+3.62&&
    Math.hypot(u,v)>=turn-shoulder+1.1
 }
 return x>=inner+1.45&&x<=inner+3.45
}

// Positive offsets west of the centreline. © OpenStreetMap contributors
// (ODbL): 381447996, 381448005/002/007 and covered footway 610202876.
export const westRide={short:66.56,shoulder:76.5,inner:57.45,turn:83.94,
  radius:6,street:85.9,change:87.1,hallEnd:152.95,end:bendStart}

function westWalk(u,z){
 const {short,shoulder,inner,turn,end}=westRide
 if(z<45.2||z>end)return false
 // Carry the south shoulder of the transverse path to the turn-in.
 if(z<=46.4)return u<=short+3.26
 if(z<shoulder)return u>=short+1.15&&u<=short+3.26
 if(z<turn+3.45){
  return inWestElbow(u,z)
 }
 return u>=inner+1.15&&u<=inner+3.45
}
function inWestElbow(u,z){
  const {short,inner,radius,turn,shoulder}=westRide
  const x=Math.max(0,u-short+radius),v=z-shoulder
  const inside=d=>Math.hypot(x/(radius+d),v/(turn-shoulder+d))<1
  return u>=inner+1.15&&!inside(1.1)&&inside(3.45)
}
