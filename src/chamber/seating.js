import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI
const memberScale=.86
const {sin,cos,hypot,atan2}=Math

export function buildSeating(geometry,timber){
 const {batch,rand}=geometry
 let figures
 function seated(x,z,t,y=0,duty='lap'){
  const person=chooseFigure(rand,y,duty)
  figures??=figureBatch(batch)
  const base=new T.Matrix4().makeRotationY(t).setPosition(x,y,z)
  if(!y)base.scale(new T.Vector3().setScalar(memberScale))
  poseFigure(figures,base,person)
 }
 // Shared bevelled profiles for the members' chairs.
 function seatProfile(shape,depth,bevel){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5})
  return g.translate(0,0,-depth/2)
 }
 const {memberBounds,seats}=seatMembers(geometry,seated)
 seatOfficers(geometry,timber.chamberFinish,seatProfile,seated)
 return {memberBounds,seats,seatProfile,memberScale}
}

// Salsoversigten, April 2025: six paired arcs, two detached rear
// fragments and short straight returns. Viewed from the public gallery,
// the minister section is on the right. Dimensions fitted to R-desks1.
function seatMembers({batch,rand,shadow},seated){
 const memberBounds=[],seats=[]
 // Each run owns its joins and end caps. Pitch zero is a straight desk.
 // Walk the places in increasing local tangent order on both sides.
 let buildingSeed
 function run(a,n,width,r,start,x0,z0){
  const pitch=r?width/r:0
  const w=(r?2*r*Math.tan(pitch/2):width)/memberScale
  for(let j=0;j<n;j++){
   const k=(a>0?j:n-1-j)+.5
   const t=a*(start+k*pitch),sin=Math.sin(t),cos=Math.cos(t)
   const x=r?r*sin:a*x0,z=r?z0+r*cos:z0-k*width
   shadow(x,z,1.6*memberScale,1.4*memberScale,.003)
   const X=x+.66*memberScale*sin,Z=z+.66*memberScale*cos
   const half=memberScale*(w/2+Math.max(.034,.305*Math.tan(pitch/2)))
   memberBounds.push({x,z,s:sin,c:cos,half})
   const occupied=rand()<.39
   seats.push([X,Z,t,occupied,w,pitch,j,n])
   if(occupied)seated(X,Z,t)
   // Continue the original random stream for the rest of the building.
   if(seats.length===179)buildingSeed=batch.seed
  }
 }
 memberRows(run)
 batch.seed=buildingSeed
 return {memberBounds,seats}
}

function memberRows(run){
 for(const a of [-1,1]){
  // Counts and tangential widths, from the front to the rear corners.
  const arcs=a<0?[[3,.63],[6,.62],[9,.63],[12,.585],[15,.575],[14,.66],[8,.64]]:
                 [[4,.56],[6,.64],[9,.64],[13,.613],[17,.567],[14,.66],[6,.64]]
  for(const [i,[n,width]] of arcs.entries()){
   // Wider cross passage after the third arc; the rear pair starts
   // well out to the sides to clear the entrance and back passage.
   // R-desks1: the second and third runs flatten towards the wings.
   // Retreat each centre by the radius gain to keep the axial pitch.
   // Keep the outer ranks concentric beyond the broad cross aisle.
   const offset=[0,1.16,1.65][Math.min(i,2)]
   const r=3.46+1.13*i+(i>=3?.55:0)+offset
   const start=i===6?(a<0?.65:.61):Math.asin((.67+.005*i)/r)
   run(a,n,width,r,start,0,-1.30-offset)
  }
  // Keep the first minister desk clear of both the speaking approach
  // at x=3.02 and the flared turn onto the lower step. The short desk
  // on that side has three places against four opposite (April 2025).
  const returns=a<0?[[4,.55,-1.26],[5,.55,-1.75],[6,.56,-1.87],
                     [6,.66,-2.45],[6,.68,-2.26],[2,.66,-2.35]]:
                    [[3,.55,-.79],[5,.55,-1.75],[6,.56,-1.92],
                     [5,.64,-2.62],[4,.66,-2.16],[2,.66,-2.35]]
  for(const [i,[n,width,z]] of returns.entries())
   run(a,n,width,0,P/2,[3.6,5.2,6.8,8,9.2,10.4][i],z+n*width)
 }
}

