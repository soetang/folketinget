import {allegories} from '../assets/paintings/allegories.js'
import {daylight,meetingBars} from './sash.js'
import {polished} from './floor-finishes.js'
import {galleryDoors,galleryBacks,closedPair,hallFields} from './hall-doors.js'
import {oval} from './decoration.js'
import * as T from 'three'
import {hallStools} from './hall-stools.js'
import {pierCloth} from '../assets/textiles/pier-cloth.js'
import {royalFloor as floor,danske,galleryAxis} from './plan.js'

const X=-38.6,Z=-45.4,pi=Math.PI,half=pi/2
const ivory=0xefe5d2,stone=0xc9baa4,iron=0x322d29,ebony=0x271e1d

// Coordinates along a wall, above the pavement and into the room.
function wall(g,x,z,a){
 const s=Math.sin(a),c=Math.cos(a)
 function trim(m,u,h,d,w,height,depth){
  g.box(m,x+c*u+s*d,floor+h,z-s*u+c*d,w,height,depth,a)
 }
 function panel(m,u,h,d,w,height){
  g.face(m,x+c*u+s*d,floor+h,z-s*u+c*d,w,height,a)
 }
 return {trim,panel}
}

function pattern(g,size,draw,n=1,m=1,cut=false){
 const map=g.paint(size,size,draw)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(n,m)
 map.anisotropy=6
 return new T.MeshStandardMaterial({map,alphaTest:cut ? .45 : 0,side:cut?T.DoubleSide:T.FrontSide})
}

// Guide p.39: six-stone and four-stone fields alternate. The single
// pale courses separating them cross at one inverted check.
function darkStone(i,j){
 const x=Math.min(i,11-i),y=Math.min(j,11-j)
 if(x===3||y===3)return x===y
 if(x===2||x===4||y===2||y===4)return true
 return x===0&&y===0
}

// Each sawn slab takes its own cut of the shared marble. A few have
// stronger calcite threads which end at the grout rather than repeating
// as one continuous vein over the whole floor.
function slab(c,marble,i,j){
 const id=i+12*j,dark=darkStone(i,j)
 c.save()
 c.translate(48*i+24,48*j+24)
 c.rotate((id*7+j)%4*half)
 c.fillStyle=dark?'#433932':'#cbbfac'
 c.fillRect(-24,-24,48,48)
 c.globalAlpha=.22
 c.drawImage(marble,id*113%232,id*67%232,152,152,-24,-24,48,48)
 c.globalAlpha=1
 if(id%5<2){
  c.strokeStyle=dark?'#eddfc56b':'#685f5359'
  c.lineWidth=.72
  c.beginPath()
  c.moveTo(-24,15*Math.sin(id))
  for(let k=1;k<=16;k++){
   const y=15*Math.sin(id+k*.083)+2*Math.cos(id*3+k*.86)+1.4*Math.sin(k*id)
   c.lineTo(k*3-24,y)
  }
  c.stroke()
 }
 c.strokeStyle=dark?'#dfd0bd70':'#53463780'
 c.strokeRect(-23.6,-23.6,47.2,47.2)
 c.restore()
}

function pavement(g){
 const marble=g.tex('bridge_marble').image
 const tile=pattern(g,576,c=>{
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)slab(c,marble,i,j)
 },4,40/3.5)
 tile.map.offset.y=6-20/3.5
 tile.roughness=.53
 tile.polygonOffset=true
 tile.polygonOffsetUnits=-2
 g.face(polished(tile,'hall',.019,.31),X,floor+.01,Z,14,40,0,-half)
}

function lattice(c){
 c.fillStyle='#502917'
 c.fillRect(0,0,128,128)
 for(let i=0;i<=128;i+=64)for(let j=0;j<=128;j+=64){
  for(let k=0;k<8;k++){
   const a=k*pi/4
   oval(c,'#d49c51',i+20*Math.sin(a),j+20*Math.cos(a),4,14,-a)
   oval(c,'#87512b',i+20*Math.sin(a),j+20*Math.cos(a),2.4,10,-a)
  }
  oval(c,'#f2c77c',i,j,7,7)
 }
}

// Cast-iron balusters retain open space between the curls, even at grazing angles.
function balusters(c){
 for(let x=0;x<=256;x+=128){
  const tone=c.createLinearGradient(x-36,0,x+36,0)
  ;['#1b1917','#514542','#837466','#3d3631','#211d1d'].forEach((v,i)=>tone.addColorStop(i/4,v))
  for(const sign of [-1,1]){
   c.strokeStyle=tone
   c.lineWidth=7
   c.beginPath()
   c.moveTo(x,165)
   c.bezierCurveTo(x+sign*64,141,x+sign*47,43,x+sign*19,81)
   c.bezierCurveTo(x+sign*7,98,x+sign*40,116,x+sign*31,90)
   c.stroke()
  }
  c.fillStyle=tone
  c.fillRect(x-9,0,18,256)
  for(const [h,r,k] of [[11,34,11],[42,23,26],[63,28,6],[153,28,45],[177,36,13],[230,21,32],[245,38,12]]){
   oval(c,tone,x,h,r,k)
  }
 }
}

