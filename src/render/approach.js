import {prepareRoom} from '../visibility.js'

// Use the existing frame loop, after drawing. Nearby approaches share a
// single small slice. When a room is ready, move on to its next neighbour.
export function approachRooms(state,{ground,visitor,interior,hall,royal,redHall}){
 const foyer=[ground,visitor,interior],stairs=[hall,redHall,ground],corridor=[visitor,hall]
 const landings=[interior,ground,hall,visitor],gate=[royal.arrival,ground],palace=[royal.arrival,royal.suite,ground]
 function outside(x,z){
  if(x>53&&Math.abs(z+18.5)<41)return foyer
  if(x<31&&z<26&&z> -95)return gate
 }
 function nearby({x,z}){
  if(state.mode==='outside')return outside(x,z)
  if(state.mode==='royal')return palace
  if(state.mode==='red')return corridor
  if(state.visitorLayer)return stairs
  return landings
 }
 return position=>nearby(position)?.some(prepareRoom)
}
