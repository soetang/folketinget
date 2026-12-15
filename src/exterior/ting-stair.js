import {texturedRelief} from '../render/mesh-surface.js'
import * as T from 'three'

// Kongeporten looking from Kongetrappen towards Parliament (+X).
// RA 94619267–68: the gate builds the first seven rises and arch reveal.
const seam=5.61,axis=-59,half=1.6,spring=5.84
const foot=10.8,count=13,going=.32,top=foot+count*going
const low=1.26,high=3.23,rise=(high-low)/count
const portal=16.48,threshold=16.18
const pairs=[6.32,10.06],sides=[-1,1]

// Continuous eye travel over the stone nosings, as on Hovedtrappen.
export function tingStairHeight(x){
 return low+(high-low)*T.MathUtils.clamp((x-foot)/(top-foot),0,1)
}

export function tingStairOpen(x,z){
 if(x<seam||x>threshold)return false
 const offset=Math.abs(z-axis)
 if(x>portal-.46)return offset<.55
 for(const center of pairs)if(Math.abs(x-center)<.86)return offset<1
 return offset<1.2
}

export function buildTingStair(geometry,{ashMaps,dressedBox,dressedSheet}){
 function stone(tint,light,i=0){
  const color=new T.Color(tint).multiplyScalar(light)
  return new T.MeshStandardMaterial({color,map:ashMaps[i],roughness:.87})
 }
 const ash=stone(0xc9b79e,.26),edge=stone(0xdfceb7,.31,2)
 const base=stone(0x9b8a78,.23,1),pale=stone(0xe6ded0,.23,3)
 // Keep the grain on the long runs at the same scale as the flight.
 function grain(stone){
  const map=stone.map.clone()
  map.repeat.set(.5,.5)
  return dressedBox(map,stone.color)
 }
 // Fitted beds run through both walls and the short returns above the door.
 const wall=dressedBox(dressedSheet(17,6,.45),pale.color)
 const band=grain(ash),lip=grain(edge),skirt=grain(base)
 const {box}=geometry
 function landing(a,b,y,n){
  const dx=(b-a)/n
  box(base,(a+b)/2,y-.102,axis,b-a,.196,2*half)
  for(let i=0;i<n;i++)for(let j=-2;j<=2;j++){
   box((i+j)%3?ash:edge,a+(i+.5)*dx,y-.002,axis+j*.64,dx-.004,.004,.636)
  }
 }
 landing(seam,foot,low,8)
 landing(top,portal,high,3)
 for(const s of sides){
  const x=(seam+portal)/2,w=portal-seam
  box(wall,x,(spring+1)/2,axis+s*1.72,w,spring-1,.24)
  box(band,x,spring-.13,axis+s*1.56,w,.18,.16)
  box(lip,x,spring-.035,axis+s*1.53,w,.07,.22)
  for(const [a,b,y] of [[seam,foot,low],[top,portal,high]]){
   box(skirt,(a+b)/2,y+.18,axis+s*1.566,b-a,.36,.068)
   box(band,(a+b)/2,y+.38,axis+s*1.55,b-a,.04,.1)
  }
  for(const center of pairs)for(const t of sides){
   shaft(geometry,center+t*.27,axis+s*1.55,ash,edge,base)
  }
 }
 flight(geometry,ashMaps[0])
 vault(geometry,ashMaps[3])
 doorway(box,band,lip,skirt,wall)
}

function shaft({box,cyl},x,z,ash,edge,base){
 box(base,x,low+.18,z,.5,.36,.5)
 box(ash,x,low+.38,z,.5,.04,.5)
 cyl(ash,x,3.54,z,.199,3.48,.174,32)
 for(const [y,h,r,m] of [[1.7,.08,.237,edge],[1.77,.06,.215,ash],
  [5.26,.04,.192,edge],[5.34,.12,.19,ash],[5.43,.06,.225,edge]]){
  cyl(m,x,y,z,r,h,r,32)
 }
 box(ash,x,5.51,z,.49,.1,.49)
 box(edge,x,5.59,z,.52,.06,.52)
 box(ash,x,5.73,z,.48,.22,.48)
}

// One dressed surface per run. Separate strips keep the stone arrises sharp.
function masonry({obj},map){
 const {vertex,indices,finish}=texturedRelief(.96,.91)
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 function submit(){
  const mesh=finish()
  const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.86})
  obj(mesh,material,0,0,axis,1,1,1)
 }
 return {vertex,quad,submit}
}

function flight(geometry,map){
 const {vertex,quad,submit}=masonry(geometry,map)
 let k=0
 for(let i=0;i<count;i++){
  const x=foot+i*going,y=low+(i+1)*rise
  // The toe catches more light from the passage than the upper landing.
  const light=1-.39*i/(count-1)
  for(const [a,b,c,d,tint] of [[0,-rise,0,-.052,.146],[0,-.052,0,-.036,.084],
   [0,-.036,0,-.008,.34],[0,-.008,.008,0,.49],[.008,0,going,0,.32]]){
   for(let j=-3;j<=3;j++){
    const z=half*j/3,f=tint*light*(1-.042*j*j)
    vertex(x+a,y+b,z,z/2,(y+b+x+a)/2,f)
    vertex(x+c,y+d,z,z/2,(y+d+x+c)/2,f)
    if(j<3)quad(k,k+2,k+3,k+1)
    k+=2
   }
  }
 }
 submit()
}

// Run the rectangular panel grid round the same ellipse as the reveal.
// The bevels turn into the vault, leaving the ribs at the clear profile.
function vault(geometry,map){
 const {vertex,quad,submit}=masonry(geometry,map)
 const pitch=(portal-seam)/10
 const profile=[0,.075,.105,.14,.17,.33,.5,.67,.83,.86,.895,.925,1]
 const n=profile.length,depths=[0,0,.045,.045,.081],tones=[.29,.34,.14,.21,.17]
 let k=0
 for(let i=0;i<10;i++)for(let j=0;j<5;j++){
  for(let u=0;u<n;u++)for(let v=0;v<n;v++){
   const x=seam+pitch*(i+profile[u]),angle=Math.PI*((j+profile[v])/5-.5)
   const level=Math.min(u,v,n-1-u,n-1-v,4)
   const recess=depths[level]
   const light=tones[level]*(1-.032*i)
   const y=spring+(1.28+recess)*Math.cos(angle),z=(half+recess)*Math.sin(angle)
   vertex(x,y,z,x/2,angle*.8,light)
   if(u<n-1&&v<n-1)quad(k,k+n,k+n+1,k+1)
   k++
  }
 }
 submit()
}

// Stop the reveal flush with the return beside the shaft.
function doorway(box,ash,edge,base,pale){
 const head=high+2.55,x=portal-.021
 for(const s of sides){
  box(pale,x,high+1.175,axis+s*1.25,.058,2.75,.7)
  box(ash,portal-.06,high+1.275,axis+s,.12,2.55,.24)
  box(edge,portal-.13,high+1.425,axis+s*1.09,.06,2.25,.06)
  box(base,portal-.08,high+.15,axis+s,.16,.3,.28)
 }
 box(pale,x,head+.85,axis,.058,1.7,3.2)
 box(ash,portal-.09,head+.105,axis,.18,.21,2.34)
 box(edge,portal-.145,head+.25,axis,.29,.08,2.52)
}
