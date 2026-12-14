import {pierZ,pierOffset,pierWidth,pierDepth,glassZ} from './alexander.js'
import {buildPorcelainCases} from './flora.js'
import {buildQueensStair} from './queens-stair.js'
import {oval as ellipse,line,wallFrame} from './decoration.js'
import * as T from 'three'
import {libraryFloor,libraryWindows} from './library-finishes.js'
import {royalFloor as floor,bookRooms} from './plan.js'

const pi=Math.PI,east=pi/2,west=-east,sides=[-1,1]
const ivory=0xefe6d4,gilt=0xc89b51,bronze=0x866237,ink=0x292321
const wine=0x80212a,coral=0xaf4120,peacock=0x165461,pearl=0xfff4dd

// The fine decoration shares one texture sheet in 256px cells.
function oval(c,x,y,w,h,fill,angle){
 ellipse(c,fill,x,y,w,h,angle)
}

function volume(c,x,y,w,h,color){
 const g=c.createLinearGradient(x,0,x+w,0)
 g.addColorStop(0,'#170f09')
 g.addColorStop(.28,color)
 g.addColorStop(.42,'#ba9867')
 g.addColorStop(.55,color)
 g.addColorStop(1,'#271713')
 c.fillStyle=g
 c.fillRect(x,y,w-1,h)
 c.fillStyle='#351911ad'
 c.fillRect(x+1,y+h*.17,w-3,h*.24)
 c.fillStyle='#ddbb70'
 for(const t of [.06,.15,.23,.27,.39,.87,.93])c.fillRect(x+1,y+h*t,w-3,1)
 oval(c,x+w/2,y+h*.65,1.3,2,'#ac8045')
}

function bindings(c,rand){
 c.fillStyle='#211715'
 c.fillRect(0,0,512,512)
 const tones=['#714033','#583323','#75422c','#2e4541','#b58355','#4d2c24','#392421','#724e30']
 for(let y=0;y<512;y+=128){
  let x=2
  while(x<506){
   const count=1+Math.floor(rand()*7),color=tones[Math.floor(rand()*8)]
   const w=10+rand()*12,h=76+rand()*40
   for(let j=0;j<count&&x<506;j++){
    volume(c,x,y+121-h,w,h,color)
    x+=w
   }
  }
  c.fillStyle='#70442c'
  c.fillRect(0,y+121,512,7)
  c.fillStyle='#cda268'
  c.fillRect(0,y+121,512,2)
 }
 const glass=c.createLinearGradient(0,0,512,190)
 for(const [t,col] of [[0,'#fff0'],[.32,'#fff1'],[.33,'#cde3'],[.44,'#fff1'],[.46,'#fff0'],[1,'#cde2']])glass.addColorStop(t,col)
 c.fillStyle=glass
 c.fillRect(0,0,512,512)
}

function scrolls(c){
 for(const s of sides)for(const t of sides){
  c.save()
  c.translate(128,128)
  c.scale(s,t)
  c.strokeStyle='#c9a05f'
  c.lineWidth=6
  c.beginPath()
  c.moveTo(0,30)
  c.bezierCurveTo(23,28,21,0,58,0)
  c.bezierCurveTo(119,0,120,71,80,74)
  c.bezierCurveTo(40,78,50,21,71,42)
  c.moveTo(126,0)
  c.lineTo(126,91)
  c.bezierCurveTo(76,80,57,128,16,101)
  c.bezierCurveTo(-12,82,18,42,38,78)
  c.stroke()
  oval(c,106,108,14,7,'#e6c688',-.6)
  c.restore()
 }
 oval(c,128,128,15,15,'#eac576')
}

function inlay(c){
 c.fillStyle='#231c19'
 c.fillRect(0,0,256,256)
 for(const d of [4,10,19,24]){
  c.strokeStyle=d%2?'#b4915c':'#f1ddba'
  c.lineWidth=4
  c.strokeRect(d,d,256-2*d,256-2*d)
 }
 c.translate(128,128)
 for(let i=0;i<8;i++){
  c.rotate(pi/4)
  oval(c,0,53,20,38,'#a06948')
  oval(c,0,49,16,32,'#3b2920')
  oval(c,0,42,10,26,'#ead2a4')
 }
 c.rotate(pi/4)
 c.fillStyle='#f8efd9'
 c.fillRect(-32,-32,64,64)
}

function plateRim(c){
 oval(c,128,128,124,124,'#ac8144')
 const sheen=c.createLinearGradient(30,26,226,230)
 for(const [t,col] of [[0,'#fff9da'],[.36,'#ceb47b'],[.72,'#f9dfad'],[1,'#fff9db']])sheen.addColorStop(t,col)
 oval(c,128,128,119,119,sheen)
 oval(c,128,128,94,94,'#c8ad73')
 const well=c.createRadialGradient(122,140,51,128,128,92)
 well.addColorStop(0,'#fff8df');well.addColorStop(.8,'#f8edcc');well.addColorStop(1,'#c7ae78')
 oval(c,128,128,91,91,well)
 for(let i=0;i<48;i++){
  const a=i*pi/24
  oval(c,128+110*Math.cos(a),128+110*Math.sin(a),7,3,'#975a25',a+.55)
  oval(c,128+101*Math.cos(a),128+101*Math.sin(a),2,2,'#9b6828')
 }
}

