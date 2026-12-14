import * as T from 'three'
import {redDoorX,redDoorZ,redInnerX} from '../navigation/red-route.js'
import {flights,spineZ,laneWidth} from '../navigation/visitor-stair.js'

const P=Math.PI, origin=2.4
const west=flights.high.start,east=flights.high.end
const south=flights.lower.z+laneWidth/2,north=flights.middle.z-laneWidth/2
const foot=.03,landing=6.03,head=13.13,ceiling=18.8

// The red set supplies the plaster reveal as far as X45.06. The visitor
// set owns the complete sill and the oak casing on the landing side.
function buildRedHallEntrance(box,{cream,oak,walnut,brass,edge},plaque){
 const B=(m,u,y,v,w,h,d)=>box(m,redDoorX+v,head+y,redDoorZ-u,d,h,w)
 for(const s of [-1,1]){
  B(oak,s,1.425,-.069,.04,2.85,.146)
  B(walnut,s*1.08,1.505,.05,.16,3.01,.115)
  B(edge,s*1.036,1.425,.115,.047,2.85,.036)
  B(oak,s*1.134,1.546,.112,.026,2.776,.028)
  B(walnut,s*1.082,.106,.063,.197,.212,.157)
  B(edge,s*1.082,.216,.071,.201,.031,.167)
 }
 B(cream,0,4.26,-.07,2,2.82,.14)
 B(oak,0,2.86,-.069,2,.04,.146)
 B(walnut,0,2.93,.05,2,.16,.115)
 B(oak,0,2.986,.112,2.293,.026,.028)
 B(edge,0,3.04,.071,2.42,.06,.154)
 plaque('DEN RØDE GANG',redDoorX+.024,head+3.35,redDoorZ,2.14,P/2)
 const depth=redDoorX-redInnerX
 B(oak,0,-.019,-depth/2,2,.048,depth)
 for(const v of [-.02,.02-depth])B(brass,0,.008,v,2,.006,.02)
}

function stairFinishes(paint){
 // Quartered grain for the posts and panels, turned along the handrail.
 const grain=paint(192,256,c=>{
  c.fillStyle='#eddac2';c.fillRect(0,0,192,256)
  for(let i=0;i<384;i++){
   c.strokeStyle=i%4?'#753d1424':'#ffffef69'
   c.lineWidth=.35+.7*Math.sin(13*i)**2
   c.beginPath()
   for(let y=0;y<=256;y+=4)
    c.lineTo(i/2+1.6*Math.sin(P*y/128+.093*i)+.35*Math.cos(P*y/32+i),y)
   c.stroke()
  }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
 const longGrain=grain.clone();longGrain.rotation=P/2
 const honey=new T.MeshStandardMaterial({map:grain,color:0xb27946,roughness:.43})
 const cap=new T.MeshStandardMaterial({map:longGrain,color:0xb07a4d,roughness:.32})
 const field=new T.MeshStandardMaterial({map:grain,color:0x89532f,roughness:.54})
 // Contact falloff: the top edge of the plane sits against a projecting lip.
 const falloff=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(4,64,c=>{
  const g=c.createLinearGradient(0,0,0,64)
  g.addColorStop(0,'#2c180e83');g.addColorStop(.32,'#321f141f');g.addColorStop(1,'#36261c00')
  c.fillStyle=g;c.fillRect(0,0,4,64)
 })})
 return {honey,cap,field,falloff}
}

