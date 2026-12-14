import {galleryReturn} from './plaster.js'
import * as T from 'three'

// Rear 2013, Google turn: shallow loggias outside the last two shafts.
// Compress the reveals into the 16 cm between the pier face and the
// visitor route. Even the back of the lining stops at 10.04 (walk 10.27).
export function buildEndBoxes(geometry,finish,spindle){
 const {obj,box}=geometry
 const {cream,white,oak}=finish
 const wall=new T.Shape()
 wall.moveTo(-1.45,5.12);wall.lineTo(1.45,5.12)
 wall.lineTo(1.45,11.97);wall.lineTo(-1.45,11.97);wall.closePath()
 const opening=new T.Path()
 opening.moveTo(-.56,5.77);opening.lineTo(-.56,7.52)
 opening.absellipse(0,7.52,.56,.395,Math.PI,0,true)
 opening.lineTo(.56,5.77);opening.closePath()
 wall.holes.push(opening)
 const panel=new T.ExtrudeGeometry(wall,{depth:.125,bevelEnabled:false})
 const trim=archivolt(),cast=galleryReturn(obj,cream)
 for(const s of [-1,1]){
  const x=s*11.55
  // Return the base over the oak cap. The face above it masks the end
  // aisle from the chamber but remains flush on the visitor side.
  box(oak,x,5.09,10.03,2.9,.065,.445)
  box(cream,x,8.545,10.025,2.9,6.85,.03)
  obj(panel,cream,x,0,9.885,1,1,1)
  box(white,x,11.823,9.839,2.9,.081,.105)
  box(cream,x,11.901,9.81,2.9,.075,.16)
  for(const u of [-1.297,1.297]){
   box(white,x+u,8.6,9.858,.084,6.38,.064)
   box(white,x+u*.927,8.6,9.864,.032,6.38,.045)
  }
  endStairs(box,finish,s)
  archedDoor(geometry,finish,x,trim)
  loggia(geometry,finish,x,spindle,cast)
 }
}

// Low segmental head, including the two jambs in the same sweep.
function archivolt(){
 const shape=new T.Shape()
 shape.moveTo(-.64,-1.75);shape.lineTo(-.64,0)
 shape.absellipse(0,0,.64,.475,Math.PI,0,true)
 shape.lineTo(.64,-1.75);shape.lineTo(.56,-1.75);shape.lineTo(.56,0)
 shape.absellipse(0,0,.56,.395,0,Math.PI,false)
 shape.lineTo(-.56,-1.75);shape.closePath()
 return new T.ExtrudeGeometry(shape,{depth:.044,bevelEnabled:false})
}

function archedDoor({box,obj,orb},{cream,white,brass},x,trim){
 obj(trim,white,x,7.52,9.842,1,1,1)
 obj(trim,cream,x,7.52,9.821,1.066,1.023,.55)
 // The casing is open through to the recessed leaf, not into the aisle.
 box(0x887f73,x,6.8475,10.001,1.15,2.175,.017)
 box(0xc8c1b4,x,6.846,9.984,1.033,2.158,.02)
 for(const [y,h] of [[6.2,.574],[7.176,1.123]]){
  box(0xaaa396,x,y,9.966,.82,h,.019)
  box(0xd6cfc3,x,y,9.954,.774,h-.047,.015)
 }
 orb(brass,x+.463,6.607,9.921,.038,.038,.055)
}

// A short flight rising outwards from each shaft. Only the exposed
// nosings, landing and sloping wall beads are visible above the oak.
function endStairs(box,{cream,white},s){
 for(let i=0;i<4;i++){
  const h=(i+1)*.162,x=s*(10.21+i*.215)
  box(cream,x,5.122+h/2,9.79,.215,h,.195)
  box(white,x,5.1+h,9.767,.232,.044,.249)
 }
 box(cream,s*11.98,5.423,9.79,2.04,.602,.195)
 box(white,s*11.98,5.747,9.77,2.04,.046,.248)
 for(const y of [5.89,6.012]){
  box(white,s*10.54,y,9.826,1.072,.053,.132,0,0,s*.646)
  box(white,s*12.545,y+.323,9.826,.91,.053,.132)
 }
}

function loggia({box,obj,orb},{white,cream,brass},x,spindle,cast){
 // Return the plaster reveals on three sides of the little upper door.
 box(0xada699,x,10.124,9.864,1.14,2.152,.055)
 box(cream,x,10.104,9.819,1.014,2.11,.044)
 box(0xc3bbad,x,10.147,9.785,.807,1.789,.028)
 box(cream,x,10.147,9.767,.754,1.738,.02)
 orb(brass,x+.438,10.046,9.736,.041,.045,.066)
 for(const s of [-1,1]){
  box(white,x+s*.596,10.133,9.807,.085,2.182,.16)
  cast(x+s*1.065,10.33,9.743,.173,2.927,.29,Math.PI)
  box(white,x+s*.969,10.375,9.638,.041,2.623,.094)
 }
 box(white,x,11.257,9.798,1.324,.102,.184)
 box(white,x,11.684,9.728,2.01,.102,.314)
 // Fluted centre console beneath a stepped projecting bed.
 for(const u of [-.126,0,.126]){
  cast(x+u,8.554,9.785,.116,.331,.222,Math.PI)
  orb(white,x+u,8.602,9.662,.065,.166,.142)
 }
 for(const [y,w,h,d,m] of [[8.723,.488,.118,.433,cream],[8.832,2.08,.1,.567,white],
  [8.942,2.174,.12,.622,cream],[9.037,2.249,.07,.68,white]])
  box(m,x,y,9.89-d/2,w,h,d)
 box(white,x,9.871,9.32,2.156,.116,.199)
 box(cream,x,9.949,9.32,2.18,.046,.222)
 for(let i=-4;i<=4;i++)obj(spindle,white,x+i*.196,9.068,9.32,.137,.753,.137)
 for(const s of [-1,1]){
  const u=x+s*.974
  box(cream,u,9.44,9.32,.173,.763,.17)
  box(white,u,9.871,9.572,.172,.116,.33)
  obj(spindle,white,u,9.068,9.509,.134,.753,.134)
 }
}
