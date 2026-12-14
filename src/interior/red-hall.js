import {corridorFloor} from './red-floor.js'
import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'
import {redX,redZ,redYaw,redFloor} from '../navigation/red-route.js'

const P=Math.PI

function chairShell(){
 // One swept shell: curled seat lip, pinched waist, flared back with
 // a warm white outer skin. The inner upholstery fades to a pale rim.
 const pos=[],rgb=[],idx=[]
 const rows=[[.403,-.217,.195],[.448,-.202,.225],[.456,-.13,.236],[.431,.115,.219],
  [.46,.18,.172],[.537,.201,.132],[.632,.218,.153],[.772,.242,.226],[.827,.252,.217],[.847,.254,.185]]
 const upholstery=(i,j)=>j===0||j===6||i===0||i===9?0xeee7d7:0x88996e
 for(const [i,[y,z,w]] of rows.entries())for(let j=0;j<=6;j++){
  const u=(j-3)/3,q=u*u
  pos.push(w*u,y+(i<5?.026:.012)*q,z-(i<4?.019:.049)*q)
  rgb.push(...new T.Color(upholstery(i,j)).toArray())
  const n=i*7+j
  if(i&&j)idx.push(n-8,n-1,n,n-8,n,n-7)
 }
 return tintedSurface(pos,rgb,idx)
}

