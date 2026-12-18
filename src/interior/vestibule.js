import * as T from 'three'
import {sculpture} from '../render/sculpture.js'
import {likeness} from '../assets/sculptures/portrait-model.js'

const P=Math.PI,axis=-18.5,spring=2.45
const sides=[-1,1],bays=[-22.8,axis,-14.2]
const stone=0xc6b69e,shade=0x9c9081,oak=0x482719,iron=0x392d24

// Plate 1, Den ydre Forhal (1926). +X is the court face. The two side
// doors in the text are on the end walls, not in these statue niches.
export function vestibuleScreen(g,timber,field){
 const {box,shadow}=g
 const {cream,white}=timber
 const head=new T.Shape()
 head.moveTo(-7,0)
 for(const z of bays){
  head.lineTo(z-axis-1.61,0)
  head.absellipse(z-axis,0,1.61,1.8,P,0,true)
 }
 head.lineTo(7,0);head.lineTo(7,3.25);head.lineTo(-7,3.25);head.closePath()
 cast(g,head,cream,43.865,spring,axis,1.57)
 for(const offset of [-6.45,-2.15,2.15,6.45]){
  const z=axis+offset
  shadow(44.65,z,3.8,2.55,.041)
  box(cream,44.65,spring/2,z,1.57,spring,1.08)
  for(const [m,y,h,d] of [[stone,.208,.36,.065],[shade,.404,.032,.073],
      [stone,.439,.038,.087],[shade,2.393,.025,.024],[white,2.43,.047,.046]])
   box(m,44.65,y,z,1.57+2*d,h,1.08+2*d)
 }
 for(const z of bays){
  band(g,stone,45.433,z,1.61,1.8,.185,.045)
  band(g,white,45.466,z,1.615,1.805,.048,.044)
  band(g,shade,44.16,z,1.565,1.755,.054,1.19)
  grille(g,z)
 }
 for(const side of sides){
  niche(g,timber,side)
  lanterns(g,timber,axis+side*2.15)
 }
 doorway(g,timber,field)
}

// Shape coordinates run across the partition and up; depth is along X.
function cast({obj},profile,material,x,y,z,depth){
 const geo=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false,curveSegments:20})
 obj(geo,material,x,y,z,1,1,1,P/2)
}

function band(g,m,x,z,r,h,w,d,y=spring){
 const shape=new T.Shape()
 shape.absellipse(0,0,r,h,0,P,false)
 shape.absellipse(0,0,r+w,h+w,P,0,true)
 shape.closePath()
 cast(g,shape,m,x,y,z,d)
}

function grille({box},z){
 // Shallow, dark-backed lozenges below the vault, not another open floor.
 for(const offset of [-1,0,1]){
  const u=z+offset
  box(shade,45.46,4.96,u,.065,.63,.69)
  box(0x584b3e,45.493,4.96,u,.012,.55,.61)
  for(const a of sides)for(let i=-2;i<=2;i++){
   const shift=i*.096
   box(stone,45.513+a*.009,4.96+shift,u+a*shift,.018,.036,(.551-2*Math.abs(shift))*Math.SQRT2,0,a*P/4)
  }
 }
}

function doorway(g,{brass,cream},field){
 const {box}=g
 // Stone lining steps down to the oak head, which has a higher spring.
 band(g,cream,43.98,axis,1.32,1.595,.3,.44)
 band(g,stone,44.396,axis,1.328,1.604,.075,.075)
 const casing=new T.Shape()
 casing.moveTo(-1.33,0)
 casing.absellipse(0,0,1.33,1.61,P,0,true)
 casing.lineTo(1.33,0);casing.lineTo(1.1,0);casing.lineTo(1.1,.55)
 casing.absellipse(0,.55,1.1,.888,0,P,false)
 casing.lineTo(-1.1,0);casing.closePath()
 cast(g,casing,oak,44.05,spring,axis,.25)
 const glass=new T.MeshStandardMaterial({color:0xbad1d8,emissive:0x374349,
  roughness:.2,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide})
 for(const a of sides){
  box(cream,44.2,1.24,axis+a*1.465,.44,2.48,.29)
  box(oak,44.175,1.504,axis+a*1.21,.25,2.956,.22)
  box(field,44.324,1.513,axis+a*1.216,.056,2.97,.121)
  openLeaf(g,field,brass,glass,a)
 }
 box(oak,44.185,2.983,axis,.31,.162,2.42)
 box(field,44.35,3.007,axis,.051,.056,2.45)
 fanlight(g,glass)
}

function fanlight(g,glass){
 const {obj,box}=g
 const fan=new T.Shape()
 fan.absellipse(0,0,1.1,.888,0,P,false)
 obj(new T.ShapeGeometry(fan,32),glass,44.23,3,axis,1,1,1,P/2)
 band(g,oak,44.165,axis,.662,.535,.043,.125,3)
 band(g,oak,44.141,axis,1.054,.842,.052,.167,3)
 for(let i=1;i<8;i++){
  const angle=i*P/8,y=.87*Math.sin(angle),z=1.08*Math.cos(angle)
  box(oak,44.23,3+y/2,axis+z/2,.095,.044,Math.hypot(y,z),0,-Math.atan2(y,z))
 }
 g.orb(oak,44.23,3.05,axis,.102,.164,.228)
}

