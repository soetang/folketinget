import {daylight,meetingBars} from './sash.js'
import {consoleCarving,consolePortrait,parquetFields,salonLintel} from './fredensborg.js'
import {salonCarvings} from '../assets/reliefs/state-relief.js'
import {salonSeats} from './salon-seats.js'
import {paintGuest} from '../assets/paintings/paint-guest.js'
import {mountedCrossing,procession as mountedProcession,reception} from '../assets/paintings/christian-murals.js'
import {oval,line} from './decoration.js'
import * as T from 'three'
import {christianRug} from '../assets/textiles/christian-rug.js'
import {royalFloor as F,royalRooms} from './plan.js'

const P=Math.PI,signs=[-1,1]
const ivory=0xefe3cd,bronze=0x634529,ebony=0x26232a,navy=0x233349,oxblood=0x661123

function wash(c,...colors){
 const g=c.createLinearGradient(0,0,0,256)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 c.fillStyle=g;c.fillRect(0,0,256,256)
}
function scene(c,rand){
 let breadth=1
 function figure(x,y,h,i,gown=false,pose=[0,3,1,0,5,3,0][i%7],direction=x<126?1:-1,width=.84){
  c.save();c.translate(x,y);c.scale(direction*breadth*width*h/100,h/100)
  paintGuest(c,i,gown,rand,pose)
  c.restore()
 }
 function group(people){
  for(const person of people)figure(...person)
 }
 function light(x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffe1a34b');g.addColorStop(.58,'#b3a59109');g.addColorStop(1,'#21152284')
  c.fillStyle=g;c.fillRect(0,0,256,256)
 }
 function court(){
  wash(c,'#312a25','#877760','#494338','#832e22')
  for(let i=0;i<5;i++){
   c.fillStyle='#332923';c.fillRect(8+51*i,26,36,102)
   for(let j=0;j<5;j++)line(c,'#ffeca235',rand()*4,5+51*i+j,20,5+51*i+j,130)
  }
  for(let i=0;i<300;i++)oval(c,'#dac28242',rand()*256,rand()*38+209,rand()*6,1)
  for(let i=0;i<110;i++)oval(c,'#fff0c271',128+(rand()-.5)*rand()*50,25+65*rand(),1,3)
 }
 function family(){
  breadth=.78
  court()
  for(let i=0;i<16;i++)figure(18+i*15,186-rand()*12,64+rand()*28,i,i%3===0)
  group([[28,208,112,3],[46,198,98,0,true],[97,208,99,4],[131,202,105,6,true],
   [170,207,114,7],[204,205,105,0,true],[227,208,99,5,false,5],
   [36,220,89,5,false,4],[73,218,87,2,true,4],[155,222,102,1,true,4]])
  for(let i=0;i<5;i++)figure(63+i*30,225+rand()*8,32+rand()*26,i,i%2===1)
  breadth=1
  light(137,133,132)
 }
 function landscape(){
  wash(c,'#91a7ad','#e6ce9f','#706d44','#483c28')
  for(let i=0;i<220;i++){
   const x=rand()*256
   oval(c,['#273523aa','#616e42aa','#50492988'][i%3],x,140+rand()*35-130*Math.pow(Math.abs(x-128)/128,3)*rand(),rand()*24,rand()*19)
  }
 }
 function crossing(){
  landscape()
  for(let i=0;i<15;i++)figure(i*18,164+rand()*17,52+rand()*41,i,i%4===1)
  for(let i=0;i<3;i++){
   line(c,'#ece3cd',2,170+i*32,131,166+i*32,29)
   line(c,'#b53823',16,167+i*32,38,194+i*32,45)
   line(c,'#efdeb2',2,167+i*32,38,194+i*32,45)
  }
  mountedCrossing(c,figure)
  light(158,94,172)
 }
 function steps(){
  wash(c,'#ac9478','#ead3ac','#756a5d')
  for(let x=10;x<256;x+=56){
   const y=x*.08
   c.fillStyle='#504c47';c.fillRect(x,y,31,53)
   for(const dx of [0,10,21,31])line(c,'#c7af8c',2,x+dx,y,x+dx,y+53)
   for(const dy of [0,15,34,53])line(c,'#b7a283',2,x,y+dy,x+31,y+dy)
   line(c,'#816c53',4,x-5,y+55,x+36,y+55)
   line(c,'#f1dab0',2,x-6,y+52,x+37,y+52)
  }
  for(let j=0;j<13;j++){
   const y=96+j*10+j*j*.35
   line(c,'#665b50',6+j*.27,0,y,256,y+23-j*4)
   line(c,'#dac7a4',1.8,0,y-4,256,y+19-j*4)
  }
  group([[9,161,75,1],[27,154,64,5,true],[42,154,70,6],[203,148,64,7],
   [218,158,80,5],[243,153,67,0,true]])
  const mist=c.createLinearGradient(0,84,0,187)
  mist.addColorStop(0,'#b9ac9780');mist.addColorStop(1,'#b9ac9700')
  c.fillStyle=mist;c.fillRect(0,0,256,187)
  group([[48,174,88,6,false,0],[157,159,80,3,false,0],[176,162,86,7,false,3],
   [210,180,99,4,false,1],[119,186,118,12,false,2,-1],[78,201,101,4,false,3],
   [151,199,112,12,false,1],[18,227,132,5,false,5],[192,226,131,7,false,5],
   [235,232,144,3,false,3]])
  light(103,97,161)
 }
 function history(n){
  if(n===0) court()
  else landscape()
  if(n===2){
   line(c,'#40281d',21,36,120,180,120,213,94)
   for(let x=70;x<200;x+=56)line(c,'#50362a',3,x,122,x,19,x+12,24)
  }
  if(n===3)line(c,'#c8b994',14,88,157,96,39,104,157)
  for(let i=0;i<11;i++)figure(20+i*21,190+rand()*35,58+rand()*44,n+i,i%4===n)
  light(84+25*n,110,162)
 }
 function dynasty(crowd=false){
  court()
  // Swag and upholstered seat behind the three generations.
  for(const s of [-1,1])for(let j=0;j<7;j++){
   c.beginPath();c.moveTo(128,0);c.quadraticCurveTo(128+s*(72+j*3),55+j*4,128+s*98,0)
   c.strokeStyle=j%2?'#78362b':'#9d5739';c.lineWidth=7;c.stroke()
  }
  c.fillStyle='#722f28';c.fillRect(98,109,60,82)
  for(const x of [98,158]){
   line(c,'#b88c4f',4,x,105,x,207)
   oval(c,'#e1ba76',x,104,4,5)
  }
  if(crowd){
   for(let i=0;i<12;i++)figure(12+i*21,174+rand()*19,62+rand()*24,i,i%4===2)
   group([[20,218,114,5,false,5],[230,220,107,6,true,0]])
  }
  group([[66,222,156,3,false,3],[180,208,161,8,false,0],
   [108,215,144,15,false,4],[134,232,81,2,false,0,-1]])
  light(105,109,148)
 }
 return {panorama:()=>dynasty(true),studies:[family,crossing,steps,()=>dynasty(),...[0,1,2,3].map(n=>()=>history(n)),
  ...[0,2].map(n=>()=>{court();figure(130,223,198,n,n===2,0,1,1.3);light(103,83,184)}),
  ()=>{mountedProcession(c,rand,figure);light(145,110,170)},()=>{court();reception(rand,figure);light(121,118,175)}]}
}

