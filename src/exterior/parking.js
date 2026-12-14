import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI
const chrome=0xc4cbd1,steel=0x64666a

// Local +X is the nose. Keep hard edges on the sheet metal; use
// continuous normals across the curved glass.
function mesh(tinted=false){
 const vertices=[],colors=[],normals=[]
 function quad(a,b,c,d,axis,sign,color){
  const u=(axis+1)%3,v=(axis+2)%3
  const cross=(b[u]-a[u])*(d[v]-a[v])-(b[v]-a[v])*(d[u]-a[u])
  const points=c===b?(cross*sign<0?[a,d,b]:[a,b,d]):
   cross*sign<0?[a,d,c,a,c,b]:[a,b,c,a,c,d]
  const tint=tinted?new T.Color(color):null
  for(const [x,y,z,n] of points){
   vertices.push(x,y,z)
   if(n)normals.push(...n)
   if(tint)colors.push(tint.r,tint.g,tint.b)
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  if(tinted)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(normals.length===vertices.length)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  else g.computeVertexNormals()
  return g
 }
 return {quad,geometry}
}

// A split Y, a folded blade and a mostly closed aero fan respectively.
// Polar endpoints keep even the broad fan corners inside the turned lip.
function spokes(count){
 const m=mesh(true),graphite=0x323941,cut=0xe0e4e6
 const polar=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z]
 for(let j=0;j<count;j++){
  const angle=j*2*P/count
  const p=(r,t,z)=>polar(r,angle+t,z)
  if(count===5){
   const root=p(.044,0,.109),fork=p(.114,0,.117)
   for(const k of [-1,1]){
    const a=p(.044,k*.42,.105),b=p(.114,k*.19,.112)
    const c=p(.211,k*.315,.109),d=p(.211,k*.175,.113)
    m.quad(root,fork,b,a,2,1,chrome)
    m.quad(fork,d,c,b,2,1,cut)
    m.quad(a,b,p(.114,k*.25,.083),p(.044,k*.53,.091),2,1,graphite)
    m.quad(b,c,p(.211,k*.36,.082),p(.114,k*.25,.083),2,1,graphite)
    m.quad(fork,d,p(.211,k*.13,.081),p(.135,0,.087),2,1,steel)
   }
  }else{
   const [width,span,shade]=count===6?[.45,.65,graphite]:[.24,.136,steel]
   const root=p(.043,0,.11),tip=p(.211,.17,.115)
   for(const k of [-1,1]){
    const reach=k<0?span:.136
    const a=p(.043,k*width,.106),b=p(.211,.17+k*reach,.108)
    m.quad(root,tip,b,a,2,1,k>0?cut:shade)
    m.quad(a,b,p(.211,.17+k*(reach+.048),.079),p(.043,k*(width+.063),.084),2,1,graphite)
   }
  }
 }
 return m.geometry()
}

const bodyWidth=x=>.894-.17*(Math.max(0,Math.abs(x)-1.93)/.26)**2

function bodySections(){
 const sections=[-2.19,-2.16,-2.1,-2.02,-1.92]
 for(const axle of [-1.34,1.34]){
  sections.push(axle-.407)
  for(let j=0;j<=12;j++)sections.push(axle-.354*Math.cos(j*P/12))
  sections.push(axle+.407)
  if(axle<0)sections.push(-.89,-.55,-.19,.37,.79,.92)
 }
 sections.push(1.87,2.02,2.1,2.16,2.19)
 return sections
}

