import * as T from 'three'

// Commons: Tøjhusgade 01–05, Tøjhusgade from Christiansborg, F-detail3s.
// Keep the z=44 crossing under the stable return; the walk ends at the
// chequered speed table well before the quay.
const P=Math.PI,west=79.46,east=92,turn=47.21,table=112
const coping=0xb4a592,shade=0x5c534b,slate=0x383c41

const wicket=68,opening=1.38

export function onToejhusgade(x,z){
  return z>41.55&&z<=table&&x>west+.58&&x<east-.78
}

export function buildToejhusgade(g,f,block){
  const m=finishes(g,f)
  stableFront(g,m,block)
  museum(g,m)
  staldmester(g,m)
  paving(g,f)
  fittings(g,block)
}

function finishes({paint,tex},{dressedBox,linkBed}){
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
  bond.repeat.set(1/4.5,1/2.5)
  // S10: runoff collects just above the projecting foot of the ashlar.
  const stain=paint(512,256,c=>{
    c.fillStyle='#b9b1a3';c.fillRect(0,0,512,256)
    for(let i=0;i<2300;i++){
      const x=rnd()*512,h=8+185*rnd()**4*(.54+.46*Math.cos(x*P/64))
      c.fillStyle=i%4?'#302c2512':'#fffce622'
      c.fillRect(x,256-h,1+6*rnd(),h)
    }
    for(let i=0;i<18000;i++){
      c.fillStyle=i%2?'#332f242a':'#ffffee32'
      c.fillRect(512*rnd(),256*rnd(),2,2)
    }
  })
  stain.wrapS=T.RepeatWrapping;stain.repeat.x=1/3.2
  stain.repeat.y=1/1.53;stain.offset.y=-.75/1.53
  stain.anisotropy=8
  return {
    tile:roofTiles(paint,rnd),
    stained:dressedBox(stain,0xffffff),
    brick:dressedBox(bond,0xffffff),base:dressedBox(linkBed.map,0x9e9386),
    wash:dressedBox(tex('limewash',.35,.35),0xcebfaa),
    white:dressedBox(tex('limewash',.35,.35),0xded7c9),
    short:sash(paint,3),tall:sash(paint,7)
  }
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

function sash(paint,rows){
  const map=paint(144,rows*35+12,c=>{
    c.fillStyle='#ece7db';c.fillRect(0,0,144,rows*35+12)
    for(let i=0;i<4;i++)for(let j=0;j<rows;j++){
      const x=5+33*i+Math.floor(i/2)*3,y=4+35*j+(j>=2?4:0)
      c.fillStyle='#423b32';c.fillRect(x,y,30,32)
      c.fillStyle=['#354146','#495454','#53616a'][(2*i+j)%3]
      c.fillRect(x+2,y+2,28,30)
      const sky=c.createLinearGradient(0,y+2,0,y+32)
      sky.addColorStop(0,j<2?'#c5dae279':'#b8cbd44a')
      sky.addColorStop(1,'#a5bac300')
      c.fillStyle=sky;c.fillRect(x+2,y+2,28,30)
    }
  })
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.5})
}

