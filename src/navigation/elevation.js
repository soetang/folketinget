import {westHeight} from '../city/west-approach.js'
import {galleryHeight} from '../exterior/court-gallery.js'
import {MathUtils} from 'three'

// Both flights of Hovedtrappen rise away from the same crossing.
export const stairRun=z=>Math.abs(z+18.5)-8.5
export function stairHeight(z){
 const run=stairRun(z)
 return 2.43+.5*(MathUtils.clamp(run,0,3)+MathUtils.clamp(run-5,0,9))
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

export function outdoorHeight({x,z}){
 const ax=Math.abs(x)
 // The kerbs lift the side aisles above the carriageway.
 if(z>=-75.5&&z<=-44.5&&ax>=2.23&&ax<5.35)return .145
 if(z>36&&z<43)return galleryHeight(x,z)
 if(x< -54.5)return westHeight(x,z)
 if(bridgeFootway(ax,z))return .077
 return entranceSteps(x,z)
}