function graniteSteps(paint){
 // The broad Vandrehallen stair informs the stone and joinery, not this route.
 // Cut stone across the run, with fine joints and a worn centre. Bake the
 // contact at the back and the two dark margins into one shared step profile.
 const granite=paint(512,128,c=>{
  const pixels=c.createImageData(512,128)
  let seed=315
  for(let j=0;j<128;j++)for(let i=0;i<512;i++){
   seed=seed*16807%2147483647
   const v=126+Math.floor(25*(seed/2147483647-.5)+3*Math.sin(i*.27+j*.51))
   const k=4*(512*j+i),p=pixels.data
   p[k]=v;p[k+1]=v-2;p[k+2]=v-6;p[k+3]=255
  }
  c.putImageData(pixels,0,0)
  for(const i of [167,344]){
   c.fillStyle='#201e1c68';c.fillRect(i,0,1,128)
   c.fillStyle='#fff9de42';c.fillRect(i+1,0,1,128)
  }
 })
 granite.anisotropy=8
 const tread=new T.MeshStandardMaterial({map:granite,roughness:.48,vertexColors:true})
 const border=new T.MeshStandardMaterial({map:granite,color:0x666569,roughness:.46})
 const line=new T.MeshStandardMaterial({color:0xb59a71,metalness:.34,roughness:.36})
 const step=new T.BoxGeometry(1,1,1,4,3,4)
 const {position,normal,uv}=step.attributes,tones=[]
 for(let i=0;i<position.count;i++){
  const u=position.getZ(i)+.5,top=normal.getY(i)>.5
  const v=top?position.getX(i)+.5:position.getY(i)+.5
  uv.setXY(i,u,v)
  const shade=(top?1-.67*v**7:.65-.42*v**6-.17*(1-v)**6)*(1-.32*(2*u-1)**6)
  tones.push(shade,shade,shade)
 }
 step.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 return {granite,tread,border,line,step}
}

