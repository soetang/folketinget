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

// Dished, tapered spokes with a polished chamfer and darker flanks.
function spokes(count){
 const m=mesh(true)
 for(let j=0;j<count;j++){
  const angle=j*2*P/count,s=Math.sin(angle),c=Math.cos(angle)
  const p=(r,t,z)=>[c*r-s*t,s*r+c*t,z]
  const w=count===8?.014:.019
  for(const k of [-1,1]){
   const a=p(.039,k*.021,.103),b=p(.117,k*w,.11),d=p(.213,k*w+.013,.105)
   const e=p(.039,k*.027,.082),f=p(.117,k*(w+.006),.09),g=p(.213,k*(w+.006)+.013,.079)
   m.quad(p(.039,0,.108),p(.117,0,.115),b,a,2,1,chrome)
   m.quad(p(.117,0,.115),p(.213,.013,.112),d,b,2,1,chrome)
   m.quad(a,b,f,e,2,1,steel)
   m.quad(b,d,g,f,2,1,steel)
  }
 }
 return m.geometry()
}

const bodyWidth=x=>.894-.17*(Math.max(0,Math.abs(x)-1.93)/.26)**2

function bodySections(){
 const sections=[-2.19,-2.16,-2.1,-2.02,-1.92]
 for(const axle of [-1.34,1.34]){
  sections.push(axle-.37)
  for(let j=0;j<=12;j++)sections.push(axle-.354*Math.cos(j*P/12))
  sections.push(axle+.37)
  if(axle<0)sections.push(-.89,-.19,.79,.92)
 }
 sections.push(1.87,2.02,2.1,2.16,2.19)
 return sections
}

