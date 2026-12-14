import * as T from 'three'
import {royalFloor,bookRooms} from './plan.js'

// The framed panels change grain direction and run up to the two sills.
// Use the suite's timber source, with the mitred border cut from a darker board.
function panel(c,wood,i,j){
 c.save()
 c.translate(80+i*160,80+j*160)
 c.rotate((i+j)%4*Math.PI/2)
 c.fillStyle='#593523'
 c.fillRect(-80,-80,160,160)
 for(let k=0;k<4;k++){
  c.rotate(Math.PI/2)
  c.save()
  c.beginPath()
  c.moveTo(-79,-79)
  c.lineTo(79,-79)
  c.lineTo(66,-66)
  c.lineTo(-66,-66)
  c.closePath()
  c.clip()
  c.rotate(Math.PI/2)
  c.drawImage(wood,0,0,160,384,-80,-80,160,160)
  c.restore()
 }
 for(let k=0;k<4;k++){
  const x=-64+32*k
  c.drawImage(wood,(i*62+k*43+j*81)%280,0,84,384,x,-64,32,128)
  c.fillStyle=`rgba(237,181,114,${.33+.055*Math.sin(i+3*k+4*j)})`
  c.fillRect(x,-64,32,128)
  c.fillStyle='#512d1842'
  c.fillRect(x,-64,1,128)
 }
 c.strokeStyle='#dca569'
 c.strokeRect(-66,-66,132,132)
 c.restore()
}

export function libraryFloor(g){
 const {inner,court,partition,end,entrance,exit,windows,returnWindow}=bookRooms
 const w=court-inner-.44,h=end-partition-.44
 const x=(inner+court)/2,z=(partition+end)/2
 const wood=g.tex('wood_tablediff').image
 const map=g.paint(1120,1008,c=>{
  c.scale(.7,.7)
  for(let i=0;i<10;i++)for(let j=0;j<9;j++)panel(c,wood,i,j)
  function spill(u,v,angle){
   c.save()
   c.translate(u,v)
   c.rotate(angle)
   c.scale(2.4,1)
   const light=c.createRadialGradient(0,0,0,0,0,208)
   light.addColorStop(0,'#e1f4ff76')
   light.addColorStop(.52,'#d3ebff30')
   light.addColorStop(1,'#daefff00')
   c.fillStyle=light
   c.fillRect(-208,-208,416,416)
   c.restore()
  }
  for(const bay of windows)spill(1564,720+(bay-z)*1440/h,0)
  spill(800+(returnWindow-x)*1600/w,1300,Math.PI/2)
 })
 map.anisotropy=8
 const oak=new T.MeshStandardMaterial({map,roughness:.36})
 g.face(oak,x,royalFloor+.009,z,w,h,0,-Math.PI/2)
 for(const [a,b] of [[entrance,partition+.11],[exit,end-.11]]){
  g.box(0x75452a,a,royalFloor+.0045,b,2.1,.009,.22)
  g.box(0xd0a469,a,royalFloor+.009,b,2.1,.003,.019)
 }
}

// Soft, distant court masonry seen through the sash. Keep contrast low behind
// the physical glazing bars and leave daylight above the far cornice.
function courtLight(g){
 const map=g.paint(384,640,c=>{
  const sky=c.createLinearGradient(0,0,0,640)
  sky.addColorStop(0,'#c7e4f6')
  sky.addColorStop(.55,'#fffef4')
  sky.addColorStop(1,'#e1edf0')
  c.fillStyle=sky
  c.fillRect(0,0,384,640)
  c.fillStyle='#d8dfe0'
  c.fillRect(0,315,384,325)
  for(const y of [318,481]){
   c.fillStyle='#f8f6e8'
   c.fillRect(0,y,384,11)
   for(let x=-42;x<384;x+=135){
    c.fillStyle='#f6f7f2'
    c.fillRect(x,y+24,86,125)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
     c.fillStyle=(i+j)%3?'#afc6d6':'#bcd3de'
     c.fillRect(x+6+25*i,y+30+29*j,22,25)
    }
   }
  }
  const glare=c.createLinearGradient(0,0,384,78)
  glare.addColorStop(0,'#ffffffaa')
  glare.addColorStop(.62,'#ffffff18')
  glare.addColorStop(1,'#effdff80')
  c.fillStyle=glare
  c.fillRect(0,0,384,640)
 })
 return new T.MeshBasicMaterial({map})
}

// Gathered silk: each row hangs in shallow arcs, curling back towards the
// glass before the next fold. The scalloped hem is the edge of the mesh.
function silkBlind(g){
 const xyz=[],rgb=[],uv=[],indices=[]
 for(let j=0;j<=16;j++)for(let i=0;i<=48;i++){
  const t=i/48,swag=Math.sin(6*Math.PI*t)**2
  const fold=j%4/4
  xyz.push(t-.5,-j*.026-swag*.067*j/16,.045*Math.sin(fold*Math.PI)+swag*.018)
  const light=[.49,.78,1,.62][j%4]*(.7+.3*swag)
  rgb.push(.04*light,.15*light,.31*light)
  uv.push(t,j/16)
  const k=j*49+i
  if(i&&j)indices.push(k-50,k-1,k,k-50,k,k-49)
 }
 return g.texturedTriangles(xyz,uv,indices,rgb)
}

export function libraryWindows(g){
 const glass=courtLight(g),blind=silkBlind(g)
 const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
 return (f,u,w)=>{
  f.face(glass,u,3.14,.141,w,3.8)
  for(const s of [-1,1]){
   f.box(0xfff8e9,u+s*(w/2-.053),3.14,.195,.112,3.8,.107)
   f.box(0xc89b51,u+s*(w/2-.016),3.14,.255,.022,3.8,.02)
  }
  for(const i of [-1,0,1])f.box(0xfff8e9,u+i*w/4,3.14,.176,i?.036:.085,3.8,.065)
  for(let i=1;i<=8;i++)f.box(0xfff8e9,u,1.24+i*.432,.179,w,.039,.043)
  f.box(0xefe6d4,u,3.38,.34,w,.12,.44)
  // Recess both edges of the sash head 2 mm inside the gilt capitals.
  f.box(0xefe6d4,u,5.04,.34,w,.116,.44)
  f.object(blind,cloth,u,5.015,.29,w-.17,1,1)
 }
}
