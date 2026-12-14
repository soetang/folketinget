import {onApproach,stairHeight} from './elevation.js'
import {diningFloor} from './snap-dining.js'
import {gateHeight} from './gate-route.js'

// Fællessalen, measured from the centre towards the frieze (-X).
// Q-faelles-hall0 and R-plan-94618610: fit the six edges between
// the panelled cheeks to the model's column spacing. Rise inferred.
export const riser=.15, nosings=[7.2,7.54,7.88,8.22,8.56,8.9]
export const stageRise=nosings.length*riser, halfFlight=1.63, wingFront=8.42

// Inside the signed doors the centre stair drops to the seating level.
// The speaker's flight on the perpendicular axis climbs back to the gallery datum.
export const entryEdges=[-62.35,-62.65,-62.95,-63.25,-63.55,-63.85]
export const galleryFloor=3.63,seatingFloor=galleryFloor-entryEdges.length*riser

export function groundFloor(x,z){
  if(onApproach(x,z))return stairHeight(z)
  if(z< -18.5)return folketingFloor(x,z)
  if(z>=23.3)return diningFloor(x,z)
  if(z>=-7||z>=-10&&x<44.6)return 3.63
  return assemblyHeight(x,z)
}
function folketingFloor(x,z){
  if(z< -27&&z>=-41&&x>=36.16&&x<=44.95)return 3.63
  return assemblyHeight(x,z)
}
function assemblyHeight(x,z){
  if(x<17.65)return gateHeight(x,z)
  if(x<30)return galleryFloor
  if(z>=-41)return 2.43
  if(z>=-61)return galleryFloor
  if(z>entryEdges.at(-1))return entranceFloor(x,z)
  return auditoriumFloor(x,Math.abs(z+69))
}
function entranceFloor(x,z){
  if(Math.abs(x-41)<2.7){
    let drops=0
    for(const edge of entryEdges)if(z<=edge)drops++
    return galleryFloor-drops*riser
  }
  if(z>=entryEdges[0]&&Math.abs(x-41)<6.45)return galleryFloor
  return auditoriumFloor(x,Math.abs(z+69))
}
function auditoriumFloor(x,side){
  if(x>41-nosings[0])return seatingFloor
  if(side>halfFlight)return x<=41-wingFront?seatingFloor+stageRise:seatingFloor
  let steps=0
  for(const edge of nosings)if(x<=41-edge)steps++
  return seatingFloor+steps*riser
}
