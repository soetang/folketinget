import * as T from 'three'
import {oval,line} from '../../royal/decoration.js'

// Original interpretations of the three powers. The tall ceiling fields
// have their own canvas, independent of the gallery's square studies.
const gold=['#68402d','#c38a40','#f3d288'],wine=['#472932','#923f2d','#e58b60']
const blue=['#232b36','#405973','#8ca8b1'],sage=['#32342c','#68705b','#c4c08c']
const linen=['#635348','#bba585','#ffe7b6'],umber=['#31282a','#674637','#b48557']
const flesh=['#713d30','#c28258','#ffcd92']

function wash(c,x,y,u,v,colours){
 const g=c.createLinearGradient(x,y,u,v)
 colours.forEach((colour,i)=>g.addColorStop(i/(colours.length-1),colour))
 return g
}

function shape(c,colour,x,y,...p){
 c.fillStyle=colour
 c.beginPath()
 c.moveTo(x,y)
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.fill()
}

// A bowed edge and a sharp, tapering return.
function dab(c,colour,x,y,u,v,a,b){
 c.fillStyle=colour
 c.beginPath()
 c.moveTo(x,y)
 c.quadraticCurveTo(u,v,a,b)
 c.fill()
}

function heavens(c,r,k){
 c.fillStyle=wash(c,0,0,0,510,[
  ['#353b4b','#79909b','#f4ddac','#69777a','#504133','#291f22'],
  ['#6c5345','#c6a579','#ecd3a5','#af8d6a','#554338','#342d29'],
  ['#403845','#9e8273','#ffe8b7','#8c8169','#544235','#302329']
 ][k])
 c.fillRect(0,0,300,510)
 const light=c.createRadialGradient(139,155,8,139,145,143)
 light.addColorStop(0,'#fff0c8db')
 light.addColorStop(1,'#ffe4b700')
 c.fillStyle=light
 c.fillRect(0,0,300,300)
 for(let i=0;i<18;i++){
  const x=i%2?r()*94:300-r()*94,y=30+r()*187
  for(let j=0;j<20;j++){
   const u=x+r()*100-50,v=y-(u-x)*.24+r()*19
   oval(c,j<9?'#3f374434':'#ffe6b827',u,v-j,6+r()*43,2+r()*13,-.24)
  }
 }
 for(let i=0;i<24;i++)dab(c,'#fff7d332',137,129,r()*300,245,r()*400-50,315)
}

function coast(c,r){
 for(let i=0;i<4;i++){
  const y=243+i*29
  shape(c,['#696966','#50595b','#404645','#363332'][i],
   0,y-33,49,y-29,81,y-11,120,y-6,184,y-13,254,y-48,300,y-62,300,y+22,0,y+29)
  for(let j=0;j<70;j++){
   const x=r()*300,h=y+26-r()*19
   oval(c,j%3?'#29354046':'#eec78d8c',x,h,3+r()*24,.3+r()*2,-.05)
  }
 }
 for(let i=0;i<22;i++){
  const x=22+r()*237,y=271+Math.sin(x*.06)*9,h=r()*16+7
  shape(c,'#393636',x-6,y,x-5,y-h,x,y-h-5,x+6,y-h,x+5,y)
  shape(c,'#c49d6e',x-5,y,x-5,y-h,x+1,y-h,x+1,y)
 }
 line(c,'#433634',2,225,270,225,208)
 shape(c,linen[1],224,219,223,255,194,258)
 dab(c,linen[2],224,219,203,237,194,258)
}

function portico(c){
 for(const x of [18,62,220,264]){
  const y=88+Math.abs(x-140)*.36
  c.fillStyle=wash(c,x,0,x+23,0,['#493332','#9d7954','#e5c290','#8e6949','#443332'])
  c.fillRect(x,y,23,240)
  for(let i=0;i<6;i++)line(c,'#432d254f',1,x+4*i,y,x+4*i,335)
  for(let i=0;i<4;i++){
   c.fillStyle=i%2?'#584132':'#b68c60'
   c.fillRect(x-9+i*2,y+i*5,41-i*4,5)
  }
 }
 shape(c,umber[0],0,131,150,71,300,131,300,151,150,99,0,151)
 line(c,gold[2],3,0,131,150,71,300,131)
 for(let i=0;i<5;i++){
  c.fillStyle=wash(c,0,322+i*26,0,348+i*26,['#ac8c68','#6b503d','#392e2d'])
  c.fillRect(0,322+i*26,300,26)
 }
}

