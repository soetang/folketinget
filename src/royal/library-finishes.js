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

// Individual leather swatches occupy the upper left quarter of the atlas.
function tooling(c,i){
 const y=20+i%5*3
 c.fillStyle=['#331f18','#712d1f','#243433','#472321'][i%4]
 c.fillRect(4,y,24,20)
 c.fillStyle=i%3?'#d6ac62':'#bc9156'
 for(const t of [y+1,y+18])c.fillRect(5,t,22,1)
 for(let j=0;j<2+i%2;j++){
  const w=10+(i*3+j*5)%9
  c.fillRect(16-w/2,y+5+j*4,w,1.5)
 }
 for(const t of [8,y-3,y+22,115]){
  c.fillStyle='#27110688'
  c.fillRect(2,t+1,28,3)
  c.fillStyle=i%4?'#c79350':'#875532'
  c.fillRect(4,t,24,1.6)
 }
 if(i%3===0)return
 c.strokeStyle='#c39855'
 c.strokeRect(7,68,18,26)
 for(const s of [-1,1]){
  c.beginPath()
  c.ellipse(16,81,3,9,s*.65,0,Math.PI*2)
  c.stroke()
 }
}

export function bindings(c){
 const tones=['#804535','#633327','#845333','#374948','#bd8a55','#472624',
  '#582f2e','#795638','#394455','#64312a','#845737','#ae7950','#6c402a']
 for(let i=0;i<64;i++){
  c.save()
  c.translate(i%16*32,Math.floor(i/16)*128)
  c.fillStyle=tones[i%tones.length]
  c.fillRect(0,0,32,128)
  if(i%7)tooling(c,i)
  const burnish=c.createLinearGradient(0,0,32,0)
  for(const [t,col] of [[0,'#110802ab'],[.24,'#341d1200'],[.38,'#ffe1af41'],[.59,'#ffdea000'],[1,'#180b0499']])burnish.addColorStop(t,col)
  c.fillStyle=burnish
  c.fillRect(0,0,32,128)
  c.restore()
 }
}

// Rolled spine, two boards and a closed head; the tail sits on the shelf.
function boundVolume(mesh,left,w,h,d,stamp){
 const {xyz,uv,index,rgb}=mesh
 const start=xyz.length/3
 const u=stamp%16*32,v=Math.floor(stamp/16)*128
 const profile=[[0,-.196,.29],[0,-.009,.61],[.24,0,1],[.76,0,1],[1,-.009,.65],[1,-.196,.29]]
 for(const [x,z,light] of profile){
  for(const top of [0,1]){
   xyz.push(left+w*x,h*top,d+z)
   uv.push((u+2+28*x)/512,1-(v+(top?3:125))/512)
   const k=light*(top?1.12-h*.32:.86)
   rgb.push(k,k,k)
  }
  const b=xyz.length/3-2
  if(b>start)index.push(b-2,b,b+1,b-2,b+1,b-1)
 }
 for(let j=3;j<11;j+=2)index.push(start+1,start+j,start+j+2)
}

function shelfRow(g,count,rand){
 const mesh={xyz:[],uv:[],index:[],rgb:[]}
 let x=0
 while(x<count){
  const stamp=Math.floor(rand()*64),set=1+Math.floor(rand()*5)
  const height=.57+rand()*.36,width=.68+rand()*.64
  for(let i=0;i<set&&x<count;i++){
   const w=count-x<width+.52?count-x:width
   boundVolume(mesh,x/count-.5,(w-.028)/count,height+rand()*.025,-rand()*.043,stamp)
   x+=w
  }
 }
 return g.texturedTriangles(mesh.xyz,mesh.uv,mesh.index,mesh.rgb)
}

function cabinetGlass(g){
 const map=g.paint(256,256,c=>{
  const light=c.createLinearGradient(0,0,256,13)
  for(const [p,col] of [[0,'#ffd9a232'],[.13,'#fff6de08'],[.58,'#fff6de02'],[.62,'#d4eaff23'],
   [.71,'#e1f3ff18'],[.72,'#ebffff06'],[.74,'#e3efff1f'],[.84,'#e3efff04'],[1,'#ffc47824']])light.addColorStop(p,col)
  c.fillStyle=light
  c.fillRect(0,0,256,256)
  const glow=c.createLinearGradient(0,222,0,256)
  glow.addColorStop(0,'#ffce8400')
  glow.addColorStop(1,'#ffce842c')
  c.fillStyle=glow
  c.fillRect(0,222,256,34)
 })
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}

export function libraryBindings(g,leather){
 let seed=217
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const rows=Array.from({length:10},(_,i)=>shelfRow(g,i<5?14:20,rand))
 const glass=cabinetGlass(g)
 leather.vertexColors=true
 leather.side=T.FrontSide
 let next=0
 return (f,u,w,y,h,recess)=>{
  f.box(0x291913,u,y,.144,w,h,.02)
  for(let i=0;i<4;i++){
   const base=y-h/2+i*h/4
   if(i){
    f.box(f.timber,u,base,.33,w,.037,.365)
    f.box(0x996c42,u,base+.009,.515,w,.009,.009)
   }
   const row=rows[next++%5+(w>.9?5:0)]
   f.object(row,leather,u,base+(i ? .0185 : 0),.46-recess,w,h/4-.038,1)
  }
  f.face(glass,u,y,.536,w,h)
 }
}