function shapeBody(body,seals){
 // Carry the haunch over each axle, then draw the shoulder inward
 // towards the doors. Keep the final lamp stations on bodyWidth.
 function profile(x,dx,bottom){
  const w=bodyWidth(x),end=Math.max(0,Math.abs(x)-1.93)/.26
  const wing=Math.max(0,1-(dx/.66)**2)**2
  const waist=Math.max(0,1-x*x)**2
  const hood=Math.max(0,x-1.105)/1.085
  const h=.925-.12*hood**1.5-.053*end**2+.018*wing
  const belt=w+.005*wing
  const lip=w+.006*wing
  const row=[[bottom,lip-.026],[bottom+.01,lip-.003],[Math.max(.278,bottom+.036),lip],
   [h-.168,w-.01-.014*waist+.012*wing],[h-.14,belt],[h-.103,belt-.003],[h-.064,belt-.017],
   [h-.027,belt-.052],[h-.009,belt-.105],[h-.013*wing,w-.158-.058*wing],[h+.012,0]]
  const setback=[.043,.017,0,0,0,0,.005,.021,.044,.071,.071]
  // Fan the outside of the rolled lip radially at the arch ends.
  if(dx<=.355){
   const offset=(x-Math.sign(x)*1.34)/.354
   row[1][2]=.009*offset
   row[2][2]=.034*offset
  }else{
   row[1][1]-=.024*waist
   row[2][1]-=.014*waist
  }
  return row.map(([y,z,d=0],j)=>[x+d-Math.sign(x)*setback[j]*end**2,y,z])
 }

 function joinShoulder(q,p,k){
  for(let j=3;j<p.length-1;j++){
   const top=j>=7
   body.quad(q[j],p[j],p[j+1],q[j+1],top?1:2,top?1:k)
  }
 }

 function wheelArch(x,k,p,q,bottom){
  for(let j=0;j<3;j++)body.quad(q[j],p[j],p[j+1],q[j+1],2,k)
  const inner=a=>[a[0],a[1],k*.66]
  seals.quad(q[0],p[0],inner(p[0]),inner(q[0]),1,-1)
  if(bottom>.19||q[0][1]>.19){
   seals.quad([q[0][0],.18,k*.66],[x,.18,k*.66],inner(p[0]),inner(q[0]),2,k)
  }
 }

 function doorSeamsAndEndCaps(x,k,p,h){
  if(x===-.89||x===-.19||x===.92){
   const lip=(j,d)=>[x+d,p[j][1],p[j][2]+k*.002]
   for(let j=1;j<7;j++)seals.quad(lip(j,-.004),lip(j,.004),lip(j+1,.004),lip(j+1,-.004),2,k)
  }
  if(Math.abs(x)===2.19){
   for(let j=0;j<9;j++){
    const middle=a=>[a[0],a[1],0]
    body.quad(p[j],p[j+1],middle(p[j+1]),middle(p[j]),0,Math.sign(x))
   }
   body.quad(p[9],p[10],p[10],[p[9][0],h,0],0,Math.sign(x))
  }
 }

 // Roll the fender into the opening, returning to a dark vertical
 // liner behind each wheel. No line of sight through the far wing.
 const sections=bodySections().map(x=>{
  const dx=Math.abs(Math.abs(x)-1.34)
  const bottom=dx<=.355?.32+Math.sqrt(Math.max(0,.354**2-dx**2)):.19
  const anchor=dx>=.353||dx<.001||Math.abs(dx-.177)<.001
  return {x,bottom,anchor,row:profile(x,dx,bottom)}
 })
 for(const k of [-1,1]){
  let prev,shoulder
  for(const {x,bottom,anchor,row} of sections){
   const p=row.map(([u,y,z])=>[u,y,k*z])
   if(anchor){
    if(shoulder)joinShoulder(shoulder,p,k)
    shoulder=p
   }else{
    // Match the straight edge of the coarser shoulder strip exactly.
    const next=sections.find(s=>s.anchor&&s.x>x).row[3]
    const [u,y,z]=shoulder[3],t=(x-u)/(next[0]-u)
    p[3]=[x,y+t*(next[1]-y),z+t*(k*next[2]-z)]
   }
   if(prev)wheelArch(x,k,p,prev,bottom)
   doorSeamsAndEndCaps(x,k,p,p[9][1])
   prev=p
  }
 }
}

// Recess each pane behind the exterior weatherstrip. Return only the
// perimeter into the opening, not the joins between curved glass facets.
function insetPane(windows,seals,corners,axis,k,edges,tint){
 const inner=corners.map(point=>{
  const p=point.slice()
  p[axis]-=k*.016
  return p
 })
 windows.quad(...inner,axis,k,tint)
 for(let i=0;i<4;i++){
  if(!edges[i])continue
  const j=(i+1)%4,normal=i%2?2-axis:1
  for(const sign of [-1,1])seals.quad(corners[i],corners[j],inner[j],inner[i],normal,sign)
 }
}

function glazing({windows,seals},surface,cuts,rows,axis,k){
 const panel=(l,j)=>rows[j]?.[1]||cuts[l]?.[1]
 for(let j=1;j<rows.length;j++){
  const [a]=rows[j-1],[b,,color]=rows[j]
  for(let l=1;l<cuts.length;l++){
   const [u]=cuts[l-1],[v]=cuts[l],part=panel(l,j)
   const corners=[surface(u,a),surface(v,a),surface(v,b),surface(u,b)]
   if(part===windows){
    const edges=[j===1||panel(l,j-1)!==windows,panel(l+1,j)!==windows,
     panel(l,j+1)!==windows,panel(l-1,j)!==windows]
    const rear=axis===0?k<0:u<cuts[6][0]
    insetPane(windows,seals,corners,axis,k,edges,rear?0xa2b4b8:0xffffff)
   }else{
    part.quad(...corners,axis,k,color)
    seals.quad(...corners,axis,-k)
   }
  }
 }
}

