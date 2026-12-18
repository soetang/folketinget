import {bendStart,westBend} from '../ridebanen/south-plan.js'
import {buildSouthernSpans} from './southern-bridges.js'
import {edgeAt,onStormbroen,stormPlace} from './southern-spans.js'
import {roadSurface} from '../exterior/asphalt.js'
import * as T from 'three'
import {carBuilder} from '../exterior/parking.js'
import {islandBank,museumIsland as island,museumCity as city,
  museumRoad as road,nybrogade} from './waterfront-plan.js'

// Bertel Thorvaldsens Plads. Join the museum pavement at z=55 and
// the first section of Frederiksholms Kanal beside Stormbroen.
export const nybroLimes=[69,91,117,155,182,207]

// Reflection and contact distances come from the same edges as
// the mitred coping; reverse the island so water is on the same side.
export function museumEdges(){
  return [city,island.slice().reverse()].flatMap(path=>path.slice(1).map(([x,z],i)=>{
    const [u,v]=path[i]
    return new T.Vector4(u,v,x-u,z-v)
  }))
}

// Pool location from © OpenStreetMap contributors (ODbL), way 450736430.
const poolX=-100.96,poolZ=123.89,radius=8
const reverse=a=>a.slice().reverse()
const shift=(path,d)=>path.map(([x,z])=>[x+d,z])
const landingLamps=[-105.7,-81.4]
const approach=[islandBank[1],islandBank[0]]

// Match the four-metre half width at the museum, five on the bridge.
const halfWidth=z=>4+Math.max(0,Math.min(1,(z-157)/24))
const kerb=side=>road.map(([x,z])=>[x+side*halfWidth(z),z])
const left=kerb(-1),right=kerb(1)

// Approach the shared z=55 section in the same order as Vindebrogade.
// The canal sweep supplies that section, including the wheel tracks.
export function museumLaneSections(){
  return reverse(road.slice(1)).map(([x,z])=>({r:halfWidth(z),at:d=>[x+d,z]}))
}

export function onVindebrogade(x,z){
  return x<edgeAt(right,z)
}

export function stormHeight(x,z){
  if(x> -80||x< -108||z<207.7||z>234.5||stormPlace(x,z)!=='Stormbroen')return
  const d=Math.abs(x-edgeAt(road,z))
  if(Math.abs(d-5)<.12)return .105
  return d<5?.014:.046
}

// The old square limit also reaches inside the stable range. The
// street barrier stops crossings but cannot reject starts behind it.
function squareLimit(z){
  const setback=Math.min(11.8,Math.max(0,z-148)*.34)
  const limit=-75.1-setback+Math.max(0,z-191)*.15
  return z<bendStart?limit:Math.min(limit,-edgeAt(westBend.street,z))
}

// Enter from the museum lane outside the return of the riding wing.
// Stop short of the swept stables and allow both bridge footways.
export function onMuseumSquare(x,z){
  if(x> -75.1||z<42||z>242)return false
  if(z<55)return x>=edgeAt(approach,z)+.75
  if(z>=207)return onStormbroen(x,z)&&landingLamps.every(u=>Math.hypot(x-u,z-235.4)>.55)
  if(x>squareLimit(z))return false
  if((x-poolX)**2+(z-poolZ)**2<(radius+.43)**2)return false
  return x>=edgeAt(island,z)+.75
}

export function buildMuseumSquare(geometry,{lay,course,water,quayLamp,block,lime}){
  const {surface,box,iron,batch}=geometry
  const setts=surface('cobblestone_floor_01',1/4.5,1/4.5,0xe9e5e2)
  const paving=surface('granite_tile',.62,.62,0xcac1b2)
  const asphalt=streetFinish(geometry)
  const saved=batch.seed
  lay(water,[[...island,...reverse(city)]],-1.9)
  // Close the ground beneath the approach, independently of its
  // wearing course. At z=198 the south-bank apron takes over.
  const west=island.at(-1)[0]
  const lane=path=>path.filter(([,z])=>z<=173.71)
  lay(setts,[[...lane(right),[west,198],[-75,198],[-75,55]],
    [...city,[-175,city.at(-1)[1]],[-175,198],[-195,198],[-195,55]]])
  lay(paving,[[...island,[west,198],...reverse(lane(left))],
    [lane(left).at(-1),[west,198],lane(right).at(-1)]])
  buildSouthernSpans(geometry,{lay,course,asphalt,paving,left,right,nybrogade})
  // The extruded faces use metre UVs. Carry the bridge granite down both
  // banks, including the projecting wet course at the waterline.
  const quay=surface('granite_wall',1/6,1/4.8,0xd7d9de)
  quay.normalScale.setScalar(.68)
  const wet=quay.clone()
  wet.color.setHex(0x8c877a)
  course([city,island],.26,-2.14,.12,quay)
  course([city,island],.31,.119,.23,0xb4afa6)
  course([city,island],.275,-1.96,-1.48,wet)
  for(const path of [city,island]){
    course([path],.035,1.08,1.15,iron)
    course([path],.026,.61,.66,iron)
    for(let z=55.8;z<path.at(-1)[1];z+=2.05)box(iron,edgeAt(path,z),.66,z,.075,.92,.075)
  }
  layQuayWalk(geometry,course)
  buildBasin(geometry)
  furnishQuays(geometry,quayLamp,block,lime)
  batch.seed=saved
}

