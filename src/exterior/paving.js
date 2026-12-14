import {roadSurface} from './asphalt.js'
import {eastEntry} from './east-entry.js'
import * as T from 'three'
import {westAxis} from '../city/west-approach.js'

const P=Math.PI
const west=54.5,east=92,north=-67.75,south=40,portal=-18.5,arch=73
const width=east-west,depth=south-north
// The court diamonds stop at the gallery; the museum lane continues in setts.
export const westCourtEnd=19

// The two paving atlases need over eight million successive Park–Miller
// samples. Split the product at bit 31: 2^31 ≡ 1 (mod 2^31−1), so folding
// the high bits back into the low bits gives the same stream without a
// floating-point remainder. The seeds are in [1, 2^31−2]; sum fits uint32.
function pavingNoise(data,state){
 for(let i=0;i<data.length;i+=4){
  const high=(state>>>16)*16807
  const sum=((state&65535)*16807+((high&32767)<<16)+(high>>>15))>>>0
  state=(sum&2147483647)+(sum>>>31)
  data[i]=data[i+1]=data[i+2]=state/2147483647*255
  data[i+3]=255
 }
 return state
}

function wicketPaving(course,grey,blue,rose){
 // P-07: three columns of red panels run from the wicket to the
 // carriage band. A narrow bordered strip passes each cheek.
 course(0,0,1024,1024,39,50,grey)
 for(const y of [0,832]){
  course(0,y,1024,192,39,9,blue)
  course(0,y+22,1000,148,38,7,grey)
 }
 course(0,192,1024,640,39,31,blue)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=246*i,y=214+202*j
  course(x,y,222,192,9,9,rose)
  course(x+49,y+43,124,106,5,5,grey)
 }
}