// Held open toward the court, almost parallel to the jambs. Keep both
// faces finished for the return walk, and the centre free of glass.
function openLeaf({box,face},field,brass,glass,a){
 const z=axis+a*1.09
 const B=(m,u,y,w,h,d,v=0)=>box(m,44.23+u,y,z+a*v,w,h,d)
 for(const x of [.082,1.018])B(oak,x,1.475,.164,2.845,.087)
 for(const [y,h] of [[.658,1.21],[2.774,.248]])B(oak,.55,y,.772,h,.087)
 face(glass,44.78,1.956,z,.772,1.39)
 B(oak,.55,1.956,.044,1.395,.064)
 for(const b of sides){
  B(field,.55,.64,.676,.829,.029,b*.053)
  B(oak,.55,.64,.602,.74,.02,b*.073)
  B(field,.55,.64,.544,.668,.021,b*.09)
  B(brass,1.002,1.199,.068,.421,.024,b*.051)
  B(brass,1.002,1.2,.032,.292,.034,b*.13)
  for(const y of [1.054,1.346])B(brass,1.002,y,.04,.04,.081,b*.094)
  for(const y of [1.539,1.863,2.187,2.511])
   box(oak,44.78+b*.193,y,z,.405,.036,.055,0,0,-b*.324)
 }
}

function lanterns(g,{glow,brass},z){
 const {orb,box,cyl,obj}=g
 // Twin hanging shades on a projecting wrought bracket, with a crest,
 // central pendant and paired scrolls against the surrounding plaster.
 box(iron,45.484,3.682,z,.103,.75,.064)
 orb(iron,45.542,4.099,z,.054,.096,.07)
 orb(brass,45.556,3.303,z,.043,.063,.043)
 for(const a of sides){
  const u=z+a*.25
  const path=[[0,4.06],[.32,3.901],[.408,3.677],[.288,3.604],
   [.211,3.724],[.289,3.796],[.336,3.715],[.265,3.691],[.106,3.485],[0,3.32]]
  const scroll=new T.CatmullRomCurve3(path.map(([v,y])=>new T.Vector3(45.547,y,z+a*v)))
  obj(new T.TubeGeometry(scroll,44,.017,5,false),iron,0,0,0,1,1,1)
  box(iron,45.694,3.778,u,.401,.039,.037)
  orb(brass,45.894,3.778,u,.044,.058,.044)
  for(const b of sides)
   box(iron,45.894,3.59,u+b*.052,.015,.368,.015,0,0,-b*.276)
  cyl(iron,45.894,3.394,u,.143,.093,.119)
  cyl(brass,45.894,3.342,u,.135,.017)
  cyl(glow,45.894,3.187,u,.09,.296,.127)
  cyl(iron,45.894,3.036,u,.093,.024)
  orb(brass,45.894,2.994,u,.027,.039,.027)
 }
}

function niche(g,{cream,white},a){
 const z=axis+a*4.3
 const {box,shadow}=g
 // Solid back, recessed one metre behind the face. The west side is
 // flush to within 40 mm of the crossing piers.
 box(0xb9ad9b,44.035,2.146,z,.26,4.247,3.22)
 box(stone,44.205,.211,z,.115,.363,3.22)
 box(shade,44.219,.411,z,.116,.038,3.22)
 box(cream,44.186,2.43,z,.052,.054,3.22)
 for(const [m,y,h,w,d] of [[shade,.166,.271,1.115,1.064],[stone,.804,1.01,1.096,1.047],
    [white,1.346,.078,1.133,1.083],[cream,1.422,.077,1.01,.944]])
  box(m,44.902,y,z,d,h,w)
 shadow(44.963,z,2.38,2.01,.04)
 sitter(g,z,a)
}

// Plate 1: the inclined reader has one high knee and crossed hems;
// the upright figure has a long beard, spread knees and a wider folio.
// Local centimetres on the existing cap. The front faces world +X.
function sitter({box,obj},z,a){
 const leaning=a>0
 box(0xb9ab97,44.699,1.832,z,.576,.731,.762)
 box(stone,44.459,2.19,z,.117,.764,.784)
 for(const b of sides){
  box(stone,44.937,1.849,z+b*.352,.103,.785,.089)
  box(stone,44.735,2.226,z+b*.352,.524,.071,.11)
 }
 const s=sculpture((rgb,n,i,t)=>{
  const k=t*(.72+.22*n.getY(i)+.08*n.getZ(i)-.065*n.getX(i))
  rgb.push(k,k*.94,k*.85)
 })
 robes(s,leaning)
 sleeves(s,leaning)
 sitterHead(s,leaning)
 obj(s.cast(),new T.MeshStandardMaterial({vertexColors:true,roughness:.65}),
  44.82,1.461,z,.01,.01,.01,P/2)
}

