import * as T from 'three'
import {texturedRelief} from '../render/mesh-surface.js'
import {memberChair} from './member-chair.js'

const P=Math.PI

// A mitred bead, its dark quirk and the sloping shoulder of the field.
// Duplicate vertices at the arrises so the centre stays flat under raking
// light. Shared by the curved banks, plain returns and exposed aisle ends.
function deskField(){
 const relief=texturedRelief(1,.96)
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 function rim([inset,depth,light]){
  for(const [u,v] of corners){
   const x=u*(.5-inset),y=v*(.5-inset)
   relief.vertex(x,y,depth,x*.54,y*.32,light)
  }
 }
 const profile=[[0,0,.39],[.018,.011,1.13],[.031,.011,.92],
  [.044,.003,.34],[.083,.015,.87]]
 for(let i=1;i<profile.length;i++){
  const base=relief.count
  rim(profile[i-1])
  rim(profile[i])
  for(let j=0;j<4;j++){
   const a=base+j,b=base+(j+1)%4
   relief.indices.push(a,b,a+4,a+4,b,b+4)
  }
 }
 const n=relief.count
 rim(profile.at(-1))
 relief.indices.push(n,n+1,n+2,n,n+2,n+3)
 const g=relief.finish()
 g.name='Desk field'
 return g
}

