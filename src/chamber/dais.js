import {texturedRelief} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI
const centre=2.12,wing=1.89,counter=1.628

export function buildDais(geometry,timber,{balconyCarving}){
 const {shadow}=geometry
 const {chamberFinish}=timber
 windowTrim(geometry,chamberFinish)
 wallPanelling(geometry,chamberFinish,balconyCarving)
 flagStandard(geometry,chamberFinish)
 deskJoinery(geometry,chamberFinish)
 stairRails(geometry,chamberFinish)
 terminals(geometry,chamberFinish)
 bellAndGlasses(geometry.obj)
 speakingDesk(geometry,chamberFinish)
 microphones(geometry)
 shadow(0,-1.58,6.2,1.26)
}

function windowTrim({box,cyl,orb},chamberFinish){
 // Gilded fillets, keystones and deep stone sills.
 for(let x of [-7,0,7]){
  box(chamberFinish.cream,x,.98,-4.22,3.84,.13,.41)
  box(chamberFinish.white,x,1.06,-4.19,3.91,.067,.47)
  for(let s of [-1,1]){
   for(let y of [6.3,6.46,11.32])cyl(chamberFinish.cream,x+s*2.01,y,-4.52,.305,.092)
  }
  orb(chamberFinish.white,x,9.58,-4.325,.317,.432,.075)
  for(let i=0;i<12;i++)orb(chamberFinish.cream,x+.345*Math.sin(i*P/6),9.58+.46*Math.cos(i*P/6),-4.307,.057,.083,.045,0,0,-i*P/6)
 }
}

function wallPanelling({box,face},chamberFinish,balconyCarving){
 // R-desks1: the rails run into the white jambs, with a deep return
 // out to each broad end pier. The centre field is wider than its pair.
 const {oak,edge,walnut,top}=chamberFinish
 box(oak,0,.46,-4.7,3.68,.92,.6)
 for(const sign of [-1,1]){
  box(oak,sign*7,.46,-4.7,3.68,.92,.6)
  // Butt the sill lip to the oak face at -4.4, through to both ends.
  box(edge,sign*7,.828,-4.3515,3.68,.104,.097)
  // z is the face of the frame. Positive relief is towards the seats.
  function run(lo,hi,z,widths){
   const w=hi-lo,x=(lo+hi)/2
   const wood=(m,u,y,v,l,h,b,tilt=0)=>box(m,sign*u,y,z+v,l,h,b,0,tilt)
   const rail=(m,y,h,lip)=>wood(m,x,y,lip/2,w,h,lip)
   box(oak,sign*x,3.12,(z-5.12)/2,w,6.24,z+5.12)
   for(const u of [lo+.044,hi-.044]){
    wood(edge,u,3.22,.034,.088,4.76,.068)
    wood(walnut,u,3.22,.07,.036,4.76,.01)
   }
   let left=lo+.089
   for(const fraction of widths){
    const span=(w-.178)*fraction,u=left+span/2
    left+=span
    for(const [a,b] of [[.96,2.48],[2.53,3.98],[4.03,5.53]]){
     const y=(a+b)/2,h=b-a-.12,l=span-.1
     wood(walnut,u,y,.009,l,h,.022)
     wood(oak,u,y,.021,l-.106,h-.108,.024)
     // Stepped quirk, with a pitched foot catching the window light.
     for(const s of [-1,1]){
      wood(edge,u+s*(l/2-.022),y,.038,.033,h-.038,.044)
      wood(s<0?top:walnut,u,y+s*(h/2-.027),.038,l-.026,.055,.049,s*.48)
     }
    }
   }
   rail(walnut,.137,.274,.087)
   rail(edge,.293,.059,.11)
   rail(walnut,.83,.114,.092)
   rail(top,.905,.055,.138)
   rail(edge,5.58,.075,.08)
   rail(walnut,5.841,.057,.118)
   rail(edge,5.89,.043,.144)
   rail(walnut,6.033,.25,.165)
   rail(top,6.179,.053,.212)
   rail(oak,6.228,.048,.193)
   const count=Math.max(1,Math.round(w))
   for(let j=0;j<count;j++)
    face(balconyCarving.scroll,sign*(lo+(j+.5)*w/count),6.032,z+.167,w/count,.247)
  }
  run(1.84,5.16,-4.635,[.29,.42,.29])
  run(8.84,9.85,-4.635,[1])
  run(9.85,11.52,-4.406,[1])
  run(11.52,13,-4.635,[1])
  // Carry the moulding round both exposed cheeks, including the soffit.
  for(const [u,s] of [[9.85,-1],[11.52,1]]){
   const yaw=sign*s*P/2
   box(edge,sign*u,3.24,-4.531,.069,4.67,.262)
   for(const y of [.91,2.51,4.005,5.58])
    box(edge,sign*u,y,-4.48,.105,.068,.297)
   box(walnut,sign*u,6.032,-4.348,.045,.253,.227)
   face(balconyCarving.scroll,sign*(u+s*.024),6.032,-4.35,.233,.247,yaw)
   for(const y of [5.884,6.179])box(edge,sign*u,y,-4.318,.086,.055,.25)
  }
 }
}

