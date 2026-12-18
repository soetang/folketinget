import {hallFields} from '../../royal/hall-doors.js'
import * as T from 'three'
import {royalFloor} from '../../royal/plan.js'

// One cartoon per hanging. Draw in a 420 x 300 field, then work outwards
// through the portrait frieze, armorial corners and narrow bound edge.
const ink='#20192a',wine='#681932',red='#c42932',orange='#e06431',rose='#cb6b79'
const flax='#ffe9ba',gold='#ecb443',brass='#a86c32',umber='#643b31',pearl='#f6eadb'
const blue='#244672',sky='#78a8c7',jade='#2b756b',moss='#799146',violet='#745187'
const coats=[wine,red,blue,ink,jade,orange,violet,rose,sky,brass]
const faces=[flax,'#e3a675','#d38662','#f5cca0','#c98455']
const tau=2*Math.PI

function loom(c,seed){
 function random(){
  seed=Math.imul(seed,1664525)+1013904223|0
  return (seed>>>0)/4294967296
 }
 const pick=a=>a[Math.floor(random()*a.length)]
 function path(v){
  c.beginPath()
  c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 }
 function shape(color,...v){
  path(v)
  c.closePath()
  c.fillStyle=color
  c.fill()
  c.strokeStyle=ink
  c.lineWidth=.8
  c.stroke()
 }
 function thread(color,width,...v){
  path(v)
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke()
 }
 function oval(color,x,y,a,b=a,angle=0){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,a,b,angle,0,tau)
  c.fill()
 }
 function rect(color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
 }
 function at(x,y,s,draw,flip=1,angle=0){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(s*flip,s)
  draw()
  c.restore()
 }
 return {random,pick,shape,thread,oval,rect,at}
}

function crown({shape,thread,oval}){
 shape(gold,-14,-13,-18,-29,-9,-22,-5,-31,1,-22,9,-31,10,-22,17,-28,13,-13)
 thread(brass,2,-14,-17,13,-17)
 for(let i=-1;i<=1;i++)oval(i?pearl:red,i*10,-19,2)
}

// Broken profiles with a lit cheek, swept hair and a single stitched eye.
function head(b,x,y,s,flip,regal=false){
 const {at,oval,shape,thread,pick,random}=b
 const hair=pick([umber,ink,brass,pearl,'#774335']),skin=pick(faces)
 at(x,y,s,()=>{
  oval(ink,-2,0,16,20)
  shape(skin,-9,11,-14,-7,-7,-17,10,-14,12,-4,17,3,12,4,10,14,2,17,-4,15,-5,22,-13,20)
  shape(hair,-9,12,-17,4,-18,-11,-10,-20,5,-21,14,-13,1,-11,-8,-4)
  thread(brass,1,-15,-4,-10,-12,-2,-16)
  oval(rose,-7,4,4,5)
  oval(flax,-7,4,2,3)
  thread(ink,1.3,1,-5,7,-7,11,-5)
  oval(pearl,6,-2,4,2)
  oval(ink,8,-2,1.8)
  thread(umber,1.4,10,-1,12,3,8,4)
  thread(wine,1.5,4,8,11,7)
  if(random()<.36)shape(hair,-6,6,3,11,11,10,7,23,-4,17)
  if(regal)crown(b)
 },flip)
}

function doublet({shape,thread},color,lining){
 shape(ink,-20,84,20,85,11,113,17,155,27,163,6,164,-1,125,-14,155,-7,163,-31,163,-16,113)
 shape(lining,-20,83,-7,91,-11,123,-26,150,-23,127)
 shape(color,-11,11,12,11,23,26,13,64,25,97,5,92,-2,81,-9,98,-29,105,-19,65,-28,29)
 thread(gold,2,-25,99,-12,94,-1,77,8,89,22,93)
 thread(lining,4,-17,20,13,61)
 thread(flax,1,6,100,12,148)
}