function sky(c){
 wash(c,'#a6c4df','#e3f0fa','#fffdf1','#becad1')
 for(let x=0;x<256;x+=64){
  const y=202+9*Math.sin(x)
  line(c,'#97a3ad',13,x,y,x+64,y)
  c.fillStyle='#c1cbd2';c.fillRect(x,y+5,64,64)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   c.fillStyle='#84949f';c.fillRect(x+5+20*i,y+9+j*20,10,12)
   c.fillStyle='#e2e8ec';c.fillRect(x+7+20*i,y+10+j*20,3,10)
  }
 }
}
function mirror(c){
 oval(c,'#825422',128,128,117,112);oval(c,'#f4cb70',128,128,111,108)
 oval(c,'#574436',128,128,99,97);oval(c,'#8e8173',128,128,95,92)
 for(let i=0;i<5;i++)line(c,'#eee1c459',4,47,83+i*6,211,95+i*6)
 for(let i=0;i<56;i++)oval(c,'#f7d67f',128+107*Math.cos(i*P/28),128+104*Math.sin(i*P/28),4,4)
 for(const s of signs)for(let i=0;i<6;i++)oval(c,'#d5a047',128+s*i*8,10+4*i,5,10,s*.6)
}
function pigment(c,rand,count){
 for(let i=0;i<count;i++)oval(c,i%2?'#eec98418':'#1b121a14',256*rand(),256*rand(),.9,2,rand())
}