// An illustrative gruppeværelse. The perimeter tables, pressed shell seats,
// pale panelling and ring fixtures draw on several rooms, not one tenancy.
function furnishRedRoom({box,face,obj,paint,cyl},Y){
 const X=6.48,Z=19,sage=0x84978e,white=0xfaf7ec,cream=0xe6e1d7,ink=0x363434
 const steel=new T.MeshStandardMaterial({color:0xb8b3a5,metalness:.37,roughness:.36})
 const lamp=new T.MeshBasicMaterial({color:0xffefbf,toneMapped:false})
 const b=(m,x,y,z,...args)=>box(m,X+x,Y+y,Z+z,...args)
 const seats=[]
 for(const s of [-1,1]){
  for(let i=0;i<8;i++)seats.push([s*2.08,(i-3.5)*.66,s*P/2])
  for(let i=0;i<4;i++)seats.push([(i-1.5)*.8,s*3.66,s>0?0:P])
 }

 function roomCarpet(){
  // Model the light on the pile once, including mullion breaks, table
  // occlusion and individual contact shadows. No shadow or light passes.
  const carpet=paint(768,1152,c=>{
   c.translate(384,576);c.scale(96,96)
   c.fillStyle='#77777b';c.fillRect(-4,-6,8,12)
   c.beginPath()
   for(let i=-40;i<=40;i++)for(const s of [-1,1]){
    c.moveTo(-4,i*.25-4*s);c.lineTo(4,i*.25+4*s)
   }
   c.lineWidth=.024;c.strokeStyle='#5e606745';c.stroke()
   c.lineWidth=.008;c.strokeStyle='#ded9cc58';c.stroke()
   function pool(x,z,w,d,color){
    c.save();c.translate(x,z);c.scale(w,d)
    const g=c.createRadialGradient(0,0,.1,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,'transparent')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   for(const z of [-4,0,4]){
    pool(3.8,z,3.8,2.1,'#e1f3ff98')
    c.save();c.translate(4,z);c.transform(-1,.24,0,1,0,0)
    const g=c.createLinearGradient(0,0,3.2,0)
    g.addColorStop(0,'#fffbea18');g.addColorStop(.4,'#fffbe966');g.addColorStop(1,'#fffbe900')
    c.fillStyle=g
    for(let i=0;i<4;i++)c.fillRect(.53,-1.05+i*.53,2.68,.49)
    c.restore()
   }
   for(const s of [-1,1]){
    pool(s*4,0,.45,10,'#191a2450');pool(0,s*6,7,.55,'#191a2450')
    for(let i=-3;i<=3;i++)pool(1.47*s,i*.92,1.08,1.28,'#18162064')
    pool(0,s*3,2.9,1,'#18162099')
   }
   for(const [x,z] of seats)pool(x-.055,z+.04,.49,.5,'#141424a8')
  })
  carpet.anisotropy=4
  face(new T.MeshStandardMaterial({map:carpet,roughness:1}),X,Y,Z,8,12,0,-P/2)
 }

 function windowWall(){
  // Deep window reveals, small panes and a hazy roofline beyond the glass.
  const glass=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,320,c=>{
   const g=c.createLinearGradient(0,0,0,320)
   g.addColorStop(0,'#bfdff9');g.addColorStop(.6,'#fffdf4');g.addColorStop(1,'#e1edf0')
   c.fillStyle=g;c.fillRect(0,0,256,320)
   for(let j=0;j<5;j++){
    const x=j*58-10,y=245+Math.sin(j*4)*10
    c.fillStyle='#d2dcde';c.fillRect(x,y,58,100)
    c.fillStyle=j%2?'#b9cbca':'#cad3d9'
    c.fillRect(x,y,58,11);c.fillRect(x+6,y-5,4,7)
    for(let i=0;i<5;i++)for(let k=0;k<4;k++)c.fillRect(x+5+i*11,y+17+k*14,4,8)
   }
  })})
  const windows=[-4,0,4]
  for(const z of [-6,-2,2,6]){
   const end=Math.abs(z)===6
   b(sage,4.3,2.21,end?z*.925:z,.6,2.78,end?.9:1.8)
  }
  b(cream,4.3,.41,0,.6,.82,12)
  b(sage,4.3,3.9,0,.6,.6,12)
  for(const z of windows)casement(glass,z)
 }

 function casement(glass,z){
  face(glass,X+4.54,Y+2.21,Z+z,2.22,2.8,-P/2)
  b(white,4.21,.817,z,.66,.068,2.38)
  for(const s of [-1,1]){
   b(white,4.26,2.21,z+s*1.082,.56,2.78,.045)
   b(white,3.975,2.22,z+s*1.14,.067,2.9,.105)
  }
  b(white,3.975,3.62,z,.067,.11,2.4)
  for(let i=-2;i<=2;i++)b(white,4.48,2.21,z+i*.527,.094,2.76,i===0?.084:.034)
  for(let i=0;i<=6;i++)b(white,4.465,.86+i*.45,z,.069,i%4===0?.078:.034,2.13)
  // Recessed radiator under the sill.
  b(cream,3.95,.44,z,.08,.56,1.95)
  for(let i=-10;i<=10;i++)b(white,3.905,.44,z+i*.09,.024,.52,.057)
 }

 function panelling(){
  for(const s of [-1,1]){
   b(sage,0,2.1,s*6.08,8.05,4.2,.16)
   b(cream,0,.52,s*5.985,8,1.04,.05)
   for(const [y,h,d] of [[.08,.16,.09],[.95,.042,.078],[1.025,.062,.105],[4.04,.06,.095],[4.14,.115,.18]]){
    b(white,0,y,s*(6-d/2),8,h,d)
   }
   for(const y of [.23,.86])b(white,0,y,s*5.949,7.88,.038,.03)
   for(let i=-3;i<=3;i++)b(white,i*1.28,.545,s*5.949,.046,.64,.03)
  }
  for(const z of [-2,2]){
   b(cream,3.974,.52,z,.06,1.04,1.68)
   b(white,3.956,1.024,z,.1,.064,1.68)
  }
  b(white,3.93,4.12,0,.14,.15,12)
  b(white,3.95,.08,0,.1,.16,12)
 }

 function seascapes(){
  // Two original graphic seascapes: shifting shoals and triangular sails.
  for(const s of [-1,1]){
   const art=paint(512,256,c=>{
    c.fillStyle=s>0?'#b9cdce':'#ecc8a1';c.fillRect(0,0,512,256)
    c.fillStyle='#ed794a';c.beginPath();c.arc(256+115*s,87,42,0,2*P);c.fill()
    const colors=['#829c9a','#46787c','#345569','#193647','#bb6c3e','#23303a']
    colors.forEach((color,i)=>{
     c.fillStyle=color;c.beginPath();c.moveTo(0,256)
     for(let j=0;j<=12;j++)c.lineTo(j*43,126+i*20+14*Math.sin(i+s*j*.69))
     c.lineTo(512,256);c.fill()
    })
    for(const [x,y,h] of [[222-s*32,173,124],[328-s*72,146,69],[166+s*20,154,47]]){
     c.fillStyle='#fff4d8';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h)
     c.lineTo(x-h*.33,y-4);c.fill()
     c.fillRect(x+4,y-h,h*.017,h);c.fillRect(x-h*.36,y+5,h*.51,3)
    }
   })
   b(ink,0,2.38,s*5.961,3.73,1.93,.085)
   b(cream,0,2.38,s*5.91,3.66,1.86,.022)
   face(new T.MeshStandardMaterial({map:art}),X,Y+2.38,Z+s*5.89,3.46,1.73,s>0?P:0)
  }
 }

 function ringLights(){
  // Shallow upturned bowls on suspended brushed-metal rings.
  const ring=new T.TorusGeometry(.56,.017,5,36)
  const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,3,64,64,64)
   g.addColorStop(0,'#fff4cdff');g.addColorStop(.53,'#ffdea68c');g.addColorStop(1,'#ffdea600')
   c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
  for(const z of [-2,2]){
   face(wash,X,Y+4.19,Z+z,3.7,3.7,0,P/2)
   obj(ring,steel,X,Y+3.65,Z+z,1,1,1,0,P/2)
   for(let i=0;i<6;i++){
    const a=i*P/3,x=Math.sin(a),v=Math.cos(a)
    if(i%2===0)b(steel,x*.54,3.925,z+v*.54,.017,.55,.017)
    b(steel,x*.66,3.65,z+v*.66,.033,.031,.27,a)
    cyl(cream,X+x*.84,Y+3.69,Z+z+v*.84,.092,.127,.22)
    cyl(lamp,X+x*.84,Y+3.77,Z+z+v*.84,.221,.042)
   }
  }
 }

 function meetingTables(){
  // Joined 74 cm high tables, with a 2.2 by 5.28 m opening.
  const oak=new T.MeshStandardMaterial({color:0xe9b77d,roughness:.48,map:paint(384,128,c=>{
   c.fillStyle='#fff7e8';c.fillRect(0,0,384,128)
   for(let i=0;i<132;i++){
    c.strokeStyle=i%3?'#8f592820':'#ffffff81';c.beginPath()
    for(let j=0;j<=384;j+=12)c.lineTo(j,i+Math.sin(j*.032+i*.08)*1.6)
    c.stroke()
   }
  })})
  const leg=new T.CylinderGeometry(1,1,1,7)
  function desk(x,z,w,a){
   b(oak,x,.719,z,w-.006,.042,.72,a)
   b(ink,x,.667,z,w-.16,.062,.08,a)
   for(const i of [-1,1])for(const j of [-1,1]){
    const u=i*(w/2-.117),v=j*.245
    obj(leg,steel,X+x+u*Math.cos(a)+v*Math.sin(a),Y+.35,Z+z-u*Math.sin(a)+v*Math.cos(a),.024,.7,.024)
   }
  }
  for(const s of [-1,1]){
   for(const z of [-1.76,0,1.76])desk(s*1.46,z,1.76,P/2)
   for(const x of [-.91,.91])desk(x,s*3,1.82,0)
  }
  return leg
 }

 function seating(leg){
  const shell=chairShell()
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
  const outer=new T.MeshStandardMaterial({side:T.BackSide,color:white})
  const agenda=new T.MeshStandardMaterial({map:paint(256,352,c=>{
   c.fillStyle='#fffdf6';c.fillRect(0,0,256,352)
   c.fillStyle='#824838';c.fillRect(21,24,214,5)
   c.fillStyle='#30373b';c.font='bold 30px Georgia';c.fillText('Gruppemøde',20,73)
   c.font='18px sans-serif';c.fillText('DAGSORDEN',22,109)
   ;['Lovforslag','Udvalgsarbejde','Afstemninger','Eventuelt'].forEach((item,i)=>{
    c.fillText((i+1)+'.  '+item,22,157+i*41);c.fillRect(22,166+i*41,208,1)
   })
  })})
  for(const [i,[x,z,a]] of seats.entries()){
   const sn=Math.sin(a),cs=Math.cos(a)
   const at=(u,v)=>[X+x+u*cs+v*sn,Z+z-u*sn+v*cs]
   const yaw=a+.07*Math.sin(7*i)
   obj(shell,fabric,X+x,Y,Z+z,1,1,1,yaw)
   obj(shell,outer,X+x,Y,Z+z,1,1,1,yaw)
   for(const v of [-1,1]){
    const [px,pz]=at(0,.125*v)
    box(steel,px,Y+.43,pz,.363,.04,.055,a)
   }
   for(const u of [-1,1])for(const v of [-1,1]){
    const [px,pz]=at(.178*u,.16*v)
    obj(leg,steel,px,Y+.219,pz,.012,.444,.012,a,-v*.14,u*.104)
   }
   if(i%3!==1){
    const [px,pz]=at(-.04,-.56)
    box(i%2?ink:0x8c4c39,px,Y+.745,pz,.265,.01,.351,a)
    box(white,px,Y+.755,pz,.217,.011,.296,a+.073)
    face(agenda,px,Y+.764,pz,.217,.296,a+.073,-P/2)
    const [qx,qz]=at(.147,-.52)
    box(ink,qx,Y+.747,qz,.011,.014,.15,a-.12)
   }
   if(i%2===0){
    const [px,pz]=at(.197,-.824)
    cyl(ink,px,Y+.755,pz,.086,.031,.069,12)
    cyl(steel,px,Y+.774,pz,.036,.008,.036,12)
   }
  }
 }

 roomCarpet()
 const ceiling=new T.MeshStandardMaterial({color:white,emissive:0x74706b})
 b(ceiling,0,4.27,0,8,.14,12)
 windowWall()
 panelling()
 seascapes()
 ringLights()
 const leg=meetingTables()
 seating(leg)
}

