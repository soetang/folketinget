import * as T from 'three'
import {redX,redDoorZ} from '../navigation/red-route.js'

const P=Math.PI

function buildRedHallEntrance(box,{cream,oak,walnut,brass,edge},plaque){
 // Keep the full wall behind the lower flight. Above the landing, turn
 // the plaster into a 2 m opening with oak returns and a moulded header.
 box(cream,45.4,6.565,redDoorZ,2.5,13.13,.28)
 box(cream,44.3,15.965,redDoorZ,.3,5.67,.28)
 box(cream,46.55,15.965,redDoorZ,.2,5.67,.28)
 box(cream,redX,17.39,redDoorZ,2,2.82,.28)
 for(const s of [-1,1]){
  box(oak,redX+s,14.555,redDoorZ,.04,2.85,.29)
  box(walnut,redX+s*1.08,14.635,-26.18,.16,3.01,.115)
  box(edge,redX+s*1.036,14.555,-26.245,.047,2.85,.036)
  box(oak,redX+s*1.134,14.676,-26.242,.026,2.776,.028)
  box(walnut,redX+s*1.082,13.236,-26.193,.197,.212,.157)
  box(edge,redX+s*1.082,13.346,-26.201,.201,.031,.167)
 }
 box(oak,redX,15.99,redDoorZ,2,.04,.29)
 box(walnut,redX,16.06,-26.18,2,.16,.115)
 box(oak,redX,16.116,-26.242,2.293,.026,.028)
 box(edge,redX,16.17,-26.201,2.42,.06,.154)
 plaque('DEN RØDE GANG',redX,16.48,-26.154,2.14,P)
 box(oak,redX,13.111,-25.69,2,.048,.62)
 for(const z of [-25.98,-25.4])box(brass,redX,13.138,z,2,.006,.02)
 // Turn the landing dado into the west casing. Without the return, a
 // sliver of pale plaster shows between them on the way out of the hall.
 box(walnut,44.24,13.791,-26.173,.13,1.326,.078)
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

function buildFlights({box,obj,face,paint,shadow},{brass,edge},marble,{honey,cap,field,falloff}){
 const {granite,tread,border,line,step}=graniteSteps(paint)
 const lip=0xa46939,deep=0x472714
 function deck(x0,x1,z0,z1,y,m){
  box(m,(x0+x1)/2,y-.14,(z0+z1)/2,x1-x0,.28,z1-z0)
 }
 function stoneLandings(){
  // Continuous stone under the well; the two upper landings span both lanes.
  deck(25.5,26,46.65,49.35,.03,marble)
  deck(26,30,44.15,52.35,.03,marble)
  deck(30,43.45,44.15,49.55,.03,marble)
  for(let a of [-1,1]){
   box(0x875142,27.75,.033,48+a*1.07,4.5,.003,.106)
   box(brass,27.75,.033,48+a*.99,4.5,.003,.014)
  }
  deck(41,43.45,44.15,49.55,6.03,border)
  const landing=new T.MeshStandardMaterial({map:granite,roughness:.5})
  for(let z of [45.45,48])deck(41,43.02,z-.92,z+.92,6.033,landing)
  deck(41.55,43.02,46.37,47.08,6.033,landing)
  deck(26,30,44.15,52.35,13.13,marble)
 }

 stoneLandings()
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
 function balustrade(x0,v,base,dir,rise,run,toe){
  for(let i=0;i<=3;i++){
   const t=i?run*i/3:toe,prev=i===1?toe:run*(i-1)/3
   const x=x0+dir*t,y=base+rise*t/run
   post(x,y,v)
   if(i===3||(!i&&base>1))shadow(x,v,.66,.59,y+.008)
   if(i)rail(x0+dir*prev,base+rise*prev/run,v,x,y,v)
  }
 }
 function flight(x0,z,base,dir,rise,n){
  const run=11,dx=run/n,dy=rise/n
  // Shear the soffit to keep its ends vertical at the landings.
  const slab=new T.BoxGeometry(run,.29,2.55)
  slab.applyMatrix4(new T.Matrix4().makeShear(dir*rise/run,0,0,0,0,0))
  obj(slab,border,x0+dir*run/2,base+rise/2-.145,z,1,1,1)
  for(let i=0;i<n;i++){
   const x=x0+dir*(i+.5)*dx,y=base+(i+1)*dy
   box(border,x,y-(dy+.05)/2,z,dx,dy+.05,2.55)
   obj(step,tread,x,y-(dy+.044)/2,z,dx+.002,dy+.05,1.84,dir>0?0:P)
   const front=x-dir*dx/2
   box(border,front,y-.015,z,.031,.034,2.54)
   box(line,front-dir*.009,y-.001,z,.021,.009,1.84)
   face(falloff,front-dir*.002,y-.064,z,2.54,.075,-dir*P/2)
  }
  balustrade(x0,z+dir*1.03,base,dir,rise,run,base<1?dx:0)
  wallRail(x0,z,base,dir,rise,run)
 }
 // Return both ends of the handrail to the solid spine.
 function wallRail(x0,z,base,dir,rise,run){
  const length=Math.hypot(run,rise),angle=Math.atan(dir*rise/run)
  const hand=z-dir*.93
  for(const [h,w,d,m] of [[.915,.061,.092,edge],[.96,.053,.116,cap]])
   box(m,x0+dir*run/2,base+rise/2+h,hand,length,w,d,0,0,angle)
  for(let i=0;i<=6;i++){
   const end=i===0||i===6
   box(end?cap:brass,x0+dir*run*i/6,base+rise*i/6+(end?.935:.885),
    hand-dir*.068,end?.09:.04,end?.099:.049,.14)
  }
 }
 flight(30,48,.03,1,6,36)
 flight(41,45.45,6.03,-1,7.1,42)
 for(let z of [44.42,49.03]){
  rail(41,6.03,z,43.12,6.03,z)
  post(43.12,6.03,z)
  rail(43.12,6.03,z,43.12,6.03,46.725)
 }
 post(43.12,6.03,46.725)
 for(const v of [44.42,46.725,49.03])shadow(43.12,v,.68,.68,6.038)

 // Guard the open edge over the lower flight, leaving the upper passage clear.
 rail(30,13.13,46.725,30,13.13,49.55)
 post(30,13.13,49.55)
 // Bed the level guards in the stone, returning the shadow along the
 // landing side only. Local +X is towards the well at the top.
 for(const [x,y,z,w] of [[30,13.13,48.1375,2.825],[43.12,6.03,46.725,4.61]]){
  box(field,x,y+.032,z,.186,.061,w)
  face(falloff,x-.185,y+.007,z,w,.21,-P/2,-P/2)
  face(falloff,x-.092,y+.1,z,w,.115,-P/2)
 }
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

function buildStairHall(geometry,timber,rooms,{glass,visitorStone,visitorBay,visitorPaving},visitor,{field,falloff}){
 const {batch,obj,flush,box,orb,face,cyl,paint,tintedVaultGeometry}=geometry
 const {glow,edge,walnut,cream,white,brass,oak}=timber
 const {marble,blackMarble,plaque,chandelier}=rooms

 // The ground and intermediate plans (Rigsdagen, 1926, p39) show
 // a heavy central wall ending short of the turn. Keep the existing
 // longitudinal route; the transverse footprint is not reproduced.
 const spine=46.725,half=.22
 function division(){
  box(cream,spine,6.25,-35.5,2*half,12.5,11)
  box(cream,spine,15.65,-33.18,2*half,6.3,6.36)
  // The visible ends meet three different floors.
  dado(spine,.03,-30,0,2*half)
  dado(spine,13.13,-30,0,2*half)
  dado(spine,6.03,-41,P,2*half)
  for(const side of [-1,1]){
   const x=spine+side*half,a=side*P/2
   cornice(x,-33.11,a,6.22,18.8)
   cornice(x,-38.75,a,4.5,12.5)
  }
 }

 function stairEnclosure(){
  // Match the generic wall's plaster envelope exactly. Carry the low
  // wainscot through the corners instead of burying it in taller stock trim.
  function shell(x,z,w,h,side=false){
   box(cream,x,h/2,z,w,h,.28,side?P/2:0)
  }
  // Offset only the low wall below the returning visitor flight.
  // Stop short of the turn at -41, where the full landing is needed.
  box(cream,45.01,2.85,-33.5,.12,5.7,15)
  box(cream,44.11,12.25,-31.25,.12,13.1,10.5)
  box(cream,44.56,2.85,-41.06,1.02,5.7,.12)
  box(cream,44.11,2.85,-42.285,.12,5.7,2.33)
  box(cream,44.56,5.72,-26.5,1.02,.04,1)
  box(cream,45.01,5.72,-34,.12,.04,14)
  shell(49.55,-36.725,13.45,12.5,true)
  shell(46.85,-43.45,5.4,12.5)
  shell(52.35,-28,4,18.8,true)
  shell(51,-30,2.9,12.87)
  buildRedHallEntrance(box,timber,plaque)
  shell(50.85,-26,3,18.8)
  box(cream,48,11.2,-26,2.7,15.2,.28)
  // Line the return from the vestibule gate to the stair-side architrave.
  for(let a of [-1,1])box(oak,48+a*1.35,1.77,-25.78,.18,3.54,.56)
  box(oak,48,3.63,-25.78,2.88,.18,.56)
  box(cream,46.85,12.62,-39.975,5.4,.24,6.95)
  box(cream,44.11,9.1,-39.975,.12,6.8,6.95)
  box(cream,49.55,15.65,-33.25,.28,6.3,6.5)
  box(cream,46.85,15.65,-36.36,5.4,6.3,.28)
  box(cream,48.25,18.92,-31.25,8.2,.24,10.5)
 }

 stairEnclosure()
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
 function stairWindows(){
  // Recessed west casements stop below the change in soffit height.
  // A high central fanlight terminates the view up the first flight.
  for(const z of [-28.06,-31.86,-35.66,-39.46])
   opening(45.07,1.56,z,P/2,1.23,1.94)
  for(const [z,y,r,h] of [[-28.06,7.1,1.25,2.15],[-32.32,6.72,1.18,1.96],
   [-40.16,8.92,1.03,1.94],[-28.06,14.58,1.3,1.98],[-33.27,13.76,1.54,2.24]])
   opening(44.17,y,z,P/2,r,h)
  opening(46.85,7.56,-43.31,0,1.93,2.18)
  // End return and taller wall over the entrance. Set the trim clear of
  // the two flights and the right-hand door to the gallery passage.
  for(const x of [48.25,50.96])
   opening(x,14.65,-26.14,P,1.03,1.94)
  opening(52.21,14.63,-28.02,-P/2,1.18,1.94)
 }

 // Oak fields, a low projecting plinth and the pale frieze below the
 // windows. Use the same section at the landings and on both grades.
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
 function landingPanels(){
  dado(49.415,13.13,-26.14,P,5.61)
  dado(52.21,13.13,-28.07,-P/2,3.86)
  dado(44.17,13.13,-28.02,P/2,3.74)
  dado(45.07,.03,-33.565,P/2,14.87)
  dado(44.62,.03,-41.12,P,.9)
  dado(44.17,.03,-42.175,P/2,2.11)
  // Stop both panels at the outside edge of the walnut architrave.
  dado(45.8125,.03,-26.14,P,1.485)
  dado(50.865,.03,-26.14,P,2.84)
  dado(52.21,.03,-28,-P/2,3.72)
  dado(50.92,.03,-29.86,0,2.81)
  dado(46.85,.03,-43.31,0,5.32)
  dado(46.85,6.03,-43.31,0,5.32)
  dado(44.17,6.03,-42.155,P/2,2.31)
 }

 // Continuous bedding and shadow under the ceiling steps. Short returns
 // meet the beam across the throat of the gallery link.
 function cornice(x,z,a,w,y){
  const c=Math.cos(a),s=Math.sin(a)
  for(const [v,h,d,m] of [[-.327,.057,.091,visitorStone],[-.26,.084,.122,white],[-.147,.151,.158,cream],[-.05,.1,.215,white]])
   box(m,x+s*d/2,y+v,z+c*d/2,w,h,d,a)
  face(falloff,x+s*.006,y-.465,z+c*.006,w,.22,a)
 }
 // The outer vestibule and the little lobby (Rigsdagen paa Christiansborg,
 // 1926, plates 1–3) inform the returns and stepped bedding. The visitor
 // stair itself is inferred. Keep the tall face plain between real breaks.
 function landingPlaster(){
  const positions=[],normals=[],colors=[],indices=[],uv=[]
  // One continuous skim across the three backing walls. Grade the light
  // from the west casement into the corners and below the projecting beds.
  function skim(cols,rows,point,normal){
   for(const [j,[v,b]] of rows.entries())for(const [i,[u,a]] of cols.entries()){
    const k=positions.length/3,light=a*b
    positions.push(...point(u,v))
    normals.push(...normal)
    colors.push(light,light,light)
    uv.push(u/2,v/2)
    if(i&&j)indices.push(k-cols.length-1,k-cols.length,k-1,k-1,k-cols.length,k)
   }
  }
  const wall=[[1.43,.57],[1.61,.91],[3.82,1],[5,1],[7.5,.94],
   [8.98,.84],[9.18,.52],[9.31,.84],[10.4,.84],[11.68,.7],[12.47,.42],[12.83,.38]]
  const west=[[44.17,.54],[44.36,.86],[45,1.08],[46.65,1]]
  const east=[[49.35,.86],[51,.77],[52,.61],[52.21,.38]]
  const gate=(x,y)=>[x,y,-26.155]
  for(const cheek of [west,east])skim([...cheek].reverse(),wall.slice(0,3),gate,[0,0,-1])
  skim([...west,[48,.94],...east].reverse(),wall.slice(2),gate,[0,0,-1])
  const depth=[[-29.86,.42],[-29.55,.65],[-28,.81],[-26.52,.62],[-26.14,.43]]
  skim(depth,wall,(z,y)=>[52.195,y,z],[-1,0,0])
  skim([[49.41,.84],[50.2,.8],[51.8,.66],[52.21,.4]],wall,(x,y)=>[x,y,-29.845],[0,0,1])
  skim([[44.17,.53],[45,1],[46.8,.86],[49,.73],[51.6,.57],[52.21,.32]],
   [[-30,.58],[-29.78,.95],[-28.82,1],[-27,.83],[-26.14,.41]],
   (x,z)=>[x,12.81,z],[0,-1,0])
  // Across the well opposite the west lights. Stop inside the cornice
  // and keep the glass, stone sills and their contact shadows in front.
  const side=(z,y)=>[49.396,y,z]
  const run=[[-36.5,.95],[-32,.97],[-30.52,.83],[-30.29,.49],[-30,.45]]
  skim([[-43.31,.55],[-42.8,.79],[-41.25,.84],[-40.8,.77],[-40,1.05],...run],
   [[1.4,.8],[4,.98],[8,1],[9,.94],[9.18,.56],[9.32,.95],[10.23,.91],[11.55,.76],[12.13,.53],[12.5,.38]],side,[-1,0,0])
  skim(run,[[12.5,.38],[14,.96],[17.71,.89],[18.8,.42]],side,[-1,0,0])
  // Light from the divided sash falls away into the corners of the
  // half-landing. Keep the skim behind the glass and clear of the dado.
  skim([[44.17,.48],[44.52,.83],[45.4,1],[48.3,1],[49.1,.77],[49.41,.46]],
   [[7.46,.63],[7.68,.94],[10.8,1],[12.14,.63],[12.5,.36]],
   (x,y)=>[x,y,-43.307],[0,0,1])
  // Return the same lining down the rake, tight against the oak string.
  const rake=[[-41,.63],[-40.55,.94],[-33,1],[-30,.68]]
  const underside=z=>5.66+(z+41)*7.1/11
  skim([[44.17,.51],[44.48,.93],[45.55,1],[46.49,.89],[46.725,.46]],
   rake,(x,z)=>[x,underside(z),z],[0,-1,7.1/11])
  skim([[44.17,.5],[46.725,.5]],[[12.76,.7],[12.85,1]],(x,y)=>[x,y,-30],[0,0,1])
  const lime=paint(128,128,c=>{
   const image=c.createImageData(128,128),data=image.data
   let seed=97
   for(let i=0;i<data.length;i+=4){
    seed=seed*16807%2147483647
    data[i]=data[i+1]=data[i+2]=248+seed/2147483647*7
    data[i+3]=255
   }
   c.putImageData(image,0,0)
  })
  lime.wrapS=lime.wrapT=T.RepeatWrapping
  const plaster=new T.MeshStandardMaterial({map:lime,color:0xe9e5e0,vertexColors:true,roughness:.96})
  const lining=tintedVaultGeometry(positions,normals,colors,indices)
  lining.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  obj(lining,plaster,0,0,0,1,1,1)
 }
 function landingTrim(){
  // Carry the west fanlight's spring round to the exposed end of the
  // partition. Return its narrow stone lip across the plaster arris.
  box(cream,49.51,7.11,-30.04,.4,11.42,.51)
  box(cream,49.41,9.78,-41.03,.22,4.78,.35)
  for(const [y,h,d,m] of [[9.199,.045,.072,visitorStone],[9.254,.065,.09,visitorStone],[9.303,.035,.126,white]]){
   box(m,44.17+d/2,y,-26.39,d,h,.5)
   box(m,48.19,y,-26.14-d/2,8.04,h,d)
   box(m,52.21-d/2,y,-28,d,h,3.72)
   box(m,50.96,y,-29.86+d/2,2.5,h,d)
   box(m,49.51,y,-30.04,.4+2*d,h,.51+2*d)
   box(m,49.41-d/2,y,-35.5,d,h,11)
   box(m,49.41,y,-41.03,.22+2*d,h,.35+2*d)
  }
  cornice(44.17,-28.06,P/2,3.84,12.81)
  cornice(48.19,-26.155,P,8.04,12.81)
  cornice(52.195,-28,-P/2,3.72,12.81)
  cornice(50.96,-29.845,0,2.5,12.81)
 }
 function ceilingAndSoffits(){
  cornice(44.17,-31.25,P/2,10.28,18.8)
  cornice(48.21,-26.14,P,8.01,18.8)
  cornice(52.21,-28.07,-P/2,3.86,18.8)
  cornice(49.396,-33.11,-P/2,6.22,18.8)
  cornice(46.8,-36.22,0,5.27,18.8)
  cornice(44.17,-39.91,P/2,6.8,12.5)
  cornice(49.396,-39.91,-P/2,6.8,12.5)
  cornice(46.8,-43.31,0,5.27,12.5)
  for(const [z,w,top] of [[-30.04,8.2,18.8],[-36.48,5.39,12.5],[-40.27,5.39,12.5]]){
   const x=w>6?48.25:46.85
   box(cream,x,top-.119,z,w,.24,.355)
   box(white,x,top-.253,z,w,.057,.408)
  }
  for(const [y,h,d,m] of [[12.67,.27,.12,cream],[12.88,.14,.21,visitorStone],[13,.08,.28,white]])
   box(m,46.86,y,-36.22,5.35,h,d)
  // Plate and stepped plaster bed where the long drop meets the deck.
  cyl(cream,48,12.784,-27.92,.309,.06,.381,32)
  cyl(visitorStone,48,12.743,-27.92,.235,.029,.297,32)
  cyl(brass,48,12.701,-27.92,.056,.06,.135,24)
  box(cream,48.03,12.732,-29.925,2.66,.163,.214)
  box(white,48.03,12.647,-29.917,2.66,.043,.262)
  face(falloff,48.03,12.805,-29.656,2.66,.276,P,P/2)
  // The half landing meets the foot of the raking soffit.
  box(cream,46.85,5.697,-42.225,5.4,.11,2.45)
  box(white,48.08,5.736,-41,2.72,.133,.16)
  // Return the string courses around the landing edges.
  for(const [x,y,z,w] of [[46.82,5.75,-41,5.28],[48.27,12.85,-30,8.12]]){
   box(field,x,y+.134,z,w,.263,.052)
   box(walnut,x,y+.043,z,w,.055,.092)
   box(edge,x,y+.239,z,w,.041,.087)
   box(white,x,y-.016,z,w,.068,.142)
  }
 }

 function flightWindows(){
  // Seat the paired lights behind the stone head and full-depth jambs.
  for(let i=0;i<3;i++){
   const z=-30-(i+.5)*11/3,y=.03+(i+.5)*2
   for(const s of [-1,1]){
    box(white,49.395,y+3.46,z+s*.59,.036,1.18,1.17)
    face(glass,49.37,y+3.46,z+s*.59,1.04,1.06,-P/2)
    face(falloff,49.364,y+3.885,z+s*.59,1.04,.21,-P/2)
    box(cream,49.309,y+3.46,z+s*1.156,.188,1.11,.092)
    box(visitorStone,49.305,y+3.46+s*.595,z,.2,.097,2.65)
   }
   // Little paired lights like those beside the main flight: a narrow
   // central support with a projecting foot and bed under the stone head.
   box(visitorStone,49.303,y+3.46,z,.2,1.11,.132)
   box(cream,49.199,y+3.46,z,.036,.89,.091)
   box(white,49.271,y+4.152,z,.261,.033,2.77)
   box(visitorStone,49.277,y+4.018,z,.247,.043,2.687)
   box(visitorStone,49.268,y+2.831,z,.274,.043,2.712)
   face(falloff,49.201,y+4.061,z,2.645,.061,-P/2)
   box(white,49.286,y+2.787,z,.226,.061,2.74)
   box(cream,49.293,y+4.124,z,.215,.052,2.7)
   face(falloff,49.391,y+2.618,z,2.74,.28,-P/2)
   for(const s of [-1,1]){
    box(white,49.279,y+3.46+s*.467,z,.242,.097,.238)
    box(visitorStone,49.284,y+3.46+s*.398,z,.217,.048,.178)
   }
  }
 }

 function landingReturns(){
  // Level returns at the half landing, capped to meet the sloping dado.
  dado(49.41,6.03,-42.155,-P/2,2.31)
  for(const z of [-30.07,-41.03]){
   const y=z< -40?6.03:.03
   box(walnut,49.34,y+.667,z,.144,1.34,.174)
   box(edge,49.335,y+1.34,z,.176,.09,.221)
  }
  // Trim the inside jambs of the entrance; close the exposed panel corner.
  box(walnut,49.51,.7,-30.04,.428,1.4,.535)
  box(edge,49.51,1.398,-30.04,.45,.104,.55)
  for(const sign of [-1,1]){
   box(walnut,48+sign*1.335,1.79,-26.143,.22,3.58,.184)
   box(edge,48+sign*1.336,1.79,-26.24,.146,3.58,.043)
  }
  box(walnut,48,3.69,-26.16,3.01,.26,.236)
  box(field,48,3.68,-26.284,2.98,.16,.037)
  box(walnut,48,3.801,-26.18,3.104,.036,.311)
  box(field,48,3.86,-26.18,3.2,.084,.38)
 }

 function landingPavingAndLights(){
  // Ground the foot in the same fine mosaic as the upper return.
  visitorPaving(48.25,.03,-28.002,8.2,3.996)
  chandelier(48,-27.92,4.36,12.85)
  chandelier(45.34,-33,16.78,18.8)
  chandelier(46.84,-42.14,10.67,12.5)
  // The mosaic turns the corner, then resumes above the four marble risers.
  visitorPaving(48.25,13.13,-28,8.2,4)
  box(0x743c32,48.25,13.134,-26.57,7.416,.003,.085)
  for(const x of [44.584,51.916])
   box(0x743c32,x,13.134,-28.306,.085,.003,3.388)
  box(0x743c32,48.233,13.134,-29.485,3.78,.003,.085)
  box(0x743c32,46.385,13.134,-29.764,.085,.003,.472)
  box(0x743c32,50.081,13.134,-29.764,.085,.003,.472)
 }

 function galleryPassage(){
  for(const a of [-1,1]){
   box(cream,51+a*1.28,15.84,-33.25,.19,5.94,6.5)
   const x=51+a*1.185,r=-a*P/2
   dado(x,13.13,-30.75,r,1.5)
   dado(x,13.81,-35,r,3)
   for(let i=0;i<4;i++)dado(x,13.13+.17*(i+1),-31.75-i*.5,r,.5)
   for(const z of [-31.54,-34.78])opening(x,15.36,z,r,1.09,1.59,true)
   box(visitorStone,51+a*1.13,18.452,-33.25,.13,.125,6.5)
   box(white,51+a*1.1,18.607,-33.25,.182,.194,6.5)
   // Full-depth oak lining overlaps both architraves at the scene boundary.
   box(walnut,51+a*1.136,15.401,-36.498,.194,3.182,.61)
   box(edge,51+a*1.113,15.401,-36.19,.078,3.182,.052)
   box(oak,51+a*1.036,15.401,-36.494,.022,3.182,.484)
  }
  box(marble,51,13,-30.75,2.7,.26,1.5)
  visitorPaving(51,13.13,-30.75,2.68,1.5)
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
  for(let z of [-28,-31.5,-35]){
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
  // Shear each whole run so the fields meet the level stops vertically.
  // Local z=0 is mid-flight. Only these batches inherit the wall grade.
  for(const [x,base,grade,a] of [
   [49.41,3.03,-6/11,-P/2],[spine+half,3.03,-6/11,P/2],
   [44.17,9.58,7.1/11,P/2],[spine-half,9.58,7.1/11,-P/2]
  ]){
   flush()
   const run=new T.Group()
   run.matrixAutoUpdate=false
   run.matrix.makeShear(0,0,0,0,0,grade).setPosition(0,base,-35.5)
   visitor.add(run);batch.scene=run
   dado(x,0,0,a,11)
  }
  flush()
  batch.scene=visitor
 }

 division()
 stairWindows()
 landingPanels()
 landingPlaster()
 landingTrim()
 ceilingAndSoffits()
 flightWindows()
 landingReturns()
 landingPavingAndLights()
 galleryPassage()
 slopingPanels()
}

export function buildGalleryStair(geometry,timber,rooms,visitorDetails){
 const {batch,paint,flush}=geometry
 const visitor=new T.Scene()
 visitor.position.y=2.4
 // Daylight from the west casements; keep the pendant light warm in the shadows.
 visitor.add(new T.HemisphereLight(0xfffaf3,0xe9c9ad,1.56))
 const vlight=new T.DirectionalLight(0xfff8ef,1.91)
 vlight.position.set(-9,12,-6);visitor.add(vlight,vlight.target)
 const finishes=stairFinishes(paint)
 batch.scene=visitor
 // In the stair group, (run, height, cross) maps to (cross, height+2.4, -run).
 const visitorFlights=new T.Group()
 visitorFlights.rotation.y=P/2
 visitor.add(visitorFlights)
 batch.scene=visitorFlights
 buildFlights(geometry,timber,rooms.marble,finishes)
 flush()
 batch.scene=visitor
 buildStairHall(geometry,timber,rooms,visitorDetails,visitor,finishes)
 return visitor
}
