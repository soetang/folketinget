import * as T from 'three'

const P=Math.PI

// One pendant and a little reflected light from the open foyer.
function field(w,h,n,m,sample){
 const g=new T.PlaneGeometry(w,h,n,m),p=g.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++)rgb.push(...sample(p.getX(i),p.getY(i),p,i))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
const bell=t=>Math.exp(-t*t)
const spill=x=>.17*Math.exp(-x/1.8)

function wingFinishes({rand,paint,sky},length){
 // A single mat between the threshold and the panelled screen.
 const runner=3.68,run=length-1.76
 const carpet=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,map:paint(512,512,c=>{
  c.fillStyle='#9c9081';c.fillRect(0,0,512,512)
  for(let row=-1;row<=32;row++)for(let col=-1;col<=16;col++){
   const x=32*col+16*(row%2),y=16*row
   c.beginPath();c.moveTo(x-16,y);c.lineTo(x,y-16);c.lineTo(x+16,y)
   c.lineTo(x,y+16);c.closePath()
   c.strokeStyle='#6b5c53';c.lineWidth=2.1;c.stroke()
   c.strokeStyle='#baa991';c.lineWidth=.85;c.stroke()
   c.fillStyle='#d5c6ab';c.fillRect(x-1,y-1,2,2)
  }
  for(const x of [0,504]){
   c.fillStyle='#6a554a';c.fillRect(x,0,8,512)
   c.fillStyle='#bba488';c.fillRect(x+3,0,2,512)
  }
  // Retain the shared stream's original three samples per tuft.
  for(let i=0;i<38000;i++){
   c.fillStyle=rand()<.5?'#38251f36':'#fff3d534';c.fillRect(rand()*512,rand()*512,1.3,1.8)
  }
 })})
 carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.y=run/runner;carpet.map.anisotropy=8

 const umber=0x6a3b20,bead=0xbd8147,shadowLine=0x47281b
 const brass=new T.MeshStandardMaterial({color:0xd9a764,metalness:.71,roughness:.28,envMap:sky,envMapIntensity:.82})
 const plaster=new T.MeshStandardMaterial({color:0xeee7db,roughness:.97,emissive:0x68636a})
 const cream=new T.MeshStandardMaterial({color:0xf6ede1,emissive:0x706966})
 const white=new T.MeshStandardMaterial({color:0xfff9ef,emissive:0x89817b})
 // Fine, quartered grain running along the stock. Cut different sections
 // from a single sheet to avoid a knot repeating on every raised panel.
 const oakSheet=paint(768,512,c=>{
  c.fillStyle='#f6eadb';c.fillRect(0,0,768,512)
  for(let i=-16;i<528;i++){
   const drift=4*Math.sin(i*.18),t=i*13.47
   c.strokeStyle=i%5===0?'#57281536':i%3?'#7b492322':'#fffde9b0'
   c.lineWidth=.6+1.6*Math.sin(t)**2
   c.beginPath()
   for(let j=0;j<=768;j+=12)
    c.lineTo(j,i+drift*Math.sin(j*.009+i*.013)+1.2*Math.sin(j*.021+t))
   c.stroke()
   for(let k=0;k<6;k++){
    c.fillStyle=k%2?'#fff5cf3b':'#51240220'
    c.fillRect(384+384*Math.sin(t*7+k*33),i,2+8*Math.cos(t+k)**2,.9)
   }
  }
 })
 const boards=[0xad6936,0xb2733f,0xb67339,0xa35e2e,0xb47843,0xac6733].map((color,i)=>{
  const map=oakSheet.clone()
  map.repeat.set(.78,.43);map.offset.set(.03*i,.11*i);map.anisotropy=8
  return new T.MeshStandardMaterial({map,color,roughness:.38,envMap:sky,envMapIntensity:.33})
 })
 return {carpet,runner,run,umber,bead,shadowLine,brass,plaster,cream,white,boards}
}

