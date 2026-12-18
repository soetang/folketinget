import * as T from 'three'
import {texturedTriangles} from '../../render/mesh-surface.js'

// Original silver-grey studies, in hanging order from the centre pier.
// Each plate has a subject, horizontal focus, magnification and sky tone.
const plates=[
 [talk,160,1,'#82878a'],
 // Restaurant wall, long and short runs.
 [bridge,160,1,'#dddcd6'],[reader,213,1.65,'#bfc1bf'],[tower,106,1.58,'#50565a'],
 [service,160,1,'#a8abad'],[trees,98,1.65,'#efede5'],
 [gate,206,1.55,'#686d72'],[talk,108,1.69,'#cccac2'],
 // Either side of the members' doorway.
 [reader,160,1,'#d7d6d1'],[trees,160,1,'#868c90'],
 [gate,110,1.45,'#e1e0db'],[service,201,1.48,'#555b62'],[tower,160,1,'#abaeaf'],
 [talk,219,1.7,'#e1e0dd'],[bridge,152,1.96,'#929799'],
 // Return by the service counter.
 [trees,132,1.22,'#d1d1cb'],[reader,113,1.68,'#51565a']
]

const black='#27292c',dark='#484b4f',grey='#87898a',light='#bfc0bd',white='#efede6'

function tools(c){
 function fill(color,d){
  c.fillStyle=color;c.fill(new Path2D(d))
 }
 function box(color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function oval(color,x,y,w,h){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fill()
 }
 return {c,fill,box,oval}
}

function tower({fill,box,oval}){
 box(dark,0,135,320,81)
 for(let x=0;x<320;x+=13){
  for(let y=141;y<177;y+=15)box(x%3?light:black,x,y,6,9)
 }
 fill(black,'M133 174V128H139V83L145 75V54L152 43L160 6L168 43L175 54V75L181 83V128H187V174Z')
 box(grey,141,86,24,41)
 box(light,142,88,4,36)
 fill(black,'M150 119V99Q156 84 162 99V119Z')
 for(const y of [55,73,81,123,128,134])box(light,140,y,32,2)
 oval(light,157,66,5,6)
 for(const x of [3,227]){
  box(grey,x,110,90,73)
  fill(black,`M${x-4} 111l14-31 16-15h38l17 15 13 31Z`)
  box(dark,x+68,111,22,72)
  for(let j=7;j<67;j+=13){
   box(light,x+j,93,6,10)
   for(let y=116;y<175;y+=19){
    box(white,x+j,y,8,15);box(black,x+j+1,y+1,7,12)
   }
  }
 }
 box(black,0,180,320,7)
 fill(grey,'M0 187H320V216H0Z')
 fill(light,'M143 187H166L244 216H32Z')
}

function gate({fill,box,oval}){
 box(dark,0,91,320,78)
 for(let i=0;i<8;i++)box(light,119+11*i,106,5,27)
 fill(grey,'M0 161H320V216H0Z')
 fill(black,'M122 156H198L320 207V216H0V207Z')
 for(const x of [0,202]){
  box(grey,x,66,118,98)
  box(dark,x+6,72,100,92)
  fill(black,`M${x+24} 67q25-14 26-40h25q0 26 23 40Z`)
  oval(light,x+62,45,11,14)
  oval(dark,x+62,45,8,11)
  fill(black,`M${x+28} 164v-47a33 33 0 0 1 66 0v47Z`)
  fill(white,`M${x+37} 164v-46a26 26 0 0 1 52 0v46Z`)
  for(const a of [12,98])box(light,x+a,78,6,79)
  for(const y of [65,71,159])box(light,x,y,118,3)
 }
}

function trees({c,fill,box}){
 fill(grey,'M0 100H61L83 67H237L259 100H320V157H0Z')
 box(light,0,105,320,50)
 for(let x=0;x<320;x+=32){
  fill(dark,`M${x+4} 155v-21a12 12 0 0 1 24 0v21Z`)
  box(grey,x+7,138,18,17)
 }
 box(grey,0,155,320,61)
 box(light,0,170,320,15)
 for(const x of [61,254]){
  c.save();c.translate(x,200);c.scale(x===61?1:-1,1)
  fill(black,'M-15 0Q-5-26-10-89L-54-153L-13-113L-38-196L-1-123L32-216L11-126L87-184L35-131L8-98L10-16L16 0Z')
  for(let i=0;i<13;i++){
   c.save();c.translate(0,-100-i*4);c.rotate(i*.26-1.6)
   fill(black,'M-3 0L-1-34L-25-69L0-41L4-97L3-57L24-86L2-48L3 0Z')
   c.restore()
  }
  c.restore()
 }
}

function bridge({box,fill,oval}){
 for(let x=-7;x<320;x+=44){
  const y=25+(x+7)%31
  box(grey,x,y,44,97)
  fill(dark,`M${x-2} ${y}l9-15h30l9 15Z`)
  for(let j=6;j<41;j+=12)for(let k=y+6;k<96;k+=15)box(dark,x+j,k,6,9)
 }
 box(dark,0,97,320,119)
 box(grey,0,157,320,59)
 for(const x of [52,160,268]){
  oval(black,x,145,48,27)
  oval(light,x-5,144,38,19)
  box(grey,x-45,147,90,9)
 }
 fill(light,'M0 151V101H320V151Q270 90 216 148Q159 92 105 148Q52 90 0 151Z')
 for(let x=0;x<320;x+=7)box(dark,x,101,4,9)
 for(const x of [106,215]){
  oval(grey,x,127,12,12);oval(white,x-1,125,8,9)
 }
 for(let i=0;i<80;i++)box(i%3?light:dark,i*67%320,157+i*41%58,4+i%22,1.5)
 fill(black,'M-5 161L111 175L89 193H-5Z')
 fill(white,'M0 160V132L59 139L79 168Z')
 fill(dark,'M6 156V137L55 143L65 164Z')
}

function guest({c,fill,oval},x,y,size,coat,hair){
 c.save();c.translate(x,y);c.scale(size,Math.abs(size))
 fill(coat,'M-57 145L-48 65Q-45 47-17 42L-12 21H8L15 43Q38 49 42 79L56 145Z')
 fill(white,'M-12 37L10 47L22 89L-21 45Z')
 fill(dark,'M-26 46L-18 66L-7 64L-11 71L24 105Z')
 fill(grey,'M-13 12L6 19L4 36L-13 29Z')
 fill(light,'M-18 6Q-25-24 0-23Q19-22 18-3L26 9L19 10L16 26L3 28L-9 19Z')
 fill(hair,'M-19 18Q-40-24-9-30Q11-34 20-20L15-12L0-16L-6 7L-12 4L-13 18Z')
 oval(grey,-10,7,5,7)
 oval(black,12,-2,3,1.8)
 fill(dark,'M9 17L19 15L17 18Z')
 fill(black,'M0 44L10 47L8 53L16 70L1 55L4 51Z')
 c.restore()
}

function coffee({oval,fill},x,y,s){
 oval(dark,x,y+18*s,45*s,10*s)
 oval(white,x,y+15*s,42*s,9*s)
 oval(grey,x,y+15*s,31*s,6*s)
 oval(white,x+25*s,y-4*s,12*s,10*s)
 oval(dark,x+25*s,y-4*s,8*s,6*s)
 fill(white,`M${x-26*s} ${y-15*s}q${4*s} ${67*s} ${52*s} 0Z`)
 oval(light,x,y-15*s,26*s,6*s)
 oval(black,x,y-14*s,22*s,4*s)
}

function talk(pen){
 const {box,oval}=pen
 box(grey,0,124,320,92)
 box(dark,158,0,3,40);oval(white,160,40,26,13)
 guest(pen,65,66,1.35,black,dark)
 guest(pen,253,79,-1.13,dark,black)
 oval(black,160,201,133,47);oval(light,160,195,131,41)
 coffee(pen,114,169,.76);coffee(pen,208,175,.88)
}

function reader(pen){
 const {fill,box,oval}=pen
 box(dark,0,124,320,92)
 guest(pen,116,68,1.54,black,grey)
 fill(grey,'M107 137L181 119L275 130L246 211L191 203L128 216Z')
 fill(white,'M110 135L181 117L190 200L130 214ZM184 117L274 128L244 210L194 200Z')
 fill(dark,'M121 141L175 127L175 136L124 148ZM196 128L255 134L248 154L199 148Z')
 for(let j=0;j<7;j++){
  box(grey,132+j,155+j*6,42,2)
  box(grey,202,158+j*6,43-j,2)
 }
 oval(light,131,185,10,16);oval(light,259,178,9,13)
}

function service(pen){
 const {fill,box,oval}=pen
 box(dark,0,118,320,98)
 oval(black,157,184,148,19)
 fill(black,'M142 92Q191 44 185 85Q177 121 144 129L144 119Q183 96 175 78Q162 75 142 102Z')
 fill(grey,'M76 90L31 64L65 118L55 162Q105 180 153 162L139 64H84Z')
 fill(light,'M83 69L69 159L89 162L101 68Z')
 fill(black,'M120 69L127 164L149 161L136 69ZM79 63Q103 20 145 63Z')
 oval(black,110,34,10,8)
 coffee(pen,224,145,1.64)
}

function expose(c,[subject,focus,zoom,sky],index){
 const pen=tools(c)
 const wash=c.createLinearGradient(0,0,0,190)
 wash.addColorStop(0,sky);wash.addColorStop(1,white)
 pen.box(wash,0,0,320,216)
 c.save()
 c.translate(160,108);c.scale(zoom,zoom);c.translate(-focus,-108)
 subject(pen)
 c.restore()
 const shade=c.createRadialGradient(160,108,46,160,108,198)
 shade.addColorStop(0,'#ffffff08');shade.addColorStop(1,'#11131966')
 pen.box(shade,0,0,320,216)
 let seed=index+17
 const next=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<2400;i++)pen.box(i%2?'#ffffff20':'#18181921',320*next(),216*next(),1.7,1.3)
}