// The large group gets two cells, remaining miniatures one each.
function pictures(g){
 let seed=127
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const sheet=g.paint(1024,1024,c=>{
  // Reserve cell 13 so the sky and mirror keep their original UVs.
  const studies=[...scene(c,rand).studies,null,sky,mirror]
  let cell=0
  for(const study of studies){
   const n=cell===0?2:1
   c.save();c.translate(cell%4*256,Math.floor(cell/4)*256);c.scale(n,1)
   c.beginPath();c.rect(0,0,256,256);c.clip();study?.(c,rand)
   if(cell<13){
    pigment(c,rand,4200)
    const vignette=c.createRadialGradient(122,126,40,122,126,161)
    vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#140c0a99')
    c.fillStyle=vignette;c.fillRect(0,0,256,256)
   }
   c.restore();cell+=n
  }
 })
 return Array.from({length:16},(_,i)=>{
  if(i===13)return new T.MeshStandardMaterial({map:g.paint(1024,1024,christianRug),roughness:.92})
  const map=sheet.clone()
  if(i<13)map.anisotropy=4
  map.repeat.set((i===0?.5:.25)-.004,.246)
  map.offset.set(i%4*.25+.002,.752-Math.floor(i/4)*.25)
  if(i===14)return new T.MeshBasicMaterial({map})
  return new T.MeshStandardMaterial({map,alphaTest:.5,roughness:.72})
 })
}
function brocade(c){
 wash(c,'#720e1a','#8e1420','#720e1a')
 for(const x of [0,128,256])for(const y of x===128?[128]:[0,256]){
  oval(c,'#560811',x,y,53,60)
  for(let i=0;i<36;i++){
   const a=i*P/18
   oval(c,'#ad2830',x+52*Math.cos(a),y+58*Math.sin(a),3,6,a+.55)
   oval(c,'#410714',x+61*Math.cos(a),y+68*Math.sin(a),3,8,a-.5)
  }
  lions(c,x,y)
  for(const s of signs)for(const t of signs){
   for(let i=0;i<8;i++)oval(c,'#a61d24',x+s*(58+i*3),y+t*(21+Math.sin(i*.45)*15),4,10,s*t*i*.24)
  }
 }
}
function lions(c,x,y){
  for(const k of [-22,0,22]){
   line(c,'#8b1720',6,x-21,y+k,x+16,y+k,x+24,y+k-6)
   oval(c,'#9b2024',x-24,y+k-3,6,6)
   for(const t of [-20,-11,9,15])line(c,'#a41e29',3,x+t,y+k,x+t-4,y+k+6)
   for(const t of [-12,0,12])line(c,'#b32c30',3,x+t-2,y+k-11,x+t,y+k-8,x+t+2,y+k-11)
  }
}
function parquet(c){
 c.strokeStyle='#582912';c.lineWidth=4;c.strokeRect(1,1,254,254)
 c.lineWidth=2;c.strokeRect(16,16,224,224)
 c.lineWidth=7;c.strokeRect(25,25,206,206)
 c.translate(128,128)
 for(let i=0;i<8;i++){
  c.fillStyle=i%2?'#7e4125':'#e2af6d'
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-44);c.lineTo(18,-18);c.fill()
  c.scale(-1,1)
  if(i%2)c.rotate(P/2)
 }
}
function coffer(c){
 wash(c,'#ece0ca','#fff6e6','#ece0ca')
 for(const i of [1,8,29,34,41]){
  c.lineWidth=i===34?8:3;c.strokeStyle='#a97c3b';c.strokeRect(i,i,256-2*i,256-2*i)
 }
 for(let i=0;i<12;i++){
  const a=i*P/6
  oval(c,'#ab7941',128+18*Math.cos(a),128+18*Math.sin(a),7,15,a-P/2)
 }
 oval(c,'#dfba78',128,128,11,11)
}
function textile(g,draw,x,y){
 const map=g.paint(256,256,draw)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y);map.anisotropy=4
 return new T.MeshStandardMaterial({map,alphaTest:.5})
}

