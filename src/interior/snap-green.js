import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Google Arts & Culture, October 2013: aRYlX1aejcA1bA_Dgf-H3Q looking in,
// JVR8CZg3ZOALgiD42YKpUA looking back at the passage to the café.
const floor=1.23,P=Math.PI,sides=[-1,1]
const tables=[22.65,25.32,27.99].flatMap(x=>[15.79,21.31].map(z=>[x,z,2.52]))
tables.push([19.88,20.36,3.54])

// [centre x,z, half x,z], including chair backs and walking clearance.
const pads=tables.map(([x,z,length])=>[x,z,1.22,length/2+.27])
pads.push([20,15.92,1.15,1.15],[25.68,18.7,3.53,.66],[30.4,21.34,.72,1.54])

export function greenOpen(x,z){
 if(x<21.34||x>31||z<14.75||z>22.32)return false
 if(x>30.55&&(z<17.88||z>19.52))return false
 return !pads.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d)
}

// A repeat is one slatted chair and its place setting. Local +Z points out.
function setting(){
 const pieces=[]
 function part(g,tone,x,y,z){
  const c=new T.Color(tone),n=g.attributes.position.count
  const rgb=new T.BufferAttribute(new Float32Array(n*3),3)
  for(let i=0;i<n;i++)rgb.setXYZ(i,c.r,c.g,c.b)
  g.setAttribute('color',rgb)
  pieces.push(g.translate(x,y,z))
 }
 const oak=0xb6602e,ivory=0xfff9eb
 for(const s of sides){
  part(new T.BoxGeometry(.032,.025,.444),oak,s*.208,.013,.61)
  part(new T.BoxGeometry(.032,.435,.027),oak,s*.208,.23,.402)
  part(new T.BoxGeometry(.032,.84,.026).rotateX(.045),oak,s*.208,.43,.815)
  part(new T.BoxGeometry(.012,.009,.194),0xb9b8af,s*.142,.754,.267)
 }
 part(new T.BoxGeometry(.414,.052,.428),0x382625,0,.435,.612)
 for(let i=0;i<9;i++){
  const g=new T.BoxGeometry(.4,.033,.016,4),p=g.attributes.position
  for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)+.036*(1-(p.getX(j)/.2)**2))
  g.computeVertexNormals()
  part(g,0xca7438,0,.496+i*.041,.815+i*.002)
 }
 part(new T.CylinderGeometry(.104,.076,.015,16),ivory,0,.757,.266)
 part(new T.CylinderGeometry(.019,.019,.202,7).rotateX(P/2),ivory,.192,.768,.255)
 part(new T.CylinderGeometry(.033,.027,.095,8),0xb9ced1,-.114,.798,.088)
 return mergeGeometries(pieces)
}

function dining({box,obj,shadow,cyl},timber){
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
    obj(chair,satin,x,floor,z+length*((j+.5)/n-.5),1,1,1,s*P/2)
   }
  }
 }
 shadow(20,15.92,2.3,2.3,floor+.003)
 cyl(wood,20,floor+.728,15.92,.59,.042,.59,32)
 cyl(steel,20,floor+.36,15.92,.063,.71)
 cyl(steel,20,floor+.016,15.92,.32,.032)
 for(let j=0;j<4;j++){
  const a=j*P/2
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
  for(const s of sides)box(linen,x,floor+.59,z+s*.407,1.878,.35,.017)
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
 const {glow,white,cream,brass}=timber,green=0x529c85
 function wall(x,z,yaw,length,openings){
  const run=wallBox(box,x,z,yaw)
  function field(a,b){
   const mid=(a+b)/2,w=b-a
   run(green,mid,3.44,w,4.42,.12)
   run(cream,mid,1.64,w,.82,.16)
   run(white,mid,1.3,w,.14,.196)
   run(white,mid,1.43,w,.026,.18)
   run(glow,mid,2.095,w,.09,.181)
   run(brass,mid,2.155,w,.03,.203)
  }
  let edge=-length/2
  for(const [u,w,head] of openings){
   field(edge,u-w/2)
   run(green,u,(head+5.65)/2,w,5.65-head,.12)
   doors(run,u,w,head,timber)
   edge=u+w/2
  }
  field(edge,length/2)
  run(cream,0,5.47,length,.11,.21)
  run(white,0,5.56,length,.08,.3)
  run(cream,0,5.625,length,.05,.43)
 }
 wall(31,18.55,-P/2,9.1,[[.15,2.2,4.12]])
 wall(18.7,18.55,P/2,9.1,[])
 wall(24.85,14,0,12.3,[[4.47,1.42,3.96]])
 wall(24.85,23.1,P,12.3,[[-4.47,1.42,3.96]])
}

function windows({box},{white,cream}){
 const sky=new T.MeshBasicMaterial({color:0xc9dcec})
 function bay(x,z,a){
  const bar=wallBox(box,x,z,a)
  bar(sky,0,3.56,1.68,2.69,.26,.018)
  for(const s of sides){
   bar(cream,s*.952,3.56,.224,2.92,.54,.32)
   bar(white,s*.828,3.56,.067,2.72,.386,.117)
   bar(white,s*.413,3.56,.025,2.69,.316,.031)
  }
  bar(white,0,3.56,.076,2.69,.36,.062)
  for(let i=-3;i<=3;i++)bar(white,0,3.56+i*.444,1.68,i===1?.069:.032,.324,.042)
  bar(white,0,2.208,2.18,.075,.58,.41)
  bar(cream,0,4.97,2.13,.14,.54,.32)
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
 const clock=paint(128,128,c=>{
  c.fillStyle='#f7f3e7';c.fillRect(0,0,128,128)
  c.strokeStyle='#49392d';c.lineWidth=5;c.beginPath();c.arc(64,64,58,0,P*2)
  c.moveTo(32,45);c.lineTo(64,64);c.lineTo(83,28);c.stroke()
 })
 face(new T.MeshBasicMaterial({map:clock}),30.855,4.395,18.7,.26,.26,-P/2)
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
 const {face,surface,box}=geometry
 const boards=surface('herringbone_parquet',4.2,3.1,0xecc39b)
 boards.roughness=.5
 face(boards,24.85,floor,18.55,12.3,9.1,0,-P/2)
 box(timber.white,24.85,5.695,18.55,12.3,.09,9.1)
 walls(geometry,timber)
 windows(geometry,timber)
 decoration(geometry,timber)
 chandeliers(geometry,timber)
 dining(geometry,timber)
 buffet(geometry,timber)
}
