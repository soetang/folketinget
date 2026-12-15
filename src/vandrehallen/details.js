import {tabletY,tabletWidth} from '../interior/chamber-threshold.js'
import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'
import {galleryBorder} from './gallery.js'
import {lawBay} from './constitution.js'

const P=Math.PI
const lawReturn=lawBay+1.14

export function buildNaveDetails(geometry,timber,rooms,{windowResponds,revealFront,arcadeFront}){
const {obj,flush,box,face,cyl,paint}=geometry
const {glow,walnut,cream,white}=timber
const {chamberPortal}=rooms

buildFrieze({obj,box,paint,cream,chamberPortal,windowResponds,revealFront,arcadeFront})
const overdoor=fresco(paint,1536,320,paintOverdoor)
face(overdoor,chamberPortal+.302,tabletY,0,tabletWidth,tabletWidth/4.8,P/2)
buildCalendar({box,face,paint,walnut,glow})
// In the case photograph the oak and scroll turn towards the visitor
// on the caption side. Stop just short of the back of the glass.
box(walnut,lawReturn,.91,-6.45,.14,1.76,.60)
box(cream,lawReturn,1.98,-6.45,.14,.36,.60)
for(const y of [.14,1.70,1.78])box(timber.edge,lawReturn,y,-6.45,.18,.065,.63)
box(white,lawReturn,2.16,-6.45,.18,.04,.63)
buildNaveScreens({box,cyl,cream,white},rooms.guardPier)
flush()
}

// Painted plaster: the scrolling stems meet at both edges of each repeat.
const sage='#77836a',ink='#625c47',rose='#b46f58',gold='#c29d60',lime='#ede3d2'
function fresco(paint,w,h,draw){
 const map=paint(w,h,c=>{
  c.fillStyle=lime;c.fillRect(0,0,w,h)
  c.lineCap=c.lineJoin='round'
  function oval(x,y,a,b,t,color){
   c.beginPath();c.ellipse(x,y,a,b,t,0,2*P);c.fillStyle=color;c.fill()
  }
  function leaf(x,y,t,k,color){
   c.save();c.translate(x,y);c.rotate(t);c.scale(k,k)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(8,-18,28,-7,44,-14)
   c.bezierCurveTo(33,2,15,12,0,0);c.fillStyle=color;c.fill()
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(19,-1,35,-9)
   c.lineWidth=1.6;c.strokeStyle=lime;c.stroke();c.restore()
  }
  function flower(x,y,k,color){
   c.save();c.translate(x,y);c.scale(k,k)
   for(let i=0;i<8;i++){
    c.rotate(P/4);oval(0,-14,5.8,11,0,color);oval(0,-11,1.3,7,0,lime)
   }
   oval(0,0,8,8,0,ink);oval(0,0,5,5,0,gold);c.restore()
  }
  draw(c,oval,leaf,flower)
  // Local seed keeps the plaster grain independent of the scene layout.
  let grain=457
  const next=()=> (grain=grain*16807%2147483647)/2147483647
  for(let i=0;i<w*h/6;i++){
   c.fillStyle=i%2?'#7048230e':'#fffced25'
   c.fillRect(next()*w,next()*h,1+next()*3,2)
  }
 })
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:1})
}

