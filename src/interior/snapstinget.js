import {buildSnapCafe} from './snap-cafe.js'
import {buildGreenRoom} from './snap-green.js'
import * as T from 'three'
import {snapFurniture,windowSheen} from './snap-furniture.js'
import {snapPortraits} from '../assets/portraits/snap-portraits.js'
import {snapWindows,diningTables} from '../navigation/snap-dining.js'

const P=Math.PI,ivory=0xfff6df,ochre=0xd8ae6d,sage=0xa7aea0,iron=0x747974
const sides=[-1,1],xs=[37.2,42.1],zs=[28.5,33.9]

// Keep the furniture in its own bounds at the far end of the ground floor.
export function buildSnapstinget(g,timber,ground){
 const {batch,flush}=g
 flush()
 batch.scene=ground
 buildGreenRoom(g,timber)
 flush()
 buildSnapCafe(g,timber)
 flush()
 const room=new T.Group()
 room.position.y=1.2
 ground.add(room)
 batch.scene=room
 shell(g,timber)
 windowWall(g,timber)
 diningWell(g,timber)
 plasterwork(g,timber)
 portraits(snapPortraits(g,timber))
 const table=snapFurniture(g,timber)
 for(const [x,z,a,n,round] of diningTables)table(x,z===31.2?-.27:.03,z,a,n,round)
 flush()
 batch.scene=ground
}

function shell({box,face,surface,paint},{brass,glow}){
 const parquet=surface('herringbone_parquet',5.8,6.1,0xcca47e)
 parquet.roughness=.42
 function floor(a,b,c,d,y){
  face(parquet,(a+b)/2,y,(c+d)/2,b-a,d-c,0,-P/2)
 }
 floor(32.4,47,23.3,28.5,.03)
 floor(32.4,47,33.9,40.5,.03)
 floor(32.4,37.2,28.5,33.9,.03)
 floor(42.1,47,28.5,33.9,.03)
 floor(37.2,42.1,28.5,33.9,-.27)
 const sheen=windowSheen(paint)
 for(const x of snapWindows)face(sheen,x,.032,37.18,3.54,6.54,0,-P/2)
 face(sheen,39.65,-.268,31.2,3.21,5.25,0,-P/2)
 for(const s of sides){
  const x=39.7+s*7.3
  box(ochre,x+s*.09,2.225,31,.18,4.39,15.4)
  box(sage,x-s*.04,.57,31,.08,1.08,15.4)
  for(let i=0;i<16;i++)box(0xbabeb0,x-s*.09,.57,23.78+i*.96,.02,.84,.86)
  box(brass,x-s*.067,1.16,31,.134,.09,15.4)
  box(glow,x-s*.103,1.09,31,.018,.036,15.4)
  const edge=39.8+1.8*s,end=s<0?32.4:47
  box(ochre,(edge+end)/2,2.225,23.2,Math.abs(edge-end),4.39,.2)
  box(ivory,edge+s*.24,1.54,23.36,.48,3.02,.12)
  box(brass,edge+s*.03,1.54,23.43,.06,3.02,.023)
  box(sage,(edge+end)/2,.59,23.34,Math.abs(edge-end)-.04,1.12,.08)
 }
 box(ochre,39.8,3.67,23.2,3.6,1.5,.2)
 box(ivory,39.8,3.03,23.36,3.6,.22,.12)
 box(brass,39.8,2.95,23.43,3.6,.06,.023)
}

