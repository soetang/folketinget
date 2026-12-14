import {stairPassages} from './stair-passage.js'
import {landstingApron,stairFlights,stairRise} from '../navigation/elevation.js'
import {landstingFlights} from '../navigation/landsting-flight.js'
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
  c.fillStyle='#625f58';c.fillRect(0,0,256,256)
  for(let i=0;i<27000;i++){
   c.fillStyle=i%3?'#1e1b172d':'#fff9e833'
   c.fillRect(noise()*256,noise()*256,.5+noise()*1.7,.45+noise())
  }
 })
 stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.anisotropy=8
 const graphite=new T.MeshStandardMaterial({map:stoneMap,vertexColors:true,roughness:.43})
 const border=new T.MeshStandardMaterial({map:stoneMap,color:0x817e78,roughness:.37})
 const strip=new T.MeshStandardMaterial({color:0xe9cd94,emissive:0x463418,roughness:.27,metalness:.34})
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
 const honey=new T.MeshStandardMaterial({map:grain,color:0x9e7350,roughness:.35})
 const quarter=honey.clone()
 quarter.map=grain.clone();quarter.map.rotation=P/2
 quarter.color.setHex(0x805939)
 const oak=honey.clone();oak.vertexColors=true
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
  const l=h<.12||h>.9?.36:h>.61&&h<.656?.29:.68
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
function newel(x,y,z,w=.25,d=w){
 const foot=w===.319,sill=foot?.423:.266
 box(quarter,x,y+.55,z,w,1.09,d)
 box(honey,x,y+sill/2,z,w+.023,sill,d+.023)
 for(const [h,b,t,m] of [
  [.063,.043,.126,honey],[.136,.037,.021,bead],
  [sill-.045,.033,.014,shadowLine],[sill-.022,.049,.029,honey],[sill,.04,.016,bead],
  [.937,.022,.025,bead],[.958,.04,.017,shadowLine],[.98,.054,.03,honey],
  [1.01,.071,.029,bead],[1.058,.081,.068,honey],[1.105,.046,.026,bead]
 ])box(m,x,y+h,z,w+b,t,d+b)
 for(let i=0;i<4;i++){
  const t=i*P/2,a=i%2?d:w,b=i%2?w:d
  panel(x+b/2*Math.sin(t),y+(sill+.934)/2,z+b/2*Math.cos(t),t,a-.018,.909-sill)
 }
}