function botanical(c,petal){
 plateRim(c)
 if(petal==='#565498'){
  line(c,'#425025',5,111,203,136,135,138,55)
  for(let i=0;i<8;i++){
   const x=136-Math.max(0,i-4)*5,y=68+i*16
   for(const s of sides){
    oval(c,x+s*14,y-6,13+i*1.6,5,i<3?petal:'#728040',s*.58)
    oval(c,x+s*14,y-7,10+i,2,i<3?'#aea2be':'#b1ac68',s*.58)
    line(c,'#44412e',1.8,x,y-13,x+s*29,y+2)
   }
  }
  return
 }
 line(c,'#696130',3,113,202,132,142,115,91,87,74)
 line(c,'#676231',2,127,129,160,103,166,68)
 for(const [x,y,a] of [[106,148,.7],[157,141,-.8],[140,171,-.6],[138,95,-1],[83,104,.2]]){
  oval(c,x,y,29,9,'#516936',a)
  oval(c,x,y-3,27,6,'#9b9f4b',a)
  line(c,'#30401d',2,x-25*Math.cos(a),y-25*Math.sin(a),x+25*Math.cos(a),y+25*Math.sin(a))
 }
 blossoms(c,petal)
}

function blossoms(c,petal){
 for(const [x,y] of [[84,74],[165,72],[123,113]]){
  for(let j=0;j<7;j++){
   const a=j*2*pi/7
   oval(c,x+12*Math.sin(a),y+12*Math.cos(a),12,7,petal,-a+pi/2)
  }
  oval(c,x,y,7,7,'#b89336')
  for(let k=0;k<9;k++){
   const a=k*2*pi/9
   oval(c,x+5*Math.sin(a),y+5*Math.cos(a),1.6,1.6,'#65321e')
  }
 }
}

// Alternate a spray of umbels with a single nodding bell on the smaller services.
function wildflowers(c,bell){
 plateRim(c)
 line(c,'#485a28',3,113,207,122,162,140,109,137,69)
 for(const s of sides){
  for(const y of [134,169]){
   const x=127+s*24
   oval(c,x,y-9,31,7,'#617235',-s*.54)
   line(c,'#babe76',1.5,x-s*24,y+4,x+s*24,y-22)
  }
  if(bell){
   line(c,'#53552b',2,137,75,137+s*26,65,137+s*37,83)
   for(let j=-1;j<=1;j++)oval(c,137+s*37+j*7,92,7,17,['#67529c','#b3a5d6','#8371b5'][j+1],-.29*j)
  }else for(let i=0;i<6;i++){
   const x=137+s*(i+.3)*8,y=61+i*i*1.5
   line(c,'#697032',1.6,140,109,x,y)
   oval(c,x,y,7,6,'#cc7927')
   oval(c,x-1,y-2,5,4,'#ffcb51')
  }
 }
}

function procession(c){
 c.fillStyle='#b9aa97'
 c.fillRect(0,0,512,256)
 c.shadowColor='#59483a'
 c.shadowBlur=5
 c.shadowOffsetX=4
 c.shadowOffsetY=6
 const light='#e1d6c3',mid='#d3c5b1'
 for(let i=0;i<6;i++){
  const x=i*84+34,y=44+12*Math.sin(i*3)
  line(c,mid,15,x,139,x-13,178,x-32,228)
  line(c,light,17,x+5,141,x+27,172,x+38,228)
  oval(c,x,y,16,21,light)
  oval(c,x-4,y-8,20,13,mid)
  oval(c,x,108,27,55,light,-.2)
  line(c,mid,12,x-9,79,x-34,110,x-55,78)
  line(c,light,12,x+11,77,x+42,109,x+48,152)
 }
 oval(c,347,145,98,36,mid)
 oval(c,429,102,22,55,light,.4)
 oval(c,462,77,32,14,mid,.5)
 for(const x of [278,302,395,415])line(c,light,12,x,153,x+23,192,x+10,230)
 for(const r of [46,11]){
  c.strokeStyle=light
  c.lineWidth=7
  c.beginPath()
  c.arc(143,181,r,0,2*pi)
  c.stroke()
 }
}

function palace(c){
 c.fillStyle='#c39a58'
 c.fillRect(0,0,256,256)
 c.shadowColor='#59401b'
 c.shadowOffsetY=5
 c.shadowOffsetX=2
 for(let i=0;i<5;i++){
  const x=8+i*48,y=[111,132,89,132,111][i]
  c.fillStyle='#f2d293'
  c.fillRect(x,y,48,210-y)
  line(c,'#957044',8,x,y,x+24,y-37,x+48,y)
  c.fillStyle='#a77a3d'
  for(let k=0;k<3;k++)for(let j=y+10;j<200;j+=26)c.fillRect(x+6+k*15,j,6,13)
 }
 line(c,'#ffdea2',8,128,57,128,9)
 line(c,'#ffdea2',9,2,214,254,214)
}

function marble(c,rand){
 c.fillStyle='#c3ae99'
 c.fillRect(0,0,256,256)
 for(let i=0;i<160;i++){
  let x=rand()*385-128
  const col=i%3?'#ffebcf28':'#58332520'
  for(let y=0;y<256;y+=8){
   const v=x+rand()*22-8
   line(c,col,rand()*4,x,y,v,y+8)
   x=v
  }
 }
}

function storks(c,rand){
 c.fillStyle='#98b0bb'
 c.fillRect(0,0,512,256)
 for(let i=0;i<80;i++)oval(c,rand()*512,rand()*256,rand()*62,rand()*24,'#fff4e523')
 c.translate(256,128)
 for(let i=0;i<8;i++){
  c.rotate(pi/4)
  line(c,'#a2452f',2,-44,74,55,74)
  oval(c,0,74,32,5,'#fff5e0')
  oval(c,30,74,7,5,'#fff5e0')
  for(const s of sides){
   oval(c,-4,74+s*23,10,27,'#fef5e0',s*.4)
   for(let f=0;f<5;f++)oval(c,-20+f*4,74+s*44,2.4,10,'#343639',-s*.4)
  }
 }
}