// Leave a paper gutter around each exposure for mip filtering.
export function cafePrints(paint,obj,cases,y){
 const map=paint(1008,1392,c=>{
  c.fillStyle=white;c.fillRect(0,0,1008,1392)
  plates.forEach((plate,i)=>{
   c.save();c.translate(i%3*336+8,Math.floor(i/3)*232+8)
   c.beginPath();c.rect(0,0,320,216);c.clip()
   expose(c,plate,i)
   c.restore()
  })
 })
 map.anisotropy=4
 const paper=new T.MeshBasicMaterial({map})
 const positions=[],uv=[],indices=[]
 cases.forEach(({x,z,w,r},i)=>{
  const u=(i%3*336+8)/1008,v=1-(Math.floor(i/3)*232+8)/1392
  const right=u+320/1008,bottom=v-216/1392
  const dx=Math.cos(r)*w/2,dz=-Math.sin(r)*w/2,k=4*i
  positions.push(x-dx,-.24,z-dz,x+dx,-.24,z+dz,x+dx,.24,z+dz,x-dx,.24,z-dz)
  uv.push(u,bottom,right,bottom,right,v,u,v)
  indices.push(k,k+1,k+2,k,k+2,k+3)
 })
 obj(texturedTriangles(positions,uv,indices),paper,0,y,0,1,1,1)
}