import * as T from 'three'

const P=Math.PI

export function buildNaveDetails(geometry,timber,rooms,{works,windowResponds,revealFront,arcadeFront}){
const {batch,obj,flush,box,face,cyl,paint,iron,dark}=geometry
const {glow,walnut,cream,white,brass}=timber
const {chamberPortal}=rooms

{
// Painted plaster: the scrolling stems meet at both edges of each repeat.
const sage='#77836a',ink='#625c47',rose='#b46f58',gold='#c29d60',lime='#ede3d2'
function fresco(w,h,draw){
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
{
 const scroll=fresco(768,256,(c,oval,leaf,flower)=>{
  const umber='#7e7063',red='#b77668',green='#83917c'
  c.lineWidth=2.8;c.strokeStyle=umber
  for(let i=0;i<24;i++){
   oval(4+i*32,238,3.8,4,0,umber)
   c.fillStyle=umber;c.fillRect(11+i*32,234,18,8)
  }
  c.fillRect(0,221,768,2)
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
 }
 const end=chamberPortal+.15
 border(end,6.85,end,1.94)
 border(end,-1.94,end,-6.85,-31.24,-6.85)
 border(-28.76,-6.85,-26.52,-6.85,-26.52,-4.2,-10.73,-4.2)
 run(-10.5,-6.83,-3,-6.83,0)
 run(3,-6.83,10.5,-6.83,0)
 // The same tendril over the lower wainscot flanking the chimney.
 run(-2.92,-6.84,-1.48,-6.84,0,1.22)
 run(1.48,-6.84,2.92,-6.84,0,1.22)
 for(const [left,right,windows] of [[-26.5,-12.9,[-18,-24]],[-9.8,26.5,[24,18,12,6,0,-6]]]){
   let x=right,p=0
   for(const center of windows)for(const u of [center+2.32,center-2.32]){
     box(cream,u,1.98,6.525,.32,.33,.17)
     p=run(x,6.465,u+.161,6.465,p)
     p=run(u+.161,6.465,u+.161,6.438,p)
     p=run(u+.161,6.438,u-.161,6.438,p)
     p=run(u-.161,6.438,u-.161,6.465,p)
     x=u-.161
   }
   run(x,6.465,left,6.465,p)
 }
 // Continue the painted bordure around each new return.
 for(const [x,w,front=revealFront] of windowResponds){
   const l=x-w/2-.006,r=x+w/2+.006,f=front-.006
   const back=front===arcadeFront?front+w+.006:6.465
   const p=run(r,back,r,f,0)
   const end=run(l,f,l,back,run(r,f,l,f,p))
   if(front===arcadeFront)run(l,back,r,back,end)
 }
 const strip=new T.BufferGeometry()
 strip.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 strip.setIndex(tri);strip.computeVertexNormals()
 obj(strip,scroll,0,0,0,1,1,1)
}
const overdoor=fresco(1536,320,(c,oval,leaf,flower)=>{
 c.strokeStyle=sage;c.lineWidth=3;c.strokeRect(5,5,1526,310)
 for(let x of [32,1504]){
  for(let y=53;y<290;y+=29){
   leaf(x,y,1.37,.64,sage);oval(x-10,y,4,5,0,rose)
  }
 }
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
 c.fillText('MED LOV SKAL MAN LAND BYGGE',768,214,1400)
})
face(overdoor,chamberPortal+.36,4.59,0,3.3,.6875,P/2)
}

{
  const halo=new T.SpriteMaterial({
    map:paint(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      g.addColorStop(0,'#fff6d8')
      g.addColorStop(.24,'#ffdb9566')
      g.addColorStop(1,'#ffcf8500')
      c.fillStyle=g
      c.fillRect(0,0,128,128)
    }),blending:T.AdditiveBlending,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  box(iron,-17.5,5.25,-3.74,11.3,.062,.07)
  for(const [i,[artist,title,year,id]] of works.entries()){
    const x=-17.5+(i-2)*2.52
    const map=paint(1024,256,c=>{
      const g=c.createLinearGradient(0,0,1024,180)
      for(const [p,color] of [[0,'#a97b40'],[.23,'#edd193'],[.56,'#cda363'],[.83,'#e7c786'],[1,'#b68a4d']])g.addColorStop(p,color)
      c.fillStyle=g
      c.fillRect(0,0,1024,256)
      for(let y=0;y<256;y++){
        c.fillStyle=`rgba(73,39,9,${.04+.033*Math.sin(y*71)})`
        c.fillRect(0,y,1024,1)
      }
      for(const [d,color] of [[3,'#ffeaaf'],[10,'#694423'],[15,'#976c39']]){
        c.lineWidth=d===3?5:2
        c.strokeStyle=color
        c.strokeRect(d,d,1024-2*d,256-2*d)
      }
      for(const u of [37,987]){
        c.fillStyle='#ffdf9a'
        c.beginPath();c.arc(u,129,10,0,2*P);c.fill()
        c.fillStyle='#79542b'
        c.beginPath();c.arc(u,127,9,0,2*P);c.fill()
        c.fillStyle='#382512'
        c.fillRect(u-7,126,14,2)
      }
      c.fillStyle='#281a0e'
      c.shadowColor='#ffe6ac'
      c.shadowOffsetY=1.5
      c.font='bold 47px Georgia, serif'
      c.fillText(artist,70,75)
      c.textAlign='right'
      c.fillText(year,954,75)
      c.fillRect(70,92,884,2)
      c.textAlign='left'
      c.font='italic 52px Georgia, serif'
      c.fillText(title,70,158,884)
      c.font='26px Georgia, serif'
      c.fillText('CHRISTIANSBORG · VIRTUELT GALLERI',70,218)
      c.textAlign='right'
      c.fillText(id,954,218)
    })
    map.anisotropy=8
    box(dark,x,1.81,-3.99,1.29,.336,.21)
    box(brass,x,1.81,-3.885,1.27,.326,.022)
    face(new T.MeshBasicMaterial({map}),x,1.81,-3.87,1.25,.3125)

    box(iron,x,5.25,-3.96,.064,.06,.49)
    box(iron,x,5.18,-3.63,.045,.16,.25)
    box(iron,x,5.04,-3.54,.25,.23,.17,0,.49)
    box(brass,x,4.94,-3.594,.256,.025,.174,0,.49)
    box(glow,x,4.924,-3.602,.218,.014,.14,0,.49)
    const light=new T.Sprite(halo)
    light.position.set(x,4.90,-3.5)
    light.scale.set(.74,.49,1)
    batch.scene.add(light)
  }
}

{
// Vandrehallen's analogue calendar — Commons: Analogue calendar in Folketinget, Christiansborg Palace, Denmark 02
const X=6,Y=3.45,Z=-6.62
const B=(m,x,y,z,...a)=>box(m,X+x,Y+y,Z+z,...a)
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
face(patina,X,Y,Z+.005,3.18,2.38)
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
 face(date,X+x,Y+1.1,Z+.054,.696,.169)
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
 face(paper,X+x,Y+y,Z+.035,.331,.156)
}
// Projecting picture light and its three stays
for(let x of [-1.46,0,1.46])B(bronze,x,1.154,-.027,.026,.032,.416)
B(bronze,0,1.158,.187,3.2,.084,.085)
B(glow,0,1.115,.177,3.14,.005,.051)
}

{
  // Vandrehallen: recessed square screens and panelled piers, viewed from the nave.
  const recess=0x393631, reveal=0x877b69, stone=0xbaafa0, rail=0x42362c
  for(const z of [-2.72,2.72]){
    const inward=z<0?1:-1
    const trim=(m,x,y,offset,w,h,d)=>box(m,x,y,z+inward*offset,w,h,d)
    // Projecting lower mouldings, handrail and upper cornice.
    for(const [m,y,h,d] of [
      [stone,6.65,.10,.67],[cream,6.74,.08,.78],[reveal,6.805,.05,.79],
      [white,6.86,.06,.88],[rail,6.925,.07,.81],[stone,6.99,.06,.76],
      [cream,8.005,.09,.79],[reveal,8.07,.04,.82],[rail,8.13,.08,.88],
      [stone,9.76,.10,.58],[reveal,9.83,.04,.66],[cream,9.905,.11,.76]
    ])trim(m,4.5,y,0,44,h,d)

    for(let i=3;i<18;i++){
      const x=(i-8.5)*53/18
      trim(recess,x,7.49,.065,2.22,.96,.46)
      for(let j=-5;j<=5;j++)trim(cream,x+j*.22,7.49,.304,.053,.972,.126)
      for(let j=-2;j<=2;j++)trim(cream,x,7.49+j*.23,.302,2.22,.052,.126)
    }
    for(let i=3;i<=18;i++){
      const end=i===18
      const x=i===3?-17.5:(i-9)*(end?26.29/9:53/18), w=end?.42:.74
      trim(stone,x,7.49,0,w,.95,.72)
      trim(reveal,x,7.49,.366,w-.09,.84,.026)
      trim(stone,x,7.49,.38,w-.16,.77,.024)
      // Alternate round columns with square pilasters over the solid panels.
      const round=i%2===1
      for(const [y,h,b] of [[8.23,.12,.49],[8.34,.10,.41],[8.425,.07,.36],
        [8.98,1.04,.305],[9.53,.06,.36],[9.61,.10,.41],[9.685,.05,.49]]){
        if(round&&b<.49)cyl(stone,x,y,z,b*.5,h,b===.305?.133:b*.5)
        else trim(stone,x,y,0,b,h,b)
      }
    }
  }
}

flush()
}
