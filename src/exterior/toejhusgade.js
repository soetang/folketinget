import {roadSurface} from './asphalt.js'
import * as T from 'three'

// Commons: Tøjhusgade 01–05, Tøjhusgade from Christiansborg, F-detail3s.
// Keep the z=44 crossing under the stable return; the walk ends at the
// chequered speed table well before the quay.
const P=Math.PI,west=84.67,east=97.21,turn=47.21,table=112
const coping=0xb4a592,shade=0x5c534b,slate=0x383c41

const start=36.55,roadAxis=92.1,roadWidth=7.56
const wicket=68,opening=1.38,crossStart=42.82,crossEnd=46.34

export function onToejhusgade(x,z){
  return z>37.24&&z<=table&&x>west+.58&&x<east-.78
}

export function buildToejhusgade(g,f,block){
  const m=finishes(g,f)
  stableFront(g,m,block)
  museum(g,m)
  staldmester(g,m)
  paving(g,f)
  fittings(g,block)
}

// Recessed, barred lights on the archive and Staldmestergården. Give
// each piece of glass its own reflection normal without moving the bars.
export function barredGlass({paint,obj,sky,batch},columns){
  const map=paint(96,96,c=>{
    const tint=c.createLinearGradient(0,0,9,96)
    for(const [t,col] of [[0,'#141619'],[.21,'#485157'],[.54,'#393c3b'],[1,'#212020']])
      tint.addColorStop(t,col)
    c.fillStyle=tint;c.fillRect(0,0,96,96)
    c.fillStyle='#10131761';c.fillRect(0,0,10,96);c.fillRect(0,0,96,11)
    c.fillStyle='#c9d5db39';c.fillRect(89,9,2,79);c.fillRect(8,88,83,2)
  })
  map.anisotropy=8
  const glass=new T.MeshStandardMaterial({map,envMap:sky,envMapIntensity:.74,roughness:.245})
  glass.envMapRotation.copy(batch.scene.backgroundRotation)
  const grid=new T.PlaneGeometry(1,1,columns,2).toNonIndexed()
  const {uv,normal}=grid.attributes
  for(let k=0;k<2*columns;k++){
    const n=new T.Vector3(.025*Math.sin(k*7),.018*Math.cos(k*11),1).normalize()
    for(let i=k*6;i<k*6+6;i++){
      uv.setXY(i,uv.getX(i)*columns-k%columns,uv.getY(i)*2-1+Math.floor(k/columns))
      normal.setXYZ(i,n.x,n.y,n.z)
    }
  }
  return (x,y,z,w,h)=>obj(grid,glass,x,y,z,w,h,1,-P/2)
}

function finishes(g,{dressedBox,linkBed}){
  const {paint,tex}=g
  let seed=34171
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const bond=paint(512,256,c=>{
    c.fillStyle='#a89a83';c.fillRect(0,0,512,256)
    for(let i=0;i<32;i++)for(let j=-1;j<16;j++){
      const x=32*j+16*(i%2),y=8*i
      c.fillStyle=`hsl(${26+rnd()*14} 19% ${26+rnd()*19}%)`
      c.fillRect(x,y,31,7)
      c.fillStyle='#261e1b77';c.fillRect(x,y+6,31,1)
    }
  })
  bond.wrapS=bond.wrapT=T.RepeatWrapping
  bond.anisotropy=12
  bond.repeat.set(1/4.5,1/2.5)
  const stain=plinthWear(paint,rnd)
  return {
    barred:barredGlass(g,3),
    tile:roofTiles(paint,rnd),
    stained:dressedBox(stain,0xffffff),
    brick:dressedBox(bond,0xeeeae4),foot:dressedBox(bond,0xcac5be),
    base:dressedBox(linkBed.map,0x9e9386),
    wash:dressedBox(tex('limewash',.35,.35),0xcebfaa),
    grey:dressedBox(tex('limewash',.24,.24),0xb9b4a9),
    white:dressedBox(tex('limewash',.35,.35),0xded7c9),
    short:sash(paint,3),tall:sash(paint,7),
    reflected:[sash(paint,3,true),sash(paint,7,true)]
  }
}

// S0, S6 and S10: broken patches at the bed and longer streaks by pipes.
// One world-space strip covers both stable ranges without a repeating comb.
const strip=149-start
const plinthRuns=[[37.55,crossStart,0,.014],[crossEnd,wicket-opening,.014,0],[wicket+opening,148.2,0,0]]
function plinthCourses(c,w){
  // Keep block-to-block variation at the masonry joints, independent
  // of the weathering seed used by the rest of the street.
  let seed=746
  for(const [a,b] of plinthRuns){
    for(const row of [0,1]){
      const n=Math.round((b-a)/(row?1.32:1.04)),pitch=(b-a)*w/(strip*n)
      for(let i=0;i<n;i++){
        seed=seed*16807%2147483647
        const x=(a-start)*w/strip+i*pitch,y=row?0:56
        c.fillStyle=seed%2?'#76604713':'#fff9e414'
        c.fillRect(x,y,pitch,row?36:72)
        c.fillStyle='#fffae434';c.fillRect(x+1,y,1,row?36:72)
      }
    }
  }
}

