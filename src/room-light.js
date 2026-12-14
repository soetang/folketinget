import {Data3DTexture,LinearFilter,RGFormat,Vector3} from 'three'
import {bookRooms,danske,royalRooms,royalFloor} from './royal/plan.js'
import {snapWindows} from './navigation/snap-dining.js'
import {courtArcade} from './vandrehallen/conversation-bays.js'

// One sample per metre. The two channels describe the red and blue ends
// of the fill spectrum, not direct light. Outside the rooms 128 is identity.
// Filter in world space so the falloff stays attached to the architecture.
const width=128,height=24,depth=128
export const lightOrigin=new Vector3(-64,0,-84)
export const lightScale=new Vector3(1/width,1/height,1/depth)

export function roomLight(){
 const pixels=new Uint8Array(width*height*depth*2).fill(128)
 stateRooms(pixels)
 // The lit display cases stand out against a subdued parquet floor.
 const cases=fill(pixels,-53.8,-45.6,8,13,29,35,68)
 cases.pendant(-53,10.45,32,3.35)
 for(const z of [29.8,34.2])for(const x of [-51,-49,-47])cases.pendant(x,10.45,z,2.85)
 parliament(pixels)
 stairLights(pixels)
 groundRooms(pixels)
 const texture=new Data3DTexture(pixels,width,height,depth)
 texture.format=RGFormat
 texture.minFilter=texture.magFilter=LinearFilter
 texture.needsUpdate=true
 return texture
}

// Accumulate only within the owning room. The horizontal spread of a
// window is narrower across its jambs than along its inward normal.
function fill(pixels,x0,x1,y0,y1,z0,z1,base){
 const row=width*2,plane=row*height
 const left=Math.ceil(x0),right=Math.floor(x1)
 for(let z=Math.ceil(z0);z<=z1;z++)for(let y=Math.ceil(y0);y<=y1;y++){
  const i=(z-lightOrigin.z)*plane+y*row+(left-lightOrigin.x)*2
  pixels.fill(base,i,i+2*(right-left+1))
 }
 return {window,pendant}
 function lobe(x,y,z,w,h,d,r,b){
  const first=Math.max(left,Math.ceil(x-w)),last=Math.min(right,Math.floor(x+w))
  const top=Math.min(y1,y+h),back=Math.min(z1,z+d)
  const profile=[]
  for(let u=first;u<=last;u++)profile.push(((u-x)/w)**2)
  for(let t=Math.ceil(Math.max(z0,z-d));t<=back;t++){
   const xy=1-((t-z)/d)**2
   for(let v=Math.ceil(Math.max(y0,y-h));v<=top;v++){
    const span=xy-((v-y)/h)**2
    if(span<=0)continue
    let i=(t-lightOrigin.z)*plane+v*row+(first-lightOrigin.x)*2
    for(let u=first;u<=last;u++,i+=2){
     const a=span-profile[u-first]
     if(a<=0)continue
     const weight=a*a
     pixels[i]=Math.min(224,pixels[i]+Math.round(r*weight))
     pixels[i+1]=Math.min(244,pixels[i+1]+Math.round(b*weight))
    }
   }
  }
 }
 function window(x,y,z,side=false,size=1){
  const w=(side?10:3.55)*size,d=(side?3.55:10)*size
  lobe(x,y,z,w,6.8*size,d,61,97)
 }
 function pendant(x,y,z,radius=5){
  lobe(x,y,z,radius,radius*1.12,radius,49,26)
 }
}