function wallFinishes(paint,boards){
 // F-aa1d and R-constitutionG: alternating flowers on a scrolling stem.
 const border=new T.MeshStandardMaterial({map:paint(768,192,c=>{
  const band=c.createLinearGradient(0,0,0,192)
  for(const [t,col] of [[0,'#ab9b88'],[.11,'#e1d5bc'],[.54,'#eee5d4'],[.91,'#ded0b7'],[1,'#b19b7c']])band.addColorStop(t,col)
  c.fillStyle=band;c.fillRect(0,0,768,192)
  for(const y of [5,14,177,186]){
   c.fillStyle='#907e63';c.fillRect(0,y,768,2)
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(i*192+96,96);if(i%2)c.scale(1,-1)
   c.beginPath();c.moveTo(-96,0);c.bezierCurveTo(-40,-99,40,-99,96,0)
   c.lineWidth=4;c.strokeStyle='#87856c';c.stroke()
   for(let a of [-1,1]){
    c.save();c.scale(a,1)
    c.beginPath();c.moveTo(92,-5);c.bezierCurveTo(56,-53,18,-41,24,1)
    c.bezierCurveTo(29,33,83,18,59,-3);c.stroke()
    c.fillStyle='#859270'
    for(let [x,y,t] of [[53,-63,.7],[37,-47,-.4],[37,25,.5],[76,-8,1.2]]){
     c.beginPath();c.ellipse(x,y,15,5,t,0,2*P);c.fill()
    }
    c.restore()
   }
   for(let k=0;k<8;k++){
    c.rotate(P/4);c.fillStyle=i%2?'#af765c':'#768c86'
    c.beginPath();c.ellipse(0,12,4,8,0,0,2*P);c.fill()
   }
   c.restore()
  }
 })})
 border.map.anisotropy=8
 // Limewash: barely legible bed joints and brush marks over brick (F-aa1d).
 const lime=paint(512,512,c=>{
  c.fillStyle='#f9f8f6';c.fillRect(0,0,512,512)
  for(let row=0;row<20;row++)for(let j=-1;j<7;j++){
   const w=512/7,x=(j+(row%2)*.5)*w,y=row*25.6
   c.fillStyle='rgba(137,116,95,'+(.016+.009*Math.sin(row*17+j*31))+')'
   c.fillRect(x+1,y+1,w-2,24)
   c.fillStyle='#8264460b';c.fillRect(x+2,y,w-4,1.3)
   c.fillStyle='#ffffffac';c.fillRect(x+1,y+2,w-2,1.2)
  }
  let state=851
  const noise=()=>((state=state*16807%2147483647)/2147483647)
  for(let i=0;i<29000;i++){
   c.fillStyle=i%2?'#5937140c':'#ffffffae'
   c.fillRect(noise()*512,noise()*512,1+noise()*3,1.3)
  }
 })
 lime.wrapS=lime.wrapT=T.RepeatWrapping;lime.repeat.set(2.7,1.3);lime.anisotropy=8
 const wash=new T.MeshBasicMaterial({map:lime,vertexColors:true})
 // Sunk quirk, bevel and broad raised field cut from one piece of oak.
 // Rotate the grain up the panel without rotating the moulded edges.
 const panels=[boards[1],boards[3]].map(m=>{
  const wood=m.clone();wood.vertexColors=true;return wood
 })
 const raised=new T.PlaneGeometry(1,1,6,6)
 const xy=[-.5,-.486,-.447,0,.447,.486,.5]
 const p=raised.attributes.position,uv=raised.attributes.uv,tones=[]
 for(let i=0;i<p.count;i++){
  const j=i%7,k=Math.floor(i/7)
  const x=xy[j],y=-xy[k],step=Math.min(j,k,6-j,6-k)
  const light=[.49,.72,.94,1.1][step]
  tones.push(light,light,light)
  p.setXYZ(i,x,y,[0,.008,.027,.027][step])
  uv.setXY(i,y+.5,.5-x)
 }
 raised.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 raised.computeVertexNormals()
 return {border,lime,wash,panels,raised}
}