// The acanthus turns the corners of the window piers. Twin scrolls,
// faded tulips and the dark bead-and-reel border above the oak rail.
function buildFrieze({obj,box,paint,cream,chamberPortal,windowResponds,revealFront,arcadeFront}){
 const scroll=fresco(paint,768,256,(c,oval,leaf,flower)=>{
  const umber='#7e7063',red='#b77668',green='#83917c'
  c.lineWidth=2.8;c.strokeStyle=umber
  c.save()
  Object.assign(c,{shadowColor:'#492c2066',shadowOffsetY:2,shadowBlur:2})
  beadAndReel(c,oval,umber)
  for(let i=0;i<2;i++){
   c.save();c.translate(192+384*i,116)
   for(const a of [-1,1]){
    c.save();c.scale(a,1)
    c.beginPath();c.moveTo(0,78)
    c.bezierCurveTo(89,80,25,-105,142,-92)
    c.bezierCurveTo(191,-87,160,-3,192,1)
    c.moveTo(59,-1);c.bezierCurveTo(72,-84,163,-67,160,-1)
    c.bezierCurveTo(157,65,84,59,86,9)
    c.bezierCurveTo(88,-20,130,-23,126,6)
    c.bezierCurveTo(125,17,112,19,111,8)
    c.moveTo(31,67);c.bezierCurveTo(82,59,102,102,155,73)
    c.bezierCurveTo(173,63,180,13,192,12);c.stroke()
    for(const [x,y,t,k,col] of [[15,75,-1.83,.8,green],[45,48,-1.49,.97,red],
      [56,9,-1.9,.85,green],[77,-54,-2,.75,green],[96,-79,.43,.83,green],
      [122,-53,1.18,.74,red],[157,-30,-1.6,.68,green],[159,13,2,.75,green],
      [60,61,.96,.87,green],[96,74,-.13,1.07,red],[149,75,-.56,.81,green]]){
      leaf(x,y,t,k,col)
    }
    oval(111,5,7,9,-.35,red)
    c.beginPath();c.moveTo(0,48);c.bezierCurveTo(8,3,44,-4,30,-64)
    c.bezierCurveTo(24,-87,11,-89,8,-70);c.stroke()
    oval(16,-47,7,22,.35,i?green:red)
    c.restore()
   }
   if(i)flower(0,-29,1.02,red)
   else oval(0,-54,8,27,0,red)
   flower(0,16,.68,i?green:red)
   c.restore()
  }
  c.restore()
 })
 scroll.map.wrapS=T.RepeatWrapping
 const xyz=[],uv=[],tri=[]
 function run(x,z,u,v,phase,base=1.815){
   const n=xyz.length/3,end=phase+Math.hypot(u-x,v-z)/.99
   xyz.push(x,base,z,u,base,v,x,base+.33,z,u,base+.33,v)
   uv.push(phase,0,end,0,phase,1,end,1)
   tri.push(n,n+1,n+2,n+2,n+1,n+3)
   return end
 }
 // The frieze follows the oak around the chamber landing (F-aa1d,
 // Q-pict-stair-oblique). Restart at the door, not at each corner.
 function border(...points){
   let phase=0
   for(let i=2;i<points.length;i+=2)
     phase=run(points[i-2],points[i-1],points[i],points[i+1],phase,1.818)
   return phase
 }
 const end=chamberPortal+.15
 border(-34.45,5.45,-36.90,5.45)
 border(-40.30,5.45,end,5.45,end,1.05)
 border(end,-1.05,end,-4.9)
 border(end,-5.7,end,-12.1)
 border(-34.15,-6.85,-31.24,-6.85)
 galleryBorder(run,border(-28.76,-6.85,-26.52,-6.85,-26.52,-4.2))
 run(-10.5,-6.83,-4.9,-6.83,0)
 const left=lawReturn-.072,right=lawReturn+.072
 border(left,-6.63,left,-6.148,right,-6.148,right,-6.63)
 run(4.9,-6.83,10.5,-6.83,1.9/.99)
 // The rounded overdoors pick up the floral scroll in the hall view.
 // The plaster heads mask the ends of each course inside the reveal.
 function overdoor(x){
   for(let i=0;i<3;i++)run(x-.95,-6.854,x+.95,-6.854,i*.5,2.91+i*.33)
 }
 overdoor(-3.95)
 overdoor(3.95)
 // The same tendril over the lower wainscot flanking the chimney.
 run(-2.92,-6.84,-1.48,-6.84,0,1.22)
 run(1.48,-6.84,2.92,-6.84,0,1.22)
 // The restored window aisle has an unbroken border along its rear wall.
 {
   let x=26.5,p=0
   for(const center of [24,18,12,6,0,-6,-12,-18,-24])for(const u of [center+2.32,center-2.32]){
     box(cream,u,1.98,6.525,.32,.33,.17)
     p=run(x,6.465,u+.161,6.465,p)
     p=run(u+.161,6.465,u+.161,6.438,p)
     p=run(u+.161,6.438,u-.161,6.438,p)
     p=run(u-.161,6.438,u-.161,6.465,p)
     x=u-.161
   }
   run(x,6.465,-26.5,6.465,p)
 }
 // Continue the painted bordure around each new return.
 for(const [x,w,front=revealFront] of windowResponds){
   const l=x-w/2-.006,r=x+w/2+.006,f=front-.006
   const back=front===arcadeFront?front+w+.006:6.465
   const p=run(r,back,r,f,0)
   const end=run(l,f,l,back,run(r,f,l,f,p))
   if(front===arcadeFront)run(l,back,r,back,end)
 }
 const strip=texturedTriangles(xyz,uv,tri)
 obj(strip,scroll,0,0,0,1,1,1)
}