function profile(c,r){
 const hair=[umber[0],umber[1],gold[0],linen[0]][Math.floor(r()*4)]
 shape(c,flesh[0],-8,-2,7,3,6,20,-11,15)
 oval(c,hair,-3,-4,12,14,-.3)
 shape(c,wash(c,-5,2,10,-3,flesh),-7,-3,3,-14,10,-8,10,-3,14,2,11,3,9,10,5,11,-4,6)
 dab(c,flesh[2],1,-8,7,-13,10,-6)
 dab(c,flesh[2],1,1,7,-2,9,6)
 line(c,'#48272a',1.6,4,-3,9,-2)
 line(c,'#8e4839',1.2,7,6,11,5)
 oval(c,flesh[1],-5,0,2.4,3.8)
 for(let i=0;i<13;i++){
  const a=i*.29
  oval(c,hair,-3-10*Math.sin(a),11*Math.cos(a)-5,2+r()*4,2+r()*3)
  dab(c,'#e5b16c6b',-16+i*1.5,4-i*1.9,-12+i*1.5,-i*2,-8+i*1.5,4-i*1.9)
 }
}

function gown(c,p,bend){
 const [shade,mid,high]=p,x=bend?32:-12
 shape(c,wash(c,-26,40,22,57,[shade,mid,high,mid,shade]),
  -30,22,-9,12,11,16,24,29,17,51,x+25,86,x+13,113,x+28,145,
  x+8,141,x-14,151,x-45,135,x-28,85,-19,52)
 dab(c,shade,-27,24,16,61,x-39,138)
 dab(c,mid,-19,20,-4,69,x-43,133)
 dab(c,high,-11,16,-7,51,x-27,89)
 dab(c,shade,-20,51,21,68,x+22,85)
 dab(c,high,-11,59,x+25,63,x+23,88)
 dab(c,mid,x+23,86,x-8,103,x+17,143)
 dab(c,high,x+18,86,x-3,99,x+10,140)
 dab(c,shade,x-16,82,x-29,124,x+5,144)
 for(let j=0;j<5;j++){
  const y=18+j*4
  dab(c,j%2?'#261c2050':'#fff0b653',-22,y,-8,y+18,18,y+12+j*2)
  dab(c,'#fff0b640',-18+j*4,59,x-16+j*6,84,x-40+j*10,133)
 }
 line(c,'#dfb778ac',1.6,x-39,134,x-14,146,x+8,138,x+24,142)
}

function reach(c,p,u,v){
 const x=u*.66+6,y=v*.65+22
 line(c,flesh[0],10,x,y,u,v)
 line(c,wash(c,x-4,y,x+5,y-3,flesh),8,x,y,u,v)
 oval(c,flesh[1],u,v,7,4,-.54)
 dab(c,flesh[2],x-3,y,(x+u)/2-4,(y+v)/2-5,u,v-3)
 shape(c,wash(c,12,19,17,43,[p[2],p[1],p[0]]),7,17,25,18,x+7,y-6,x-5,y+11,8,37)
 dab(c,p[2],11,18,24,13,x+5,y-4)
 line(c,gold[2],1.6,x+6,y-5,x-4,y+9)
}

function player(c,r,x,y,size,tilt,p,u,v,bend=false){
 c.save()
 c.translate(x,y)
 c.rotate(tilt)
 c.scale(size,Math.abs(size))
 gown(c,p,bend)
 c.save()
 c.rotate(v*.009-.12)
 profile(c,r)
 c.restore()
 dab(c,linen[2],-15,11,-3,26,13,15)
 reach(c,p,u,v)
 c.restore()
}

function assembly(c,r,y){
 c.globalAlpha=.74
 for(let i=0;i<13;i++){
  const x=15+i*22
  player(c,r,x,y+r()*30-34*Math.abs(x-150)/150,(x<150?1:-1)*(.35+r()*.24),
   r()*.48-.24,[blue,umber,sage,wine,linen][i%5],37,r()*58-14,true)
 }
 c.globalAlpha=1
}

function finish(c,r){
 for(let i=0;i<5300;i++){
  const x=r()*300,y=r()*510
  dab(c,i%2?'#ffc88635':'#2e202734',x,y,x+r()*11,y-6,x+1+r()*17,y-r()*6)
 }
 const shade=c.createRadialGradient(150,230,62,150,252,268)
 shade.addColorStop(0,'#efb6760c')
 shade.addColorStop(1,'#2219219c')
 c.fillStyle=shade
 c.fillRect(0,0,300,510)
}

export function allegories(g){
 let seed=959
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const atlas=g.paint(900,510,c=>{
  for(let k=0;k<3;k++){
   c.save()
   c.translate(k*300,0)
   c.beginPath()
   c.rect(0,0,300,510)
   c.clip()
   if(k===2){
    c.translate(300,510)
    c.rotate(Math.PI)
   }
   heavens(c,r,k)
   if(k===2)portico(c)
   if(k===0)coast(c,r)
   tableau(c,r,k)
   finish(c,r)
   c.restore()
  }
 })
 atlas.anisotropy=4
 return [0,1,2].map(k=>{
  const map=atlas.clone()
  map.repeat.set(294/900,504/510)
  map.offset.set((300*k+3)/900,3/510)
  return new T.MeshStandardMaterial({map,roughness:.64})
 })
}

