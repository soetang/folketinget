import * as T from 'three'
import {texturedTriangles,tintedSurface} from '../../render/mesh-surface.js'

// Original studies for Snapstinget. 0: the seated reader on the window pier;
// 1–5: the book, folded hands, standing coat, speaker and red robe studies.
// The smaller heads can be repeated among the high, closely hung groups.
// Ground, coat, hair, cut, gesture, eye position, scale, turn, tilt, breadth.
const studies=[
 ['#968568','#242121','#c6b6a1','receding','paper',88,44,.68,-.71,.13,.94],
 ['#514c55','#332939','#cfc3b1','wire','book',76,49,.78,.22,-.04,.93],
 ['#736450','#343035','#624530','wave','rest',72,51,.74,.58,-.12,1.03],
 ['#75817c','#36363c','#b6ae9f','bald','standing',82,40,.72,-.37,.04,1.09],
 ['#78614a','#484347','#d1c5af','moustache','speak',77,41,.74,.42,.09,.96],
 ['#907968','#853e35','#695143','bun','lace',83,70,1.04,-.26,-.11,.94],
 ['#735838','#23262a','#97846e','moustache','high',70,70,1.16,.83,.09,1.12],
 ['#b2a488','#3d3635','#443027','wave','bow',85,66,1.06,-.93,-.09,.92],
 ['#564f43','#1f2227','#e0d7bc','full','high',77,60,.94,.33,-.03,1.06],
 ['#474445','#30333b','#877869','wire','bow',80,72,1.15,-.54,.12,.95],
 ['#697378','#20232c','#a9a092','receding','orders',89,60,.94,-.66,-.08,1.02],
 ['#4e372a','#191b20','#d2c2a9','bald','high',71,67,1.12,.96,.19,1.03],
 ['#877347','#36332d','#473528','full','bow',74,63,1,.71,-.07,.95],
 ['#453439','#382931','#694639','bun','pearls',87,69,1.09,-.63,.02,.99],
 ['#68594b','#20212a','#41332d','wave','orders',79,51,.81,.12,.03,1.1],
 ['#42474d','#272833','#c5b39a','moustache','bow',84,61,.96,-.74,-.14,1.07],
 ['#93846c','#333138','#7e6a51','wire','high',79,71,1.18,.05,.08,.91],
 ['#564237','#232225','#aa9477','full','rest',74,49,.76,-.38,-.1,1]
]
const w=160,h=200,cols=6,rows=3
const linen='#eadfc7',umber='#543125',ink='#20191b'

function brushes(c){
 function mark(color,path,width){
  const shape=new Path2D(path)
  if(width){
   c.lineWidth=width;c.strokeStyle=color;c.stroke(shape)
  }else{
   c.fillStyle=color;c.fill(shape)
  }
 }
 function dab(color,x,y,a,b,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,2*Math.PI)
  c.fillStyle=color;c.fill()
 }
 function ramp(x,y,u,v,...tones){
  const g=c.createLinearGradient(x,y,u,v)
  tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone))
  return g
 }
 return {c,mark,dab,ramp}
}

function room({c,ramp},bg,pose,random){
 c.fillStyle=ramp(0,0,145,185,bg,'#251e21')
 c.fillRect(0,0,w,h)
 if(pose==='paper'||pose==='rest'){
  c.fillStyle='#efe5ba61';c.fillRect(0,0,101,h)
  for(const x of [12,16,50,53,98,104]){
   c.fillStyle='#45362e76';c.fillRect(x,0,2,h)
  }
  c.fillStyle='#302123';c.fillRect(10,115,137,85)
  c.fillStyle='#815239';c.fillRect(11,110,5,85)
 }
 for(let i=0;i<165;i++){
  c.fillStyle=i%2?'#fae2a610':'#1c142414'
  c.fillRect(random()*w,random()*h-10,1+random()*11,3+random()*28)
 }
}