function buildFlights({box,obj,face,paint},{brass,edge},{honey,cap,field,falloff}){
 const {tread,border,line,step}=graniteSteps(paint)
 const lip=0xa46939,deep=0x472714
 // Shared turned oak spindle.
 const spindle=new T.LatheGeometry([
  [.054,0],[.054,.05],[.043,.065],[.043,.10],[.055,.12],[.054,.15],
  [.036,.17],[.026,.22],[.024,.29],[.036,.36],[.059,.44],[.061,.49],
  [.055,.54],[.033,.59],[.032,.62],[.045,.64],[.045,.67],[.025,.69],
  [.022,.76],[.033,.84],[.051,.88],[.051,.91],[.043,.93],[.043,1]
 ].map(([r,h])=>new T.Vector2(r,h)),10)
 function post(x,y,z){
  box(honey,x,y+.47,z,.254,1.14,.254)
  box(deep,x,y+.286,z,.26,.018,.26)
  box(cap,x,y+1.073,z,.278,.026,.278)
  // Rebate between the raised field and the stepped cap of the newel.
  box(field,x,y+.871,z,.268,.044,.268)
  box(cap,x,y+.895,z,.285,.022,.285)
  for(let [h,w,d,m] of [[.06,.30,.24,edge],[.2,.29,.045,lip],[.24,.276,.035,deep],[.918,.28,.044,deep],[.96,.307,.045,edge],[1.01,.332,.063,honey],[1.053,.30,.023,lip]])
   box(m,x,y+h,z,w,d,w)
  for(let a of [-1,1]){
   box(edge,x+a*.129,y+.58,z,.01,.552,.179)
   box(edge,x,y+.58,z+a*.129,.179,.552,.01)
   box(field,x+a*.136,y+.58,z,.01,.49,.136)
   box(field,x,y+.58,z+a*.136,.136,.49,.01)
   box(honey,x+a*.143,y+.58,z,.009,.453,.103)
   box(honey,x,y+.58,z+a*.143,.103,.453,.009)
  }
 }
 function rail(x,y,z,X,Y,Z){
  let run=Math.hypot(X-x,Z-z),len=Math.hypot(run,Y-y)
  let yaw=Math.atan2(z-Z,X-x),pitch=Math.atan2(Y-y,run)
  for(let [h,w,d,m] of [[.024,.158,.205,edge],[.14,.181,.045,honey],[.17,.155,.026,lip],[.896,.119,.047,deep],[.94,.152,.05,edge],[.982,.174,.059,cap],[1.014,.156,.025,cap],[1.03,.113,.013,cap]])
   box(m,(x+X)/2,(y+Y)/2+h,(z+Z)/2,len,d,w,yaw,0,pitch)
  let n=Math.round(run/.215)
  for(let i=1;i<n;i++){
   let t=i/n
   obj(spindle,honey,x+t*(X-x),y+t*(Y-y)+.157,z+t*(Z-z),1,.75,1)
  }
 }

 function flight({start,end,z,base,top,count}){
  const run=Math.abs(end-start),dir=Math.sign(end-start),rise=top-base
  const dx=run/count,dy=rise/count,y0=base-origin
  // Vertical ends butt into the level slabs. The treads overlap the
  // sloped bed but the brass nosings sit above the stone.
  const slab=new T.BoxGeometry(run,.29,laneWidth)
  slab.applyMatrix4(new T.Matrix4().makeShear(dir*rise/run,0,0,0,0,0))
  obj(slab,border,(start+end)/2,y0+rise/2-.145,z,1,1,1)
  for(let i=0;i<count;i++){
   const x=start+dir*(i+.5)*dx,y=y0+(i+1)*dy
   box(border,x,y-(dy+.05)/2,z,dx,dy+.05,laneWidth)
   obj(step,tread,x,y-(dy+.044)/2,z,dx+.002,dy+.05,1.38,dir>0?0:P)
   const front=x-dir*dx/2
   box(border,front,y-.015,z,.031,.034,laneWidth-.01)
   box(line,front-dir*.009,y-.001,z,.021,.009,1.38)
   face(falloff,front-dir*.017,y-.064,z,laneWidth-.02,.075,-dir*P/2)
  }
  for(const s of [-1,1])wallRail(start,z+s*(laneWidth/2-.156),y0,dir,rise,run,s)
 }

 function wallRail(x,z,y,dir,rise,run,s){
  const length=Math.hypot(run,rise),angle=Math.atan(dir*rise/run)
  for(const [h,w,d,m] of [[.915,.061,.092,edge],[.96,.053,.116,cap]])
   box(m,x+dir*run/2,y+rise/2+h,z,length,w,d,0,0,angle)
  for(let i=0;i<=5;i++){
   const end=i===0||i===5
   box(end?cap:brass,x+dir*run*i/5,y+rise*i/5+(end?.935:.885),
    z+s*.076,end?.09:.04,end?.099:.049,.16)
  }
 }
 for(const flightPlan of Object.values(flights))flight(flightPlan)

 // The last run arrives beside the bridge. Guard both its open edge and
 // the drop to the earlier flight on the other side of the central wall.
 for(const x of [west,49.63,52.18])post(x,head,north)
 for(const x of [west,49.63])rail(x,head,north,x+2.55,head,north)
 for(const z of [south-.14,spineZ+.22])post(west,head,z)
 rail(west,head,south-.14,west,head,spineZ+.22)
}

function plasterReveal(){
 // A shaded reveal beneath a projecting plaster archivolt. Scale only
 // the radius; the return to the sash has the same depth in each opening.
 const revealPath=new T.Shape()
 revealPath.absarc(0,0,1.018,0,P,false)
 revealPath.absarc(0,0,.967,P,0,true)
 revealPath.closePath()
 return new T.ExtrudeGeometry(revealPath,{depth:.083,bevelEnabled:false,curveSegments:18})
}

// Keep the low partition and its returns in their original registration.
// They belong to the neighbouring aisle, not to the rotated flights.
function aislePartition(box,cream){
 box(cream,45.01,2.85,-33.5,.12,5.7,15)
 box(cream,44.56,2.85,-41.06,1.02,5.7,.12)
 box(cream,44.11,2.85,-42.285,.12,5.7,2.33)
 box(cream,44.56,5.72,-26.5,1.02,.04,1)
 box(cream,45.01,5.72,-34,.12,.04,14)
}