function seatOfficers({batch,rand,shadow,obj,box,orb},chamberFinish,seatProfile,seated){
 // R-dais0: broad green upholstered backs on three levels.
 // Use the members' bevel profile for the two pads of each tall chair.
 const {walnut,edge,leather,brass}=chamberFinish
 const pad=seatProfile(new T.Shape()
  .moveTo(-.23,-.29).lineTo(.23,-.29).quadraticCurveTo(.26,-.29,.26,-.26)
  .lineTo(.26,.26).quadraticCurveTo(.26,.29,.23,.29)
  .lineTo(-.23,.29).quadraticCurveTo(-.26,.29,-.26,.26)
  .lineTo(-.26,-.26).quadraticCurveTo(-.26,-.29,-.23,-.29),.076,.022)
 function officer(x,z,floor,lift,rise,style,duty){
  const y=floor+lift,rest=lift+rise
  // R-dais0: show the lapels above the rail. Thicken the cushion from
  // its wooden base and raise the shoe rest equally, keeping knees low.
  shadow(x,z,.93,.97,floor+.002)
  box(walnut,x,floor+(rest-.026)/2,z+.35,.49,rest-.026,.326)
  box(edge,x,floor+rest-.013,z+.35,.51,.026,.338)
  box(walnut,x,y+.424,z,.592,.056,.506)
  obj(pad,leather,x,y+.512+rise/2,z,1,.81,1+rise/.12,0,-P/2)
  obj(pad,leather,x,y+.892,z-.288,1.06,1.07,1,0,-.055)
  for(const a of [-1,1]){
   const u=x+a*.311
   for(const v of [-.26,.203]){
    const h=lift+(v<0?1.115:.803)
    box(walnut,u,floor+h/2,z+v,.053,h,.058)
   }
   box(edge,u,y+.805,z,.059,.046,.483)
   box(leather,u,y+.847,z+.017,.066,.038,.434)
   for(const h of [.65,1.09])orb(brass,u,y+h,z-.229,.011,.011,.006)
  }
  batch.seed=style
  seated(x,z,P,floor+rest,duty)
 }
 // Retain the original four draws. The two places beyond the left
 // stairs share a lower writing surface (R-desks1, R-dais0).
 for(let i=0;i<4;i++)rand()
 const resume=batch.seed
 officer(0,-3.07,1.11,.224,.038,27180,'clasp')
 officer(-1.58,-3.07,.8,.262,.05,17562,'lap')
 officer(-5.38,-3.56,.48,.12,.03,7721,'read')
 officer(-4.18,-3.56,.48,.12,.03,12340,'lap')
 batch.seed=resume
}

