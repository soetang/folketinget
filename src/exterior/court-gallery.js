import {crossFront,crossBack,onCrossWalk} from './gallery-plan.js'
import {galleryStone,wicketHeight,wicketFlight} from './wicket-flight.js'
import * as T from 'three'
import {finishSurface} from './vaults.js'

// Six treads wrap around the ends of the landing. The two narrower flights
// descend to the low arcade and the archive lane; the middle stays level.
const rise=.135,steps=6,landing=rise*steps
const toe=25.05,going=.36,side=88.3,turn=35.17,exit=turn+steps*going
const wicket=85.48,half=.76,back=38.01

export function galleryHeight(x,z){
  const u=Math.abs(x-77.1)
  if(z>37.24&&Math.abs(u-7.6)>2.24)return 0
  if(z>=turn&&Math.abs(x-wicket)<=half)return wicketHeight(z,turn,landing)
  if(onCrossWalk(x,z))
    return rise*Math.max(0,Math.min(steps,(88.5-x)/.26+.5))
  const approach=Math.min((z-toe)/going,(side-77.1-u)/.26)
  const descent=u<2.24&&z<back?steps:(exit-z)/going
  return rise*Math.max(0,Math.min(steps,approach+.5,descent+.5))
}

function stairFlights(g){
  const {course,finish}=galleryStone(g)
  const flight=(x,w)=>{
    for(let i=0;i<steps;i++){
      const h=(steps-i)*rise
      // Carry the two exposed treads to the recessed return.
      const extra=i>=steps-2?.08:0
      course(x-extra/2,h,turn+(i+.5)*going,w+extra,rise,going,.67+.055*i)
    }
  }
  for(let i=0;i<steps;i++){
    const edge=toe+i*going,h=(i+1)*rise
    course(77.1,h,(27.65+edge)/2,2*(side-77.1-i*.26),rise,27.65-edge,1-i*.045)
  }
  // Extend the top flags into the three mouths, between the pier feet.
  for(const x of [69.5,77.1,84.7]){
    const end=x===77.1?back:turn
    course(x,landing,(27.65+end)/2,4.48,landing,end-27.65,.76)
    g.shadow(x,27.89,5,4,landing+.012)
  }
  // Join the three landing flags only across the open returns. Carry
  // the existing side-step profile down to the road, clear of its axis.
  const z=(crossFront+crossBack)/2,d=crossBack-crossFront
  for(const x of [73.3,80.9])course(x,landing,z,3.12,landing,d,.76)
  for(let i=0;i<steps;i++){
    const h=(steps-i)*rise
    course(86.94+(i+.5)*.26,h,z,.26,h,d,.67+.055*i)
  }
  flight(69.5,4.48)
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
  const stone=(m,a,b,y,h)=>box(m,(a+b)/2,y,36.795,b-a,h,.51)
  for(const [a,b] of [[82.46,wicket-half],[wicket+half,90.06],[94.54,95.73],[96.77,97.21]]){
    const n=Math.ceil((b-a)/1.17),pitch=(b-a)/n
    stone(red[2],a,b,1.29,2.58)
    for(let i=0;i<4;i++){
      const lo=courses[i],hi=courses[i+1],shift=i%2*.5
      for(let j=0;j<n+shift;j++){
        const left=Math.max(a,a+pitch*(j-shift)),right=Math.min(b,a+pitch*(j+1-shift))
        box(red[(i+j)%4],(left+right)/2,(lo+hi)/2,37.05,right-left-.013,hi-lo-.012,.065)
      }
    }
  }
  for(const [a,b] of [[82.46,90.06],[94.54,97.21]]){
    // Butt against the arcade lining at 36.55 and the moulding at 2.812.
    box(red[2],(a+b)/2,2.696,36.80,b-a,.232,.5)
    box(f.mould,(a+b)/2,2.86,36.87,b-a,.096,.48)
  }
  box(red[2],wicket,2.7,37.07,1.64,.234,.071)
  // Narrow closed service door in the archive-side pier.
  box(iron,96.25,1.29,36.817,1.05,2.58,.075)
  for(let i=-3;i<=3;i++)box(0x413b35,96.25+i*.134,1.24,36.86,.126,2.43,.047)
  box(f.mould,96.25,.061,36.973,1.04,.122,.27)
  box(red[2],96.25,2.51,36.96,1.04,.14,.245)
  box(iron,95.92,1.17,36.915,.17,.045,.086)
}

