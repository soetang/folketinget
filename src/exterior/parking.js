import {entryZ as courtEntry} from './palace-plan.js'
import {parkingRow} from './palace-links.js'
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
 const sections=[],anchors=[]
 function station(x,anchor=true){
  if(anchor)anchors.push(sections.length)
  sections.push(x)
 }
 for(const x of [-2.19,-2.16,-2.1,-2.02,-1.92,-1.765])station(x)
 for(const axle of [-1.34,1.34]){
  // Only the wheel lips need all twelve angular intervals.
  for(let j=0;j<=12;j++)station(axle-.354*Math.cos(j*P/12),j%2===0)
  if(axle<0)for(const x of [-.83,-.55,-.19,.37,.72,.865])station(x)
 }
 for(const x of [1.765,1.87,2.02,2.1,2.16,2.19])station(x)
 return {sections,anchors}
}

// Sweep a folded rocker into the radial flare. Keep the flange inside
// the tyre face, with the turned outer edge just proud of the sidewall.
function lowerWing(x,dx,wing,waist,w){
 if(dx<=.355){
  const u=(x-Math.sign(x)*1.34)/.354,v=Math.sqrt(Math.max(0,1-u*u))
  const lip=(r,z)=>[x+(r-.354)*u,.32+r*v,z]
  return [lip(.354,.878),lip(.359,.898),lip(.382,.904),lip(.402,.899)]
 }
 const s=Math.max(0,(Math.abs(x)-1.765)/.425)
 const toe=Math.sign(x)*s*s
 const z=w-.032*waist-.027*s+.008*wing
 return [[x-.056*toe,.19+.035*s,z-.062],[x-.014*toe,.233+.026*s,z-.008],
  [x,.275+.013*s,z],[x,.304+.059*Math.max(0,-x)*waist,z-.009]]
}

function coachSection(x){
 const w=bodyWidth(x),dx=Math.abs(Math.abs(x)-1.34),sign=Math.sign(x)
 const wing=Math.max(0,1-(dx/.72)**2)**2
 const waist=Math.max(0,1-(x/1.08)**2)**2
 const end=(Math.max(0,Math.abs(x)-1.93)/.26)**2
 const hood=Math.max(0,x-1.105)/1.085
 const h=.925-.118*hood**1.65-.042*end+.027*wing
 const row=lowerWing(x,dx,wing,waist,w)
 const shoulder=(y,z,d=0)=>row.push([x-sign*d*end,h+y,w+z])
 // Hollow the door below a crisp, continuous shoulder. Blend the
 // concavity away over each wheel and before the wraparound lamps.
 const rise=Math.max(0,row[3][1]-.33)
 shoulder(-.395+.489*rise,-.011-.009*waist+.017*wing-.033*end)
 if(dx<=.355)row[4][0]=row[3][0]+.013*(x-sign*1.34)/.354
 shoulder(-.205+.049*rise,-.018-.006*waist+.022*wing)
 shoulder(-.149,.002+.006*wing)
 shoulder(-.124,.007*wing)
 shoulder(-.082,-.006+.012*wing)
 shoulder(-.046,-.024+.016*wing,.006)
 shoulder(-.018,-.062+.017*wing,.021)
 shoulder(-.006,-.119,.041)
 const exposed=Math.min(1,Math.max(0,Math.abs(x)-.97)*2.5)
 shoulder(-.012*wing,-.158-.083*exposed,.049)
 shoulder(.009-.03*wing,-.218-.125*exposed,.047)
 shoulder(.022-.026*wing,-w,.042)
 return row
}

// Average unit tangents rather than area-weighting normals: a narrow
// return or shoulder radius should contribute as much as a wide door.
function panelTangent(a,b,c){
 const dir=(p,q)=>new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p)).normalize()
 return dir(a,b).add(dir(b,c))
}

function panelNormals(rows,k,first,last){
 for(const [i,p] of rows.entries()){
  const prev=rows[i-1]??p,next=rows[i+1]??p
  for(let j=first;j<last;j++){
   const along=panelTangent(prev[j],p[j],next[j])
   const up=panelTangent(p[Math.max(0,j-1)],p[j],p[Math.min(j+1,p.length-1)])
   if(!i||i===rows.length-1)along.add(new T.Vector3(0,0,i?-k:k))
   const n=along.cross(up).multiplyScalar(k)
   if(j===p.length-1)n.z=0
   p[j][3]=n.normalize().toArray()
  }
 }
}

