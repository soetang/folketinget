import {chairContacts,diningChair} from './snap-furniture.js'
import {parquetMap} from './parquet.js'
import * as T from 'three'
import {snapClock} from './snap-clock.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Google Arts & Culture, October 2013: aRYlX1aejcA1bA_Dgf-H3Q looking in,
// JVR8CZg3ZOALgiD42YKpUA looking back at the passage to the café.
const floor=1.23,P=Math.PI,sides=[-1,1]
const tables=[22.65,25.32,27.99].flatMap(x=>[15.79,21.31].map(z=>[x,z,2.52]))
tables.push([19.88,20.36,3.54])

// [centre x,z, half x,z], including chair backs and walking clearance.
const pads=tables.map(([x,z,length])=>[x,z,1.22,length/2+.27])
pads.push([20,15.92,1.15,1.15],[25.68,18.7,3.55,.76],[30.4,21.34,.72,1.54])

export function greenOpen(x,z){
 if(x<21.34||x>31||z<14.75||z>22.32)return false
 if(x>30.55&&(z<17.88||z>19.52))return false
 return !pads.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d)
}

// A repeat is one slatted chair and its place setting. Local +Z points out.
function setting(){
 const pieces=[diningChair().translate(0,0,.612)]
 function part(g,tone,x,y,z){
  const c=new T.Color(tone),n=g.attributes.position.count
  const rgb=new T.BufferAttribute(new Float32Array(n*3),3)
  for(let i=0;i<n;i++)rgb.setXYZ(i,c.r,c.g,c.b)
  g.setAttribute('color',rgb)
  pieces.push(g.translate(x,y,z))
 }
 const ivory=0xfff9eb
 for(const s of sides)part(new T.BoxGeometry(.012,.009,.194),0xb9b8af,s*.142,.754,.267)
 // A raised lip, shallow well and a narrow foot under the porcelain.
 const rim=[[0,.751],[.068,.751],[.079,.754],[.104,.767],[.102,.77],[.074,.758],[0,.758]]
 part(new T.LatheGeometry(rim.map(([r,y])=>new T.Vector2(r,y)),16),ivory,0,0,.266)
 part(new T.CylinderGeometry(.019,.019,.202,7).rotateX(P/2),ivory,.192,.768,.255)
 part(new T.CylinderGeometry(.033,.027,.095,10,1,true),0xb9ced1,-.114,.798,.088)
 return mergeGeometries(pieces)
}

function dining(g,timber){
 const {box,obj,shadow,cyl}=g
 const chair=setting(),satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.43})
 const wood=timber.panelFinish(0xc67637,.35),steel=0x817872
 for(const [x,z,length] of tables){
  const n=Math.round(length/.61)
  shadow(x,z,2.24,length+.48,floor+.003)
  box(wood,x,floor+.728,z,.86,.042,length)
  for(const s of sides){
   const leg=z+s*(length/2-.2)
   box(steel,x,floor+.36,leg,.06,.71,.06)
   box(steel,x,floor+.018,leg,.72,.036,.056)
   for(let j=0;j<n;j++){
    const v=z+length*((j+.5)/n-.5)
    obj(chair,satin,x,floor,v,1,1,1,s*P/2)
    chairContacts(g,x,floor,v,s*P/2,.612)
   }
  }
 }
 shadow(20,15.92,2.3,2.3,floor+.003)
 cyl(wood,20,floor+.728,15.92,.59,.042,.59,32)
 cyl(steel,20,floor+.36,15.92,.063,.71)
 cyl(steel,20,floor+.016,15.92,.32,.032)
 for(let j=0;j<4;j++){
  const a=j*P/2
  chairContacts(g,20,floor,15.92,a,.712)
  obj(chair,satin,20+.1*Math.sin(a),floor,15.92+.1*Math.cos(a),1,1,1,a)
 }
}

function buffet({box,cyl,orb,shadow},timber){
 const linen=0xfffaf5,z=18.7
 shadow(25.68,z,7,1.6,floor+.004)
 box(timber.walnut,25.68,floor+.72,z,6.6,.064,.78)
 for(const x of [22.5,24.38,26.26,28.14,28.84]){
  for(const s of sides)box(timber.walnut,x,floor+.36,z+s*.31,.06,.72,.06)
 }
 for(let i=0;i<3;i++){
  const x=23.32+i*1.88
  box(linen,x,floor+.76,z,1.878,.02,.815)
  // 54_150: the hem flares out, leaving the legs exposed.
  for(const s of sides)box(linen,x,floor+.59,z+s*.451,1.878,.36,.014,0,-s*.25)
 }
 box(linen,22.386,floor+.59,z,.016,.35,.815)
 cyl(0x698e78,28.57,floor+.86,z,.083,.22,.059)
 for(let i=0;i<12;i++){
  const a=i*2.4,r=.04+.011*i,h=1.16-.012*i
  box(0x698345,28.57+r*.5*Math.sin(a),floor+.997,z+r*.5*Math.cos(a),.009,.24,.009,a,.56)
  orb(i%2?0xff851a:0xdf4420,28.57+r*Math.sin(a),floor+h,z+r*Math.cos(a),.06,.058,.06)
 }
 box(timber.cream,30.4,floor+.55,21.34,.94,1.1,2.58)
 box(timber.brass,30.4,floor+.88,21.34,.96,.04,2.61)
 box(0xc1bcb4,30.4,floor+1.12,21.34,.97,.04,2.62)
}