// Sweep level sections along each incline: the ends are plumb at the
// posts, and the spindle feet and necks seat inside both rebated rails.
function rail(x,y,z,X,Y,Z,closed=false){
 const run=Math.hypot(X-x,Z-z),dx=(X-x)/run,dz=(Z-z)/run,k=(Y-y)/run
 // Window light catches the polished crown above the darker moulding.
 const point=(t,[v,h,l])=>{
  const crown=Math.max(0,(h-.99)/.083)
  const light=l*(.91+.64*crown)
  return [x+dx*t-dz*v,y+k*t+h,z+dz*t+dx*v,t,h+v,light]
 }
 function sweep(profile,from=.078,to=run-.095){
  const outline=[...profile,...profile.slice().reverse().map(([v,h,l])=>[-v,h,l])]
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   carving.quad(point(from,a),point(from,b),point(to,b),point(to,a))
  }
 }
 sweep([[-.101,k?-.19:-.011,.56],[-.101,.153,.86],[-.095,.169,.48],
  [-.095,.18,.35],[-.113,.193,1.04],[-.113,.216,1.18],[-.096,.227,.79],[-.096,.242,1.14]])
 sweep([[-.079,.858,.43],[-.079,.881,.69],[-.092,.894,1.19],[-.092,.918,1.08],
  [-.082,.93,.53],[-.082,.944,.39],[-.105,.959,.93],[-.115,.99,1.1],
  [-.115,1.032,1.21],[-.106,1.055,1.3],[-.079,1.073,1.26]])
 const n=Math.round((run-.32)/.186),spacing=(run-.32)/n
 if(closed){
  const end=.16+2*spacing,mid=(.16+end)/2
  sweep([[-.081,.235,.71],[-.081,.865,.71]],.16,end)
  box(quarter,x+dx*end,y+k*end+.55,z+dz*end,.198,.629,.044)
  for(const side of [-1,1])
   panel(x+side*.081,y+k*mid+.55,z+dz*mid,side*P/2,end-.2,.59,-side*dz*k)
 }
 for(let i=closed?2:0;i<n;i++){
  const t=.16+(i+.5)*spacing
  obj(spindle,oak,x+dx*t,y+k*t+.204,z+dz*t,.88,.696,.88)
 }
}
return {carving,panel,newel,rail}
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
  const l=normal.getZ(i)>.9?1:.59+.33*t
  colors.push(l,l,l+.025*(1-t))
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
   const pt=(x,z)=>[x,4.18+1.3185*h,sign*z,x,z,.68+.28*h]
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
const {obj,box,cyl,orb,face,shadow,paint}=geometry
const {brass,glow}=timber
const {marble}=rooms
const {opal,amber,plaster,arch,sash,lunette,highWall,cove,wash}=wellDetails(paint)
const eggCourse=eggMoulding()
const {arcadeDepth,arcadeWeb,returnVault}=courtVaults()
const brick=0x6a3431
function courtReturn(dir,Z){
 const startBay=dir<0?4.5:3.5
 if(dir<0){
  // The foyer lining backs the screen. Finish its last metre on the
  // stair side, from the fanlight jamb to the return at the arcade.
  box(alabaster,38.54,2.91,Z(4.055),.36,5.82,1.11)
  box(quarter,38.74,.754,Z(4),.096,1.46,1)
  box(honey,38.74,1.498,Z(4),.15,.095,1)
  box(brick,38.74,.136,Z(4),.18,.204,1)
 }else{
  box(alabaster,37.3,2.91,Z(.05),2.28,5.81,.1)
  box(alabaster,36.22,2.91,Z(4),.12,5.81,1.12)
 }
 for(const s of dir<0?[4.628,13.872]:[13.872]){
  const z=Z(s)
  box(quarter,36.65,.754,z,4.15,1.46,.096)
  box(honey,36.65,1.498,z,4.15,.095,.15)
  box(brick,36.65,.136,z,4.15,.204,.18)
 }
 colonnade(Z,startBay)
 // Tuck the springing into the arch faces. On the south, continue the
 // same rhythm over the recessed first screen alongside the flight.
 const span=(14-startBay)/3
 for(let i=0;i<2;i++)
  obj(returnVault,plaster,35.87,0,Z(6.875+4.75*i),.52,1,2.375,P)
 for(let i=dir<0?0:-1;i<3;i++){
  const z=Z(startBay+(i+.5)*span)
  if(i>=0)obj(returnVault,plaster,35.87,0,z,.52,1,span/2)
  obj(returnVault,plaster,38.72,0,z,1.91,1,span/2,P)
 }
 // Low oak rail on the passage side, below the cross-stair sightline.
 box(quarter,34.92,.454,Z(9.25),.34,.86,9.5)
 box(honey,34.92,.906,Z(9.25),.44,.085,9.5)
 box(brick,34.92,.145,Z(9.25),.41,.226,9.5)
 courtSashes(Z)
}
function colonnade(Z,startBay){
 // Abaci, recessed stone necks and broad square shafts. The second row
 // frames the existing ground passage without reducing its clear width.
 for(const [x,pitch,start,n] of [[36.81,(14-startBay)/3,startBay,3],[34.93,4.75,4.5,2]]){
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
  // Keep the drop on the stair side of the capitals.
  const x=37.91
  cyl(brass,x,4.816,z,.023,1.53)
  cyl(brass,x,4.066,z,.22,.11,.08)
  orb(glow,x,3.84,z,.238,.256,.238)
  orb(brass,x,3.582,z,.061,.052,.061)
  shadow(x,z,2.41,1.85,.042)
 }
}