function beadAndReel(c,oval,umber){
  for(let i=0;i<24;i++){
   oval(4+i*32,238,3.8,4,0,umber)
   c.fillStyle=umber;c.fillRect(11+i*32,234,18,8)
  }
  c.fillRect(0,221,768,2)
}

function paintGarlands(c,leaf){
 for(let x=32;x<1504;x+=1472/3){
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(x,29);c.quadraticCurveTo(x+736/3,120+j*32,x+1472/3,29)
   c.strokeStyle=j===1?'#a1a78c':sage;c.lineWidth=4;c.stroke()
  }
  for(let i=1;i<32;i++){
   let t=i/32,u=x+t*1472/3,v=29+246*t*(1-t)
   leaf(u,v,(.5-t)*.94+(i%2?.69:-.23),.67,i%2?sage:'#acaa80')
  }
 }
}

function paintOverdoor(c,oval,leaf,flower){
 c.strokeStyle=sage;c.lineWidth=3;c.strokeRect(5,5,1526,310)
 for(let x of [32,1504]){
  for(let y=53;y<290;y+=29){
   leaf(x,y,1.37,.64,sage);oval(x-10,y,4,5,0,rose)
  }
 }
 paintGarlands(c,leaf)
 for(let i=0;i<=3;i++){
  let x=32+i*1472/3
  flower(x,29,1,rose);flower(x,291,.79,sage)
  if(i===1||i===2){oval(x,66,7,16,0,sage);oval(x,91,5,6,0,gold)}
 }
 for(let x=76;x<1480;x+=24){
  let y=274+8*Math.cos((x-76)*P/72)
  leaf(x,y,.23,.55,sage);oval(x,y-6,3,3,0,rose)
 }
 c.fillStyle='#534d40';c.font='90px Georgia, serif';c.textAlign='center'
 c.fillText('METH LOGH SCAL LAND BYGGIES',768,214,1400)
}