function courtier(b,x,y,s,color,flip=1,regal=false){
 const {shape,thread,at,oval,pick,random}=b
 const lining=pick([sky,rose,gold,jade,red]),sleeve=30+random()*35
 at(x,y,s,()=>{
  if(color===blue||color===ink||s<.65&&sleeve<48)doublet(b,color,lining)
  else{
   shape(ink,-13,133,14,132,17,158,26,164,5,164,1,145,-3,164,-22,164,-14,156)
   shape(color,-11,11,12,11,23,26,13,64,32,144,14,151,-37,145,-19,65,-28,29)
   shape(lining,-20,58,-4,80,-13,142,-33,144)
   thread(flax,2,-18,24,-3,65,21,145)
   thread(ink,2,-12,74,-22,137,-12,131,-4,89)
   thread(gold,2,-35,140,11,146,29,141)
   for(let j=0;j<6;j++)thread(brass,1,4+j*3,127,7+j*3,138)
  }
  thread(gold,3,-19,64,14,61)
  shape(pearl,-15,11,14,8,4,33)
  head(b,0,0,.76,1,regal)
  shape(color,-19,18,-31,24,-27,61,-17,70,10,54,6,45,-15,51)
  thread(lining,4,-24,24,-22,57,4,50)
  shape(color,15,20,25,24,27,51,43,sleeve,47,sleeve+9,24,67,16,61)
  oval(flax,46,sleeve,5,8,.35)
  oval(flax,10,48,8,4,-.5)
  for(let j=0;j<5;j++)oval(gold,6,33+5*j,1.6)
 },flip,s<.8?(sleeve-47)*.008:0)
}

function procession(b,x,y,n,s){
 for(let j=0;j<n;j++){
  const h=s*(.76+b.random()*.42)
  courtier(b,x+41*s*j,y-161*h,h,b.pick(coats),j<n/2?1:-1)
 }
}

function sun({thread,oval},x,y,r){
 for(let i=0;i<48;i++){
  const a=i*tau/48,t=r*(i%2?1.42:1.75)
  thread(i%3?gold:flax,2,x,y,x+t*Math.sin(a),y+t*Math.cos(a))
 }
 oval(wine,x,y,r+2)
 oval(orange,x,y,r)
 oval(gold,x,y,r*.85)
 oval(flax,x-2,y-2,r*.57)
}

function hills(b,ground){
 const {random,shape,oval,pick,thread}=b
 for(let j=0;j<16;j++){
  const x=random()*420,y=random()*118
  for(let k=0;k<6;k++)oval(k%2?'#ffebc98e':'#f5cbba72',x+k*9,y+random()*8,14+random()*20,4+random()*7)
 }
 for(let j=0;j<4;j++){
  const v=[]
  for(let i=-1;i<17;i++)v.push(i*30,115+j*35+27*Math.sin(i*.62+j)+random()*20)
  shape(ground[j],...v,460,310,-40,310)
 }
 for(let j=0;j<480;j++){
  const x=random()*420,y=143+random()*160
  thread(pick([flax,gold,sky,jade,ink,rose]),.4+random(),x,y,x+random()*14,y+random()*2)
 }
}

function town({random,pick,rect,shape,thread},x,y,n,s,industrial=false){
 for(let i=0;i<n;i++){
  const w=(13+random()*19)*s,h=(16+random()*30)*s,t=y-h
  rect(pick([flax,brass,rose,pearl,red,sky]),x,t,w,h)
  shape(pick([red,umber,blue,ink]),x-1,t,x+w*.42,t-w*.62,x+w,t)
  thread(ink,1,x,t,x,y,x+w,y)
  for(let r=t+4*s;r<y-3*s;r+=8*s)
   for(let q=x+2*s;q<x+w-3*s;q+=6*s)rect(ink,q,r,3*s,5*s)
  if(i%4===0){
   const top=t-s*(40+random()*55)
   rect(industrial?wine:flax,x,top,s*7,t-top)
   if(!industrial)shape(jade,x-s,top,x+4*s,top-s*31,x+8*s,top)
   thread(ink,1,x,top,x,t)
  }
  x+=w
 }
}

function flag({thread,shape},x,y,s){
 thread(ink,2*s,x,y,x,y+142*s)
 shape(red,x,y,x+40*s,y+4*s,x+86*s,y-9*s,x+81*s,y+39*s,x+39*s,y+50*s,x,y+46*s)
 thread(pearl,6*s,x,y+23*s,x+41*s,y+27*s,x+83*s,y+15*s)
 thread(pearl,6*s,x+28*s,y+3*s,x+28*s,y+48*s)
}