function grille(B,x,z,yaw){
 obj(lunette,plaster,x,0,z,1,1,1,yaw)
 B(amber,0,2.205,.016,1.76,1.23,.025)
 // Diamond leadwork and a central oval in the low round-headed grille.
 for(const a of [-1,1])for(let i=-5;i<=5;i++)
  B(ironwork,i*.305,2.39,.046,.017,1.56,.024,a*.64)
 B(ironwork,0,1.937,.077,1.78,.06,.09)
 orb(ironwork,x-.096,2.403,z,.015,.282,.197)
 orb(amber,x-.106,2.403,z,.015,.256,.17)
 for(const k of [-1,1]){
  const u=k*1.41
  face(wash,x-.241,2.235,z+u,.935,1.32,yaw)
  B(brass,u,2.328,.258,.049,.245,.056)
  B(brass,u,2.344,.337,.036,.034,.185)
  orb(brass,x-.421,2.321,z+u,.057,.048,.057)
  orb(glow,x-.421,2.224,z+u,.077,.094,.077)
 }
}
function courtScreen(B,x,z,yaw){
 obj(arch,plaster,x,0,z,1,1,1,yaw)
 B(opal,0,3.235,.016,2.7,3.29,.025)
 obj(sash,frame,x,0,z,1,1,1,yaw)
 for(const k of [-1,1]){
  const u=k*.623
  B(shadowLine,u,1.232,.105,1.24,2.43,.148)
  for(const [y,h] of [[.454,.678],[1.596,1.458]]){
   panel(x+.179,y,z-u,yaw,1.116,h)
  }
  B(quarter,k*1.282,1.238,.247,.155,2.462,.148)
  orb(brass,x+.295,1.13,z+k*.111,.057,.044,.044)
 }
 for(const [y,h,v,m] of [[2.391,.1,.264,honey],[2.482,.108,.248,shadowLine],[2.56,.058,.285,bead]])
  B(m,0,y,v,2.8,h,.148)
 carvedBand(x,z)
 for(const k of [-1,1])B(quarter,k*1.55,.873,.143,.4,1.707,.239)
}
function carvedBand(x,z){
 // Stylised folded leaves in the narrow carved band below the fanlight.
 for(let i=-10;i<=10;i++){
  const u=i*.126
  for(const k of [-1,1]){
   const p=(a,b,d,l)=>[x+d,2.482+b,z-(u+k*a),a,b,l]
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
 obj(highWall,plaster,x,0,z,1,1,1,yaw)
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
 if(j<2)grille(B,x,z,yaw)
 else if(j===2)B(alabaster,0,2.29,.122,3.5,1.42,.226)
 else B(alabaster,0,3.69,.122,3.5,4.22,.226)
 B(shadowLine,0,.833,.14,3.5,1.652,.192)
 for(let i=-1;i<=1;i++){
  B(quarter,1.16*i,.859,.249,1.123,1.41,.03)
  panel(x-.264,.859,z+1.16*i,yaw,1.073,1.327)
 }
 for(const [y,h,m] of [[.108,.163,honey],[1.557,.051,bead],[1.632,.099,honey],[1.715,.057,bead],[1.782,.075,honey]])
  B(m,0,y,.27,3.5,h,.178)
 if(j<3)pairedLights(B,x,z,yaw)
}
function bay(x,z,side,yaw,j){
 // u is parallel to the run; v increases into the well.
 const B=(m,u,y,v,w,h,d,angle=0)=>box(m,x-side*v,y,z+side*u,w,h,d,yaw,0,angle)
 if(side<0)courtScreen(B,x,z,yaw)
 else eastBay(B,x,z,yaw,j)
 obj(cove,plaster,x-side*.22,0,z,1,1,1,yaw)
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
 courtReturn(dir,Z)
 for(const side of [-1,1]){
  // The south screen sits behind the responds, the north against the foyer.
  const x=side<0&&dir>0?36.4:41+side*2.59,yaw=-side*P/2
  const bays=side<0?1:4,length=bays*3.5
  box(alabaster,x+side*.07,2.911,Z(length/2),.135,5.81,length)
  box(marble,41+side*2.35,.002,Z(7),.73,.046,14)
  for(const s of [.05,13.95])box(alabaster,41+side*2.32,2.91,Z(s),.7,5.81,.1)
  for(let j=0;j<bays;j++)bay(x,Z(1.75+3.5*j),side,yaw,j)
  cornice(side,Z,yaw)
 }
}
return {wells,plaster,wash}
}

// Each well has its own flight mesh. Run increases along local +z. Above the
// black margins the darkening tightens against the skirt, not across the walk.
const folketingFlights=stairFlights.slice(1)
const level=n=>.03+stairRise*n
function stoneFlight(mainRuns,folds){
const steps=relief()
function course(s,top,depth,step){
 const h=stairRise
 const profile=step?[
  [0,-h,.34],[.017,-h+.011,.52],[.017,-h+.037,.82],
  [.017,-.071,.77],[.017,-.055,.33],[.003,-.047,.47],
  [.001,-.043,.97],[.001,-.006,.98],[.006,0,1.25],
  [.027,0,1.02],[depth-.075,0,.93],[depth-.016,0,.66],[depth,0,.38]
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
 band([[-2,.11],[-1.69,.13],[-1.57,.21],[-1.47,.24]])
 band([[-1.47,.81],[-1.24,1],[-.494,1],[-.49,.57],[-.486,.98],
  [.486,.98],[.49,.57],[.494,1],[1.24,1],[1.47,.81]])
 band([[1.47,.24],[1.57,.21],[1.69,.13],[2,.11]])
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
function foldedSoffit(folds,halfWidth){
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
   const pt=(a,b,[x,v,l])=>[sign*x*halfWidth/2.017,b+v,a,x,a,l]
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j]
    const quad=[pt(s,y,a),pt(s,y,b),pt(t,h,b),pt(t,h,a)]
    lining.quad(...(sign<0?quad.reverse():quad))
   }
  }
 }
 return lining.finish()
}

