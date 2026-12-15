import {northPassages} from './folketing-passages.js'
import {stairPassages} from './stair-passage.js'
import {apronRise,stoneApron,stairRise,tileStart,wideSteps} from '../navigation/elevation.js'
import {landstingFlights as mainRuns} from '../navigation/landsting-flight.js'
import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

// Grand entrance stairs. Ground-local: broad apron, then three narrower runs.
// R-landing1 / R-stair2. Bake the small occlusion gradients into the
// mouldings and stone profiles: the foyer lights don't cast stair shadows.
function relief(){
 const pos=[],uv=[],rgb=[],index=[]
 function quad(...corners){
  const n=pos.length/3
  for(const [x,y,z,u,v,l] of corners){
   pos.push(x,y,z);uv.push(u,v);rgb.push(l,l,l)
  }
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 function connectRims(outer,inner){
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(outer[i],outer[j],inner[j],inner[i])
  }
 }
 function finish(){return texturedTriangles(pos,uv,index,rgb)}
 return {quad,connectRims,finish}
}

function stairFinishes(paint){
 // Local sequence keeps grain and mineral flecks independent of the scene seed.
 let state=3071
 const noise=()=>((state=state*16807%2147483647)/2147483647)
 const stoneMap=paint(256,256,c=>{
  c.fillStyle='#797971';c.fillRect(0,0,256,256)
  for(let i=0;i<27000;i++){
   c.fillStyle=i%3?'#27241f24':'#fff9e82b'
   c.fillRect(noise()*256,noise()*256,.5+noise()*1.7,.45+noise())
  }
 })
 stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.anisotropy=8
 const graphite=new T.MeshStandardMaterial({map:stoneMap,vertexColors:true,roughness:.56})
 const border=new T.MeshStandardMaterial({map:stoneMap,color:0xd9d8d1,roughness:.55})
 const strip=new T.MeshStandardMaterial({color:0xc2b69a,roughness:.38,metalness:.18})
 // The face of each board runs with the member; small medullary rays cross it.
 const grain=paint(512,256,c=>{
  c.fillStyle='#ffe9cb';c.fillRect(0,0,512,256)
  for(let i=0;i<410;i++){
   c.strokeStyle=i%3?'#70351327':'#fff9dc88'
   c.lineWidth=.25+noise()*1.5
   c.beginPath()
   for(let x=0;x<=512;x+=8)c.lineTo(x,i*.63+3*Math.sin(P*x/256+i*.034)+.61*Math.cos(P*x/64+i*.18))
   c.stroke()
  }
  for(let i=0;i<620;i++){
   c.fillStyle=i%3?'#fff5ce62':'#6f351a36'
   c.fillRect(noise()*512,noise()*256,1+noise()*5,.5+noise()*1.4)
  }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=8
 const honey=new T.MeshStandardMaterial({map:grain,color:0xb18152,roughness:.35})
 const quarter=honey.clone()
 quarter.map=grain.clone();quarter.map.rotation=P/2
 quarter.color.setHex(0x935e38)
 const oak=honey.clone();oak.vertexColors=true;oak.roughness=.34
 return {graphite,border,strip,honey,quarter,oak}
}
const shadowLine=0x492c1b,bead=0xa77851

function turnedSpindle(){
 const spindle=new T.LatheGeometry([
  [.052,0],[.052,.085],[.056,.098],[.056,.125],[.041,.154],
  [.029,.218],[.028,.29],[.046,.38],[.062,.45],[.064,.51],
  [.058,.56],[.039,.61],[.031,.622],[.031,.64],[.047,.656],[.047,.684],
  [.029,.7],[.022,.765],[.027,.834],[.042,.896],[.052,.91],[.052,1]
 ].map(([r,h])=>new T.Vector2(r,h)),10)
 const tint=[]
 for(let i=0;i<spindle.attributes.position.count;i++){
  const h=spindle.attributes.position.getY(i)
  // Deep shade under the cap, with a little reflected light on each swell.
  const radius=Math.hypot(spindle.attributes.position.getX(i),spindle.attributes.position.getZ(i))
  const l=(.29+5.1*radius)*(1-.46*h**4-.32*(1-h)**6)
  tint.push(l,l,l)
 }
 spindle.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 return spindle
}

function joinery({obj,box},{honey,quarter,oak}){
const spindle=turnedSpindle(),carving=relief()
// Mitred frame, quirk, hollow and a bevel into the recessed floating field.
// Local +z faces out. The short closed cheek at the foot follows the rake.
function panel(x,y,z,yaw,w,h,slope=0){
 const a=Math.sin(yaw),b=Math.cos(yaw),scale=Math.min(1,w/.38,h/.44)
 const point=(u,v,d,l)=>[x+b*u+a*d,y+v+slope*u,z-a*u+b*d,v+z,u+x,l]
 const ring=(inset,d,l)=>{
  const u=w/2-inset*scale,v=h/2-inset*scale
  return [[-u,-v],[u,-v],[u,v],[-u,v]].map(([r,t])=>point(r,t,d*scale,l))
 }
 let rim=ring(0,0,.47)
 for(const profile of [[.009,.012,1.05],[.022,.013,1.1],[.026,.018,1.36],
  [.032,.018,1.17],[.038,.009,.64],[.041,.003,.29],[.047,.003,.44],
  [.064,.011,.97],[.069,.011,.84]]){
  const next=ring(...profile)
  carving.connectRims(rim,next)
  rim=next
 }
 carving.quad(...rim)
}
function post(x,y,z,w,d,sill,height){
 box(quarter,x,y+.005+height/2,z,w,height,d)
 box(honey,x,y+sill/2,z,w+.023,sill,d+.023)
 for(const [h,b,t,m] of [
  [.063,.043,.126,honey],[.136,.037,.021,bead],
  [sill-.045,.033,.014,shadowLine],[sill-.022,.049,.029,honey],[sill,.04,.016,bead],
  [.937,.022,.025,bead]
 ])box(m,x,y+h,z,w+b,t,d+b)
 for(let i=0;i<4;i++){
  const t=i*P/2,a=i%2?d:w,b=i%2?w:d
  panel(x+b/2*Math.sin(t),y+(sill+.934)/2,z+b/2*Math.cos(t),t,a-.018,.909-sill)
 }
}

function newel(x,y,z,w=.25,d=w,sill=.266){
 post(x,y,z,w,d,sill,1.09)
 for(const [h,b,t,m] of [
  [.958,.04,.017,shadowLine],[.98,.054,.03,honey],
  [1.01,.071,.029,bead],[1.058,.081,.068,honey],[1.105,.046,.026,bead]
 ])box(m,x,y+h,z,w+b,t,d+b)
}

// Sweep level sections along each incline: the ends are plumb at the
// posts, and the spindle feet and necks seat inside both rebated rails.
function rail(x,y,z,X,Y,Z,closed=false){
 const run=Math.hypot(X-x,Z-z),dx=(X-x)/run,dz=(Z-z)/run,k=(Y-y)/run
 // Window light catches the polished crown above the darker moulding.
 const point=(t,[v,h,l])=>{
  const crown=Math.max(0,(h-.99)/.083)
  const ridge=(h-1.055)/.012
  const glint=Math.exp(-((t/run-.55)**2)/.022)
  const light=l*(.86+(.68+.46*glint)*crown+.27*Math.exp(-ridge*ridge))
  return [x+dx*t-dz*v,y+k*t+h,z+dz*t+dx*v,t,h+v,light]
 }
 function sweep(profile,from=.078,to=run-.095){
  const outline=[...profile,...profile.slice().reverse().map(([v,h,l])=>[-v,h,l])]
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   const cuts=k&&a[1]>=.99&&b[1]>=.99?[from,.32*run,.55*run,.78*run,to]:[from,to]
   for(let j=1;j<cuts.length;j++){
    const u=cuts[j-1],v=cuts[j]
    carving.quad(point(u,a),point(u,b),point(v,b),point(v,a))
   }
  }
 }
 sweep([[-.101,k?-.19:-.011,.56],[-.101,.153,.86],[-.095,.169,.48],
  [-.095,.18,.35],[-.113,.193,1.04],[-.113,.216,1.18],[-.096,.227,.79],[-.096,.242,1.14]])
 const neck=[[-.079,.858,.43],[-.079,.881,.69],[-.092,.894,1.19],[-.092,.918,1.08],[-.082,.93,.53]]
 if(k)sweep([...neck,[-.082,.944,.39],[-.105,.959,.93],[-.115,.99,1.1],
  [-.115,1.032,1.21],[-.106,1.055,1.32],[-.079,1.073,1.39],[-.022,1.078,1.36]])
 else sweep([...neck,[-.082,.952,.39]])
 const n=Math.round((run-.32)/.186),spacing=(run-.32)/n
 // R-landing1 and the side views: a short solid cheek at the foot,
 // then a framed oak field separating the two groups of turned spindles.
 function field(i){
  const from=.16+i*spacing,end=from+2*spacing,mid=(from+end)/2
  sweep([[-.081,.235,.71],[-.081,.865,.71]],from,end)
  for(const t of [from,end])
   box(quarter,x+dx*t,y+k*t+.55,z+dz*t,.198,.629,.044)
  for(const side of [-1,1])
   panel(x+side*.081,y+k*mid+.55,z+dz*mid,side*P/2,end-from-.04,.59,-side*dz*k)
 }
 const split=Math.floor(n/2)-1
 for(let i=0;i<n;i++){
  if((closed&&i===0)||(k&&i===split)){
   field(i)
   i++
   continue
  }
  const t=.16+(i+.5)*spacing
  obj(spindle,oak,x+dx*t,y+k*t+.204,z+dz*t,.88,.696,.88)
 }
}
return {carving,panel,newel,post,rail}
}

// Q-pict-stair-oblique: level oak passes over the posts. Sweep each
// half from the centre of the cross-guard to the head newel.
function guardTop(carving,{cyl},{honey},Z,dir,side,lip){
 const edge=[[.13,.94,.46],[.144,.952,.86],[.148,.969,1.08],[.148,.98,.98],
  [.139,.987,.42],[.139,.996,.39],[.156,1.007,1.08],[.158,1.025,1.19],
  [.156,1.044,1.06],[.148,1.05,.48],[.148,1.056,.7],[.155,1.062,1.31],
  [.151,1.071,1.88],[.139,1.078,1.72]]
 const section=[...edge.slice().reverse().map(([v,h,l])=>[-v,h,l]),...edge]
 const start=-.16
 let last
 function face(...points){
  carving.quad(...(side===dir?points.reverse():points))
 }
 function station(u,plan,glint=0){
  const ring=section.map(([v,h,l])=>{
   const [x,s]=plan(v)
   return [x,6.03+h,Z(s),u,v+h,l+glint*Math.max(0,(h-1.056)/.022)]
  })
  if(last)for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length
   face(last[i],ring[i],ring[j],last[j])
  }
  last=ring
 }
 station(0,v=>[41,start-v])
 // Ease the inside and outside edges equally around the mitre.
 for(let i=0;i<=10;i++){
  const a=i*P/20
  station(1.945+.078*a,v=>{
   const r=.114
   return [lip+side*(v-r+r*Math.sin(a)),start-v+r-r*Math.cos(a)]
  })
 }
 // Narrow pools of window light along the polished top only.
 for(let i=0;i<4;i++){
  const s=start+1.75+3.5*i
  for(const [offset,light] of [[-.94,0],[-.17,.48],[0,.91],[.52,0]]){
   const t=s+offset
   station(2.15+t,v=>[lip+side*v,t],light)
  }
 }
 // Q-pict-stair-head: flare over the wider post and roll the
 // moulding round both exposed corners, flush with the long top.
 station(15.62,v=>[lip+side*v,13.47])
 const centre=41+side*1.916
 station(15.82,v=>[centre+side*(v+Math.sign(v)*.115),13.665])
 for(let i=0;i<=8;i++){
  const a=i*P/16
  station(16.11+.08*a,v=>{
   const r=Math.abs(v)-.064
   return [centre+side*Math.sign(v)*(.179+r*Math.cos(a)),13.96+r*Math.sin(a)]
  })
 }
 const front=last.map(([x,y,z,,,l])=>[x,y,z,x,y,l])
 for(let i=0;i<edge.length-1;i++){
  const j=last.length-1-i
  face(front[i],front[j],front[j-1],front[i+1])
 }

 // Low round plugs with a dark skirt, set back from the turn.
 function plug(x,s){
  const top=6.03+1.078
  cyl(shadowLine,x,top+.003,Z(s),.048,.012,.044,12)
  cyl(honey,x,top+.013,Z(s),.039,.012,.035,12)
 }
 plug(lip-side*.48,start)
 if(side===1)plug(41,start)
 for(let i=0;i<8;i++)plug(lip,start+.48+1.75*i)
}