function ship(b,x,y,s,flip){
 const {at,shape,thread,oval,pick}=b
 at(x,y,s,()=>{
  thread(ink,5,0,0,0,-122)
  thread(flax,1,-92,-14,0,-115,88,-12)
  shape(red,-57,-104,46,-113,61,-38,-47,-30,-41,-68)
  for(let i=0;i<5;i++){
   const k=i*20-46
   shape(i%2?flax:gold,k,-104-i*2,k+9,-105-i*2,k+21,-35-i*2,k+11,-34-i*2,k+10,-69)
  }
  thread(wine,2,-58,-103,47,-114)
  shape(umber,-104,-28,-70,-13,54,-10,91,-25,92,-52,105,-58,113,-48,98,-47,94,-16,67,9,-70,8)
  thread(gold,3,-96,-19,-65,2,55,3,89,-17)
  for(let j=-6;j<=6;j++){
   thread(ink,2,j*11,-10,j*11-21,18)
   oval(ink,j*11,-11,6)
   oval(pick([red,blue,gold,flax]),j*11,-11,5)
   oval(brass,j*11,-11,2)
  }
 },flip)
}

function tree(b,x,y,s,autumn=false){
 const {at,shape,thread,oval,pick,random}=b
 const leaves=autumn?[brass,gold,orange,flax,wine]:[ink,jade,moss,blue,gold]
 at(x,y,s,()=>{
  shape(umber,-52,1,-12,-13,-6,-114,-24,-165,-5,-153,6,-190,13,-117,7,-23,41,3,0,-6)
  thread(gold,2,-31,-4,-6,-16,2,-123,-14,-151)
  for(let i=-6;i<=6;i++){
   const a=i*21,t=-224+Math.abs(i)*8-random()*26
   thread(ink,6,0,-108,a*.6,-156,a,t)
   thread(brass,2,0,-109,a*.6,-156,a,t)
   for(let j=0;j<42;j++){
    const u=a+random()*56-28,v=t+random()*50-30
    oval(pick(leaves),u,v,3+random()*7,2+random()*3,random()*2-1)
   }
  }
 })
}

function sanctuary(b,x,y,s){
 const {at,rect,thread,shape,oval}=b
 at(x,y,s,()=>{
  rect(flax,-78,-82,156,82)
  shape(wine,-78,-82,0,-147,78,-82)
  for(const k of [-67,67]){
   rect(red,k-15,-147,30,147)
   shape(jade,k-21,-145,k,-222,k+21,-145)
   thread(gold,2,k,-234,k,-214)
   thread(gold,2,k-7,-226,k+7,-226)
   for(let a=-9;a<14;a+=7)rect(ink,k+a,-132,4,26)
   for(let j=0;j<8;j++)rect(brass,k-15,-96+j*12,30,2)
  }
  oval(blue,0,-85,28)
  for(let i=0;i<12;i++){
   const a=tau*i/12
   oval(i%2?rose:gold,17*Math.cos(a),-85+17*Math.sin(a),4,7,a-1.57)
  }
  oval(gold,0,-85,8)
  for(let j=-1;j<2;j++){
   oval(ink,j*31,-35,12,18)
   rect(ink,j*31-12,-36,24,36)
  }
 })
}

function book({shape,thread,rect},x,y){
 rect(wine,x-68,y-4,136,84)
 for(const d of [-1,1]){
  const t=x+63*d
  shape(flax,x,y+5,t,y-8,t,y+64,x,y+77)
  for(let i=0;i<9;i++)thread(i?umber:red,i?1:3,x+7*d,y+12+i*6,t-5*d,y+2+i*6)
 }
}

function wheel({oval,thread},x,y,r){
 oval(ink,x,y,r)
 oval(red,x,y,r-3)
 oval(blue,x,y,r-5)
 for(let j=0;j<12;j++){
  const a=j*tau/12
  thread(flax,1.3,x,y,x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5))
 }
 oval(gold,x,y,4)
}

