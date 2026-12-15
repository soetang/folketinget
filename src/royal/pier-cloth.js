// Interpretations of the narrow court hangings, in cloth proportions.
import {line,oval} from './decoration.js'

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

function register(c,i){
 patch(c,sea,24,44,52,84)
 for(const s of [-1,1]){
  const x=s<0?29:51
  patch(c,s<0?gold:madder,x,54,20,19)
  patch(c,s<0?plum:blue,x,75,20,11)
  line(c,rose,2,50,37,50+s*6,48,50+s*1,55,50+s*3,125)
  line(c,flax,3,50+s*3,65,50+s*19,61,50+s*23,56)
  line(c,navy,3,50,103,50+s*19,117)
 }
 cut(c,[null,flax,'#354980',gold][i],50,78,70,108,30,108)
 regalia(c,[null,'#361e2a','#ffda32','#e6d3bf'][i])
 patch(c,'#833c2c',27,216,46,63)
 for(let j=0;j<6;j++){
  jewel(c,32+j*7,220,3,plum)
  jewel(c,32+j*7,275,3,plum)
 }
 patch(c,[null,'#c9aaa1','#e6d649','#a13621'][i],29,224,42,47)
}

function bird(c,x,y,s,color){
 oval(c,color,x,y,6,3,-s*.3)
 line(c,color,2,x+s*4,y,x+s*5,y-7)
 oval(c,color,x+s*5,y-7,2.4,2.3)
 oval(c,navy,x+s*5,y-7,.75,.75)
 cut(c,gold,x+s*6,y-8,x+s*10,y-6,x+s*6,y-6)
 cut(c,blue,x+s*2,y,x-s*7,y-6,x-s*3,y+1)
 line(c,gold,.9,x,y+2,x-s,y+7,x+s*2,y+7)
}

function ark(c){
 for(const s of [-1,1]){
  cut(c,flax,50,32,50+s*15,23,50+s*26,36,50+s*9,32,50,39)
  for(let j=0;j<5;j++)line(c,plum,.8,50+s*(8+j*2),28,50+s*(12+j*3),34)
  bird(c,50+s*32,62,-s,flax)
  bird(c,50+s*33,105,s,'#d7c9a9')
  bird(c,50+s*32,224,-s,flax)
 }
 oval(c,flax,50,32,4,13)
 oval(c,flax,50,20,3,3)
 cut(c,gold,50,19,56,20,50,21)
 cut(c,blue,28,317,50,280,72,317)
 for(let j=0;j<4;j++)for(let k=0;k<=j;k++)oval(c,gold,50+k*9-j*4.5,294+j*6,4,5)
 patch(c,madder,42,278,16,9)
 patch(c,navy,48,281,4,6)
 cut(c,flax,29,286,71,286,63,302,37,302)
 for(let j=0;j<7;j++)line(c,madder,1.7,30+j,287+j*2,70-j,287+j*2)
}

function heavens(c,i){
 jewel(c,50,26,14,i===1?madder:plum)
 oval(c,gold,50,21,6,6)
 if(i===1)crown(c,29)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  oval(c,j%2?rose:gold,50+9*Math.sin(a),294+9*Math.cos(a),1.6,4,-a)
 }
 jewel(c,50,294,5,blue)
 for(let j=0;j<52;j++){
  const r=j/4,a=j*.35
  oval(c,j%2?gold:flax,50+Math.sin(a)*r,318+Math.cos(a)*r,1.6,1.6)
 }
}

// A curling crest along the Ark, stepped braid on the other borders.
function edge(c,i){
 for(const s of [-1,1]){
  c.save()
  c.translate(50,0)
  c.scale(s,1)
  if(i===2){
   for(let j=0;j<12;j++){
    const y=43+23*j
    for(const [w,color] of [[11,flax],[9,blue],[5,navy],[2,sea]]){
     c.beginPath()
     c.moveTo(29,y+27)
     c.bezierCurveTo(25,y+9,43,y+7,36,y-2)
     c.bezierCurveTo(30,y-9,24,y+3,31,y+4)
     c.strokeStyle=color
     c.lineWidth=w
     c.stroke()
    }
   }
  }else braid(c,i)
  for(const y of [51,170,293]){
   cut(c,gold,50,y-5,44,y,50,y+5)
   jewel(c,46,y,2.4,navy)
  }
  c.restore()
 }
}