function windows({box,face},m,x,s){
  return (z,y,w,h,trim=coping)=>{
    box(shade,x+s*.045,y,z,.11,h+.15,w+.16)
    face(h<1.6?m.short:m.tall,x+s*.111,y,z,w,h,s*P/2)
    for(const a of [-1,1])box(trim,x+s*.083,y,z+a*(w+.15)/2,.18,h+.26,.12)
    if(s>0){
      box(shade,x+.16,y-h/2-.116,z,.4,.11,w+.49)
      box(coping,x+.17,y-h/2-.04,z,.43,.056,w+.52)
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
  // Build out from the low riding range at x=74.26, then the hall at 68.
  box(m.wash,76.86,9.12,44.105,5.2,5.22,6.21)
  crossingReturn(g,m)
  box(m.wash,76.86,5.865,(turn+95)/2,5.2,11.73,95-turn)
  box(m.wash,71.15,5.8,80.9,6.32,11.6,28.2)
  box(m.wash,73.7,7.19,121.6,11.52,14.38,53.2)
  block(72.36,(turn+95)/2,14.2,95-turn)
  stableBays(g,m,block)
  // Return the plinth past the wash at the covered crossing.
  for(const [a,b] of [[turn-.04,wicket-opening],[wicket+opening,148.2]]){
    const z=(a+b)/2,d=b-a
    box(m.base,west,.37,z,.36,.74,d)
    box(m.base,west,1.5,z,.35,1.56,d)
    for(const [y,h,t,mat] of [[.67,.08,.51,shade],[.74,.06,.54,coping],[2.31,.08,.48,coping],[2.38,.05,.54,coping]])
      box(mat,west,y,z,t,h,d)
    for(let row=0;row<2;row++){
      const n=Math.round(d/(row?1.32:1.04)),pitch=d/n
      for(let i=0;i<n;i++)box(m.stained,west+.188,row?2.06:1.19,a+(i+.5)*pitch,
        .045,row?.425:.856,pitch-.015)
    }
  }
  box(g.green,74.55,12.58,68,10.58,.26,54,0,0,-.16)
  box(slate,78.4,16.35,121.6,4.76,.22,53.2,0,0,-1.07)
  box(g.green,72.05,19.74,121.6,11.35,.29,53.2,0,0,-.24)
  box(slate,72.5,16.46,121.6,9.45,4.24,53.14)
}

// Turn the stable wall into the stepped passage. Keep the existing
// transverse walk under a deep lintel rather than a floating upper floor.
function crossingReturn({box},m){
  const end=41.83,head=3.48
  box(m.wash,78.71,head/2,(41+end)/2,1.5,head,end-41)
  box(m.base,west,1.16,41.415,.36,2.32,.83)
  box(coping,west,2.34,41.415,.49,.13,.83)
  box(m.wash,78.71,(head+6.51)/2,44.105,1.5,6.51-head,6.21)
  for(let i=0;i<5;i++)box(m.wash,west,3.8+i*.604,44.105,.18,.58,6.21)
  box(shade,west-.63,head,(turn+end)/2,1.45,.085,turn-end)
}

function stableBays(g,m,block){
  const {box}=g
  const glass=windows(g,m,west,1)
  // The stringcourse continues across the change in roof height.
  box(coping,west,6.62,(41+148.2)/2,.45,.21,148.2-41+.06)
  for(const [a,b,n,h,lower,upper] of [[41,95,13,11.73,[5.11,1.28],[9.06,2.86]],
      [95,148.2,13,14.38,[4.23,3.26],[10.3,4.03]]]){
    const pitch=(b-a)/n
    for(let j=0;j<n;j++){
      const z=a+(j+.5)*pitch
      glass(z,upper[0],1.79,upper[1])
      if(z<turn+1.15)continue
      if(Math.abs(z-wicket)<.01)stablePortal(g,z,block)
      else if(j===6)stableGate(g,z,block)
      else glass(z,lower[0],1.62,lower[1])
      stablePier(g,m,z+pitch/2,h,j)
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
      box(coping,east+.04,y-h/2-.045,51+z,.34,.09,w+.17)
    }
    box(m.base,east,.205,51+z*1.03,.095,.41,3.9)
  }
  box(m.white,99+depth/2,6.1,51,14-depth,12.2,11)
  const shell=new T.ExtrudeGeometry(wall,{depth,bevelEnabled:false,curveSegments:18})
  obj(shell,m.white,east+depth,0,51,1,1,1,-P/2)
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
  box(m.wash,99.5,7.45,z,13,14.9,4.54)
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

function museum(g,m){
  const {box}=g
  museumFront(g,m)
  box(m.wash,106,5.49,66.25,28,10.98,19.5)
  box(m.base,91.98,.98,66.25,.28,1.96,19.5)
  // The stringcourse on the museum side stops at the paired arches (03).
  for(const [a,b] of [[56.5,59.61],[63.01,69.49],[72.89,76]])
    box(coping,91.88,3.64,(a+b)/2,.39,.17,b-a)
  for(const z of [61.31,71.19]){
    arch(g,91.84,z,1.28,3.64,1.54,shade,coping)
    for(const a of [-1,1])arch(g,91.78,z+a*.69,1.32,3.1,.56,slate,coping)
    arch(g,east,z,7.49,9.05,.53,slate,shade)
  }
  box(coping,91.93,11,66.25,.5,.27,20)
  roof(g,m.tile,99,51,14,11,12.2,7.6)
  gable(g,m.white,99,56.51,14,12.2,7.6,0)
  // The Tøjhuset ridge is perpendicular to the street.
  roof(g,m.tile,106,66.25,19.5,28,11,6.6,P/2)
  gable(g,m.wash,91.99,66.25,19.5,11,6.6,-P/2)
  box(m.brick,92.56,2.72,78.9,1.12,5.44,5.8)
  box(g.green,92.56,5.47,78.9,1.32,.19,5.8)
  connectingGate(g,m)
}

// Tøjhusgade 02: black chevron boarding beneath the copper coping.
// Extrusion face UVs are in metres, so the arch clips the upper boards.
function connectingGate(g,m){
  const map=g.paint(256,128,c=>{
    c.fillStyle='#252425';c.fillRect(0,0,256,128)
    for(let i=-4;i<=4;i++){
      const y=i*32
      c.beginPath();c.moveTo(0,y);c.lineTo(128,y+128);c.lineTo(256,y)
      c.lineWidth=5;c.strokeStyle='#111113';c.stroke()
      c.lineWidth=1;c.strokeStyle='#514d4b';c.stroke()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(.8,1.6);map.offset.x=.5;map.anisotropy=4
  arch(g,east,78.9,0,2.97,1.25,new T.MeshStandardMaterial({map,roughness:.79}),shade)
  // Alternating projecting brick courses return at the first corner.
  for(let i=0;i<19;i++){
    const width=i%2?.46:.68
    g.box(m.brick,east+width/2-.078,2.29+i*.45,81.72+width/2,width,.407,width)
  }
}

function gable({obj},mat,x,z,w,y,h,yaw){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0)
  obj(new T.ShapeGeometry(shape),mat,x,y,z,1,1,1,yaw)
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

function staldmester(g,m){
  const {box}=g
  const start=81.8,end=191.8,mid=(start+end)/2
  // Leave the cellar lights open through the front course of brick.
  box(m.brick,99.5,6.06,mid,15,9.68,end-start)
  box(m.brick,99.65,.61,mid,14.7,1.22,end-start)
  const pitch=(end-start)/33
  const glass=windows(g,m,east,-1)
  for(let j=0;j<33;j++){
    const z=start+(j+.5)*pitch
    glass(z,8.52,1.27,2.67,shade)
    if(j===7){
      box(m.brick,east+.15,.61,z,.3,1.22,pitch)
      box(g.iron,east-.13,2.26,z,.31,4.52,1.9)
    }
    else{
      glass(z,3.72,1.27,2.83,shade)
      cellar(g,m,z,pitch)
    }
    if(j%5===1)box(shade,east-.21,5.45,z+1.6,.109,10.9,.108)
    if(j%3===1){
      box(m.brick,99.5,15.3,z,1.17,3.68,1.24)
      box(shade,99.5,17.1,z,1.35,.19,1.42)
    }
  }
  for(const [y,h,mat] of [[1.87,.28,coping],[6.88,.21,shade],[10.82,.38,shade]])
    box(mat,east,y,mid,.47,h,end-start+.08)
  // S4: the end nearest the low copper-capped wall slopes back
  // towards the first chimney, leaving the pale gable visible beyond.
  const a=[-7.7,0,0],b=[7.7,0,0],c=[0,4.52,5],d=end-start
  const e=[-7.7,0,d],f=[7.7,0,d],h=[0,4.52,d]
  const hip=new T.BufferGeometry()
  hip.setAttribute('position',new T.Float32BufferAttribute(
    [a,c,b,a,e,c,e,h,c,b,c,f,f,c,h,e,f,h].flat(),3))
  hip.computeVertexNormals()
  tiledSlopes(hip)
  g.obj(hip,m.tile,99.5,10.9,start,1,1,1)
}

function cellar({box,iron},m,z,pitch){
  const jamb=(pitch-1.6)/2
  for(const s of [-1,1]){
    box(m.brick,east+.15,.61,z+s*(.8+jamb/2),.3,1.22,jamb)
    const pane=z+s*.36
    box(slate,east+.258,.65,pane,.048,.73,.68)
    for(const t of [-1,1])box(iron,east+.21,.65,pane+t*.109,.046,.73,.03)
    box(iron,east+.21,.65,pane,.046,.033,.68)
    box(coping,east+.107,.65,z+s*.754,.355,.78,.111)
  }
  box(coping,east+.102,.65,z,.36,.78,.088)
  box(coping,east+.1,1.11,z,.37,.22,1.6)
  box(coping,east+.08,.15,z,.41,.3,1.6)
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
  asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.y=10;asphalt.anisotropy=8
  const road=new T.MeshStandardMaterial({map:asphalt,roughness:.95})
  face(road,86.21,.012,116,7.56,152,0,-P/2)
  const flag=f.dressedBox(tex('limewash',.61,.61),0xc7b8a7)
  const setts=f.dressedBox(tex('granite_tilediff',2.2,1.65),0xffffff)
  box(setts,80.9,.004,94.82,2.88,.028,106.36)
  box(setts,91,.004,116.5,2,.028,151)
  for(const [x,a,b] of [[81.43,41.64,148],[91.02,41,192]]){
    const n=Math.ceil((b-a)/1.15),d=(b-a)/n
    for(let j=0;j<n;j++){
      const z=a+d*(j+.5)
      for(const s of [-1,1])box(flag,x+s*.37,.016,z,.636,.038,d-.014)
      box(flag,x<85?82.34:90.08,.02,z,.18,.04,d-.011)
    }
  }
  for(let i=0;i<14;i++)box(0xdacfc1,82.8+i*.51,.02,table+.3+i%2*.47,.49,.01,.46)
  for(const x of [85.68,89.16])for(let i=0;i<5;i++)
    box(0xe4ded1,x,.019,42.4+i*1.84,.12,.009,.87)
}

function fittings({box,cyl,shadow,iron},block){
  for(const x of [84.46,86.02,88.18,89.7]){
    block(x,46.6,.37,.37)
    cyl(iron,x,.47,46.6,.188,.93)
    cyl(coping,x,.89,46.6,.192,.045)
    shadow(x,46.6,1.22,1.22)
  }
  for(const z of [49,71,93,115,137]){
    box(iron,85.73,8.26,z,12.62,.023,.023)
    cyl(iron,85.73,7.95,z,.021,.62)
    cyl(0x653d35,85.73,7.53,z,.29,.26,.124)
    cyl(0xe5ded1,85.73,7.39,z,.259,.041)
  }
  for(const z of [52,81,104]){
    cyl(shade,87,.016,z,.33,.012)
    cyl(iron,87,.024,z,.292,.008)
    for(let i=-3;i<=3;i++)box(shade,87+.065*i,.03,z,.026,.008,.38)
  }
}