function enclosure(box,timber,plaque){
 const {cream,oak}=timber
 function wall(a,b,c,d,lo=0,hi=ceiling){
  box(cream,(a+b)/2,(lo+hi)/2,(c+d)/2,b-a,hi-lo,d-c)
 }
 aislePartition(box,cream)
 // South wall, with only the original right-hand vestibule gate cut out.
 wall(45.06,46.65,south,-25.72)
 wall(49.35,54.44,south,-25.72)
 wall(46.65,49.35,south,-25.72,3.6)
 for(const a of [-1,1])box(oak,48+a*1.35,1.77,-25.72,.18,3.54,.46)
 box(oak,48,3.63,-25.72,2.88,.18,.46)
 wall(54.3,54.44,north,south)
 wall(45.07,45.2,north,south,0,head)
 wall(45.06,45.2,-31.64,redDoorZ-1,head)
 wall(45.06,45.2,redDoorZ+1,south,head)
 buildRedHallEntrance(box,timber,plaque)
 // A solid spine below the first west landing; above, both ends are open.
 wall(45.2,west,spineZ-.22,spineZ+.22,0,landing)
 wall(west,east,spineZ-.22,spineZ+.22)
 wall(45.2,54.44,-29.89,north,0,head-.28)
 wall(52.185,54.44,-29.89,north,head-.28)
 wall(45.2,49.815,-31.64,-31.5,head-.28)
 wall(52.185,52.375,-31.5,north,head-.28)
 wall(45.06,54.44,north,south,ceiling,ceiling+.24)
 wall(45.06,52.375,-31.64,north,ceiling,ceiling+.24)
 wall(49.625,52.375,-36.5,-31.64,ceiling,ceiling+.24)
}