// Indre Slotsgård, P-01/02/18 and R-court4-11. The new pieces meet
// edge to edge at y=0, recessed around the Kongeporten passage.
function paveInnerCourt(field,obj,paint){
 const outline=new T.Path()
 outline.moveTo(-18,-25)
 for(const [x,z] of [[18,25],[18,9],[31,9],[31,-50],[8,-50],
                     [8,-42],[-8,-42],[-8,-50],[-31,-50],[-31,9],[-18,9]])
  outline.lineTo(x,-z)
 outline.closePath()
 field.holes.push(outline)
 let state=4289
 const rnd=()=> (state=state*16807%2147483647)/2147483647
 function finish(kind){
  const n=kind==='sill'?512:1024
  const map=paint(n,n,c=>{
   c.fillStyle='#504f50'
   c.fillRect(0,0,n,n)
   function course(x,z,w,h,cols,rows,base,stagger=false){
    const dx=w/cols,dy=h/rows,flag=dx>80
    for(let j=0;j<rows;j++){
     const shift=stagger&&j%2?.5:0
     for(let i=0;i<cols+shift;i++){
      const left=x+Math.max(0,i-shift)*dx,right=x+Math.min(cols,i+1-shift)*dx
      const a=left+.45+rnd()*.55,b=z+j*dy+.55+rnd()*.45
      const u=right-.55,v=z+(j+1)*dy-.55
      const chip=flag?.5:1+rnd()*2.2
      const t=(rnd()+rnd()-1)*(flag?10:29),warm=(rnd()-.5)*17
      c.fillStyle=`rgb(${base[0]+t+warm},${base[1]+t},${base[2]+t-warm*.55})`
      c.beginPath()
      c.moveTo(a+chip,b);c.lineTo(u-1,b);c.lineTo(u,b+chip)
      c.lineTo(u,v-1);c.lineTo(u-chip,v);c.lineTo(a+1,v)
      c.lineTo(a,v-chip);c.lineTo(a,b+1);c.closePath();c.fill()
      c.fillStyle='#fff9ed42'
      c.fillRect(a+2,b,u-a-4,1.15)
     }
    }
   }
   const blue=[81,87,94],grey=[146,147,150],rose=[159,120,107],pale=[185,179,168]
   function square(){
    // One bay, including half the surrounding band and light square keys.
    course(0,0,n,n,48,48,blue)
    course(32,32,960,960,45,45,grey)
    course(96,96,832,832,39,39,[111,115,123])
    course(117,117,790,790,37,37,[151,149,148])
    course(352,352,320,320,15,15,blue)
    course(374,374,276,276,13,13,grey)
    for(const x of [0,992])for(const z of [0,992])course(x,z,32,32,1,1,pale)
   }
   if(kind==='sill'){
    c.save();c.scale(.5,.5);wicketPaving(course,grey,blue,rose);c.restore()
   }else if(kind==='axis'){
    // 4.24 m worn carriageway, dressed margins and three dark courses.
    course(0,0,n,n,48,48,blue)
    course(35,0,954,n,2,5,[174,168,158])
    course(95,0,834,n,24,40,[135,131,132],true)
   }else if(kind==='walk'){
    // P-01/03: warm setts stand apart from the grey parking squares.
    course(0,0,n,n,60,48,[160,141,129])
    c.strokeStyle='#52535ba8';c.lineWidth=12
    c.beginPath()
    for(let i=-4;i<=4;i++)for(const d of [-1,1]){
     c.moveTo(0,i*256);c.lineTo(n,(i+4*d)*256)
    }
    c.stroke()
    course(0,0,32,n,2,48,blue)
    course(32,0,224,n,2,5,pale,true)
    // Carriage-side gutter and dressed lip. The gate returns stay flush.
    c.fillStyle='#24252abb';c.fillRect(22,0,10,n)
    c.fillStyle='#ffeed6a0';c.fillRect(33,0,6,n)
    course(256,0,192,n,11,48,blue)
    course(274,22,156,980,9,46,[155,109,96])
   }else{
    square()
   }
   const grain=document.createElement('canvas')
   for(const size of [256,n]){
    grain.width=grain.height=size
    const ctx=grain.getContext('2d'),im=ctx.createImageData(size,size)
    state=pavingNoise(im.data,state)
    ctx.putImageData(im,0,0)
    c.globalAlpha=size===n?.17:.09
    c.drawImage(grain,0,0,n,n)
   }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.011,roughness:.91})
 }
 const panels=finish('panels'),walk=finish('walk'),axis=finish('axis')
 function strip(m,x0,x1,z0,z1,origin,period,start=24,height=0,length=5){
  const g=new T.PlaneGeometry(x1-x0,z1-z0)
  const {uv,position}=g.attributes
  const x=(x0+x1)/2,z=(z0+z1)/2
  for(let i=0;i<4;i++)uv.setXY(i,(x+position.getX(i)-origin)/period,
                              (position.getY(i)-z+start)/length)
  obj(g,m,x,height,z,1,1,1,0,-P/2)
 }
 const sill=finish('sill')
 strip(axis,-2.6,2.6,-42,25,-2.6,5.2)
 for(const side of [-1,1]){
  function run(m,a,b,from,to,origin=a){
   strip(m,side<0?-b:a,side<0?-a:b,from,to,side*origin,side*(m===walk?7.2:5.3))
  }
  run(panels,2.6,8,-42,25)
  run(panels,8,13.2,-50,25,2.6)
  run(panels,13.2,23.8,-50,-1)
  if(side<0){
   const edge=31-4.05,start=westAxis-2.5,end=westAxis+2.5
   run(walk,23.8,31,-50,start)
   run(walk,23.8,edge,start,end)
   run(walk,23.8,31,end,-1)
   strip(sill,-31,-edge,start,end,-31,4.05,end)
  }else{
   const {edge,start,end,rise,axis:door}=eastEntry
   run(walk,edge,31,-50,start)
   // Continue the flags and diamond field around a bordered inset on
   // the stair axis. The kerb exposes a stone face at the tower end.
   const band=(a,b,to=31)=>strip(walk,edge,to,a,b,edge,7.2,24,rise)
   band(start,door-3)
   band(door-3,door+3,26.95)
   band(door+3,end)
   strip(sill,26.95,31,door-3,door+3,26.95,4.05,door+3,rise,6)
   const face=new T.PlaneGeometry()
   obj(face,0x92877a,edge,rise/2,(start+end)/2,end-start,rise,1,-P/2)
   for(const z of [start,end])
    obj(face,0x92877a,(edge+31)/2,rise/2,z,31-edge,rise,1,z===start?P:0)
  }
  run(walk,13.2,18,-1,25)
  run(walk,18,31,-1,9,13.2)
 }
}