// F-detail3s: square lintel at the lower end; from the bicycle court the
// entrance is round-headed and offset towards the archive.
function archivePassage(g,f,block,wash,vault,red){
  const {box}=g
  const head=2.19
  const lining=[0x887368,0x806956,0x91786d].map((color,i)=>
    new T.MeshStandardMaterial({color,map:f.ashMaps[i],roughness:.94}))
  for(const s of [-1,1]){
    const edge=84.7+s*2.24,jamb=wicket+s*half
    const x=(edge+jamb)/2,w=Math.abs(edge-jamb)
    block(x,36.49,w,2.06)
    box(red[2],x,head/2,36.09,w,head,.9)
    // Shade the inside returns and carry the beds down the short flight.
    const beds=[0,.84,1.63,2.1,head]
    for(let i=0;i<4;i++){
      const lo=beds[i],hi=beds[i+1]
      box(lining[i%3],jamb+s*.008,(lo+hi)/2,36.36,.042,hi-lo-.012,1.416)
    }
    box(wash,x,(3.3+head)/2,36.095,w,3.3-head,.91)
    const n=Math.ceil(w/1.05),run=w/n
    for(let i=0;i<4;i++)for(let j=0;j<n;j++)
      box(red[(i+j)%4],x+(j-(n-1)/2)*run,(i+.5)*head/4,35.624,run-.014,head/4-.014,.078)
  }
  // Match the flat shoulders to the wall. Only the curved return is shaded.
  soffit(g,vault,wicket,head,35.64,half,half,3.3,.91)
  const angle=Math.PI/11
  const cut=new T.Shape()
  cut.absarc(0,0,half-.01,-angle*.48,angle*.48)
  cut.absarc(0,0,half+.32,angle*.48,-angle*.48,true)
  cut.closePath()
  const stone=new T.ExtrudeGeometry(cut,{depth:.1,bevelEnabled:false,curveSegments:2})
  for(let i=0;i<11;i++){
    const key=i===5
    g.obj(stone,i%2?0x624b40:0x59423a,wicket,head,key?35.512:35.558,1,1,key?1.5:1,0,0,(i+.5)*angle)
  }
  box(red[2],wicket,3.285,35.59,.45,.11,.14)
  // The street lintel begins at z=36.55; stop the inside stone there.
  box(red[2],wicket,2.7,36.4925,2*half,.24,.115)
  streetPlinth(g,f)
}

