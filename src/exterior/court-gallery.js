import {galleryStone,wicketHeight,wicketFlight} from './wicket-flight.js'
import * as T from 'three'
import {finishSurface} from './vaults.js'

// Six treads wrap around the ends of the landing. The two narrower flights
// descend to the low arcade and the archive lane; the middle stays level.
const rise=.135,steps=6,landing=rise*steps
const toe=36.3,going=.36,side=83.8,turn=39.48,exit=turn+steps*going
const wicket=80.98,half=.76,back=42.32

export function galleryHeight(x,z){
  const u=Math.abs(x-73)
  if(z>41.55&&Math.abs(u-7.2)>2.24)return 0
  if(z>=turn&&Math.abs(x-wicket)<=half)return wicketHeight(z,turn,landing)
  const approach=Math.min((z-toe)/going,(side-73-u)/.26)
  const descent=u<2.24&&z<back?steps:(exit-z)/going
  return rise*Math.max(0,Math.min(steps,approach+.5,descent+.5))
}

function stairFlights(g){
  const {course,finish}=galleryStone(g)
  const flight=(x,w)=>{
    for(let i=0;i<steps;i++){
      const h=(steps-i)*rise
      course(x,h,turn+(i+.5)*going,w,rise,going,.67+.055*i)
    }
  }
  for(let i=0;i<steps;i++){
    const edge=toe+i*going,h=(i+1)*rise
    course(73,h,(38.9+edge)/2,2*(side-73-i*.26),rise,38.9-edge,1-i*.045)
  }
  // Extend the top flags into the three mouths, between the pier feet.
  for(const x of [65.8,73,80.2]){
    const end=x===73?back:turn
    course(x,landing,(38.9+end)/2,4.48,landing,end-38.9,.76)
    g.shadow(x,39.14,5,4,landing+.012)
  }
  flight(65.8,4.48)
  wicketFlight(course,wicket,turn,landing)
  finish()
}

// A round or segmental cut-out. Continue the spandrel up to the high
// vault, or stop at the spring of the next larger arch.
function soffit({obj},m,x,y,z,r,rise,top,depth){
  const outline=new T.Shape()
  outline.moveTo(-r,top-y)
  outline.lineTo(-r,0)
  outline.absellipse(0,0,r,rise,Math.PI,0,true)
  outline.lineTo(r,top-y)
  outline.closePath()
  const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:12})
  // Smooth the reveal only; leave a crisp arris on each flat face.
  finishSurface(g,(u,v,w,n,uv,i)=>{
    if(n.getY(i)>=0||n.getZ(i))return new T.Color(1,1,1)
    const a=Math.atan2(u/r,v/rise)
    const nx=Math.sin(a)/r,ny=Math.cos(a)/rise,k=-1/Math.hypot(nx,ny)
    n.setXYZ(i,nx*k,ny*k,0)
    uv.setXY(i,a*(r+rise)/2,w)
    return new T.Color(.72,.7,.67)
  })
  obj(g,m,x,y,z,1,1,1)
}

// Keep a single red plinth under the pale street elevation. The two
// deep bottom courses in F-detail3s give way to shallower header stones.
function streetPlinth({box,iron},f){
  // S0: dull rose and grey stones with mottled faces on the street side.
  const red=[0xa48779,0xb1988d,0x806e67,0x99827b].map((color,i)=>
    new T.MeshStandardMaterial({map:f.ashMaps[i],color,roughness:.94}))
  const courses=[0,.84,1.63,2.1,2.58]
  const stone=(m,a,b,y,h)=>box(m,(a+b)/2,y,41.105,b-a,h,.51)
  for(const [a,b] of [[77.96,wicket-half],[wicket+half,85.16],[89.64,90.52],[91.56,92]]){
    const n=Math.ceil((b-a)/1.17),pitch=(b-a)/n
    stone(red[2],a,b,1.29,2.58)
    for(let i=0;i<4;i++){
      const lo=courses[i],hi=courses[i+1],shift=i%2*.5
      for(let j=0;j<n+shift;j++){
        const left=Math.max(a,a+pitch*(j-shift)),right=Math.min(b,a+pitch*(j+1-shift))
        box(red[(i+j)%4],(left+right)/2,(lo+hi)/2,41.36,right-left-.013,hi-lo-.012,.065)
      }
    }
  }
  for(const [a,b] of [[77.96,85.16],[89.64,92]]){
    // Butt against the arcade lining at 40.86 and the moulding at 2.812.
    box(red[2],(a+b)/2,2.696,41.11,b-a,.232,.5)
    box(f.mould,(a+b)/2,2.86,41.18,b-a,.096,.48)
  }
  box(red[2],wicket,2.7,41.38,1.64,.234,.071)
  // Narrow closed service door in the archive-side pier.
  box(iron,91.04,1.29,41.127,1.05,2.58,.075)
  for(let i=-3;i<=3;i++)box(0x413b35,91.04+i*.134,1.24,41.17,.126,2.43,.047)
  box(f.mould,91.04,.061,41.283,1.04,.122,.27)
  box(red[2],91.04,2.51,41.27,1.04,.14,.245)
  box(iron,90.71,1.17,41.225,.17,.045,.086)
}