function flagStandard({obj,box,orb,paint},{walnut,brass}){
 // R-desks0: the standard leans out and left. Two socket straps and a
 // short shoe set the staff off the panelling, above the walking line.
 const pole=new T.CylinderGeometry(1,1,1,12)
 const base=2.12,height=3.23,lean=.145,rake=.103
 const at=t=>[-10.08-lean*t,base+t,-4.147+rake*t]
 const staff=(m,t,h,r)=>obj(pole,m,...at(t),r,h*Math.hypot(1,lean,rake),r,
  0,Math.atan(rake),Math.atan(lean/Math.hypot(1,rake)))
 box(walnut,-10.08,2.257,-4.321,.167,.456,.173)
 for(const t of [.014,.296]){
  const [x,y,z]=at(t)
  box(brass,x,y,(z-4.26)/2,.089,.056,z+4.26)
  staff(brass,t,.077,.055)
 }
 staff(walnut,height/2,height,.027)
 for(const t of [1.71,1.997,3.21])staff(brass,t,.058,.035)
 staff(brass,1.854,.235,.029)
 orb(brass,...at(3.265),.038,.052,.038)
 obj(new T.TorusGeometry(1,.15,5,12),brass,...at(3.36),.035,.082,.046,0,0,.15)

 // The pinned edge ends partway down the staff. Gather the fly into
 // uneven pleats, turning the white arm under as the free hem opens.
 const silk=new T.MeshStandardMaterial({roughness:.86,side:T.DoubleSide,vertexColors:true,
  map:paint(128,256,c=>{
   c.fillStyle='#c40828';c.fillRect(0,0,128,256)
   c.fillStyle='#fff9eb';c.fillRect(16,64,24,192);c.fillRect(0,64,128,26)
  })})
 const cloth=pleatedFlag(lean,rake)
 obj(cloth,silk,...at(height-.055),1,1,1)
}

function pleatedFlag(lean,rake){
 const cloth=new T.PlaneGeometry(1,1,32,28),{position,uv}=cloth.attributes
 const tints=[]
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i)
  const phase=5.5*P*u+.69*Math.sin(6*v+4*u)+.56*v
  const fold=Math.sin(phase)+.29*Math.sin(2*phase-.6)
  const spread=v*(1.55-.55*v),loose=spread*(1-u)
  const drop=v*(2.68-.34*u-.917*u**6)+.072*loose*fold
  const x=lean*drop*u-.302*loose+.051*loose*Math.cos(phase)
  const z=-rake*drop*u+spread*(.024+.071*fold*Math.sin(P*u))
  position.setXYZ(i,x,-drop,z)
  const turn=T.MathUtils.smoothstep(v,.49,.73)
  const tuck=T.MathUtils.smoothstep(.37,.79,u)*T.MathUtils.smoothstep(.73,.995,v)
  uv.setXY(i,u+.38*turn-.94*tuck,1-drop/2.68+.046*u)
  const light=.84+.165*fold-.17*Math.pow(Math.cos(phase),4)
  tints.push(light,light,light)
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 cloth.computeVertexNormals()
 return cloth
}