function shapeBody(body,seals){
 const shoulder={}

 function joinShoulder(x,dx,k,p){
  // Only the three lowest strips follow the entire arch. Above
  // the opening the shoulder is straight up to the hood break.
  if(dx>=.353||Math.abs(x-1.163)<.001){
   const q=shoulder[k]
   if(q)for(let j=3;j<p.length-1;j++){
    const top=j>=7
    body.quad(q[j],p[j],p[j+1],q[j+1],top?1:2,top?1:k)
   }
   shoulder[k]=p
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
 let prev
 for(const x of bodySections()){
  const r=Math.abs(x),dx=Math.abs(r-1.34),end=Math.max(0,r-1.93)/.26
  const bottom=dx<=.355?.32+Math.sqrt(Math.max(0,.354**2-dx**2)):.19
  const w=bodyWidth(x)+(dx<.37?.009:0)
  const h=.925-.117*Math.max(0,x-1.163)-.053*end**2
  const row=[[bottom,w-.023],[bottom+.015,w-.004],[Math.max(.278,bottom+.029),w],
   [h-.168,w-.007],[h-.127,w],[h-.103,w-.002],[h-.064,w-.016],
   [h-.027,w-.052],[h-.009,w-.105],[h,w-.158],[h+.012,0]]
  const current={}
  for(const k of [-1,1]){
   const setback=[.043,.017,0,0,0,0,.005,.021,.044,.071,.071]
   const p=row.map(([y,z],j)=>[x-Math.sign(x)*setback[j]*end**2,y,k*z])
   current[k]=p
   joinShoulder(x,dx,k,p)
   if(prev)wheelArch(x,k,p,prev[k],bottom)
   doorSeamsAndEndCaps(x,k,p,h)
  }
  prev=current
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
 // Bow the panes in both directions. Adjacent panes use the same
 // underlying surface so the reflected roofline continues across seals.
 const lerp=(a,b,t)=>a+(b-a)*t
 const rise=height-.1-.893
 // Roll the upper corners into a crown, sharing the edge vertices with
 // the windscreens and side glazing so there's no gap at the pillars.
 const crown=(u,v)=>.18*u*(1-u)+.055*(1-v*v)
 const roof=(u,v)=>[lerp(back,front,u),.893+rise+crown(u,v),.663*v]
 const pillar=(-.19-rear)/(1.105-rear)
 const cuts=[[0],[.087,body],[.104,seals],[.245,windows],[.257,seals],[pillar-.022,windows],
  [pillar+.022,seals],[.73,windows],[.94,windows],[.955,seals],[1,body]]
 const across=[[-1],[-.955,seals],[-.65,windows],[-.33,windows],[0,windows],[.33,windows],[.65,windows],[.955,windows],[1,seals]]
 for(let i=1;i<cuts.length;i++)for(let j=1;j<across.length;j++){
  const u=cuts[i-1][0],v=cuts[i][0],a=across[j-1][0],b=across[j][0]
  body.quad(roof(u,a),roof(v,a),roof(v,b),roof(u,b),1,1)
  seals.quad(roof(u,a),roof(v,a),roof(v,b),roof(u,b),1,-1)
 }
 for(const k of [-1,1]){
  function side(u,t){
   const x=lerp(lerp(rear,back,t),lerp(1.105,front,t),u)
   const z=lerp(.837,.663,t)+.089*t*(1-t)+.058*u*(1-u)*(1-t)
   const slope=.058*(1-2*u)*(1-t)/(lerp(1.105-rear,front-back,t))
   const arch=crown(u,1)
   return [x,.893+rise*t+arch*t*t,k*z,[-slope,(.085+.178*t+.058*u*(1-u))/(rise+2*arch*t),k]]
  }
  const end=k===1?1:0
  function screen(v,t){
   const [x,y,z]=side(end,t)
   const bow=.062*(1-v*v)*(1-t)
   const run=k===1?1.105-front:back-rear
   const arch=crown(end,v),tilt=(run+.062*(1-v*v))/(rise+2*arch*t)
   return [x+k*bow,y+arch*t*t,v*z,[k,tilt,(.124*(1-t)+.11*tilt*t*t)*v/z]]
  }
  glazing({windows,seals},side,cuts,[[0],[.09,body],[.111,bright,chrome],[.144,seals],[.54],[.89],[.932,seals],[.949,bright,chrome],[1,body]],2,k)
  glazing({windows,seals},screen,across,[[0],[.075,seals],[.54],[.938],[.968,seals],[1,body]],0,k)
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
   cushion(-.017,1.127,.146,.168,.073)
  }
 }
}

// Thin, stepped lamp inserts follow the bumper taper rather than
// sticking out of the corners. The grille has no badge.
function bumperLamps(bright,nose,sweep){
 const frontEnd=nose===1
 const y=frontEnd?.622:.72
 const tints=frontEnd?[0x282e36,0xb7c2cf,0x57616a,0xe8f2f8,0x282e36]:
  [0x600f18,0xb0151f,0xe4c6b5,0xc41c23,0x6a101a]
 for(const k of [-1,1]){
  const lens=(j,t)=>{
   if(j===0)return [nose*2.196,y+t*(1-6*sweep)-sweep*.45,k*(frontEnd?.39+t*sweep*6:.359)]
   if(j===1)return [nose*2.196,y+t+sweep*.45,k*.702]
   const x=[2.19,2.16,2.1,2.02][j-2]
   return [nose*x,y+t*(j===5?.48:1)+(2.19-x)*.204+sweep*.45,k*(bodyWidth(x)+.005)]
  }
  const levels=[-.066,-.055,-.014,.011,.048,.057]
  for(let j=0;j<5;j++)for(let n=0;n<5;n++){
   const a=levels[n],b=levels[n+1]
   bright.quad(lens(j,a),lens(j+1,a),lens(j+1,b),lens(j,b),j<2?0:2,j<2?nose:k,tints[n])
  }
  if(!frontEnd)bright.quad([-2.196,.29,k*.48],[-2.196,.29,k*.67],[-2.196,.322,k*.65],[-2.196,.322,k*.48],0,-1,0xa31b21)
 }
}

function model(type,rear,back,front,height){
 const body=mesh(),windows=mesh(true),seals=mesh(),bright=mesh(true)
 shapeBody(body,seals)
 shapeCabin({body,windows,seals,bright},rear,back,front,height)
 cabinTrim(seals,rear)
 for(const nose of [-1,1])bumperLamps(bright,nose,nose===1?[.026,0,.054][type]:0)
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
 const fittings=finish(0xffffff,.43,.155,1.06),wheelMetal=finish(0xffffff,.61,.32,1)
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
 const recess=0x24252a
 const rim=turnedWheel([
  [.227,.085,steel],[.219,.111,0xe5e7ea],[.207,.11,chrome],
  [.197,.052,recess],[.157,.053,recess],[.149,.056,steel],
  [.074,.056,steel],[.061,.097,recess],[.047,.106,chrome],[.029,.11,steel],[.001,.11,steel]
 ],24,[[.227,.085,steel],[.221,.111,chrome],[.207,.11,chrome],[.194,.052,recess],
  [.08,.056,steel],[.055,.106,chrome],[.001,.11,steel]])
 const wheels=[5,8,6].map(spokes)
 const steering=new T.TorusGeometry(.164,.019,6,20).rotateY(P/2).rotateZ(-.39)
 const models=[model(0,-1.65,-.93,.426,1.445),model(1,-1.91,-1.55,.47,1.535),model(2,-1.81,-1.245,.55,1.49)]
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
    wheel(wheels[type],wheelMetal,i)
   }
  }

  function sideTrim(k){
   const py=k===1?.423:.536
   bar(black,2.197*k,py,0,.019,.133,.548)
   put(plane,plate,2.209*k,py,0,.52,.11,1,k*P/2)
   bar(black,0,.206,k*.854,1.94,.062,.054)
   for(const x of [-.745,-.047]){
    bar(black,x,.783,k*.895,.16,.03,.01)
    bar(alloy,x,.794,k*.9,.144,.021,.016)
   }
   bar(black,.8,.958,k*.87,.075,.045,.18)
   put(sphere,coat,.774,1.003,k*.963,.099,.063,.133)
   put(sphere,mirror,.713,1.004,k*.967,.043,.049,.105)
   if(type===1){
    for(const s of [-1,1]){
     bar(alloy,-.54+s*.44,1.52,k*.535,.886,.032,.038,0,-s*.039)
     bar(black,-.54+s*.82,1.49,k*.535,.107,.041,.046)
    }
   }
   mountWheels(k)
   bar(black,2.196,.319,k*.559,.018,.104,.23)
   bar(alloy,2.207,.323,k*.56,.009,.023,.117)
  }
  sideTrim(-1)
  sideTrim(1)
  grille()

  function grille(){
   const width=[.73,.774,.65][type],height=[.132,.164,.18][type]
   bar(alloy,2.194,.607,0,.018,height,width)
   bar(black,2.205,.607,0,.012,height-.022,width-.028)
   if(type===2){
    for(let j=-6;j<=6;j++)bar(j===0?alloy:steel,2.214,.607,j*.046,.012,height-.033,.012)
   }else{
    const bars=type===1?3:2
    for(let j=0;j<bars;j++)bar(type?0x393e43:steel,2.213,.606+(j-(bars-1)/2)*.044,0,.008,.013,width-.047)
   }
  }
  bar(black,2.188,.286,0,.03,.087,.789)
  bar(alloy,-2.196,.68,0,.01,.018,.718)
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
