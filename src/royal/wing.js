import {outerW,innerW,guardAxis} from '../exterior/palace-plan.js'
import * as T from 'three'
import {staticObstacles} from '../navigation/walkable.js'
import {westAxis} from '../city/west-approach.js'
import {royalRooms,royalDoors,royalFloor,doorAlongZ} from './plan.js'
import {royalRunners,arrivalOpen,arrivalHeight} from './arrival.js'
import {atQueenHead} from './queen-route.js'
import {vestibuleOpen} from './vestibule.js'
import {buildRoyalShell} from './shell.js'
import {buildRoyalSalons} from './salons.js'
import {buildRoyalLibrary} from './library.js'
import {buildStateRooms} from './tower.js'
import {buildRoyalDining} from './dining.js'
import {buildGreatHall} from './great-hall.js'
import {buildTapestries} from '../assets/textiles/tapestries.js'

export const royalStops=[
 ['Drabantsalen',-42.5,-32.8,0,.13],
 ['Tronsalen',-3.15,-68.5,-1.03,.12],
 ['Riddersalen',-38.6,-64.15,Math.PI,.17],
 ['Kongens Håndbibliotek',-28.95,16.6,-2.72,.1],
 ['Taffelsalen',-49.15,-18.95,Math.PI,.13]
]

// Use the same jambs as the shell, including the opening at the top
// of Kongetrappen. Only a narrow strip at the gate admits outdoor steps.
export function atRoyalGate(x,z){
 if(x>=-5.95&&x<=-5.27)return Math.abs(z+59)<=1.02
 if(x>=outerW-.4&&x<=outerW+.21)return Math.abs(z-guardAxis(x))<.96
 return x>=innerW-.32&&x<=innerW+.38&&Math.abs(z-westAxis-.66)<.164
}
const passages=royalDoors.map(([x,z,width])=>{
 const vertical=doorAlongZ(x,z)
 const clearance=width/2-.31
 return [x,z,vertical ? .54 : clearance,vertical ? clearance : .54]
})

function inBounds(boxes,x,z){
 return boxes.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
function atStairHead(x,z){
 return Math.abs(x+20)<.89&&Math.abs(z+60.4)<.55
}
function lowerRoute(x,z){
 if(vestibuleOpen(x,z))return true
 if(x> -23&&Math.abs(z+60.4)<.55)return atStairHead(x,z)
 return arrivalOpen(x,z)
}
function inRoom(x,z){
 return royalRooms.some(r=>x>r.x0+.49&&x<r.x1-.49&&z>r.z0+.49&&z<r.z1-.49)
}

// The lower hall is under Riddersalen. Stay on the current floor
// until passing the sill that joins the two levels at the stair head.
export function royalHeight(upper,x,z){
 return upper?royalFloor:arrivalHeight(x,z)
}

function litRoom(){
 const scene=new T.Scene()
 const daylight=new T.DirectionalLight(0xeaf3ff,1.42)
 const fill=new T.DirectionalLight(0xffe6be,.72)
 daylight.position.set(6,8,-5)
 fill.position.set(-5,3,7)
 scene.add(new T.HemisphereLight(0xfffbf4,0xffdfbf,1.78),daylight,fill)
 return scene
}

export function createRoyalWing(geometry,timber){
 const {batch,flush}=geometry
 const arrival=litRoom(),suite=litRoom(),furniture=[]
 const blocked=staticObstacles(furniture)
 function block(x,z,width,depth){
  furniture.push([x,z,width/2+.27,depth/2+.27])
 }
 function valid(upper,x,z){
  if(!upper)return atRoyalGate(x,z)||lowerRoute(x,z)
  if(atQueenHead(x,z))return true
  return (inRoom(x,z)||inBounds(passages,x,z))&&!blocked(x,z)
 }
 function build(scene,builders){
  const previous=batch.scene
  flush()
  batch.scene=scene
  for(const builder of builders)builder(geometry,timber,block)
  flush()
  batch.scene=previous
 }
 const runners=royalRunners(geometry)
 build(arrival,[runners.arrival])
 build(suite,[buildRoyalShell,buildRoyalSalons,buildRoyalLibrary,buildStateRooms,
  buildRoyalDining,buildGreatHall,buildTapestries,runners.gallery])
 return {arrival,suite,valid}
}