// Local u runs right when looking at the wall; d is measured into the room.
function wall(a,x,z,r=0){
 const {g,block}=a,s=Math.round(Math.sin(r)),c=Math.round(Math.cos(r))
 const X=(u,d)=>x+c*u+s*d,Z=(u,d)=>z-s*u+c*d
 const box=(m,u,y,d,w,h,b,roll=0)=>g.box(m,X(u,d),F+y,Z(u,d),w,h,b,r,0,roll)
 const face=(m,u,y,d,w,h)=>g.face(m,X(u,d),F+y,Z(u,d),w,h,r)
 const shape=(geo,m,u,y,d,w,h,b)=>g.obj(geo,m,X(u,d),F+y,Z(u,d),w,h,b,r)
 function solid(u,d,w,b){
  const W=c?w:b,D=c?b:w
  block(X(u,d),Z(u,d),W,D)
  g.shadow(X(u,d),Z(u,d),W*1.6,D*1.6,F+.026)
 }
 function frame(u,y,w,h,t=.06,m=a.gold,d=.2){
  for(const k of signs){
   box(m,u+k*(w+t)/2,y,d,t,h,.06)
   box(m,u,y+k*(h+t)/2,d,w+2*t,t,.06)
  }
 }
 function panel(u,y,w,h,m){
  face(m,u,y,.15,w,h)
  frame(u,y,w,h,.03,bronze,.167)
  frame(u,y,w+.06,h+.06,.072)
 }
 return {...a,box,face,shape,solid,frame,panel}
}
function bayBars(box,u,width,meeting){
 for(let i=-1;i<=1;i++)box(i?ivory:meeting,u+i*width/4,3.37,.193,i?.036:.085,4.54,.063)
 for(let i=1;i<8;i++)box(i===5?meeting:ivory,u,1.11+i*.565,.187,width,i===5?.1:.035,.064)
}
function bay(w,u,cloth,arched=false){
 const {box,face,frame,pics}=w
 const width=arched?2.96:2.04
 face(arched?pics[14]:w.daylight,u,3.37,.157,width,4.52)
 if(!arched)meetingBars(box,u,3.37,.222,width,4.52,3.935)
 frame(u,3.37,width,4.52,.13,ivory,.23)
 box(ivory,u,1.076,.305,width+.4,.084,.36)
 bayBars(box,u,width,arched?ivory:0xafa593)
 drapes(w,u,width,cloth)
 w.solid(u,.34,width,.246)
 if(arched){
  face(w.swag,u,5.453,.505,width+.04,1.533)
  arch(w,u,4.7,width/2,1.5,ivory)
 }
 else pelmet(box,u,cloth)
}
function pelmet(box,u,cloth){
 for(let j=0;j<4;j++)for(const s of signs){
  box(cloth,u+s*.5,5.71-j*.103,.432+j*.017,1.14,.18,.18,s*.24)
 }
}
function drapes({box,gold,solid},u,width,cloth){
 for(const s of signs){
  const v=u+s*width*.49
  for(let i=-2;i<=2;i++)box(cloth,v+i*.069,2.88,.355+.045*(i%2),.093,5.69,.13)
  box(gold,v,1.52,.399,.393,.061,.16)
  solid(v,.33,.37,.31)
 }
}
function arch(w,u,y,rx,ry,m){
 for(let i=0;i<16;i++){
  const t=(i+.5)*P/16,dx=rx*Math.sin(t),dy=ry*Math.cos(t)
  w.box(m,u+rx*Math.cos(t),y+ry*Math.sin(t),.414,Math.hypot(dx,dy)*.204,.16,.29,-Math.atan2(dy,dx))
 }
}
function chair(w,u,style,width=.66){
 w.solid(u,.62,width,.72)
 w.seats(w.shape,u,style,width)
}
function consoleTable(w,u,width,wood=w.gold){
 const {box,solid,gold}=w
 solid(u,.56,width,.6)
 box(ivory,u,.956,.56,width,.072,.6)
 box(wood,u,.851,.56,width-.06,.14,.53)
 box(gold,u,.799,.832,width-.096,.029,.035)
 for(const s of signs)for(const d of [.34,.78]){
  const v=u+s*(width/2-.127)
  box(wood,v,.405,d,.058,.803,.058)
  for(const y of [.088,.715])box(gold,v,y,d,.087,.082,.087)
 }
 for(let i=-3;i<=3;i++)box(gold,u+i*width/9,.864,.833,.075,.075,.035,P/4)
}
function candles(w,u){
 const {box,gold}=w
 box(gold,u,1.265,.55,.033,.54,.033);box(gold,u,1.016,.55,.17,.047,.16)
 for(const s of signs)box(gold,u+.08*s,1.445,.55,.205,.025,.025,s*.56)
 for(let i=-1;i<=1;i++){
  box(gold,u+i*.157,1.526,.55,.062,.059,.067)
  box(ivory,u+i*.157,1.647,.55,.029,.188,.029)
 }
}
function vase(w,u){
 w.shape(w.urn,ivory,u,.995,.55,1,1,1)
 for(const y of [1.035,1.392,1.584])w.shape(w.band,w.gold,u,y,.55,.14,.021,.14)
 for(const s of signs)w.box(w.gold,u+s*.158,1.48,.55,.027,.206,.04,s*.24)
}
function marbleBust(w,u){
 const {box,shape,solid,carvings}=w
 solid(u,.535,.59,.56)
 box(bronze,u,.056,.535,.492,.11,.472)
 box(ivory,u,.67,.535,.323,1.12,.323)
 for(const y of [.143,1.27])box(ivory,u,y,.535,.431,.091,.431)
 shape(u<0?carvings.right:carvings.left,carvings.marble,u,1.315,.535,1,1,1)
}
function crown(w,u,y,d,r,n){
 const {box,shape,glow,gem,gold}=w
 for(let i=0;i<n;i++){
  const a=i*P*2/n,x=r*Math.cos(a),z=r*Math.sin(a)
  box(gold,u+x,y,d+z,.04,.205,.04)
  box(ivory,u+x,y+.134,d+z,.042,.146,.042)
  shape(gem,glow,u+x,y+.244,d+z,.048,.103,.048)
 }
 shape(w.band,gold,u,y-.086,d,r+.032,.045,r+.032)
}
function pendant(w,u,d,h,r){
 const {shape,box,band,gold,gem,glow}=w,y=h-2.24
 box(gold,u,h-1.16,d,.033,2.32,.033)
 shape(band,gold,u,h-.095,d,.265,.174,.265)
 shape(w.bowl,bronze,u,y-.41,d,r,.39,r)
 shape(gem,gold,u,y-.461,d,.112,.206,.112)
 crown(w,u,y,d,r,12);crown(w,u,y+.45,d,r*.56,8)
 for(let i=0;i<8;i++){
  const a=P*i/4,x=Math.cos(a)*r,z=Math.sin(a)*r
  box(gold,u+x*.53,y+.185,d+z*.53,.038,.49,.038)
  shape(gem,glow,u+x*.92,y-.243,d+z*.92,.038,.135,.038)
 }
}
function standard(w,u,radius=1.72){
 const {box,solid,band,gold,shape,face}=w
 solid(u,.665,.733,.725)
 box(ebony,u,.45,.665,.56,.83,.56)
 for(const y of [.12,.814])box(gold,u,y,.665,.693,.09,.69)
 box(gold,u,.469,.95,.188,.188,.024,P/4)
 shape(band,ebony,u,1.945,.665,.122,2.22,.122)
 for(const y of [.93,1.082,1.92,2.87])shape(band,gold,u,y,.665,.165,.128,.165)
 shape(w.bowl,gold,u,2.932,.665,.357,.223,.357)
 crown(w,u,3.22,.665,.341,10)
 face(w.halo,u,3.46,.182,radius*2,radius*2)
}
function stool(w,u){
 w.solid(u,.537,.64,.49)
 w.seats(w.shape,u,'stool',.64)
}