function doorCuts(seals,x,p,k){
 // Move the seam and its support vertices together to follow the
 // haunch without hovering over the door skin at glancing angles.
 const sweep=x===-.83?[.085,.038,.004,-.043,-.092,-.106,-.115,-.122,-.126,-.13]:
  x===.865?[-.042,-.018,.001,.013,.017,.024,.035,.043,.058,.081]:
   [.012,.009,.006,0,-.004,0,.005,.01,.012,.014]
 p[11][0]+=.78*sweep.at(-1)
 p[12][0]+=.4*sweep.at(-1)
 const line=(j,d)=>[p[j][0]+d,p[j][1]+.001,p[j][2]+k*.0015]
 for(let j=1;j<=sweep.length;j++){
  p[j][0]+=sweep[j-1]
  if(j>1)seals.quad(line(j-1,-.004),line(j-1,.004),line(j,.004),line(j,-.004),2,k)
 }
}

function closeBumper(body,p,sign){
 // Keep the license plate plane and let only the outer corner and
 // lower valance turn away. Roll the hood over the face above the lamps.
 const middle=p.slice(0,11).map(([x,y],j)=>{
  const depth=j<2?2.19-[.032,.003][j]:Math.abs(x)
  return [sign*depth,y,0,[sign,0,0]]
 })
 for(let j=0;j<10;j++)body.quad(p[j],p[j+1],middle[j+1],middle[j],0,sign)
 for(let j=10;j<14;j++)body.quad(p[j],p[j+1],p[j+1],middle[10],0,sign)
}

function wheelOpening(body,seals,k,q,p){
 for(let j=0;j<4;j++)body.quad(q[j],p[j],p[j+1],q[j+1],2,k)
 const inner=a=>[a[0],a[1],k*.66]
 seals.quad(q[0],p[0],inner(p[0]),inner(q[0]),1,-1)
 if(p[0][1]>=.32||q[0][1]>=.32){
  seals.quad([q[0][0],.18,k*.66],[p[0][0],.18,k*.66],inner(p[0]),inner(q[0]),2,k)
 }
}

function upperPanel(body,seals,k,q,p){
 for(let j=4;j<p.length-1;j++){
  const top=j>=9
  body.quad(q[j],p[j],p[j+1],q[j+1],top?1:2,top?1:k)
 }
 const edge=(row,d)=>[row[12][0],row[12][1]+.0016,row[12][2]+k*d]
 if(q[12][0]>1.09||p[12][0]<-1.53){
  seals.quad(edge(q,-.0024),edge(p,-.0024),edge(p,.0024),edge(q,.0024),1,1)
 }
 if(q[0][0]>=-.92&&p[0][0]<=.92){
  const sill=(row,d)=>[row[1][0],row[1][1]+d,row[1][2]+k*.002]
  seals.quad(sill(q,0),sill(p,0),sill(p,.008),sill(q,.008),2,k)
 }
}

// Land the intermediate lip strip on the coarser shoulder edge.
function blendWing(a,row,b){
 const t=(row[4][0]-a[0])/(b[0]-a[0])
 const mix=(v,l)=>v.map((n,m)=>n+t*(l[m]-n))
 const n=new T.Vector3(...mix(a[3],b[3])).normalize()
 row[4]=[...mix(a.slice(0,3),b),n.toArray()]
}