function plinthWear(paint,rnd){
  const w=4096,h=128
  const map=paint(w,h,c=>{
    c.fillStyle='#b4ada1';c.fillRect(0,0,w,h)
    plinthCourses(c,w)
    function patch(z,height){
      const x=(z-start)*w/strip
      for(let j=0;j<52;j++){
        // Break up the tide line without changing the roof tile seed.
        const u=x+44*(rnd()-.5),rise=height*(.18+.65*rnd()**2)
        const foot=h-1-12*rnd()**3,width=.7+2.6*rnd()
        c.fillStyle=j%4?'#302e2715':'#e7deca26'
        c.beginPath()
        for(const side of [-1,1])for(let i=0;i<=10;i++){
          const t=side<0?i/10:1-i/10
          const edge=width*(1-.64*t+.42*Math.sin(u*side+i*13.7))
          c.lineTo(u+side*edge+1.6*Math.sin(x+t*4),foot-rise*t)
        }
        c.fill()
      }
    }
    for(let i=0;i<148;i++)patch(start+strip*rnd(),9+85*rnd()**3)
    for(const [a,b] of [[41,95],[95,148.2]])for(const bay of [3,7,11])
      patch(a+(b-a)*bay/13-.53,118)
    for(let i=0;i<35000;i++){
      c.fillStyle=i%2?'#332f240a':'#ffffee10'
      c.fillRect(w*rnd(),h*rnd(),1,1+rnd()*3)
    }
  })
  map.repeat.set(1/strip,1/1.53)
  map.offset.set(-start/strip,-.75/1.53)
  map.anisotropy=8
  return map
}

function roofTiles(paint,rnd){
  const map=paint(256,256,c=>{
    c.fillStyle='#653e30';c.fillRect(0,0,256,256)
    for(let i=0;i<16;i++)for(let j=0;j<8;j++){
      c.fillStyle=`hsl(16 43% ${37+9*rnd()}%)`
      c.fillRect(i*16,j*32,15,29)
      c.fillStyle='#ffe0b438';c.fillRect(i*16,j*32,4,29)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(1/3.2,1/2.5)
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.88})
}

function sash(paint,rows,bright=false){
  const h=rows*35+12
  const map=paint(144,h,c=>{
    // A broad reflection behind the entire sash, not one sky per pane.
    const sky=c.createLinearGradient(0,0,0,h)
    const tones=bright?['#b3c2c8','#82949e','#565e62','#444c4e']:['#76858e','#495961','#32393e','#262b31']
    const edge=bright?.55:.31
    sky.addColorStop(0,tones[0]);sky.addColorStop(edge,tones[1])
    sky.addColorStop(edge+.11,tones[2]);sky.addColorStop(1,tones[3])
    c.fillStyle=sky;c.fillRect(0,0,144,h)
    for(let i=0;i<4;i++)for(let j=0;j<rows;j++){
      const x=5+33*i+Math.floor(i/2)*3,y=4+35*j+(j>=2?4:0)
      c.fillStyle=(i+2*j)%3?'#1a212736':'#e1e3d921'
      c.fillRect(x,y,30,32)
      c.fillStyle='#27252185';c.fillRect(x,y,30,3)
      c.strokeStyle='#e3ded3';c.lineWidth=3
      c.strokeRect(x-1.5,y-1.5,33,35)
    }
    c.fillStyle='#e3ded3'
    c.fillRect(69,0,6,h);c.fillRect(0,71,144,7)
    c.lineWidth=10;c.strokeRect(0,0,144,h)
  })
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.5})
}

function windows({box,face},m,x,s){
  return (z,y,w,h,trim=coping)=>{
    box(shade,x+s*.045,y,z,.11,h+.15,w+.16)
    const cloudy=Math.sin(z*1.73+y*2.9)<(y>7?.26:-.42)
    const pane=cloudy?m.reflected[Number(h>=1.6)]:h<1.6?m.short:m.tall
    face(pane,x+s*.111,y,z,w,h,s*P/2)
    for(const a of [-1,1])box(trim,x+s*.107,y,z+a*(w+.15)/2,.24,h+.26,.12)
    if(s>0){
      box(0x9b9082,x+.12,y-h/2-.095,z,.292,.077,w+.39)
      box(0x807566,x+.161,y-h/2-.079,z,.25,.022,w+.42)
      box(coping,x+.13,y-h/2-.04,z,.355,.056,w+.45)
      box(shade,x+.11,y+h/2+.189,z,.27,.043,w+.41)
    }else box(trim,x-.13,y-h/2-.09,z,.32,.16,w+.45)
    box(trim,x+s*.085,y+h/2+.088,z,.21,.17,w+.32)
  }
}