export function buildDesks(geometry,timber,{seats,seatProfile,memberScale}){
const {obj,box,face,paint,shadow,iron}=geometry
const {chamberFinish}=timber

// Sweep one continuous section through the desk runs in a single batch.
// Each point gives height, distance towards the member, and stain value.
// Darken the writing surface in the shadow of the rail and terminals.
const deskRun=(()=>{
 const section=[
  [0,-.106,.18],[.074,-.106,.29],[.088,-.122,.41],[.088,-.145,.16],
  [.76,-.145,.12],[.82,-.145,.07],[.82,.272,.24],[.835,.288,.51],
  [.934,.288,.48],[.94,.298,.69],[.955,.298,.49],[.958,.289,.31],
  [.974,.289,.37],[.98,.301,.62],[.992,.305,.78],[1.008,.303,.97],[1.016,.296,1.34],[1.018,.286,1.19],
  [1.018,.21,1.06],[1.018,-.064,.84],[1.018,-.12,.52],[1.018,-.167,.16],
  [1.018,-.268,.08],[1.157,-.268,.29],[1.16,-.26,.66],[1.178,-.26,.7],[1.188,-.269,1.1],
  [1.188,-.297,1.03],[1.18,-.306,.72],[1.16,-.306,.45],[1.155,-.299,.32],
  [.956,-.299,.47],[.95,-.311,.78],[.928,-.311,.58],[.919,-.297,.32],
  [.919,-.225,.21],[.84,-.225,.39],[.818,-.211,.29],[.756,-.211,.49],[.165,-.211,.48],
  [.144,-.231,.72],[.122,-.231,.35],[.116,-.244,.56],[.032,-.244,.28],[0,-.238,.085]
 ]
 const pos=[],uv=[],color=[],index=[]
 function add(at,i,w,slope,left,right){
  const half=w/2
  const shade=.93+.145*Math.sin(i*37.77),offset=i*.311
  let v=offset
  function pair([h,d,value]){
   const u=half+d*slope,b=shade*value
   for(const x of [left?-half:-u,right?half:u]){
    pos.push(...at(x,h,d-.66))
    // Run grain along the board and around the rolled edge.
    uv.push(v,x*.48+offset)
    color.push(b,b*.886,b*.79)
   }
  }
  for(let n=1;n<section.length;n++){
   const [y,z]=section[n-1],[Y,Z]=section[n],a=pos.length/3
   pair(section[n-1])
   v+=Math.hypot(Y-y,Z-z)
   pair(section[n])
   index.push(a,a+1,a+2,a+2,a+1,a+3)
  }
 }
 function submit(){
  const g=new T.BufferGeometry(),m=chamberFinish.top.clone()
  for(const [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index);g.computeVertexNormals()
  pos.length=uv.length=color.length=index.length=0
  m.vertexColors=true
  obj(g,m,0,0,0,1,1,1)
 }
 return {add,submit}
})()

// Generated print and screen faces shared across all stations.
const deskPaper=[false,true].map(notes=>new T.MeshStandardMaterial({roughness:.88,map:paint(256,362,c=>{
 c.fillStyle=notes?'#f6e5db':'#fffefa';c.fillRect(0,0,256,362)
 c.fillStyle='#44454a';c.font='bold 11px Georgia, serif'
 c.fillText(notes?'Notater':'Folketinget',22,28)
 c.fillRect(22,35,212,1)
 if(notes){
  c.fillStyle='#b79894'
  for(let y=56;y<336;y+=17)c.fillRect(22,y,212,2)
  return
 }
 c.font='bold 15px Georgia, serif';c.fillText('Dagsorden',22,63)
 for(let j=0;j<5;j++){
  const y=86+j*47
  c.font='bold 9px Arial';c.fillText((j+1)+'.',22,y)
  c.fillRect(40,y-5,94+j%3*23,4)
  c.fillStyle='#636367'
  for(let n=0;n<3;n++)c.fillRect(40,y+6+n*7,n===2?85+j*16:188-(j*n)%4*5,3)
  c.fillStyle='#44454a'
 }
 c.fillRect(22,332,212,1)
})}))
function dutyPapers(){
 // R-desks1: spread the files either side of the clerk's terminal and
 // side by side at centre. Reuse the members' printed agenda and notes.
 const {white,leather,brass}=chamberFinish
 for(const [x,y,turn] of [[-2.17,1.89,-.075],[.35,2.12,-.04]]){
  const z=-2.22
  box(leather,x,y+.005,z,.265,.01,.351,turn)
  box(white,x,y+.019,z,.228,.018,.315,turn)
  face(deskPaper[1],x,y+.029,z,.219,.306,P+turn,-P/2)
  const u=x+(x<0?-.184:.184)
  box(0x243e61,u,y+.005,z,.01,.01,.144)
  box(brass,u,y+.005,z-.078,.012,.01,.012)
 }
 for(const [x,y] of [[-1.32,1.89],[.04,2.12]])
  face(deskPaper[0],x,y+.019,-2.23,.222,.303,P+.11,-P/2)
}
dutyPapers()
const deskLCD=paint(384,240,c=>{
 const bg=c.createLinearGradient(0,0,240,240)
 bg.addColorStop(0,'#79abc7');bg.addColorStop(1,'#a1d5e4')
 c.fillStyle=bg;c.fillRect(0,0,384,240)
 c.fillStyle='#174866';c.fillRect(0,0,384,40);c.fillRect(0,198,384,42)
 c.fillStyle='#ecfaff';c.font='bold 19px Arial, sans-serif';c.fillText('Folketinget',14,27)
 c.font='bold 17px Arial, sans-serif'
 c.fillText('Dagsorden',16,225);c.fillText('Talerliste',151,225);c.fillText('Ordet',302,225)
 c.fillStyle='#d2f3ff';c.fillRect(0,198,124,3)
 for(let n=0;n<4;n++){
  c.fillRect(18,64+n*35,7,7);c.fillRect(39,64+n*35,220-n*29,5)
  c.fillRect(39,75+n*35,95+n*9,2)
 }
})
// The pale blue LCDs darken towards the sides of each arc. Evaluate
// incidence at the screen centre so the whole panel changes together.
const deskDisplay=[0xffffff,0x536580].map(color=>{
 const m=new T.MeshBasicMaterial({map:deskLCD,color,toneMapped:false})
 m.onBeforeCompile=shader=>{
  const varying='varying float lcdFacing;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   #ifdef USE_INSTANCING
    vec3 lcdNormal=normalize(mat3(modelViewMatrix)*instanceMatrix[2].xyz);
    vec3 lcdEye=normalize(-(modelViewMatrix*instanceMatrix[3]).xyz);
    lcdFacing=smoothstep(.48,.98,dot(lcdNormal,lcdEye));
   #else
    lcdFacing=1.;
   #endif
  `)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   diffuseColor.rgb*=mix(vec3(.045,.065,.14),vec3(1.),lcdFacing*lcdFacing);
  `)
 }
 return m
})
const deskStem=new T.TubeGeometry(new T.CubicBezierCurve3(
 new T.Vector3(),new T.Vector3(0,.195,0),
 new T.Vector3(-.022,.222,.035),new T.Vector3(-.044,.252,.117)),6,.004,4,false)
const deskMic=new T.LatheGeometry([[.004,-.028],[.011,-.014],[.011,.016],[.007,.026],[0,.028]]
 .map(p=>new T.Vector2(...p)),6)
// R-desks1: pale cable loops against the recess between neighbouring LCDs.
const cable=new T.TubeGeometry(new T.CubicBezierCurve3(
 new T.Vector3(),new T.Vector3(-.052,.128,-.036),
 new T.Vector3(-.112,.082,-.081),new T.Vector3(-.112,0,-.045)),7,.0026,4,false)
const crest=seatProfile(new T.Shape()
 .moveTo(-.29,1.116).lineTo(-.29,1.192)
 .bezierCurveTo(-.24,1.154,-.183,1.174,-.11,1.248)
 .quadraticCurveTo(-.055,1.303,0,1.285)
 .quadraticCurveTo(.055,1.303,.11,1.248)
 .bezierCurveTo(.183,1.174,.24,1.154,.29,1.192)
 .lineTo(.29,1.116).quadraticCurveTo(.19,1.106,.084,1.156)
 .quadraticCurveTo(0,1.193,-.084,1.156).quadraticCurveTo(-.19,1.106,-.29,1.116),.078,.008)
const back=seatProfile(new T.Shape()
 .moveTo(-.25,.55).lineTo(-.237,1.125)
 .quadraticCurveTo(0,1.235,.237,1.125).lineTo(.25,.55).closePath(),.064,.018)
// Side profile: the negative end curls down over the front leg.
const arm=seatProfile(new T.Shape()
 .moveTo(-.28,.722).quadraticCurveTo(-.304,.81,-.19,.802)
 .bezierCurveTo(-.06,.79,.105,.777,.24,.848).lineTo(.24,.784)
 .quadraticCurveTo(.08,.727,-.178,.753).quadraticCurveTo(-.22,.75,-.229,.708)
 .closePath(),.047,.009)
// Kongelogen: two ranks of four between the handrails. These face +X,
// independently of the floor stations, occupants and visitor seat controls.
function royalChairs(){
 const {edge,walnut,leather}=chamberFinish
 const royalPad=seatProfile(new T.Shape()
  .moveTo(-.25,-.22).lineTo(.25,-.22).lineTo(.23,.22).lineTo(-.23,.22)
  .closePath(),.085,.025)
 for(let row=0;row<2;row++)for(let i=0;i<4;i++){
  const x=-13.04-row*.91,y=4.36+row*.36,z=3+(i-1.5)*.76
  obj(royalPad,leather,x,y+.51,z,1,1,1,-P/2,-P/2)
  obj(back,leather,x-.235,y,z,1,1,1,-P/2)
  obj(crest,edge,x-.235,y,z,1,1,1,-P/2)
  // Recess the seat rail 5 mm behind each rear upright.
  box(walnut,x,y+.419,z,.502,.051,.584)
  box(edge,x-.244,y+.561,z,.078,.063,.572)
  for(const s of [-1,1]){
   box(edge,x-.237,y+.588,z+s*.274,.062,1.176,.046)
   box(edge,x+.212,y+.378,z+s*.277,.051,.756,.047)
   obj(arm,edge,x,y,z+s*.277,1,1,1,-P)
  }
  shadow(x,z,.80,.76,y+.003)
 }
}
royalChairs()

const chair=memberChair(chamberFinish,paint),panel=deskField()
const {cushion}=chair

function memberDesk(i,[x,z,t,occupied,w,pitch,j,n]){
 const sin=Math.sin(t),cos=Math.cos(t),k=memberScale
 const at=(u,y,v)=>[x+k*(u*cos+v*sin),k*y,z+k*(v*cos-u*sin)]
 const part=(m,u,y,v,w,h,d,rx=0)=>box(m,...at(u,y,v),k*w,k*h,k*d,t,rx)
 obj(cushion,chair.hide,...at(0,.51,0),k,k,k,t,-P/2)
 obj(chair.back,chair.hide,...at(0,0,.235),k,k,k,t)
 obj(chair.frame,chair.wood,...at(0,0,0),k,k,k,t)
 part(chamberFinish.walnut,0,.419,0,.594,.051,.502)

 // Contact belongs on the carpet beneath each kicked foot and plinth.
 shadow(x,z,1.6*k,1.45*k,.003)
 for(const u of [-.274,.274])for(const v of [-.224,.248]){
  const [a,,b]=at(u,0,v)
  shadow(a,b,.148*k,.148*k,.002)
 }
 face(geometry.shade,...at(0,.003,-.853),1.48*w*k,.33*k,t,-P/2)
 const slope=Math.tan(pitch/2)
 const end=s=>j+s<0||j+s>=n
 deskRun.add(at,i,w,slope,end(-1),end(1))
 const {oak,edge,walnut,brass}=chamberFinish
 // Leave a few places ready beside each group, never across an aisle.
 const beside=step=>!end(step)&&seats[i+step][3]
 const ready=occupied||beside(-1)||beside(1)
 joinery()
 terminal()
 stationery(i,t,at,part,occupied,ready)

 function joinery(){
  // Raised fields below the front rail; the moulded returns close the sweep
  // at each aisle, including the shortened last row.
  const field=w-.44*slope-.093
  obj(panel,chair.wood,...at(0,.49,-.870),k*field,k*.60,k,t+P)
  // Shallow drawer beneath the rolled edge, with a bright centre pull.
  obj(panel,chair.wood,...at(0,.886,-.373),k*(w-.065),k*.088,k*.42,t)
  part(walnut,0,.886,-.365,.086,.057,.006)
  part(brass,0,.871,-.362,.071,.011,.016)
  for(const s of [-1,1])if(end(s)){
   const u=s*w/2
   part(oak,u,.544,-.66,.044,.98,.628)
   part(walnut,u,.052,-.66,.066,.104,.649)
   for(const v of [-.815,-.505])face(geometry.shade,...at(u,.003,v),.157*k,.542*k,t,-P/2)
   part(edge,u,.116,-.66,.059,.024,.641)
   obj(panel,chair.wood,...at(u+s*.021,.551,-.66),k*.534,k*.732,k*.8,t+s*P/2)
   part(walnut,u,.975,-.66,.058,.032,.64)
   part(edge,u,1.035,-.66,.068,.04,.649)
   part(oak,u,1.115,-.943,.043,.144,.048)
  }
  // Align the seam and the brass fitting with the ray between stations.
  if(!end(1)){
   const joint=(v,y,m,b,h,d)=>box(m,...at(w/2+v*slope,y,v-.66),k*b,k*h,k*d,t+pitch/2)
   joint(.086,1.024,walnut,.024,.014,.409)
   joint(.093,1.032,edge,.013,.005,.376)
   joint(-.085,1.034,brass,.047,.012,.082)
   joint(-.085,1.041,walnut,.026,.004,.046)
   joint(-.085,1.045,brass,.052,.009,.013)
  }
 }

 function terminal(){
  // Recessed monitor, heel and socket. Slightly vary the bend of the neck.
  const tilt=.60,u=w*.35,bend=.76+.24*Math.cos(i*13.9)
  part(walnut,0,1.081,-.867,.292,.184,.042,-tilt)
  part(iron,0,1.101,-.837,.269,.18,.032,-tilt)
  const lcd=deskDisplay[occupied||(ready&&Math.sin(i*4.9)>.36)?0:1]
  face(lcd,...at(0,1.101+.017*Math.sin(tilt),-.837+.017*Math.cos(tilt)),.225*k,.141*k,t,-tilt)
  face(geometry.shade,...at(0,1.019,-.785),.46*k,.227*k,t,-P/2)
  part(iron,0,1.026,-.781,.249,.016,.047)
  if(i%4!==1)obj(cable,chamberFinish.cream,...at(-.144,1.017,-.805),k,k*bend,k,t)
  // Low, bright voting lamp in its brass bezel below the LCD.
  part(brass,0,1.022,-.738,.046,.008,.031)
  part(iron,0,1.027,-.738,.041,.004,.025)
  part(chamberFinish.white,0,1.03,-.738,.023,.004,.012)
  part(iron,u,1.028,-.858,.056,.02,.061)
  part(brass,u,1.042,-.858,.031,.009,.032)
  obj(deskStem,iron,...at(u,1.045,-.858),k,k*bend,k,t)
  obj(deskMic,iron,...at(u-.044,1.045+.252*bend,-.741),k,k,k,t-.23,P/2-.35*bend)
 }
}

function stationery(i,t,at,part,occupied,ready){
 const k=memberScale,{brass}=chamberFinish
 // R-desks1 (Dec 2025): prepared agendas in runs, bare oak between groups.
 // Key the layout to the place alone, independent of the building RNG.
 const layout=(Math.imul((i+1)*(i+17),0x9e3779b1)>>>0)/4294967296
 const shift=Math.sin(i*2.7),turn=.15*Math.sin(i*3.7)
 const side=shift<0?-1:1
 function sheet(print,x,y,z,width,angle){
  face(deskPaper[print],...at(x,y,z),width*k,width*1.414*k,t+angle,-P/2)
 }
 if(!occupied)return preparedPapers()
 if(layout<.08)return
 const depth=-.556+.014*Math.sin(i*1.63)
 workingPapers()
 if(layout<.24||Math.cos(i*8.15)>.47)pen()

 function workingPapers(){
  if(layout<.24){
   part(chamberFinish.leather,side*.195,1.024,-.583,.116,.012,.185)
   sheet(1,side*.195,1.031,-.583,.107,0)
   sheet(0,-side*.042,1.02,depth,.203,turn)
  }else if(layout<.49){
   sheet(0,.075*shift,1.02,depth,.211+.014*Math.cos(i),turn)
  }else if(layout<.72){
   sheet(1,side*.117,1.02,-.574,.178,-turn)
   sheet(0,-side*.087,1.022,depth,.216,turn)
  }else{
   // October 2025: fan a thin working stack out of a coloured folder.
   const cover=Math.cos(i)>.35?0x243e61:chamberFinish.leather
   box(cover,...at(side*.105,1.019,-.558),.247*k,.002*k,.319*k,t-turn*.5)
   sheet(1,side*.047,1.021,-.56,.208,-turn)
   sheet(0,-side*.033,1.022,depth,.212,turn)
  }
 }

 function preparedPapers(){
  // R-desks1: the session papers extend into some empty places.
  if(layout<(ready?.16:.6))return
  if(ready&&layout>.82){
   part(chamberFinish.white,.075*shift,1.024,-.56,.212,.012,.3)
   sheet(0,.086*shift,1.031,-.557,.207,turn*.65)
  }else{
   sheet(0,.085*shift,1.02,-.555+.029*Math.cos(i),.179+.034*layout,turn*.56)
  }
 }

 function pen(){
  const a=-side*.237,angle=.17*Math.sin(i*4.67)
  box(0x243e61,...at(a,1.023,-.566),.009*k,.009*k,.148*k,t+angle)
  box(brass,...at(a-.071*Math.sin(angle),1.023,-.566-.071*Math.cos(angle)),.01*k,.01*k,.014*k,t+angle)
 }
}

for(const [i,seat] of seats.entries())memberDesk(i,seat)
deskRun.submit()
}