// Vandrehallen's analogue calendar — Commons: Analogue calendar in Folketinget, Christiansborg Palace, Denmark 02
function buildCalendar({box,face,paint,walnut,glow}){
// Fit the whole board between the new architrave and the gallery turn.
const X=6.55,Y=3.45,Z=-6.62,k=.875
const B=(m,x,y,z,w,h,d)=>box(m,X+k*x,Y+y,Z+z,k*w,h,d)
const bronze=new T.MeshStandardMaterial({color:0x735635,metalness:.48,roughness:.43})
const lip=new T.MeshStandardMaterial({color:0xc19653,metalness:.39,roughness:.36})
const print=(w,h,draw,metalness=0)=>{
 const map=paint(w,h,draw);map.anisotropy=8
 return new T.MeshStandardMaterial({map,metalness,roughness:.58})
}
let seed=1928
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const patina=print(1536,1152,c=>{
 const g=c.createLinearGradient(0,0,1490,390)
 ;['#372b23','#795937','#3b312a','#65503a','#47504a','#59402a'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,1536,1152)
 for(let i=0;i<3200;i++){
  const x=rnd()*1536,y=rnd()*1152,r=3+rnd()**4*104
  const p=c.createRadialGradient(x,y,0,x,y,r)
  p.addColorStop(0,['#d8a05944','#17121766','#79988e44','#291d1866'][i%4]);p.addColorStop(1,'#0000')
  c.fillStyle=p;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<25000;i++){
  c.fillStyle=i%2?'#ffebc313':'#12090618'
  c.fillRect(rnd()*1536,rnd()*1152,rnd()*17,1)
 }
 for(let j=0;j<12;j++){
  const y=96+j*88
  c.fillStyle='#100b09aa';c.fillRect(0,y,1536,5)
  c.fillStyle='#ffdc932b';c.fillRect(0,y+5,1536,2)
 }
},.32)
B(walnut,0,0,-.134,3.18,2.38,.22)
B(bronze,0,0,-.012,3.2,2.4,.03)
face(patina,X,Y,Z+.005,k*3.18,2.38)
const step=2.2/12
for(let d=0;d<4;d++){
 const x=(d-1.5)*.77
 B(bronze,x,-.1,.022,.018,2.18,.032)
 for(let j=0;j<12;j++){
  let y=1-j*step
  B(bronze,x,y,.033,.704,.019,.054)
  B(lip,x,y+.007,.061,.699,.004,.004)
 }
 const date=print(768,180,c=>{
  c.fillStyle='#372719';c.fillRect(0,0,768,180)
  c.textAlign='center';c.textBaseline='middle'
  for(let [left,w,t] of [[4,270,['Tirsdag','Onsdag','Torsdag','Fredag'][d]],[287,194,[29,30,31,1][d]],[494,270,d===3?'November':'Oktober']]){
   const g=c.createLinearGradient(0,0,0,180)
   g.addColorStop(0,'#d7c299');g.addColorStop(.14,'#fffbea');g.addColorStop(1,'#f3e4bf')
   c.fillStyle=g;c.fillRect(left,4,w,172)
   c.fillStyle='#291e17';c.font=w===194?'124px Georgia, serif':'51px Georgia, serif'
   c.fillText(t,left+w/2,96,w-18)
  }
 })
 B(bronze,x,1.1,.028,.707,.182,.047)
 face(date,X+k*x,Y+1.1,Z+.054,k*.696,.169)
}
for(let [d,s,r,time,room,title] of [
 [0,1,4,'15.00','2-133','FINANSUDVALGET'],
 [1,0,2,'10.00','1-133','RETSUDVALGET'],
 [2,0,3,'10.30','2-080','MILJØUDVALGET'],
 [2,0,4,'13.00','2-080','SKATTEUDVALGET'],
 [2,0,5,'14.30','1-133','KULTURUDVALGET'],
 [3,0,1,'09.00','2-133','EUROPAUDVALGET']
]){
 const x=(d-1.5)*.77+(s?1:-1)*.177,y=1-(r+.5)*step
 const paper=print(480,224,c=>{
  c.fillStyle=r%2?'#ece4d9':'#faf4e5';c.fillRect(0,0,480,224)
  c.strokeStyle='#8c8173';c.lineWidth=2;c.strokeRect(7,7,466,210)
  c.fillStyle='#2c2826';c.font='bold 34px Georgia, serif';c.fillText('Kl. '+time,18,49)
  c.textAlign='right';c.font='26px Georgia, serif';c.fillText('Vær. '+room,462,48)
  c.fillRect(18,64,444,2);c.textAlign='center';c.font='bold 31px Georgia, serif'
  c.fillText(title,240,143,446)
 })
 B(0xe4d6be,x,y,.027,.331,.156,.013)
 face(paper,X+k*x,Y+y,Z+.035,k*.331,.156)
}
// Projecting picture light and its three stays
for(let x of [-1.46,0,1.46])B(bronze,x,1.154,-.027,.026,.032,.416)
B(bronze,0,1.158,.187,3.2,.084,.085)
B(glow,0,1.115,.177,3.14,.005,.051)
}