function chooseFigure(rand,y,duty){
 // Only these four draws belong to the chamber's seating sequence.
 let state=(rand()*4294967296)>>>0||1
 rand();rand();rand()
 function r(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
 const pick=a=>a[Math.floor(r()*a.length)]
 const coat=pick([0x26354d,0x41444d,0x536279,0x262633,0x736668,0x31535a,0x953e4d,0xc0ad96,0x34446a,0x282933])
 const shirt=pick([0xf2eee3,0xd3e0ee,0xeee9e6,0xaec4d9,0x30313a])
 const pants=r()<.55?coat:pick([0x282a31,0x343a44,0x24232a])
 const skin=pick([0xe5b394,0xd09976,0xf0c6aa,0xb67d5b,0x87563f,0xe5b394,0xe8b99c])
 const hair=pick([0x372820,0x79523a,0x251e1a,0x967555,0xc3a470,0x564236,0xaaa49a,0xd3cec4])
 const style=pick(['crop','long','bun','bob','crop','part','thin'])
 const glasses=r()<.37,tie=r()<.42?pick([0x882c40,0x365985,0x443765]):0
 const pose=y?duty:pick(['desk','lap','read','chin','clasp','desk'])
 const desk=pose==='desk'||pose==='read',w=.92+.14*r(),h=.95+.13*r()
 const lean=(desk?.12:pose==='chin'?.096:.025)+r()*.072
 return {r,coat,shirt,pants,skin,hair,style,glasses,tie,pose,desk,w,h,lean}
}

// Shared sections. Vertex tones describe folds, roots and recesses; the
// per-instance colour supplies the palette without splitting draw calls.
function figureSurface(points,indices){
  const pos=[],colors=[]
  for(const [a,b,d,v=1] of points){
    pos.push(a,b,d)
    colors.push(v,v,v)
  }
  return tintedSurface(pos,colors,indices)
}

function joinRings(indices,prev,ring){
 for(let j=0;j<ring.length;j++){
  const q=(j+1)%ring.length
  if(prev[j]!==prev[q])indices.push(prev[j],prev[q],ring[j])
  if(ring[j]!==ring[q])indices.push(ring[j],prev[q],ring[q])
 }
}

function loft(n,rows,shape){
  const points=[],indices=[]
  let prev
  rows.forEach(([b,u,v=u,d=0,tone=1],k)=>{
    const ring=[]
    for(let j=0;j<n;j++){
      const a=j*2*P/n,p=[u*sin(a),b,d+v*cos(a),tone]
      if(shape)shape(p,k,a)
      if(u||!j)points.push(p)
      ring.push(points.length-1)
    }
    if(prev)joinRings(indices,prev,ring)
    prev=ring
  })
  return figureSurface(points,indices)
}

// Front panels: a narrow ribbon over the curved chest. Each row gives
// height, inner and outer edges, and their respective depths.
function panel(rows,both=false){
  const points=[],indices=[]
  for(const a of both?[-1,1]:[1])rows.forEach(([b,l,u,d,e=d,v=1],k)=>{
    const i=points.length
    points.push([a*l,b,d,v],[a*u,b,e,v*.91])
    if(k)indices.push(...(a>0?[i-2,i,i-1,i-1,i,i+1]:[i-2,i-1,i,i-1,i+1,i]))
  })
  return figureSurface(points,indices)
}

function figureBatch(batch){
 const geo={
   pages:new Map(),part:new T.Object3D(),tint:new T.Color(),
   material:new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),
   ball:loft(6,[[-1,0],[-.45,.95],[.45,.95],[1,0]]),
   fine:loft(5,[[-1,0],[0,1],[1,0]]),
   body:loft(10,[[0,0],[.018,.17,.126,0,.7],[.115,.17,.12],[.206,.15,.111,0,.78],
     [.235,.156,.118],[.385,.18,.13],[.478,.194,.113],[.52,.17,.098],[.558,.081,.075,0,.8],[.56,0]]),
   bib:panel([[.31,-.004,.004,-.128],[.39,-.038,.038,-.135],[.48,-.063,.063,-.117],[.556,-.051,.051,-.079]]),
   lapels:panel([[.287,.001,.012,-.127,-.127,.75],[.389,.023,.081,-.14,-.121,1.23],
     [.469,.048,.118,-.124,-.094,1.15],[.486,.053,.088,-.12,-.108,.73],
     [.499,.054,.107,-.116,-.094,1.19],[.555,.048,.07,-.083,-.067,1.1]],true),
   tie:panel([[.329,-.003,.003,-.137],[.385,-.019,.019,-.145],[.485,-.01,.01,-.125],
     [.502,-.017,.017,-.12],[.518,-.014,.014,-.111]]),
   sleeve:loft(6,[[-1,0],[-.96,.79,.79,0,.79],[-.57,.96],[-.46,.86,.86,0,.74],[.52,1.04],[.82,.81],[1,0]]),
   leg:loft(6,[[-1,0],[-.92,.79],[.5,1],[.82,.94],[1,0]]),
   face:loft(16,[[-.117,0,0,-.061,.64],[-.107,.039,.049,-.04,.89],[-.074,.065,.078,-.017],
     [-.046,.075,.09,-.006],[-.026,.08,.096,-.001],[-.008,.08,.093,0,.84],
     [.009,.081,.098],[.049,.082,.095,.003],[.091,.066,.074,.008],[.115,.035,.043,.01],[.123,0,0,.01]],
     (p,k,a)=>{
       const front=Math.max(0,-cos(a))
       if(k===1||k===2)p[1]+=.019*(1-front)
       if(k===5)p[3]=1-.29*front**4
       if(k===4)p[2]-=.005*sin(2*a)**2*front
     }),
   nose:loft(6,[[-.046,0,0,-.096,.62],[-.037,.016,.013,-.102,.83],[-.029,.012,.014,-.106], [.008,0,0,-.094]]),
   // A swept hairline rising from nape to temples, with a shallow side part.
   cap:loft(16,[[0,0],[-.079,.07,.084,.012,.57],[-.044,.089,.103,.007,.78],
     [.035,.094,.111,.005],[.091,.081,.096,.003],[.125,.048,.061,.003],[.14,0,0,.005]],
     (p,k,a)=>{
       const front=(1-cos(a))/2
       if(k<4)p[1]+=[0,.145,.122,.054][k]*front**2.5
       if(k===1)p[1]+=.02*sin(a)**2
       if(k>=4)p[0]+=.009
       p[3]*=.93+.1*cos(7*a)+.08*sin(a)
     }),
   fall:loft(14,[[-.94,0,0,.52],[-1,.83,.49,.52,.65],[-.87,.97,.62,.48],[-.18,1,.71,.37],[.54,.95,.77,.25],[.94,.72,.69,.19],[1,0,0,.19]],
     (p,k,a)=>{
       p[0]*=1+.035*cos(6*a)
       p[3]*=.93+.15*cos(6*a)
       if(k===1||k===2)p[1]+=.09*sin(3*a)
     }),
   rim:(()=>{
     const g=new T.RingGeometry(.87,1,12)
     g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
     return g
   })()
 }
 // Collect static instances in small pages; every page, including a partial
 // one, is attached to the hall and visible from either camera level.
 function pageFor(g){
   let mesh=geo.pages.get(g)
   if(!mesh||mesh.count===mesh.instanceMatrix.count){
     const size=(g===geo.fine||g===geo.ball)?1536:(g===geo.sleeve||g===geo.leg)?384:96
     mesh=new T.InstancedMesh(g,geo.material,size)
     mesh.count=0;mesh.castShadow=mesh.receiveShadow=true
     geo.pages.set(g,mesh);batch.scene.add(mesh)
   }
   return mesh
 }
 function put(parent,g,m,a,b,d,u=1,v=1,l=1,ry=0,rx=0,rz=0){
   const mesh=pageFor(g)
   const {part,tint}=geo
   part.position.set(a,b,d);part.rotation.set(rx,ry,rz,'YXZ');part.scale.set(u,v,l)
   part.updateMatrix()
   mesh.setMatrixAt(mesh.count,part.matrix.premultiply(parent))
   mesh.setColorAt(mesh.count,tint.setHex(m))
   mesh.count++
 }
 return {geo,put}
}