function cobblestoneField(obj,paint,surface){
 const field=new T.Shape()
 field.moveTo(-175,-60);field.lineTo(-175,200)
 field.lineTo(175,200);field.lineTo(175,-60)
 // One continuous cut from the southern canal up Vindebrogade and
 // around the chapel. No underlying field across either reach of water.
 for(const [x,z] of [[-75,60],[-75,55],[-129,55],[-129,-16],[-121,-39],[-121,-78.5],
                     [94,-78.5],[94,-135.84],[-48,-135.84],[-48,-136],[-74,-136],[-74,-135.84],
                     [-174,-135.84],[-174,-78.5],[-155,-78.5],[-155,-16],[-174,55],[-174,60]])
  field.lineTo(x,-z)
 field.closePath()
 const court=new T.Path()
 court.moveTo(west,-south);court.lineTo(east,-south)
 court.lineTo(east,-north);court.lineTo(west,-north);court.closePath()
 field.holes.push(court)
 const flags=new T.Path()
 flags.moveTo(-92.5,-westCourtEnd);flags.lineTo(-54.5,-westCourtEnd)
 flags.lineTo(-54.5,61);flags.lineTo(-92.5,61);flags.closePath()
 field.holes.push(flags)
 paveInnerCourt(field,obj,paint)
 // ShapeGeometry uses metre UVs. Both the diffuse and normal maps repeat every 4.5 m.
 obj(new T.ShapeGeometry(field),surface('cobblestone_floor_01',1/4.5,1/4.5,0xe9e5e2),0,0,0,1,1,1,0,-P/2)
}

// Irregular cut edges and a narrow line of bitumen at the older repairs.
// Use a separate stream so changing the contour never shifts parking paint.
function patch(c,x,z,w,d,i){
 let seed=7727+i
 const rough=()=>((seed=seed*16807%2147483647)/2147483647-.5)*.084
 c.beginPath()
 c.moveTo(x,z)
 for(let j=1;j<=6;j++)c.lineTo(x+j*w/6,z+rough())
 for(let j=1;j<=9;j++)c.lineTo(x+w+rough(),z+j*d/9)
 for(let j=5;j>=0;j--)c.lineTo(x+j*w/6,z+d+rough())
 for(let j=8;j>=1;j--)c.lineTo(x+rough(),z+j*d/9)
 c.closePath()
 c.fillStyle=i%3?'#29262a22':'#ebdfce18'
 c.fill()
 c.lineWidth=.025
 c.strokeStyle='#28232046'
 c.stroke()
}

function paintAsphalt(c,random){
 c.fillStyle='#77777a'
 c.fillRect(west,north,width,depth)
 // Slightly different runs of asphalt, patches and worn wheel paths.
 for(let x=57.5;x<90;x+=3.6){
  c.fillStyle=random()<.5?'#23212311':'#eee7dd0d'
  c.fillRect(x,north,3.6,depth)
  c.fillStyle='#302c2b12'
  c.fillRect(x,north,.044,depth)
 }
 for(let i=0;i<48;i++){
  patch(c,57.5+random()*30,north+random()*(depth-4),.45+random()*2,.4+random()*4,i)
 }
 // Wheel tracks converge into the 5.2 m gate.
 for(let side of [-1,1])for(let wheel of [-.8,.8]){
  const x=arch+wheel
  c.beginPath()
  c.moveTo(x,north)
  c.bezierCurveTo(x,north+11,x+side*5,-55,x+side*5,-44)
  c.lineTo(x+side*5,31)
  c.lineCap='round'
  for(let i=1;i<=6;i++){
   c.strokeStyle='#2926290d'
   c.lineWidth=i*.19
   c.stroke()
  }
 }
}

function markParkingBays(c,random){
 // The 5 × 2.5 m bays run from the end of the projecting gable to the arcade approach.
 // The lighter lane ends at the transverse parking row. Accumulated
 // rubber and dirt follow the wheel pairs, even across vacant bays.
 const bays=37
 const wear=c.createLinearGradient(84.6,0,89.6,0)
 for(const [t,a] of [[0,'00'],[.22,'34'],[.52,'14'],[.81,'34'],[1,'62']])
  wear.addColorStop(t,'#312b28'+a)
 c.fillStyle=wear
 c.fillRect(84.6,-59,5,bays*2.5)
 for(let j=0;j<=bays;j++){
  const z=-59+j*2.5
  for(let k=0;k<14;k++){
   c.fillStyle=random()<.3?'#bbb9ae':'#dfdccf'
   c.fillRect(84.6+k*.36,z-.045,.16,.09)
  }
  c.fillStyle='#d2cfc3'
  c.fillRect(84.6,z-(j?.26:0),.09,j===0||j===bays?.26:.52)
 }
}