function windowWall({box,obj,face,paint},{brass,glow}){
 const arch=new T.Shape()
 arch.moveTo(-1.48,3.29)
 arch.quadraticCurveTo(0,4.23,1.48,3.29)
 arch.lineTo(1.48,4.42);arch.lineTo(-1.48,4.42)
 const head=new T.ExtrudeGeometry(arch,{depth:1.8,bevelEnabled:false})
 const sky=paint(64,256,c=>{
  const wash=c.createLinearGradient(0,0,0,256)
  wash.addColorStop(0,'#e1efff');wash.addColorStop(.71,'#fffff6');wash.addColorStop(1,'#c7c3ac')
  c.fillStyle=wash;c.fillRect(0,0,64,256)
 })
 const daylight=new T.MeshBasicMaterial({map:sky})
 let start=32.4
 for(const x of snapWindows){
  const end=x-1.48
  box(ochre,(start+end)/2,2.225,39.6,end-start,4.39,1.8)
  if(start>32.4){
   const mid=(start+end)/2,w=end-start-.04
   box(sage,mid,.57,38.66,w,1.08,.08)
   box(brass,mid,1.16,38.633,w,.09,.134)
   box(glow,mid,1.09,38.597,w,.036,.018)
  }
  obj(head,ivory,x,0,38.7,1,1,1)
  for(const s of sides){
   box(ivory,x+s*1.467,1.66,39.6,.026,3.26,1.8)
   for(let i=0;i<7;i++)box(iron,x+s*1.45,2.84+i*.028,39.27,.009,.014,.43)
  }
  face(daylight,x,2.22,40.47,2.94,3.18,P)
  casement(box,brass,x)
  start=x+1.48
 }
 box(ochre,(start+47)/2,2.225,39.6,47-start,4.39,1.8)
}

// S198: three panes per sash, a heavy central meeting stile and a slotted sill.
function casement(box,brass,x){
 box(ivory,x,.36,40.27,2.96,.66,.46)
 box(ivory,x,.705,40.23,2.96,.03,.54)
 for(let i=0;i<5;i++)box(iron,x,.721,40.04+i*.047,2.68,.003,.018)
 box(brass,x,.701,39.957,2.96,.024,.009)
 for(const s of sides){
  box(ivory,x+s*1.41,2.21,40.4,.09,3.15,.12)
  for(const d of [.49,.94])box(ivory,x+s*d,2.21,40.405,.032,3.15,.094)
 }
 box(ivory,x,2.21,40.39,.144,3.15,.15)
 for(let i=0;i<=7;i++)box(ivory,x,.75+i*.38,40.4,2.94,i===4?.134:.032,i===4?.16:.11)
}

function diningWell(g,{brass,glow}){
 const {box,orb}=g
 for(const s of sides){
  const z=31.2+s*2.7
  box(sage,39.65,-.12,z+s*.04,4.9,.3,.08)
  box(sage,39.65+s*2.49,-.12,31.2,.08,.3,5.4)
  box(0x96613e,39.65,-.195,z-s*.16,1.86,.15,.32)
  box(brass,39.65,-.118,z-s*.298,1.86,.004,.033)
  for(const t of sides){
   rail(g,brass,39.65+t*1.69,z,1.52,0,1)
   orb(glow,39.65+t*.68,-.051,z-s*.006,.033,.033,.01)
  }
  rail(g,brass,39.65+s*2.45,31.2,5.4,P/2,4)
 }
}

function rail({box,obj,shapes,face,shade},brass,x,z,len,a,n){
 const w=len/n
 const sign=a?Math.sign(x-39.65):Math.sign(z-31.2)
 const strip=(offset,y,d)=>face(shade,x+sign*Math.sin(a)*offset,y,
  z+sign*Math.cos(a)*offset,len,d,a,-P/2)
 strip(.116,.034,.23)
 strip(-.198,-.266,.39)
 // The brass tube sits above a separate crossbar, clear of the fine X wires.
 const tube=shapes.snapRail??=new T.CylinderGeometry(.026,.026,1,12)
 obj(tube,brass,x,.957,z,1,len,1,a,0,P/2)
 box(iron,x,.784,z,len,.032,.037,a)
 box(iron,x,.17,z,len,.034,.044,a)
 for(let i=0;i<=n;i++){
  const u=i*w-len/2
  box(iron,x+u*Math.cos(a),.506,z-u*Math.sin(a),.041,.952,.051,a)
  if(i===n)break
  for(const s of sides)box(0xa6a7a2,x+(u+w/2)*Math.cos(a),.477,z-(u+w/2)*Math.sin(a),
   Math.hypot(w,.614),.018,.018,a,0,s*Math.atan(.614/w))
 }
}

