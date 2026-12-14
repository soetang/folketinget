import {onStableWalk} from '../ridebanen/stable-plan.js'
import {landstingFlights} from './landsting-flight.js'
import {eastWalkHeight} from '../exterior/east-entry.js'
import {westAxis,westHeight} from '../city/west-approach.js'
import {courtFootwayHeight} from '../exterior/court-footways.js'
import {galleryHeight} from '../exterior/court-gallery.js'
import {tingStairHeight} from '../exterior/ting-stair.js'
import {MathUtils} from 'three'

// Both flights of Hovedtrappen rise away from the same crossing.
export const stairRun=z=>Math.abs(z+18.5)-8.5
// Both arch crests are at run zero. Both landings open into side
// passages, so stair state begins at the oak flight.
// Plate 2 and the reverse view across Forhallen show four shallow
// risers, a tiled rest, then eight. Fit both to the fixed 1.20 m rise.
export const apronRise=.10, stairRise=.15
export const wideSteps={start:-5.28,going:.28,count:4,width:5.7}
export const stoneApron={start:-2.56,going:.32,count:8,width:5.62}
export const tileStart=wideSteps.start+wideSteps.going*wideSteps.count
export const approachRest=dir=>-18.5+dir*(8.5+(tileStart+stoneApron.start)/2)
export const approaches=[wideSteps,stoneApron]
export const stairFlights=[...approaches,...landstingFlights]
export const stairFoot=landstingFlights[0].start

export function onApproach(x,z){
 const s=stairRun(z)
 return s>=wideSteps.start&&s<=0&&Math.abs(x-41)<wideSteps.width/2
}

function climb(run,flights,rise){
 let rises=0
 for(const {start,going,count} of flights)
  rises+=MathUtils.clamp((run-start)/going,0,count)
 return rise*rises
}
export function stairHeight(z){
 const run=stairRun(z)
 return 2.43+climb(run,approaches,apronRise)+climb(run,landstingFlights,stairRise)
}

// Raised pedestrian flags on Marmorbroen follow the curved returns.
function bridgeFootway(ax,z){
 const bend=Math.max(0,Math.abs(z-211)-11)
 if(ax>=7.74&&ax<=14&&bend>=2&&bend<=4)return true
 if(ax>=9.11&&ax<=12.89&&z>=182&&z<=196)return true
 return cornerFlag(ax,bend)
}

function cornerFlag(ax,bend){
 if(bend>=4.02||ax>7.74)return false
 const radius=Math.hypot(ax-7.74,bend)
 return radius>=2.1&&radius<=4.02
}

function entranceSteps(x,z){
 const offset=Math.abs(z+18.5)
 if(x<53.9||x>=63.5||x<60.875&&offset>3.36)return 0
 // Beyond the handrails the last six treads wrap around quarter circles.
 const toe=x<60.875?x:60.875+Math.hypot(x-60.875,Math.max(0,offset-3.36))
 return MathUtils.clamp((63.5-toe)*2.4/7,0,2.4)
}

function westGateHeight(x,z){
 if(x< -54.5)return westHeight(x,z)
 if(Math.abs(z-westAxis-.66)<.48)
  return .108*MathUtils.clamp((-29.8-x)/.3,0,1)
 return 0
}

function inGateAisle(ax,z){
 return z>=-75.5&&z<=-44.5&&ax>=2.23&&ax<17
}
function gateHeight(x,z,ax){
 if(Math.abs(z+59)>1.2)return .145
 if(x>=5.61)return tingStairHeight(x)
 return .145+1.115*MathUtils.clamp((ax-3.1)/2.24,0,1)
}
export function outdoorHeight({x,z}){
 const ax=Math.abs(x)
 // The kerbs lift the side aisles above the carriageway.
 if(inGateAisle(ax,z))return gateHeight(x,z,ax)
 if(z>36&&z<43)return Math.max(galleryHeight(x,z),courtFootwayHeight(x,z))
 if(onStableWalk(x,z))return .18*MathUtils.clamp((ax-54.42)/.46,0,1)
 if(x< -29.8)return westGateHeight(x,z)
 if(bridgeFootway(ax,z))return .077
 if(x<=31)return eastWalkHeight(x,z)
 return Math.max(entranceSteps(x,z),courtFootwayHeight(x,z))
}