// R-landing1: glazed court return opposite the low iron lunettes.
const alabaster=0xf6efdf,sandstone=0xc6b399,frame=0xe6d7b9,ironwork=0x342f28
// A straight jamb and true curved soffit with a recessed fanlight.
function reveal(r,h,top){
 const shape=new T.Shape()
 shape.moveTo(-1.75,1.58);shape.lineTo(-r,1.58);shape.lineTo(-r,h)
 shape.absarc(0,h,r,P,0,true)
 shape.lineTo(r,1.58);shape.lineTo(1.75,1.58)
 shape.lineTo(1.75,top);shape.lineTo(-1.75,top);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.235,bevelEnabled:false,curveSegments:20})
 return shadeReveal(g,.235)
}
// Cooler and deeper at the back of the plaster reveal and under the vault.
function shadeReveal(g,depth){
 const {position,normal}=g.attributes,colors=[]
 for(let i=0;i<position.count;i++){
  const t=position.getZ(i)/depth
  const l=normal.getZ(i)>.9?1:.46+.38*t
  colors.push(l,l+.025*(1-t),l+.095*(1-t))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}

// R-landing1: cut both edges of each bar on the radius, inside a curved
// sash. Seat the backs in the glass and bury the cut ends in the rebate.
function fanlight(r,h){
 const sash=relief()
 const point=([x,y],d)=>[x,y,d,0,0,1]
 function strip(a,b,c,d,depth,rim=false){
  const front=p=>point(p,depth),back=p=>point(p,.026)
  sash.quad(front(a),front(b),front(c),front(d))
  if(!rim)sash.quad(back(a),back(b),front(b),front(a))
  sash.quad(back(c),back(d),front(d),front(c))
 }
 const chord=t=>Math.sqrt((r-.02)**2-t*t)
 const half=i=>i%4?.01:.0355
 for(let i=1;i<12;i++){
  const x=(i-6)*.223,left=x-half(i),right=x+half(i)
  strip([right,2.44],[right,h+chord(right)],[left,h+chord(left)],[left,2.44],.098)
 }
 const end=(k,y)=>[k*chord(Math.max(0,y-h)),y]
 for(let i=0;i<=9;i++){
  const y=2.53+i*.25,t=i===4?.0355:.01
  strip(end(-1,y-t),end(1,y-t),end(1,y+t),end(-1,y+t),.101)
 }
 // Match the forty facets of the plaster intrados.
 const arc=(i,radius)=>[radius*Math.cos(i*P/40),h+radius*Math.sin(i*P/40)]
 const inner=r-.035
 for(let i=0;i<40;i++)strip(arc(i,r),arc(i+1,r),arc(i+1,inner),arc(i,inner),.115,true)
 strip([r,2.44],[r,h],[inner,h],[inner,2.44],.115,true)
 strip([-r,h],[-r,2.44],[-inner,2.44],[-inner,h],.115,true)
 return sash.finish()
}

// The upper wall itself turns into the opening. Let the amber light
// fall off across plain plaster, with a darker arris at the glass.
function clerestory(){
 const wall=relief()
 const ring=(w,b,t,d,l)=>[[-w,b],[w,b],[w,t],[-w,t]].map(([x,y])=>[x,y,d,0,0,l])
 let rim=ring(1.75,3,5.8,.235,1)
 for(const [w,h,d,l] of [[1.14,.72,.235,1.05],[.862,.446,.235,1.19],
   [.839,.434,.211,1.1],[.72,.38,.085,.91],[.72,.38,.06,.63]]){
  const next=ring(w,4.03-h,4.03+h,d,l)
  wall.connectRims(rim,next)
  rim=next
 }
 return wall.finish()
}

function wellDetails(paint){
 const opal=new T.MeshStandardMaterial({color:0xbac8cb,emissive:0xabbcda,roughness:.34})
 const amber=new T.MeshStandardMaterial({color:0xffe6af,emissive:0xc2985f})
 const plaster=new T.MeshStandardMaterial({color:alabaster,vertexColors:true,roughness:.89})
 const r=1.34,h=3.54
 const arch=reveal(r,h,5.8),sash=fanlight(r,h)
 const lunette=reveal(.87,1.95,3),highWall=clerestory()
 // Continuous plaster soffits between the springing blocks, below the lip.
 const web=new T.Shape()
 web.absellipse(0,4.125,1.75,1.42,P,0,true,0)
 web.lineTo(1.75,5.64);web.lineTo(-1.75,5.64);web.closePath()
 const cove=shadeReveal(new T.ExtrudeGeometry(web,{depth:.265,bevelEnabled:false,curveSegments:26}),.265)
 // R-landing1: pool the light against the plaster without adding per-bay lights.
 const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  map:paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffdea2');g.addColorStop(.33,'#ffbf6b80');g.addColorStop(1,'#ffbb5000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
 return {opal,amber,plaster,arch,sash,lunette,highWall,cove,wash}
}

// Small repeating relief below the rail: shaded egg, rolled rim and dart.
// Instance one run along all four lips. Its local +Z faces the stair.
function eggMoulding(){
 const ovolo=relief()
 for(let i=0;i<80;i++){
  const u=(i+.5)*.175-7
  const pt=(x,y,d,l)=>[u+x,y,d,0,0,l]
  for(const k of [-1,1]){
   const lower=pt(0,-.061,.012,.51),upper=pt(0,.061,.017,1.11)
   const belly=pt(0,.009,.047,1.02),edge=pt(k*.057,.011,.006,.6)
   const a=pt(k*.047,-.044,.009,.52),b=pt(k*.056,.054,.013,1.12)
   const facet=(...p)=>ovolo.quad(...(k<0?p.reverse():p))
   facet(lower,a,edge,belly);facet(belly,edge,b,upper)
   facet(pt(k*.085,-.06,.025,.64),pt(k*.087,.063,.029,1.23),b,edge)
  }
 }
 return ovolo.finish()
}

// The first frosted screen backs onto the landing. Beyond it two rows
// of openings have different pitches: 3.5 m at the well, 4.75 m along
// the outer passage.
function courtVaults(){
 const arcadeShape=new T.Shape()
 arcadeShape.moveTo(-1.75,0)
 arcadeShape.absellipse(0,0,1.39,1.58,P,0,true)
 arcadeShape.lineTo(1.75,0);arcadeShape.lineTo(1.75,2.14)
 arcadeShape.lineTo(-1.75,2.14);arcadeShape.closePath()
 const arcadeDepth=.86
 const arcadeWeb=shadeReveal(new T.ExtrudeGeometry(arcadeShape,
  {depth:arcadeDepth,bevelEnabled:false,curveSegments:18}),arcadeDepth)
 // The two arcades have different pitches. Half groins spring at each
 // row and meet on a straight crown; the last crown dies into the straight
 // underside of the guard cornice. Local x=0 at crown, x=1 at arch.
 const halfGroin=relief()
 for(const sign of [-1,1]){
  const face=(...p)=>halfGroin.quad(...(sign<0?p.reverse():p))
  const ring=i=>{
   const angle=i*P/48,a=Math.sin(angle),h=Math.cos(angle)
   const pt=(x,z)=>[x,4.18+1.3185*h,sign*z,x,z,.46+.46*h]
   return [pt(a,a),pt(1,a),pt(a,1)]
  }
  for(let i=0;i<24;i++){
   const [a,b,c]=ring(i),[d,e,f]=ring(i+1)
   face(a,b,e,d);face(a,d,f,c)
  }
 }
 return {arcadeDepth,arcadeWeb,returnVault:halfGroin.finish()}
}

function stairWalls(geometry,timber,rooms,{honey,quarter},{carving,panel}){
const {obj,box,orb,paint}=geometry
const {brass}=timber
const {marble}=rooms
const {opal,amber,plaster,arch,sash,lunette,highWall,cove,wash}=wellDetails(paint)
const eggCourse=eggMoulding()
const {arcadeDepth,arcadeWeb,returnVault}=courtVaults()
const brick=0x6a3431
function courtReturn(Z){
 // Retain both high court windows, their outer arcade and the lower
 // walk. The raised gallery opens over it beyond the two door bays.
 box(alabaster,36.26,2.911,Z(3.5),.2,5.81,7)
 box(quarter,36.139,.906,Z(2.25),.049,1.76,4.5)
 box(honey,36.125,1.796,Z(2.25),.086,.096,4.5)
 box(brick,36.12,.121,Z(2.25),.087,.192,4.5)
 box(alabaster,37.28,2.914,-26.951,2.24,5.81,.086)
 box(quarter,37.28,.88,-26.89,2.21,1.716,.058)
 box(honey,37.28,1.767,-26.877,2.21,.087,.082)
 colonnade(Z)
 for(let i=0;i<2;i++){
  const z=Z(6.875+4.75*i)
  obj(returnVault,plaster,35.87,0,z,.52,1,2.375,P)
  obj(returnVault,plaster,35.87,0,z,.51,1,2.375)
 }
 for(let i=0;i<4;i++){
  const z=Z(1.75+3.5*i)
  obj(returnVault,plaster,38.72,0,z,2.13,1,1.75,P)
  obj(returnVault,plaster,43.28,0,z,.64,1,1.75)
 }
 box(quarter,34.92,.454,Z(9.25),.34,.86,9.5)
 box(honey,34.92,.906,Z(9.25),.44,.085,9.5)
 box(brick,34.92,.145,Z(9.25),.41,.226,9.5)
 box(quarter,36.311,1.103,Z(10.5),.246,2.171,7)
 box(honey,36.31,2.215,Z(10.5),.312,.091,7)
 box(brick,36.315,1.334,Z(10.5),.285,.206,7)
 courtSashes(Z)
}
function colonnade(Z){
 for(const [x,pitch,start,n] of [[36.16,3.5,7,2],[34.93,4.75,4.5,2]]){
  const k=pitch/3.5
  for(let i=0;i<=n;i++){
   const end=i===0||i===n
   const z=Z(start+pitch*i+(i===0?1:i===n?-1:0)*.18*k)
   const w=(end?.36:.72)*k
   box(alabaster,x,1.87,z,.84,3.74,w)
   for(const [y,h,d,m] of [[.135,.207,.975,brick],[.276,.076,.941,sandstone],
     [3.226,.074,.902,sandstone],[3.432,.338,.965,sandstone],
     [3.422,.24,.983,frame],[3.641,.095,1.046,sandstone],[3.714,.054,1.09,frame]])
    box(m,x,y,z,d,h,w+d-.84)
   if(i<n)obj(arcadeWeb,plaster,x-arcadeDepth/2,3.73,Z(start+pitch*(i+.5)),k,1,1,P/2)
  }
 }
}
function courtSashes(Z){
 // Three-light sashes at the far court wall, set behind deep plaster
 // cheeks. Carry the masonry through the adjoining wall and vault.
 box(alabaster,31.03,2.915,Z(9.25),.16,5.83,9.5)
 for(const s of [6.875,11.625]){
  const z=Z(s)
  box(opal,31.14,2.78,z,.042,3.85,2.86)
  for(const a of [-1,1]){
   // Seat the plaster cheeks on the through brick plinth.
   box(alabaster,31.195,3.0125,z+a*1.8925,.227,5.535,.965)
   box(frame,31.25,2.78,z+a*1.413,.155,3.86,.078)
  }
  for(let i=1;i<12;i++)box(frame,31.195,2.78,z+(i-6)*.234,.071,3.85,i%4?.028:.073)
  for(let i=1;i<12;i++)box(frame,31.192,.86+i*.32,z,.059,i===8?.086:.028,2.79)
  box(alabaster,31.19,5.236,z,.225,1.09,2.86)
  box(honey,31.19,.442,z,.221,.827,2.86)
  box(marble,31.208,.854,z,.254,.093,3.02)
  box(brick,31.21,.138,z,.229,.214,4.75)
 }
}

function grille(B,x,z,yaw){
 // Slim recessed lunettes in front of the solid gallery stair lining.
 obj(lunette,plaster,x,1.23,z,1,.785,.316,yaw)
 B(amber,0,2.205,.016,1.76,1.23,.025)
 for(const a of [-1,1])for(let i=-5;i<=5;i++)
  B(ironwork,i*.305,2.39,.046,.017,1.56,.024,a*.64)
 B(ironwork,0,1.937,.077,1.78,.06,.09)
 orb(ironwork,x-.03,3.116,z,.009,.221,.197)
 orb(amber,x-.04,3.116,z,.009,.202,.17)
}
function courtScreen(B,x,z,yaw){
 obj(arch,plaster,x,1.23,z,1,.785,1,yaw)
 B(opal,0,3.235,.016,2.7,3.29,.025)
 obj(sash,frame,x,1.23,z,1,.785,1,yaw)
 // Frame 43 at 330°: a single central leaf flanked by narrower fields.
 for(const k of [-1,0,1]){
  const u=k*.829
  B(shadowLine,u,1.232,.105,.824,2.43,.148)
  for(const [y,h] of [[.454,.678],[1.596,1.458]])
   panel(x+.179,1.23+y*.785,z-u,yaw,.746,h*.785)
 }
 orb(brass,x+.261,2.17,z+.295,.053,.044,.044)
 for(const [y,h,v,m] of [[2.391,.1,.264,honey],[2.482,.108,.248,shadowLine],[2.56,.058,.285,bead]])
  B(m,0,y,v,2.8,h,.148)
 carvedBand(x,z)
 for(const k of [-1,1]){
  B(quarter,k*1.282,1.238,.247,.155,2.462,.148)
  B(quarter,k*1.55,.965,.143,.4,1.93,.239)
  B(honey,k*1.55,1.977,.24,.4,.094,.133)
 }
}
function carvedBand(x,z){
 // Stylised folded leaves in the narrow carved band below the fanlight.
 for(let i=-10;i<=10;i++){
  const u=i*.126
  for(const k of [-1,1]){
   const p=(a,b,d,l)=>[x+d,3.178+b,z-(u+k*a),a,b,l]
   const root=p(0,-.021,.32,.56),tip=p(.06,.029,.32,.82)
   const ridge=p(.027,.009,.35,1.4)
   const leaf=[root,p(.044,-.021,.329,.65),tip,p(.008,.028,.33,1.09)]
   if(k<0)leaf.reverse()
   carving.quad(leaf[0],leaf[1],ridge,leaf[3])
   carving.quad(leaf[2],leaf[3],ridge,leaf[1])
  }
 }
}
function pairedLights(B,x,z,yaw){
 obj(highWall,plaster,x,1.23,z,1,.785,.316,yaw)
 // A common pane 17 cm behind the wall, divided by a slender pier
 // with stepped collars. Only the sill and lintel stand proud.
 B(amber,0,4.03,.054,1.47,.79,.022)
 B(frame,0,4.03,.107,.068,.654,.096)
 for(const k of [-1,1]){
  B(sandstone,0,4.03+k*.483,.237,1.824,.076,.056)
  B(frame,0,4.03+k*.41,.143,.157,.078,.169)
  B(sandstone,0,4.03+k*.353,.127,.117,.041,.14)
  B(frame,0,4.03+k*.322,.117,.091,.028,.12)
 }
}
function eastBay(B,x,z,yaw,j){
 if(j===0||j===2)B(alabaster,0,2.29,.122,3.5,1.42,.226)
 else grille(B,x,z,yaw)
 B(shadowLine,0,.931,.14,3.5,1.86,.192)
 for(let i=-1;i<=1;i++){
  B(quarter,1.16*i,.954,.249,1.123,1.622,.03)
  panel(x-.084,1.979,z+1.16*i,yaw,1.073,1.131)
 }
 for(const [y,h,m] of [[.108,.163,honey],[1.797,.051,bead],[1.872,.099,honey],[1.955,.057,bead],[2.022,.075,honey]])
  B(m,0,y,.27,3.5,h,.178)
 pairedLights(B,x,z,yaw)
}
function bay(x,z,side,yaw,j){
 // The reduced depth is restricted to the gallery side; keep the two
 // court doors recessed and align the tops with the fixed vault crown.
 const depth=side<0?1:.316
 const B=(m,u,y,v,w,h,d,angle=0)=>box(m,x-side*v*depth,1.23+y*.785,z+side*u,w,h*.785,d*depth,yaw,0,angle)
 if(side<0)courtScreen(B,x,z,yaw)
 else eastBay(B,x,z,yaw,j)
 obj(cove,plaster,x-side*.22*depth,0,z,1,1,depth,yaw)
 for(const k of [-1,1]){
  for(const [y,h,w,v] of [[3.71,.074,.21,.304],[3.91,.336,.302,.341],[4.12,.091,.337,.4]])
   B(sandstone,k*(1.75-w/2),y,v,w,h,.19)
 }
}
function cornice(side,Z,yaw){
 // Pale projecting fascia and a shadow line below the oak guard.
 obj(eggCourse,plaster,41+side*2.049,5.647,Z(7),1,1,1,yaw)
 for(const [y,h,w,m] of [[5.536,.075,.504,sandstone],[5.647,.151,.60,frame],[5.765,.093,.69,alabaster],[5.894,.139,.715,frame],[5.988,.051,.747,alabaster]]){
  // Cut back the buried side of the lowest course to meet the crown.
  const inset=side<0&&y===5.536?.37:0
  box(m,41+side*(2.65-w/2)+inset/2,y,Z(7),w-inset,h,14)
 }
}
function wells(dir,Z){
 if(dir>0)return
 courtReturn(Z)
 northPassages(geometry,timber,{honey,quarter},wash,Z)
 // Close the widened aisle under the return flight, which still
 // follows the upper gallery wall rather than the lower partition.
 box(alabaster,44.3,5.711,Z(7),1.3,.042,14)
 box(alabaster,44.943,2.848,Z(7),.02,5.684,14)
 for(let j=0;j<4;j++){
  const z=Z(1.75+3.5*j)
  if(j<2)bay(36.36,z,-1,P/2,j)
  bay(44.933,z,1,-P/2,j)
 }
 for(const side of [-1,1])cornice(side,Z,-side*P/2)
}
return {wells,plaster,wash}
}

const level=n=>.03+stairRise*n
const folds=mainRuns.flatMap(({start,going,count,base})=>[
 [start,level(base)],[start+going*count,level(base+count)]
])
// The first two stones flare out onto the landing. The second carries
// the full newel shoe (outer edge 2.1115 m from the centre line).
function halfSpan(s){
 const {start,going}=mainRuns[0]
 if(s===start)return 2.19
 return s===start+going?2.14:2
}
function stoneFlight(){
const steps=relief()
function course(s,top,depth,step){
 const h=stairRise
 const profile=step?[
  [0,-h,.34],[.017,-h+.011,.52],[.017,-h+.037,.82],
  [.017,-.071,.77],[.017,-.055,.33],[.003,-.047,.47],
  [.001,-.043,.97],[.001,-.006,1.14],[.006,0,1.73],
  [.018,0,1.54],[.043,0,1.02],[depth-.075,0,.93],[depth-.016,0,.66],[depth,0,.38]
 ]:[[0,0,.68],[.026,0,.99],[depth-.075,0,1],[depth,0,.42]]
 const pt=([x,weight],[t,v,l])=>[x,top+v,s+t,x*1.25,(s+t+v)*1.25,l*weight]
 function band(cols){
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   for(let i=1;i<cols.length;i++){
    const u=cols[i-1],v=cols[i]
    steps.quad(pt(u,a),pt(u,b),pt(v,b),pt(v,a))
   }
  }
 }
 const edge=halfSpan(s)
 // One gradient across the worn middle and the darker side margins.
 band([[-edge,.48],[-1.69,.56],[-1.46,.67],[-1.28,.84],[-1.18,1],[-.494,1],[-.49,.57],[-.486,.98],
  [.486,.98],[.49,.57],[.494,1],[1.18,1],[1.28,.84],
  [1.46,.67],[1.69,.56],[edge,.48]])
}
for(const {start,base,count,going} of mainRuns)
 for(let i=0;i<count;i++)course(start+i*going,level(base+i+1),going,true)
for(let i=1;i<folds.length-1;i+=2){
 const [s,y]=folds[i],depth=(folds[i+1][0]-s)/2
 course(s,y,depth,false)
 course(s+depth,y,depth,false)
}
return steps.finish()
}