// Local +Z points into the room.
function wallBox(box,x,z,yaw){
 return (m,u,y,w,h,d,t=d)=>box(m,x+u*Math.cos(yaw)+d*Math.sin(yaw)/2,y,
  z-u*Math.sin(yaw)+d*Math.cos(yaw)/2,w,h,t,yaw)
}

function doors(run,u,w,head,{white,cream,brass}){
 for(const s of sides)run(white,u+s*(w/2+.055),(floor+head)/2,.11,head-floor,.216)
 run(white,u,head+.062,w+.26,.124,.222)
 if(head>=4)return
 run(cream,u,(floor+head)/2,w,head-floor,.112)
 for(const s of sides){
  run(white,u+s*w*.25,2.58,w*.5-.026,2.67,.128)
  run(cream,u+s*w*.25,2.75,w*.5-.16,1.86,.148)
  run(brass,u+s*.056,2.28,.052,.23,.171)
 }
}

function walls({box},timber){
 const {glow,white,cream,brass}=timber,green=0x76ad99
 function wall(x,z,yaw,length,openings){
  const run=wallBox(box,x,z,yaw)
  function field(a,b){
   const mid=(a+b)/2,w=b-a
   run(green,mid,3.44,w,4.42,.12)
   run(cream,mid,1.64,w,.82,.16)
   run(white,mid,1.3,w,.14,.196)
   run(white,mid,1.43,w,.026,.18)
   run(glow,mid,2.095,w,.09,.19)
   run(white,mid,2.041,w,.018,.204)
   run(brass,mid,2.155,w,.03,.203)
  }
  let edge=-length/2
  for(const [u,w,head] of openings){
   field(edge,u-w/2)
   const cap=head||4.98
   run(green,u,(cap+5.65)/2,w,5.65-cap,.12)
   if(head>0)doors(run,u,w,head,timber)
   edge=u+w/2
  }
  field(edge,length/2)
  run(cream,0,5.47,length,.11,.21)
  run(white,0,5.56,length,.08,.3)
  run(cream,0,5.625,length,.05,.43)
 }
 wall(31,18.55,-P/2,9.1,[[.15,2.2,4.12]])
 wall(18.7,18.55,P/2,9.1,[[2.61,2.3,0]])
 wall(24.85,14,0,12.3,[[4.47,1.42,3.96]])
 wall(24.85,23.1,P,12.3,[[-4.47,1.42,3.96],[4.21,2.3,0]])
}

function courtyard(c){
 const sky=c.createLinearGradient(0,0,0,384)
 for(const [t,col] of [[0,'#a8c1de'],[.36,'#e1ebff'],[.37,'#a9b5c2'],[.95,'#d7d2ca'],[1,'#b3b0aa']])sky.addColorStop(t,col)
 c.fillStyle=sky;c.fillRect(0,0,256,384)
 for(const y of [146,223,295]){
  c.fillStyle='#8494a2';c.fillRect(0,y-6,256,4)
  for(let x=-10;x<256;x+=55){
   c.fillStyle='#e6e3dd';c.fillRect(x-2,y+5,31,53)
   c.fillStyle='#798a9f';c.fillRect(x,y+7,27,48)
   c.fillStyle='#e7e7e6';c.fillRect(x+12,y+7,2,48)
   for(let j=1;j<5;j++)c.fillRect(x,y+7+j*10,27,1)
  }
 }
 const mist=c.createLinearGradient(0,0,256,0)
 for(const [t,col] of [[0,'#f8f6f1dc'],[.16,'#d1e6fa69'],[.75,'#eef6ff35'],[1,'#fff8e4de']])mist.addColorStop(t,col)
 c.fillStyle=mist;c.fillRect(0,0,256,384)
}

