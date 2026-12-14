// Rigsdagen (1926), pp 39–41: the divided stair runs across the wing.
// Preserve the model's three finished floors. Turns, riser counts and
// the shortened first run beyond the vestibule gate are fitted, not surveyed.
export const spineZ=-27.85, laneWidth=1.73
const east=52.83,west=47.08,south=-26.765,north=-28.935
export const flights={
 lower:  {start:49.38,end:east,z:south,base:2.43,top:4.68,count:13},
 middle: {start:east,end:west,z:north,base:4.68,top:8.43,count:23},
 high:   {start:west,end:east,z:south,base:8.43,top:11.98,count:21},
 return: {start:east,end:west,z:north,base:11.98,top:15.53,count:21}
}

export function flightHeight(flight,x){
 const {start,end,base,top}=flight
 const t=Math.max(0,Math.min(1,(x-start)/(end-start)))
 return base+t*(top-base)
}

export function onVisitorStep(layer,x,z){
 const flight=flights[layer]
 return flight && Math.abs(z-flight.z)<laneWidth/2 &&
  x>Math.min(flight.start,flight.end)&&x<Math.max(flight.start,flight.end)
}

// Only change runs on level stone clear of the divider and rail returns.
// An east turn occurs twice at identical X/Z; location alone is ambiguous.
const centralTurn=new Set(['middle','high'])
export function turn(layer,x,z){
 if(x>east+.42){
  if(layer==='lower'||layer==='middle')return z<spineZ?'middle':'lower'
  return z<spineZ?'return':'high'
 }
 if(x<west-.42&&centralTurn.has(layer))
  return z<spineZ?'middle':'high'
 return layer
}

export function onFlight(layer,x,z){
 if(x<=45.65||x>=53.85)return false
 if(Math.abs(z-flights[layer].z)<.44)return true
 if(Math.abs(z-spineZ)>=1.52)return false
 if(x>east+.42)return true
 return x<west-.42&&layer!=='lower'
}