// Paired patterned curtains within the lower court wells (Binu 11).
function curtains(c){
 c.fillStyle='#60342c'
 c.fillRect(0,0,256,512)
 for(let i=0;i<14;i++){
  for(let j=0;j<20;j++)oval(c,'#b48655',9+i*18,j*25+8+i%2*12,4,4.6,.46)
 }
 c.fillStyle='#392025'
 c.fillRect(0,504,256,8)
 c.fillStyle='#955b40'
 c.fillRect(0,504,256,1)
}

// The folds gather just above the sill, then relax into a short hem.
function drop(side){
 const mesh=new T.PlaneGeometry(1,1,36,12)
 const {position,uv}=mesh.attributes
 for(let i=0;i<position.count;i++){
  const t=1-uv.getY(i),u=side>0?uv.getX(i):1-uv.getX(i)
  const width=.24+.87*(1-t)**1.65+.062*t**16
  const phase=12*pi*u+.56*Math.sin(5*t+7*u)
  const fold=Math.cos(phase)
  const x=side*(1.2-width*(1-u))
  const y=4.16-3.022*t+.004*fold*t
  position.setXYZ(i,x,y,.426+(.018+.024*width)*fold+.036*t*t)
 }
 mesh.computeVertexNormals()
 return mesh
}

// Bed joints wrap onto the narrower sash reveals at the same elevations.
function pierStone(g,marble){
 const map=g.paint(256,512,c=>{
  for(let i=0;i<5;i++){
   const y=Math.round(i*512/5)
   c.drawImage(marble,28*i,52*i,220,102,0,y,256,103)
   c.fillStyle=['#ffe9ad10','#7e492225','#915d2710','#fff0c319','#75462320'][i]
   c.fillRect(0,y,256,103)
  }
  for(let i=1;i<5;i++){
   const y=Math.round(i*512/5)
   c.fillStyle='#34251b65'
   c.fillRect(0,y,256,1)
   c.fillStyle='#fff7da60'
   c.fillRect(0,y+1,256,1)
  }
 })
 map.anisotropy=6
 const ochre=new T.MeshStandardMaterial({map,roughness:.48})
 ochre.color.setRGB(1.81,1.01,.31)
 const reveal=ochre.clone()
 reveal.map=map.clone()
 reveal.map.repeat.y=3.1/3.39
 reveal.map.offset.y=(1.09-.985)/3.39
 const base=g.paint(384,384,c=>{
  c.drawImage(marble,0,0,384,384)
  c.globalCompositeOperation='multiply'
  c.globalAlpha=.52
  c.drawImage(marble,0,0,384,384)
 })
 base.anisotropy=6
 const plinth=new T.MeshStandardMaterial({map:base,roughness:.48})
 plinth.color.setRGB(1.94,1.98,2.1)
 return {ochre,reveal,plinth}
}

function finishes(g){
 const fabric=g.paint(256,512,curtains)
 fabric.anisotropy=6
 const glass=[daylight(g,-1),daylight(g,1),daylight(g,0,true)]
 const marble=new T.MeshStandardMaterial({map:g.tex('bridge_marble'),roughness:.48})
 marble.color.setRGB(1.95,1.9,1.83)
 return {
  marble,...pierStone(g,marble.map.image),glass,art:paintings(g),
  curtains:new T.MeshStandardMaterial({map:fabric,side:T.DoubleSide}),
  gilding:new T.MeshStandardMaterial({color:0xe1b76c,metalness:.28,roughness:.36}),
  grille:pattern(g,128,lattice,4,5),
  casting:pattern(g,256,balusters,3,1,true)
 }
}

function sash(w,m,u,bottom,height,width=2.15){
 const y=bottom+height/2
 w.trim(stone,u,y,.165,width+.32,height+.29,.08)
 const pane=bottom>5?2:Math.abs(Math.round(u/4))%2
 w.panel(m.glass[pane],u,y,.214,width,height)
 for(const i of [1,2,3,4,6,7]){
  w.trim(0xc4b9a7,u,bottom+height*i/8,.238,width,.026,.041)
 }
 meetingBars(w.trim,u,y,.282,width,height,y+height*.125)
 for(const i of [-2,-1,0,1,2]){
  w.trim(i?ivory:0xafa593,u+i*width/4,y,.246,i%2 ? .037 : .09,height+.11,.075)
 }
 for(const i of [-.5,.125,.5])w.trim(i===.125?0xafa593:ivory,u,y+i*height,.25,width+.12,.105,.1)
 w.trim(m.marble,u,bottom-.055,.33,width+.36,.138,.42)
 w.trim(ivory,u,bottom+height+.14,.27,width+.48,.1,.24)
}

