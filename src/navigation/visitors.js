import {galleryPlaces,occupied} from '../chamber/gallery-seats.js'
import {MathUtils} from 'three'
import {redX,redDoorZ,redFloor,redInnerZ} from './red-route.js'

// Logetrappen doubles back above the lower flight. The layer distinguishes
// those overlapping paths until the walker crosses a landing.
function onTurn(x,z){
 return z< -41.46&&z> -42.77&&x>44.77&&x<48.68
}

function lowerFlight(x,z){
 if(z> -29.52)return Math.abs(x-48)<.93&&z< -25.05
 return onTurn(x,z)||(Math.abs(x-48)<.68&&z> -42.77)
}

function returnFlight(x,z){
 // Continue the flight's clear lane through the open reveal.
 if(onTurn(x,z))return true
 if(Math.abs(x-redX)<.68&&z> -42.77&&z<redInnerZ)return true
 return topLanding(x,z)
}

function topLanding(x,z){
 return (z> -29.52&&z< -26.55&&x>44.77&&x<51.77)||
  (inPassage(x)&&z> -30.4&&z< -29)
}

function inPassage(x){
 return Math.abs(x-51)<.77
}

export function visitorValid(layer,x,z){
 if(layer==='lower')return lowerFlight(x,z)
 if(layer==='return')return returnFlight(x,z)
 if(layer==='link')return inPassage(x)&&z<=-29.5&&z>=-37.3
 return galleryApproach(x,z)
}

function galleryApproach(x,z){
 const u=Math.abs(x-41)
 if(z> -37.39)return inPassage(x)&&z< -36.15
 if(z> -39.78)return u<11.44
 // Restrict both jambs; keep clear of the handrails between them.
 if(z> -41)return u<.73
 return galleryOpen(x-41,z+73)
}

function galleryOpen(x,v){
 const u=Math.abs(x)
 if(v>=15)return u<1.04
 if(v>14.22)return u<.73
 if(v<10.27||u>11.57)return false
 // A 23 cm shoulder allowance beside the two split banks.
 if(u<.61||u>9.9||(u>galleryPlaces[2]+.5&&u<galleryPlaces[3]-.5))return true
 return bankOpen(x,v)
}

function bankOpen(u,v){
 for(let row=0;row<3;row++){
  const d=v-(11.02+row*1.25)
  if(d>=.53||d<=-.61)continue
  if(d>-.50)return false
  for(const a of [-1,1])for(let i=2;i<galleryPlaces.length;i++){
   if(occupied(a,row,i)&&Math.abs(u-a*galleryPlaces[i])<.42)return false
  }
 }
 return true
}
function fromReturn(x,z){
 if(z< -41.46&&x>=46.725)return 'lower'
 if(inPassage(x)&&z< -30)return 'link'
 if(z>=redDoorZ)return 'red'
 return 'return'
}

function fromLower(x,z){
 if(z> -25.4)return 'inside'
 if(z< -41.46&&x<46.725)return 'return'
 return 'lower'
}

export function visitorDestination(layer,{x,z}){
 if(layer==='lower')return fromLower(x,z)
 if(layer==='return')return fromReturn(x,z)
 if(layer==='link'){
  if(z>=-30)return 'return'
  if(z< -36.95)return 'gallery'
 }else if(z>=-36.95)return 'link'
 return layer
}

export function visitorFloor(layer,p){
 if(layer==='lower')return 2.43+MathUtils.clamp((-p.z-30)*6/11,0,6)
 if(layer==='return')return p.x>50?redFloor:8.43+MathUtils.clamp((p.z+41)*7.1/11,0,7.1)
 if(layer==='link')return redFloor+MathUtils.clamp((-p.z-31.5)*.34,0,.68)
 const v=p.z+73,u=Math.abs(p.x-41)
 if(v>=14.5)return 16.21
 if(u>=.9&&u<=9.6)return 15.5+[11.42,12.67].filter(t=>t<=v).length*.34
 return 15.5+[11.42,11.74,12.67,12.99].filter(t=>t<=v).length*.17
}