// Moulded arch with a dark inset, never a through route.
function arch({box,obj},x,z,b,y,r,color,frame){
  const field=new T.Shape()
  field.absarc(0,0,r,0,P)
  field.lineTo(-r,b-y);field.lineTo(r,b-y)
  const rim=new T.Shape()
  rim.absarc(0,0,r+.16,0,P)
  rim.absarc(0,0,r,P,0,true)
  const profile=(shape,mat,d)=>{
    const mesh=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:12})
    obj(mesh,mat,x-.012,y,z,1,1,1,-P/2)
  }
  profile(field,color,.035)
  profile(rim,frame,.22)
  for(const a of [-1,1])box(frame,x-.12,(b+y)/2,z+a*(r+.08),.22,y-b,.16)
  box(frame,x-.13,y+r+.05,z,.26,.34,.23)
  box(shade,x-.067,y,z,.066,.094,2*r)
  box(shade,x-.065,(b+y)/2,z,.05,y-b,.042)
}

function stableFront(g,m,block){
  const {box}=g
  // The upper return meets the loggia, then the theatre. Below it
  // keep the stable lights clear to the back of their reveals at 84.32.
  const joint=77.96,elbow=79.38,hall=69.84
  const run=(a,b,y,h,near,far)=>box(m.wash,(a+b)/2,y,(near+far)/2,b-a,h,far-near)
  run(joint,west,9.12,5.22,start,turn)
  crossingReturn(g,m,block)
  run(joint,west,5.865,11.73,turn,67.6)
  run(joint,west,9.115,5.23,67.6,elbow)
  run(hall,west,9.115,5.23,elbow,95)
  run(84.33,west,3.25,6.5,67.6,135.08)
  run(83.81,84.33,3.25,6.5,130,135.08)
  run(hall,west,10.44,7.88,95,148.2)
  run(hall,west,3.25,6.5,135.08,148.2)
  block((69.5+west)/2,(turn+67.6)/2,west-69.5,67.6-turn)
  stableBays(g,m,block)
  // Return the dressed stone past the wash at each crossing jamb.
  // Keep the stained panels on their original spacing.
  for(const [a,b,left,right] of plinthRuns){
    const d=b-a,run=d+left+right,center=(a+b+right-left)/2
    box(m.base,west,.315,center,.36,.63,run)
    box(m.base,west,1.52,center,.35,1.5,run)
    for(const [y,h,t,mat] of [[.67,.08,.51,shade],[.74,.06,.54,coping],[2.31,.08,.48,coping],[2.38,.05,.54,coping]])
      box(mat,west,y,center,t,h,run)
    for(let row=0;row<2;row++){
      const n=Math.round(d/(row?1.32:1.04)),pitch=d/n
      for(let i=0;i<n;i++)box(m.stained,west+.188,row?2.06:1.19,a+(i+.5)*pitch,
        .045,row?.421:.851,pitch-.015)
    }
  }
  // Carry the copper back to each joint at the same ridge height.
  function copper(x,a,b){
    const span=west+.31-x
    box(g.green,(x+west+.31)/2,12.58,(a+b)/2,Math.hypot(span,1.68),.26,b-a,0,0,-Math.atan2(1.68,span))
  }
  copper(joint,start,elbow)
  copper(hall,elbow,95)
  box(slate,83.61,16.35,121.6,4.76,.22,53.2,0,0,-1.07)
  box(g.green,76.16,19.74,121.6,12.99,.29,53.2,0,0,-.21)
  box(slate,76.14,16.46,121.6,12.6,4.24,53.14)
}

// S0/S6: carry the stable base right up to the stair jamb. Keep the
// transverse route to Ridebanen under a lower, narrower return.
function crossingReturn({box},m,block){
  const head=2.63,mid=(crossStart+crossEnd)/2
  for(const [a,b] of [[37.08,crossStart],[crossEnd,turn]]){
    box(m.wash,west-.74,head/2,(a+b)/2,1.48,head,b-a)
    block(west-.615,(a+b)/2,1.77,b-a)
  }
  box(m.wash,west-.74,(head+6.51)/2,(start+turn)/2,1.48,6.51-head,turn-start)
  box(shade,west-.63,head,mid,1.45,.085,crossEnd-crossStart)
}

// Keep the gate and long run aligned with the stable interior.
function stableBayCentre(a,j,pitch){
  if(a!==start)return a+(j+.5)*pitch
  if(j<2)return start+(j+.5)*(turn-start)/2
  return 41+(j+.5)*54/13
}

function stableBays(g,m,block){
  const {box}=g
  const glass=windows(g,m,west,1)
  // The stringcourse continues across the change in roof height.
  box(coping,west,6.62,(start+148.2)/2,.45,.21,148.2-start+.06)
  for(const [a,b,n,h,lower,upper] of [[start,95,13,11.73,[5.11,1.28],[9.06,2.86]],
      [95,148.2,13,14.38,[4.23,3.26],[10.3,4.03]]]){
    const pitch=(b-a)/n
    for(let j=0;j<n;j++){
      const z=stableBayCentre(a,j,pitch)
      glass(z,upper[0],1.79,upper[1])
      if(z<turn+1.15)continue
      if(Math.abs(z-wicket)<.01)stablePortal(g,z,block)
      else if(j===6)stableGate(g,z,block)
      else glass(z,lower[0],1.62,lower[1])
      stablePier(g,m,z+(a===start?54/13:pitch)/2,h,j)
    }
    for(const [y,t,d,mat] of [[h-.14,.26,.63,coping],[h,.12,.83,slate]])
      box(mat,west,y,(a+b)/2,d,t,b-a+.06)
  }
}