function reflection(c){
 const g=c.createLinearGradient(0,0,250,90)
 for(const [a,b] of [[0,'#776552'],[.31,'#b9b6aa'],[.35,'#ebdfce'],[.6,'#9e998c'],[1,'#50463d']])g.addColorStop(a,b)
 c.fillStyle=g
 c.fillRect(0,0,256,256)
 for(const x of [32,64,192,224])line(c,'#ffebc667',5,x,0,x,256)
 for(const y of [81,182,239])line(c,'#4333235a',4,0,y,256,y)
}

function drawSheet(c){
 let seed=217
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function tile(i,draw,w=1,h=1){
  c.save()
  c.translate(i%4*256,Math.floor(i/4)*256)
  c.beginPath()
  c.rect(0,0,w*256,h*256)
  c.clip()
  draw(c,rand)
  c.restore()
 }
 tile(0,bindings,2,2)
 tile(2,scrolls)
 tile(3,inlay)
 tile(6,c=>botanical(c,'#a74e5f'))
 tile(7,c=>botanical(c,'#565498'))
 tile(8,procession,2)
 tile(10,palace)
 tile(11,marble)
 tile(12,storks,2)
 tile(14,reflection)
 tile(15,c=>{
  c.fillStyle='#e2d3b5'
  c.fillRect(0,0,256,256)
  scrolls(c)
 })
}

function sheetMaterials(g){
 const map=g.paint(1024,1024,drawSheet)
 map.anisotropy=4
 const cells={}
 return i=>{
  if(cells[i])return cells[i]
  const tex=i>15?g.paint(256,256,c=>wildflowers(c,i===17)):map.clone()
  const w=[0,8,12].includes(i)?2:1,h=i===0?2:1
  if(i<16)tex.repeat.set(w/4-.004,h/4-.004)
  if(i<16)tex.offset.set(i%4/4+.002,1-(Math.floor(i/4)+h)/4+.002)
  const m=new T.MeshStandardMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,roughness:.65})
  if([6,7,16,17].includes(i)){
   m.emissive.setHex(0xd0ac68)
   m.roughness=.24
   m.emissiveMap=tex
  }
  cells[i]=m
  return m
 }
}

// Wall-local +Z faces the room. Keep collision footprints in the same frame.
function frame(ctx,x,z,r=0){
 const {g,block}=ctx
 const {at,footprint}=wallFrame(x,z,r)
 function box(m,u,y,d,w,h,t,tilt=0){
  g.box(m,...at(u,y,d),w,h,t,r,0,tilt)
 }
 function face(m,u,y,d,w,h){
  g.face(m,...at(u,y,d),w,h,r)
 }
 function column(m,u,y,d,radius,h,top=radius){
  g.cyl(m,...at(u,y,d),radius,h,top,8)
 }
 function solid(u,d,w,t){
  const [a,b,width,depth]=footprint(u,d,w,t)
  block(a,b,width,depth)
  g.shadow(a,b,width+.65,depth+.65,floor+.026)
 }
 function turn(u,s){
  const [a,,b]=at(u,0,0)
  return frame(ctx,a,b,r+s*east)
 }
 function oval(m,u,y,d,w,h,t){
  g.orb(m,...at(u,y,d),w,h,t,r)
 }
 function object(mesh,m,u,y,d,w,h,t){
  g.obj(mesh,m,...at(u,y,d),w,h,t,r)
 }
 return {...ctx,box,face,column,solid,turn,oval,object}
}

function border(f,u,y,d,w,h,m=gilt,s=.055){
 for(const k of sides){
  f.box(m,u+k*(w-s)/2,y,d,s,h,.054)
  f.box(m,u,y+k*(h-s)/2,d,w-s*2,s,.054)
 }
}

function windowApron(f,u,w){
 f.box(ivory,u,1.12,.224,w,.24,.208)
 f.face(f.art(15),u,1.125,.332,w-.19,.18)
 f.box(ivory,u,1.242,.266,w+.03,.056,.292)
 f.box(gilt,u,1.24,.413,w+.03,.024,.016)
}

function windowBay(f,u,w,h,fabric){
 const {box,face,glass,solid}=f,y=1.1+h/2
 face(glass,u,y,.15,w,h)
 border(f,u,y,.225,w+.14,h+.14,ivory,.13)
 for(let i=-1;i<=1;i++)box(ivory,u+i*w/4,y,.19,i===0?.077:.032,h,.07)
 for(let i=1;i<7;i++)box(ivory,u,1.1+h*i/7,.2,w,i===5?.08:.032,.055)
 solid(u,.27,w+.34,.5)
 if(fabric===peacock){
  windowApron(f,u,w+.15)
  for(let j=0;j<6;j++)box(fabric,u,1.1+h-.065-j*.101,.29+j*.009,w,.12,.08)
  return
 }
 box(ivory,u,1.09,.31,w+.31,.12,.43)
 curtains(box,u,w,h)
}

function curtains(box,u,w,h){
 box(gilt,u,h+1.15,.42,w+.76,.08,.08)
 for(const s of sides)for(let k=0;k<5;k++){
  const offset=u+s*(w/2+.065+k*.076)
  box(k%2?wine:0xa63338,offset-s*.21,h*.68+.77,.385+k*.022,.136,h*.67+.57,.16,s*.13)
  box(wine,offset,.72,.407+k*.022,.137,1.34,.15,-s*.035)
  box(gilt,offset,1.31,.53,.105,.1,.12)
 }
}