// Scumbled banks of colour veil the hems and separate the planes.
function bank(c,r,x,y,w,slope,p){
 for(let i=0;i<130;i++){
  const d=(r()-.5)*w,u=x+d,v=y+d*slope+Math.sin(d*.086)*6+r()*30
  oval(c,p[i%3]+'46',u,v,7+r()*28,3+r()*11,slope)
  dab(c,'#ffe7b82a',u-19,v,u,v-15,u+24,v+32*slope)
 }
}

function dominion(c,r){
 // Swept mantle above the harbour and the city.
 shape(c,wash(c,72,136,135,205,wine),145,153,100,119,63,122,16,167,61,154,107,204,147,195)
 dab(c,wine[0],141,151,65,112,26,164)
 dab(c,wine[1],143,154,85,138,77,184)
 dab(c,wine[2],28,156,78,87,139,157)
 player(c,r,92,155,.66,.68,linen,36,-19)
 player(c,r,189,179,-.71,-.79,blue,37,8,true)
 player(c,r,144,122,1.04,-.23,gold,49,-18)
 line(c,umber[0],3,190,102,210,210)
 line(c,gold[2],1.6,191,102,211,210)
 oval(c,gold[1],190,100,6,6)
 oval(c,gold[2],188,98,2,2)
 bank(c,r,137,236,163,-.18,linen)
 assembly(c,r,323)
 player(c,r,54,296,.93,.21,blue,48,9,true)
 player(c,r,239,276,-.95,-.31,wine,48,-17)
 player(c,r,126,361,1.07,.57,umber,31,-12,true)
 player(c,r,185,334,-.83,-.46,sage,42,-7,true)
 bank(c,r,162,454,270,-.24,umber)
}

function charter(c,r){
 // A gathered canopy recedes behind the standing speaker.
 for(const side of [1,-1]){
  c.save()
  c.translate(side===1?0:300,0)
  c.scale(side,1)
  shape(c,wash(c,0,0,132,90,umber),0,0,172,0,113,67,48,105,24,248,0,250)
  for(let i=0;i<8;i++){
   const x=17+i*17
   dab(c,i%2?'#eabd7770':'#221d2580',x,0,x+6,63,28,102)
   dab(c,'#301e224a',28,102,x*.5,206,11,245)
  }
  line(c,gold[1],3,14,103,48,110)
  c.restore()
 }
 bank(c,r,151,154,274,-.14,linen)
 assembly(c,r,186)
 player(c,r,137,112,1.22,-.11,wine,49,-6)
 player(c,r,202,165,-.88,-.22,sage,48,3,true)
 player(c,r,82,175,.94,.13,linen,48,24)
 const paper=wash(c,99,198,200,228,['#523428','#956638','#604333','#be915c'])
 shape(c,paper,93,191,182,204,205,256,110,249)
 line(c,gold[2],3,90,189,182,202,186,199)
 for(let i=0;i<6;i++)line(c,'#392b237d',1,114+i*3,203+i*6,171+i*3,212+i*6)
 player(c,r,47,242,.85,.39,umber,54,3,true)
 player(c,r,225,249,-1.02,-.31,wine,49,13,true)
 shape(c,wash(c,0,295,0,377,umber),26,283,265,299,249,352,46,338)
 line(c,gold[1],5,25,281,265,297)
 player(c,r,98,269,1.17,.41,blue,60,-11,true)
 player(c,r,204,291,-1.12,-.55,gold,56,-17,true)
 player(c,r,153,324,-.73,.08,linen,42,20,true)
 for(let i=0;i<8;i++){
  const x=58+i*5
  dab(c,i%2?linen[1]:wine[0],x,361,x-17,381,x-2,427)
 }
 bank(c,r,159,418,205,.08,umber)
}

function justice(c,r){
 assembly(c,r,268)
 player(c,r,130,146,1.28,.13,linen,49,-8,true)
 // The balance hangs from the extended hand.
 line(c,umber[0],2,194,144,194,158,156,162,236,154)
 for(const x of [156,236]){
  const y=x===156?162:154
  line(c,umber[1],1,x-16,y+40,x,y,x+16,y+40)
  dab(c,gold[0],x-16,y+40,x,y+67,x+16,y+40)
  dab(c,gold[2],x-16,y+40,x,y+52,x+16,y+40)
 }
 player(c,r,75,223,.98,.18,wine,38,12)
 player(c,r,235,265,-.86,-.33,blue,47,-7)
 bank(c,r,146,325,246,-.11,sage)
 player(c,r,156,348,.72,.68,umber,47,-13,true)
 player(c,r,93,327,.98,.49,gold,55,-4,true)
 player(c,r,203,320,-1.13,-.32,wine,43,9,true)
 bank(c,r,140,453,264,.19,umber)
}

function tableau(c,r,k){
 const scene=[dominion,charter,justice][k]
 scene(c,r)
}