function engine(b,x,y){
 const {rect,oval,random,pick}=b
 for(let j=0;j<48;j++)
  oval(pick([pearl,sky,ink,violet]),x+150-j*4+random()*15,y-80-j*.9+random()*18,8+random()*10,8)
 rect(ink,x,y-64,55,64)
 rect(gold,x+8,y-57,16,20)
 rect(sky,x+31,y-57,16,20)
 rect(ink,x+45,y-37,133,37)
 rect(wine,x+141,y-69,18,51)
 rect(ink,x+135,y-74,30,8)
 rect(brass,x+51,y-31,120,4)
 rect(red,x,y-6,184,6)
 for(let j=0;j<4;j++)wheel(b,x+24+42*j,y,20)
 b.thread(pearl,3,x+20,y+8,x+108,y+8,x+140,y-5)
}

function voyage(b){
 sun(b,320,69,39)
 town(b,5,133,17,.67)
 const fleet=[[309,168,.8,-1],[132,224,1.3,1],[265,280,.72,1]]
 for(const vessel of fleet)ship(b,...vessel)
 courtier(b,366,93,1.2,wine,-1,true)
 procession(b,0,298,8,.52)
}

function church(b){
 town(b,0,188,23,1)
 sun(b,200,79,56)
 sanctuary(b,200,221,.91)
 procession(b,0,255,22,.51)
 courtier(b,72,65,1.37,blue,1,true)
 courtier(b,342,80,1.28,flax,-1)
 book(b,205,216)
}

function union(b){
 town(b,-10,150,25,.85)
 ship(b,65,170,.62,1)
 ship(b,354,190,.65,-1)
 flag(b,36,24,1.21)
 flag(b,268,16,1.55)
 procession(b,-5,290,24,.46)
 sun(b,206,62,47)
 for(const i of [-1,1])courtier(b,208+i*98,110,1.09,i===1?red:jade,-i,true)
 courtier(b,208,60,1.41,blue,1,true)
}

function reformation(b){
 sanctuary(b,80,177,.79)
 town(b,155,134,15,.88)
 procession(b,0,205,20,.54)
 courtier(b,316,61,1.43,ink,-1)
 courtier(b,67,125,1,wine)
 book(b,169,149)
 procession(b,107,307,10,.47)
}

function court(b){
 sun(b,201,87,74)
 town(b,-4,179,24,1.08)
 for(const i of [-1,1]){
  tree(b,206+i*185,237,.89,true)
  procession(b,146+i*137,268,6,.63)
  courtier(b,204+i*51,54,1.46,i===1?wine:blue,-i,true)
 }
 b.at(208,79,2,()=>crown(b))
}

function harbours(b){
 sun(b,110,66,33)
 town(b,0,151,27,1.03)
 flag(b,161,9,1.1)
 ship(b,277,187,.89,1)
 ship(b,137,261,1.07,-1)
 courtier(b,362,59,1.45,jade,-1,true)
 procession(b,232,306,9,.5)
}

function enlightenment(b){
 town(b,0,178,27,.91)
 tree(b,212,282,1.28,true)
 for(let j=-3;j<=3;j++){
  b.oval(ink,210+j*54,45+5*j*j,19,23)
  head(b,210+j*54,45+5*j*j,.86,j>0?-1:1,true)
 }
 procession(b,8,293,13,.83)
 book(b,204,217)
}

function industry(b){
 sun(b,315,41,33)
 town(b,-5,134,23,.85,true)
 flag(b,7,69,1.12)
 procession(b,100,219,16,.47)
 engine(b,168,173)
 courtier(b,60,114,1.06,blue)
 wheel(b,344,248,56)
 procession(b,92,301,13,.49)
}

function garden(b){
 sun(b,66,48,36)
 town(b,30,154,22,.67)
 tree(b,214,287,1.19)
 for(let j=0;j<95;j++){
  const x=b.random()*420,y=239+61*b.random()
  b.thread(moss,2,x,y,x+6,y-16)
  b.oval(b.pick([red,flax,orange,rose]),x+6,y-16,3,5)
 }
 courtier(b,142,78,1.26,red,1,true)
 courtier(b,281,85,1.21,blue,-1)
 b.thread(flax,7,199,147,211,149,225,139)
 b.oval(red,209,139,10)
 b.oval(moss,215,129,8,3,-.6)
}