function shapeCabin({body,windows,seals,bright},rear,back,front,height){
 // Rear screen run controls the roof family: falling fastback,
 // extended estate canopy or a short, domed EV hatch.
 const lerp=(a,b,t)=>a+(b-a)*t
 const run=back-rear
 // Rear drop, front drop, narrowing, sail width and sill lift.
 const [fall,brow,taper,quarter,lift]=run>.8?[.091,.073,.085,.12,1.95]:
  run<.4?[.026,.038,.035,.068,.58]:[.082,.073,.072,.108,1.65]
 const width=u=>.69-taper*(2*u-1)**2
 const roof=(u,v)=>[
  lerp(back,front,u)+.27*u*(1-u)+.056*(2*u-1)*(1-v*v),
  height-.058-fall*(1-u)**4-brow*u**4+.058*(1-v*v),
  width(u)*v
 ]
 const pillar=(-.19-rear)/(1.105-rear)
 const cuts=[[0],[quarter,body],[quarter+.015,seals],[.265,windows],[.28,seals],[pillar-.022,windows],
  [pillar+.022,seals],[.73,windows],[.94,windows],[.955,seals],[1,body]]
 const across=[[-1],[-.955,seals],[-.65,windows],[-.33,windows],[0,windows],[.33,windows],[.65,windows],[.955,windows],[1,seals]]
 for(let i=1;i<cuts.length;i++)for(let j=1;j<across.length;j++){
  const u=cuts[i-1][0],v=cuts[i][0],a=across[j-1][0],b=across[j][0]
  body.quad(roof(u,a),roof(v,a),roof(v,b),roof(u,b),1,1)
  seals.quad(roof(u,a),roof(v,a),roof(v,b),roof(u,b),1,-1)
 }
 // Sample normals on the same compound curves as the panes,
 // including the narrowing at the screen corners.
 function glazed(surface,sign){
  return (u,t)=>{
   const p=surface(u,t)
   const tangent=(a,b)=>new T.Vector3().fromArray(a).sub(new T.Vector3().fromArray(b))
   const du=tangent(surface(u+.001,t),surface(u-.001,t))
   const dt=tangent(surface(u,t+.001),surface(u,t-.001))
   return [...p,du.cross(dt).normalize().multiplyScalar(sign).toArray()]
  }
 }
 for(const k of [-1,1]){
  function flank(u,t){
   // Lift the rear quarter light into the sail panel and round
   // the upper window corners without disturbing the roof seam.
   const kick=lift*(1-u)**3
   const corner=.68*((1-u)**6+u**6)
   const f=t+t*(1-t)*(kick*(1-t)-corner*t)
   const [x,y,z]=roof(u,k)
   const bow=f*(1-f)
   return [
    lerp(lerp(rear,1.105,u),x,f)+.32*(2*u-1)*bow,
    lerp(.893,y,f),
    lerp(k*(.839-.019*(2*u-1)**2),z,f)+k*.112*bow
   ]
  }
  // Extra side trim rows must land on the coarser screen edge.
  function side(u,t){
   if(u!==0&&u!==1)return flank(u,t)
   const a=t<.54?.09:.54,b=t<.54?.54:.932
   if(t<=a||t>=b)return flank(u,t)
   const end=flank(u,b)
   return flank(u,a).map((v,j)=>lerp(v,end[j],(t-a)/(b-a)))
  }
  const end=k===1?1:0
  function screen(v,t){
   const [x,y,z]=flank(end,t)
   return [x+k*(.056+.03*(1-t))*(1-v*v),y+.058*(1-v*v)*t*t,v*k*z]
  }
  glazing({windows,seals},glazed(side,k),cuts,[[0],[.09,body],[.111,bright,chrome],[.144,seals],[.54],[.89],[.932,seals],[.949,bright,chrome],[1,body]],2,k)
  glazing({windows,seals},glazed(screen,-k),across,[[0],[.09,seals],[.54],[.932],[.949,seals],[1,body]],0,k)
  if(k===-1){
   const stop=(v,t)=>{
    const [x,y,z]=screen(v,t)
    return [x-.003,y,z]
   }
   bright.quad(stop(-.22,.902),stop(.22,.902),stop(.22,.94),stop(-.22,.94),0,-1,0x9e1319)
  }
 }
}