function upperDoors(w,m,u,d,width){
 w.trim(0x736858,u,6.83,d,width,3.33,.1)
 for(const s of [-1,1]){
  const mid=u+width*s*.25
  w.trim(stone,mid,6.83,d+.05,width*.48,3.21,.04)
  for(const [y,h] of [[6.38,1.9],[7.95,.94]]){
   w.panel(0x736858,mid,y,d+.075,width*.394,h)
   w.panel(0xb7aa96,mid,y,d+.082,width*.35,h-.1)
   w.panel(0x847968,mid,y,d+.09,width*.322,h-.18)
  }
  w.trim(m.marble,u+s*(width*.5+.09),6.82,d+.11,.18,3.47,.22)
 }
 w.trim(ivory,u,8.57,d+.14,width+.56,.15,.25)
}

function balcony(w,m,length,depth,bays,court){
 const unit=length/bays
 // Butt each short course against the long returns at its own projection.
 const spanAt=d=>length<14?14-2*d:length
 for(const [y,h,d,t] of [[4.29,.15,.37,stone],[4.4,.09,.43,ivory],[4.54,.18,depth-.2,m.marble],
  [4.67,.08,depth,ivory],[4.8,.18,depth+.07,stone],[4.97,.18,depth+.16,ivory],[5.1,.09,depth+.19,m.marble]]){
  w.trim(t,0,y,d/2,spanAt(d),h,d)
 }
 w.trim(iron,0,5.19,depth,length,.095,.16)
 w.trim(iron,0,6.11,depth,length,.115,.16)
 w.trim(m.gilding,0,6.18,depth,length,.026,.13)
 const span=length-2*depth
 for(let i=0;i<bays;i++){
  const u=(i-(bays-1)/2)*unit
  const p=(i+.5-bays/2)*span/bays
  w.panel(m.casting,p,5.65,depth,span/bays,.95)
  w.trim(iron,p-span/bays/2,5.65,depth,.11,.93,.13)
  if(i%2===0)w.panel(m.grille,u,6.94,.165,unit-.22,3.54)
  else if(court)sash(w,m,u,5.53,2.89,unit-.57)
  else upperDoors(w,m,u,.18,unit-.45)
  w.trim(m.marble,u+unit/2-.09,6.98,.241,.24,3.68,.22)
 }
 for(const [y,h,d] of [[8.81,.16,.4],[9.03,.26,.56],[9.24,.15,.68],[9.48,.33,.79],[9.71,.16,1.03]]){
  w.trim(ivory,0,y,d/2,spanAt(d),h,d)
 }
 for(let i=.5;i<length*2;i++)w.trim(stone,i/2-length/2,9.17,.65,.215,.21,.23)
}

function shellFan(g,m,z,s){
 const base=z+s*.31
 g.box(m.marble,X,floor+4.02,base,3.25,.354,.13)
 for(let i=-10;i<=10;i++){
  const a=i*.142
  g.box(ivory,X+1.47*Math.sin(a),floor+3.86+.31*Math.cos(a),base+s*.088,.13,.065,.09,0,0,-a*.5)
  g.box(m.gilding,X+1.31*Math.sin(a),floor+3.86+.14*Math.cos(a),base+s*.106,.087,.033,.05,0,0,-a*.33)
 }
 g.box(m.gilding,X,floor+4.03,base+s*.157,.21,.21,.06,0,0,pi/4)
}

function courtPiers(g,m,block){
 const court=wall(g,-31.6,Z,-half)
 const pair=[drop(-1),drop(1)]
 upperReturn(court,m)
 for(let k=-2;k<=4;k++){
  const u=k*4.18
  sash(court,m,u,1.12,3.03)
  for(const cloth of pair)g.obj(cloth,m.curtains,-31.6,floor,Z+u,1,1,1,-half)
  for(const s of [-1,1]){
   g.shadow(-32.052,Z+u+s*1.04,.17,.4,floor+1.135)
   court.trim(m.reveal,u+s*1.275,2.64,.716,.164,3.1,.98)
  }
 }
 for(let k=-4;k<=4;k++){
  const u=(k+.5)*4.18,z=Z+u
  court.trim(m.ochre,u,2.68,.61,1.47,3.39,1.12)
  court.trim(m.plinth,u,.52,.63,1.53,.99,1.17)
  court.trim(ivory,u,1,.65,1.61,.086,1.24)
  court.trim(ivory,u,4.24,.62,1.65,.18,1.22)
  court.trim(m.gilding,u,4.115,1.18,1.36,.039,.043)
  if(k===-4||k===-3||k===2||k===3){
   court.trim(m.gilding,u,2.57,1.2,.9,2.99,.052)
   court.panel(m.art[11+(k+4)%4],u,2.57,1.232,.855,2.948)
  }
  g.shadow(-32.42,z,2.05,2.3,8.455)
  block(-32.31,z,1.24,1.5)
 }
}