// One folded soffit through the flights and both intermediate landings.
// The pale plaster finish and moulded string are inferred. Keep the
// 24 cm section and the original stair line beneath the dark stone steps.
function foldedSoffit(){
 const lining=relief()
 const profile=[
  [0,-.24,1],[1.73,-.24,.92],[1.89,-.24,.72],[1.935,-.24,.56],
  [1.948,-.256,.88],[1.998,-.256,.85],[2.012,-.24,1],
  [2.012,-.212,.93],[2.004,-.204,.64],[2.004,-.066,.96],
  [2.017,-.061,.61],[2.017,-.032,1],[1.997,-.032,.94],
  [1.997,-.003,.86],[0,-.003,.86]
 ]
 for(let i=1;i<folds.length;i++){
  const [s,y]=folds[i-1],[t,h]=folds[i]
  for(const sign of [-1,1]){
   // Keep the folded string 4 mm proud of the exposed stone ends.
   const pt=(a,b,[x,v,l])=>[sign*x*2.004/2.017,b+v,a,x,a,l]
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j]
    const quad=[pt(s,y,a),pt(s,y,b),pt(t,h,b),pt(t,h,a)]
    lining.quad(...(sign<0?quad.reverse():quad))
   }
  }
 }
 return lining.finish()
}

// Frames 1 and 22: the first three courses flare out in front of the
// continuous lamp plinths. The remaining five climb between their faces.
const lampRun=-1.22
const scroll=new T.TorusGeometry(.053,.009,6,16,1.72*P)
const handgrip=new T.CylinderGeometry(.018,.018,1,12)
const apronLevel=n=>.03+apronRise*n
const rest=apronLevel(wideSteps.count),crest=apronLevel(wideSteps.count+stoneApron.count)
// Plate 2: light along the leading arris, dark recess beneath. Close
// both ends of the overhanging slab where the first three courses flare.
function apronSlabs(){
 const slabs=relief()
 function course(s,y,w,d){
  const edge=w/2+.006
  const rim=[[-.004,-.042,.44],[-.014,-.034,.72],[-.014,-.007,1.16],[-.007,0,1.91]]
  // Same stone around the exposed ends. Let the worn lip fade
  // into the tread, with a short contact shadow at the next riser.
  const section=[...rim,[.008,0,1.62],[.035,0,1.01],[d-.065,0,.96],
   [d-.014,0,.55],[d,0,.34],[d,-.042,.46],rim[0]]
  const point=(x,[t,v,l])=>[x,y+v,s+t,x*1.25,(s+t+v)*1.25,l*(1-.18*(x/edge)**4)]
  const cols=[-edge,-1.51,0,1.51,edge]
  for(let i=1;i<section.length;i++){
   const a=section[i-1],b=section[i]
   for(let j=1;j<cols.length;j++){
    const u=cols[j-1],v=cols[j]
    slabs.quad(point(u,a),point(u,b),point(v,b),point(v,a))
   }
  }
  for(const x of [-edge,edge])for(let i=1;i<rim.length;i++){
   const a=rim[i-1],b=rim[i]
   const end=[a,b,[d,b[1],.71],[d,a[1],.71]]
   slabs.quad(...(x<0?end.reverse():end).map(v=>point(x,v)))
  }
 }
 return {course,finish:slabs.finish}
}