function sitterHead(s,leaning){
 const x=leaning?-9:1,y=leaning?110:113,front=leaning?18:5
 likeness(s,{x,y,z:front,pitch:leaning?.46:.26,tilt:leaning?.21:-.06,
  yaw:leaning?-.16:.18,hair:'plain',aged:true,scale:1.04})
 if(!leaning)for(let i=-3;i<=3;i++){
  const u=i*2
  s.roll([[u,120,14-i*i*.21,.48],[u,113,16.3-i*i*.22,1.56],
   [u*.86,108,16,1.56],[u*.52,101+Math.abs(i),14,.41]],.89,6)
 }
}

// Side-to-side pleats fan out from the lap and collect behind the shoe.
function robes(s,leaning){
 const high=leaning?9:0
 const rows=[[6,28,21,30],[10,29,22,29],[25,26,23,25],[44,30,29,15],
  [58,31,34,11],[65,29,35,10],[70,26,31,7],[76,23,23,1],
  [84,24,21,-1],[96,29,20,0],[103,26,17,1],[108,15,13,2],[119,8,9,3]]
 s.sheet(rows.length,44,(i,j)=>{
  const [y,w,d,z]=rows[j],t=i*P/22,u=Math.sin(t),v=Math.cos(t)
  const lap=Math.exp(-(((y-64)/12)**2)),bend=leaning?Math.max(0,(y-70)/49):0
  const ridge=Math.cos(11*t+y*.066+.74*u)+.37*Math.cos(17*t-y*.09)
  const knee=Math.exp(-(((Math.abs(u)-.56)/.27)**2))
  const pleat=ridge*(y<76?2.16:1.17)
  return [u*(w+pleat*.43)-bend*8,y+lap*(knee*3-high*u),
   z+bend*bend*14+(d+pleat+lap*(9*knee-4))*v,.94+.104*ridge]
 },true)
 for(const a of sides){
  const u=leaning?a*11-6:a*18
  s.form([[0,u,48,8,14],[2,u,48,8.5,15],[5,u,46,8.4,15],
   [8,u,39,7,10],[16,u,34,6,6]],14,.94)
  for(let i=0;i<3;i++){
   const h=i*5
   s.roll([[a*25,58+h-high*a,21,.41],[a*20,53+h-high*a,35,3.2,6],
    [a*10,44+h,41,3,5],[a*4,32+h,45,1.78],[a*2,22+h,40,.4]],.91)
  }
  s.roll([[a*9,106,4,1],[a*16,103,12,3.8,5],[a*12,98,18,3.67,5],
   [a*2,92,20,2.8,4],[0,91,18,.91]],1.07,9)
 }
 if(leaning)s.roll([[27,64,23,.81],[23,53,35,5,9],[12,37,43,6,9],
  [-3,21,47,6,8],[-15,10,50,4],[-20,6,44,.7]],1.07,10)
}

function sleeves(s,leaning){
 for(const a of sides){
  if(!leaning&&a<0){
   // Plate left armrest: the loose sleeve falls outside the knee.
   s.roll([[-13,101,0,3],[-24,96,3,10],[-30,88,7,10],
    [-34,83,13,9],[-35,81,20,7],[-34,76,23,4]],1,12)
   for(let j=0;j<3;j++)s.roll([[-39,88-j*2,9+j*3,1],
    [-42,83-j,12+j*3,2],[-39,77,15+j*3,2],[-32,76,16+j*3,.5]],.91)
   s.roll([[-34,79,22,3],[-34,74,25,4],[-33,71,26,3]],1.04)
   for(let i=0;i<4;i++)s.roll([[-36+i*1.6,73,27,.87],
    [-36+i*1.6,70,28,.98],[-35+i*1.6,67,27,.52]],.96,5)
  }else handOnBook(s,a,leaning)
  const y=leaning?79:71
  s.sheet(5,9,(i,j)=>{
   const u=a>0?i/8:1-i/8,v=j/4
   return [a*23*u,y+5*u+6*v-2*Math.sin(P*u),43-18*v,j===0?.81:1.1]
  })
  s.roll([[0,y,43,1],[a*11,y+.53,43,1],[a*23,y+5,43,.9]],.78)
 }
}

function handOnBook(s,a,leaning){
  const h=leaning?8:0
  s.roll([[a*10,99,5,6],[a*21,96,7,12],[a*27,89,8,12],
   [a*30,78,14,9],[a*27,77+h*.4,23,8],[a*21,79+h*.6,31,6.1],
   [a*15,79+h,34,4]],1,12)
  for(let j=0;j<3;j++){
   const x=a*(28-j*2.7),y=81+h*.4
   s.roll([[x-a*4,y+2,24+j*2,.78],[x+a*5,y+1,23+j*2,2.04],
    [x+a*2,y-7,23+j*2,2.44],[x-a*5,y-9,24+j*2,.61]],.93)
  }
  s.roll([[a*19,79+h,32,3.1],[a*14,79+h,35,4.52],[a*10,78+h,38,3.4]],1.03)
  for(let i=0;i<4;i++){
   const x=a*(9+1.6*i)
   s.roll([[x,79+h,37,.58],[x-a,77+h,40,.93],[x-a*2,75+h,40,.51]],.96,5)
  }
}