function seat(f,u,color,w=.59,back=true){
 const {box,solid}=f
 for(const s of sides)for(const d of [.42,.91])box(gilt,u+s*(w/2-.078),.22,d,.048,.432,.048,-s*.11)
 box(gilt,u,.407,.66,w,.08,.59)
 box(color,u,.498,.66,w+.02,.14,.6)
 if(back){
  box(gilt,u,.798,.396,w-.025,.66,.095)
  box(color,u,.811,.435,w-.09,.57,.11)
  box(gilt,u,1.141,.387,w*.58,.07,.09)
 }
 solid(u,.675,w,.66)
}

function chandelier(ctx,x,z,h,scale,passage=false){
 const f=frame(ctx,x,z),y=h-1.68*scale
 f.column(bronze,0,h-.87*scale,0,.026,1.74*scale)
 for(const [dy,r,n] of [[.58,.29,8],[0,.54,12],[-.44,.37,8]]){
  const rad=r*scale,t=y+dy*scale
  f.column(gilt,0,t,0,rad,.07,rad*.97)
  if(!passage)f.column(ctx.glow,0,t-.13*scale,0,rad*.67,.23*scale,rad*.93)
  for(let j=0;j<n;j++){
   const a=2*pi*j/n,u=rad*Math.cos(a),d=rad*Math.sin(a)
   if(passage){
    f.oval(gilt,u,t-.05,d,.027,.059,.027)
    f.oval(pearl,u,t-.158,d,.021,.074,.021)
    f.oval(ctx.glow,u,t-.239,d,.033,.046,.033)
   }else f.box(pearl,u,t-.15*scale,d,.045,.29*scale,.045,.06)
   f.box(ctx.glow,u,t+.102*scale,d,.056,.18*scale,.056)
  }
 }
 f.column(ctx.glow,0,y-.82*scale,0,.04,.32*scale,.19*scale)
}

function bookBay(f,u,w,y,h,first,recess=0){
 const {art,box,face}=f
 face(art(0),u,y,.46-recess,w,h)
 for(const s of sides){
  // Each stile runs back to the wall. Adjacent bays share the same stile.
  if(first||s===1){
   box(ivory,u+s*w/2,y,.35,.104,h,.46)
   box(gilt,u+s*w/2,y,.587,.023,h,.018)
  }
  box(gilt,u+s*(w/2-.114),y+h/2-.079,.499,.22,.07,.065,s*pi/4)
 }
 // Return the shelf all the way to the bindings in the deeper passage cases.
 for(let i=-1;i<=1;i++)box(f.timber,u,y+i*h/4,.484-recess/2,w-.1,.037,.055+recess)
}

// The sides of the cases form the panelled reveals at windows and doors.
// Run the dado around the corner, then frame the tall field above the sill.
function bookReturn(f,x,s){
 const side=f.turn(x+s*.052,s),centre=-s*.375
 border(side,-s*.408,.51,-.014,.336,.72,bronze,.016)
 border(side,centre,2.21,-.014,.218,1.76,gilt,.016)
 side.box(gilt,centre,2.21,.006,.094,.094,.02,pi/4)
 side.box(bronze,centre,2.21,.018,.052,.052,.016,pi/4)
 for(const k of sides)side.box(gilt,centre,2.21+k*.1,.006,.02,.08,.019)
}

function pilaster(f,x){
 const {box}=f
 box(ivory,x,.515,.622,.208,1.03,.22)
 box(gilt,x,1.04,.622,.236,.065,.258)
 box(ivory,x,2.17,.617,.195,2.25,.236)
 for(let k=-1;k<=1;k++)box(bronze,x+k*.054,2.1,.742,.025,1.96,.024)
 box(gilt,x,3.12,.62,.32,.13,.34)
 box(gilt,x,5.04,.5,.29,.12,.32)
 f.column(bronze,x,5.19,.57,.07,.224,.117)
 for(const k of sides){
  box(gilt,x+k*.053,5.287,.674,.082,.08,.04,k*.28)
  box(ink,x+k*.051,5.29,.699,.026,.026,.015)
 }
}

// The passage cases end below the ceiling, with projecting gilded
// brackets above each stile rather than the library's gallery columns.
function caseCrown(f,u,w,n){
 f.box(bronze,u,3.319,.68,w+.132,.034,.084)
 f.box(gilt,u,3.453,.704,w+.14,.042,.054)
 for(let j=0;j<=n;j++){
  const x=u-w/2+j*w/n
  f.box(ivory,x,2.24,.606,.112,1.98,.056)
  f.box(gilt,x,2.23,.638,.022,1.94,.014)
  for(const y of [2.905,2.762,1.00]){
   for(const s of sides)f.box(gilt,x+s*.034,y,.673,.044,.116,.036,-s*.54)
   f.oval(bronze,x,y-.078,.668,.026,.049,.026)
  }
  f.box(gilt,x,3.185,.635,.145,.082,.153)
  f.oval(bronze,x,3.088,.65,.06,.073,.064)
  for(const s of sides)f.oval(gilt,x+s*.036,3.027,.69,.023,.102,.027)
 }
}