// Four courses of open squares, alternating
// plain pilasters and paired colonnettes, a pair on each end panel.
function buildNaveScreens({box,cyl,cream,white},guardPier){
  const stone=0xbeb4a3,reveal=0x897d6d,rail=0x584535
  const sideAxis=2.72
  for(const end of [-1,1]){
    for(const side of [-1,1])
      screen(false,side*sideAxis,-side,end*guardPier,end*26.5,7)
    screen(true,end*guardPier,end,-sideAxis,sideAxis,2)
    screen(true,end*26.5,-end,-sideAxis,sideAxis,2)
  }

  // Local coordinates along the rail and towards the opening. The long
  // rails own the corner blocks; the short ones butt into their sides.
  function screen(across,axis,inward,start,stop,count){
    const pitch=(stop-start)/count
    function trim(m,u,y,offset,w,h,d){
      const v=axis+inward*offset
      if(across)box(m,v,y,u,d,h,w)
      else box(m,u,y,v,w,h,d)
    }
    for(const [m,y,h,d] of [
      // Turn the plaster soffit around the opening below the stone sill.
      [white,6.54,.04,.54],[cream,6.57,.02,.58],[white,6.59,.02,.62],
      [stone,6.65,.10,.55],[cream,6.735,.07,.63],[reveal,6.79,.04,.65],
      [white,6.84,.06,.71],[rail,6.895,.05,.66],[stone,6.97,.10,.6],
      [cream,8.005,.09,.62],[reveal,8.07,.04,.64],[rail,8.13,.08,.69],
      [stone,9.755,.11,.52],[reveal,9.835,.05,.58],[cream,9.93,.14,.67]
    ])trim(m,(start+stop)/2,y,0,Math.abs(stop-start)+(across?-d:d),h,d)

    for(let i=0;i<count;i++){
      lattice(trim,start+(i+.5)*pitch,Math.abs(pitch)-.66)
    }
    for(let i=1;i<count;i++){
      const u=start+i*pitch
      pier(trim,u)
      if(i%2)for(const s of [-1,1])column(trim,u+s*.164,axis,across)
      else pilaster(trim,u)
    }
    if(!across){
      corner(start,Math.sign(pitch))
      corner(stop,-Math.sign(pitch))
    }

    function corner(u,sign){
      pier(trim,u)
      pilaster(trim,u)
      // The second carved face looks back into the same well.
      panel((m,z,y,t,w,h,d)=>box(m,u+sign*t,y,z,d,h,w),axis)
    }
  }

  function pier(trim,u){
    trim(stone,u,7.49,0,.66,.94,.66)
    panel(trim,u)
  }

  function panel(trim,u){
    trim(reveal,u,7.49,.332,.56,.82,.018)
    trim(stone,u,7.49,.342,.506,.766,.018)
  }

  function lattice(trim,u,w){
    // Leave daylight between the bars; a solid dark infill also hides
    // the ceiling of the upper passage at steep viewing angles.
    const pitch=w/10
    for(let i=-5;i<=5;i++)trim(cream,u+i*pitch,7.49,.183,.053,.94,.103)
    for(let j=-2;j<=2;j++)trim(cream,u,7.49+j*.223,.183,w,.055,.11)
  }

  function pilaster(trim,u){
    for(const [y,h,w] of [[8.24,.14,.51],[8.36,.1,.435],[8.985,1.15,.37],
      [9.6,.08,.43],[9.67,.06,.51]])trim(stone,u,y,0,w,h,w)
    trim(reveal,u,8.985,.186,.281,1.06,.012)
    trim(stone,u,8.985,.193,.244,1.02,.012)
  }

  function column(trim,u,v,across){
    const x=across?v:u,z=across?u:v
    trim(stone,u,8.23,0,.313,.12,.313)
    cyl(cream,x,8.34,z,.15,.1,.118)
    cyl(stone,x,8.96,z,.114,1.14,.095)
    cyl(cream,x,9.58,z,.103,.1,.151)
    trim(stone,u,9.665,0,.313,.07,.313)
  }
}