function doorGlazingAndPlate({paint,sky}){
 // Pleated curtains behind the arched glazing. Use the same stock section
 // and real-world dimensions on both sides, including the narrow fan bars.
 const silk=new T.MeshStandardMaterial({map:paint(256,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  g.addColorStop(0,'#939b9e');g.addColorStop(.34,'#e3eaee');g.addColorStop(1,'#b3baca')
  c.fillStyle=g;c.fillRect(0,0,256,256)
  for(let i=0;i<256;i++){
   c.fillStyle=`rgba(66,57,51,${.11+.085*Math.sin(i*.22)+.024*Math.sin(i*.66)})`
   c.fillRect(i,0,1,256)
  }
  // Reflection on the glass and a slight shade beneath the glazing bars.
  const glint=c.createLinearGradient(0,130,230,200)
  for(const [t,col] of [[0,'#2d211b66'],[.11,'#fffae600'],[.35,'#fefaff55'],
     [.38,'#f8f7ff11'],[.54,'#ffffff34'],[.6,'#ffffff00'],[1,'#432f2244']])glint.addColorStop(t,col)
  c.fillStyle=glint;c.fillRect(0,0,256,256)
  for(let i=1;i<=5;i++){
   c.fillStyle='#37291b38';c.fillRect(0,i*256/6,256,5)
  }
 }),roughness:.2,emissive:0x5c6068,envMap:sky,envMapIntensity:.42})
 const pane=new T.Shape()
 pane.moveTo(-.266,0);pane.lineTo(.266,0);pane.lineTo(.266,1.334)
 pane.absarc(0,1.334,.266,0,P,false);pane.closePath()
 const paneGeo=new T.ShapeGeometry(pane)
 const uv=paneGeo.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.532,uv.getY(i)/1.6)
 const rim=new T.TorusGeometry(.275,.023,6,24,P)
 const fan=new T.TorusGeometry(.089,.013,6,14,P)
 const privatePlate=new T.MeshBasicMaterial({map:paint(1024,256,c=>{
  const enamel=c.createLinearGradient(0,0,24,256)
  enamel.addColorStop(0,'#455852');enamel.addColorStop(.31,'#243b36');enamel.addColorStop(1,'#142d2a')
  c.fillStyle=enamel;c.fillRect(0,0,1024,256)
  for(const x of [37,987])for(const y of [38,218]){
   c.fillStyle='#cca867';c.beginPath();c.arc(x,y,7,0,2*P);c.fill()
   c.fillStyle='#5e4720';c.fillRect(x-4,y,8,2)
  }
  c.strokeStyle='#c9ac71';c.lineWidth=4;c.strokeRect(10,10,1004,236)
  c.fillStyle='#f6edd6';c.font='152px Georgia,serif';c.textAlign='center'
  if('letterSpacing' in c)c.letterSpacing='15px'
  c.fillText('PRIVAT',512,173)
 })})
 privatePlate.map.anisotropy=8
 return {silk,paneGeo,rim,fan,privatePlate}
}

// Cross ribs spring from stone responds, rather than flat beams passing
// through the centre of flattened lamps. Profiles are in transverse section.
function vaultProfile(drop,depth){
 const q=new T.Shape()
 q.moveTo(-4.83,5.78)
 for(let i=-24;i<=24;i++)q.lineTo(4.83*i/24,5.57-1.58*(i/24)**2-drop)
 q.lineTo(4.83,5.78);q.closePath()
 return new T.ExtrudeGeometry(q,{depth,bevelEnabled:false})
}