function stablePier({box,cyl},m,pier,h,j){
  box(m.wash,west+.052,(h+6.62)/2,pier,.135,h-6.62,.75)
  if(Math.abs(pier-wicket)>2.46){
    box(shade,west+.025,4.46,pier,.063,4.12,.78)
    for(let i=0;i<7;i++)box(m.wash,west+.083,2.7+i*.59,pier,.18,.561,.8)
  }
  if(j%4===2){
    const pipe=pier-.53
    cyl(shade,west+.32,h/2,pipe,.063,h)
    for(let i=0;i<5;i++)box(shade,west+.18,.86+i*2.35,pipe,.33,.06,.17)
  }
}

// Tøjhusgade 03: the first pair of leaves sits behind a deep round
// reveal. The more distant gate by the checks is only seen obliquely.
function stablePortal({box,obj,iron},z,block){
  const r=opening,y=4.64,leaf=0xa6a7a4
  portalReveal(box,obj,z,r,y)
  box(iron,west+.02,3.54,z,.031,5.75,4.86)
  box(leaf,west+.06,2.61,z,.04,3.94,2*r)
  for(let i=0;i<4;i++)for(let j=0;j<13;j++)
    box(0x747673,west+.085,1+j*.267,z+(i-1.5)*r/2,.016,.028,.923,0,i%2?.74:-.74)
  box(shade,west+.09,2.61,z,.024,3.94,.027)
  box(iron,west+.12,1.76,z+.21,.082,.18,.31)
  // Clip the two families of diagonal grille bars to the half disc.
  for(const a of [-1,1])for(let i=-9;i<=13;i++){
    const u=i*.1,v=Math.sqrt(r*r-u*u),lo=Math.max(-u,-v)
    if(lo>=v)continue
    const t=(lo+v)/2
    box(shade,west+.074,y+(u+t)*Math.SQRT1_2,z+a*(u-t)*Math.SQRT1_2,.027,.024,v-lo,0,a*P/4)
  }
  box(leaf,west+.106,y,z,.105,.17,2*r)
  box(leaf,west+.106,y+r/2,z,.088,r,.115)
  for(let i=0;i<3;i++)box(i===2?coping:shade,west+.21+i*.18,.105*(3-i),z,.46,.21*(3-i),2*r+.12*i)
  block(west+.42,z,.84,3.12)
}

function portalReveal(box,obj,z,r,y){
  // Build each side of the arch in courses, clipping the inner edge
  // to the semicircle and running the head into the stringcourse.
  const courses=[]
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const lo=2.405+i*.59,hi=lo+.566
      const inner=t=>side*Math.sqrt(Math.max(0,r*r-Math.max(0,t-y)**2))
      const shape=new T.Shape()
      shape.moveTo(side*2.46,lo);shape.lineTo(side*2.46,hi)
      const steps=hi>y?24:1
      for(let k=0;k<=steps;k++){
        const t=hi-(hi-lo)*k/steps
        shape.lineTo(inner(t),t)
      }
      shape.closePath()
      courses.push(shape)
    }
    box(shade,west+.236,1.52,z+side*(r+.048),.3,1.76,.096)
  }
  obj(new T.ExtrudeGeometry(courses,{depth:.38,bevelEnabled:false}),coping,west+.01,0,z,1,1,1,P/2)
}

function stableGate({box},z,block){
  box(shade,west+.19,3.18,z,.12,5.4,3.18)
  box(0xa6a7a4,west+.26,3.05,z,.05,4.93,2.82)
  for(let i=0;i<4;i++)for(let j=0;j<16;j++)
    box(0x747673,west+.292,1.01+j*.27,z+(i-1.5)*.705,.018,.024,.944,0,i%2?.74:-.74)
  for(let i=0;i<3;i++)box(shade,west+.33+i*.17,.105*(3-i),z,.34,.21*(3-i),3.12)
  block(west+.42,z,.84,3.12)
}

// dressedBox selects the projection from the geometry normal, before
// instancing. Turn both pierced walls into their final axes here.
function plasterShell(wall,depth){
  return new T.ExtrudeGeometry(wall,{depth,bevelEnabled:false,curveSegments:18}).rotateY(-P/2)
}