// 1926, plate 2: dark flared courses, a separate flat
// under the lamps, then the narrow well. Fill to the flags at each end.
const scroll=new T.TorusGeometry(.053,.009,6,16,1.72*P)
function approach({obj,box,shadow,cyl,orb,face},{brass,glow},{marble},stone,wash,Z){
 const south=Z(0)>Z(-1)
 const {start:toe,going,count}=south?landstingApron:stairFlights[0],deck=level(count)
 const first=toe+.08,last=south?-.32:-.84
 const bronze=0x2c2922
 for(let i=0;i<count;i++){
  const start=toe+i*going,end=i===count-1?0:start+going
  const w=5.44-.14*i,y=level(i+1),depth=end-start
  box(stone,41,(y+.03)/2-.02,Z((start+end)/2),w,y-.07,depth)
  box(0x655f54,41,y-.026,Z((start+end)/2),w+.012,.028,depth)
  box(stone,41,y-.006,Z((start+end)/2-.009),w+.02,.012,depth+.018)
  box(0x857761,41,y-.004,Z(start-.009),w-.22,.011,.024)
 }
 shadow(41,Z(toe),5.9,.61,.035)
 shadow(41,Z(-.03),4.17,.54,deck+.004)
 function grip(x,a,y,b,h){
  const dz=Z(b)-Z(a)
  box(brass,x,(y+h)/2,Z((a+b)/2),.034,.036,Math.hypot(dz,h-y),0,-Math.atan((h-y)/dz))
 }
 for(const side of [-1,1]){
  const x=41+side*2.15
  for(const [s,y] of [[first,level(1)],[last,deck]]){
   cyl(brass,x,y+.416,Z(s),.017,.832)
   cyl(bronze,x,y+.021,Z(s),.057,.042,.032)
  }
  grip(x,first,level(1)+.83,last,deck+.83)
  grip(x,last,deck+.83,-.49,deck+.83)
  box(brass,41+side*1.98,deck+.83,Z(-.49),.37,.036,.034)
  cyl(brass,41+side*1.81,deck+.735,Z(-.49),.019,.19)
  const post=41+side*1.95,z=Z(-.39)
  box(marble,post,deck+.29,z,.47,.58,.45)
  for(const [y,w,h,m] of [[.06,.54,.12,stone],[.56,.53,.075,stone],[.625,.46,.06,bronze]])
   box(m,post,deck+y,z,w,h,w)
  // Narrow brass return dies into the oak cheek at the second step.
  if(!south)grip(41+side*1.81,-.49,deck+.83,.47,level(6)+.88)
  standard(post,z,deck+.65)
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
  face(wash,x,y+2.02,Z(-.68),1.85,1.85,facing)
 }
}