function frame(a,b,d,ry,rx,rz){
  return new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(a,b,d)
}

function poseFigure({geo,put},base,person){
  const {r,coat,shirt,pants,skin,glasses,tie,pose,desk,w,h,lean}=person
  const ink=0x26232a
  function limb(g,m,[a,b,d],[e,f,j],width,depth=width,extra=.5){
    const dx=e-a,dy=f-b,dz=j-d
    put(base,g,m,(a+e)/2,(b+f)/2,(d+j)/2,width,hypot(dx,dy,dz)/2+width*extra,depth,atan2(dx,dz),atan2(hypot(dx,dz),dy))
  }
  const pitch=pose==='read'?-.49:pose==='chin'?-.18:-.04-r()*.18
  const turn=(r()-.5)*(pose==='chin'?.22:desk?.46:1.04)
  const twist=turn*.36+(r()-.5)*.16,roll=(r()-.5)*.1
  const tilt=-atan2(lean,.51*h),length=h/cos(tilt)
  const torso=frame(0,.615,.046,twist,tilt,roll)
  const jacket=base.clone().multiply(torso)
  const joint=(a,b,d)=>new T.Vector3(a*w,b*length,d*w).applyMatrix4(torso).toArray()
  dressTorso()
  const [hx,hy,hz]=joint(0,.51,0)
  const headY=hy+.182,headZ=hz-.048-lean*.17
  limb(geo.ball,skin,joint(0,.52,0),[hx,headY-.044,headZ+.023],.054,.057,.69)
  const head=base.clone().multiply(frame(hx,headY,headZ,turn,pitch,roll+(r()-.5)*.12))
  head.scale(new T.Vector3(.95+r()*.11,.97+r()*.08,1))
  put(head,geo.face,skin,0,0,0)
  put(head,geo.nose,skin,0,0,0)
  put(head,geo.fine,0x8b5049,0,-.063,-.094,.023,.0036,.004)
  addHair()
  if(glasses)put(head,geo.fine,ink,0,-.005,-.106,.02,.003,.003)
  for(const a of [-1,1]){
    faceDetails(a)
    leg(a)
    arm(a)
  }

  function dressTorso(){
    put(jacket,geo.body,coat,0,0,0,w,length,w)
    put(jacket,geo.bib,shirt,0,0,0,w,length,w)
    put(jacket,geo.lapels,coat,0,0,0,w,length,w)
    if(tie)put(jacket,geo.tie,tie,0,0,0,w,length,w)
    put(jacket,geo.ball,shirt,0,.554*length,-.008,.078,.038,.079)
    put(base,geo.ball,pants,0,.657,.014,.177*w,.094,.154)
  }

  function addHair(){
    const {hair,style}=person
    if(style==='thin')put(head,geo.cap,hair,0,-.012,.018,.96,.8,.93)
    else put(head,geo.cap,hair,0,0,0,1,style==='crop'?.96:1,1)
    if(style==='part')put(head,geo.ball,hair,.015,.087,-.064,.074,.033,.047,0,0,-.28)
    if(style==='bun')put(head,geo.ball,hair,0,.079,.102,.057,.058,.056)
    if(style==='long'||style==='bob'){
      const drop=style==='long'?.187:.121
      put(head,geo.fall,hair,0,.086-drop,.017+pitch*drop*.38,.103,drop,.099,0,-pitch*.46)
    }
  }

  function faceDetails(a){
    put(head,geo.ball,skin,a*.078,-.023,.002,.013,.028,.017,0,.21)
    put(head,geo.fine,ink,a*.031,-.009,-.087,.014,.004,.004,-a*.45)
    put(head,geo.fine,0x564035,a*.033,.008,-.09,.02,.004,.004,-a*.45,0,-a*.1)
    if(glasses){
      put(head,geo.rim,ink,a*.035,-.01,-.104,.026,.018,1,P-a*.13)
      put(head,geo.fine,ink,a*.071,-.004,-.05,.0035,.0035,.061,a*.19,-.09)
    }
  }

  function leg(a){
    const knee=[a*.105,.659,-.329],ankle=[a*.112,.104,-.282+a*.028]
    limb(geo.leg,pants,knee,[a*.085,.661,.066],.089,.083)
    limb(geo.leg,pants,ankle,knee,.066,.071)
    put(base,geo.ball,ink,a*.112,.061,ankle[2]-.057,.065,.061,.123,-a*.09)
  }

  function arm(a){
    const raised=pose==='chin'&&a===1
    const {elbow,wrist,palm}=armJoints(a,raised)
    limb(geo.sleeve,coat,elbow,joint(a*.164,.49,0),.074*w,.078,.86)
    limb(geo.sleeve,coat,wrist,elbow,.056*w,.052,.23)
    put(base,geo.ball,coat,...elbow,.056,.056,.056)
    const cuff=wrist.map((v,k)=>v+(elbow[k]-v)*.11)
    limb(geo.ball,shirt,wrist,cuff,.044,.042)
    const [px,py,pz]=palm
    limb(geo.ball,skin,wrist,palm,.036,.024)
    put(base,geo.ball,skin,px,py,pz,.036,raised?.036:.021,raised?.021:.038)
    for(let k=-1;k<=2;k++){
      const ux=px+a*(k-.5)*.014
      limb(geo.fine,skin,[ux,py,pz-.009],[ux-a*.015,py+(raised?.056:-.015),pz-(raised?.018:.072-.006*Math.abs(k))],.01,.01)
    }
    limb(geo.fine,skin,[px-a*.017,py+.009,pz],[px-a*.045,py+.012,pz-.032],.014,.013)
  }

  function armJoints(a,raised){
    const x=a*.21*w+hx*.35
    if(raised)return {
      elbow:[x,.927,-.175],
      wrist:[hx+.066,headY-.164,headZ-.096],
      palm:[hx+.041,headY-.132,headZ-.084],
    }
    if(desk)return {
      elbow:[x,.986,-.204+a*.024],
      wrist:[a*.126,1.069,-.393+a*.022],
      palm:[a*.101,1.047,-.46+a*.022],
    }
    const joined=pose==='clasp'
    return {
      elbow:[x,.862,-.067],
      wrist:[a*(joined?.064:.11),.801,-.236],
      palm:[a*(joined?.026:.091),.777+(joined?a*.012:0),-.292],
    }
  }
}
