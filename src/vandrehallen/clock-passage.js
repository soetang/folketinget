import {clockFace} from '../render/dial.js'
import * as T from 'three'
import {clockAxis as u} from './landsting-reading-room.js'
import {wallParts} from './wall-parts.js'

const P=Math.PI
const spring=2.32,rise=1.16
const ink='#665447',paper='#f2e9da'

// Google Arts & Culture, Nyrup 285°: one closed, hinged lift door
// between two taller leaves. Facing the desk-side wall, right is +v.
export function buildClockLift({box,orb,face,iron,paint},painted,brass){
  const front=u+1.18,v=6.67
  const part=wallParts(box,front,v,-P/2)
  part(iron,0,1.16,-.56,3.46,2.32,.08)
  part(iron,0,.013,-.4,1.04,.04,.24)
  part(painted,0,2.124,-.26,3.42,.092,.52)
  part(painted,0,2.158,.02,3.4,.036,.055)
  for(const s of [-1,1]){
    const x=s*1.16
    part(painted,s*1.115,1.039,-.26,1.19,2.078,.52)
    part(iron,x,1.052,.003,.935,2.042,.012)
    part(painted,x,1.052,.01,.91,2.016,.016)
    part(iron,x,1.07,.019,.61,1.692,.009)
    part(painted,x,1.07,.026,.562,1.64,.018)
    for(const y of [.35,1.74])part(painted,x+.46,y,.032,.029,.178,.04)
    part(brass,x-.397,1.36,.033,.039,.066,.037)
    orb(brass,front-.065,1.36,v+x-.397,.027,.026,.026)
  }
  orb(iron,front-.036,1.545,v-1.16,.009,.078,.078)
  part(brass,.77,1.054,.05,.106,.028,.058)
  part(brass,.734,1.012,.025,.038,.127,.025)

  // Recessed panel, overhead closer and a slim call plate on the left.
  part(painted,0,1.018,-.507,1.012,1.956,.04)
  part(iron,0,1.025,-.485,.727,1.51,.01)
  part(painted,0,1.025,-.48,.68,1.46,.018)
  part(iron,.277,2.018,-.331,.046,.032,.354)
  part(iron,.277,2.051,-.154,.039,.058,.039)
  part(painted,.46,1.833,-.44,.072,.3,.106)
  part(iron,.37,1.997,-.417,.197,.048,.029)
  part(0x928e80,-.59,.881,.006,.062,.226,.015)
  for(const y of [.87,.919,.966])orb(iron,front-.015,y,v-.59,.007,.015,.013)
  orb(0xddd4bc,front-.022,.87,v-.59,.004,.008,.008)
  const map=paint(1700,312,paintLiftSill)
  map.anisotropy=8
  face(new T.MeshStandardMaterial({map}),front+.17,.034,v,3.4,.624,-P/2,-P/2)
}

function paintLiftSill(c){
  c.fillStyle='#743e32';c.fillRect(0,0,1700,312)
  for(let i=0;i<340;i++){
    c.fillStyle=i%2?'#eadfc3':'#392827'
    c.fillRect(i*5,298,5,14)
    if(i%2&&i>=118&&i<222)c.fillRect(i*5,241,5,5)
  }
  // White wheelchair inlay in the red reveal, facing the reading room.
  c.translate(850,122);c.strokeStyle=c.fillStyle='#f6ead1';c.lineWidth=9
  c.beginPath();c.arc(-26,-65,13,0,2*P);c.fill()
  c.beginPath();c.arc(-22,25,53,.15,1.44*P);c.stroke()
  c.beginPath();c.moveTo(-26,-53);c.lineTo(-19,2);c.lineTo(34,2)
  c.lineTo(55,43);c.lineTo(72,35);c.moveTo(-22,-23);c.lineTo(16,-23);c.stroke()
}