// Local origin at the brow. Mirror the shoulders separately from the head.
function tailoring({mark,ramp,dab},suit,pose){
 const wool=ramp(-85,60,78,109,'#16151a',suit,'#121219',suit,'#19161c')
 mark(wool,'M-107 247Q-93 158 -87 99Q-84 70 -65 64L-24 47L-16 29H20L31 50L66 60Q91 66 91 104L115 247')
 mark('#b7c1ce26','M-91 141L-84 85Q-80 65 -52 63L-40 60L-68 86L-73 122L-78 102')
 mark('#0c0a1466','M-69 175L-55 92L-52 147L-36 127L-54 165M53 103L63 147L83 158L57 162')
 mark(umber,'M-18 25L-20 50L9 72L23 45L17 19')
 mark(ramp(-25,40,25,55,'#8f8073',linen,'#a49d92'),'M-23 42L6 55L24 40L14 113Z')
 mark('#d5c9b42b','M-21 45L-53 68L-38 70L-48 83L20 149L-11 84M26 44L45 66L35 68L45 75L15 124')
 if(['lace','pearls'].includes(pose)){
  mark('#bd8263','M-18 40L19 37L24 61L8 92L-22 60')
  mark('#efe5ceab','M-26 44L-41 64L8 113L38 64L23 44L8 90')
  for(let i=-9;i<=9;i++)dab(linen,3+i*2.35,77-i*i*.21,1.13,1.6)
 }else if(pose!=='paper'){
  mark('#2a1c24','M0 57L13 55L10 65L17 91L14 109L4 88L6 65')
  if(['bow','high'].includes(pose))mark('#211b22','M-14 52L6 59L23 51L22 65L7 61L-12 67')
 }
 for(const y of [122,143,164,185])dab('#958474',14,y,1.5,1.9)
 if(pose==='orders'){
  for(let i=0;i<3;i++){
   const x=-49+i*9
   mark('#97372c',`M${x} 94l3 10`,5)
   dab('#d9b866',x+3,105,3.8,4.4)
   dab(linen,x+2,104,1,2)
  }
 }
}

function hand({c,mark,ramp},x,y,angle,side){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(side,1)
 mark(linen,'M-11 -8L0 -10L4 9L-8 9')
 mark(ramp(4,-9,8,10,'#edc698','#bc805e','#643629'),'M-4 -6Q9 -12 17 -8L29 0L27 6L23 8L10 5L2 8L-3 5')
 mark('#f1c99a','M1 -5L11 -11L24 -4L13 -5L8 -2')
 mark('#6d392dbb','M14 -4L27 3M13 0L24 6M6 -3L14 -5',1)
 c.restore()
}

function gesture(b,pose,suit){
 const {mark,ramp}=b
 if(!['paper','book','rest','speak'].includes(pose))return
 const raised=pose==='speak'
 mark(ramp(0,119,0,181,suit,'#101117',suit),'M-80 100L-72 129L-20 150L-26 177Q-89 170 -94 149M84 94L98 142Q94 165 32 173L26 149L66 132')
 mark('#cccacf27','M-88 145L-68 137L-29 153L-52 151M88 128L61 148L38 151L72 137')
 if(pose==='paper'){
  mark('#b8a27f','M-45 146L10 126L48 148L14 177L-30 170')
  mark(linen,'M-39 141L10 130L39 149L-9 162')
  mark('#977859','M-23 143L10 136M-19 146L14 139M-14 149L18 142',1)
 }
 if(pose==='book')mark('#905039','M-33 149L40 157L39 166L-34 155')
 if(raised)mark(suit,'M-94 149L-85 100L-62 102L-48 144L-69 158')
 if(raised)hand(b,-72,104,-.95,1)
 else hand(b,-26,154,pose==='rest'?.5:-.16,1)
 hand(b,raised?65:32,154,raised?-.43:.28,-1)
}