// F-detail3s: square lintel at the lower end; from the bicycle court the
// entrance is round-headed and offset towards the archive.
function archivePassage(g,f,block,wash,vault,red){
  const {box}=g
  const head=2.19
  const lining=[0x887368,0x806956,0x91786d].map((color,i)=>
    new T.MeshStandardMaterial({color,map:f.ashMaps[i],roughness:.94}))
  for(const s of [-1,1]){
    const edge=80.2+s*2.24,jamb=wicket+s*half
    const x=(edge+jamb)/2,w=Math.abs(edge-jamb)
    block(x,40.8,w,2.06)
    box(red[2],x,head/2,40.4,w,head,.9)
    // Shade the inside returns and carry the beds down the short flight.
    const beds=[0,.84,1.63,2.1,head]
    for(let i=0;i<4;i++){
      const lo=beds[i],hi=beds[i+1]
      box(lining[i%3],jamb+s*.008,(lo+hi)/2,40.67,.042,hi-lo-.012,1.416)
    }
    box(wash,x,(3.3+head)/2,40.405,w,3.3-head,.91)
    const n=Math.ceil(w/1.05),run=w/n
    for(let i=0;i<4;i++)for(let j=0;j<n;j++)
      box(red[(i+j)%4],x+(j-(n-1)/2)*run,(i+.5)*head/4,39.934,run-.014,head/4-.014,.078)
  }
  // Match the flat shoulders to the wall. Only the curved return is shaded.
  soffit(g,vault,wicket,head,39.95,half,half,3.3,.91)
  const angle=Math.PI/11
  const cut=new T.Shape()
  cut.absarc(0,0,half-.01,-angle*.48,angle*.48)
  cut.absarc(0,0,half+.32,angle*.48,-angle*.48,true)
  cut.closePath()
  const stone=new T.ExtrudeGeometry(cut,{depth:.1,bevelEnabled:false,curveSegments:2})
  for(let i=0;i<11;i++){
    const key=i===5
    g.obj(stone,i%2?0x624b40:0x59423a,wicket,head,key?39.822:39.868,1,1,key?1.5:1,0,0,(i+.5)*angle)
  }
  box(red[2],wicket,3.285,39.9,.45,.11,.14)
  // The street lintel begins at z=40.86; stop the inside stone there.
  box(red[2],wicket,2.7,40.8025,2*half,.24,.115)
  streetPlinth(g,f)
}

function lowArcade(g,f,block,wash,vault){
  // The existing return pier at x=65.20 carries both inner arches.
  // Leave the opening towards the palace narrower than its neighbour.
  soffit(g,vault,65.8,3.88,40.09,2.24,2.14,9.3,1.17)
  for(const [x,r] of [[64.18,.62],[66.82,1.22]]){
    soffit(g,vault,x,3.7,41.24,r,1.14,6.53,1.06)
  }
  g.box(wash,65.2,1.87,41.77,.67,3.54,1.03)
  g.box(f.mould,65.2,.46,41.77,.75,.86,1.09)
  g.box(f.mould,65.2,3.61,41.77,.96,.2,1.12)
  g.box(wash,65.2,5.1,41.77,.8,2.82,1.06)
  for(const s of [-1,1]){
    const x=65.8+s*2.48
    g.box(wash,x,3.25,41.675,.48,6.5,1.31)
    block(x,41.6,.48,1.44)
  }
}