// Nyrup 272° / 305°: the painted scrolls turn across the barrel just
// behind the white reveal. Map the actual soffit, not a flat side wall.
export function buildClockVault({obj,paint},head){
  const barrel=head(1.2,rise,.02,4,4.24)
  const {position,normal,uv}=barrel.attributes
  for(let i=0;i<position.count;i++){
    // The extruded faces of the ellipse slope down and in; leave the
    // horizontal shoulders, spandrels and back of the wall plain.
    if(normal.getY(i)<0&&Math.abs(normal.getX(i))>.001){
      const angle=Math.atan2(position.getY(i)/rise,position.getX(i)/1.2)
      uv.setXY(i,position.getZ(i)/4,angle/P)
    }else uv.setXY(i,.5,.5)
  }
  const map=paint(1024,960,paintBarrel)
  map.anisotropy=8
  obj(barrel,new T.MeshStandardMaterial({map}),u,spring,4.535,1,1,1)
}

function paintBarrel(c){
  c.fillStyle='#f2eee6';c.fillRect(0,0,1024,960)
  c.strokeStyle=ink;c.lineWidth=1.35
  for(const x of [126,967]){
    c.save();c.translate(x,480);c.rotate(P/2)
    c.fillStyle='#cec0a7';c.fillRect(-480,-13,960,26)
    c.strokeRect(-480,-13,960,26)
    for(let i=-8;i<8;i++)scroll(c,60*i+30,0,.49)
    c.restore()
  }
  for(const side of [0,1]){
    c.save();c.translate(0,90+side*780);c.scale(1,2*side-1)
    for(let i=0;i<11;i++)scroll(c,165+i*76,45,.76)
    c.restore()
  }
}

// Paired curling leaves either side of a palmette. The outlines and
// flower forms are approximations, repeated at the scale of each band.
function scroll(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  c.lineWidth=1.9
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(0,51)
    c.bezierCurveTo(3,14,51,30,39,-4)
    c.bezierCurveTo(28,-27,9,1,24,5)
    c.bezierCurveTo(35,7,30,-8,26,-2);c.stroke()
    c.beginPath();c.moveTo(50,-34)
    c.bezierCurveTo(41,-19,21,-45,15,-26)
    c.bezierCurveTo(13,-14,31,-13,26,-24);c.stroke()
    c.beginPath();c.moveTo(2,35)
    c.bezierCurveTo(42,1,-9,-3,15,-42)
    c.bezierCurveTo(-3,-34,3,-17,0,-13)
    c.fillStyle='#b8aa8c';c.fill();c.stroke()
    c.beginPath();c.moveTo(11,42)
    c.bezierCurveTo(22,16,50,33,49,-7)
    c.bezierCurveTo(60,12,49,21,42,25)
    c.bezierCurveTo(52,30,38,43,35,34)
    c.bezierCurveTo(26,48,22,32,11,42)
    c.fillStyle='#d3c4a8';c.fill();c.stroke()
    c.restore()
  }
  flower(c,0,-42,10,'#bb8672')
  c.restore()
}

function flower(c,x,y,r,colour){
  c.save();c.translate(x,y)
  c.fillStyle=colour
  for(let i=0;i<6;i++){
    c.rotate(P/3)
    c.beginPath();c.ellipse(0,r*.56,r*.34,r*.5,0,0,2*P);c.fill();c.stroke()
  }
  c.fillStyle='#e7c68e';c.beginPath();c.arc(0,0,r*.31,0,2*P);c.fill();c.stroke()
  c.restore()
}