// Double bands of flags running beside the carriageway, with a narrow
// sett joint. Keep the landings flush at the bridge.
function layQuayWalk({box},course){
  for(const d of [.78,1.39])course([shift(island.slice(0,-1),d)],.26,.002,.048,0xc0ad94)
  for(let z=55.6;z<island.at(-2)[1]-.6;z+=1.2){
    const x=edgeAt(island,z),a=Math.atan(edgeAt(island,z+.1)*10-x*10)
    box(0x958876,x+1.085,.049,z,1.1,.004,.022,a)
  }
}

function streetFinish({paint}){
  const map=paint(256,256,c=>{
    const scan=c.createImageData(256,256)
    let seed=111
    for(let i=0;i<scan.data.length;i+=4){
      seed=seed*16807%2147483647
      const v=90+seed/2147483647*33
      scan.data.set([v,v+1,v+2,255],i)
    }
    c.putImageData(scan,0,0)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(.21,.21)
  return roadSurface(map,1,1)
}

function buildBasin({obj,cyl,box}){
  // Cirkulær vandkunst, dry state: shallow pale dish, dark lip and
  // a low stepped field of parallel stone blades (Plads Cph).
  const ring=(r,w,y,m)=>obj(new T.RingGeometry(r,r+w,96),m,poolX,y,poolZ,1,1,1,0,-Math.PI/2)
  cyl(0xb9b2a6,poolX,.022,poolZ,radius,.044,radius,96)
  ring(7.43,.34,.048,0xe0d9c9)
  ring(7.77,.23,.05,0x534e49)
  for(let i=-6;i<=6;i++){
    const z=i*.78,len=2*Math.sqrt(6.6**2-z*z),h=.14+.032*(6-Math.abs(i))
    box(0x877f71,poolX,.04+h/2,poolZ+z,len,h,.62)
  }
}

function furnishQuays(geometry,quayLamp,block,lime){
  const {box}=geometry,paint=0xcec9b7
  for(let z=59;z<231;z+=6){
    const x=edgeAt(road,z)
    const angle=Math.atan(edgeAt(road,z+1)-x)
    box(paint,x,.024,z,.108,.012,2.4,angle)
    for(const side of [-1,1])box(paint,x+side*2.85,.024,z,.11,.012,3.55,angle)
  }
  for(const z of [74,103,133,163,188])quayLamp(edgeAt(island,z)+.94,z)
  for(const z of nybroLimes)lime(edgeAt(city,z)-1.75,z,false,.84)
  lime(-123,65,false,.92)
  for(const x of landingLamps)quayLamp(x,235.4)
  for(let i=0;i<12;i++)box(paint,edgeAt(road,236.1)+(i-5.5)*.81,.027,236.1,.4,.014,3.55,.074)
  const park=carBuilder(geometry)
  // Cars along the opposite kerb give the house fronts a human scale.
  for(const [i,z] of [74,82,103,111,161,172,181].entries()){
    const color=[0x414344,0x7d3430,0xc0c4c6,0xe5e1d9][i%4]
    const x=edgeAt(nybrogade,z),d=edgeAt(nybrogade,z+1)-x,f=1/Math.hypot(d,1)
    park([i%3,color,`DEMO ${211+i}`],i,x-2.05,z,d*f,f,{scale:1,ground:.012})
  }
  const fleet=[[83,1,0,0x364252],[126,-1,1,0xe5e1d9],[175,1,2,0x7d3430]]
  fleet.forEach(([z,s,type,color],i)=>{
    const x=edgeAt(road,z)-s*1.94,d=edgeAt(road,z+1)-edgeAt(road,z),f=s/Math.hypot(d,1)
    park([type,color,`DEMO ${208+i}`],i,x,z,d*f,f,{scale:1,ground:.014})
    block(x,z,(1.92+4.5*Math.abs(d))*Math.abs(f),(4.5+1.92*Math.abs(d))*Math.abs(f))
  })
}