// Tøjhusgade 04: one deep, plain plaster arch. The short and tall
// casements are cut through the same outer leaf as the door reveal.
function museumFront(g,m){
  const {box,obj,face}=g
  const depth=.94,r=1.59,head=3.03
  const wall=new T.Shape()
  wall.moveTo(-5.5,0)
  wall.lineTo(-r,0)
  wall.absarc(0,head,r,P,0,true)
  wall.lineTo(r,0)
  wall.lineTo(5.5,0)
  wall.lineTo(5.5,12.2)
  wall.lineTo(-5.5,12.2)
  wall.closePath()
  for(const z of [-3.45,3.46]){
    for(const [y,w,h] of [[1.74,1.43,.93],[5.51,1.48,2.64],[9.97,1.48,2.57]]){
      const cut=new T.Path()
      cut.moveTo(z-w/2,y-h/2);cut.lineTo(z-w/2,y+h/2)
      cut.lineTo(z+w/2,y+h/2);cut.lineTo(z+w/2,y-h/2)
      cut.closePath()
      wall.holes.push(cut)
      face(h<1.6?m.short:m.tall,east+.16,y,51+z,w,h,-P/2)
      box(coping,east-.065,y-h/2-.045,51+z,.13,.09,w+.17)
    }
    box(m.base,east,.205,51+z*1.03,.095,.41,3.9)
  }
  box(m.white,east+7+depth/2,6.1,51,14-depth,12.2,11)
  obj(plasterShell(wall,depth),m.white,east+depth,0,51,1,1,1)
  museumDoors(g,east+depth,51,r,head)
  archiveReturn(g,m)
}

// The photographed head is boarded in opposing diagonals above a heavy
// transom. Model the leaves closed; keep the lamp out in the vaulted recess.
function museumDoors({box,cyl,orb,iron},back,z,r,head){
  const wood=0x433832,edge=0x292321
  box(edge,back-.045,(head+r)/2,z,.085,head+r,2*r+.04)
  for(const s of [-1,1]){
    const center=z+s*r/2
    box(wood,back-.106,head/2,center,.052,head-.07,r-.025)
    for(let i=0;i<8;i++)
      box(0x584941,back-.14,head/2,center+(i-3.5)*.177,.032,head-.25,.168)
    for(const y of [.137,head-.14])
      box(wood,back-.183,y,center,.095,.19,r-.02)
    for(const t of [-1,1]){
      const u=center+t*r/4
      box(wood,back-.178,head/2,center+t*(r/2-.078),.091,head-.38,.14)
      for(let j=0;j<12;j++)
        box(j%2?wood:0x493f3a,back-.113,head-.27+.174*j,u,.048,.113,r*.7,0,t*P/4)
    }
    for(const y of [.56,2.41])box(iron,back-.242,y,z+s*1.22,.04,.074,.67)
    box(iron,back-.239,1.2,z+s*.108,.035,.28,.109)
    orb(0x9a7951,back-.312,1.22,z+s*.108,.066,.059,.059)
  }
  box(edge,back-.202,head,z,.265,.162,2*r+.04)
  box(wood,back-.248,head+.062,z,.246,.055,2*r+.035)
  box(coping,back-.49,.045,z,.98,.088,2*r)
  cyl(iron,back-.57,head+1.18,z,.014,.85)
  cyl(iron,back-.57,head+.774,z,.101,.092,.057)
  orb(0xf4eee1,back-.57,head+.647,z,.135,.137,.135)
}

// Dark return between the archive and the white entrance range: a door
// with an overlight below two tall, iron-divided windows and a copper pipe.
function archiveReturn({box,cyl,iron,green},m){
  const x=east+.26,z=43.27
  box(m.wash,east+7.5,7.45,z,13,14.9,4.54)
  for(const s of [-1,1])box(m.base,x+.38,7.45,z+s*1.58,.76,14.9,1.36)
  box(iron,x+.189,1.23,z,.12,2.46,1.82)
  for(let i=-3;i<=3;i++)box(0x3f3c38,x+.11,1.24,z+i*.24,.046,2.35,.227)
  for(const [a,b] of [[2.46,3.69],[5.46,9.12],[11.28,13.94]]){
    const y=(a+b)/2,h=b-a,n=Math.round(h/.54)
    box(slate,x+.155,y,z,.055,h,1.8)
    for(let i=-2;i<=2;i++)box(iron,x+.093,y,z+i*.439,.084,h,.052)
    for(let i=0;i<=n;i++)box(iron,x+.079,a+h*i/n,z,.088,.052,1.8)
    box(shade,x+.034,a-.055,z,.38,.108,1.91)
  }
  for(const [a,b] of [[3.69,5.46],[9.12,11.28],[13.94,14.9]])
    box(m.base,x+.38,(a+b)/2,z,.76,b-a,1.8)
  cyl(green,east-.094,6.1,45.55,.082,12.2)
  for(let i=0;i<6;i++)box(shade,east-.031,1.13+2.1*i,45.55,.32,.058,.198)
}

// S5/S7: the two low sills return into the plaster, below the string.
const lights=[61.31,71.19],sill=.78