function approachSteps({box,shadow,obj},stone,graphite){
 const slabs=apronSlabs()
 for(const [flight,base] of [[wideSteps,.03],[stoneApron,rest]]){
  const {start,going,count,width}=flight
  for(let i=0;i<count;i++){
   const s=start+i*going,y=base+(i+1)*apronRise
   const w=flight===wideSteps?width:[width,5.08,4.62][i]??4
   slabs.course(s,y,w,going)
   for(const dir of [-1,1])
    box(stone,41,(y+.03)/2-.02,-18.5+dir*(8.5+s+going/2),w,y-.07,going)
  }
  for(const dir of [-1,1])shadow(41,-18.5+dir*(8.5+start),width+.23,.46,base+.005)
 }
 const caps=slabs.finish()
 for(const dir of [-1,1])obj(caps,graphite,41,0,-18.5+dir*8.5,1,1,1,dir===1?0:P)
}

// A short timber cheek keeps the tiled half-landing distinct from the
// lower window aisle. Brass follows the four shallow treads into its cap.
function lowerRail(g,{brass,walnut},Z,side,panel){
 const {box}=g
 const x=41+side*2.83,rail=41+side*2.69
 const end=stoneApron.start,span=end-tileStart,mid=Z((tileStart+end)/2)
 box(walnut,x,.77,mid,.13,1.48,span)
 box(0x98603f,x,1.494,mid,.17,.073,span+.035)
 box(0x704024,x,rest+.075,mid,.16,.15,span)
 // Carry the paired fields around to the lower aisle. Its plinth
 // stands on the crossing rather than the top of the fourth stone.
 box(0x704024,x+side*.073,.24,mid,.02,.42,span)
 for(const face of [-1,1])for(const offset of [-1,1])
  panel(x+face*.065,1.015,mid+offset*span*.22,face*P/2,span*.42,.806)
 for(const s of [tileStart,end]){
  box(walnut,x,.78,Z(s),.18,1.5,.16)
  box(0x98603f,x,1.545,Z(s),.21,.062,.2)
 }
 const toe=wideSteps.start+.12,top=tileStart-.14
 railPost(g,brass,rail,apronLevel(1),Z(toe))
 grip(g,brass,Z,side,[[2.69,apronLevel(1)+.82,toe],[2.69,rest+.82,top],[2.69,rest+.82,tileStart]])
 box(brass,(x+rail)/2,rest+.82,Z(tileStart),.14,.033,.033)
}

