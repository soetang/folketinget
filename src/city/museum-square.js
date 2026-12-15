import {roadSurface} from '../exterior/asphalt.js'
import * as T from 'three'
import {carBuilder} from '../exterior/parking.js'

// Bertel Thorvaldsens Plads. Join the museum pavement at z=55 and
// the two fixed banks of Frederiksholms Kanal at z=198/224.
const island=[[-142,55],[-116,159],[-112,183],[-112,198]]
const city=[[-165,55],[-131,191],[-128,204],[-124,214],[-119,220],[-112,224]]
export const nybroLimes=[69,91,117,155,182,207]

// Reflection and contact distances come from the same edges as
// the mitred coping; reverse the island so water is on the same side.
export function museumEdges(){
  return [city,island.slice().reverse()].flatMap(path=>path.slice(1).map(([x,z],i)=>{
    const [u,v]=path[i]
    return new T.Vector4(u,v,x-u,z-v)
  }))
}

const poolX=-94,poolZ=118,radius=8
const reverse=a=>a.slice().reverse()
const shift=(path,d)=>path.map(([x,z])=>[x+d,z])
const road=[[-135,55],[-109,159],[-104,176],[-102,188],[-102,229]]
const left=[[-139,55],[-113,159],[-109,176],[-107,188],[-107,229]]
const right=[[-131,55],[-105,159],[-99,176],[-97,188],[-97,229]]

function edgeAt(path,z){
  for(let i=1;i<path.length;i++){
    const [x,v]=path[i],[u,b]=path[i-1]
    if(z<=v)return u+(x-u)*(z-b)/(v-b)
  }
  return path.at(-1)[0]
}

// Enter from the museum lane outside the return of the riding wing.
// Stop short of the swept stables and allow both bridge footways.
export function onMuseumSquare(x,z){
  if(x> -75.1||z<42||z>235)return false
  if(z<55)return x>=-141.25
  if(z>=198)return x>=-111.2&&x<=-92.8
  if(x> -75.1-Math.max(0,z-148)*.34)return false
  if((x-poolX)**2+(z-poolZ)**2<(radius+.43)**2)return false
  return x>=edgeAt(island,z)+.75
}

export function buildMuseumSquare(geometry,{lay,course,water,quayLamp,block,lime}){
  const {surface,box,iron,batch}=geometry
  const setts=surface('cobblestone_floor_01',1/4.5,1/4.5,0xd3cfc6)
  const paving=surface('granite_tile',.62,.62,0xcac1b2)
  const asphalt=streetFinish(geometry)
  const saved=batch.seed
  lay(water,[[...island,...reverse(city)]],-1.9)
  lay(setts,[[...right.slice(0,-1),[-97,198],[-75,198],[-75,55]],
    [...city,[-175,224],[-175,198],[-174,198],[-174,55]]])
  lay(paving,[[...island,[-107,198],...reverse(left.slice(0,-1))]])
  lay(asphalt,[[...left,...reverse(right)]],.014)
  const nybro=[[-178,22],[-172,55],[-138,191],[-135,210],[-134,229]]
  const cross=[[-138,232.2],[-80,232.2]]
  for(const [path,r] of [[nybro,3.8],[cross,3.2],[[[-102,235.4],[-102,315]],5]])
    course([path],r,-.025,.012,asphalt)
  course([shift(nybro,-3.9),shift(nybro,3.9),left,right],.13,-.04,.105,0xb6aea1)
  course([[[-130,229],[-107,229]],[[-97,229],[-80,229]],
    [[-138,235.4],[-107,235.4],[-107,315]],[[-80,235.4],[-97,235.4],[-97,315]]],.12,-.04,.105,0xb6aea1)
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
  buildStormbroen(geometry,course,paving)
  layQuayWalk(geometry,course)
  buildBasin(geometry)
  furnishQuays(geometry,quayLamp,block,lime)
  batch.seed=saved
}