function deskJoinery({obj},chamberFinish){
 // Sweep the moulding around each bow, including the rounded posts.
 // Vertex tints give the deep rebates and undercuts a contact shadow even
 // in diffuse light. The desks, enclosure and book stops share one mesh.
 const relief=texturedRelief()
 const {vertex,indices}=relief
 // Plan runs left to right across the front, then returns along the back.
 // Each station is [x,z,shade,side projection,front projection].
 function sweep(plan,profile){
  let run=0
  for(let i=0;i<plan.length;i++){
   const a=plan[i],b=plan[(i+1)%plan.length]
   const end=run+Math.hypot(b[0]-a[0],b[1]-a[1])
   for(let j=0;j<profile.length;j++){
    const [y,lip,shade]=profile[j]
    const n=relief.count
    for(const point of [a,b]){
     const [x,z,tint,dx=0,dz=1]=point
     vertex(x+dx*lip,y,z+dz*lip,point===a?run:end,y,tint*shade)
    }
    if(j)indices.push(n-2,n-1,n,n,n-1,n+1)
   }
   run=end
  }
  capDesk(plan,profile.at(-1))
 }
 function capDesk(plan,[y,lip]){
  const start=relief.count
  const cap=plan.map(([x,z,,dx=0,dz=1])=>new T.Vector2(x+dx*lip,z+dz*lip))
  for(const p of cap)vertex(p.x,y,p.y,p.x,p.y,1.29)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(cap,[]))
   indices.push(start+c,start+b,start+a)
 }
 bowedDesks(sweep)
 clerksCounter(sweep)
 stairEnclosure(sweep)
 bookStops(sweep)
 const joinery=relief.finish()
 const timber=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color:0xb17440,
  vertexColors:true,roughness:.4})
 obj(joinery,timber,0,0,0,1,1,1)
}

function bowedDesks(sweep){
 // Height, projection and relative brightness. A stepped skirting, two
 // bevels at the waist, then a cove and the rolled edge of the desktop.
 const profile=h=>[
  [0,.026,.29],[.054,.026,.65],[.145,.026,.79],[.16,.038,1.16],
  [.173,.038,1.45],[.186,.016,.68],[.214,.016,.84],[.535,.016,.93],
  [.551,.03,1.19],[.565,.03,1.42],[.584,.009,.73],[.714,.009,.88],
  [.736,.022,1.24],[.751,.022,1.47],[.77,0,.78],[.836,0,1],
  [h-.32,0,1],[h-.215,0,.74],[h-.19,0,.4],[h-.174,.029,1.38],
  [h-.156,.029,1.47],[h-.14,.012,.51],[h-.109,.021,.78],
  [h-.081,.043,1.13],[h-.068,.043,.47],[h-.056,.036,.34],
  [h-.044,.058,.91],[h-.014,.058,1.33],[h,.048,1.49]
 ]
 const mirror=path=>path.slice().reverse().map(([x,z,k,dx=0,dz=1])=>[-x,z,k,-dx,dz])
 function post(path,x,z,r,flare,back){
  for(let i=0;i<=10;i++){
   const a=P*i/10
   path.push([x-r*Math.cos(a),z+.083*Math.sin(a),
    .55+.71*Math.sin(a)**.58,flare*i/10])
  }
  path.push([x+r,back,.87,flare,0])
 }
 const middle=[]
 for(let i=0;i<=8;i++){
  const t=i/8
  middle.push([.64*t,-1.36-.144*t*t,1.08-.57*t**5])
 }
 middle.push([.64,-1.65,.29])
 post(middle,.83,-1.65,.17,.42,-2.54)
 sweep([...mirror(middle.slice(1)),...middle],profile(centre))
 const side=[[.945,-2.539,.75,0,0],[.945,-1.802,.32],[1.12,-1.802,.51]]
 for(let i=-7;i<=7;i++){
  const t=i/7
  side.push([1.71+.59*t,-1.57-.158*t*t,1-.59*t**6])
 }
 side.push([2.30,-1.84,.28])
 post(side,2.476,-1.84,.151,.20,-2.539)
 for(const path of [side,mirror(side)])sweep(path,profile(wing))
}