function face(b,cut,hair,t){
 const {mark,dab,ramp,c}=b
 const axis=13*t
 dab('#533127',-24,4,5,9,-.28)
 dab('#bc7353',-25,3,3,6,-.27)
 mark(ramp(-24,-14,24,7,'#874832','#e4ac80','#c07b57','#633829'),
  'M-24 -5Q-26 -34 0 -35Q26 -35 24 -5L22 15L15 32Q8 40 -4 35L-18 23Z')
 mark('#f8d69c94','M-18 -14L-11 -27L8 -29L19 -20L11 -8L-11 -6M-17 6L-5 3L-2 12L-11 17')
 mark('#862f275a','M-20 4L-7 11L-6 22L-16 18M21 5L17 22L11 14')
 c.save();c.translate(axis,0);c.scale(1-t*.27,1)
 for(const side of [-1,1]){
  const x=side*10
  dab('#743b2d',x,-.5,7,3.6,.1*side)
  dab('#d9b799',x,1,4,1.45)
  dab(ink,x+.6,.6,1.72,1.81)
  dab(linen,x,.05,.55,.55)
  mark('#513228',`M${x-7} -4q6 -4 13 0`,2)
  mark('#d7a47c',`M${x-5} 4q4 3 10 0`,1)
  if(cut==='wire'){
   c.beginPath();c.ellipse(x,2,7.7,6,0,0,Math.PI*2)
   c.strokeStyle='#483636';c.lineWidth=1.2;c.stroke()
   mark('#fcdeb3',`M${x-6} -1l4 -2`,1.2)
  }
 }
 if(cut==='wire')mark(ink,'M-3 1Q0 -1 3 1',1)
 const tip=t*5
 mark('#813f2e',`M2 -3L${tip+5} 14L-3 16L-6 13L1 12`)
 mark('#f1c18b',`M-2 -3L${tip+2} 12L-3 13`)
 dab(umber,-2,14,2,1)
 mark('#70352b','M-9 23Q-3 20 1 21L10 22L2 25L-5 24')
 mark('#e5a078','M-4 23L5 23',1.4)
 dab('#edbc86',0,30,6,2.4)
 if(cut==='full'||cut==='moustache'){
  mark(hair,'M0 16Q12 15 13 26L2 21L-15 25Q-12 16 0 16')
  mark('#eadaba8c','M-12 22L-3 17M3 17L11 20',1.6)
 }
 c.restore()
 coiffure(b,cut,hair,t)
}

function coiffure({mark,dab,ramp},cut,hair,t){
 const locks=ramp(-28,-26,19,3,'#4e3932',hair,'#382a28')
 mark(locks,'M-24 4Q-33 -17 -19 -29Q-10 -40 8 -35L-12 -27L-18 -12L-18 0')
 if(cut==='wave'||cut==='bun'){
  mark(locks,'M-27 -9Q-36 -30 -12 -36Q14 -47 23 -26L26 -8L17 -22Q0 -17 -9 -25L-20 -7')
  for(let i=0;i<6;i++)mark('#e3cbac44',`M-23 ${-14-i*2}q9 -17 22 -13`,1.4)
 }
 if(cut==='full'){
  mark(locks,`M-21 7L-6 24L${t*9} 30L20 19L13 43L3 51L-12 40L-19 26`)
  for(let i=-4;i<=3;i++)dab('#ffe8bc42',i*3,35+i,1,8,-.4)
 }
 for(let i=0;i<8;i++)dab('#f7e3c453',-23+i*.85,-11-i*2,1.2,5,.25+i*.065)
}

function study(b,[bg,suit,hair,cut,pose,x,y,size,turn,tilt,breadth],random){
 const {c,dab}=b
 room(b,bg,pose,random)
 c.translate(x,y);c.scale(size,size)
 c.save()
 if(turn>0)c.scale(-1,1)
 tailoring(b,suit,pose)
 gesture(b,pose,suit)
 c.restore()
 c.rotate(tilt);c.scale(turn<0?-breadth:breadth,1)
 if(cut==='bun')dab(hair,-21,-8,15,23,-.27)
 face(b,cut,hair,Math.abs(turn))
}