function stateRooms(pixels){
 // The palace suite receives light on different sides of the long hall.
 // Reuse the room planes so the window wash ends at the partition.
 for(const room of royalRooms){
  const {id,x0,x1,z0,z1,h}=room
  const bays=northBays[id]??courtBays[id]
  if(!bays)continue
  const {window,pendant}=fill(pixels,x0,x1,royalFloor-.44,royalFloor+h,z0,z1,94)
  wallLight(room,bays,window)
  for(const [x,z] of lamps[id]??[])pendant(x,12.8,z)
  if(id==='hall')hallLight(window,pendant)
 }
}
function wallLight({id,x0,x1,z0,z1},bays,window){
  if(northBays[id]){
   for(const x of bays)window(x,11.6,z0+.8,false,id==='throne'?1.35:1)
  }else{
   const edge=id==='table'||id==='danish'?x0+.8:x1-.8
   for(const z of bays)window(edge,11.5,z,true)
  }
  if(id==='library')window(bookRooms.returnWindow,11.3,z1-.6)
}
const northBays={
 throne:[-5,0,5],christian:[-17,-13.4,-9.8],peace:[-24.73,-20.77],
 frederik:[-29.15],velvet:[-43.16,-38.6,-34.04],corner:[-49.7]
}
const courtBays={
 hall:Array.from({length:7},(_,i)=>-45.4+(i-2)*4.18),danish:danske.windows,
 table:[-17.9,-13.9,-9.9,-5.9,-1.9,2.1],green:[-18.12,-14.4,-10.68],
 abildgaard:[-6.01,-.7,4.61],library:bookRooms.windows,books:[12.45]
}
const lamps={
 table:[[-49.15,-12.4],[-49.15,-3.4]],abildgaard:[[-38.05,-4.26],[-38.05,2.86]],
 green:[[-38.05,-14.4]],christian:[[-13.4,-71.55]]
}
function hallLight(window,pendant){
 for(let i=-1;i<=1;i++){
  const z=-45.4+i*12.32
  for(const x of [-42.27,-34.93])pendant(x,13.55,z,6.6)
 }
 for(const z of courtBays.hall)window(-32.5,15.4,z,true,.85)
}

function parliament(pixels){
 const hall=fill(pixels,26,56,8,21,-78,-58,101)
 for(const x of [34,41,48])hall.window(x,13.6,-76.9,false,1.42)
 const nave=fill(pixels,34,48,8,16,-45,6,104)
 for(const {x} of courtArcade().windowPlaces)nave.window(35,11.5,x-18.5,true,.86)
 const landsting=fill(pixels,33.5,48.5,8,18,24,40,95)
 for(const x of [36.3,41,45.7])landsting.window(x,12,39,false,1.2)
}

function groundRooms(pixels){
 const dining=fill(pixels,32.4,47,3,7,23.3,40.5,91)
 for(const x of snapWindows)dining.window(x,5.6,39.6,false,1.09)
 for(const x of [34.8,39.65,44.55])for(const z of [25.9,31.2,36.3]){
  const centre=x===39.65&&z===31.2
  dining.pendant(x,centre?5.66:6.39,z,centre?4.7:3.55)
 }
 const cafe=fill(pixels,35.5,46.5,3,7,12.2,23.3,92)
 for(const x of [38.66,43.34])cafe.pendant(x,6.67,17.1,5.7)
 const green=fill(pixels,18.7,31,3,7,14,23.1,91)
 green.window(19.2,5.8,15.94,true)
 green.window(20.64,5.8,22.6)
 for(const z of [16.48,20.62])green.pendant(25.16,6.32,z,4.2)
}
function stairLights(pixels){
 // The two standards are paired, but the passage windows are not.
 const foyer=fill(pixels,36,46,2,7,-41,5,104)
 foyer.pendant(41,6.1,-18.5,5.9)
 for(const x of [38.955,43.045]){
  for(const z of [-25.78,-11.22])foyer.pendant(x,5.73,z,3.9)
 }
 for(const z of [-30.5,-34,-37.5])foyer.pendant(44.6,5.69,z,2.85)
 for(const z of [-30.5,-34])foyer.pendant(36.9,5.69,z,2.85)
 for(const z of [-6.25,-2.75,.75,4.25])foyer.window(36.5,6.76,z,true,.77)
 for(const z of [-5.2,-2,1.2,4.4])foyer.window(45.4,6.37,z,true,.64)
}
