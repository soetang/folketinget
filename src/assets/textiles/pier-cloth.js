// Narrow court hangings, in cloth proportions.
import {line,oval} from '../../royal/decoration.js'

const navy='#181827',gold='#e7ae54',flax='#f4ddbb',rose='#df95a2'
const madder='#a3332d',sea='#2c736b',blue='#718bac',plum='#713e54'

function patch(c,ink,x,y,w,h){
 c.fillStyle=ink
 c.fillRect(x,y,w,h)
}

function cut(c,ink,...points){
 c.beginPath()
 c.moveTo(points[0],points[1])
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.fillStyle=ink
 c.fill()
}

function jewel(c,x,y,r,color){
 oval(c,gold,x,y,r,r)
 oval(c,color,x,y,r*.76,r*.76)
 oval(c,flax,x-r*.24,y-r*.25,r*.21,r*.17)
}

function crown(c,y){
 oval(c,madder,50,y,14,7)
 for(let i=-2;i<=2;i++){
  const h=y-7+Math.abs(i)*2
  line(c,gold,2,50,h,50+i*6,h-2,50+i*5,y+4)
  jewel(c,50+i*5,y+4,1.9,i%2?sea:rose)
 }
 line(c,flax,1,39,y+6,61,y+6)
 jewel(c,50,y-9,3,blue)
 line(c,gold,1,50,y-11,50,y-16)
 line(c,gold,1,48,y-14,52,y-14)
}

function regalia(c,orb){
 for(const s of [-1,1]){
  const ends=[50-s*37,230,50+s*36,112]
  line(c,flax,5,...ends)
  line(c,s<0?madder:gold,3.8,...ends)
  for(let j=-5;j<=5;j++)jewel(c,50+s*6*j,171-9.7*j,1.45,j%2?sea:madder)
  line(c,gold,3,50+s*27,111,50+s*40,119)
  jewel(c,50+s*36,110,4,plum)
  jewel(c,50-s*37,230,3,sea)
 }
 crown(c,148)
 jewel(c,50,198,7,madder)
 oval(c,flax,50,170,23,23)
 oval(c,orb,50,170,22,22)
}

function heraldry(c){
 for(let j=0;j<20;j++){
  const a=j*Math.PI/10,x=50+32*Math.sin(a),y=76+42*Math.cos(a)
  line(c,j%2?gold:flax,1.8,50,76,x,y)
  jewel(c,x,y,3.2,j%2?plum:sea)
 }
 oval(c,'#412133',50,75,25,40)
 for(const [w,color] of [[11,gold],[9,madder],[6,flax]]){
  line(c,color,w,50,37,50,110)
  line(c,color,w,23,62,77,62)
 }
 crown(c,31)
 regalia(c,plum)
 crown(c,168)
 crown(c,177)
 for(const s of [-1,1]){
  line(c,gold,2,50,303,50+s*30,278,50+s*34,228)
  for(let j=0;j<9;j++){
   const x=50+s*(32-Math.max(j-5,0)*5)
   oval(c,j%2?flax:gold,x,226+j*9,3,7,s*(j%2?.6:-.6))
  }
 }
 cut(c,gold,25,221,75,221,72,270,50,294,28,270)
 cut(c,madder,28,224,72,224,69,269,50,290,31,269)
 line(c,'#cc5740',1,32,231,66,231,65,266,48,282)
 jewel(c,50,312,9,sea)
}

// Three botanical hangings: poppies, cornflowers and oxeye daisies.
function bloom(c,x,y,r,i){
 const petals=[0,6,9,16][i]
 const ink=[null,'#f3523e','#87bafa','#fff0c8'][i]
 const shade=[null,'#a72344','#34419c','#e39970'][i]
 c.save()
 c.translate(x,y)
 c.scale(r,r)
 for(let j=0;j<petals;j++){
  c.rotate(2*Math.PI/petals)
  const w=[0,.43,.27,.15][i]
  oval(c,shade,0,-.55,w,.5)
  oval(c,ink,.02,-.64,w*.87,.42,.09)
  for(const s of [-1,1])line(c,flax,.023,0,-.31,w*s*.55,-.84)
  if(i===2)cut(c,'#b7d9ee',-w,-.86,0,-1.23,w,-.86)
 }
 oval(c,i===3?gold:navy,0,0,.32,.32)
 for(let j=0;j<12;j++){
  c.rotate(Math.PI/6)
  oval(c,i===3?madder:gold,0,.22,.038,.057)
 }
 c.restore()
}