// Closed leaves in the bay beside the side exit. The preceding bay is
// the open through-route to Galleriet ved Kongetrappen.
function upperReturn(w,m){
 const u=-3*4.18
 w.trim(m.marble,u,2.12,.17,2.34,4.18,.18)
 w.trim(ebony,u,1.61,.277,1.88,3.19,.06)
 for(const s of [-1,1]){
  w.trim(0x736350,u+s*.453,1.61,.32,.88,3.15,.048)
  for(const [y,h] of [[.62,.82],[2.12,1.82]]){
   w.panel(stone,u+s*.453,y,.35,.714,h)
   w.panel(0x53463a,u+s*.453,y,.36,.63,h-.08)
  }
  w.trim(m.gilding,u+s*.094,1.14,.383,.062,.18,.091)
 }
 w.trim(ivory,u,3.29,.3,2.31,.11,.235)
 w.panel(stone,u,3.76,.28,1.94,.68)
 w.panel(m.marble,u,3.76,.29,1.84,.591)
}

// Keep each suspension on the centre of its ceiling rose.
const lampOffset=4.48

// Fluted Venetian bowls and scrolls, instanced together rather than
// submitting each prism or each of the sixty candle sockets separately.
function venetian(g){
 const xyz=[],rgb=[],uv=[],idx=[],tone=new T.Color()
 function curve(a,r,y,b,tint,gain=1){
  xyz.push(r*Math.sin(a)+b*Math.cos(a),y,r*Math.cos(a)-b*Math.sin(a))
  tone.setHex(tint).multiplyScalar(gain)
  rgb.push(tone.r,tone.g,tone.b)
  uv.push(0,0)
 }
 function strip(points,a){
  const n=xyz.length/3
  for(const [j,[r,h,w,t,gain]] of points.entries()){
   const i=xyz.length/3
   // Close each flame at a single bright apex.
   if(w===0){
    curve(a,r,h,0,t,gain)
    idx.push(i-3,i-2,i,i-2,i-1,i,i-1,i-3,i)
    continue
   }
   // A triangular section catches light from below as well
   // as across the hall, where flat ribbon arms turn edge-on.
   const [u,v]=points[j-1]??points[j],[x,y]=points[j+1]??points[j]
   const scale=w/Math.hypot(y-v,x-u),dr=(y-v)*scale,dh=(u-x)*scale
   curve(a,r-dr*.48,h-dh*.48,-w,t,gain)
   curve(a,r-dr*.48,h-dh*.48,w,0xe9ddc9,gain)
   curve(a,r+dr,h+dh,0,0xfffdf3,gain)
   if(i===n)continue
   for(let j=0;j<3;j++){
    const p=i+j,q=i+(j+1)%3
    idx.push(p-3,q-3,p,p,q-3,q)
   }
  }
 }
 function lathe(rows,n){
  const start=xyz.length/3
  for(const [r,y,t] of rows){
   const first=xyz.length/3
   for(let j=0;j<n;j++){
    const i=first+j,k=first+(j+1)%n
    curve(j*2*pi/n,r,y,0,j%3===0?0xfffce9:t)
    if(first>start)idx.push(i-n,k-n,i,i,k-n,k)
   }
  }
 }
 const warm=0xd4ad75,clear=0x9e9384
 lathe([[0,3.32,ivory],[.135,3.5,stone],[.047,3.67,warm],[.26,3.79,stone],
  [.32,3.94,ivory],[.16,4.04,clear],[.23,4.3,ivory],[.14,4.43,warm],
  [.27,4.64,stone],[.14,4.74,ivory],[.19,4.9,warm],[.11,5.14,stone],
  [.075,5.38,ivory],[.14,5.5,stone],[.055,5.62,warm],[.082,5.82,ivory],
  [.06,6.21,stone],[.18,6.36,warm],[0,6.54,ivory]],9)
 // Cut the pendants as two triangular pyramids meeting at the girdle.
 function drop(a,r,top,waist,tip,w){
  const n=xyz.length/3
  curve(a,r,top,0,warm)
  curve(a,r-w*.48,waist,-w,clear)
  curve(a,r-w*.48,waist,w,ivory)
  curve(a,r+w,waist,0,0xfffdf3)
  curve(a,r,tip,0,ivory)
  for(let j=0;j<3;j++){
   const p=n+1+j,q=n+1+(j+1)%3
   idx.push(n,p,q,n+4,q,p)
  }
 }
 // Only the candle tips carry high linear colour values. The bowls and
 // pendants retain their shading, all in the same instanced mesh.
 function tier(count,r,y,offset){
  for(let i=0;i<count;i++){
   const a=(i+offset)*2*pi/count
   strip([[.12,y-.29,.031,warm],[r*.48,y-.24,.024,clear],
    [r*.66,y-.37,.026,ivory],[r*.84,y-.42,.026,stone],
    [r*.98,y-.32,.024,ivory],
    [r,y-.087,.024,clear],[r,y,.098,warm],[r,y+.045,.023,ivory],
    [r,y+.195,.019,0xffdf9a],[r,y+.23,.045,0xfffcee,7],[r,y+.335,0,0xffffff,7]],a)
   if(i%2===0)drop(a,r*.84,y-.42,y-.555,y-.64,.051)
  }
 }
 // The small glass crown ends below the chain, above the topmost lights.
 for(let i=0;i<8;i++){
  const a=i*pi/4
  strip([[.05,5.81,.023,warm],[.18,5.87,.031,ivory],[.264,6,.035,clear],
   [.241,6.087,.031,ivory],[.153,6.105,.031,stone],[.13,6.035,.023,clear],
   [.172,6.002,.02,ivory]],a)
  strip([[.104,3.51,.021,warm],[.28,3.57,.035,clear],[.41,3.71,.032,ivory],
   [.408,3.81,.024,stone],[.354,3.856,.022,ivory],[.29,3.83,.026,clear]],a)
 }
 // The broad lower tier spans about 23% of the transverse pair spacing.
 tier(24,.93,4.25,0)
 tier(18,.66,4.6,.5)
 tier(12,.53,4.93,0)
 tier(6,.325,5.22,.5)
 const mesh=g.texturedTriangles(xyz,uv,idx,rgb)
 const glass=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.14,
  emissive:0xffe6bc,emissiveIntensity:.065,flatShading:true})
 const shine=g.paint(128,128,c=>{
  const glow=c.createRadialGradient(64,64,1,64,64,64)
  for(const [i,t] of [[0,'#fffadaec'],[.46,'#ffecb78c'],[1,'#ffdfa000']])glow.addColorStop(i,t)
  c.fillStyle=glow
  c.fillRect(0,0,128,128)
 })
 const flare=new T.MeshBasicMaterial({map:shine,blending:T.AdditiveBlending,transparent:true,opacity:.27,
  depthWrite:false,side:T.DoubleSide})
 return (x,z)=>{
  g.obj(mesh,glass,x,floor,z,1,1,1)
  for(const angle of [0,half])g.face(flare,x,floor+4.87,z,2.74,2.16,angle)
  g.cyl(iron,x,floor+8,z,.024,3.64,.024,6)
  g.cyl(ivory,x,floor+9.81,z,.17,.24,.63,16)
  g.cyl(0xb79866,x,floor+9.69,z,.14,.12,.19,12)
 }
}