function shapeBody(body,seals){
 const {sections,anchors}=bodySections()
 for(const k of [-1,1]){
  const rows=sections.map(x=>{
   const p=coachSection(x).map(([u,y,z])=>[u,y,k*z])
   if(x===-.83||x===-.19||x===.865)doorCuts(seals,x,p,k)
   return p
  })
  panelNormals(anchors.map(i=>rows[i]),k,4,15)
  for(let i=1;i<anchors.length;i++){
   const a=anchors[i-1],b=anchors[i]
   upperPanel(body,seals,k,rows[a],rows[b])
   if(b-a===2)blendWing(rows[a][4],rows[a+1],rows[b][4])
  }
  panelNormals(rows,k,0,4)
  for(let i=1;i<rows.length;i++)wheelOpening(body,seals,k,rows[i-1],rows[i])
  closeBumper(body,rows[0],-1)
  closeBumper(body,rows.at(-1),1)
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
 // Bonded black margin inside the rubber reveal.
 function border(i,j){
  const p=inner[i],q=inner[j]
  const width=axis===0?.016:.007
  const t=width/Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
  const lip=p.slice(0,3).map((v,n)=>v+t*(q[n]-v))
  lip[axis]+=k*.003
  return lip
 }
 for(let i=0;i<4;i++){
  if(!edges[i])continue
  const j=(i+1)%4,normal=i%2?2-axis:1
  for(const sign of [-1,1])seals.quad(corners[i],corners[j],inner[j],inner[i],normal,sign)
  seals.quad(inner[i],inner[j],border(j,(j+1)%4),border(i,(i+3)%4),axis,k)
 }
}

function glazing({windows,seals},surface,cuts,rows,axis,k){
 // Ride the actual lower glass triangles, not the analytic curve.
 function wiper(start,end,level){
  function point(u,t,lift){
   const l=cuts.findIndex(([v])=>v>=u)
   const a=cuts[l-1][0],b=cuts[l][0],lo=rows[1][0],hi=rows[2][0]
   const x=(u-a)/(b-a),y=(t-lo)/(hi-lo)
   const p=surface(a,lo),q=surface(b,hi),r=x>y?surface(b,lo):surface(a,hi)
   const v=p.slice(0,3).map((n,i)=>n+(q[i]-n)*Math.min(x,y)+(r[i]-n)*Math.abs(x-y))
   v[0]+=k*(lift-.016)
   return v
  }
  function strip(u,v,h,g,width,lift){
   const line=(x,s)=>point(x,h+(g-h)*(x-u)/(v-u)+s*width,lift)
   let a=u
   for(const [b] of cuts){
    if(b<=u)continue
    const c=Math.min(b,v)
    seals.quad(line(a,-1),line(c,-1),line(c,1),line(a,1),0,k)
    if(c===v)break
    a=c
   }
  }
  strip(start,end,level+.038,level,.015,.009)
  strip((start+end)/2,end-.045,level+.019,.111,.012,.02)
  strip(end-.105,end-.016,.117,.117,.024,.021)
  const a=end-.105,b=end-.016
  seals.quad(point(a,.093,.021),point(b,.093,.021),point(b,.09,-.001),point(a,.09,-.001),1,-1)
 }
 function screens(){
  // Carry the cowl and parcel shelf to the frit so the painted
  // shoulder underneath doesn't show through either screen.
  const deck=v=>{
   const [x,y,z]=surface(v,rows[1][0])
   const [u,h,w]=surface(v,rows[2][0])
   const lip=[x+(u-x)*.12-k*.018,y+(h-y)*.12,z+(w-z)*.12]
   return [lip,[x-k*.32,.96,z*.95],[x-k*.018,y,z]]
  }
  for(let i=2;i<cuts.length-1;i++){
   const [a,b,e]=deck(cuts[i-1][0]),[c,d,f]=deck(cuts[i][0])
   seals.quad(e,f,c,a,0,k)
   seals.quad(a,c,d,b,1,1)
  }
  if(k===1){
   wiper(-.89,-.035,.199)
   wiper(.005,.851,.175)
  }else if(surface(1,1)[0]<-1)wiper(-.68,.016,.165)
 }

 // Swept painted shell over a black bowl with a lens return.
 function housing(body,bright){
  function ring(depth,width,height){
   return Array.from({length:12},(_,i)=>{
    const a=i*P/6,z=width*Math.cos(a)
    const nx=(depth-.078)/.01,ny=height*Math.sin(a)/.0042
    const n=new T.Vector3(nx,ny,k*(z/.016-.18*nx-.045*ny)).normalize()
    return [.695+depth+.18*z,1.016+height*Math.sin(a)+.045*z,k*(.971+z),n.toArray()]
   })
  }
  const rim=ring(-.006,.112,.05),outer=ring(.006,.126,.062)
  const belt=ring(.082,.128,.065),cap=ring(.144,.102,.049)
  const nose=ring(.169,.071,.028),center=[.872,1.016,k*.971,[1,0,0]]
  for(let i=0;i<12;i++){
   const j=(i+1)%12,upper=i<6,sign=upper?1:-1
   const skin=upper?body:seals
   seals.quad(rim[i],rim[j],rim[j],[.709,1.016,k*.971],0,-1)
   seals.quad(rim[i],rim[j],outer[j],outer[i],0,-1)
   seals.quad(outer[i],outer[j],belt[j],belt[i],1,sign)
   skin.quad(belt[i],belt[j],cap[j],cap[i],1,sign)
   skin.quad(cap[i],cap[j],nose[j],nose[i],0,1)
   skin.quad(nose[i],nose[j],nose[j],center,0,1)
  }
  const strip=[belt[0],cap[0],nose[0],center]
  const tip=([x,y,z],h)=>[x+.003,y+h,z+k*.003]
  for(let i=1;i<strip.length;i++){
   const a=strip[i-1],b=strip[i]
   bright.quad(tip(a,-.009),tip(b,-.009),tip(b,.002),tip(a,.002),0,1,chrome)
  }
 }

 const side=axis===2,bright=side&&rows[2][1]
 function frame(part,corners,color,l){
  if(side&&part===bright){
   const rear=surface(0,0)[0]
   part.quad(...corners,axis,k,rear>-1.75?0x30363c:rear<-1.85?chrome:0x919ca5)
  }else if(side&&part===seals&&l===6){
   bright.quad(...corners,axis,k,0x20262d)
  }else part.quad(...corners,axis,k,color)
  seals.quad(...corners,axis,-k)
 }
 if(side)housing(rows[1][1],bright)
 else screens()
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
   }else frame(part,corners,color,l)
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
 const canopy=(u,v)=>[
  lerp(back,front,u)+.27*u*(1-u)+.056*(2*u-1)*(1-v*v),
  height-.058-fall*(1-u)**4-brow*u**4+.058*(1-v*v)-.016*v**16,
  width(u)*v
 ]
 const roof=glazed(canopy,-1)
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
 function glazed(surface,sign,rail){
  return (u,t)=>{
   if(rail&&t===1)return rail(u)
   const p=surface(u,t)
   const tangent=(a,b)=>new T.Vector3().fromArray(a).sub(new T.Vector3().fromArray(b))
   const du=tangent(surface(u+.001,t),surface(u-.001,t))
   const dt=tangent(surface(u,t+.001),surface(u,t-.001))
   const n=du.cross(dt).normalize().multiplyScalar(sign)
   return [...p,n.toArray()]
  }
 }
 for(const k of [-1,1]){
  function flank(u,t){
   // Lift the rear quarter light into the sail panel and round
   // the upper window corners without disturbing the roof seam.
   const kick=lift*(1-u)**3
   const corner=.68*((1-u)**6+u**6)
   const f=t+t*(1-t)*(kick*(1-t)-corner*t)
   const [x,y,z]=canopy(u,k)
   const bow=f*(1-f)
   const sail=Math.max(0,1-u/quarter)**2
   const roll=.036*(1-t**12)*t**3
   return [
    lerp(lerp(rear,1.105,u),x,f)+(.32*(2*u-1)-.132*sail)*bow,
    lerp(.893,y,f)+.01*bow,
    lerp(k*(.839-.019*(2*u-1)**2),z,f)+k*((.132-.089*sail)*bow+roll)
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
   return [x+k*(.056+.03*(1-t))*(1-v*v),y+(.058*(1-v*v)+.016*(1-v**16))*t*t,v*k*z]
  }
  glazing({windows,seals},glazed(side,k,u=>roof(u,k)),cuts,[[0],[.09,body],[.111,bright,chrome],[.144,seals],[.54],[.89],[.932,seals],[.949,bright,chrome],[1,body]],2,k)
  glazing({windows,seals},glazed(screen,-k,v=>roof(end,v)),across,[[0],[.09,seals],[.54],[.932],[.949,seals],[1,body]],0,k)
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
// these into the existing trim batches rather than adding seat draws.
function cabinTrim(trim,rear,bright=trim){
 const estate=rear<-1.85,hatch=rear>-1.75
 const [seat,bolster]=estate?[0x958372,0x56493f]:hatch?[0x9ca5a6,0x48525b]:[0x736962,0x403b39]
 const shelf=rear+.218
 trim.quad([shelf,.95,-.777],[.98,.95,-.777],[.98,.95,.777],[shelf,.95,.777],1,1)
 // Sculpt the dash up over the instrument cluster. Leave room for
 // the steering rim below the binnacle and the cowl under the screen.
 function dashboard(){
  const stations=[[-.735,0],[-.585,.006],[-.525,.056],[-.44,.076],[-.32,.076],[-.24,.056],[-.18,.006],[.19,.004],[.64,0],[.735,-.014]]
  let prev
  for(const [z,rise] of stations){
   const y=1.008+rise
   const p=[[.56,.946,z],[.56,y-.021,z],[.573,y-.012,z],[.593,y,z],[.73,y-.009,z],[.974,.948,z]]
   if(prev){
    trim.quad(prev[0],p[0],p[1],prev[1],0,-1)
    bright.quad(prev[1],p[1],p[2],prev[2],0,-1,hatch?0x798d93:0x847567)
    for(let j=2;j<5;j++)bright.quad(prev[j],p[j],p[j+1],prev[j+1],1,1,j===3?0x41444a:0x292d32)
   }
   prev=p
  }
 }
 dashboard()
 // Thin floating centre display above the dash.
 function panel(x,y,w,h,d){
  const pt=(i,j,k)=>[x+i*d+j*h*.17,y+j*h,k*w]
  for(const k of [-1,1]){
   trim.quad(pt(k,-1,-1),pt(k,1,-1),pt(k,1,1),pt(k,-1,1),0,k)
   trim.quad(pt(-1,-1,k),pt(-1,1,k),pt(1,1,k),pt(1,-1,k),2,k)
   trim.quad(pt(-1,k,-1),pt(1,k,-1),pt(1,k,1),pt(-1,k,1),1,k)
  }
 }
 panel(.556,1.043,hatch?.174:.141,hatch?.096:.074,.014)
 function seats(){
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
       const tone=axis===2?bolster:seat
       bright.quad(lower[i],lower[j],upper[j],upper[i],axis,axis===0?Math.cos(a):Math.sin(a),tone)
      }
      lower=upper
     }
     for(let i=1;i<7;i++)bright.quad(lower[0],lower[i],lower[i],lower[i+1],1,1,seat)
    }
    cushion(.022,.923,.265,.211,.085)
    for(const k of [-1,1]){
     const post=(x,y,t)=>[row+x,y-drop,z+k*.061+t]
     for(const s of [-1,1]){
      const x=-.03+s*.009
      bright.quad(post(x,1.12,-.009),post(x,1.12,.009),post(x,1.17,.009),post(x,1.17,-.009),0,s,steel)
      bright.quad(post(-.039,1.12,s*.009),post(-.021,1.12,s*.009),post(-.021,1.17,s*.009),post(-.039,1.17,s*.009),2,s,steel)
     }
    }
    cushion(-.017,1.155,.139,estate?.174:.153,.076)
   }
  }
 }
 seats()
}