// Low sill, sloped seat backs and separate rounded head restraints. Build
// the trim into each model's black insert rather than adding seat draws.
function cabinTrim(trim,rear){
 const shelf=rear+.105
 trim.quad([shelf,.94,-.79],[1,.94,-.79],[1,.94,.79],[shelf,.94,.79],1,1)
 trim.quad([.56,.94,-.72],[.56,.94,.72],[.6,1.008,.72],[.6,1.008,-.72],0,-1)
 trim.quad([.6,1.008,-.72],[.6,1.008,.72],[1,.94,.72],[1,.94,-.72],1,1)
 // Thin floating centre display above the dash.
 function panel(x,y,w,h,d){
  const pt=(i,j,k)=>[x+i*d+j*h*.17,y+j*h,k*w]
  for(const k of [-1,1]){
   trim.quad(pt(k,-1,-1),pt(k,1,-1),pt(k,1,1),pt(k,-1,1),0,k)
   trim.quad(pt(-1,-1,k),pt(-1,1,k),pt(1,1,k),pt(1,-1,k),2,k)
   trim.quad(pt(-1,k,-1),pt(1,k,-1),pt(1,k,1),pt(-1,k,1),1,k)
  }
 }
 panel(.556,1.043,.152,.087,.014)
 for(const side of [-1,1]){
  for(const row of [0,-.87]){
   const z=side*.382,drop=row<0?.045:0
   function cushion(x,y,w,h,d){
    const ring=(t,s)=>Array.from({length:8},(_,i)=>{
     const a=i*P/4
     return [row+x-.19*h*t+d*s*Math.cos(a),y-drop+h*t,z+w*s*Math.sin(a)]
    })
    let lower=ring(0,.84)
    for(const [t,s] of [[.16,1],[.8,.93],[1,.63]]){
     const upper=ring(t,s)
     for(let i=0;i<8;i++){
      const j=(i+1)%8,a=(i+.5)*P/4
      const axis=Math.abs(Math.cos(a))>.7?0:2
      trim.quad(lower[i],lower[j],upper[j],upper[i],axis,axis===0?Math.cos(a):Math.sin(a))
     }
     lower=upper
    }
    for(let i=1;i<7;i++)trim.quad(lower[0],lower[i],lower[i],lower[i+1],1,1)
   }
   cushion(.022,.923,.265,.211,.085)
   for(const k of [-1,1]){
    const post=(x,y,t)=>[x,y-drop,z+k*.061+t]
    for(const s of [-1,1]){
     const x=-.03+s*.009
     trim.quad(post(x,1.12,-.009),post(x,1.12,.009),post(x,1.17,.009),post(x,1.17,-.009),0,s)
     trim.quad(post(-.039,1.12,s*.009),post(-.021,1.12,s*.009),post(-.021,1.17,s*.009),post(-.039,1.17,s*.009),2,s)
    }
   }
   cushion(-.017,1.155,.139,.144,.069)
  }
 }
}

// Thin, stepped lamp inserts follow the bumper taper rather than
// sticking out of the corners. The grille has no badge.
function bumperLamps(bright,nose,type){
 const front=nose===1
 const y=front?[.606,.61,.613][type]:[.722,.738,.719][type]
 const rise=[.039,.008,.019][type]
 const edge=[.36,.388,.318][type]
 const ink=front?0x171e28:0x510c1b
 const led=front?0xe5f7ff:0xf72e39
 const lens=front?0x687685:0xab1327

 for(const k of [-1,1]){
  // Horizontal spans at the bumper plane. Different end spans rake
  // a vent or split a light guide without adding a separate object.
  function band(a,b,low,high,color,depth=2.196,c=a,d=b){
   const p=(z,h)=>[nose*depth,h,k*z]
   bright.quad(p(a,low),p(b,low),p(d,high),p(c,high),0,nose,color)
  }

  function corner(){
   const points=[[2.196,.695],[2.19,.729],[2.16,bodyWidth(2.16)+.005],
    [2.1,bodyWidth(2.1)+.005],[2.02,bodyWidth(2.02)+.005]]
   const p=(j,t)=>{
    const [x,z]=points[j],run=2.196-x
    return [nose*x,y+rise+run*.2+t*(1-3.1*run),k*z]
   }
   const levels=[-.059,.018,.044,.055]
   for(let j=0;j<4;j++)for(let n=0;n<3;n++){
    const a=levels[n],b=levels[n+1]
    bright.quad(p(j,a),p(j+1,a),p(j+1,b),p(j,b),j?2:0,j?k:nose,[lens,led,ink][n])
   }
  }

  function cluster(){
   const outer=y+rise
   const p=(z,h,depth)=>[nose*depth,y+h+rise*(z-edge)/(.695-edge),k*z]
   function strip(a,b,l,h,color,depth=2.2){
    bright.quad(p(a,l,depth),p(b,l,depth),p(b,h,depth),p(a,h,depth),0,nose,color)
   }
   strip(edge,.695,-.059,.055,ink,2.196)
   strip(edge+.015,.695,-.047,.008,lens,2.198)
   if(type===0){
    strip(edge+.012,.695,.018,.044,led)
    for(const z of [.438,.53,.622])strip(z,z+.05,-.034,-.006,front?chrome:led)
   }else if(type===1){
    strip(edge+.008,.695,.018,.044,led)
    strip(.648,.68,-.046,.018,led)
    strip(.408,.604,-.036,-.018,led)
   }else{
    for(let j=0;j<5;j++){
     const z=.335+j*.073
     strip(z,z+.057,.018,.044,led)
     strip(z,z+.057,-.034,-.006,j===2?ink:led)
    }
   }
   band(.681,.695,outer-.046,outer+.005,front?0xe3a252:0xff6742,2.201)
  }

  function grille(){
   if(type===0){
    band(0,.29,.546,.649,steel,2.196,0,.36)
    band(0,.284,.556,.641,ink,2.199,0,.342)
    for(const h of [.579,.608])band(0,.29,h,h+.009,steel,2.201)
   }else if(type===1){
    band(0,.352,.507,.668,chrome,2.196,0,.388)
    band(0,.34,.522,.656,ink,2.199,0,.37)
    for(let j=0;j<6;j++){
     const z=.022+j*.055
     band(z,z+.016,.523,.655,steel,2.201,z+.022,z+.038)
    }
   }else{
    // Sealed upper nose, with a slim bridge between the pixel arrays.
    band(0,edge,y+.009,y+.052,ink)
    band(0,edge,y+.023,y+.038,chrome,2.2)
   }
   const lip=[.397,.41,.399][type]
   band(0,lip,.242,.337,ink,2.205,0,lip+.029)
   band(0,lip,.242,.255,steel,2.208)
   for(const h of [.279,.308])band(0,lip-.012,h,h+.009,0x414953,2.208)
   band(.444,.674,.266,.452,ink,2.206,.555,.666)
   band(.626,.651,.347,.433,steel,2.21,.64,.655)
  }

  function tail(){
   band(0,edge,y-.048,y+.05,ink,2.203)
   band(0,edge,y+.018,y+.044,led,2.205)
   if(type===1)band(0,edge,y-.036,y-.018,lens,2.205)
   if(type===2)for(let j=0;j<4;j++)band(.02+j*.076,.077+j*.076,y-.034,y-.006,lens,2.205)
   const left=[.46,.538,.508][type],top=[.327,.391,.35][type]
   band(left,.682,.287,top,ink,2.196,left+.031,.667)
   band(left+.021,.664,.296,top-.009,0xdd2330,2.2,left+.043,.65)
   band(.323,.409,y-.098,y-.077,chrome,2.197)
  }

  corner()
  cluster()
  if(front)grille()
  else tail()
 }
}
function model(type,rear,back,front,height){
 const body=mesh(),windows=mesh(true),seals=mesh(),bright=mesh(true)
 shapeBody(body,seals)
 shapeCabin({body,windows,seals,bright},rear,back,front,height)
 cabinTrim(seals,rear)
 for(const nose of [-1,1])bumperLamps(bright,nose,type)
 return [body.geometry(),windows.geometry(),seals.geometry(),bright.geometry()]
}