function bookRun(f,u,w,n,gallery){
 const {box,face,art,solid}=f
 solid(u,.38,w+.12,gallery?.76:.6)
 box(ivory,u,.62,.375,w+.104,1.24,.51)
 box(bronze,u,.044,.39,w+.12,.088,.54)
 box(gilt,u,1.011,.405,w+.14,.042,.57)
 box(gilt,u,1.24,.405,w+.14,.04,.57)
 box(ivory,u,3.29,.37,w+.12,.12,.5)
 box(ivory,u,3.4,.418,w+.14,.16,.596)
 if(gallery)box(gilt,u,5.04,.37,w+.12,.09,.5)
 else caseCrown(f,u,w,n)
 for(let j=0;j<n;j++){
  const x=u-w/2+(j+.5)*w/n
  border(f,x,.51,.641,w/n-.16,.72,bronze,.019)
  face(art(15),x,1.125,.634,w/n-.14,.18)
  bookBay(f,x,w/n,2.245,1.97,j===0,gallery?0:.066)
  if(gallery)bookBay(f,x,w/n,4.24,1.52,j===0)
 }
 for(const s of sides){
  const x=u+s*w/2
  bookReturn(f,x,s)
  if(gallery)pilaster(f,x)
 }
}

// Join all four sides at the inner edge of the gallery. On the portal walls
// the deck starts beyond the door casing so that the lintel stays exposed.
function balcony(f,w,end=false){
 if(end)f.box(ivory,0,3.4,.539,w,.16,.538)
 else f.box(ivory,0,3.4,.468,w+1.38,.16,.68)
 for(const y of [3.33,3.49,4.24])f.box(gilt,0,y,.82,w,.052,.061)
 f.box(bronze,0,3.409,.812,w,.037,.023)
 const n=Math.ceil(w/1.05)
 for(let k=0;k<n;k++){
  const u=(k+.5)*w/n-w/2
  f.face(f.art(2),u,3.858,.817,w/n,.75)
  f.box(bronze,u-w/n/2,3.86,.82,.025,.75,.03)
 }
}

function blueChair(f,u){
 for(const s of sides){
  for(const d of [.448,.86])f.box(gilt,u+s*.183,.218,d,.036,.405,.036,-s*.102)
  f.box(gilt,u+s*.165,.714,.443,.03,.427,.038,s*.085)
 }
 f.oval(gilt,u,.414,.653,.274,.07,.258)
 f.oval(peacock,u,.482,.653,.266,.08,.251)
 f.oval(gilt,u,.848,.435,.229,.264,.05)
 f.oval(peacock,u,.85,.448,.209,.242,.059)
 f.oval(gilt,u,1.1,.435,.061,.035,.037)
 f.solid(u,.655,.55,.53)
}

// Bounds are along the particular wall, measured to the pilaster axes.
function cases(f,left,right,n,gallery=true){
 bookRun(f,(left+right)/2,right-left,n,gallery)
}

function lightBay(f,sash,u){
 f.solid(u,.27,2.14,.5)
 sash(f,u,2.044)
 windowApron(f,u,2.036)
 for(const s of sides)blueChair(f,u+s*.46)
}

function courtCases(ctx,sash,rear){
 const {court,partition,windows:[a,b]}=bookRooms
 const wall=frame(ctx,court,0,west)
 cases(wall,partition+.465,a-1.07,1)
 cases(wall,a+1.07,b-1.07,3)
 cases(wall,b+1.07,rear-.465,2)
 for(const u of [a,b])lightBay(wall,sash,u)
 for(const s of sides)blueChair(frame(ctx,court-.42,0,west),(a+b)/2+s*.66)
}

// The photographed return has its own light, two groups of three cabinets,
// a settee, then the open leaf to Prinsessegemakket (visitor guide p.51).
function returnCases(ctx,sash,rear){
 const {inner,court,exit,returnWindow,end}=bookRooms
 const wall=frame(ctx,0,rear,pi),u=-returnWindow,door=-exit
 const centre=(u+1.07+door-1.395)/2
 // The shallow return steps back from the existing portal. Close the space
 // behind the joinery on both sides, leaving the full reveal clear.
 const depth=end-rear
 for(const [a,b] of [[-court+.12,door-1.3],[door+1.3,-inner-.12]]){
  wall.box(ivory,(a+b)/2,2.6,.12-depth/2,b-a,5.2,depth)
  wall.solid((a+b)/2,.12-depth/2,b-a,depth)
 }
 wall.box(ivory,door,4.52,.12-depth/2,2.6,1.36,depth)
 // Let the gilt lip project 2 mm below the ivory soffit on the return.
 wall.box(gilt,door,3.868,.143,2.6,.06,.062)
 wall.box(ivory,u,.515,.215,2.14,1.03,.19)
 border(wall,u,.52,.321,1.96,.72,bronze,.019)
 cases(wall,-court+.465,u-1.07,3)
 lightBay(wall,sash,u)
 cases(wall,u+1.07,door-1.395,6)
 pilaster(wall,centre)
 seat(frame(ctx,0,rear-.45,pi),centre,peacock,1.96)
 cases(wall,door+1.395,-inner-.465,1)
 wall.face(ctx.art(15),door,4.56,.13,2.38,.93)
}

function entranceCases(ctx){
 const {inner,court,partition,entrance}=bookRooms
 const wall=frame(ctx,0,partition)
 cases(wall,inner+.465,entrance-1.395,2)
 const a=entrance+1.395,b=court-.465
 cases(wall,a,b,8)
 for(const i of [3,6])pilaster(wall,a+i*(b-a)/8)
 wall.face(ctx.art(15),entrance,4.56,.19,2.38,.93)
}

function library(ctx){
 const {inner,court,partition,end}=bookRooms
 const rear=end-.8,x=(inner+court)/2,z=(partition+rear)/2
 const w=court-inner,h=rear-partition
 const wall=frame(ctx,inner,z,east),sash=libraryWindows(ctx.g)
 bookRun(wall,0,h-.93,10,true)
 for(const s of sides)pilaster(wall,s*(h-.93)/5)
 courtCases(ctx,sash,rear)
 entranceCases(ctx)
 returnCases(ctx,sash,rear)
 for(const side of [wall,frame(ctx,court,z,west)])balcony(side,h-1.64)
 for(const side of [frame(ctx,x,partition),frame(ctx,x,rear,pi)])balcony(side,w-1.64,true)
 libraryFloor(ctx.g)
 ctx.g.face(ctx.art(12),x,floor+5.545,z,w-2.12,h-2.12,0,east)
 for(const s of sides)chandelier(ctx,x+s*2.8,z,5.6,.89)
 anteroom(ctx)
}

