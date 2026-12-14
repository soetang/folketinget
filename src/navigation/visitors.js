import {galleryPlaces,occupied} from '../chamber/gallery-seats.js'
import {MathUtils} from 'three'
import {redDoorX,redFloor,redSill} from './red-route.js'
import {flights,onFlight,flightHeight,turn} from './visitor-stair.js'

function inPassage(x){
 return Math.abs(x-51)<.77
}

function inGate(x,z){
 return Math.abs(x-48)<.93&&z> -26.8&&z< -25.05
}

function crossDeck(x,z){
 return x>45.65&&x<51.77&&z> -31.05&&z< -30.24
}

function topLanding(x,z){
 if(redSill(x,z))return true
 if(z> -31.05&&z< -29.32&&x>45.65&&x<46.66)return true
 if(crossDeck(x,z))return true
 return inPassage(x)&&z> -31.45&&z< -30.24
}

export function visitorValid(layer,x,z){
 if(layer==='gallery')return galleryApproach(x,z)
 if(layer==='link')return inPassage(x)&&z< -30.8&&z>=-37.3
 if(layer==='lower'&&inGate(x,z))return true
 if(layer==='return'&&topLanding(x,z))return true
 return onFlight(layer,x,z)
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

function linkExit(z){
 if(z>=-31.15)return 'return'
 return z< -36.95?'gallery':'link'
}

export function visitorDestination(layer,{x,z}){
 if(layer==='gallery')return z>=-36.95?'link':layer
 if(layer==='link')return linkExit(z)
 if(layer==='lower'&&z> -25.4)return 'inside'
 if(layer==='return'){
  if(x<redDoorX)return 'red'
  if(z< -31.15)return 'link'
 }
 return turn(layer,x,z)
}

export function visitorFloor(layer,p){
 if(layer==='return'&&p.z< -29.8)return redFloor
 if(flights[layer])return flightHeight(flights[layer],p.x)
 if(layer==='link')return redFloor+MathUtils.clamp((-p.z-31.5)*.34,0,.68)
 const v=p.z+73,u=Math.abs(p.x-41)
 if(v>=14.5)return 16.21
 if(u>=.9&&u<=9.6)return 15.5+[11.42,12.67].filter(t=>t<=v).length*.34
 return 15.5+[11.42,11.74,12.67,12.99].filter(t=>t<=v).length*.17
}