// The two faces of each opening share a deep unbroken plaster return.
// Grade into the throat, keeping the bright arris on both approaches.
function archLining(points){
 const pos=[],rgb=[],idx=[]
 const bands=[[-.4,1],[-.32,.73],[0,.44],[.32,.73],[.4,1]]
 for(const [i,[x,y]] of points.entries())for(const [j,[z,tone]] of bands.entries()){
  const n=pos.length/3,shade=tone*(1-.12*y/3.66)
  pos.push(x,y,z);rgb.push(shade,shade,shade)
  if(i&&j)idx.push(n-6,n-1,n,n-6,n,n-5)
 }
 return tintedSurface(pos,rgb,idx)
}

function positionCorridor(redHall,batch){
 const corridor=new T.Group()
 corridor.position.set(redX,0,redZ)
 corridor.rotation.y=redYaw
 // Keep the hemisphere vertical. Both directional lights and their
 // targets rotate with the room so their local directions stay fixed.
 redHall.add(corridor,new T.HemisphereLight(0xfffaf4,0xffe0c3,1.8))
 batch.scene=corridor
 const key=new T.DirectionalLight(0xe4f1ff,1.35),fill=new T.DirectionalLight(0xffe6c6,.55)
 key.position.set(8,10,-5);fill.position.set(-6,4,3)
 corridor.add(key,key.target,fill,fill.target)
}