// Fold the plaster across a raised centre vein. All the leaves, stems and
// profile bands of a casting share a single opaque vertex-colour batch.
function stucco(g){
 const xyz=[],uv=[],rgb=[],idx=[],tone=new T.Color()
 function vertex(x,h,z,t){
  xyz.push(x,h,z)
  uv.push(0,0)
  tone.setHex(t)
  rgb.push(tone.r,tone.g,tone.b)
 }
 function join(i,n){
  idx.push(i-n,i-n+1,i,i,i-n+1,i+1)
 }
 function sprig(points,h,depth){
  for(const [j,[x,z,w]] of points.entries()){
   const [u,v]=points[j-1]??points[j],[a,b]=points[j+1]??points[j]
   const k=w/Math.hypot(a-u,b-v),dx=(b-v)*k,dz=(u-a)*k
   const i=xyz.length/3
   vertex(x-dx,h,z-dz,0xb6a48e)
   vertex(x,h-depth,z,0xfffcf2)
   vertex(x+dx,h,z+dz,0xe3d6c1)
   if(j){join(i,3);join(i+1,3)}
  }
 }
 function mould(path,profile,x0=0,z0=0){
  for(const [j,[sx,sz,h,t]] of profile.entries()){
   const start=xyz.length/3
   for(const [x,z] of path)vertex(x0+x*sx,h,z0+z*sz,t)
   if(j)for(let i=0;i<path.length-1;i++)join(start+i,path.length)
  }
 }
 return {sprig,mould,finish:()=>g.texturedTriangles(xyz,uv,idx,rgb)}
}

// From the end of the long axis to the waist. Mirror the same contour
// for the painting and the beads so the cropped corners have no seams.
function cartouche(g,centre){
 const quadrant=centre?
  [[0,4.215],[1.16,4.215],[1.28,3.98],[1.48,3.83],[1.79,3.76],[1.79,2.4],
   [2.105,1.98],[2.326,1.45],[2.45,.82],[2.49,0]]:
  [[0,4.215],[1.48,4.215],[1.56,4.04],[1.83,3.8],[2.2,3.65],[2.49,3.61],[2.49,0]]
 const path=[]
 for(const [s,k] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
  const arc=s===k?quadrant:quadrant.slice().reverse()
  for(const [x,z] of arc.slice(0,-1))path.push([s*x,k*z])
 }
 const xyz=[0,0,0],uv=[.5,.5],idx=[]
 for(const [j,[x,z]] of path.entries()){
  xyz.push(x,0,z)
  uv.push(.5+x/4.98,.5+z/8.43)
  idx.push(0,(j+1)%path.length+1,j+1)
 }
 const frame=stucco(g)
 const profile=[[0,9.912,0xbc8945],[.045,9.828,0xf2cc80],[.075,9.867,stone],
  [.14,9.8,ivory],[.19,9.84,0xa59683],[.24,9.75,stone],[.335,9.67,0xfffaf0],
  [.41,9.72,ivory],[.46,9.82,0xaf9e88],[.55,9.775,ivory],[.63,9.99,stone]]
 frame.mould([...path,path[0]],profile.map(([d,h,t])=>[1+d/2.49,1+d*(4.86/4.215-1)/.63,h,t]))
 return {art:g.texturedTriangles(xyz,uv,idx),rim:frame.finish()}
}

