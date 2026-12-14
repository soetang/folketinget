import * as T from 'three'
import {tintedSurface} from '../render/mesh-surface.js'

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

// Small stone studies of the seated silhouettes in plate 1. The left
// leans over its lap; the other sits upright with an open folio.
function sitter({box,orb,obj},z,a){
 const marble=0xe0d6c6,fold=0xb9ab97
 const left=a>0
 const x=left?44.955:44.842
 const head=z-a*(left?.121:.029)
 box(fold,44.699,1.832,z,.576,.731,.762)
 box(stone,44.459,2.19,z,.117,.764,.784)
 for(const b of sides){
  box(stone,44.937,1.849,z+b*.352,.103,.785,.089)
  box(stone,44.735,2.226,z+b*.352,.524,.071,.11)
  orb(marble,45.332,1.512,z+b*.151,.175,.064,.091)
 }
 drapery(obj,marble,x,z)
 orb(marble,x,2.697,head,.134,.172,.127,0,0,left?-.43:-.19)
 orb(fold,x-.045,2.773,head,.135,.123,.14)
 orb(marble,x+.127,2.68,head,.031,.04,.027)
 for(const b of sides){
  orb(marble,x-.011,2.362,z+b*.309,.126,.254,.112,0,-b*.16,.28)
  orb(marble,x+.17,2.236,z+b*.231,.227,.081,.099,-b*.42,0,.11)
  orb(marble,x+.327,2.244,z+b*.157,.087,.058,.069)
  if(!left)box(stone,45.133,2.236,z+b*.128,.23,.041,.262,-b*.21,0,.18)
 }
}

function drapery(obj,marble,x,z){
 // Pleats travel over the knees and narrow at the waist.
 const rings=[[1.535,45.119,.235,.358],[1.68,45.128,.221,.329],
  [1.961,45.074,.304,.372],[2.075,45.016,.366,.36],[2.16,44.921,.346,.317],
  [2.208,44.791,.225,.261],[2.496,x-.089,.224,.351],[2.58,x-.083,.171,.236],
  [2.636,x-.057,.126,.118]]
 const points=[],indices=[]
 for(const [y,c,depth,width] of rings){
  const start=points.length/3
  for(let i=0;i<48;i++){
   const t=i*P/24,f=1+.069*Math.sin(10*t+y*4)+.04*Math.cos(6*t+y)
   points.push(c+depth*f*Math.cos(t),y,z+width*f*Math.sin(t))
   const j=start+i,k=start+(i+1)%48
   if(start)indices.push(j-48,j,k,k,k-48,j-48)
  }
 }
 const robe=tintedSurface(points,null,indices)
 obj(robe,marble,0,0,0,1,1,1)
}
