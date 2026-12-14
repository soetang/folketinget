import {stairHeight} from './elevation.js'
import {diningFloor} from './snap-dining.js'
import {gateHeight} from './gate-route.js'

// Fællessalen, measured from the centre towards the frieze (-X).
// Q-faelles-hall0 and R-plan-94618610: fit the six edges between
// the panelled cheeks to the model's column spacing. Rise inferred.
export const riser=.15, nosings=[7.2,7.54,7.88,8.22,8.56,8.9]
export const stageRise=nosings.length*riser, halfFlight=1.63, wingFront=8.42

export function groundFloor(x,z){
  if(z< -18.5)return folketingFloor(x,z)
  if(z>=23.3)return diningFloor(x,z)
  if(z>=-12.56&&z< -10&&x<44.6)return stairHeight(z)
  if(z>=-7||z>=-10&&x<44.6)return 3.63
  return assemblyHeight(x,z)
}
function folketingFloor(x,z){
  if(z<=-24.44&&z>=-27&&Math.abs(x-41)<1.43)return stairHeight(z)
  if(z< -27&&z>=-41&&x>=36.16&&x<=44.95)return 3.63
  return assemblyHeight(x,z)
}
function assemblyHeight(x,z){
  const side=Math.abs(z+69)
  if(x<17.65)return gateHeight(x,z)
  if(x<30)return 2.43 // Side-stair lobby beyond the west wall of Fællessalen.
  if(side>7.4||x>41-nosings[0])return 2.43
  if(side>halfFlight)return x<=41-wingFront?2.43+stageRise:2.43
  let steps=0
  for(const edge of nosings)if(x<=41-edge)steps++
  return 2.43+steps*riser
}