// Drag broken, short strokes through the wet colour. Sample only within
// the current study, with a tighter touch around eyes and mouth.
function scumble(c,x,y,eyeX,eyeY,random){
 const image=c.getImageData(x,y,w,h),pixels=image.data,base=pixels.slice()
 for(let v=0;v<h;v++){
  for(let u=0;u<w;){
   const fine=Math.abs(u-eyeX)<25&&Math.abs(v-eyeY)<28
   const span=fine?2:5,n=1+Math.floor(random()*span)
   const dx=Math.round((random()-.5)*span),dy=Math.round((random()-.5)*span*1.6)
   const light=random()*22-11
   const row=Math.min(h-1,Math.max(0,v+dy))
   for(let end=Math.min(w,u+n);u<end;u++){
    const i=4*(u+v*w),j=4*(Math.min(w-1,Math.max(0,u+dx))+row*w)
    const grain=light+random()*9-4.5
    for(let k=0;k<3;k++)pixels[i+k]=base[i+k]*.72+base[j+k]*.28+grain
   }
  }
 }
 c.putImageData(image,x,y)
}

function atlas(c){
 const b=brushes(c)
 studies.forEach((s,i)=>{
  let state=173+i*37
  const random=()=>((state=state*16807%2147483647)/2147483647)
  const x=i%cols*w,y=Math.floor(i/cols)*h
  c.save();c.translate(x,y)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  study(b,s,random)
  c.restore()
  scumble(c,x,y,s[5],s[6],random)
 })
}

function canvasPlane(i){
 const u=i%cols,v=Math.floor(i/cols)
 const left=(u+5/w)/cols,right=(u+1-5/w)/cols
 const top=1-(v+5/h)/rows,bottom=1-(v+1-5/h)/rows
 return texturedTriangles([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],
  [left,bottom,right,bottom,right,top,left,top],[0,1,2,0,2,3])
}

// One unit mitred section per finish, instanced at the outside dimensions.
// Rails occupy 7% of width and 5.6% of height, equal on a 4:5 portrait.
function moulding(wood){
 const points=[],colors=[],indices=[]
 const profile=[[0,0],[0,.85,0x563722],[.09,1,wood?0x885030:0xffdc87],
  [.21,.92,wood?0x522817:0xae702e],[.27,.87,0x613618],
  [.65,.59,wood?0x84472b:0xe6b461],[.72,.72,0xffe399],
  [.8,.69,0xb87935],[.86,.58,0x70421e],[.96,.65,0xffd686],[1,.39,0x835123]]
 let prev
 for(const [f,d,tone] of profile){
  const edge=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[x*(.5-.07*f),y*(.5-.056*f),d])
  if(prev){
   const color=new T.Color(tone)
   for(let a=0;a<4;a++){
    const b=(a+1)%4,k=points.length/3
    points.push(...prev[a],...prev[b],...edge[b],...edge[a])
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b)
    indices.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
  prev=edge
 }
 return tintedSurface(points,colors,indices)
}

export function snapPortraits({paint,obj,box,face},{walnut}){
 const map=paint(cols*w,rows*h,atlas)
 map.anisotropy=4
 const penumbra=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
  c.shadowBlur=5;c.shadowColor='#220e03ca';c.shadowOffsetY=2
  c.fillStyle='#321e0c';c.fillRect(7,7,114,114)
 })})
 const oils=new T.MeshStandardMaterial({map,roughness:.83})
 const leaf=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.46})
 const gilded=moulding(false),wood=moulding(true)
 const planes=studies.map((_,i)=>canvasPlane(i))
 return function hang(x,y,z,yaw,width,height,id=0){
  const i=((id%studies.length)+studies.length)%studies.length
  const depth=Math.min(.078,width*.09,height*.072)
  const s=Math.sin(yaw)*depth,c=Math.cos(yaw)*depth
  face(penumbra,x+s*.04,y-.019,z+c*.04,width*1.12,height*1.12,yaw)
  obj(i===0||i===12?wood:gilded,leaf,x,y,z,width,height,depth,yaw)
  obj(planes[i],oils,x+s*.4,y,z+c*.4,width*.864,height*.892,1,yaw)
  if(i%3===1)box(walnut,x+s*.79,y-height*.47,z+c*.79,width*.145,height*.016,depth*.23,yaw)
 }
}