function anteroom(ctx){
 const {inner,court,start,partition,entrance}=bookRooms
 // Two apertures face the vestibule on 94618601. The left one in the
 // p.50 photograph is closed; only the right one is a through route.
 const doors=frame(ctx,0,partition,pi),closed=23.55
 cases(doors,-court+.465,closed-1.05,3,false)
 cases(doors,closed+1.05,-entrance-1.39,3,false)
 cases(doors,-entrance+1.39,-inner-.465,2,false)
 doors.box(ivory,closed,1.69,.2,2.1,3.38,.14)
 for(const s of sides)border(doors,closed+s*.51,1.76,.285,.94,2.97,bronze,.024)
 const front=frame(ctx,0,start)
 // Match the three lights of the projecting façade facing the square.
 for(const x of [-28.75,-24.2,-20.3])windowBay(front,x,1.63,3.43,peacock)
 cases(front,inner+.465,-29.71,1,false)
 cases(front,-27.79,-25.16,3,false)
 cases(front,-23.24,-21.26,2,false)
 const outer=frame(ctx,court,0,west)
 windowBay(outer,12.45,1.63,3.43,peacock)
 cases(outer,start+.465,11.49,2,false)
 cases(outer,13.41,partition-.465,2,false)
 for(const x of [-28.2,-22.25])chandelier(ctx,x,12.35,5.6,.8,true)
}

function candelabra(f,u){
 f.solid(u,.7,.56,.58)
 f.column(bronze,u,.15,.7,.28,.3,.135)
 f.column(gilt,u,1.21,.7,.064,1.83,.038)
 for(const y of [.35,.58,1.74,2.05])f.column(gilt,u,y,.7,.12,.128,.09)
 for(let i=-2;i<=2;i++){
  f.box(gilt,u+i*.073,2.2,.7,.043,.41,.045,-i*.215)
  f.box(f.glow,u+i*.124,2.51,.7,.069,.235,.069)
 }
}

// Two contrasting black cabinets in the view from the library.
function vaseCabinet(f,u){
 const {box,face,column,solid,art}=f
 solid(u,.64,1.58,.82)
 for(const s of [-1,0,1])for(const d of [.35,.94]){
  column(ink,u+s*.665,.44,d,.073,.88,.054)
  for(const y of [.08,.32,.55,.78])column(ink,u+s*.665,y,d,.098,.093)
 }
 box(ink,u,1.54,.63,1.54,1.43,.731)
 for(const s of sides){
  const x=u+s*.36
  border(f,x,1.54,1,.65,1.23,0x443028,.057)
  f.oval(0x51392b,x,1.54,1,.25,.414,.047)
  f.oval(ink,x,1.54,1.04,.205,.361,.031)
  face(art(3),x,1.54,1.074,.271,.345)
 }
 box(ink,u,2.28,.63,1.66,.08,.83)
 column(ivory,u,2.51,.62,.135,.38,.222)
 column(ivory,u,2.79,.62,.222,.18,.11)
 for(const y of [2.4,2.68,2.74,2.89])column(peacock,u,y,.62,y<2.5||y>2.8?.154:.225,.041)
 column(ink,u,2.94,.62,.056,.073)
}

function crownedCabinet(f,u){
 const {box,face,solid,art,oval}=f
 solid(u,.64,1.58,.82)
 box(ink,u,1.444,.63,1.52,2.36,.737)
 for(const y of [.29,.91,2.613])box(ink,u,y,.63,1.614,.108,.83)
 for(const s of sides){
  const x=u+s*.357
  oval(ink,u+s*.61,.145,.83,.135,.155,.14)
  for(const y of [.469,.712])border(f,x,y,1.019,.667,.207,bronze,.019)
  border(f,x,1.733,1.014,.66,1.432,bronze,.024)
  oval(ivory,x,2.026,1.034,.23,.297,.022)
  box(ivory,x,1.603,1.034,.46,.88,.034)
  for(const y of [1.435,1.843,2.104])face(art(2),x,y,1.061,.406,.385)
  box(ink,u+s*.327,2.773,.63,.784,.219,.708,-s*.309)
  oval(ink,u+s*.577,2.699,.63,.175,.16,.36)
 }
 oval(ink,u,2.877,.63,.28,.218,.36)
 face(art(15),u,2.846,1.002,.316,.231)
 oval(bronze,u,3.126,.63,.056,.082,.056)
}

function lattice(g){
 const map=g.paint(64,512,c=>{
  c.fillStyle='#efe5ca'
  c.fillRect(0,0,64,512)
  for(let y=0;y<512;y+=32){
   line(c,'#a47938',3,0,y,32,y-16,64,y,32,y+16,0,y)
   oval(c,32,y,4,5,'#cc9f4d')
  }
  for(const y of [64,256,448]){
   oval(c,32,y,26,52,'#ae843c')
   oval(c,32,y,23,48,'#f3e7c9')
   c.save()
   c.translate(10,y-42)
   c.scale(44/256,84/256)
   scrolls(c)
   c.restore()
  }
 })
 map.anisotropy=4
 return new T.MeshStandardMaterial({map})
}