function roundLight(path,z,b,y,r){
  path.moveTo(z-r,b);path.lineTo(z-r,y)
  path.absarc(z,y,r,P,0,true)
  path.lineTo(z+r,b)
  path.closePath()
  return path
}

function museumWall({box,obj},m){
  const depth=.64
  const wall=new T.Shape()
  wall.moveTo(56.5,0);wall.lineTo(76,0)
  wall.lineTo(76,10.98);wall.lineTo(56.5,10.98);wall.closePath()
  for(const z of lights)wall.holes.push(roundLight(new T.Path(),z,sill-.08,3.64,1.54))
  obj(plasterShell(wall,depth),m.grey,east+depth,0,0,1,1,1)
  box(m.grey,east+14+depth/2,5.49,66.25,28-depth,10.98,19.5)
  // Bed the projecting stone sills above the base and rough openings.
  const baseHeight=sill-.06
  box(m.base,east-.02,baseHeight/2,66.25,.28,baseHeight,19.5)
}

function museum(g,m){
  const {box}=g
  museumFront(g,m)
  museumWall(g,m)
  // The stringcourse on the museum side stops at the paired arches (03).
  for(const [a,b] of [[56.5,59.61],[63.01,69.49],[72.89,76]])
    box(coping,east-.12,3.64,(a+b)/2,.39,.17,b-a)
  for(const z of lights){
    // Carry the sill beneath both stone jambs.
    box(coping,east+.24,sill-.05,z,.88,.1,3.4)
    pairedHead(g,z)
    arch(g,east,z,7.49,9.05,.53,slate,shade)
  }
  box(coping,east-.07,11,66.25,.5,.27,20)
  roof(g,m.tile,east+7,51,14,11,12.2,7.6)
  gable(g,m.white,east+7,56.51,14,12.2,7.6,0)
  // The Tøjhuset ridge is perpendicular to the street.
  roof(g,m.tile,east+14,66.25,19.5,28,11,6.6,P/2)
  gable(g,m.grey,east-.01,66.25,19.5,11,6.6,-P/2)
  box(g.green,east+.56,5.47,78.9,1.32,.19,5.8)
  connectingGate(g,m)
}

// S5/S7 resolve a round light above the pair and a projecting key.
function pairedHead({box,obj,orb},z){
  const screen=roundLight(new T.Shape(),0,sill-.04,3.64,1.54)
  for(const s of [-1,1])screen.holes.push(roundLight(new T.Path(),s*.69,sill-.01,3.1,.56))
  const eye=new T.Path()
  eye.absarc(0,4.15,.43,0,2*P)
  screen.holes.push(eye)
  const stone=(shape,x,depth)=>{
    const mesh=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:18})
    obj(mesh,coping,x,0,z,1,1,1,-P/2)
  }
  stone(screen,east+.55,.24)
  box(slate,east+.62,2.95,z,.05,4.4,3.12)
  const rim=new T.Shape()
  rim.absarc(0,3.64,1.7,0,P)
  rim.absarc(0,3.64,1.54,P,0,true)
  stone(rim,east,.15)
  for(const s of [-1,1])box(coping,east-.075,2.21,z+s*1.62,.15,2.86,.16)
  obj(new T.TorusGeometry(.45,.066,6,24),coping,east+.3,4.15,z,1,1,1,P/2)
  box(coping,east-.23,5.48,z,.48,.56,.27)
  for(const s of [-1,1])orb(shade,east-.51,5.29,z+s*.082,.116,.107,.079)
  orb(coping,east-.57,5.19,z,.135,.118,.098)
}

// Tøjhusgade 02: black chevron boarding beneath the copper coping.
// Extrusion face UVs are in metres, so the arch clips the upper boards.
function connectingGate(g,m){
  const wall=new T.Shape()
  wall.moveTo(-2.9,0);wall.lineTo(-1.25,0)
  wall.absarc(0,2.97,1.25,P,0,true)
  wall.lineTo(1.25,0);wall.lineTo(2.9,0)
  wall.lineTo(2.9,5.44);wall.lineTo(-2.9,5.44);wall.closePath()
  const shell=new T.ExtrudeGeometry(wall,{depth:1.12,bevelEnabled:false,curveSegments:18})
  const brick=new T.MeshStandardMaterial({map:m.brick.map,color:0xdfdbd2,roughness:.94})
  g.obj(shell,brick,east+1.12,0,78.9,1,1,1,-P/2)
  const map=g.paint(256,128,c=>{
    c.fillStyle='#393639';c.fillRect(0,0,256,128)
    for(let i=-4;i<=4;i++){
      const y=i*32
      c.beginPath();c.moveTo(0,y);c.lineTo(128,y+128);c.lineTo(256,y)
      c.lineWidth=5;c.strokeStyle='#111113';c.stroke()
      c.lineWidth=1;c.strokeStyle='#857d74';c.stroke()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(.8,1.6);map.offset.x=.5;map.anisotropy=4
  arch(g,east+.51,78.9,0,2.97,1.25,new T.MeshStandardMaterial({map,roughness:.79}),shade)
  g.box(g.iron,east+.4,2.97,78.9,.18,.16,2.5)
  g.box(g.iron,east+.42,1.5,78.9,.11,3,.064)
  // Alternating projecting brick courses return at the first corner.
  for(let i=0;i<19;i++){
    const width=i%2?.46:.68
    g.box(m.brick,east+width/2-.078,2.29+i*.45,81.72+width/2,width,.407,width)
  }
}

function gable({obj},mat,x,z,w,y,h,yaw){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0)
  obj(new T.ShapeGeometry(shape).rotateY(yaw),mat,x,y,z,1,1,1)
}

function roof({obj},tile,x,z,w,d,y,h,yaw=0){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0)
  const top=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false})
  tiledSlopes(top)
  obj(top,tile,x-Math.sin(yaw)*d/2,y,z-Math.cos(yaw)*d/2,1,1,1,yaw)
}