export function buildSideWing(geometry,{ground}){
 const {batch,surface,obj,flush,box,orb,face,cyl,paint}=geometry

 // R-plan-94618610 shows a transverse stair and partitions in this strip.
 // Represent the interruption with one short, illustrative side landing.
 // Keep the offset foyer gate at x48; the side doors are private returns.
 // The joinery borrows from F-aa1d. No public stair connection is implied.
 flush()
 const wing=new T.Group()
 wing.rotation.y=-P/2
 wing.position.set(49,0,-11.5)
 ground.add(wing);batch.scene=wing
 const length=4.5,mid=length/2
 const {carpet,runner,run,umber,bead,shadowLine,brass,plaster,cream,white,boards}=wingFinishes(geometry,length)

 function parquetAndRunner(){
  // The carpet is axial, cut short at both thresholds. Border strips return
  // around the herringbone at the ends; a single saddle meets the foyer stone.
  const parquet=surface('herringbone_parquet',1.44,3.2)
  parquet.vertexColors=true;parquet.normalScale.setScalar(.32);parquet.roughness=.38
  function floorLight(u,v){
   const x=u+mid,z=Math.abs(v),edge=Math.max(0,4.52-z)
   const pool=bell(u/1.93)*bell(z/3.3)
   const ao=(1-.74*Math.exp(-edge*3.1))*(1-.59*bell((mid-Math.abs(u))/.51))
   const base=ao*(1.17+.59*pool)
   const light=spill(x)*ao*(.44+2.7*bell(z/2.63))
   return [base+.79*light,.97*base+1.24*light,.94*base+1.94*light]
  }
  obj(field(length,10,20,36,floorLight),parquet,mid,.03,0,1,1,1,0,-P/2)
  const rug=field(runner,run,8,10,(v,u)=>{
   const [r,g,b]=floorLight(-u,v)
   return [r*.86,g*.86,b*.86]
  })
  obj(rug,carpet,mid,.043,0,1,1,1,P/2,-P/2)
  for(const a of [-1,1]){
   for(const [d,b,m] of [[.85,.165,umber],[1.004,.026,bead]]){
    box(m,mid,.033,a*(5-d),length-2*d,.006,b)
    box(m,mid+a*(mid-d),.033,0,b,.006,10-2*d+b)
   }
   box(umber,mid+a*(mid-.89),.041,0,.035,.01,runner)
  }
  box(boards[1],.072,.035,1,.144,.012,2.8)
  box(brass,.14,.042,1,.016,.005,2.8)
 }

 function ribbedVault(){
  // Leave the solid shell behind the coloured soffit to close both ends.
  obj(vaultProfile(0,length),plaster,0,.02,0,1,1,1,P/2)
  const soffit=field(length,9.66,24,24,(u,z,p,i)=>{
   const d=Math.hypot(u,z)
   p.setZ(i,-5.57+1.58*(z/4.83)**2)
   const pool=.91*bell((d-.84)/1.21)+.36*bell(d/2.18)
   const shade=1-.48*bell((mid-Math.abs(u))/.31)-.28*bell((Math.abs(z)-4.62)/.51)
   const cool=.46*spill(u+mid),base=.72+cool
   return [shade*(base+pool),shade*(base*.91+.81*pool+.12*cool),shade*(base*.82+.6*pool+.39*cool)]
  })
  obj(soffit,new T.MeshBasicMaterial({vertexColors:true}),mid,0,0,1,1,1,0,P/2)
  const rib=vaultProfile(.135,.36),edge=vaultProfile(.065,.046)
  for(const t of [.31,length-.31]){
   obj(rib,cream,t-.18,0,0,1,1,1,P/2)
   for(let a of [-1,1])obj(edge,white,t+.204*a-.023,0,0,1,1,1,P/2)
  }
 }

 parquetAndRunner()
 ribbedVault()
 // A spun gallery, twin rails and four shallow opal uplights per fitting.
 const rail=new T.TorusGeometry(.61,.016,4,32)
 const pin=new T.SphereGeometry(1,8,5)
 function pendant(x){
  const bowl=new T.LatheGeometry([[.001,0],[.164,.036],[.246,.094],
   [.306,.183],[.306,.197],[.001,.231]].map(([x,y])=>new T.Vector2(x,y)),16)
  const glass=new T.MeshBasicMaterial({vertexColors:true})
  const opal=[]
  for(let i=0;i<bowl.attributes.position.count;i++){
   const l=.59+1.79*bowl.attributes.position.getY(i)/.231
   opal.push(l,l*.84,l*.59)
  }
  bowl.setAttribute('color',new T.Float32BufferAttribute(opal,3))
  cyl(cream,x,5.53,0,.39,.11,.48,32)
  cyl(brass,x,5.408,0,.079,.15,.23)
  cyl(brass,x,4.81,0,.019,1.08)
  cyl(brass,x,4.271,0,.113,.155,.053)
  for(const y of [4.191,4.252])obj(rail,brass,x,y,0,1,1,1,0,P/2)
  for(let k=0;k<4;k++){
   const a=k*P/2+P/4,dx=Math.sin(a),dz=Math.cos(a)
   const u=x+dx*.984,v=dz*.984
   box(brass,x+dx*.502,4.222,dz*.502,.032,.035,.984,a)
   box(brass,x+dx*.305,4.625,dz*.305,.014,.96,.014,a,-.68)
   cyl(brass,u,4.26,v,.057,.086,.084)
   obj(bowl,glass,u,4.29,v,1,1,1)
  }
  obj(pin,brass,x,4.177,0,.091,.068,.091)
 }

 pendant(mid)

 const {border,lime,wash,panels,raised}=wallFinishes(paint,boards)
 const doorWidth=1.69
 // One continuous facing per side. Tuck the lower edge into the solid
 // jambs and heads so no lit plaster crosses an opening.
 function facing(side,r){
  const g=field(length,2.1,48,10,(u,v,p,i)=>{
   const x=mid+side*u,t=Math.abs(u),jamb=t-doorWidth/2-.217
   const y=jamb<-.115?3.13+(v+1.05)*.55/2.1:v+2.63
   p.setY(i,y)
   const pier=mid-t-.2
   const contact=Math.hypot(Math.max(0,jamb),Math.max(0,y-3.19))
   const shade=(1-.48*bell(contact/.134))*(1-.41*bell(pier/.227))*
    (1-.32*bell((3.67-y)/.116))*(1-.2*bell((1.58-y)/.104))
   const pool=.42*bell(t/2.39)*bell((y-3.16)/1.27)
   const base=(side===1?.93:.79)+pool,cool=spill(x)*.73
   return [shade*(base+.76*cool),shade*(base*.92+cool),shade*(base*.81+1.35*cool)]
  })
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,(g.attributes.position.getY(i)-1.58)/2.1)
  obj(g,wash,mid,0,side*(.365-5),1,1,1,r)
 }
 // A single painted tile per panel. Corners continue onto the return walls.
 function wall(x,z,r){
  const c=Math.cos(r),s=Math.sin(r)
  const X=(u,d)=>x+c*u+s*d,Z=(u,d)=>z-s*u+c*d
  const B=(m,u,y,d,w,h,b,t=0)=>box(m,X(u,d),y,Z(u,d),w,h,b,r,0,t)
  const F=(m,u,y,d,w,h)=>face(m,X(u,d),y,Z(u,d),w,h,r)
  const panel=(m,u,y,d,w,h)=>obj(raised,m,X(u,d),y,Z(u,d),w,h,1,r)
  const post=(m,u,y,d,w,h,b)=>B(m,u,y,d,h,w,b,P/2)
  function dado(lo,hi,base=.36){
   const u=(lo+hi)/2,w=hi-lo,n=Math.max(1,Math.round(w/1.11)),b=w/n
   B(umber,u,.582,base+.022,w,1.15,.048)
   for(let j=0;j<n;j++){
    const v=lo+b*(j+.5)
    post(boards[j%6],v,.616,base+.062,b-.018,.907,.042)
    B(shadowLine,v,.62,base+.091,b-.164,.684,.021)
    B(boards[1],v,.62,base+.109,b-.196,.649,.019)
    panel(panels[j%2],v,.62,base+.118,b-.227,.619)
    F(border,v,1.407,base+.006,b,.303)
   }
   for(const [m,y,h,d] of [[umber,.103,.15,.149],[bead,.193,.032,.159],
        [bead,1.0745,.045,.138],[boards[0],1.142,.09,.156],
        [umber,1.202,.03,.174],[bead,1.236,.038,.186],[cream,1.571,.036,.042]])
    B(m,u,y,base+d/2,w,h,d)
  }
  return {B,F,post,panel,dado,X,Z}
 }

 const {silk,paneGeo,rim,fan,privatePlate}=doorGlazingAndPlate(geometry)

 function doorSurround({B,post,dado},side,i,w,u){
  // Break the facing and dado at each opening; the leaf sits behind the
  // plaster face. The jambs and mouldings return into the resulting recess.
  const gap=w/2+.065
  for(const a of [-1,1]){
   const b=mid-gap,v=u+a*(gap+b/2),p=u+a*(w/2+.116)
   B(plaster,v,1.49,.235,b,2.98,.25)
   const returnAt=side*a<0?.152:.18
   const jamb=u+a*(w/2+.217),pier=u+a*(mid-returnAt)
   dado(Math.min(jamb,pier),Math.max(jamb,pier))
   post(boards[(i+2)%6],u+a*(w/2+.025),1.534,.277,.072,3.01,.31)
   post(boards[(i+3)%6],p,1.551,.405,.205,3.04,.132)
   for(let k of [-1,1])B(bead,p+k*.08,1.54,.478,.023,3.016,.031)
   B(umber,p,.157,.457,.25,.26,.206)
   B(bead,p,.309,.462,.235,.047,.192)
   B(boards[0],p,2.725,.482,.207,.574,.068)
   B(bead,p,2.435,.485,.22,.038,.083)
   B(boards[1],p,2.911,.525,.134,.21,.091)
   B(bead,p,2.806,.523,.15,.039,.096)
  }
  B(shadowLine,u,1.524,.147,w,2.995,.046)
  B(boards[0],u,.044,.319,w,.029,.357)
  for(const [y,h,b,d,m] of [[2.981,.079,.177,.471,umber],[3.057,.111,.459,.575,boards[0]],
        [3.137,.05,.497,.601,bead],[3.181,.041,.54,.632,umber]])
   B(m,u,y,(.122+d)/2,w+b,h,d-.122)
 }

 function glazedLeaves({B,post,panel,X,Z},r,i,w){
  for(let k=0;k<2;k++){
   const b=w/2,v=(k-.5)*b
   post(boards[i+k],v,1.494,.203,b-.018,2.875,.07)
   B(umber,v,.536,.246,b-.174,.582,.024)
   B(boards[0],v,.536,.262,b-.215,.539,.017)
   panel(panels[(i+k)%2],v,.536,.27,b-.254,.499)
   // Horizontal rails seat against the two long stiles.
   B(boards[(i+2)%6],v,.152,.24,b-.169,.174,.017)
   B(boards[1],v,.905,.24,b-.169,.116,.017)
   B(boards[(i+4)%6],v,2.858,.24,b-.169,.125,.017)
   obj(paneGeo,silk,X(v,.242),.966,Z(v,.242),1,1,1,r)
   obj(rim,bead,X(v,.262),2.3,Z(v,.262),1,1,1,r)
   obj(fan,boards[0],X(v,.266),2.3,Z(v,.266),1,1,1,r)
   orb(bead,X(v,.275),2.572,Z(v,.275),.047,.048,.023)
   for(const a of [-1,1]){
    B(bead,v+a*.275,1.63,.26,.04,1.374,.046)
    B(boards[1],v+a*.089,1.63,.263,.026,1.35,.04)
    B(boards[1],v+a*.125,2.425,.263,.184,.023,.04,a*P/4)
   }
   B(boards[1],v,2.482,.263,.026,.186,.04)
   for(let n=0;n<=5;n++)B(boards[1],v,.964+n*.267,.267,.536,.027,.039)
   const hinge=v+(k===0?-1:1)*(b/2-.022)
   for(const y of [.42,1.411,2.619]){
    cyl(brass,X(hinge,.256),y,Z(hinge,.256),.019,.153,.019,10)
    for(const a of [-1,1])B(brass,hinge,y+a*.079,.256,.039,.012,.039,P/4)
   }
  }
 }

 function doorHardware({B,F,post,X,Z},side,w,u){
  post(boards[1],u,1.506,.251,.04,2.84,.045)
  const handle=-.074
  B(shadowLine,handle,1.095,.252,.077,.242,.029)
  B(brass,handle,1.095,.271,.066,.235,.026)
  for(const a of [-1,1])obj(pin,brass,X(handle,.272),1.095+a*.116,Z(handle,.272),.033,.026,.014)
  obj(pin,shadowLine,X(handle,.285),1.051,Z(handle,.285),.011,.011,.006)
  B(shadowLine,handle,1.037,.286,.012,.023,.005)
  obj(pin,brass,X(handle,.304),1.148,Z(handle,.304),.042,.042,.026)
  B(brass,handle,1.148,.348,.03,.03,.083)
  B(brass,handle-.07,1.148,.389,.166,.027,.029)
  obj(pin,brass,X(handle-.146,.389),1.148,Z(handle-.146,.389),.036,.022,.021)

  const pw=.78,px=u-side*(w/2+.373+pw/2)
  B(umber,px,1.828,.383,pw+.071,.375,.047)
  B(brass,px,1.828,.418,pw+.036,.344,.028)
  F(privatePlate,px,1.828,.435,pw,.311)
 }

 function sideWall(side){
  const r=side===1?0:P
  const section=wall(mid,-5*side,r)
  const {B}=section
  facing(side,r)
  B(plaster,0,1.5,.061,length,3,.122)
  B(plaster,0,4.405,.18,length,2.85,.36)
  for(const [y,h,d,m] of [[3.688,.044,.414,cream],[3.843,.266,.395,plaster],
       [3.994,.055,.449,cream],[4.074,.108,.504,white]])
   B(m,0,y,d/2,length,h,d)
  const i=side===1?0:1,w=doorWidth,u=0
  doorSurround(section,side,i,w,u)
  glazedLeaves(section,r,i,w)
  doorHardware(section,side,w,u)
 }

 // Continue the panelling across the bare reverse of the vestibule gate.
 // Keep its offset aperture (x46.6…49.4), existing jambs and lintel.
 function vestibuleGate(){
  const {B,F,dado}=wall(0,0,P/2)
  // Back the vestibule responds with a continuous plaster return. Their
  // uppermost course otherwise shows through the wall beside the gate.
  for(const [lo,hi] of [[-4.65,-2.66],[.66,4.65]]){
   B(cream,(lo+hi)/2,2.25,.126,hi-lo,4.5,.052)
   dado(lo,hi,.152)
  }
  for(const a of [-1,1]){
   const u=-1+a*1.534
   B(bead,u,1.85,.3,.202,3.25,.04)
   B(boards[2],u,1.85,.324,.144,3.15,.023)
  }
  const map=paint(1440,180,c=>{
   c.fillStyle='#f6edd6';c.fillRect(0,0,1440,180)
   c.fillStyle='#34251b';c.font='111px Georgia,serif';c.textAlign='center'
   c.fillText('F O R H A L',720,130)
  })
  B(brass,-1,3.939,.358,2.44,.357,.042)
  F(new T.MeshStandardMaterial({map}),-1,3.939,.382,2.395,.317)
 }

 // Return the dado around the solid partition. Light falls away at the
 // corners, at the picture frame and under the projecting cornice.
 function endPartition(){
  const {B,F,dado}=wall(length,0,-P/2)
  B(plaster,0,2.91,.09,10,5.82,.18)
  dado(-4.64,4.64,.18)
  const finish=field(9.3,2.1,64,16,(u,v)=>{
   const d=Math.hypot(Math.max(0,Math.abs(u)-.75),Math.max(0,Math.abs(v)-.71))
   const ao=(1-.39*bell((4.64-Math.abs(u))/.34))*(1-.28*bell((1.05-Math.abs(v))/.15))
   const value=ao*(.86+.44*bell(u/3.1)*bell((v-.67)/1.6))*(1-.5*bell(d/.12))
   return [value,value*.94,value*.84]
  })
  const map=lime.clone()
  map.repeat.set(5.55,1.3)
  obj(finish,new T.MeshBasicMaterial({map,vertexColors:true}),length-.184,2.63,0,1,1,1,-P/2)
  for(const [y,h,d,m] of [[3.688,.044,.232,cream],[3.843,.266,.214,plaster],
       [3.994,.055,.269,cream],[4.074,.108,.324,white]])
   B(m,0,y,d/2,9.28,h,d)
  // A decorative copy of one of the model's digital landscapes.
  for(const [m,p,d,t] of [[umber,.238,.215,.07],[brass,.211,.262,.031],
       [umber,.153,.286,.031],[brass,.086,.311,.031]])
   B(m,0,2.63,d,1.258+p,1.185+p,t)
  F('art4',0,2.63,.329,1.258,1.185)
 }

 for(const side of [1,-1])sideWall(side)
 vestibuleGate()
 endPartition()
 flush();batch.scene=ground
}