// Double bands of flags running beside the carriageway, with a narrow
// sett joint. Keep the landings flush at the bridge.
function layQuayWalk({box},course){
  for(const d of [1.32,2.13])course([shift(island,d)],.36,.002,.048,0xc0ad94)
  for(let z=55.6;z<197.9;z+=1.2){
    const x=edgeAt(island,z),a=Math.atan(edgeAt(island,z+.1)*10-x*10)
    box(0x958876,x+1.725,.049,z,1.48,.004,.022,a)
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

function buildStormbroen({obj,box,iron,surface},course,paving){
  // Three low stone arches across the existing 26 m channel.
  const stone=surface('granite_wall',.26,.36,0x948a7c)
  const arch=new T.Shape()
  arch.moveTo(198,0)
  for(let i=0;i<3;i++){
    const a=198+i*26/3,b=a+26/3
    arch.lineTo(a,-2.13)
    arch.lineTo(a+.72,-2.13)
    arch.lineTo(a+.72,-1.48)
    arch.bezierCurveTo(a+1.1,-.04,b-1.1,-.04,b-.72,-1.48)
    arch.lineTo(b-.72,-2.13)
    arch.lineTo(b,-2.13)
  }
  arch.lineTo(224,0)
  arch.closePath()
  obj(new T.ExtrudeGeometry(arch,{depth:20,bevelEnabled:false}),stone,-92,0,0,1,1,1,-Math.PI/2)
  // Use the quay's metre UVs on both footways, including the end faces.
  const walks=[-1,1].map(s=>shift([[0,198],[0,224]],-102+s*7.5))
  course(walks,2.48,0,.046,paving)
  for(const s of [-1,1]){
    const x=-102+s*9.84
    box(0x756d62,x,.06,211,.438,.2,26)
    // Break the cap between uprights. Extend the end stones under the feet.
    let start=197.93
    for(let i=0;i<=17;i++){
      const end=i===17?224.07:198.75+i*1.5
      box(0xa59c90,x,.105,(start+end)/2,.45,.13,end-start-.012)
      start=end
    }
    box(iron,x,1.01,211,.082,.08,26)
    for(let i=0;i<=52;i++){
      const z=198+i*.5
      box(iron,x,.58,z,.065,.87,.065)
      box(iron,x,.186,z,.116,.036,.116)
    }
  }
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
  for(let z=59;z<223;z+=6){
    const x=edgeAt(road,z)
    const angle=Math.atan(edgeAt(road,z+1)-x)
    box(paint,x,.024,z,.108,.012,2.4,angle)
    for(const side of [-1,1])box(paint,x+side*2.85,.024,z,.11,.012,3.55,angle)
  }
  for(const z of [74,103,133,163,188])quayLamp(edgeAt(island,z)+.94,z)
  for(const z of nybroLimes)lime(edgeAt(city,z)-1.75,z,false,.84)
  lime(-123,65,false,.92)
  for(const x of [-110.9,-93.1])quayLamp(x,225.1)
  for(let i=0;i<12;i++)box(paint,-106.5+i*.82,.027,226.4,.4,.014,3.55)
  const park=carBuilder(geometry)
  // Cars along the opposite kerb give the house fronts a human scale.
  for(const [i,z] of [74,82,103,111,161,172,181].entries()){
    const color=[0x414344,0x7d3430,0xc0c4c6,0xe5e1d9][i%4]
    park([i%3,color,`DEMO ${211+i}`],i,edgeAt(city,z)-9.25,z,.24254,.97014,{scale:1,ground:.012})
  }
  const fleet=[[83,1,0,0x364252],[126,-1,1,0xe5e1d9],[175,1,2,0x7d3430]]
  fleet.forEach(([z,s,type,color],i)=>{
    const x=edgeAt(road,z)-s*1.94,d=edgeAt(road,z+1)-edgeAt(road,z),f=s/Math.hypot(d,1)
    park([type,color,`DEMO ${208+i}`],i,x,z,d*f,f,{scale:1,ground:.014})
    block(x,z,2.92,4.86)
  })
}