function windows({box,paint,face},{white,cream,glow}){
 const glass=new T.MeshBasicMaterial({map:paint(256,384,courtyard),color:new T.Color(1.22,1.4,1.58)})
 function bay(x,z,a){
  const bar=wallBox(box,x,z,a)
  // Recess the sashes so their stiles move against the opposite court.
  face(glass,x-1.08*Math.sin(a),3.535,z-1.08*Math.cos(a),2.3,2.84,a)
  for(const s of sides){
   bar(cream,s*1.117,3.535,.066,2.87,-1,1.24)
   bar(white,s*1.023,3.535,.124,2.82,-1.34,.14)
   for(let j=0;j<4;j++)bar(cream,s*(.875+j*.033),3.535,.034,2.82,-1.145,.048+(j%2)*.07)
   bar(white,s*.321,3.535,.056,2.82,-1.34,.084)
  }
  for(const u of [-.642,0,.642])bar(white,u,3.535,.024,2.82,-1.39,.033)
  for(let i=1;i<7;i++)bar(white,0,2.125+i*.403,2.06,i===5?.077:.028,-1.33,.034)
  bar(white,0,2.107,2.3,.072,-.94,1.33)
  bar(cream,0,1.65,2.3,.84,.12,.16)
  bar(glow,0,2.043,2.3,.044,.21,.03)
  bar(cream,0,4.981,2.3,.072,-.94,1.18)
 }
 bay(18.7,15.94,P/2)
 bay(20.64,23.1,P)
}
function decoration({box,face,paint},{brass}){
 const sea=paint(512,320,c=>{
  const g=c.createLinearGradient(0,0,0,320)
  g.addColorStop(0,'#96acb8');g.addColorStop(.27,'#c7c6ba')
  g.addColorStop(.29,'#697d80');g.addColorStop(1,'#34766b')
  c.fillStyle=g;c.fillRect(0,0,512,320)
  for(let i=0;i<44;i++){
   c.beginPath()
   for(let j=0;j<=128;j++){
    const y=95+i*5.25+i*.12*Math.sin(j*.33+i)+i*.09*Math.cos(j*.7-i*.3)
    c.lineTo(j*4,y)
   }
   c.strokeStyle=i%3?'#d1dcd364':'#3e5a6459';c.lineWidth=.7+i*.053;c.stroke()
  }
 })
 box(brass,25.13,3.68,22.927,3.78,2.39,.113)
 face(new T.MeshBasicMaterial({map:sea}),25.13,3.68,22.863,3.65,2.28,P)
 const grille=paint(256,208,c=>{
  c.fillStyle='#efe9dd';c.beginPath();c.arc(128,128,127,P,2*P)
  c.lineTo(255,208);c.lineTo(1,208);c.fill();c.clip()
  c.fillStyle='#554e49'
  for(let x=14;x<245;x+=8)for(let y=14;y<202;y+=8){
   if(y>128||Math.hypot(x-128,y-128)<114)c.fillRect(x,y,5,5)
  }
 })
 face(new T.MeshStandardMaterial({map:grille,alphaTest:.5}),30.864,4.97,18.7,1.03,.84,-P/2)
 box(0xe7ded0,30.897,4.395,18.7,.062,.293,.224)
 face(snapClock(paint),30.864,4.395,18.7,.216,.288,-P/2)
}

function chandeliers({obj,box,cyl,orb},{brass,glow}){
 const bronze=0x614738
 const hoop=new T.TorusGeometry(.704,.018,5,40)
 const curl=new T.TorusGeometry(.069,.009,4,12)
 for(const z of [16.48,20.62]){
  const x=25.16
  cyl(bronze,x,4.81,z,.014,1.68)
  cyl(brass,x,5.59,z,.064,.12,.12)
  cyl(brass,x,4.81,z,.137,.105,.094)
  orb(brass,x,3.97,z,.16,.122,.16)
  for(const y of [4.12,4.284])obj(hoop,bronze,x,y,z,1,1,1,0,P/2)
  for(let i=0;i<10;i++){
   const a=i*P/5,u=Math.sin(a),v=Math.cos(a)
   box(bronze,x+.352*u,4.045,z+.352*v,.018,.02,.723,a,-.21)
   box(bronze,x+.704*u,4.092,z+.704*v,.016,.42,.016)
   for(const s of sides){
    const t=a+s*.13
    obj(curl,brass,x+.704*Math.sin(t),4.202,z+.704*Math.cos(t),1,1,1,t)
   }
   if(i%2===0)box(bronze,x+.395*u,4.55,z+.395*v,.02,.831,.02,a,-.84)
   cyl(brass,x+.704*u,3.91,z+.704*v,.083,.05,.044)
   cyl(glow,x+.704*u,3.822,z+.704*v,.052,.14,.093,10)
  }
 }
}

export function buildGreenRoom(geometry,timber){
 const {face,box}=geometry
 const boards=new T.MeshStandardMaterial({map:parquetMap(geometry,12.3,9.1),roughness:.36})
 face(boards,24.85,floor,18.55,12.3,9.1,0,-P/2)
 box(timber.white,24.85,5.695,18.55,12.3,.09,9.1)
 walls(geometry,timber)
 windows(geometry,timber)
 decoration(geometry,timber)
 chandeliers(geometry,timber)
 dining(geometry,timber)
 buffet(geometry,timber)
}