// One set of models, wheel LODs and finishes per world, across scene flushes.
const carBuilders=new WeakMap()
export function carBuilder(geometry){
 if(!carBuilders.has(geometry))carBuilders.set(geometry,createCars(geometry))
 return carBuilders.get(geometry)
}

// One local-space footprint follows the chassis, including the oblique
// museum kerb. Broad indirect shade gives way to a tight tyre contact.
function groundShade(paint){
 const map=paint(512,256,c=>{
  c.translate(256,128)
  c.scale(80,80)
  function pool(x,z,w,d,opacity){
   c.save()
   c.translate(x,z)
   c.scale(w,d)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,`rgba(10,9,12,${opacity})`)
   g.addColorStop(.42,`rgba(10,9,12,${opacity*.77})`)
   g.addColorStop(1,'rgba(10,9,12,0)')
   c.fillStyle=g
   c.fillRect(-1,-1,2,2)
   c.restore()
  }
  pool(0,0,3.15,1.52,.62)
  for(const x of [-1.34,1.34]){
   pool(x,0,1.52,1.32,.68)
   for(const z of [-.786,.786]){
    pool(x,z,.62,.365,.67)
    pool(x,z,.245,.178,.94)
   }
  }
 })
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}

function tyreRubber(paint){
 const map=paint(96,128,c=>{
  c.fillStyle='#26272a';c.fillRect(0,0,96,128)
  // Outer bead at the top. The tread spans rows 48–80 on both LODs.
  c.fillStyle='#191a1c'
  for(const y of [6,12,34,40])c.fillRect(0,y,96,2)
  c.fillStyle='#101114'
  for(const y of [55,63,71])c.fillRect(0,y,96,2)
  for(let j=-1;j<8;j++){
   const x=j*12
   for(const k of [-1,1]){
    c.beginPath()
    c.moveTo(x,64);c.lineTo(x+4,64+k*9);c.lineTo(x+2,64+k*20)
    c.lineTo(x+4,64+k*20);c.lineTo(x+6,64+k*9);c.lineTo(x+1,64)
    c.fill()
   }
  }
 })
 map.wrapS=T.RepeatWrapping
 map.repeat.x=9
 return new T.MeshStandardMaterial({roughness:.89,map,bumpMap:map,bumpScale:.0018})
}