function silk(f,u,w){
 f.box(0x932620,u,2.463,.16,w,2.72,.05)
 border(f,u,2.46,.209,w,2.72,ivory,.095)
 for(const s of sides){
  const x=u+s*(w/2-.2)
  f.box(ivory,x,2.46,.207,.245,2.6,.049)
  f.face(f.lattice,x,2.46,.237,.207,2.49)
 }
}

function princessPortal(f){
 // Fold the decorated leaf against the library-side jamb. Local +u
 // points towards the library; the clear edge remains at u=2.70.
 const leaf=f.turn(2.78,-1)
 leaf.solid(.784,0,1.02,.15)
 leaf.box(ink,.784,1.664,0,1.02,3.294,.112)
 for(const [y,h] of [[.466,.81],[2.102,2.29]]){
  border(leaf,.784,y,.064,.964,h,ivory,.042)
  border(leaf,.784,y,.077,.855,h-.093,gilt,.023)
  const n=y<1?1:3
  for(let i=0;i<n;i++)leaf.face(f.art(3),.784,y+(i-(n-1)/2)*.69,.062,.76,.64)
 }
 for(const d of [.184,.369,.81,.94])f.box(0x582e20,1.65,.006,d,2.1,.012,.077)
 f.face(f.art(10),1.65,4.102,.241,2.21,.507)
 border(f,1.65,4.102,.254,2.29,.57,gilt,.041)
}

function princess(room){
 const ctx={...room,lattice:lattice(room.g)}
 const outer=frame(ctx,-26.3,33.65,west),inner=frame(ctx,-31.6,33.65,east)
 const end=frame(ctx,-28.95,40.5,pi)
 windowBay(end,0,1.56,3.57,wine)
 for(const s of sides){
  silk(end,s*1.81,1.18)
  candelabra(end,s*1.8)
  seat(end,s*.61,coral)
 }
 for(const u of [-4.43,0,4.43])windowBay(outer,u,1.64,3.07,wine)
 for(const u of [-2.215,2.215])silk(outer,u,1.93)
 vaseCabinet(outer,-2.215)
 seat(outer,2.45,coral)
 silk(inner,4.17,2.25)
 silk(inner,-4.76,3.05)
 crownedCabinet(inner,4.17)
 inner.face(ctx.art(14),-1.42,2.47,.19,2.27,2.59)
 border(inner,-1.42,2.47,.25,2.39,2.72,gilt,.105)
 for(const u of [-5.26,-4.37,-2.91,.013])seat(inner,u,coral)
 inner.box(ctx.timber,-1.42,.91,.53,1.85,.108,.65)
 for(const s of sides)inner.column(gilt,-1.42+s*.77,.43,.715,.042,.86)
 inner.solid(-1.42,.53,1.85,.65)
 princessPortal(inner)
 frame(ctx,-28.95,26.8).face(ctx.art(10),0,4.16,.183,2.21,.58)
 vault(ctx)
}

function vault(ctx){
 for(let i=-2;i<=2;i++){
  const z=33.65+i*2.613
  ctx.g.face(ctx.art(15),-28.95,floor+5.454,z,2.17,2.47,0,east)
  for(const s of sides)for(const a of [pi/5,2*pi/5]){
   ctx.g.face(ctx.art(15),-28.95+s*(1.09+1.316*Math.cos(a)),floor+4.08+1.316*Math.sin(a),z,
    2.45,.712,-s*east,a)
  }
 }
 for(const s of sides){
  const f=frame(ctx,-28.95,33.65)
  f.box(gilt,s*2.376,3.91,0,.18,.12,13.3)
  for(let j=0;j<5;j++){
   const a=(j+.5)*pi/10
   f.box(ivory,s*(1.09+1.39*Math.cos(a)),4.08+1.39*Math.sin(a),0,.085,.455,13.29,s*a)
  }
 }
 for(const z of [30.44,36.8])chandelier(ctx,-28.95,z,5.6,.86)
}

function processionalWall(f,w,n){
 for(let i=0;i<n;i++){
  const u=(i+.5)*w/n-w/2
  f.face(f.art(8),u,4.93,.185,w/n,1.067)
  f.face(f.art(11),u,5.99,.175,w/n,.95)
  f.box(ivory,u,5.97,.25,.32,1,.24)
 }
 for(const y of [4.23,5.54,6.42]){
  f.box(ink,0,y,.247,w,.16,.22)
  f.box(gilt,0,y+.092,.336,w,.031,.072)
 }
}

function mosaic(f,u,w,mirror=false){
 const {face,box,art}=f
 face(art(11),u,2.61,.156,w,3.13)
 box(ink,u,.533,.253,w,1.064,.1)
 const count=Math.ceil(w/1.26)
 for(let j=0;j<count;j++)face(art(3),u-w/2+(j+.5)*w/count,.547,.313,w/count-.08,.84)
 for(const s of sides)box(gilt,u+s*(w/2-.04),2.61,.203,.053,3.11,.073)
 if(mirror){
  face(art(14),u,2.61,.204,w-.34,2.77)
  border(f,u,2.61,.27,w-.25,2.88,gilt,.092)
  for(const s of sides)box(gilt,u+s*w*.141,2.61,.243,.027,2.72,.042)
 }
}

function pier(ctx,x){
 const base=frame(ctx,x,pierZ)
 base.box(ink,0,.589,0,1.79,1.178,.974)
 base.solid(0,0,pierWidth,pierDepth)
 for(const s of sides){
  const front=frame(ctx,x,pierZ,s===1?0:pi)
  for(const t of sides)front.face(ctx.art(3),t*.438,.63,.495,.802,.905)
  frame(ctx,x,pierZ,s*east).face(ctx.art(3),0,.63,.901,.81,.905)
 }
}