function counterPaths(left,right,z){
 // Quarter circles turning back towards the windows. The inner face
 // stays put as the bead and rim project out around both corners.
 function returnPath(inset,back){
  const points=[],radius=.18-inset
  for(const s of [-1,1]){
   const x=s<0?left:right
   const end=[x+s*radius,back,.8,s,0]
   if(s<0)points.push(end)
   for(let i=0;i<=6;i++){
    const a=P*(i+(s<0?-6:0))/12,dx=Math.sin(a),dz=Math.cos(a)
    points.push([x+radius*dx,z+radius*dz,.81+.28*dz,dx,dz])
   }
   if(s>0)points.push(end)
  }
  return points
 }
 const outer=returnPath(0,-3.94),inner=returnPath(.055,-3.94)
 const apron=[...outer,...inner.reverse().map(([x,z])=>[x,z,.71,0,0])]
 return {outer,apron,returnPath}
}

function clerksCounter(sweep){
 // The shared counter stands outside the left landing. A hollow apron
 // leaves space under the desktop for knees, shoes and the raised rests.
 const {outer,apron,returnPath}=counterPaths(-6.14,-3.555,-2.99)
 sweep(outer,[[0,0,.37],[.075,0,.79],[.09,.012,1.22],[.108,0,.88],
  [.458,0,.86],[.48,0,1.07]])
 sweep(apron,[
  [.48,0,.85],[counter-.128,0,.92],[counter-.108,.015,1.23],
  [counter-.09,0,.66],[counter+.111,0,.99],[counter+.127,.012,1.24],
  [counter+.148,.012,1.43]])
 sweep(returnPath(.055,-3.205),[[counter-.053,0,.54],[counter-.012,0,.94],[counter,0,1.21]])
}

function stairEnclosure(sweep){
 // R-desks1: about 3½ tread widths beyond the speaker's stair. Pull
 // the bead back to z=-3.40 to keep the passage behind the ministers.
 const {apron}=counterPaths(3.575,5.685,-3.595)
 sweep(apron,[
  [0,0,.32],[.074,0,.76],[.09,.012,1.22],[.108,0,.81],[.18,0,.94],
  [1.453,0,.96],[1.497,0,.57],[1.512,.015,1.14],[1.526,.015,1.39],
  [1.541,0,.71],[1.568,0,.97],[1.724,0,.98],[1.739,0,.6],
  [1.753,.012,1.16],[1.768,.012,1.44],[1.776,.006,1.53]
 ])
 // The higher ledge spans the two returns, leaving the well open.
 sweep([[3.45,-3.85,.89],[5.81,-3.85,.89],[5.81,-3.94,.72,0,0],[3.45,-3.94,.72,0,0]],[
  [0,0,.3],[1.72,0,.52],[1.795,0,.88],[1.816,.014,1.21],[1.83,0,.54],
  [1.858,.011,.92],[1.873,.034,1.18],[1.898,.034,1.36],[1.91,.023,1.49]
 ])
}