// Den Røde Gang, 2. sal. The red plaster, low arches, runners and
// bowl lights follow published views. Bay count, dimensions and the
// example room's position are illustrative.
export function buildRedHall(geometry,{plaque}){
 const {batch,mat,obj,flush,box,face,cyl,paint,shadow}=geometry
 const redHall=new T.Scene()
 const previous=batch.scene,Y=redFloor,H=4.2
 positionCorridor(redHall,batch)
 const ivory=0xf5ebdf,white=0xfff8ec,putty=0xcfc1ae,edge=0xa59380
 const bronze=0x805930,brass=0xc99955,walnut=0x734424,both=[-1,1]
 // Light rises towards the cornice. A darker fillet follows the
 // projecting cap of the woodwork, even on the sunlit side.
 const red=new T.MeshStandardMaterial({map:paint(128,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#743627'],[.08,'#ae5036'],[.23,'#b6553d'],[.57,'#99412d'],[.73,'#893b28'],[.76,'#59291f'],[1,'#763125']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,128,256)
  for(let i=0;i<3200;i++){
   c.fillStyle=i%2?'#ffcdab0c':'#41150b0d'
   c.fillRect(64+64*Math.sin(i*13.8),128+128*Math.sin(i*1.27),1,1)
  }
  // The door casing and the arch return shade opposite edges of each field.
  const shade=c.createLinearGradient(0,0,128,0)
  shade.addColorStop(0,'#35170f61');shade.addColorStop(.42,'#35170f00')
  shade.addColorStop(.58,'#35170f00');shade.addColorStop(1,'#35170f61')
  c.fillStyle=shade;c.fillRect(0,0,128,256)
 })})
 // A local wall elevation: u runs along the face, v into the room.
 function wall(x,z,r){
  const a=Math.cos(r),b=Math.sin(r)
  return (m,u,y,v,w,h,d)=>box(m,x+a*u+b*v,Y+y,z-b*u+a*v,w,h,d,r)
 }
 function rail(B,u,w){
  B(ivory,u,.515,.019,w,1.03,.04)
  for(const [y,h,d,m] of [[.06,.12,.086,ivory],[.133,.026,.097,white],[.158,.024,.064,putty],
    [.907,.026,.057,putty],[.939,.043,.073,ivory],[.968,.016,.083,edge],[1.008,.067,.095,white]])
   B(m,u,y,d/2,w,h,d)
  const n=Math.max(1,Math.round(w/1.18)),pitch=w/n
  for(let i=0;i<n;i++){
   const p=u+(i+.5-n/2)*pitch
   B(putty,p,.536,.04,pitch-.145,.549,.008)
   B(ivory,p,.536,.044,pitch-.207,.488,.011)
   for(const s of both){
    B(white,p+s*(pitch-.174)/2,.536,.055,.029,.536,.029)
    B(white,p,.536+s*.253,.055,pitch-.2,.03,.029)
   }
  }
 }
 function cornice(B,w){
  for(const [y,h,d,m] of [[4.037,.028,.052,putty],[4.074,.046,.078,white],[4.116,.046,.119,ivory],[4.17,.064,.186,white]])
   B(m,0,y,d/2,w,h,d)
 }
 function casing(B,wallFace=0){
  // Stack each moulding on the last so each strip of the reveal has
  // one finish. The plinth takes the full depth below the jamb.
  const plinth=.23
  let back=wallFace
  for(const [w,d,m] of [[.173,.024,edge],[.162,.041,ivory],[.128,.056,white],[.105,.06,putty],[.082,.078,ivory],[.026,.082,white]]){
   const v=(back+d)/2,depth=d-back
   for(const s of both)B(m,s*(1+w/2),(plinth+2.85+w)/2,v,w,2.85+w-plinth,depth)
   B(m,0,2.85+w/2,v,2,w,depth)
   back=d
  }
  for(const s of both)B(ivory,1.09*s,plinth/2,(wallFace+.112)/2,.18,plinth,.112-wallFace)
 }
 // Each open leaf folds back over the dado inside the meeting room.
 function leaves(B,open=false){
  for(const s of both){
   const u=s*(open?1.54:.5),v=open?.174:-.086
   B(ivory,u,1.422,v,.988,2.826,.058)
   for(const [y,h] of [[.493,.71],[1.218,.428],[2.124,1.126]]){
    B(edge,u,y,v+.03,.768,h,.008)
    B(putty,u,y,v+.035,.722,h-.046,.007)
    B(ivory,u,y,v+.04,.648,h-.12,.015)
    for(const k of both){
     B(white,u+k*.37,y,v+.046,.027,h,.028)
     B(white,u,y+k*(h-.026)/2,v+.046,.714,.026,.028)
    }
   }
   const handle=u+s*(open?.417:-.417)
   B(bronze,handle,1.04,v+.04,.071,.239,.027)
   B(brass,handle,1.088,v+.077,.043,.044,.094)
   B(brass,handle+s*(open?-.066:.066),1.088,v+.129,.163,.034,.032)
  }
 }
 const lintel=red.clone()
 lintel.map=red.map.clone();lintel.map.repeat.y=1.35/H;lintel.map.offset.y=2.85/H
 function bay(B,w,open=false){
  for(const s of both){
   B(red,s*(w+2)/4,H/2,-.24,w/2-1,H,.48)
   rail(B,s*(w+2.34)/4,w/2-1.17)
   B(putty,s*1.022,1.426,-.24,.046,2.852,.482)
  }
  B(lintel,0,3.525,-.24,2,1.35,.48)
  B(putty,0,2.869,-.24,2,.04,.48)
  casing(B)
  if(!open){
   B(edge,0,1.425,-.15,2,2.85,.04)
   B(walnut,0,-.013,-.07,2,.034,.16)
   leaves(B)
  }
 }

 function corridorFinishes(){
  corridorFloor(geometry,Y)
  face(ivory,0,Y+H,20,4,32,0,P/2)
  for(const s of both){
   box(walnut,s*1.865,Y+.003,20,.022,.006,32)
   cornice(wall(2*s,20,-s*P/2),32)
  }
 }

 function arches(){
  // Elongated elliptical soffit, with panelled returns on both faces.
  const arch=new T.Shape()
  const points=[[-1.78,0]]
  for(let i=0;i<=28;i++)points.push([-1.78*Math.cos(P*i/28),2.65+1.01*Math.sin(P*i/28)])
  points.push([1.78,0])
  arch.moveTo(-2,0)
  for(const [x,y] of points)arch.lineTo(x,y)
  arch.lineTo(2,0);arch.lineTo(2,H);arch.lineTo(-2,H);arch.closePath()
  const front=new T.ShapeGeometry(arch)
  const soffit=archLining(points)
  const lime=new T.MeshStandardMaterial({color:ivory,vertexColors:true})
  for(const z of [10,15.5,22.5,28]){
   obj(front,ivory,0,Y,z+.4,1,1,1)
   obj(front,ivory,0,Y,z-.4,1,1,1,P)
   obj(soffit,lime,0,Y,z,1,1,1)
   for(const s of both){
    rail(wall(s*1.78,z,-s*P/2),0,.8)
    for(const k of both){
     const B=wall(s*1.89,z+.4*k,k===1?0:P)
     B(ivory,0,.51,.023,.22,1.02,.049)
     B(white,-s*k*.0475,1.008,.0475,.315,.067,.095)
     // Carry the cap and stepped plinth around the exposed arris.
     for(const [y,h,d,m] of [[.06,.12,.086,ivory],[.133,.026,.097,white],
       [.158,.024,.064,putty],[.907,.026,.057,putty],[.939,.043,.073,ivory],[.968,.016,.083,edge]])
      B(m,-s*k*d/2,y,d/2,.22+d,h,d)
    }
    shadow(1.79*s,z,.94,1.94,Y+.022)
   }
  }
 }

 function corridorBays(){
  // Benches and original painted studies occupy the recessed bays.
  function recess(z,i){
   const back=wall(-2.8,z,P/2)
   back(red,0,H/2,-.12,5.5,H,.24)
   rail(back,0,5.5)
   for(const s of both){
    const side=wall(-2.4,z+s*2.35,s<0?0:P)
    side(ivory,0,H/2,-.2,.8,H,.4)
    rail(side,0,.8)
   }
   back(ivory,0,3.9,.4,4.7,.6,.8)
   back(white,0,3.608,.4,4.71,.075,.857)
   back(bronze,0,2.117,.045,1.27,1.488,.096)
   back(brass,0,2.117,.098,1.216,1.434,.034)
   back(walnut,0,2.117,.118,1.133,1.349,.018)
   face(mat('art'+i),-2.666,Y+2.117,z,1.09,1.294,P/2)
   back(walnut,0,.396,.392,1.9,.085,.51)
   back(0x363333,0,.47,.397,1.86,.075,.49)
   back(walnut,0,.953,.163,1.89,.1,.07)
   for(let j=-7;j<=7;j++)back(walnut,j*.118,.71,.164,.073,.438,.046)
   for(const k of both){
    for(const v of [.17,.606]){
     back(walnut,.899*k,.319,v,.049,.638,.049)
     shadow(-2.8+v,z-.899*k,.26,.29,Y+.009)
    }
    back(walnut,.899*k,.661,.389,.072,.062,.5)
   }
   shadow(-2.409,z,1.32,2.97,Y+.011)
  }
  const bays=[[4,10],[10,15.5],[15.5,22.5],[22.5,28],[28,36]]
  for(const [i,[a,b]] of bays.entries()){
   const z=(a+b)/2
   bay(wall(2,z,-P/2),b-a,i===2)
   if(i===1||i===3)recess(z,i)
   else bay(wall(-2,z,P/2),b-a,i===4)
  }
 }

 function meetingRoomEntrance(){
  // Approximate historical scale: 3.37 m clear at the arch skirting,
  // 8 m to the room's window wall. The wider bays are interpretive.
  const room=wall(2.48,19,P/2)
  for(const s of both){
   room(0x84978e,s*3.5,H/2,.006,5,H,.014)
   rail(room,s*3.585,4.83)
  }
  room(0x84978e,0,3.525,.006,2,1.35,.014)
  cornice(room,12)
  casing(room,.013);leaves(room,true)
  box(0xb78a58,2.24,Y-.005,19,.49,.032,2)
  for(const x of [2.023,2.457])box(brass,x,Y+.013,19,.023,.007,2)
  for(const s of both)box(ivory,2.137,Y+1.425,19+s*.992,.041,2.85,.035)
 }

 function endWalls(){
  const ret=wall(0,36,P)
  bay(ret,4);cornice(ret,4)
  plaque('TRAPPE',-1.98,Y+3.33,32,2.14,P/2)
  const end=wall(0,4,0)
  end(red,0,H/2,-.15,4,H,.3)
  cornice(end,4)
  for(const s of both)rail(end,s*1.54,.92)
  fanlight(end)
 }

 // In the axial view a pale fan stands out against a dark head;
 // the smaller divided light is visible farther back through the frame.
 function fanlight(end){
  const dark=0x422a22,sash=0x425263
  const daylight=new T.MeshBasicMaterial({color:new T.Color(1.39,1.94,2.8)})
  const arc=(g,m,z)=>obj(g,m,0,Y+2.57,z,1,.87,1)
  arc(new T.CircleGeometry(1.03,40,0,P),dark,4.028)
  for(const [inner,outer,z] of [[.22,.275,4.069],[.69,.738,4.072],[1.01,1.13,4.076]])
   arc(new T.RingGeometry(inner,outer,40,1,0,P),white,z)
  for(let i=1;i<8;i++){
   const t=i*P/8,x=Math.cos(t),y=.87*Math.sin(t)
   box(white,.625*x,Y+2.57+.625*y,4.066,.79*Math.hypot(x,y),.042,.059,0,0,Math.atan2(y,x))
  }
  end(ivory,0,2.57,.097,2.31,.123,.216)
  end(white,0,2.516,.126,2.29,.041,.271)
  end(dark,0,1.26,.025,2.14,2.52,.045)
  end(daylight,0,1.39,.058,1.48,2.04,.018)
  for(const s of both){
   end(sash,s*.758,1.39,.079,.089,2.16,.058)
   end(ivory,s*1.078,1.26,.127,.106,2.52,.26)
   end(putty,s*.985,1.26,.116,.085,2.52,.23)
  }
  end(sash,0,1.39,.096,.078,2.06,.058)
  for(const y of [.38,1.48,2.408])end(sash,0,y,.098,1.54,.086,.073)
  end(ivory,0,.172,.131,2.14,.344,.268)
  end(white,0,.344,.145,2.23,.063,.301)
 }

 function corridorLighting(){
  const haze=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#fff6dc');g.addColorStop(.52,'#fff8e487');g.addColorStop(1,'#fffde900')
   c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const glow=opacity=>new T.MeshBasicMaterial({map:haze,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})
  const spill=glow(.26),pool=glow(.67)
  face(spill,0,Y+.027,6.39,3.83,4.76,0,-P/2)
  face(spill,1.06,Y+.026,19,3.97,1.86,0,-P/2)
  // Shallow dishes on double metal hoops. A baked light pool on the
  // ceiling avoids a row of dynamic point lights.
  const ring=new T.TorusGeometry(.541,.012,6,36)
  const opal=new T.MeshBasicMaterial({color:new T.Color(2.4,1.93,1.33)})
  for(const z of [7,12.75,19,25.25,30.2,33.96]){
   face(pool,0,Y+H-.007,z,3.95,3.6,0,P/2)
   cyl(bronze,0,Y+4.153,z,.111,.084,.173)
   cyl(brass,0,Y+3.887,z,.017,.472)
   for(const y of [3.632,3.692])obj(ring,bronze,0,Y+y,z,1,1,1,0,P/2)
   for(let j=0;j<4;j++){
    const t=P*j/2,x=.804*Math.cos(t),u=.804*Math.sin(t)
    box(brass,x/2,Y+3.661,z+u/2,.8,.024,.024,-t)
    cyl(bronze,x,Y+3.704,z+u,.079,.077,.119)
    cyl(putty,x,Y+3.79,z+u,.111,.124,.284,24)
    cyl(opal,x,Y+3.866,z+u,.286,.034,.268,24)
    face(pool,x,Y+4.189,z+u,1.43,1.43,0,P/2)
   }
  }
 }

 corridorFinishes()
 arches()
 corridorBays()
 meetingRoomEntrance()
 endWalls()
 corridorLighting()
 furnishRedRoom(geometry,Y)
 flush()
 batch.scene=previous
 return redHall
}