// Fitted turned shoe and saddle: the broad foot bears on the stone,
// the neck intersects the centre of the grip on both inclines.
function railPost({cyl},brass,x,y,z){
 cyl(brass,x,y+.41,z,.017,.82)
 for(const [h,r,d,t] of [[.007,.048,.016,.048],[.024,.043,.018,.028],
  [.047,.026,.031,.021],[.068,.028,.012,.028],[.783,.023,.014,.023],[.801,.021,.022,.03]])
  cyl(brass,x,y+h,z,r,d,t)
}

function grip({obj,orb},brass,Z,side,points){
 const X=u=>41+side*u
 for(let i=1;i<points.length;i++){
  const [u,y,s]=points[i-1],[v,h,t]=points[i]
  const dx=X(v)-X(u),dz=Z(t)-Z(s),span=Math.hypot(dx,dz)
  obj(handgrip,brass,X((u+v)/2),(y+h)/2,Z((s+t)/2),1,Math.hypot(span,h-y),1,
   Math.atan2(dx,dz),Math.atan2(span,h-y))
 }
 for(const [u,y,s] of points)orb(brass,X(u),y,Z(s),.019,.019,.019)
}

// The upper rail doglegs past the lamp to the reveal. Its intermediate
// fixing is halfway along the second segment, on the plinth's inner face.
function apronRail(g,brass,Z,side){
 const {box,cyl}=g,X=u=>41+side*u
 const toe=stoneApron.start+1.5*stoneApron.going
 const foot=rest+2*apronRise
 railPost(g,brass,X(2.32),foot,Z(toe))
 box(brass,X(1.75),crest-.09,Z(-.76),.16,.026,.026)
 cyl(brass,X(1.69),crest+.2525,Z(-.76),.013,.685)
 box(brass,X(1.765),crest-.083,Z(-.76),.022,.054,.078)
 // The jamb face is at s=-.088. Turn into its flat field between
 // the two vertical beads, clear of the lamp and its stone coping.
 grip(g,brass,Z,side,[[2.32,foot+.82,toe],[1.69,crest+.38,-1.34],
  [1.69,crest+.81,-.18],[2.17,crest+.81,-.18],[2.17,crest+.81,-.08]])
 box(brass,X(2.17),crest+.81,Z(-.095),.092,.114,.022)
}