function braid(c,i){
 const color=[sea,plum,blue,madder][i]
 for(let j=0;j<24;j++){
  const y=22+j*12,x=32+Math.cos(j*.55)*3
  line(c,flax,1,39,y,42,y+6,39,y+12)
  line(c,gold,7,x,y,x+2,y+6,x,y+12)
  line(c,color,5,x,y,x+2,y+6,x,y+12)
  line(c,rose,1,x,y,x-5,y+6,x,y+12)
  if(j%2===0)jewel(c,x+3,y,2.5,blue)
 }
}

function procession(c){
 for(const s of [-1,1]){
  c.save()
  c.translate(50,0)
  c.scale(s,1)
  // Two grazing animals, a striped flank and a long spotted neck.
  const h=s>0?145:166
  oval(c,gold,33,171,10,5)
  for(const x of [27,31,37,40])line(c,gold,1.8,x,172,x-1,182,x+1,182)
  line(c,gold,4,38,171,41,h)
  oval(c,gold,43,h,5,2.4,.28)
  oval(c,navy,43,h-.6,.7,.7)
  for(let j=0;j<5;j++){
   line(c,plum,1,26+j*3,167,28+j*3,173)
   if(s>0)oval(c,madder,39+j*.4,168-j*5,1.2,1.4)
  }
  for(const y of [80,255]){
   oval(c,y===80?flax:plum,36,y,7,5)
   oval(c,gold,40,y-4,4,3)
   oval(c,navy,41,y-5,1,1)
   for(const x of [32,38])line(c,flax,1,x,y+3,x-1,y+8,x+1,y+8)
  }
  c.restore()
 }
 elephantAndWhale(c)
}

function elephantAndWhale(c){
 oval(c,'#a7919b',15,197,11,6)
 oval(c,'#7e6a79',10,195,5,5)
 line(c,flax,2,6,195,5,202,9,204)
 for(const x of [12,20])line(c,'#a7919b',3,x,198,x-1,206)
 oval(c,blue,84,197,12,5,-.5)
 line(c,flax,1,75,204,86,199,93,193)
 cut(c,blue,74,201,68,198,70,207,77,202)
}

function flanks(c,i){
 for(const s of [-1,1]){
  c.save()
  c.translate(50,0)
  c.scale(s,1)
  if(i===1){
   // Antlers and a pair of flanking beasts around the pale triangle.
   oval(c,s<0?blue:madder,23,71,11,6,.45)
   line(c,flax,3,29,71,30,58,25,55)
   for(const x of [17,22,29])line(c,gold,1.8,x,73,x+3,80,x,85)
   for(const x of [30,33])line(c,flax,1,x,58,x+3,49,x,43)
   oval(c,gold,26,56,5,3)
   oval(c,navy,27,55,1,1)
   bird(c,33,247,-1,flax)
   bird(c,22,314,1,rose)
  }else{
   line(c,gold,1.5,2,20,28,21,35,38,27,46,34,52)
   for(let j=0;j<10;j++){
    const y=43+j*8,x=24+3*Math.sin(j)
    line(c,j%2?rose:gold,1.2,x+4,y,x-5,y+5,x+2,y+7)
   }
   line(c,flax,1,0,292,21,286,33,315,12,321)
  }
  c.restore()
 }
}

function ribbon(c,i){
 const color=i===2?rose:flax
 for(const y of [324,215,170,114,65,21]){
  let x=16,v=y+13
  for(let j=1;j<=20;j++){
   const a=j*Math.PI/20,u=50-34*Math.cos(a),w=y+13-j*1.3-2.8*Math.sin(2*a)
   const ink=Math.floor(j/2)%2?color:'#371b2d'
   line(c,ink,2.6,x,v,u,w)
   line(c,ink===color?navy:rose,1,x,v-1,u,w-1)
   x=u
   v=w
  }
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
 edge(c,i)
 if(i===0)heraldry(c)
 else{
  register(c,i)
  if(i===2){
   ark(c)
   procession(c)
  }else{
   heavens(c,i)
   flanks(c,i)
  }
  ribbon(c,i)
 }
 threads(c)
 for(const x of [1,98])patch(c,gold,x,0,1,344)
 for(const y of [2,341]){
  patch(c,gold,0,y,100,1)
  jewel(c,50,y,3,navy)
 }
}