// Sweep the lens stack around the wing. Each station carries a heel,
// centre height and depth; the lower edge kicks up at the inside tip.
function bumperLamps(bright,nose,type){
 const front=nose===1
 const y=front?[.606,.61,.613][type]:[.722,.738,.719][type]
 const rise=[.039,.008,.019][type]
 const edge=[.36,.388,.318][type]
 const ink=0x10151c,graphite=0x343d49
 const led=front?0xe1f2fa:0xf12a35
 const lip=front?0x86929f:0x9c1724

 for(const k of [-1,1]){
  const p=(z,h,x)=>[nose*x,h,k*z]
  const face=(a,b,c,d,color)=>bright.quad(a,b,c,d,0,nose,color)
  const level=z=>y+rise*(z-edge)/(.695-edge)
  function band(a,b,low,high,color,x=2.2,c=a,d=b,top=x){
   face(p(a,low,x),p(b,low,x),p(d,high,top),p(c,high,top),color)
  }

  function lamp(){
   // Tuck the top and bottom returns into the shoulder. Outboard of
   // the corner, depth acts across the wing instead of along the car.
   const rows=[[-.069,-.034],[-.059,.017],[-.045,.005],[.016,.005],
    [.025,.013],[.044,.013],[.054,.018],[.062,-.037]]
   const colors=front?[ink,lip,0x243040,0x526576,led,ink,graphite]:
    [0x310c15,lip,0x590c1b,0xb71425,led,0x670814,0x33101a]
   function section(x,z,h,s,dx,dz,heel){
    return rows.map(([v,r])=>p(z+dz*r+heel*Math.max(0,.02-v),h+s*v,x+dx*r))
   }
   const outer=y+rise
   const stations=[section(2.19,edge,y,1,1,0,.62),section(2.19,.695,outer,1,1,0,0)]
   stations.push(section(2.19,bodyWidth(2.19),outer,.95,.72,.69,0))
   for(const [x,s] of [[2.16,.85],[2.1,.62],[2.02,.16]]){
    stations.push(section(x,bodyWidth(x),outer+(2.19-x)*.18,s,0,1,0))
   }
   const tip=stations[0],back=([,h,z])=>[nose*2.18,h,z]
   for(let i=1;i<6;i++){
    bright.quad(tip[i],tip[i+1],back(tip[i+1]),back(tip[i]),2,-k,ink)
   }
   for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    for(let i=0;i<colors.length;i++){
     bright.quad(a[i],b[i],b[i+1],a[i+1],j>2?2:0,j>2?k:nose,colors[i])
    }
   }
  }

  function optics(){
   const q=(z,v,x)=>p(z,level(z)+v,x)
   function bar(a,b,l,h,color,x=2.199,c=a,d=b){
    face(q(a,l,x),q(b,l,x),q(d,h,x),q(c,h,x),color)
   }
   if(front){
    // Faceted reflector cups, with a bright lower bowl under smoked glass.
    const centers=[[.45,.527,.604],[.49,.575],[.405,.469,.533,.597]][type]
    const r=[.035,.038,.028][type]
    for(const z of centers){
     const a=q(z-r,-.014,2.197),b=q(z+r,-.014,2.197)
     face(q(z-r*.68,-.041,2.197),q(z+r*.68,-.041,2.197),b,a,chrome)
     face(a,b,q(z+r*.68,.013,2.197),q(z-r*.68,.013,2.197),0x637787)
     bar(z-r*.52,z+r*.52,-.03,.006,0x334557,2.2,z-r*.38,z+r*.38)
     bar(z-r*.36,z+r*.18,-.009,.003,led,2.202)
    }
   }else{
    const n=[3,1,5][type],w=(.642-edge-.048)/n
    for(let j=0;j<n;j++){
     const a=edge+.048+j*w
     bar(a,a+w-.012,-.037,.006,0xae0b1c,2.198,a-.019,a+w-.031)
     bar(a,a+w-.012,-.035,-.021,led,2.2,a-.006,a+w-.018)
    }
   }
   if(type===1)bar(.629,.655,-.038,.026,led,2.204,.655,.681)
   bar(.668,.689,-.039,.011,front?0xe5973b:0xe32b29,2.2,.676,.69)
  }

  // Fold a bezel back into the opening. Leave the centreline open
  // where the mirrored half continues the same vent.
  function socket(a,b,c,d,lo,hi,rim){
   const half=a===0
   function ring(t,x){
    const l=lo+t,h=hi-t,u=half?0:t
    return [p(a+u,l,x),p(b-t,l,x),p(d-t,h,x),p(c+u,h,x)]
   }
   const base=ring(0,2.184),crest=ring(.009,2.213),well=ring(.026,2.194)
   face(...well,0x090d14)
   for(let i=0;i<(half?3:4);i++){
    const j=(i+1)%4
    face(base[i],base[j],crest[j],crest[i],i===2?rim:graphite)
    face(crest[i],crest[j],well[j],well[i],[rim,graphite,ink,graphite][i])
   }
  }

  function grille(){
   if(type===0){
    socket(0,.291,0,.354,.526,.66,chrome)
    for(const h of [.569,.598,.627])band(0,.27+(h-.569)*.46,h,h+.009,steel,2.198,0,.27+(h-.569)*.46,2.207)
   }else if(type===1){
    socket(0,.338,0,.379,.506,.669,chrome)
    for(let j=0;j<6;j++){
     const z=.012+j*.054
     band(z,z+.011,.533,.642,0x929da5,2.204,z+.022,z+.033)
     band(z+.011,z+.024,.533,.642,graphite,2.2,z+.033,z+.046)
    }
   }else{
    band(0,edge,y-.009,y+.021,ink,2.193,0,edge,2.203)
    band(0,edge,y+.021,y+.044,chrome,2.203)
    band(0,edge,y+.044,y+.055,graphite,2.203,0,edge,2.187)
   }
   const width=[.439,.402,.475][type]
   socket(0,width,0,width-.05,.231,.349,steel)
   for(const h of [.268,.295])band(0,width-.061,h,h+.011,graphite,2.198,0,width-.061,2.207)
   const start=width+.016,high=[.432,.472,.401][type]
   socket(start,.692,start+.074,.66,.253,high,steel)
   for(const h of [.295,.333])band(start+.068,.632,h,h+.011,steel,2.197,start+.073,.63,2.206)
  }

  function tail(){
   // Smoked bridge, reverse lamps and a rolled valance below the hatch.
   band(0,edge,y-.021,y+.016,0x270f18,2.192,0,edge,2.195)
   band(0,edge,y+.016,y+.025,0x8e1321,2.195,0,edge,2.203)
   band(0,edge,y+.025,y+.044,type===0?0x970e21:led,2.203)
   band(0,edge,y+.044,y+.055,0x450c17,2.203,0,edge,2.185)
   band(.317,.434,y-.099,y-.072,ink,2.195,.297,.42)
   band(.326,.42,y-.094,y-.079,chrome,2.199,.316,.412)
   band(0,.687,.285,.321,ink,2.214,0,.678,2.215)
   band(0,.678,.321,.383,graphite,2.215,0,.709,2.181)
   const a=[.427,.493,.385][type]
   band(a,.665,.31,.343,0x721226,2.217,a+.029,.671,2.21)
   band(a+.021,.654,.317,.333,led,2.218,a+.035,.657,2.216)
  }

  function valance(){
   const top=front?.229:.285
   band(0,.671,.206,top,ink,2.208,0,.687,2.214)
   if(front)band(0,.687,top,top+.011,steel,2.214,0,.691,2.185)
   band(0,.665,.202,.206,ink,2.162,0,.671,2.208)
   face(p(.671,.206,2.208),p(.74,.227,2.165),p(.751,top+.022,2.16),p(.687,top,2.214),graphite)
  }

  lamp()
  optics()
  valance()
  if(front)grille()
  else tail()
 }
}
function model(type,rear,back,front,height){
 const body=mesh(),windows=mesh(true),seals=mesh(),bright=mesh(true)
 shapeBody(body,seals)
 shapeCabin({body,windows,seals,bright},rear,back,front,height)
 cabinTrim(seals,rear,bright)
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
  // A band of bright sky between roofs gives a moving highlight on
  // the shoulders and glass, even on the darkest paint colours.
  const haze=c.createLinearGradient(0,38,0,114)
  haze.addColorStop(0,'rgba(215,232,255,0)')
  haze.addColorStop(.67,'rgba(247,249,255,.86)')
  haze.addColorStop(1,'rgba(255,244,227,.4)')
  c.fillStyle=haze;c.fillRect(0,38,512,76)
  const ground=c.createLinearGradient(0,128,0,256)
  ground.addColorStop(0,'#23242a');ground.addColorStop(.4,'#99918a');ground.addColorStop(1,'#595854')
  c.fillStyle=ground;c.fillRect(0,128,512,128)
  for(let j=0;j<64;j++){
   const x=j*8,y=86+Math.round(9*Math.cos((j+.5)*P/8))-(j%16===7||j%16===8?18:0)
   if(j%32>=27)continue
   c.fillStyle='#292e37';c.fillRect(x,y,8,131-y)
   c.fillStyle=j%32<16?'#b8aa9a':'#555459';c.fillRect(x,y+7,8,120-y)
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
  const glass=finish(color,.45,.072+j*.014,2.1)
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
  const coat=coats[color]??=finish(color,.43,.153,1.23)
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
   bar(black,.779,.974,k*.873,.07,.044,.204,k*.29)
   put(sphere,mirror,.697,1.016,k*.971,.014,.052,.113,k*.178)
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
 const bays=[0,1,3,4,5,7,8,10,11,12,14,15]
 for(const j of bays.keys()){
  const [type,color]=fleet[(j*5+2)%8]
  fleet.push([type,color,`DEMO ${100+j}`])
 }
 // Keep Ridebanen and Rigsdagsgården in their transverse bays.
 fleet.forEach((car,i)=>{
  if(i<8&&i%4!==3)return
  const b=i<8?(i<4?1:-1):(i%3?-1:1)
  const x=i<8?-10.8*b:parkingRow.x,z=i<8?28:parkingRow.start+(bays[i-8]+.5)*2.5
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

 for(const s of [-1,1]){
  const x=67.2,z=courtEntry+s*7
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