// Q-pict-foyer-arch: the standards light the plaster on the sides
// of the openings. Crop the existing radial falloff at the cheek ends
// and spring course, keeping its centre opposite the pear bulbs.
function cheekLight({obj},wash){
 const spill=relief()
 for(const dir of [-1,1])for(const side of [-1,1]){
  const point=(s,y)=>[41+side*2.328,y,-18.5+dir*(8.5+s),
   .5+(s-lampRun)/2.1,.5+(y-crest-2.101)/2.1,1]
  const corners=[point(-1.51,2.25),point(-.11,2.25),point(-.11,3.524),point(-1.51,3.524)]
  spill.quad(...(side===dir?corners:corners.reverse()))
 }
 const light=wash.clone()
 light.opacity=.38
 obj(spill.finish(),light,0,0,0,1,1,1)
}

function approach(g,timber,stone,wash,Z,panel){
 const {obj,box,cyl,orb,face,shadow}=g
 const {brass,glow}=timber
 const bronze=0x2c2922
 shadow(41,Z(-.03),3.58,.54,crest+.005)
 for(const side of [-1,1]){
  lowerRail(g,timber,Z,side,panel)
  const post=41+side*2.045,z=Z(lampRun)
  // The plinth starts at the tiled landing and finishes flush with
  // the top of the eighth tread. The standard stays on the arch datum.
  box(stone,post,rest/2,Z(-.95),.51,rest,1.3)
  box(stone,post,(rest+crest)/2-.04,Z(-.95),.51,crest-rest-.08,1.3)
  box(stone,post,crest-.056,Z(-.95),.55,.112,1.34)
  box(stone,post,crest-.139,Z(-.95),.535,.032,1.315)
  cyl(bronze,post,crest+.028,z,.216,.056,.205,24)
  cyl(brass,post,crest+.063,z,.198,.014,.194,24)
  standard(post,z,crest+.07)
  apronRail(g,brass,Z,side)
 }
 // Individual pear bulbs above an open iron basket.
 function standard(x,z,y){
  for(const [v,r,h,t] of [[.038,.174,.075,.17],[.13,.124,.12,.087],[.88,.065,1.44,.061],
    [1.64,.077,.085,.098],[1.895,.251,.068,.258]])
   cyl(bronze,x,y+v,z,r,h,t)
  for(const [v,r] of [[.081,.14],[.196,.14],[.86,.083],[1.57,.083],[1.609,.083],[1.869,.26],[1.929,.26]])
   cyl(brass,x,y+v,z,r,.019)
  for(let i=0;i<8;i++){
   const a=i*P/4,dx=Math.sin(a),dz=Math.cos(a)
   cyl(bronze,x+.063*dx,y+.89,z+.063*dz,.011,1.39,.011,8)
   obj(scroll,bronze,x+.132*dx,y+.145,z+.132*dz,1,1,1,a+P/2)
   box(bronze,x+.153*dx,y+1.757,z+.153*dz,.021,.252,.024,a,.655)
   obj(scroll,bronze,x+.163*dx,y+1.806,z+.163*dz,.78,.83,.78,a+P/2)
   cyl(bronze,x+.214*dx,y+1.953,z+.214*dz,.026,.067,.034,10)
   orb(glow,x+.214*dx,y+2.031,z+.214*dz,.041,.073,.041)
  }
  const facing=Z(0)<Z(-1)?0:P
  face(wash,x,y+2.02,Z(lampRun-.3),1.85,1.85,facing)
 }
}