// Altinget 49022: a wide arch of scrolls, a narrow inner border and
// flower swags hung from the shoulders of the clock. 400 px per metre.
function paintLunette(c){
  c.fillStyle=paper;c.fillRect(0,0,960,928)
  c.translate(480,464);c.strokeStyle=ink;c.lineWidth=1.7
  for(const r of [321,349,468]){
    c.beginPath();c.ellipse(0,0,r,r*rise/1.2,0,P,2*P);c.stroke()
  }
  for(const [r,n,k] of [[404,13,1.02],[335,34,.24]]){
    for(let i=0;i<n;i++){
      const a=P*((i+.5)/n-.5)
      c.save();c.scale(1,rise/1.2);c.rotate(a)
      scroll(c,0,-r,k)
      c.restore()
    }
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    for(let j=0;j<5;j++)scroll(c,404,50+j*97,.98)
    c.save();c.translate(95,-210);c.rotate(P/2)
    for(const x of [-70,0,70])scroll(c,x,0,.62)
    c.restore()
    garland(c)
    c.restore()
  }
}

function garland(c){
  for(let j=0;j<16;j++){
    const a=P*j/32,x=113+176*(1-Math.cos(a)),y=-302+168*Math.sin(a)
    for(const s of [-1,1]){
      c.beginPath();c.ellipse(x+s*15*Math.cos(a),y-s*15*Math.sin(a),16,5,-a+s*.51,0,2*P)
      c.fillStyle='#87917c';c.fill();c.stroke()
    }
    if(j%2)flower(c,x,y,17,['#be8c7c','#dfb782','#99a5a0'][j%3])
  }
}

export function buildClockHead({obj,box,face,paint,iron},painted,ashlar){
  // Continue the painted field down the two narrow strips beside the
  // open leaves, cutting out the doorway all the way to its lintel.
  box(ashlar,u,2.994,8.53,2.44,1.1,.32)
  const outline=new T.Shape()
  outline.moveTo(-1.2,1.16);outline.lineTo(-.84,1.16)
  outline.lineTo(-.84,2.448);outline.lineTo(.84,2.448)
  outline.lineTo(.84,1.16);outline.lineTo(1.2,1.16)
  outline.lineTo(1.2,3.48);outline.lineTo(-1.2,3.48)
  const field=new T.ShapeGeometry(outline)
  const {position,uv}=field.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/2.4,(position.getY(i)-1.16)/2.32)
  const map=paint(960,928,paintLunette)
  map.anisotropy=4
  obj(field,new T.MeshStandardMaterial({map}),u,0,8.361,1,1,1,P)

  // Stepped lintel and a square case on two small supports. The dial
  // occupies about 1/9 of the lintel width; the case just under 1/5.
  box(iron,u,2.531,8.474,1.79,.168,.34)
  box(painted,u,2.544,8.302,1.748,.102,.049)
  box(iron,u,2.542,8.276,1.666,.058,.027)
  const stone=0xb9a98e
  for(const s of [-1,1])box(painted,u+s*.146,2.636,8.312,.027,.042,.101)
  box(painted,u,2.883,8.31,.346,.46,.113)
  box(stone,u,2.711,8.247,.328,.11,.029)
  box(stone,u,2.937,8.246,.322,.312,.034)
  box(iron,u,2.937,8.229,.26,.256,.023)
  const dial=paint(256,256,paintDial)
  face(new T.MeshStandardMaterial({map:dial}),u,2.937,8.214,.244,.244,P)
  const letters=paint(320,96,paintPanels)
  face(new T.MeshStandardMaterial({map:letters}),u,2.711,8.229,.32,.096,P)
}

function paintPanels(c){
  c.fillStyle='#b9a98e';c.fillRect(0,0,320,96)
  c.font='bold 62px Georgia, serif';c.textAlign='center'
  for(const [x,letter] of [[80,'A'],[240,'M']]){
    c.fillStyle='#332f29';c.fillRect(x-38,11,76,74)
    c.fillStyle='#f7edda';c.fillText(letter,x,69)
  }
}

function paintDial(c){
  const rings=[[119,'#b3986c'],[114,'#40392e'],[106,'#fffdf4']]
  clockFace(c,128,'#544538',rings,'#2e2925',102,16)
  c.fillRect(-4,-90,8,105);c.fillRect(-14,-4,88,8)
  for(const x of [0,46]){
    c.beginPath();c.arc(x,0,9,0,2*P);c.fill()
  }
}