// The carved returns sit above the shell's 3.84 m casing.
function overdoor(w){
 const {box,shape,carvings}=w
 box(0xa7947f,0,4.03,.185,2.88,.37,.11)
 for(const y of [3.89,4.22])box(0xcab9a3,0,y,.27,3.04,.086,.26)
 for(let i=-13;i<=13;i++)box(0xdacbb7,i*.106,4.139,.264,.063,.078,.073)
 box(0xa99781,0,4.978,.156,2.964,1.44,.144)
 shape(carvings.pediment,carvings.stone,0,0,0,1,1,1)
}

function crystalDrops(w,u,d,h,r){
 for(let i=0;i<12;i++){
  const t=i*P/6
  for(let j=0;j<4;j++){
   const radius=r*(.33+j*.21),y=h-1.29-.27*j
   w.shape(w.gem,ivory,u+radius*Math.cos(t),y,d+radius*Math.sin(t),.037,.164,.037)
  }
  w.shape(w.gem,w.glow,u+r*Math.cos(t),h-2.51-.1*(i%2),d+r*Math.sin(t),.044,.144,.044)
 }
}

// Visitor view 16, lower right: a gilded band between concentric
// plaster rolls, above the rectangular frieze and the four pendants.
function ovalCeiling({g,gold,ball},x,z,h){
 const rim=new T.TorusGeometry(1,.012,6,80)
 for(const [r,m] of [[3.48,ivory],[3.61,gold],[3.93,gold],[4.07,ivory]]){
  g.obj(rim,m,x,F+h-.046,z,r,r*1.14,4.6,0,P/2)
 }
 for(let j=0;j<48;j++){
  const a=j*P/24
  g.obj(ball,gold,x+3.77*Math.sin(a),F+h-.037,z+4.298*Math.cos(a),.089,.066,.123,a)
 }
}