function lookingGlass(wall,u){
 mosaic(wall,u,2.54,true)
 for(const y of [2.18,3.04])wall.box(gilt,u,y,.245,2.13,.027,.039)
 wall.solid(u,.568,1.56,.66)
 wall.box(ink,u,.924,.568,1.56,.09,.66)
 wall.box(gilt,u,.837,.568,1.53,.1,.61)
 for(const s of sides)wall.column(gilt,u+s*.664,.4,.809,.034,.8,.059)
 wall.box(ink,u,1.157,.62,.666,.378,.251)
 wall.oval(gilt,u,1.27,.738,.201,.201,.048)
 wall.oval(ivory,u,1.27,.782,.146,.146,.018)
}

function alexander(ctx){
 const end=frame(ctx,-38.6,40.5,pi),start=frame(ctx,-38.6,19)
 processionalWall(start,13.61,5)
 processionalWall(end,13.61,5)
 for(const u of [-4.33,0,4.33])windowBay(end,u,2.22,3.005,wine)
 for(const s of sides){
  mosaic(end,s*2.167,1.37)
  mosaic(end,s*6.28,1.01)
  mosaic(start,s*3,2.31,true)
  mosaic(start,s*5.45,2.48)
  pier(ctx,-38.6+s*pierOffset)
  for(const u of [2.91,3.66,5.1,5.86])seat(start,s*u,wine,.645,false)
  const wall=frame(ctx,-38.6+s*7,32,-s*east)
  const centered=frame(ctx,-38.6+s*7,29.75,-s*east)
  processionalWall(centered,21.14,8)
  for(const [z,w] of [[21.21,3.96],[25.03,3.59],[28.75,3.8],[34.39,2.26],[39.34,2.29]])
   mosaic(wall,(z-32)*s,w)
  lookingGlass(wall,(glassZ-32)*s)
  for(const z of [21.1,21.9,27.8,28.6,29.4,30.2])seat(wall,(z-32)*s,wine,.66,false)
  for(const z of [25.1,35.63,37.95]){
   const u=(z-32)*s
   wall.box(gilt,u,2.2,.35,.095,.64,.149)
   for(const k of [-1,0,1])wall.box(ctx.glow,u+k*.145,2.55,.47,.087,.289,.1)
  }
  for(const z of [28,36.22])chandelier(ctx,-38.6+s*3.13,z,6.9,1.29)
 }
 coffers(ctx)
}

function coffers(ctx){
 const ceiling=frame(ctx,-38.6,29.75)
 for(let j=-3;j<=3;j++)ceiling.box(ivory,j*1.89,6.794,0,.165,.173,20.72)
 for(let j=-5;j<=5;j++)ceiling.box(ivory,0,6.79,j*1.83,13.25,.148,.146)
 for(let j=-2.5;j<3;j++)for(let k=-4.5;k<5;k++)
  ctx.g.face(ctx.art(15),-38.6+j*1.89,floor+6.864,29.75+k*1.83,1.53,1.52,0,east)
}

// Open black and gilt leaves seen through the Alexander portal. Hinge
// both on the cabinet side and keep the whole 2.10 m sill unobstructed.
function flora(ctx){
 const entry=frame(ctx,-45.6,32,west)
 for(const s of sides){
  const leaf=entry.turn(s*1.15,-s),u=s*.78
  entry.solid(s*1.15,.78,.2,1.04)
  leaf.box(ink,u,1.659,0,1.04,3.298,.122)
  for(const [y,h] of [[.454,.804],[2.075,2.338]]){
   // The Alexander leaves have small roundels in a long field of
   // scrolling inlay, not a single rosette stretched to door height.
   const count=h>1?3:1,pitch=(h-.112)/count
   for(let j=0;j<count;j++){
    const level=y+(j-(count-1)/2)*pitch
    leaf.face(ctx.art(2),u,level,.065,.824,pitch)
    leaf.face(ctx.art(3),u,level,.069,.316,.316)
   }
   border(leaf,u,y,.076,.951,h,ivory,.034)
   border(leaf,u,y,.083,.997,h+.046,gilt,.021)
   border(leaf,u,y,.073,.832,h-.112,gilt,.013)
   for(const a of sides)for(const b of sides)
    leaf.box(gilt,u+a*.376,y+b*(h/2-.102),.08,.055,.055,.018,pi/4)
  }
  leaf.box(bronze,s*1.239,1.024,.071,.053,.23,.041)
  leaf.oval(gilt,s*1.239,1.024,.111,.047,.05,.058)
  entry.box(ink,s*1.178,1.692,.268,.252,3.384,.061)
  entry.box(gilt,s*1.264,1.692,.305,.038,3.384,.033)
 }
 entry.box(ink,0,3.589,.272,2.606,.418,.061)
 for(const y of [3.408,3.772])entry.box(gilt,0,y,.31,2.606,.042,.032)
 for(let i=-2;i<=2;i++)entry.face(ctx.art(2),i*.484,3.59,.316,.376,.306)
 buildPorcelainCases(ctx,frame)
}

export function buildRoyalLibrary(geometry,timber,block){
 const ctx={g:geometry,timber:timber.walnut,block,art:sheetMaterials(geometry),
  glass:new T.MeshStandardMaterial({color:0xcddfe7,emissive:0xa6c1d3}),
  glow:new T.MeshBasicMaterial({color:0xfff0c2}),
  lining:new T.MeshStandardMaterial({color:0xb8a976,emissive:0x706239})}
 buildQueensStair(ctx,frame)
 library(ctx)
 princess(ctx)
 alexander(ctx)
 flora(ctx)
}