export function buildGrandStair(geometry,timber,rooms){
const {obj,box,paint,shadow}=geometry
const finishes=stairFinishes(paint),{graphite,border,strip,oak}=finishes
const wood=joinery(geometry,finishes),{carving,newel,rail}=wood
const {wells,plaster,wash}=stairWalls(geometry,timber,rooms,finishes,wood)
for(const dir of [-1,1]){
 const Z=s=>-18.5+dir*(8.5+s)
 const mainRuns=dir>0?landstingFlights:folketingFlights
 const folds=mainRuns.flatMap(({start,going,count,base})=>[
  [start,level(base)],[start+going*count,level(base+count)]
 ])
 const flight=stoneFlight(mainRuns,folds),soffit=foldedSoffit(folds,dir>0?2:2.017)
 obj(flight,graphite,41,0,Z(0),1,1,1,dir===1?0:P)
 for(const {start,base,count,going} of mainRuns){
  for(let i=0;i<count;i++){
   const s=start+i*going,top=level(base+i+1)
   box(border,41,top-stairRise/2-.003,Z(s+(going+.018)/2),4,stairRise-.006,going-.018)
   box(strip,41,top-.0025,Z(s+.009),2.94,.008,.017)
  }
 }
 obj(soffit,plaster,41,0,Z(0),1,1,1,dir===1?0:P)
 approach(geometry,timber,rooms,border,wash,Z)

 if(dir>0)stairPassages(geometry,timber,folds)
 else wells(dir,Z)
 guards(Z,dir,mainRuns[0],folds)
}
function flightRail(Z,side,dir,first,folds){
 const foot=dir>0?first.start+1.5*first.going:.53
 const {offset,depth,shade}=dir>0
  ?{offset:1.8,depth:first.going-.024,shade:foot}
  :{offset:1.801,depth:.345,shade:.5}
 const seat=level(first.base+2)
 const posts=[[foot,seat],...folds.slice(1,-1),[13.84,6.03]]
 const x=41+side*offset
 newel(x,seat,Z(foot),.319,depth)
 shadow(41+side*1.72,Z(shade),.55,.32,seat+.003)
 for(let i=1;i<posts.length;i++){
  const [s,y]=posts[i],[u,h]=posts[i-1]
  // The short level sections on the Landsting side are solid panelled
  // cheeks. Each receives both adjoining rakes in one continuous cap.
  if(dir>0&&y===h){
   newel(x,y,Z((u+s)/2),.25,s-u+.2)
   continue
  }
  if(dir<0&&i<posts.length-1)newel(x,y,Z(s))
  rail(x,h,Z(u),x,y,Z(s),i===1)
 }
}
function guards(Z,dir,first,folds){
 const mosaic=0x6a3431
 for(const s of [-.375,14.18])box(mosaic,41,6.034,Z(s),4.58,.005,.14)
 for(const side of [-1,1]){
  const lip=41+side*2.023
  box(mosaic,41+side*2.22,6.034,Z(6.9),.14,.005,14.42)
  flightRail(Z,side,dir,first,folds)
  newel(41+side*1.916,6.03,Z(13.84),.462,.342)
  for(let i=0;i<4;i++){
   const s=3.5*i-.16
   newel(lip,6.03,Z(s),.272)
   rail(lip,6.03,Z(s),lip,6.03,Z(s+3.5))
  }
  rail(41,6.03,Z(-.16),lip,6.03,Z(-.16))
 }
 newel(41,6.03,Z(-.16),.272)
}
obj(carving.finish(),oak,0,0,0,1,1,1)
}