function createCars({cube,sphere,plane,outdoorRoundLevels,obj,paint,sky}){
 // A shared reflection panorama: sky above a broken cornice, light
 // casements in the stone and a muted paving bounce below the horizon.
 const court=paint(512,256,c=>{
  c.drawImage(sky.image,0,0,512,256)
  const ground=c.createLinearGradient(0,128,0,256)
  ground.addColorStop(0,'#44444a');ground.addColorStop(.4,'#99918a');ground.addColorStop(1,'#595854')
  c.fillStyle=ground;c.fillRect(0,128,512,128)
  for(let j=0;j<64;j++){
   const x=j*8,y=86+Math.round(9*Math.cos((j+.5)*P/8))-(j%16===7||j%16===8?18:0)
   c.fillStyle='#3d4149';c.fillRect(x,y,8,131-y)
   c.fillStyle=j%32<16?'#8f8985':'#66646a';c.fillRect(x,y+7,8,120-y)
   c.fillStyle='#cbc9c4';c.fillRect(x,y+6,8,1)
   for(let t=121;t>=y+9;t-=9){
    c.fillStyle='#e3e1da';c.fillRect(x+2,t,4,6)
    c.fillStyle='#333946';c.fillRect(x+2.7,t+.7,2.6,4.6)
   }
  }
 })
 court.mapping=T.EquirectangularReflectionMapping
 const finish=(color,metalness,roughness,envMapIntensity)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:court,envMapIntensity})
 const alloy=finish(0xc3c7c9,.69,.27,1.13)
 const mirror=finish(0x929fa5,.91,.08,1.25)
 const glazingFinishes=[0x56636a,0x505c60,0x48585f].map((color,j)=>{
  const glass=finish(color,.54,.085+j*.018,1.84)
  glass.envMapRotation.y=j*.71
  glass.setValues({vertexColors:true,transparent:true,opacity:.6+j*.027,side:T.DoubleSide,depthWrite:false})
  return glass
 })
 const contact=groundShade(paint)
 const fittings=finish(0xffffff,.43,.155,1.06),wheelMetal=finish(0xffffff,.69,.245,1.12)
 fittings.vertexColors=wheelMetal.vertexColors=true
 const black=0x141619
 const coats={}
 // A broad, nearly flat tread and a rounded shoulder, with narrow recessed
 // grooves on the rolling surface. The outer face is local +Z on both sides.
 const rubber=tyreRubber(paint)
 function turnedWheel(profile,n,farProfile){
  function make(points,segments){
   const g=new T.LatheGeometry(points.map(([r,z])=>new T.Vector2(r,z)),segments).rotateX(P/2)
   if(points[0].length===3){
    const colors=[]
    for(let j=0;j<=segments;j++)for(const [,,c] of points)colors.push(...new T.Color(c).toArray())
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   }
   return g
  }
  const full=make(profile,n)
  outdoorRoundLevels.set(full,{far:make(farProfile,16),error:.009})
  return full
 }
 const tread=turnedWheel([
  [.213,-.093],[.285,-.099],[.312,-.092],[.323,-.074],[.323,.074],
  [.317,.087],[.303,.098],[.277,.104],[.249,.103],[.235,.098],[.212,.092]
 ],48,[[.213,-.093],[.299,-.093],[.323,-.074],[.323,.074],[.293,.1],[.212,.092]])
 // Keep the sidewall rings off the rolling face as the profile simplifies.
 for(const g of [tread,outdoorRoundLevels.get(tread).far]){
  const {position,uv}=g.attributes
  const rows=g===tread?[0,.13,.26,.375,.625,.68,.74,.81,.89,.95,1]:[0,.21,.375,.625,.81,1]
  for(let j=0;j<position.count;j++){
   uv.setY(j,rows[j%rows.length])
   position.setY(j,Math.max(-.32,position.getY(j)))
  }
 }
 const recess=0x1b2026
 const rim=turnedWheel([
  [.227,.085,steel],[.219,.111,0xe5e7ea],[.207,.11,chrome],
  [.197,.052,recess],[.157,.053,recess],[.149,.056,steel],
  [.074,.056,steel],[.061,.097,recess],[.047,.106,chrome],[.029,.112,recess],[.001,.112,0x444b54]
 ],24,[[.227,.085,steel],[.221,.111,chrome],[.207,.11,chrome],[.194,.052,recess],
  [.08,.056,steel],[.055,.106,chrome],[.001,.11,steel]])
 const wheels=[5,8,6].map(spokes)
 const steering=new T.TorusGeometry(.164,.019,6,20).rotateY(P/2).rotateZ(-.39)
 const models=[
  model(0,-1.8,-.9,.335,1.435),
  model(1,-1.89,-1.56,.489,1.535),
  model(2,-1.72,-1.137,.63,1.505)
 ]
 return function park([type,color,number],i,X,Z,b,f,{scale,ground}={scale:1,ground:0}){
  const a=Math.atan2(-f,b)
  const world=(x,z)=>[X+scale*(b*x-f*z),Z+scale*(f*x+b*z)]
  const coat=coats[color]??=finish(color,.34,.217,.96)
  const [shell,panes,posts,bright]=models[type]
  const put=(g,m,x=0,y=0,z=0,w=1,h=1,d=1,yaw=0,rz=0)=>{
   const [u,v]=world(x,z)
   obj(g,m,u,ground+y*scale,v,w*scale,h*scale,d*scale,a+yaw,0,rz)
  }
  const bar=(...args)=>put(cube,...args)
  obj(plane,contact,X,ground+.006,Z,6.4*scale,3.2*scale,1,a,-P/2)
  put(shell,coat)
  put(panes,glazingFinishes[i%3])
  put(posts,black)
  put(bright,fittings)
  put(steering,black,.47,.962,-.382)
  bar(black,.478,.965,-.382,.052,.044,.32)
  bar(black,0,.215,0,4.25,.126,1.36)
  const plate=new T.MeshStandardMaterial({map:paint(512,108,c=>{
   c.fillStyle='#aa1726';c.fillRect(0,0,512,108)
   c.fillStyle='#fffef6';c.fillRect(4,4,504,100)
   c.fillStyle='#184393';c.fillRect(4,4,46,100)
   c.fillStyle='#ffdc46'
   for(let j=0;j<12;j++)c.fillRect(25+14*Math.cos(j*P/6),29+14*Math.sin(j*P/6),4,4)
   c.fillStyle='white';c.font='bold 22px sans-serif';c.fillText('DK',10,91)
   c.fillStyle='#11151c';c.font='bold 91px sans-serif';c.fillText(number,62,87,435)
  })})

  function mountWheels(k){
   for(const x of [-1.34,1.34]){
    const wheel=(g,m,angle=0)=>put(g,m,x,.32,k*.786,1,1,1,k===1?0:P,angle)
    wheel(tread,rubber)
    wheel(rim,wheelMetal)
    wheel(wheels[type],wheelMetal,i+x*.47)
   }
  }

  function sideTrim(k){
   if(k===1){
    // Hang from the headliner just behind the screen on every roofline.
    function headliner(){
     const ray=new T.Raycaster(new T.Vector3(.29,1.15,0),new T.Vector3(0,1,0))
     return ray.intersectObject(new T.Mesh(posts,coat),false)[0].point.y
    }
    const top=posts.userData.mirrorMount??=headliner()
    bar(black,.29,top-.048,0,.027,.096,.032)
    bar(black,.28,top-.115,0,.043,.071,.246)
   }
   const py=k===1?.423:.536
   bar(black,2.197*k,py,0,.019,.133,.548)
   put(plane,plate,2.209*k,py,0,.52,.11,1,k*P/2)
   bar(black,0,.206,k*.854,1.94,.062,.054)
   for(const x of [-.745,-.047]){
    bar(black,x,.793,k*.894,.167,.034,.006)
    bar(alloy,x+.004,.795,k*.897,.147,.022,.004)
   }
   // Swept stem, painted cap, slim repeater and a flatter rear-facing lens.
   bar(black,.804,.966,k*.873,.07,.044,.184,k*.29)
   put(sphere,coat,.774,1.013,k*.964,.094,.061,.132,k*.12)
   bar(alloy,.862,1.004,k*.998,.012,.011,.12,-k*.08)
   put(sphere,mirror,.697,1.011,k*.971,.024,.047,.107,k*.12)
   if(type===1){
    for(const s of [-1,1]){
     bar(alloy,-.54+s*.44,1.52,k*.535,.886,.032,.038,0,-s*.039)
     bar(black,-.54+s*.82,1.49,k*.535,.107,.041,.046)
    }
   }
   mountWheels(k)
  }
  sideTrim(-1)
  sideTrim(1)
  bar(black,-2.18,.242,0,.044,.083,1.341)
 }
}