function buildStairHall(geometry,timber,rooms,{visitorStone,visitorBay,visitorPaving},visitor,{field,falloff}){
 const {batch,obj,flush,box,orb,face,cyl}=geometry
 const {glow,edge,walnut,cream,white,brass,oak}=timber
 const {marble,blackMarble,plaque,chandelier}=rooms
 enclosure(box,timber,plaque)
 const reveal=plasterReveal()
 function opening(x,y,z,a,r,h,blind=false){
  visitorBay(x,y,z,a,r,h,blind)
  const s=Math.sin(a),c=Math.cos(a)
  const B=(m,u,v,d,w,b,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a)
  obj(reveal,cream,x+.019*s,y+h,z+.019*c,r,r,1,a)
  for(const sign of [-1,1]){
   B(cream,sign*.9925*r,h/2,.061,.051*r,h,.082)
   B(visitorStone,sign*1.065*r,h-.018,.076,.24*r,.132,.107)
   B(white,sign*1.065*r,h+.062,.088,.264*r,.045,.128)
  }
  B(white,0,-.047,.081,2.32*r-.04,.067,.123)
  if(!blind){
   B(visitorStone,0,-.086,.092,2.25*r,.026,.143)
   B(white,0,-.017,.11,2.31*r,.035,.16)
   face(falloff,x+.046*s,y+h-.108,z+.046*c,1.93*r,.146,a)
  }
  face(falloff,x+.008*s,y-.148,z+.008*c,2.31*r,.135,a)
 }
 function dado(x,y,z,a,w){
  const c=Math.cos(a),s=Math.sin(a),n=Math.max(1,Math.round(w/1.04)),l=w/n
  const B=(m,u,v,d,b,h,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,b,h,t,a)
  B(walnut,0,.612,.018,w,1.256,.041)
  for(let i=0;i<n;i++){
   const u=(i+.5)*l-w/2
   B(edge,u,.684,.045,l-.073,.918,.021)
   B(walnut,u,.684,.058,l-.12,.857,.014)
   B(field,u,.684,.07,l-.18,.793,.02)
  }
  for(const [m,v,b,d] of [[walnut,.071,.202,.095],[edge,.182,.035,.109],
    [edge,1.174,.043,.082],[field,1.245,.11,.095],[edge,1.31,.04,.125],
    [visitorStone,1.379,.097,.022],[cream,1.432,.021,.036]])
   B(m,0,v,d/2,w,b,d)
  face(falloff,x+.082*s,y+1.119,z+.082*c,w,.117,a)
  if(batch.scene===visitor)face(falloff,x+.207*s,y+.006,z+.207*c,w,.226,a,-P/2)
 }
 function cornice(x,z,a,w,y){
  const c=Math.cos(a),s=Math.sin(a)
  for(const [v,h,d,m] of [[-.327,.057,.091,visitorStone],[-.26,.084,.122,white],[-.147,.151,.158,cream],[-.05,.1,.215,white]])
   box(m,x+s*d/2,y+v,z+c*d/2,w,h,d,a)
  face(falloff,x+s*.006,y-.465,z+c*.006,w,.22,a)
 }

 function deck(a,b,c,d,y){
  const x=(a+b)/2,z=(c+d)/2
  box(marble,x,y-.14,z,b-a,.28,d-c)
  visitorPaving(x,y,z,b-a,d-c)
 }

 function westLandings(){
  deck(46.65,49.35,south,-25.5,foot)
  deck(45.2,flights.lower.start,spineZ+.22,south,foot)
  deck(45.2,west,north,south,landing)
  deck(45.2,west,north,south,head)
  for(const y of [foot,landing]){
   dado(45.2,y,-26.765,P/2,laneWidth)
   opening(45.2,y+1.79,-26.765,P/2,.61,1.55,true)
  }
  dado(45.2,landing,-28.935,P/2,laneWidth)
  dado(45.2,landing,spineZ,P/2,.44)
  dado(west,landing,spineZ,-P/2,.44)
  dado(west,head,spineZ,-P/2,.44)
  dado(47.29,foot,spineZ+.22,0,4.18)
  dado(45.925,foot,south,P,1.45)
  dado(46.14,landing,south,P,1.88)
  dado(46.14,landing,north,0,1.88)
  dado(46.14,head,south,P,1.88)
  plaque('TILHØRERLOGEN  →',48,2.04,spineZ+.235,1.97)
  plaque('FORHALLEN  →',46.14,landing+2.04,north+.012,1.54)
  plaque('←  TILHØRERLOGEN',46.14,landing+2.04,south-.012,1.54,P)
  plaque('TILHØRERLOGEN  →',46.14,head+2.04,-31.48,1.68)
  chandelier(46.16,spineZ,landing+3.86,head-.28)
  chandelier(46.16,spineZ,head+3.92,ceiling)
 }

 function eastTurns(){
  // Splay the corners into the façade rather than into the clear turn.
  for(const s of [-1,1])
   box(cream,54.24,ceiling/2,spineZ+s*1.89,.38,ceiling,.1,s*P/4)
  for(const y of [flights.lower.top-origin,flights.high.top-origin]){
   deck(east,54.3,north,south,y)
   dado(54.3,y,spineZ,-P/2,3.52)
   dado(53.47,y,south,P,1.28)
   dado(53.47,y,north,0,1.28)
   dado(east,y,spineZ,P/2,.44)
   for(const s of [-1,1])dado(54.205,y,spineZ+s*1.855,-P/2-s*P/4,.27)
   opening(54.3,y+1.6,spineZ,-P/2,1.04,1.93)
  }
 }

 function bridge(){
  deck(45.2,52.185,-31.5,north,head)
  // The guards straddle the slab edges. Return the marble below their
  // outer halves, including the projecting corners of the square feet.
  box(marble,49.63,head-.146,north+.078,5.4,.268,.156)
  box(marble,west+.078,head-.146,(south+spineZ+.22)/2,.156,.268,laneWidth)
  dado(47.5075,head,-31.5,0,4.615)
  dado(45.2,head,-30.25,P/2,2.5)
  dado(52.185,head,-30.65,-P/2,1.7)
  for(const x of [47.85,49.12])opening(x,head+1.65,-31.5,0,.48,1.68,true)
  box(0x743c32,48.69,head+.004,-31.227,6.42,.004,.064)
  box(0x743c32,45.48,head+.004,-30.12,.064,.004,2.28)
  cornice(47.5075,-31.5,0,4.615,ceiling)
  cornice(54.3,spineZ,-P/2,3.9,ceiling)
  cornice(49.75,south,P,9.1,ceiling)
  cornice(45.2,-28.7,P/2,5.6,ceiling)
 }

 function galleryPassage(){
  for(const a of [-1,1]){
   box(cream,51+a*1.28,15.84,-34,.19,5.94,5)
   const x=51+a*1.185,r=-a*P/2
   dado(x,13.81,-35,r,3)
   for(let i=0;i<4;i++)dado(x,13.13+.17*(i+1),-31.75-i*.5,r,.5)
   for(const z of [-32.58,-34.78])opening(x,15.46,z,r,.87,1.64,true)
   box(visitorStone,51+a*1.13,18.452,-34,.13,.125,5)
   box(white,51+a*1.1,18.607,-34,.182,.194,5)
   // Full-depth oak lining overlaps both architraves at the scene boundary.
   box(walnut,51+a*1.136,15.401,-36.498,.194,3.182,.61)
   box(edge,51+a*1.113,15.401,-36.19,.078,3.182,.052)
   box(oak,51+a*1.036,15.401,-36.494,.022,3.182,.484)
  }
  for(let k=0;k<4;k++){
   const y=13.13+.17*(k+1),z=-31.75-k*.5
   box(marble,51,y-.215,z,2.7,.43,.5)
   box(blackMarble,51,y-.023,z+.232,2.38,.05,.058)
   box(brass,51,y-.004,z+.233,1.84,.016,.018)
  }
  box(marble,51,13.68,-35,2.7,.26,3)
  visitorPaving(51,13.81,-35,2.66,3)
  for(const a of [-1,1])for(const [y,z,d] of [[13.134,-30.75,1.5],[13.814,-35,3]])
   box(0x743c32,51+a*.917,y,z,.082,.003,d)
  for(let z of [-30.65,-33,-35]){
   cyl(white,51,18.765,z,.28,.07,.372,24)
   cyl(brass,51,18.4,z,.027,.82)
   cyl(brass,51,18.151,z,.174,.14,.052)
   orb(glow,51,17.9,z,.32,.27,.32)
   cyl(brass,51,17.629,z,.034,.078,.115)
  }
  box(cream,51,17.9,-36.4,2.65,1.8,.18)
  box(oak,51,17.069,-36.505,2.12,.154,.53)
  for(const [y,h,w,m] of [[17.057,.146,2.36,walnut],[17.315,.37,2.35,oak],[17.54,.08,2.44,edge]])
   box(m,51,y,-36.26,w,h,.19)
  plaque('TILHØRERLOGEN',51,17.31,-36.154,2.14)
 }

 function slopingPanels(){
  // Shear the oak courses parallel to each flight, not the level landings.
  for(const {start,end,z,base,top} of Object.values(flights)){
   flush()
   const run=new T.Group()
   run.matrixAutoUpdate=false
   run.matrix.makeShear((top-base)/(end-start),0,0,0,0,0)
    .setPosition((start+end)/2,(base+top)/2-origin,z)
   visitor.add(run);batch.scene=run
   for(const s of [-1,1])dado(0,0,s*laneWidth/2,s>0?P:0,Math.abs(end-start))
  }
  flush()
  batch.scene=visitor
 }

 westLandings()
 eastTurns()
 bridge()
 galleryPassage()
 slopingPanels()
}

export function buildGalleryStair(geometry,timber,rooms,visitorDetails){
 const {batch,paint}=geometry
 const visitor=new T.Scene()
 visitor.position.y=origin
 // Daylight from the east casements; keep the pendant light warm in the shadows.
 visitor.add(new T.HemisphereLight(0xfffaf3,0xe9c9ad,1.56))
 const vlight=new T.DirectionalLight(0xfff8ef,1.91)
 vlight.position.set(9,12,-6);visitor.add(vlight,vlight.target)
 const finishes=stairFinishes(paint)
 batch.scene=visitor
 buildFlights(geometry,timber,finishes)
 buildStairHall(geometry,timber,rooms,visitorDetails,visitor,finishes)
 return visitor
}