function rose(c,x,z,r,h){
 const path=[]
 for(let j=0;j<=12;j++){
  const a=j*pi/6
  path.push([Math.sin(a),Math.cos(a)])
 }
 // A stepped boss inside twelve overlapping acanthus leaves.
 for(let j=0;j<12;j++){
  const a=j*pi/6
  const leaf=[[.16,0,.03],[.42,.09,.135],[.71,.13,.115],[1,.04,.008]]
  c.sprig(leaf.map(([d,b,w])=>[x+r*(d*Math.sin(a)+b*Math.cos(a)),
   z+r*(d*Math.cos(a)-b*Math.sin(a)),r*w]),h,.12)
 }
 c.mould(path,[[r*.49,r*.49,h+.06,stone],[r*.37,r*.37,h-.138,ivory],
  [r*.27,r*.27,h-.104,stone],[.001,.001,h-.116,ivory]],x,z)
 for(let j=0;j<6;j++){
  const a=j*pi/3
  c.sprig([[x,z,.014],[x+r*.17*Math.sin(a),z+r*.17*Math.cos(a),r*.09],
   [x+r*.35*Math.sin(a),z+r*.35*Math.cos(a),.009]],h-.115,.065)
 }
}

function bayFoliage(g){
 const c=stucco(g)
 for(const s of [-1,1]){
  rose(c,s*lampOffset,0,.65,9.925)
  for(const k of [-1,1]){
   rose(c,s*4.32,k*3.4,.82,9.948)
   function stem(points){
    c.sprig(points.map(([x,z,w])=>[x*s,z*k,w]),9.997,.103)
   }
   stem([[lampOffset-.12,.31,.05],[4.14,.86,.077],[4.23,1.52,.07],[4.08,1.95,.062],
    [3.77,2.07,.062],[3.53,1.86,.057],[3.58,1.58,.052],[3.76,1.56,.017]])
   stem([[4.19,1.34,.04],[4.62,1.73,.125],[4.92,1.68,.012]])
   stem([[4.16,1.17,.03],[4.48,1.24,.118],[4.82,1.09,.009]])
   stem([[4.16,1.79,.04],[4.42,2.16,.128],[4.36,2.69,.019]])
   stem([[4.05,3.7,.06],[3.88,4.22,.08],[3.52,4.58,.079],[3.15,4.72,.066],
    [2.74,4.68,.073],[2.61,4.46,.065],[2.76,4.3,.048],[2.92,4.41,.016]])
   stem([[3.46,4.56,.05],[3.72,4.85,.144],[4.18,4.98,.009]])
   stem([[3.85,4.15,.036],[4.29,4.45,.135],[4.85,4.36,.008]])
   stem([[3.62,4.4,.026],[3.45,3.97,.16],[3.5,3.62,.009]])
   stem([[4.71,3.66,.042],[5.06,3.22,.077],[5.11,2.68,.06],
    [4.93,2.44,.05],[4.75,2.5,.03],[4.81,2.64,.01]])
  }
 }
 return c.finish()
}

function crossField(g){
 const c=stucco(g)
 rose(c,0,0,.77,9.608)
 for(const s of [-1,1])for(const k of [-1,1]){
  const branch=points=>c.sprig(points.map(([x,z,w])=>[s*x,k*z,w]),9.65,.069)
  branch([[3.46,.01,.04],[3.95,.25,.058],[4.4,.32,.053],[4.89,.16,.012]])
  branch([[3.97,.23,.012],[4.26,.105,.094],[4.6,.062,.007]])
  branch([[3.51,.05,.024],[3.67,.265,.112],[3.94,.39,.009]])
 }
 return c.finish()
}

function plafond(g){
 const panels=allegories(g)
 const chandelier=venetian(g),ends=cartouche(g,false),centre=cartouche(g,true)
 const plaster=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
 const foliage=bayFoliage(g),cross=crossField(g)
 for(let i=-1;i<=1;i++){
  const z=Z+i*12.32,{art,rim}=i===0?centre:ends
  for(const s of [-1,1])chandelier(X+s*lampOffset,z)
  g.obj(rim,plaster,X,floor,z,1,1,1)
  g.obj(foliage,plaster,X,floor,z,1,1,1)
  g.obj(art,panels[i+1],X,floor+9.912,z,1,1,1)
 }
 for(const s of [-1,1]){
  g.box(ivory,X+s*5.61,floor+9.818,Z,.24,.24,38)
  for(let j=-1;j<=1;j+=2){
   const z=Z+j*6.16
   g.box(ivory,X+s*3.46,floor+9.855,z,4.12,.21,1.5)
   g.box(stone,X+s*3.46,floor+9.738,z,3.64,.06,1.12)
   g.box(ivory,X+s*3.46,floor+9.691,z,3.52,.066,1)
  }
  g.obj(cross,plaster,X,floor,Z+s*6.16,1,1,1)
  g.cyl(ivory,X,floor+9.837,Z+s*6.16,.85,.23,1.16,16)
  g.cyl(stone,X,floor+9.68,Z+s*6.16,.44,.12,.79,16)
 }
}