function parkFleet(geometry,block){
 const park=carBuilder(geometry)
 const fleet=[
  [0,0x191d26,'DEMO 001'],[1,0x606770,'DEMO 002'],[2,0xa12a30,'DEMO 003'],[0,0xc3c6c7,'DEMO 004'],
  [2,0x225683,'DEMO 005'],[0,0x373d42,'DEMO 006'],[1,0xdeddd8,'DEMO 007'],[1,0x172636,'DEMO 008']
 ]
 const bays=[1,3,4,8,11,12,19,21,24,29,30,34]
 for(const j of bays.keys()){
  const [type,color]=fleet[(j*5+2)%8]
  fleet.push([type,color,`DEMO ${100+j}`])
 }
 // Keep Ridebanen and Rigsdagsgården in their transverse bays.
 fleet.forEach((car,i)=>{
  if(i<8&&i%4!==3)return
  const b=i<8?(i<4?1:-1):(i%3?-1:1)
  const x=i<8?-10.8*b:87.1,z=i<8?28:-59+(bays[i-8]+.5)*2.5
  block(x,z,4.4,1.8)
  park(car,i,x,z,b,0)
 })
 // Indre Slotsgård (P-02, R-court4-11): nose along ±Z, two spaces
 // per paving square. Leave the axial drive and side door approaches open.
 const innerCars=[
  [fleet[4],9.2,21.35,-1],
  [[2,0xad863e,'DEMO 009'],4.05,6.5,-1],
  [fleet[5],6.5,1.5,1],
  [fleet[1],9.2,1.5,-1],
  [[2,0x307498,'DEMO 010'],-17.1,-13.5,1],
  [[0,0x893537,'DEMO 011'],-9.2,-13.5,1],
  [fleet[2],-4,-8.5,-1],
  [fleet[6],4,-13.5,1],
  [fleet[0],-19.7,-33.5,1],
  [[1,0x49535a,'DEMO 012'],17.1,-33.5,-1],
  [[0,0xb7b9b8,'DEMO 013'],19.7,-33.5,1]
 ]
 innerCars.forEach(([car,x,z,nose],i)=>{
  block(x,z,1.8,4.4)
  park(car,i,x,z,0,nose)
 })
}