export function buildGrandStair(geometry,timber,rooms){
const {obj,box,paint,shadow}=geometry
const finishes=stairFinishes(paint),{graphite,border,strip,oak}=finishes
const wood=joinery(geometry,finishes),{carving,newel,rail}=wood
const {wells,plaster,wash}=stairWalls(geometry,timber,rooms,finishes,wood)
const flight=stoneFlight(),soffit=foldedSoffit()
approachSteps(geometry,border,graphite)
cheekLight(geometry,wash)
for(const dir of [-1,1]){
 const Z=s=>-18.5+dir*(8.5+s)
 obj(flight,graphite,41,0,Z(0),1,1,1,dir===1?0:P)
 for(const {start,base,count,going} of mainRuns){
  for(let i=0;i<count;i++){
   const s=start+i*going,top=level(base+i+1)
   box(border,41,top-stairRise/2-.003,Z(s+(going+.018)/2),2*halfSpan(s),stairRise-.006,going-.018)
   box(strip,41,top-.0025,Z(s+.012),2.56,.007,.012)
  }
 }
 obj(soffit,plaster,41,0,Z(0),1,1,1,dir===1?0:P)
 approach(geometry,timber,border,wash,Z,wood.panel)

 if(dir>0)stairPassages(geometry,timber,folds)
 else{
  wells(dir,Z)
 }
 guards(Z,dir)
}
function flightRail(Z,side){
 const first=mainRuns[0],foot=first.start+1.5*first.going
 const seat=level(first.base+2)
 const posts=[[foot,seat],...folds.slice(1,-1),[13.84,6.03]]
 const x=41+side*1.86
 newel(x,seat,Z(foot),.46,first.going-.064,.423)
 // Close the return down to the mosaic beyond the folded soffit.
 box(border,41+side*2.064,seat-1.5*stairRise,Z(foot),.148,stairRise,first.going-.004)
 shadow(x,Z(foot),.53,.295,seat+.003)
 for(let i=1;i<posts.length;i++){
  const [s,y]=posts[i],[u,h]=posts[i-1]
  // The short level sections between rakes are solid panelled
  // cheeks. Each receives both adjoining rakes in one continuous cap.
  if(y===h){
   newel(x,y,Z((u+s)/2),.25,s-u+.2)
   continue
  }
  rail(x,h,Z(u),x,y,Z(s),i===1)
 }
}
function guards(Z,dir){
 const mosaic=0x6a3431
 function post(x,s,w=.272,d=w){
  wood.post(x,6.03,Z(s),w,d,.266,.941)
 }
 for(const s of [-.375,14.18])box(mosaic,41,6.034,Z(s),4.58,.005,.14)
 for(const side of [-1,1]){
  const lip=41+side*2.023
  box(mosaic,41+side*2.22,6.034,Z(6.9),.14,.005,14.42)
  flightRail(Z,side)
  guardTop(carving,geometry,finishes,Z,dir,side,lip)
  post(41+side*1.916,13.84,.462,.342)
  for(let i=0;i<4;i++){
   const s=3.5*i-.16
   post(lip,s)
   rail(lip,6.03,Z(s),lip,6.03,Z(s+3.5))
  }
  rail(41,6.03,Z(-.16),lip,6.03,Z(-.16))
 }
 post(41,-.16)
}
obj(carving.finish(),oak,0,0,0,1,1,1)
}