function meadow(c,i){
 const ground=[null,'#163a42','#40233e','#193654'][i]
 patch(c,ground,4,5,92,334)
 c.save()
 c.beginPath()
 c.rect(5,6,90,332)
 c.clip()
 grain(c,i)
 stems(c,i)
 c.restore()
 for(const x of [3,97])for(let y=10;y<340;y+=9)oval(c,gold,x,y,1,2.4)
}

function grain(c,i){
 for(let j=0;j<137;j++){
  const x=6+j*53%88,y=8+j*41%328
  line(c,j%3?'#ffffff30':gold,.7,x,y,x+2,y-2)
 }
 for(let j=0;j<9;j++){
  const x=9+j*10
  const y=330-(j*37+i*29)%109
  line(c,gold,1,x,341,x+3,y)
  for(let k=0;k<8;k++)oval(c,k%2?gold:flax,x+3+(k%2?2:-2),y+k*3,1.3,4,k%2?.54:-.54)
 }
}

function stems(c,i){
 const bend=t=>50+20*Math.sin(t*.036+i*1.9)
 for(let y=337;y>30;y-=4){
  line(c,'#93b272',3,bend(y),y,bend(y-4),y-4)
  if(y%12!==1)continue
  const x=bend(y),s=y%24===1?1:-1
  const tip=x+24*s
  cut(c,sea,x,y,x+6*s,y-15,tip,y-25,x+16*s,y-5)
  line(c,'#d7c473',.9,x,y,tip,y-25)
  for(let k=1;k<5;k++)line(c,'#71b192',.75,x+4*s*k,y-4*k,x+(4*k+4)*s,y-4*k+1)
 }
 for(let j=0;j<7;j++){
  const y=289-j*42,s=(j+i)%2?1:-1,x=50+s*(16+5*Math.sin(j+i))
  line(c,flax,1.6,bend(y+38),y+38,x-s*4,y+24,x,y)
  bloom(c,x,y,j%3===0?22:16,i)
  if(j%2===0){
   line(c,sea,1.8,bend(y+38),y+38,50-s*26,y+16)
   bloom(c,50-s*26,y+16,8,i)
  }
 }
}

function edge(c){
 for(const s of [-1,1]){
  c.save()
  c.translate(50,0)
  c.scale(s,1)
  braid(c)
  for(const y of [51,170,293]){
   cut(c,gold,50,y-5,44,y,50,y+5)
   jewel(c,46,y,2.4,navy)
  }
  c.restore()
 }
}

function braid(c){
 for(let j=0;j<24;j++){
  const y=22+j*12,x=32+Math.cos(j*.55)*3
  line(c,flax,1,39,y,42,y+6,39,y+12)
  line(c,gold,7,x,y,x+2,y+6,x,y+12)
  line(c,sea,5,x,y,x+2,y+6,x,y+12)
  line(c,rose,1,x,y,x-5,y+6,x,y+12)
  if(j%2===0)jewel(c,x+3,y,2.5,blue)
 }
}

function threads(c){
 for(let j=0;j<344;j++){
  const x=j*61%97
  patch(c,j%2?'#f9d99a24':'#1f0a2826',0,j,100,.42)
  patch(c,'#fff0c02b',x,j,3,.6)
 }
 for(let x=0;x<100;x+=2)patch(c,'#ffe6c90b',x,0,.7,344)
 for(const y of [4,339]){
  for(let x=3;x<98;x+=3)patch(c,'#db9472',x,y,1.4,.65)
 }
}

export function pierCloth(c,i){
 patch(c,navy,-1.25,-1.25,102.5,346.5)
 if(i===0){
  edge(c)
  heraldry(c)
 }else meadow(c,i)
 threads(c)
 for(const x of [1,98])patch(c,gold,x,0,1,344)
 for(const y of [2,341]){
  patch(c,gold,0,y,100,1)
  jewel(c,50,y,3,navy)
 }
}
