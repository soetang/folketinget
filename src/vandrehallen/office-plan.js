// Rigsdagen paa Christiansborg (1926), p40. Hall u runs towards Landstinget;
// depth increases towards Rigsdagsgården. Register the rooms to the sash
// axes of the east elevation, leaving the two central stair bays enclosed.
// Both chair rooms are on the Landsting side of Fælles Læsesal.
const north=[
  {from:-33.7,to:-29.1,name:'Bureauchefens værelse',windows:[-31.29]},
  {from:-29.1,to:-24.1,name:'Kontorchefens værelse',windows:[-26.875]},
  {from:-24.1,to:-15.85,name:'Rigsdagens Bureau · Ekspeditionskontoret',windows:[-22.46,-18.04]},
  {from:-15.85,to:-11.4,name:'Budstuen',windows:[-13.625]}
]
const south=[
  {from:11.1,to:15.2,name:'Kassererkontoret',windows:[13.15]},
  {from:15.2,to:23.4,name:'Folketingets formands værelse',windows:[17.25,21.35]},
  {from:23.4,to:27.55,name:'Forrum til Landstingets formand',windows:[25.45]},
  {from:27.55,to:33.7,name:'Landstingets formands værelse',windows:[29.79]}
]
export const officeWings=[
  {rooms:north,doors:[-24.5,-17.1],front:4.2},
  {rooms:south,doors:[13.55,21.5,25.45],front:5.7}
]

// Each partition runs along u (cross) or along depth. The last coordinate
// marks an open, cased passage; the two chiefs share a shallow vestibule.
export const partitions=[
  {at:-29.1,start:9.35,end:13.3},
  {at:-24.1,start:9.35,end:13.3},
  {at:-15.85,start:7.3,end:13.3,gap:8.55},
  {at:9.35,start:-33.7,end:-29.1,gap:-30.35,cross:true},
  {at:9.35,start:-29.1,end:-24.1,gap:-25.55,cross:true},
  {at:15.2,start:7.3,end:13.3},
  {at:23.4,start:7.3,end:13.3},
  {at:27.55,start:7.3,end:13.3,gap:10.15}
]

// Centre, footprint and turn in the same frame as the walls. Keep this
// list independent of rendering so that navigation can use the actual feet.
export const fittings=[
  ['desk',-32.05,11.38,1.86,.89],['chair',-32.05,12.13,.53,.58],
  ['books',-29.44,11.82,.4,1.65,-Math.PI/2],
  ['desk',-27.48,11.42,1.86,.89],['chair',-27.48,12.17,.53,.58],
  ['files',-28.68,10.26,.55,1.22,Math.PI/2],
  ['bureau',-20.2,10.6,3.54,1.54],
  ['swivel',-21.02,9.55,.53,.58,Math.PI],['swivel',-19.38,9.55,.53,.58,Math.PI],
  ['swivel',-21.02,11.65,.53,.58],['swivel',-19.38,11.65,.53,.58],
  ['files',-23.68,11.28,.55,3.35,Math.PI/2],
  ['files',-16.27,11.28,.55,3.35,-Math.PI/2],
  ['files',-20.8,7.77,4.76,.55,Math.PI],
  ['bench',-11.9,10.56,.64,2.1,-Math.PI/2],
  ['files',-14.14,7.77,2.55,.55,Math.PI],
  ['desk',12.92,10.49,1.86,.89],['chair',12.92,11.24,.53,.58],
  ['files',11.52,8.94,.55,2.55,Math.PI/2],
  ['books',15.54,8.46,.4,1.46,Math.PI/2],
  ['books',15.54,12.13,.4,1.46,Math.PI/2],
  ['sofa',15.84,10.3,.76,2.32,Math.PI/2],
  ['table',17.42,10.3,1.42,1.42],
  ['tub',17.38,9.12,.76,.76,Math.PI],['tub',17.38,11.48,.76,.76],
  ['tub',18.61,10.3,.76,.76,-Math.PI/2],
  ['desk',21.46,11.42,1.86,.89],['chair',21.46,12.17,.53,.58],
  ['bench',23.9,10.85,.64,2.1,Math.PI/2],
  ['desk',31.72,10.55,1.86,.89],['chair',31.72,11.3,.53,.58],
  ['books',29.25,7.67,1.96,.4,Math.PI],
  ['tub',29.03,12.27,.76,.76,2.36],['tub',30.18,12.27,.76,.76,-2.36]
]

function wingAt(u){
  if(u>=-33.7&&u<=-11.4)return officeWings[0]
  if(u>=11.1&&u<=33.7)return officeWings[1]
}

export function officePlace(u,depth){
  if(depth<7.4)return
  const wing=wingAt(u)
  if(!wing)return
  const room=wing.rooms.find(r=>u<=r.to)
  const place=u< -24.1&&depth<9.35?'Forrum til Rigsdagens Bureau':room.name
  return place+' (1926, skitse)'
}

function throughWall(u,depth,{at,start,end,gap,cross}){
  const along=cross?u:depth,offset=cross?depth:u
  if(Math.abs(offset-at)>.44||along<start-.4||along>end+.4)return true
  return gap!==undefined&&Math.abs(along-gap)<.44
}

function clearFittings(u,depth){
  for(const [,x,z,w,d] of fittings){
    const dx=Math.max(0,Math.abs(u-x)-w/2),dz=Math.max(0,Math.abs(depth-z)-d/2)
    if(dx*dx+dz*dz<.27**2)return false
  }
  return true
}

export function officeOpen(u,depth){
  const wing=wingAt(u)
  if(!wing||depth>12.9)return false
  if(depth<7.78){
    // Narrow at the folded leaves and their brass pulls. The backing
    // passage continues through the full thickness of the old nave wall.
    const half=depth<wing.front+1.67?.37:.56
    return wing.doors.some(x=>Math.abs(u-x)<half)
  }
  if(u<wing.rooms[0].from+.44||u>wing.rooms.at(-1).to-.44)return false
  for(const wall of partitions)if(!throughWall(u,depth,wall))return false
  return clearFittings(u,depth)
}

export function officeMap(){
  const rect=(x,z,w,h)=>`M${x} ${z-18.5}h${w}v${h}h${-w}Z`
  let floors='',walls='',gaps=''
  for(const {rooms,doors,front} of officeWings){
    const start=rooms[0].from
    floors+=rect(48.3,start,6,rooms.at(-1).to-start)
    for(const door of doors)gaps+=rect(40.6+front,door-.85,8.1-front,1.7)
  }
  for(const {at,start,end,gap,cross} of partitions){
    walls+=cross?`M${41+at} ${start-18.5}v${end-start}`:`M${41+start} ${at-18.5}h${end-start}`
    if(gap!==undefined)gaps+=cross?rect(40.5+at,gap-.76,1,1.52):rect(40.24+gap,at-.5,1.52,1)
  }
  return `<g><title>Formandsværelser og Rigsdagens kontorer (1926, skitse)</title>
    <path fill="#efdcc2" d="${floors}"/><path d="${walls}"/>
    <path fill="#fffdf7" stroke="none" d="${gaps}"/></g>`
}