// One unbroken kerb around the court. The apron fits the fan steps and
// both planters, returning to the wall walk between the two bicycle stands.
function traceKerb(c){
 c.beginPath()
 c.moveTo(arch-2.6,north-1)
 c.lineTo(arch-2.6,north)
 c.quadraticCurveTo(arch-2.6,north+2.6,arch-5.2,north+2.6)
 c.lineTo(59.5,north+2.6)
 c.quadraticCurveTo(57.5,north+2.6,57.5,north+4.6)
 c.lineTo(57.5,portal-11.6)
 c.bezierCurveTo(57.5,portal-9.95,59.4,portal-9.8,61.7,portal-9.28)
 c.bezierCurveTo(64.6,portal-8.63,65.65,portal-8.78,65.65,portal-6.5)
 c.lineTo(65.65,portal+6.5)
 c.bezierCurveTo(65.65,portal+8.78,64.6,portal+8.63,61.7,portal+9.28)
 c.bezierCurveTo(59.4,portal+9.8,57.5,portal+9.95,57.5,portal+11.6)
 c.lineTo(57.5,34.4)
 c.quadraticCurveTo(57.5,36.4,59.5,36.4)
 c.lineTo(87.6,36.4)
 c.quadraticCurveTo(89.6,36.4,89.6,34.4)
 c.lineTo(89.6,north+4.6)
 c.quadraticCurveTo(89.6,north+2.6,87.6,north+2.6)
 c.lineTo(arch+5.2,north+2.6)
 c.quadraticCurveTo(arch+2.6,north+2.6,arch+2.6,north)
 c.lineTo(arch+2.6,north-1)
 c.lineTo(east+1,north-1)
 c.lineTo(east+1,south+1)
 c.lineTo(west-1,south+1)
 c.lineTo(west-1,north-1)
 c.closePath()
}

function paintGraniteWalk(c,random){
 c.save()
 traceKerb(c)
 // Cut granite flags, staggered joints and a continuous pale kerb.
 c.strokeStyle='#39373766'
 c.lineWidth=.48
 c.stroke()
 c.clip()
 c.fillStyle='#737372'
 c.fillRect(west,north,width,depth)
 for(let j=0;north+j*.76<south;j++){
  for(let x=west-(j%2)*.57;x<east;x+=1.14){
   const l=156+Math.floor(random()*18)
   c.fillStyle=`rgb(${l+3},${l+2},${l})`
   c.fillRect(x,north+j*.76,1.114,.735)
   c.fillStyle='#eeeae45c'
   c.fillRect(x,north+j*.76,1.114,.024)
  }
 }
 c.strokeStyle='#686866'
 c.lineWidth=.39
 c.stroke()
 c.strokeStyle='#cac6bc'
 c.lineWidth=.34
 c.setLineDash([1.18,.026])
 c.stroke()
 c.restore()
}

function paveRigsdagsgaarden(paint,face){
 let state=3721
 const random=()=> (state=state*16807%2147483647)/2147483647
 const scale=36,w=width*scale,h=depth*scale
 const ground=paint(w,h,c=>{
  c.scale(scale,scale)
  c.translate(-west,-north)
  paintAsphalt(c,random)
  markParkingBays(c,random)
  paintGraniteWalk(c,random)
  // Blend coarse weathering and fine aggregate over the paint and stone alike.
  c.setTransform(1,0,0,1,0,0)
  const noise=document.createElement('canvas')
  for(let [size,alpha] of [[85,.091],[16,.059],[4,.066],[1,.148]]){
   noise.width=w/size
   noise.height=h/size
   const ctx=noise.getContext('2d'),im=ctx.createImageData(noise.width,noise.height)
   state=pavingNoise(im.data,state)
   ctx.putImageData(im,0,0)
   c.globalAlpha=alpha
   c.drawImage(noise,0,0,w,h)
  }
 })
 face(roadSurface(ground,width,depth,.93),(west+east)/2,0,(north+south)/2,width,depth,0,-P/2)
}

export function buildPaving(geometry,{out}){
 const {batch,surface,obj,face,paint}=geometry
 function paving(x,z,w,d){
  face(surface('cobblestone_floor_01',w/4.5,d/4.5,0xe9e5e2),x,0,z,w,d,0,-P/2)
 }
 paving(50,181.5,250,33)
 paving(106.5,112.5,137,105)
 paving(-56.5,112.5,37,105)
 paving(-174.5,129,1,138)

 // Rigsdagsgården. Replace the two cobble rectangles from Slotspladsen to the
 // riding ground with one continuous field, leaving the court flush at y=0.
 batch.scene=out
 cobblestoneField(obj,paint,surface)
 paveRigsdagsgaarden(paint,face)
}