function modern(b){
 town(b,-5,107,28,.76,true)
 b.shape(ink,0,20,150,124,297,138,420,53,420,93,317,173,110,151,0,64)
 flag(b,20,10,1.2)
 procession(b,151,131,12,.54)
 engine(b,236,206)
 wheel(b,101,168,43)
 procession(b,4,247,11,.48)
 for(let j=0;j<4;j++)courtier(b,250+j*33,65+j*6,.62,b.pick(coats),-1)
 b.shape(wine,0,244,154,197,269,282,420,219,420,300,0,300)
 procession(b,0,303,18,.62)
}

function future(b){
 sun(b,217,72,44)
 town(b,277,171,15,1.12)
 tree(b,376,217,.78,true)
 tree(b,60,258,1.13)
 for(let i=0;i<24;i++){
  const x=95+b.random()*262,y=b.random()*100
  b.thread(ink,2,x-11,y-4,x,y+3,x+12,y-5)
  b.thread(flax,1,x-10,y-5,x,y+1,x+12,y-7)
 }
 for(let j=0;j<70;j++)
  b.oval(b.pick([wine,red,flax,umber,jade]),b.random()*420,255+b.random()*56,6+b.random()*22,8,b.random()-.5)
 ship(b,204,222,.46,-1)
}

function assembly(b){
 town(b,0,145,22,1.1)
 flag(b,240,13,1.9)
 tree(b,32,220,.94)
 procession(b,0,217,23,.44)
 courtier(b,134,54,1.26,ink)
 courtier(b,270,77,1.1,blue,-1,true)
 book(b,206,183)
 procession(b,0,308,27,.4)
}

function dynasty(b){
 town(b,0,163,26,.88)
 tree(b,293,236,.93)
 procession(b,6,229,18,.61)
 for(let i=0;i<5;i++)courtier(b,52+i*69,44+24*Math.sin(i),1.04,b.pick(coats),i<3?1:-1,true)
 procession(b,0,297,26,.42)
}

function border(b,index){
 const {rect,thread,oval,pick}=b
 const ground=[wine,blue,umber,ink][index%4]
 rect(brass,-46,-42,512,384)
 rect(gold,-38,-34,496,368)
 rect(ground,-35,-31,490,362)
 for(let i=0;i<20;i++){
  const x=10.5+21*i
  for(const y of [-16,316]){
   rect(pick(coats),x-10,y-13,20,26)
   for(const s of [-1,1]){
    thread(flax,1,x+s*9,y-12,x+s*6,y-9,x+s*9,y-5)
    oval(gold,x+s*8,y+10,1.6,2)
   }
   oval(ink,x,y,10,13)
   head(b,x,y,.54,(i+index)%3?1:-1,y<0&&i%3===0)
   thread(gold,1,x-10,y-14,x-10,y+14)
  }
 }
 sideBands(b)
 thread(gold,2,-1,-1,421,-1,421,301,-1,301,-1,-1)
}

function sideBands({shape,thread,oval,pick}){
 for(const x of [-18,438]){
  for(let j=0;j<12;j++){
   const y=12+j*25
   shape(j%2?jade:wine,x-14,y,x,y-16,x+14,y,x,y+16)
   thread(gold,1,x-11,y-1,x,y+13,x+11,y-1)
   thread(flax,1,x-11,y,x,y-13,x+11,y)
   for(const s of [-1,1])oval(gold,x+s*11,y-10,2,2)
   oval(pick([orange,rose,sky,gold]),x,y,7,9)
   thread(flax,1,x-6,y,x+6,y,x,y-6,x,y+6)
   oval(ink,x,y,2)
  }
  for(const y of [-15,315]){
   shape(flax,x-20,y,x,y-19,x+20,y,x,y+19)
   shape(red,x-12,y-8,x+12,y-8,x+9,y+6,x,y+13,x-9,y+6)
   thread(gold,3,x-10,y,x+10,y)
   thread(gold,3,x,y-8,x,y+11)
  }
 }
}