function galleryStools(stool){
 for(const {offset,width} of hallFields){
  const n=width>4?3:2
  for(let i=0;i<n;i++)stool(-44.95,Z+offset+(i-(n-1)/2)*1.32)
 }
}

function museumEdge(g,block){
 const stool=hallStools(g)
 // Continuous low barriers enclose the stools. Leave a gap in both
 // end runs and end the long return before the side doorway.
 function rail(x,z,n,length,along){
  const a=along?half:0
  g.box(iron,x,floor+.898,z,length,.047,.034,a)
  for(let i=0;i<=n;i++){
   const u=length*(i/n-.5),px=x+Math.cos(a)*u,pz=z+Math.sin(a)*u
   g.cyl(iron,px,floor+.478,pz,.023,.92)
   g.cyl(iron,px,floor+.028,pz,.114,.036,.103,24)
  }
 }
 rail(-44.52,Z,17,37.58,true)
 block(-44.99,Z,1,37.58)
 galleryStools(stool)
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   const x=X+3.94*side
   const exit=side===1&&s===-1
   const width=exit?3.5:4.03,z=Z+(exit?19.14:18.79)*s
   rail(x,z,2,width,false)
   block(x,z+.42*s,width,.94)
   for(const j of [-1,0,1])stool(x+1.25*j,z+(exit ? .39 : .59)*s)
  }
 }
}

function head(c,x,y,k){
 const hair=k%2?'#a78d72':'#493428'
 oval(c,hair,x-2,y-2,14,19)
 for(let j=0;j<14;j++){
  const a=j*.34-2.7
  oval(c,hair,x-3+13*Math.sin(a),y-13*Math.cos(a),5,7)
 }
 oval(c,'#975634',x+3,y+1,10,14)
 oval(c,'#e1b382',x+5,y+2,8.3,12)
 oval(c,'#f3d09d',x+8,y,4,8)
 oval(c,'#583728',x+5,y-2,3,1)
 oval(c,'#ac6250',x+6,y+7,3,1)
 oval(c,'#f8ead1',x-3,y+16,16,5,.25)
}

function study(c,k,r){
 const cloak=['#7b2c20','#253c4a','#815b36','#5c3028','#2b4952','#645140'][k%6]
 const sky=c.createLinearGradient(0,0,0,192)
 sky.addColorStop(0,'#474644')
 sky.addColorStop(.51,'#dbc198')
 sky.addColorStop(1,'#64452e')
 c.fillStyle=sky
 c.fillRect(0,0,192,192)
 for(let j=0;j<65;j++)oval(c,j%2?'#414b512e':'#ffedcd31',r()*192,r()*140,8+r()*30,r()*11,-.22)
 for(let i=0;i<4;i++){
  oval(c,'#302922',i*54,179+r()*17,64,30+r()*20)
  oval(c,'#847558',i*51,172+r()*17,46,16)
 }
 if(k<6){
  const x=45+k*19
  for(let i=-1;i<=1;i++){
   c.save()
   c.translate(x+i*44,81+Math.abs(i)*23)
   c.rotate(i*.31-.12)
   oval(c,'#483426',1,27,19,49)
   oval(c,i?cloak:'#ae7549',3,29,17,45)
   oval(c,'#ecbd90',17,5,21,4,-.54)
   for(let j=0;j<9;j++)oval(c,'#ffedbc2a',r()*20-7,37,2,21+r()*16,.24)
   c.scale(.69,.69)
   head(c,0,-36,k+i)
   c.restore()
  }
 }else{
  oval(c,'#433323',163,85,54,170)
  oval(c,'#a56f3c',135,49,12,116,.38)
  oval(c,cloak,92,170,75,78,.15)
  oval(c,'#c9a265',94,142,8,66,.85)
  c.save()
  c.translate(88,65)
  c.scale(1.98,1.98)
  head(c,0,0,k)
  c.restore()
 }
 patina(c,r)
}

function patina(c,r){
 for(let i=0;i<990;i++)oval(c,i%2?'#ffebc419':'#1c201922',r()*192,r()*192,r()*5,.22+r()*.77,-.32)
 const rim=c.createRadialGradient(96,93,42,96,96,128)
 rim.addColorStop(0,'#45291700')
 rim.addColorStop(1,'#21160fb0')
 c.fillStyle=rim
 c.fillRect(0,0,192,192)
}