function doorLeaves({box,orb,iron,gold,obj},{panes}){
  const z=back-.11
  const shape=new T.Shape()
  shape.moveTo(0,0)
  shape.lineTo(.5,.4)
  shape.lineTo(.5,.575)
  shape.lineTo(0,.175)
  shape.closePath()
  const board=new T.ExtrudeGeometry(shape,{depth:.046,bevelEnabled:false})
  box(iron,73,2.64,z,2.26,3.68,.22)
  for(const s of [-1,1]){
    const x=73+s*.53
    box(0x39211e,x,2.18,z-.13,1.038,2.71,.074)
    // Paired runs of chevrons stop at the rail below the glazed transom.
    for(const side of [-1,1])for(let i=0;i<12;i++)
      obj(board,i%2?0x502e26:0x472722,x+side*.504,.87+i*.186,z-(side<0?.207:.161),1,1,1,side<0?0:Math.PI)
    box(panes[1],x,4,z-.13,.98,.78,.045)
    box(iron,x,4,z-.17,.048,.8,.055)
    orb(gold,73+s*.096,2.09,z-.24,.054,.054,.067)
  }
  box(iron,73,3.56,z-.176,2.17,.094,.1)
  box(0x39211e,73,2.2,z-.211,.075,2.71,.067)
  for(const s of [-1,1]){
    box(iron,73+s*1.049,2.68,z-.19,.092,3.67,.08)
    box(0x502e26,73+s*.53,.937,z-.212,1.01,.188,.064)
  }
  box(0x502e26,73,3.475,z-.21,2.12,.08,.063)
}

function doorSurround(g,f){
  const {box,cyl}=g,{mould,sandstone}=f
  const z=back-.34,shaft=f.limewash(0xb4a795,.92)
  for(const s of [-1,1]){
    const x=73+1.42*s
    box(mould,73+1.19*s,2.7,z+.19,.16,3.78,.32)
    cyl(shaft,x,2.73,z,.177,3.38,.153)
    for(const y of [1,4.45]){
      cyl(mould,x,y,z,.221,.1)
      box(sandstone,x,y+(y<2?-.11:.11),z,.46,.17,.48)
    }
  }
  box(mould,73,4.69,z,3.53,.21,.6)
  box(sandstone,73,4.94,z+.05,3.38,.29,.45)
  box(mould,73,5.13,z,3.89,.12,.76)
  box(sandstone,73,5.23,z-.04,3.99,.084,.81)
  for(let j=-7;j<=7;j++)box(mould,73+j*.214,5.014,z-.197,.12,.115,.121)
  const field=new T.Shape()
  field.moveTo(-1.88,0)
  field.quadraticCurveTo(0,1.32,1.88,0)
  field.closePath()
  g.obj(new T.ExtrudeGeometry(field,{depth:.39,bevelEnabled:false}),sandstone,73,5.19,back-.39,1,1,1)
  const rim=new T.Shape()
  rim.moveTo(-1.96,0)
  rim.quadraticCurveTo(0,1.44,1.96,0)
  rim.lineTo(1.96,.14)
  rim.quadraticCurveTo(0,1.58,-1.96,.14)
  rim.closePath()
  g.obj(new T.ExtrudeGeometry(rim,{depth:.66,bevelEnabled:false}),mould,73,5.14,back-.74,1,1,1)
}

function middleBay(g,f,block,wash,vault){
  // Turn under the stable return rather than exposing its flat underside.
  soffit(g,vault,73,4.92,40.35,2.24,1.52,6.53,back-40.35)
  g.box(wash,73,7.92,40.63,4.48,2.78,.56)
  g.box(wash,73,3.26,back+.16,5.28,6.52,.32)
  g.box(f.mould,73,.45,back+.33,5.29,.9,.13)
  g.box(f.sandstone,73,.96,back+.345,5.34,.12,.19)
  block(73,back-.1,5.28,1.08)
  for(const s of [-1,1]){
    const x=73+2.44*s
    g.box(wash,x,3.26,(40.86+back)/2,.42,6.52,back-40.86)
    g.box(f.mould,x,1.13,41.82,.52,.65,1.12)
    block(x,41.7,.52,1.68)
  }
  doorLeaves(g,f)
  doorSurround(g,f)
}

function pendants({box,cyl,iron}){
  for(const x of [58.6,65.8,73,80.2,87.4]){
    cyl(iron,x,8.48,39.74,.016,1.55)
    box(0xceccc0,x,7.33,39.74,.38,.76,.38)
    for(const s of [-1,1]){
      box(iron,x,7.33+s*.38,39.74,.44,.05,.44)
      for(const t of [-1,1])box(iron,x+s*.19,7.33,39.74+t*.19,.027,.75,.027)
    }
  }
}

export function buildCourtGallery(geometry,facades,block,red){
  const wash=facades.limewash(0x897b6b,.96)
  const vault=facades.limewash(0x897b6b,.96,true)
  stairFlights(geometry)
  archivePassage(geometry,facades,block,wash,vault,red)
  middleBay(geometry,facades,block,wash,vault)
  lowArcade(geometry,facades,block,wash,vault)
  pendants(geometry)
}