function lowArcade(g,f,block,wash,vault){
  // The existing return pier at x=68.90 carries both inner arches.
  // Leave the opening towards the palace narrower than its neighbour.
  soffit(g,vault,69.5,3.88,35.78,2.24,2.14,9.3,1.17)
  for(const [x,r] of [[67.84,.66],[70.52,1.22]]){
    soffit(g,vault,x,3.7,36.93,r,1.14,6.53,1.06)
  }
  block(68.9,37.46,.75,1.09)
  g.box(wash,68.9,1.87,37.46,.67,3.54,1.03)
  g.box(f.mould,68.9,.46,37.46,.75,.86,1.09)
  g.box(f.mould,68.9,3.61,37.46,.96,.2,1.12)
  g.box(wash,68.9,5.1,37.46,.8,2.82,1.06)
  for(const s of [-1,1]){
    // Recess the palace return 8 cm; keep the split pier and the full boot.
    const x=s<0?66.94:71.98
    g.box(wash,x,3.25,37.365,.48,6.5,1.31)
    block(x,37.29,.48,1.44)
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
  box(iron,77.1,2.64,z,2.26,3.68,.22)
  for(const s of [-1,1]){
    const x=77.1+s*.53
    box(0x39211e,x,2.18,z-.13,1.038,2.71,.074)
    // Paired runs of chevrons stop at the rail below the glazed transom.
    for(const side of [-1,1])for(let i=0;i<12;i++)
      obj(board,i%2?0x502e26:0x472722,x+side*.504,.87+i*.186,z-(side<0?.207:.161),1,1,1,side<0?0:Math.PI)
    box(panes[1],x,4,z-.13,.98,.78,.045)
    box(iron,x,4,z-.17,.048,.8,.055)
    orb(gold,77.1+s*.096,2.09,z-.24,.054,.054,.067)
  }
  box(iron,77.1,3.56,z-.176,2.17,.094,.1)
  box(0x39211e,77.1,2.2,z-.211,.075,2.71,.067)
  for(const s of [-1,1]){
    box(iron,77.1+s*1.049,2.68,z-.19,.092,3.67,.08)
    box(0x502e26,77.1+s*.53,.937,z-.212,1.01,.188,.064)
  }
  box(0x502e26,77.1,3.475,z-.21,2.12,.08,.063)
}

function doorSurround(g,f){
  const {box,cyl}=g,{mould,sandstone}=f
  const z=back-.34,shaft=f.limewash(0xb4a795,.92)
  for(const s of [-1,1]){
    const x=77.1+1.42*s
    box(mould,77.1+1.19*s,2.7,z+.19,.16,3.78,.32)
    cyl(shaft,x,2.73,z,.177,3.38,.153)
    for(const y of [1,4.45]){
      cyl(mould,x,y,z,.221,.1)
      box(sandstone,x,y+(y<2?-.11:.11),z,.46,.17,.48)
    }
  }
  box(mould,77.1,4.69,z,3.53,.21,.6)
  box(sandstone,77.1,4.94,z+.05,3.38,.29,.45)
  box(mould,77.1,5.13,z,3.89,.12,.76)
  box(sandstone,77.1,5.23,z-.04,3.99,.084,.81)
  for(let j=-7;j<=7;j++)box(mould,77.1+j*.214,5.014,z-.197,.12,.115,.121)
  const field=new T.Shape()
  field.moveTo(-1.88,0)
  field.quadraticCurveTo(0,1.32,1.88,0)
  field.closePath()
  g.obj(new T.ExtrudeGeometry(field,{depth:.39,bevelEnabled:false}),sandstone,77.1,5.19,back-.39,1,1,1)
  const rim=new T.Shape()
  rim.moveTo(-1.96,0)
  rim.quadraticCurveTo(0,1.44,1.96,0)
  rim.lineTo(1.96,.14)
  rim.quadraticCurveTo(0,1.58,-1.96,.14)
  rim.closePath()
  g.obj(new T.ExtrudeGeometry(rim,{depth:.66,bevelEnabled:false}),mould,77.1,5.14,back-.74,1,1,1)
}

function middleBay(g,f,block,wash,vault){
  // Turn under the stable return rather than exposing its flat underside.
  soffit(g,vault,77.1,4.92,36.04,2.24,1.52,6.53,back-36.04)
  g.box(wash,77.1,7.92,36.32,4.48,2.78,.56)
  g.box(wash,77.1,3.26,back+.16,5.28,6.52,.32)
  g.box(f.mould,77.1,.45,back+.33,5.29,.9,.13)
  g.box(f.sandstone,77.1,.96,back+.345,5.34,.12,.19)
  block(77.1,back-.1,5.28,1.08)
  for(const s of [-1,1]){
    const x=77.1+2.44*s
    g.box(wash,x,3.26,(36.55+back)/2,.42,6.52,back-36.55)
    g.box(f.mould,x,1.13,37.51,.52,.65,1.12)
    block(x,37.39,.52,1.68)
  }
  doorLeaves(g,f)
  doorSurround(g,f)
}

function pendants({box,cyl,iron}){
  for(const x of [61.9,69.5,77.1,84.7,92.3]){
    cyl(iron,x,8.48,35.43,.016,1.55)
    box(0xceccc0,x,7.33,35.43,.38,.76,.38)
    for(const s of [-1,1]){
      box(iron,x,7.33+s*.38,35.43,.44,.05,.44)
      for(const t of [-1,1])box(iron,x+s*.19,7.33,35.43+t*.19,.027,.75,.027)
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