function bookStops(sweep){
 // Curved lips in front of the president and the inclined speaking desk.
 for(const [x,y,z,w,h] of [[0,centre,-1.622,1.18,.091],[1.74,wing,-1.91,.86,.228]]){
  const lip=[]
  for(let i=-6;i<=6;i++){
   const t=i/6
   lip.push([x+t*w/2,z+.076*(1-t*t),.8-.23*t*t])
  }
  lip.push([x+w/2,z-.02,.72,0,0],[x-w/2,z-.02,.72,0,0])
  sweep(lip,[[y,0,.48],[y+.021,0,.87],[y+h-.012,0,1],[y+h,-.005,1.65]])
 }
}

function stairRails({box,orb},chamberFinish){
 for(const s of [-1,1]){
  // The brass rail is fixed to the side return, above the four nosings.
  for(const z of [-2.49,-1.94])
   box(chamberFinish.walnut,s*2.629,1.22,z,.012,.924,.019)
  box(chamberFinish.brass,s*2.71,1.22,-2.17,.036,.036,.94,0,Math.atan(.2/.27))
  for(const a of [-1,1]){
   const y=1.22-a*.23,z=-2.17+a*.31
   box(chamberFinish.brass,s*2.668,y,z,.094,.035,.035)
   orb(chamberFinish.brass,s*2.638,y,z,.018,.046,.046)
  }
 }
}

function terminals({box,iron},chamberFinish){
 // One main terminal per seated place. On the shallow counter the papers
 // lie to the right of the writing hand, behind the raised oak lip.
 for(const [x,y,z] of [[-1.74,wing,-2.05],[-.38,centre,-2.05],
                        [-5.67,counter,-2.98],[-4.46,counter,-2.98]]){
  box(iron,x,y+.015,z,.26,.03,.19)
  box(iron,x,y+.092,z,.065,.16,.05)
  box(iron,x,y+.223,z,.43,.265,.044,0,.17)
  if(y===counter){
   box(chamberFinish.white,x+.59,y+.009,-3.035,.224,.018,.292,-.05)
   box(iron,x+.305,y+.009,-3.054,.31,.018,.122)
   for(let i=0;i<4;i++)box(0x687074,x+.305,y+.021,-3.096+i*.028,.287,.006,.02)
  }else box(chamberFinish.white,x+.42,y+.009,-2.23,.25,.018,.32,.11)
 }
 // R-desks1: the smaller centre monitor sits forward of the papers,
 // between the paired microphone stems on the president's desk.
 box(iron,0,centre+.011,-1.944,.169,.022,.096)
 box(iron,0,centre+.07,-1.944,.041,.108,.041)
 box(iron,0,centre+.173,-1.944,.31,.173,.031,0,.146)
 box(iron,0,centre+.156,-1.919,.108,.083,.026)
}

// R-dais0: ebonised foot, bright bell shoulder and long dark stem.
// Paint the warm desk reflection and narrow window streaks into the
// turned profiles. Radius, height, colour and coverage per ring.
function turnedFitting(rings,segments,glass=false){
 const g=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),segments)
 const tint=[]
 for(let i=0;i<=segments;i++){
  const a=2*P*i/segments
  const streak=Math.max(0,Math.cos(5*a+1.35))**6
  for(const [,,color,alpha=1] of rings){
   const c=new T.Color(color).multiplyScalar(.69+.26*Math.cos(2*a)+1.85*streak)
   tint.push(c.r,c.g,c.b)
   if(glass)tint.push(Math.min(1,alpha+.39*streak))
  }
 }
 g.setAttribute('color',new T.Float32BufferAttribute(tint,glass?4:3))
 return g
}