function christian({a,south,north,west,east,centre,x,h}){
 const {g,pics,gold}=a
 for(const u of [-3.6,0,3.6])bay(south,u,navy)
 g.face(pics[13],x,F+.014,-71.55,7.92,8.48,0,-P/2)
 overdoor(west);overdoor(east)
 ovalCeiling(a,x,-71.55,h)
 const panorama=g.paint(512,384,c=>{
  let seed=97
  c.scale(2,1.5)
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const {panorama:draw}=scene(c,random)
  draw()
  pigment(c,random,5500)
 })
 north.panel(0,3.51,5.73,4.63,new T.MeshStandardMaterial({map:panorama}))
 for(const [s,u,w,mural,tapestry] of [[1,4,4.54,3,11],[-1,-3.45,3.62,2,12]]){
  west.panel(u,3.51,w,4.63,pics[mural])
  consoleTable(west,u,1.88)
  for(const k of signs){
   chair(west,u+k*1.387,'blue')
   candles(west,u+k*.69)
  }
  east.panel(-u,3.51,w,4.63,pics[tapestry])
  chair(east,-u,'blue',1.61)
  marbleBust(east,-u-1.238)
  south.frame(s*1.8,3.51,1.1,4.63)
  south.face(pics[15],s*1.8,3.53,.205,1.04,1.76)
  marbleBust(south,s*1.8)
  north.frame(s*3.93,3.51,1.69,4.63)
  north.face(pics[15],s*3.93,3.53,.205,1.32,1.94)
  marbleBust(north,s*3.93)
  chair(north,s*1.465,'blue')
  for(const d of [-3.04,3.04]){
   pendant(centre,s*3.27,d,h,.565)
   crystalDrops(centre,s*3.27,d,h,.565)
  }
 }
 chainFrieze([north,south,east,west],gold)
}
function chainFrieze(walls,gold){
 for(const wall of walls){
  wall.box(gold,0,6,.189,10.43,.04,.108)
  for(let i=-9;i<=9;i++){
   wall.box(gold,i*.532,6.105,.18,.12,.12,.047,P/4)
   wall.box(gold,i*.532,6.105,.18,.51,.025,.039)
  }
 }
}
function fredensborg({a,south,north,west,east,centre,x,h}){
 const {pics}=a
 north.panel(0,3.56,6.97,4.87,pics[0])
 for(const s of signs){
  bay(south,s*1.98,0xac9f87)
  const side=s<0?west:east
  side.frame(3.43*s,3.53,3.51,4.68)
  if(s<0)consolePortrait(side,-3.43)
  else side.panel(3.43,3.55,1.994,3.63,pics[10])
  side.frame(-4*s,3.53,4.57,4.68)
  side.face(pics[15],-4*s,3.48,.21,1.67,2.51)
  chair(side,-4*s,'pearl',1.85)
  for(const k of signs)chair(side,3.43*s+1.366*k,'pearl',.61)
 }
 salonLintel(west)
 consoleTable(west,-3.43,1.8)
 consoleCarving(west,-3.43)
 for(const u of [-4,-2.86])candles(west,u)
 chair(east,3.43,'pearl',1.95)
 pendant(centre,0,.13,h,1.052)
 parquetFields(a,x)
}
function frederik({a,west,east,south,north,centre,h}){
 const wood=a.timber.walnut
 bay(south,0,0x596760)
 for(const s of signs){
  const side=s<0?west:east
  for(const t of signs){
   const u=s*t*(t<0?4:3.45)
   side.frame(u,3.51,t<0?4.62:3.57,4.68)
   side.panel(u,3.66,3.13,2.586,a.pics[(s<0?5:7)+(t>0?1:0)])
   chair(side,u,'amber',1.68)
  }
 }
 north.frame(0,3.51,3.98,4.66)
 north.face(a.pics[15],0,3.48,.21,1.82,2.82)
 consoleTable(north,0,2.23,wood);vase(north,0)
 for(const s of signs){
  candles(north,s*.79)
  pendant(centre,0,s*2.7,h,.639)
 }
}
function velvetDoor(w,half){
 const {box,shape,band,gold}=w
 for(const s of signs){
  const u=s*(half+.19)
  w.solid(s*(half+.217),.357,.404,.46)
  shape(band,0x788881,u,1.795,.369,.166,3.366,.166)
  for(const y of [.158,3.398])shape(band,gold,u,y,.369,.214,.151,.214)
  box(ivory,u,3.578,.341,.481,.212,.447)
 }
 box(0x66786a,0,3.973,.244,half*2+.69,.236,.209)
 box(ivory,0,3.854,.329,half*2+.97,.087,.329)
 arch(w,0,4.115,half+.28,.648,ivory)
 w.frame(0,5.451,1.973,1.071,.11,0xa18e7b)
 box(0xc3b29c,0,5.451,.164,1.96,1.07,.06)
 for(let i=-1;i<=1;i++){
  shape(w.ball,ivory,i*.51,5.763,.208,.1,.121,.072)
  shape(w.ball,ivory,i*.51,5.463,.208,.156,.223,.092)
  for(const s of signs){
   box(ivory,i*.51+s*.11,5.17,.23,.09,.393,.087,s*.31)
   box(ivory,i*.51+s*.183,5.55,.23,.079,.364,.084,s*.96)
  }
 }
}
function velvet({a,south,north,west,east,x,h}){
 const {g}=a,damask=textile(g,brocade,2.5,3.5)
 // The paired end fields are equally tall and narrow despite the
 // off-centre portals. Use fewer repeats across the shorter span.
 const endDamask=textile(g,brocade,2,3.5)
 g.face(textile(g,coffer,11,10),x,F+h-.065,-71.55,13.43,11.74,0,P/2)
 g.face(textile(g,parquet,9,8),x,F+.012,-71.55,13.44,11.74,0,-P/2)
 velvetFrieze(g,west,east,north,south)
 for(const u of [-4.56,0,4.56])bay(south,u,oxblood,true)
 velvetDoor(west,1.2);velvetDoor(east,1.2);velvetDoor(north,1.4)
 for(const s of signs){
  standard(south,s*2.28)
  north.panel(s*4.29,3.677,4.594,4.97,damask)
  standard(north,s*2.531,1.12);consoleTable(north,s*4.823,2.108);vase(north,s*4.823)
  for(const side of [west,east]){
   const u=s*(side===west?1:-1),mid=u*(s>0?4.092:3.542)
   side.panel(mid,3.677,2.62,4.97,endDamask)
   standard(side,mid)
   for(const t of signs)stool(side,mid+t*1.065)
  }
 }
}
function corner({a,south,north,west,east,centre,h}){
 bay(south,0,0x686044)
 bay(west,4.338,0x686044)
 west.panel(0,3.527,3.892,4.689,a.pics[4])
 consoleTable(west,0,2.62);vase(west,0)
 for(const s of signs){
  candles(west,s*.969)
  const u=s>0?3.46:-4.09
  east.frame(u,3.53,3.496,4.68)
  east.panel(u,3.561,2.365,3.947,a.pics[s<0?10:9])
  chair(east,u,'claret',1.805)
  // The gallery entrance leaves a narrower pier next to Fløjlsgemakket.
  const v=s<0?-3.15:2.77
  north.frame(v,3.53,s<0?1.26:1.945,4.68)
  north.face(a.pics[15],v,3.29,.214,s<0?1:1.406,2.038)
  chair(north,v,'claret')
 }
 west.frame(-3.87,3.53,2.393,4.68)
 chair(west,-3.87,'claret')
 pendant(centre,0,0,h,.868)
}
function velvetFrieze(g,west,east,north,south){
 const frieze=textile(g,procession,7,1)
 for(const side of [west,east])side.face(frieze,.55*(side===west?1:-1),6.504,.166,11.86,.431)
 for(const end of [north,south])end.face(frieze,0,6.504,.166,13.54,.431)
}
function procession(c){
 wash(c,'#f3e5d1','#f7eedc','#f3e5d1')
 for(const y of [10,246])line(c,'#906025',12,0,y,256,y)
 oval(c,'#977243',128,128,33,96)
 oval(c,'#efe5cf',128,128,24,76)
 for(const s of signs){
  const x=128+69*s
  oval(c,'#966638',x,134,25,32)
  oval(c,'#95642f',x-s*17,103,13,57)
  for(const i of [-20,-10,12,23])line(c,'#966638',6,x+i,138,x+i-4*s,203,x+i-10*s,204)
  line(c,'#99683a',5,x+20*s,124,x+34*s,85,x+27*s,51,x+23*s,64)
  for(let i=0;i<8;i++)oval(c,'#c69c61',x-s*18,53+i*12,6,8)
 }
}
function gatheredSilk(c){
 wash(c,'#420613','#8f0b20','#4c050e')
 c.globalCompositeOperation='destination-out'
 oval(c,'#000',128,259,133,197)
 c.globalCompositeOperation='source-over'
 for(const s of signs)for(let i=0;i<7;i++){
  const x=128+s*(122-i*5)
  line(c,i%2?'#480311':'#82071a',10,x,256,x-s*13,142,x-s*61,28)
 }
 c.globalCompositeOperation='destination-in'
 oval(c,'#000',128,256,128,256)
}
function lathe(points){
 return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),12)
}
function materials(g,timber,block){
 const gold=new T.MeshStandardMaterial({color:0xe5b458,metalness:.4,roughness:.31})
 const halo=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:g.paint(128,128,c=>{
  const glow=c.createRadialGradient(64,64,0,64,64,64)
  glow.addColorStop(0,'#ffecb7ee');glow.addColorStop(.28,'#ffb55872');glow.addColorStop(1,'#ff9b4200')
  c.fillStyle=glow;c.fillRect(0,0,128,128)
 })})
 const urn=lathe([[.13,0],[.13,.052],[.051,.105],[.183,.28],[.174,.36],[.081,.47],[.13,.59],[0,.59]])
 const bowl=lathe([[0,0],[.17,0],[.38,.312],[.93,.783],[1,1],[0,1]])
 return {g,timber,block,daylight:daylight(g),seats:salonSeats(),carvings:salonCarvings(),pics:pictures(g),swag:textile(g,gatheredSilk,1,1),gold,halo,urn,bowl,
  band:new T.CylinderGeometry(1,1,1,12),gem:new T.OctahedronGeometry(1),
  glow:new T.MeshBasicMaterial({color:0xfff3cf,toneMapped:false}),ball:new T.SphereGeometry(1,9,6)}
}
export function buildRoyalSalons(geometry,timber,block){
 const a=materials(geometry,timber,block)
 const fit={christian,peace:fredensborg,frederik,velvet,corner}
 for(const {id,x0,x1,z0,z1,h} of royalRooms){
  if(!fit[id])continue
  const x=(x0+x1)/2
  fit[id]({a,x,h,centre:wall(a,x,(z0+z1)/2),south:wall(a,x,z0),north:wall(a,x,z1,P),
   west:wall(a,x0,-71,P/2),east:wall(a,x1,-71,-P/2)})
 }
}
