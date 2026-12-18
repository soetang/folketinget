import {outerW} from '../../exterior/palace-plan.js'
import {bronzeStudy} from './bronze-study.js'
import {hercules} from './hercules.js'
import {minerva} from './minerva.js'
import {nemesis} from './nemesis.js'
import {asclepius} from './asclepius.js'

// Thorvaldsens Museum AX81, AX78, AX77, AX76. Looking from the museum,
// the chapel is on the left. Offsets estimated from the window bays.
const bronzes=[
 [hercules,-17.85,.0197,[.49,.62,.65]],
 [minerva,-7.06,.0211,[.95,1.18,1.23]],
 [nemesis,7.06,.0206,[.91,1.14,1.23]],
 [asclepius,17.85,.0197,[.82,1.01,1.12]]
]

export function buildCourtBronzes(geometry,facades,{block,bronze,entryZ}){
 const {obj,shadow}=geometry
 const {dressedBox,dressedSheet}=facades
 const stone=dressedSheet(3,5,.45,'plinth')
 stone.offset.y=-.51*stone.repeat.y
 const granite=dressedBox(stone,0xd4c9bd)
 for(const [model,offset,scale,tone] of bronzes){
  const x=outerW-6.6,z=entryZ+offset
  block(x,z,1.12,1.74)
  shadow(x,z,3.54,4.27,.048)
  pedestal(geometry,facades,granite,x,z)
  const clay=bronzeStudy(tone)
  // Cast the bronze sole plate with its figure so runoff and colour
  // continue all the way down to the granite.
  solePlate(clay,scale)
  model(clay)
  obj(clay.cast(),bronze,x,2.162,z,scale,scale,scale,-Math.PI/2)
 }
}

function solePlate({sheet},scale){
 // Separate quads keep the sides flat and the bevel crisp. The bottom
 // overlaps the granite by 2 mm and the top just meets the soles.
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
 const rim=[[.795,.516,-.164],[.795,.516,-.013],[.783,.505,.002]]
 function point(corner,level){
  const [sx,sz]=corners[corner],[x,z,y]=rim[level]
  return [sx*x/scale,y/scale,sz*z/scale,.82]
 }
 for(let side=0;side<4;side++){
  for(let band=0;band<2;band++)sheet(2,2,(i,j)=>point((side+i)%4,band+j))
 }
 sheet(2,2,(i,j)=>point(j?3-i:i,2))
}

function pedestal({box,iron},{stones},granite,x,z){
 // A projecting foot and two narrow steps under the plain granite die.
 for(const [bottom,top,d,w,finish] of [
  [0,.43,1.12,1.74,stones[11]],[.43,.47,1.095,1.7,stones[8]],
  [.47,.51,1.052,1.65,stones[8]],[.51,1.79,1.026,1.6,granite],
  [1.79,1.85,1.062,1.64,stones[3]],[1.85,2,1.12,1.74,stones[11]]
 ])box(finish,x,(bottom+top)/2,z,d,top-bottom,w)
 box(iron,x-.569,.293,z,.023,.118,.24)
}