function bellAndGlasses(obj){
 const deskBell=turnedFitting([
  [.109,0,0x151313],[.116,.012,0x282324],[.116,.044,0x312c29],
  [.108,.056,0x635951],[.092,.061,0x171516],[.091,.068,0x524840],
  [.094,.075,0xffefd8],[.082,.084,0x7b6250],[.074,.108,0x967559],
  [.069,.154,0xd4c3a9],[.061,.177,0xfaf7ef],[.043,.196,0xbac7d2],
  [.023,.203,0xfff9ec],[.027,.212,0x53463d],[.026,.221,0xffefd8],
  [.013,.235,0xb9b4ab],[.011,.244,0x27201f],[.012,.345,0x3e3330],
  [.019,.353,0x88776c],[.019,.365,0xffefd8],[.013,.391,0xd3cfc5],
  [0,.397,0xffffff]
 ],24)
 obj(deskBell,new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.24}),
  .76,centre,-1.83,1,1,1)

 // Heavy glass feet, a water line and a thin rolled rim. A single
 // transparent batch, with no background sampling or extra passes.
 const tumbler=turnedFitting([
  [.041,0,0x574633,.72],[.045,.006,0xffffff,.91],[.045,.016,0xeaf5ff,.58],
  [.045,.022,0x705543,.26],[.046,.077,0xc0d8e6,.16],[.046,.081,0xffffff,.8],
  [.046,.085,0x5b5048,.32],[.047,.118,0xf6fbff,.1],[.047,.122,0xffffff,.94],
  [.043,.122,0xffffff,.86],[.043,.081,0xe1ecf5,.11],[0,.081,0xdbeaff,.18]
 ],16,true)
 const crystal=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
 for(const [x,y,z] of [[-.74,centre,-1.81],[2.27,wing,-1.875]])
  obj(tumbler,crystal,x,y,z,1,1,1)
}

function speakingDesk({box,obj,iron},chamberFinish){
 // Sloping cheeks return from the curved front to the low paper stop.
 const cheek=new T.BoxGeometry(.024,1,.45)
 const corners=cheek.attributes.position
 for(let i=0;i<corners.count;i++)
  corners.setY(i,corners.getY(i)>0?.151+corners.getZ(i)*Math.tan(.32):0)
 cheek.computeVertexNormals()
 for(const s of [-1,1])obj(cheek,chamberFinish.edge,1.74+s*.417,wing,-2.154,1,1,1)
 box(chamberFinish.oak,1.74,wing+.112,-2.15,.813,.052,.47,0,-.32)
 box(chamberFinish.leather,1.74,wing+.139,-2.159,.785,.005,.432,0,-.32)
 box(chamberFinish.white,1.74,wing+.144,-2.161,.45,.006,.292,0,-.32)
 box(chamberFinish.edge,1.74,wing+.044,-2.38,.84,.088,.03)
 box(chamberFinish.white,2.447,wing+.004,-2.112,.224,.008,.31,-.13)
 box(iron,1.74,wing+.236,-1.989,.165,.105,.023,0,.41)
 // R-dais0: a dark inset on the left with a dim red readout.
 box(iron,1.155,wing+.006,-1.878,.174,.012,.09)
 box(0x902522,1.155,wing+.013,-1.903,.085,.003,.014)
}

function microphones({obj,orb,iron}){
 // Tall paired mics on the president's rail; smaller ones on the slope.
 // Rotate the bend inwards while keeping the bases clear of the notes.
 const socket=new T.LatheGeometry([[.034,0],[.034,.012],[.017,.017],[.012,.044],[0,.044]]
  .map(([r,h])=>new T.Vector2(r,h)),12)
 const neck=new T.TubeGeometry(new T.CubicBezierCurve3(
  new T.Vector3(),new T.Vector3(0,.6,0),
  new T.Vector3(0,.62,-.016),new T.Vector3(0,.708,-.191)),10,.008,6,false)
 for(const s of [-1,1]){
  for(const [x,y,z,k] of [[s*.318,centre+.091,-1.607,1],[1.74+s*.212,wing+.184,-1.975,.52]]){
   const yaw=s*.27
   obj(socket,iron,x,y,z,1,1,1)
   obj(neck,iron,x,y,z,1,k,k,yaw)
   orb(iron,x-.191*k*Math.sin(yaw),y+.708*k,z-.191*k*Math.cos(yaw),
    .026*k,.026*k,.05*k,yaw,.46)
  }
 }
}