function tiledSlopes(geometry){
  const {position,normal}=geometry.attributes
  const uv=new T.BufferAttribute(new Float32Array(position.count*2),2)
  for(let i=0;i<position.count;i++){
    const u=Math.abs(normal.getX(i))>.1?position.getZ(i):position.getX(i)
    uv.setXY(i,u,position.getY(i))
  }
  geometry.setAttribute('uv',uv)
}

// S4/S8/S10: the lower belt stops at the recessed entrance. Keep the
// narrow threshold, shaded returns and glazed light under the stone head.
function brickEntrance({box,face,iron},m,z){
  const stone=0x897e70
  for(const s of [-1,1]){
    box(stone,east+.12,2.26,z+s*.91,.49,4.52,.17)
    box(shade,east+.34,2.19,z+s*.8,.18,4.38,.083)
  }
  box(shade,east+.2,4.46,z,.56,.14,1.93)
  box(stone,east-.09,4.61,z,.35,.19,2.09)
  box(iron,east+.41,2.19,z,.046,4.38,1.78)
  face(m.short,east+.37,3.8,z,1.54,1.05,-P/2)
  box(stone,east+.06,3.19,z,.74,.15,1.81)
  box(shade,east+.29,3.05,z,.22,.13,1.58)
  box(0x423930,east+.35,1.59,z,.06,2.8,1.51)
  for(const s of [-1,1])box(0x332d29,east+.304,1.58,z+s*.356,.04,2.56,.638)
  box(stone,east+.114,.115,z,.69,.23,1.8)
}

// The brick wall is split in plan rather than hiding a door against
// solid masonry. The back of the recess is 44 cm behind the building line.
function brickRange({box},m,start,end,door){
  const mid=(start+end)/2,d=end-start
  box(m.brick,east+7.5,7.71,mid,15,6.38,d)
  box(m.foot,east+7.72,2.26,mid,14.56,4.52,d)
  for(const [a,b] of [[start,door-.95],[door+.95,end]]){
    const z=(a+b)/2
    box(m.foot,east+.22,1.48,z,.44,.52,b-a)
    box(m.brick,east+.22,3.13,z,.44,2.78,b-a)
    box(0x83796b,east,1.87,z,.47,.28,b-a)
    box(shade,east-.04,1.71,z,.44,.06,b-a)
  }
  for(const [y,h,t,mat] of [[6.88,.21,.47,shade],[10.61,.14,.66,shade],
    [10.78,.2,.91,0x443f3c],[10.91,.094,1.08,slate]])
    box(mat,east,y,mid,t,h,d+.08)
}

function staldmester(g,m){
  const {box}=g
  const start=81.8,end=191.8
  const pitch=(end-start)/33,door=7
  brickRange(g,m,start,end,start+(door+.5)*pitch)
  const glass=windows(g,m,east,-1)
  for(let j=0;j<33;j++){
    const z=start+(j+.5)*pitch
    glass(z,8.52,1.27,2.67,shade)
    if(j===door){
      brickEntrance(g,m,z)
      const span=pitch/2-.95
      for(const s of [-1,1])box(m.foot,east+.22,.61,z+s*(.95+span/2),.44,1.22,span)
    }else{
      glass(z,3.72,1.27,2.83,shade)
      cellar(g,m,z,pitch)
    }
    if(j%5===1)box(shade,east-.21,5.45,z+1.6,.109,10.9,.108)
    if(j%3===1){
      box(m.brick,east+7.5,15.3,z,1.17,3.68,1.24)
      box(shade,east+7.5,16.22,z,1.24,.083,1.32)
      box(shade,east+7.5,17.1,z,1.35,.19,1.42)
    }
  }
  // S4: the end nearest the low copper-capped wall slopes back
  // towards the first chimney, leaving the pale gable visible beyond.
  const a=[-7.7,0,0],b=[7.7,0,0],c=[0,4.52,5],d=end-start
  const e=[-7.7,0,d],f=[7.7,0,d],h=[0,4.52,d]
  const hip=new T.BufferGeometry()
  hip.setAttribute('position',new T.Float32BufferAttribute(
    [a,c,b,a,e,c,e,h,c,b,c,f,f,c,h,e,f,h].flat(),3))
  hip.computeVertexNormals()
  tiledSlopes(hip)
  g.obj(hip,m.tile,east+7.5,10.9,start,1,1,1)
}