function plasterwork(g,timber){
 piers(g,timber)
 ceiling(g,timber)
}

function piers({box},{brass,glow}){
 box(ivory,39.7,4.48,31,14.6,.12,15.4)
 for(const x of xs)for(const z of zs){
  box(ivory,x,2.005,z,.52,3.95,.52)
  for(const [y,w,h,m] of [[.18,.64,.3,sage],[1.15,.59,.056,brass],[3.54,.61,.09,brass],
    [3.65,.74,.13,ivory],[3.75,.83,.07,brass],[3.88,.98,.17,ivory]])box(m,x,y,z,w,h,w)
  for(const s of sides){
   // S108: the slim tube stands off the pier on two gilt brackets.
   for(const y of [1.46,3.22])box(brass,x+s*.313,y,z,.106,.049,.103)
   box(brass,x+s*.345,2.34,z,.029,1.715,.065)
   box(glow,x+s*.319,2.34,z,.024,1.715,.042)
  }
 }
 for(const x of xs)box(ivory,x,4.19,31,.67,.46,15.4)
 for(const z of zs)box(ivory,39.7,4.22,z,14.6,.4,.65)
}

function ceiling(g,timber){
 const {box}=g,{glow}=timber
 for(const x of [34.8,39.65,44.55])for(const z of [25.9,31.2,36.3]){
  box(0xdacdb9,x,4.35,z,4.05,.14,4.14)
  box(ivory,x,4.29,z,3.91,.16,4)
  box(0xe4dbcd,x,4.21,z,3.61,.062,3.7)
  box(ivory,x,4.19,z,3.49,.08,3.58)
  if(x===39.65&&z===31.2)pendant(g,timber)
  else{
   box(glow,x,4.11,z,1.94,.08,1.18)
   box(ivory,x,4.06,z,1.83,.061,1.07)
   for(let i=-2;i<=2;i++){
    g.cyl(timber.brass,x+i*.34,4.019,z,.067,.027,.093)
    g.orb(glow,x+i*.34,3.958,z,.065,.09,.065)
   }
  }
 }
}

function pendant({box,cyl,orb},{brass,glow}){
 cyl(brass,39.65,4.105,31.2,.086,.09,.18)
 cyl(0x51382b,39.65,2.889,31.2,.065,.09,.165)
 orb(brass,39.65,2.834,31.2,.055,.069,.055)
 cyl(brass,39.65,3.55,31.2,.024,1.2)
 cyl(brass,39.65,3.0,31.2,.25,.18,.12)
 for(let i=0;i<12;i++){
  const a=i*P/6,u=Math.sin(a),v=Math.cos(a),r=i%2?.84:1.22
  box(brass,39.65+r*u/2,2.97,31.2+r*v/2,.024,.024,r,a)
  cyl(brass,39.65+r*u,3.08,31.2+r*v,.025,.25)
  cyl(0x51382b,39.65+r*u,3.143,31.2+r*v,.032,.069,.056)
  cyl(brass,39.65+r*u,3.181,31.2+r*v,.071,.016,.075)
  orb(glow,39.65+r*u,3.26,31.2+r*v,.068,.119,.068)
 }
}

function portraits(hang){
 hang(37.35,2.74,38.69,P,1.54,2.38,0)
 for(const i of [0,1,2,3])hang(41.72+i%2*.85,2.13+Math.floor(i/2)*1.28,38.69,P,.79,1.17,i+1)
 for(const s of sides){
  for(let i=0;i<9;i++){
   const id=(i+(s>0?9:0))%18
   const [w,h]=[[1.04,1.39],[1.22,1.77],[.96,1.27],[1.31,1.98],[1.09,1.5]][id%5]
   hang(39.7+s*7.29,2.64+(id%3-1)*.12,24.53+i*1.62,-s*P/2,w,h,id)
  }
  for(let i=0;i<3;i++){
   const h=[1.49,1.96,1.68][i]
   hang(39.8+s*(3.13+i*1.48),1.81+h/2,23.31,0,h*.71,h,8+i+3*s)
  }
 }
}