// Rigsdagsgården, rig21: low cast bowls with a rolled lip and recessed foot.
function courtPlanters({obj,orb,cyl,shadow},block){
 const bowl=new T.LatheGeometry([
  [.4,0],[.41,.03],[.39,.06],[.35,.09],[.35,.13],[.46,.17],
  [.59,.25],[.72,.36],[.84,.49],[.94,.64],[.96,.65],[.96,.68],
  [.95,.69],[.91,.69],[.9,.66],[.86,.59]
 ].map(([r,y])=>new T.Vector2(r,y)),56)
 const metal=new T.MeshStandardMaterial({color:0x282728,metalness:.44,roughness:.65})
 let state=813
 const rnd=()=> (state=state*16807%2147483647)/2147483647
 const pigment=color=>new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide})
 const leaves=[0x47632e,0x789244,0x315133,0x612438].map(pigment)
 const blooms=[0xc32964,0xef719c,0xfff9ef].map(pigment)
 // Fold each blade along its lighter midrib; local +Z grows out from the stem.
 const leaf=tintedSurface([
  0,0,0, -.46,0,.4, 0,.14,.4, .46,0,.4,
  -.34,-.03,.76, 0,.09,.76, .34,-.03,.76, 0,-.17,1
 ],[.23,.23,.23, .62,.62,.62, .92,.92,.92, .48,.48,.48,
  .76,.76,.76, 1,1,1, .6,.6,.6, .86,.86,.86],
  [0,1,2,0,2,3,1,4,2,2,4,5,2,5,6,2,6,3,4,7,5,5,7,6])
 // Funnel-shaped corollas, shaded throats and five scalloped lobes.
 const v=[0,0,0],c=[.32,.12,.02],tri=[]
 for(let i=0;i<15;i++){
  let a=i*2*P/15,r=i%3?.51:.36,j=1+i*2,k=1+(i+1)%15*2
  for(let [d,h] of [[.14,.33],[r,i%3?.51:.44]])v.push(d*Math.cos(a),d*Math.sin(a),h)
  c.push(.59,.31,.25,1,.96,.96)
  tri.push(0,j,k,j,j+1,k,k,j+1,k+1)
 }
 const flower=tintedSurface(v,c,tri)

 function trailingFlowers(x,z){
  // Branches arch over the lip in uneven groups of one flower colour.
  for(let i=0;i<64;i++){
   let a=i*2*P/64,drop=.12+.19*rnd(),tone=Math.floor(i/4)%5
   for(let j=0;j<12;j++){
    let t=j/11,b=a+.07*Math.sin(t*5+i),r=.24+.76*t
    let y=.85+.11*Math.sin(t*P)-drop*t**4
    let X=x+r*Math.sin(b),Z=z+r*Math.cos(b)
    for(let s of [-1,1]){
     let l=.105+.09*rnd()
     obj(leaf,leaves[Math.floor(rnd()*3)],X,y,Z,l*.57,l,l,b+s*(.5+rnd()),t**4*1.7-rnd(),rnd()-.5)
    }
    if(j<3||rnd()<.52)continue
    let d=.064+.045*rnd(),tilt=1.7*t**4-1.08+rnd()*.7
    obj(flower,blooms[tone===2?2:rnd()<.34?1:0],X,y+.055,Z,d,d,d,b+rnd()*1.6-.8,tilt,rnd()*P)
   }
  }
 }

 for(let z of [-25.5,-11.5]){
  const x=64.1
  block(x,z,1.9,1.9)
  shadow(x,z,2.85,2.85)
  shadow(x,z,1.45,1.45)
  obj(bowl,metal,x,0,z,1,1,1)
  cyl(0x30251e,x,.613,z,.88,.067,.9,40)
  orb(0x263823,x,.656,z,.88,.22,.88)
  for(let i=0;i<90;i++){
   let a=i*2.4,r=.39*rnd(),h=.3+.3*rnd()
   obj(leaf,leaves[i%4===0?0:3],x+r*Math.sin(a),.73,z+r*Math.cos(a),.08+.06*rnd(),h,h,a,-.55-rnd(),rnd()-.5)
  }
  trailingFlowers(x,z)
 }
}

export function buildParking(geometry,{out,block}){
 const {batch,flush}=geometry
 batch.scene=out
 parkFleet(geometry,block)
 flush()
 courtPlanters(geometry,block)
 flush()
}