function cellar({box,iron},m,z,pitch){
  const stone=0x897f71,jamb=(pitch-1.6)/2
  for(const s of [-1,1]){
    box(m.foot,east+.22,.61,z+s*(.8+jamb/2),.44,1.22,jamb)
    const pane=z+s*.36
    m.barred(east+.234,.65,pane,.68,.73)
    for(const t of [-1,1])box(iron,east+.21,.65,pane+t*.109,.046,.73,.03)
    box(iron,east+.21,.65,pane,.046,.033,.68)
    box(stone,east+.107,.65,z+s*.754,.355,.78,.111)
  }
  box(stone,east+.102,.65,z,.36,.78,.088)
  box(stone,east+.1,1.11,z,.37,.22,1.6)
  box(stone,east+.08,.15,z,.41,.3,1.6)
}

function paving({paint,box,face,tex},f){
  let seed=9427
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const asphalt=paint(512,1024,c=>{
    c.fillStyle='#77777a';c.fillRect(0,0,512,1024)
    for(let i=0;i<34;i++){
      c.fillStyle=i%2?'#32292012':'#fff7ef0d'
      c.fillRect(rnd()*512,rnd()*1024,11+rnd()*97,38+rnd()*250)
    }
    for(let i=0;i<95000;i++){
      c.fillStyle=i%2?'#261c1544':'#faf9ef40'
      c.fillRect(rnd()*512,rnd()*1024,1+rnd(),1.42)
    }
    for(const x of [0,512]){
      const grad=c.createLinearGradient(x,0,x===0?36:476,0)
      grad.addColorStop(0,'#2318088a');grad.addColorStop(1,'#23180800')
      c.fillStyle=grad;c.fillRect(x,0,x===0?36:-36,1024)
    }
  })
  asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.y=10
  const road=roadSurface(asphalt,roadWidth,192-start)
  face(road,roadAxis,.012,(192+start)/2,roadWidth,192-start,0,-P/2)
  const flag=f.dressedBox(tex('limewash',.61,.61),0xa19788)
  const setts=f.dressedBox(tex('granite_tilediff',2.2,1.65),0xffead5)
  setts.color.multiplyScalar(2.35)
  const left=roadAxis-roadWidth/2,right=roadAxis+roadWidth/2
  for(const [a,b,kerb,end] of [[west,left,left-.09,148],[right,east,right+.09,192]]){
    box(setts,(a+b)/2,.004,(start+end)/2,b-a,.028,end-start)
    const n=Math.ceil((end-start)/1.15),d=(end-start)/n
    const pitch=a===west?.74:(b-a-.18)/2
    for(let j=0;j<n;j++){
      const z=start+d*(j+.5)
      for(const s of [-1,1])box(flag,kerb+(a===west?-1:1)*(.09+pitch*(1+s*.5)),.016,z,pitch-.09,.038,d-.021)
      box(flag,kerb,.02,z,.18,.04,d-.011)
    }
  }
  for(let i=0;i<14;i++)box(0xdacfc1,roadAxis-3.41+i*.51,.02,table+.3+i%2*.47,.49,.01,.46)
  for(const x of [roadAxis-.53,roadAxis+2.95])for(let i=0;i<5;i++)
    box(0xe4ded1,x,.019,42.4+i*1.84,.12,.009,.87)
}

function fittings({box,cyl,shadow,iron},block){
  // Keep the centre pair outside both shoulders of the road opening.
  for(const offset of [-3.49,-2.61,2.61,3.49]){
    const x=roadAxis+offset
    block(x,46.6,.37,.37)
    cyl(iron,x,.47,46.6,.188,.93)
    cyl(coping,x,.89,46.6,.192,.045)
    shadow(x,46.6,1.22,1.22)
  }
  // Skew straight spans between solid piers, keeping the pendants on
  // their 22 m centres. Offset the east end by dz and the west by -dz.
  const span=east-west+.08
  for(const [z,dz] of [[49,0],[71,1.08],[93,-1.42],[115,0],[137,1.1]]){
    box(iron,(west+east)/2,8.26,z,Math.hypot(span,2*dz),.023,.023,-Math.atan2(2*dz,span))
    cyl(iron,(west+east)/2,7.95,z,.021,.62)
    cyl(0x653d35,(west+east)/2,7.53,z,.29,.26,.124)
    cyl(0xe5ded1,(west+east)/2,7.39,z,.259,.041)
  }
  for(const z of [52,81,104]){
    cyl(shade,roadAxis+.79,.016,z,.33,.012)
    cyl(iron,roadAxis+.79,.024,z,.292,.008)
    for(let i=-3;i<=3;i++)box(shade,roadAxis+.79+.065*i,.03,z,.026,.008,.38)
  }
}