function paintings(g){
 let seed=8077
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const atlas=g.paint(768,768,c=>{
  for(let k=0;k<11;k++){
   c.save()
   c.translate(k%4*192,Math.floor(k/4)*192)
   c.beginPath()
   c.rect(0,0,192,192)
   c.clip()
   study(c,k,r)
   c.restore()
  }
 })
 atlas.anisotropy=4
 // Portrait cells keep small woven details out of the square painting grid.
 const cloth=g.paint(640,552,c=>{
  for(let k=0;k<4;k++){
   c.save()
   c.translate(k*160+2,2)
   c.scale(156/100,548/344)
   pierCloth(c,k)
   c.restore()
  }
 })
 cloth.anisotropy=4
 return Array.from({length:15},(_,i)=>{
  if(i>=11){
   const map=cloth.clone()
   map.repeat.set(156/640,548/552)
   map.offset.set(((i-11)*160+2)/640,2/552)
   return new T.MeshStandardMaterial({map,roughness:.83})
  }
  const map=atlas.clone()
  map.repeat.set(188/768,188/768)
  map.offset.set((i%4*192+2)/768,((3-Math.floor(i/4))*192+2)/768)
  return new T.MeshStandardMaterial({map,roughness:.64})
 })
}

function column(g,m,block,x,z){
 g.shadow(x,z,1.42,1.42,8.455)
 g.box(stone,x,floor+.29,z,.72,.56,.72)
 g.box(m.marble,x,floor+.65,z,.8,.16,.8)
 g.cyl(m.marble,x,floor+3.26,z,.29,5.08,.24,12)
 for(const h of [.79,5.74])g.cyl(m.gilding,x,floor+h,z,.32,.09,.32,12)
 g.cyl(ivory,x,floor+5.92,z,.27,.25,.49,12)
 g.box(m.marble,x,floor+6.23,z,.92,.4,.92)
 block(x,z,.8,.8)
}

function galleryPicture(w,m,timber,id,u,y,width,height){
 w.trim(timber,u,y,.208,width+.28,height+.29,.165)
 w.trim(m.gilding,u,y,.291,width+.21,height+.21,.074)
 w.trim(ebony,u,y,.324,width+.12,height+.12,.061)
 w.trim(m.gilding,u,y,.35,width+.054,height+.055,.032)
 w.panel(m.art[id],u,y,.372,width,height)
}

// Six allegories in the five fields (two in the broad middle one).
// The smaller portraits fit the unoccupied window piers and the end door.
function galleryWalls(g,m,timber){
 const {inner,outer,windows}=danske
 const inside=wall(g,inner,Z,-half),outside=wall(g,outer,Z,half)
 galleryBacks(inside,m)
 let id=0
 for(const {offset,width} of hallFields){
  const count=offset===0?2:1,span=width/count
  for(let i=0;i<count;i++){
   const u=offset+(i-(count-1)/2)*span
   galleryPicture(inside,m,timber,id++,u,2.95,Math.min(span-.49,3.45),2.94)
  }
 }
 for(const z of windows)sash(outside,m,Z-z,1.17,3.98,z===windows[0]?1.68:2.15)
 for(const i of [1,3,4,6]){
  const z=(windows[i]+windows[i+1])/2
  galleryPicture(outside,m,timber,id++,Z-z,2.95,1.36,2.02)
 }
 const end=wall(g,galleryAxis,Z+20,pi)
 closedPair(end,m,0)
 galleryPicture(end,m,timber,id,0,4.39,1.58,2.35)
}

function danskeGalleri(g,m,timber,block){
 galleryWalls(g,m,timber)
 const {outer,inner,windows}=danske
 const x=galleryAxis,width=inner-outer
 for(const i of [0,2,5,7]){
  const z=(windows[i]+windows[i+1])/2
  for(const px of [outer+.84,inner-.84])column(g,m,block,px,z)
  g.box(ivory,x,floor+6.414,z,width-.34,.31,.78)
  g.box(m.gilding,x,floor+6.24,z,width-.42,.048,.44)
 }
 const lamp=new T.MeshStandardMaterial({color:0xffe6c1,emissive:0xffd697,emissiveIntensity:.71})
 for(let i=-2;i<=2;i++){
  const z=Z+i*8
  g.cyl(iron,x,floor+5.74,z,.024,1.6,.024,6)
  g.cyl(m.gilding,x,floor+5.03,z,.41,.26,.084,8)
  g.cyl(lamp,x,floor+4.57,z,.22,.71,.36,8)
  g.cyl(m.gilding,x,floor+4.1,z,.05,.22,.26,8)
 }
}

export function buildGreatHall(geometry,timber,block){
 const g=geometry,m=finishes(g)
 pavement(g)
 for(const s of [-1,1]){
  const end=wall(g,X,Z+s*20,s>0?pi:0)
  balcony(end,m,13.74,1.24,7,false)
  shellFan(g,m,Z+s*20,-s)
  balcony(wall(g,X+s*7,Z,-s*half),m,39.74,1.24,17,s>0)
 }
 galleryDoors(g,wall(g,X-7,Z,half),m)
 courtPiers(g,m,block)
 plafond(g)
 museumEdge(g,block)
 danskeGalleri(g,m,timber.walnut,block)
}
