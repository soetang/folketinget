import {borsgade} from '../city/waterfront-plan.js'
import * as T from 'three'

const P=Math.PI

// Share the intricate wirework across all stands and riders. Each thin
// wire needs only three faces; its ends are buried in the rim or hub.
function makeKit(){
 function mesh(draw){
  const vertices=[],indices=[]
  function loft(rows,closed,cap){
   const base=vertices.length/3,n=rows[0].length
   for(const row of rows)for(const p of row)vertices.push(...p)
   for(let i=0;i<rows.length-(closed?0:1);i++){
    const a=base+i*n,b=base+((i+1)%rows.length)*n
    for(let j=0;j<n;j++){
     const k=(j+1)%n
     indices.push(a+j,a+k,b+j,b+j,a+k,b+k)
    }
   }
   if(cap){
    const end=base+(rows.length-1)*n
    for(let i=1;i<n-1;i++)indices.push(base,base+i+1,base+i,end,end+i,end+i+1)
   }
  }
  function wire(points,r,loop=false){
   const n=points.length,axis=loop?new T.Vector3(0,1,0):new T.Vector3(0,0,1)
   loft(points.map((p,i)=>{
    const dir=loop?points[(i+1)%n].clone().sub(points[(i+n-1)%n]):points[1].clone().sub(points[0])
    const u=dir.clone().cross(axis).normalize(),v=dir.cross(u).normalize()
    return Array.from({length:3},(_,j)=>{
     const t=j*2*P/3
     return p.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()
    })
   }),loop,false)
  }
  draw(wire,loft)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 const spokes=mesh(wire=>{
  // Alternating flanges, with leading and trailing pairs laced two-cross.
  for(let i=0;i<32;i++){
   const t=i*P/16,h=t+(i%4<2?1:-1)*P/4
   wire([new T.Vector3(.024*Math.cos(h),.024*Math.sin(h),i%2?.037:-.037),
         new T.Vector3(.303*Math.cos(t),.303*Math.sin(t),0)],.0021)
  }
 })
 const basket=mesh(wire=>{
  // Flared, rounded corners and a rolled lip over a diamond lattice.
  const corner=x=>Math.sign(x)*Math.sqrt(Math.abs(x))
  function hoop(f){
   return Array.from({length:16},(_,i)=>{
    const t=(i+.5)*P/8
    return new T.Vector3((.12+.03*f)*corner(Math.cos(t)),.233*f,(.15+.05*f)*corner(Math.sin(t)))
   })
  }
  const bottom=hoop(0),top=hoop(1)
  for(let i=0;i<16;i++)for(let k of [-1,1])wire([bottom[i],top[(i+k+16)%16]],.004)
  for(let f of [0,.34,.68,1])wire(hoop(f),f===1?.011:f===0?.008:.0045,true)
 })
 // A broad, upswept cantle narrowing into a low nose.
 const seat=mesh((_,loft)=>loft([
  [-.134,.014,.002,.002],[-.117,.009,.074,.025],[-.073,.003,.099,.037],
  [-.023,0,.088,.036],[.058,-.003,.042,.026],[.146,-.003,.033,.022],
  [.17,-.008,.002,.002]
 ].map(([x,y,w,h])=>Array.from({length:8},(_,i)=>[x,y+h*Math.cos(i*P/4),w*Math.sin(i*P/4)])),false,true))
 const drum=new T.CylinderGeometry(1,1,1,12).rotateX(P/2)
 return {spokes,basket,seat,drum}
}

function streetFurniture({box,orb,cyl,shadow,iron,wood},block){
 function bench(x,z,side){
  block(x,z,.67,2.12);shadow(x,z,1.55,3.35)
  for(let k of [-.79,.79]){
   for(let b of [-1,1]){
    box(iron,x+b*.204,.237,z+k,.054,.465,.071,0,0,b*.13)
    box(iron,x+b*.234,.035,z+k,.126,.07,.111)
   }
   box(iron,x,.418,z+k,.575,.056,.076)
   box(iron,x+side*.264,.668,z+k,.053,.532,.062,0,0,-side*.19)
   box(iron,x-side*.185,.543,z+k,.042,.229,.05)
   box(iron,x,.652,z+k,.469,.044,.055)
  }
  box(iron,x,.249,z,.049,.054,1.61)
  for(let j=0;j<5;j++)box(wood,x+(j-2)*.106,.468,z,.097,.045,2.09)
  for(let j=0;j<3;j++)box(wood,x+side*(.205+j*.024),.616+j*.121,z,.043,.109,2.09,0,0,-side*.19)
 }

 function litterBin(x,z){
  block(x,z,.46,.46);shadow(x,z,1.1,1.1)
  cyl(iron,x,.407,z,.196,.745,.224)
  for(let j=0;j<14;j++){
   let t=j*P/7
   box(0x38423e,x+.214*Math.sin(t),.416,z+.214*Math.cos(t),.076,.646,.022,t)
  }
  for(let y of [.103,.745,.94])cyl(iron,x,y,z,.241,.046)
  for(let k of [-1,1])box(iron,x,.846,z+k*.197,.038,.19,.04)
  cyl(iron,x,.983,z,.244,.056,.124)
 }

 for(let side of [-1,1]){
  let x=side*48
  for(let z of (side>0?[83,104,148]:[72,115,137])){
   bench(x,z,side)
   if(z!==104&&z!==115)litterBin(x,z+1.86*side)
  }
  for(let z of [65.6,107,109.6,159.4]){
   block(x,z,.24,.24);shadow(x,z,.89,.89)
   cyl(iron,x,.401,z,.107,.788,.076)
   for(let [y,r] of [[.055,.141],[.167,.116],[.709,.096],[.798,.105]])cyl(iron,x,y,z,r,.048)
   orb(iron,x,.837,z,.091,.075,.091)
  }
 }
}

export function buildCycles(geometry,{out,block}){
 const {batch,cube,sphere,shapes,obj,box,face,shade,iron}=geometry
 batch.scene=out
 // City cycles. Local X runs from rear to front axle, Z across the handlebars.
 const rubber=0x202021, nickel=0x999e9b, wire=0x606666, leather=0x673e28
 const tyre=new T.TorusGeometry(.332,.021,6,36), rim=new T.TorusGeometry(.304,.011,4,36)
 const guard=new T.TorusGeometry(.367,.017,5,24,P*.95)
 const frames=[0x243b41,0x762f32,iron,0x99ada3,0x24334c,0xc3ac85]

 function cycle(X,Z,a,id,coat=0){
  const c=Math.cos(a),s=Math.sin(a), enamel=frames[id%frames.length], saddle=id%3?rubber:leather
  function part(g,m,x,y,z,w,h,d,yaw=0,tilt=0){
   obj(g,m,X+c*x+s*z,y+(coat?.014:0),Z-s*x+c*z,w,h,d,a+yaw,0,tilt)
  }
  const slab=(...args)=>part(cube,...args)
  function rod(m,r,x,y,z,u,v,w){
   let dx=u-x,dy=v-y,dz=w-z
   slab(m,(x+u)/2,(y+v)/2,(z+w)/2,Math.hypot(dx,dy,dz)+r*.45,r,r,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
  }
  const kit=shapes.cycleKit??=makeKit()

  function wheels(){
   for(let b of [-1,1]){
    let x=b*.55
    part(tyre,rubber,x,.354,0,1,1,1)
    part(rim,nickel,x,.354,0,1,1,1)
    part(guard,wire,x,.354,0,1,1,1.8,0,b*.37+.08)
    part(kit.spokes,wire,x,.354,0,1,1,1)
    part(kit.drum,nickel,x,.354,0,.026,.026,.145)
    for(let k of [-1,1]){
     rod(wire,.008,x,.354,k*.047,x+b*.34,.49,k*.023)
    }
    slab(0xe1b24f,x+b*.19,.39,0,.062,.025,.014)
   }
  }

  function frame(){
   // Rear triangle and swept forks, one pair per bicycle.
   for(let k of [-1,1]){
    rod(enamel,.017,-.55,.354,k*.061,-.19,.8,k*.018)
    rod(enamel,.018,-.55,.354,k*.061,-.046,.304,k*.025)
    rod(enamel,.022,.55,.354,k*.061,.489,.446,k*.054)
    rod(enamel,.025,.489,.446,k*.054,.405,.731,k*.018)
   }
   rod(enamel,.035,-.046,.304,0,-.205,.844,0)
   rod(enamel,.042,.41,.717,0,.35,.933,0)
   if(id%3===0){
    // Deep swan neck with a short bracing tube.
    rod(enamel,.048,-.046,.304,0,.125,.354,0)
    rod(enamel,.048,.125,.354,0,.235,.45,0)
    rod(enamel,.048,.235,.45,0,.398,.755,0)
    rod(enamel,.026,.278,.53,0,.372,.851,0)
   }else{
    rod(enamel,.039,-.046,.304,0,.403,.743,0)
    if(id%3===1)rod(enamel,.032,-.19,.804,0,.36,.88,0)
    else{
     rod(enamel,.03,-.12,.53,0,.105,.553,0)
     rod(enamel,.03,.105,.553,0,.37,.835,0)
    }
   }
  }

  function saddleBarsAndPedals(){
   rod(nickel,.026,-.2,.83,0,-.231,.929,0)
   part(kit.seat,saddle,-.21,.944,0,1,1,1)
   rod(nickel,.025,.35,.925,0,.32,1.048,0)
   rod(nickel,.023,.32,1.048,0,.405,1.07,0)
   for(let k of [-1,1]){
    rod(nickel,.021,.405,1.07,0,.369,1.102,k*.195)
    rod(saddle,.033,.369,1.102,k*.195,.24,1.106,k*.277)
    rod(wire,.013,.38,1.09,k*.17,.309,1.076,k*.277)
    rod(iron,.015,-.55,.354,k*.063,-.711,.764,k*.071)
    rod(iron,.015,-.55,.354,k*.063,-.373,.764,k*.071)
    slab(iron,-.553,.766,k*.071,.451,.018,.018)
    let t=id*1.43, px=-.046+k*.17*Math.cos(t), py=.304+k*.17*Math.sin(t)
    rod(nickel,.018,-.046,.304,k*.088,px,py,k*.088)
    slab(rubber,px,py,k*.137,.071,.024,.105)
   }
  }

  function carrierAndLights(){
   // Sprung carrier, seat-stay bridge and a wide red lens under the lip.
   for(let x of [-.77,-.57,-.34])slab(iron,x,.766,0,.018,.018,.16)
   for(let k of [-1,1]){
    rod(iron,.013,-.34,.766,k*.071,-.19,.794,k*.022)
    rod(nickel,.009,-.77,.775,k*.043,-.397,.798,k*.043)
    rod(wire,.009,-.231,.898,0,-.282,.922,k*.058)
   }
   slab(nickel,-.397,.798,0,.01,.01,.095)
   slab(iron,-.765,.733,0,.041,.067,.137)
   slab(0xd53626,-.785,.731,0,.027,.049,.112)
   slab(nickel,-.799,.742,0,.003,.004,.085)
   rod(iron,.018,.399,.754,0,.529,.787,0)
   part(kit.drum,wire,.529,.787,0,.044,.044,.091,P/2)
   part(kit.drum,nickel,.573,.787,0,.046,.046,.013,P/2)
   part(kit.drum,0xf6e8cd,.583,.787,0,.037,.037,.014,P/2)
  }

  function rider(){
   const jeans=0x323d4a,skin=0xc28b6e
   part(sphere,jeans,-.2,1.01,0,.15,.115,.175)
   part(sphere,coat,-.103,1.273,0,.149,.346,.204,0,-.35)
   part(sphere,skin,.03,1.69,0,.109,.147,.103)
   part(sphere,iron,.012,1.786,0,.145,.087,.122)
   for(let k of [-1,1]){
    let t=id*1.43,x=-.046+k*.17*Math.cos(t),y=.304+k*.17*Math.sin(t),z=k*.137
    rod(jeans,.127,-.19,1,z,.102,.626+y*.51,z)
    rod(jeans,.101,.102,.626+y*.51,z,x-.048,y+.075,z)
    part(sphere,rubber,x,y+.06,z,.136,.047,.061)
    rod(coat,.102,-.04,1.473,k*.171,.095,1.187,k*.217)
    rod(coat,.082,.095,1.187,k*.217,.295,1.125,k*.239)
    part(sphere,skin,.31,1.126,k*.239,.057,.048,.045)
   }
  }

  face(shade,X,coat?.028:.014,Z,2.55,.76,a,-P/2)
  wheels()
  frame()
  saddleBarsAndPedals()
  carrierAndLights()
  part(kit.drum,iron,-.046,.304,.065,.112,.112,.03)
  rod(iron,.066,-.55,.364,.065,-.046,.377,.065)
  rod(wire,.012,-.55,.329,.065,-.046,.207,.065)
  if(!coat)rod(iron,.017,-.19,.328,0,-.31,.011,-.23)
  else rider()
  if(id%4!==1){
   const m=id%4===0?0x916a45:iron
   slab(m,.58,.855,0,.249,.018,.309)
   part(kit.basket,m,.58,.855,0,1,1,1)
   for(let k of [-1,1]){
    rod(wire,.013,.55,.354,k*.067,.65,.855,k*.119)
    rod(iron,.012,.35,.93,0,.462,.934,k*.122)
   }
  }
 }

 // Børsgade cycle lanes, just inside the two kerbs.
 for(let [x,s,id,coat] of [[-36,1,12,0xb07638],[44,1,13,0x405e60],[6,-1,14,0x84443a],[-51,-1,15,0x343b46]]){
  ride(x,s,id,coat)
 }

 function ride(station,side,id,coat){
  const i=borsgade.findIndex(([u])=>u>=station)
  const [a,b]=borsgade[i-1],[c,d]=borsgade[i]
  const length=Math.hypot(c-a,d-b),u=(c-a)/length,v=(d-b)/length
  const x=station-side*3.93*v,z=b+(station-a)*v/u+side*3.93*u
  cycle(x,z,Math.atan2(-side*v,side*u),id,coat)
  block(x,z,1.86*u+.57*Math.abs(v),1.86*Math.abs(v)+.57*u)
 }
 // Galvanised bicycle stands with occasional vacant spaces.
 for(let [side,z,slots] of [[1,69,[0,1,-1,2]],[-1,93,[3,-1,4]],[1,131,[5,6,7]],[-1,155,[8,9,-1,10]]]){
  let x=side*48
  block(x,z,2.12,slots.length*.96)
  slots.forEach((id,i)=>{
   let p=z+(i-(slots.length-1)/2)*.96
   for(let b of [-1,1]){
    box(wire,x+b*.36,.365,p+.366,.041,.73,.041)
    box(iron,x+b*.36,.026,p+.366,.135,.052,.135)
   }
   box(wire,x,.73,p+.366,.76,.045,.045)
   if(id>=0)cycle(x,p,side*(.28+.07*(id%3))+(side<0?P:0),id)
  })
 }
 streetFurniture(geometry,block)
}