const coast=[jade,sky,blue,ink],land=[violet,moss,brass,wine]
const studies=[
 [church,blue,land],[union,sky,coast],[reformation,rose,land],
 [harbours,sky,coast],[court,wine,land],[enlightenment,blue,land],
 [assembly,flax,land],[industry,rose,coast],[garden,sky,[blue,jade,moss,ink]],
 [voyage,blue,coast],[dynasty,rose,land],[modern,violet,land],[future,blue,coast]
]

// The broad fields carry a continuous border around several episodes.
// Keep the original cartoons and seeds, including both pairs on the ends.
const panels=[[0,1],[2],[3,4,5],[6],[7,8],[9],[10],[11],[12]]

function episode(c,index,x,y,width,height){
 const [scene,skyColor,terrain]=studies[index]
 const b=loom(c,index*5581+171)
 c.save()
 c.translate(x,y)
 c.scale(width/420,height/300)
 c.beginPath()
 c.rect(0,0,420,300)
 c.clip()
 b.rect(skyColor,0,0,420,300)
 hills(b,terrain)
 scene(b)
 c.restore()
}

function cartoon(c,panel,tile){
 const index=panel[0]
 const b=loom(c,index*5581+171)
 c.save()
 c.translate(tile%3*512+46,Math.floor(tile/3)*384+42)
 border(b,index)
 if(panel.length===3){
  episode(c,panel[0],0,0,158,150)
  episode(c,panel[1],158,0,262,300)
  episode(c,panel[2],0,150,158,150)
 }else{
  const width=420/panel.length
  panel.forEach((id,j)=>episode(c,id,j*width,0,width,300))
 }
 // Alternating thread light over both the picture and the woven border.
 for(let x=-38;x<458;x+=2)b.rect('#220d2a22',x,-34,1,368)
 for(let y=-34;y<334;y+=3)b.rect('#ffe5a81c',-38,y,496,1)
 c.restore()
}

function atlas(c){
 c.fillStyle=brass
 c.fillRect(0,0,1536,1152)
 panels.forEach((panel,i)=>cartoon(c,panel,i))
}

function hanging(i){
 if(i<hallFields.length){
  const {offset,width}=hallFields[i]
  return [-45.6,-45.4+offset,width,1,0]
 }
 i=panels[i][0]
 return [-38.6+(i%2?1:-1)*4.19,i<11?-65.4:-25.4,4.54,0,i<11?1:-1]
}

// The hem hangs slightly proud of its support. Keep the four corners
// independent per cloth, including the eight-texel guard around each tile.
function drape({position,uv,indices},i){
 const [x,z,width,nx,nz]=hanging(i)
 const start=position.length/3
 for(let row=0;row<=6;row++){
  const v=row/6
  for(let col=0;col<=48;col++){
   const u=col/48,t=(u-.5)*width
   const depth=.194+(.016-.009*v)*Math.sin(39*u+panels[i][0]+v)+.005*Math.sin(91*u)
   position.push(x+nz*t+nx*depth,royalFloor+1.05+v*3.05,z-nx*t+nz*depth)
   uv.push((i%3*512+8+496*u)/1536,1-(Math.floor(i/3)*384+8+368*(1-v))/1152)
   const k=start+row*49+col
   if(row<6&&col<48)indices.push(k,k+1,k+49,k+49,k+1,k+50)
  }
 }
}

export function buildTapestries(geometry){
 const map=geometry.paint(1536,1152,atlas)
 map.anisotropy=8
 const cloth=new T.MeshStandardMaterial({map,roughness:.96})
 const mesh={position:[],uv:[],indices:[]}
 for(let i=0;i<panels.length;i++){
  drape(mesh,i)
  const [x,z,width,nx,nz]=hanging(i)
  geometry.box(0x56352a,x+.145*nx,royalFloor+2.575,z+.145*nz,width,3.05,.05,nx*Math.PI/2)
 }
 const g=geometry.texturedTriangles(mesh.position,mesh.uv,mesh.indices)
 geometry.obj(g,cloth,0,0,0,1,1,1)
}
