import {archFinish} from './reading-light.js'
import {landingHalf} from '../interior/chamber-threshold.js'
// Hall-local u=Z+18.5, v=41-X. The 1926 first-floor plan shows a
// single chamber wall and a two-span return, unlike the vestibule below.
// Register the end bay to the existing chamber sill. The extra length
// between it and the fixed stair stays on the open side of the door.
import * as T from 'three'
import {likeness} from '../assets/sculptures/portrait-model.js'
import {sculpture} from '../render/sculpture.js'
import {buildLandingArches,buildPairedWindows} from './cross-arm.js'
import {buildFolketingReadingRoom,clockAxis} from './folketing-reading-room.js'
import {buildLandingRelief} from '../assets/reliefs/landing-relief.js'
import {wallParts} from './wall-parts.js'

const P=Math.PI
const mid=-38.4,post=-5.3

export function buildChamberLanding(geometry,timber,rooms,{floor,arcade,basket}){
  const {box,obj}=geometry
  const {slab}=floor
  const {wall,chamberPortal}=rooms
  const {vault,groins,lime}=arcade
  slab(-34.25,-26.5,-7,7)
  slab(chamberPortal,-34.25,-13.375,7)
  for(const a of [-1,1])wall(-30.4,a*7,7.8,6.53)
  const scroll=paintedArch(geometry)
  clockPassage(geometry,timber,rooms,{floor,arcade,scroll})
  buildFolketingReadingRoom(geometry,timber,rooms,arcade)
  buildLandingRelief(geometry,timber)
  wall(-34.3,6.35,1.3,6.53,true)
  landingRails(geometry,timber,chamberPortal)
  glazedReturn(geometry,timber,rooms,arcade,scroll)
  wall(-34.3,-9.33,8.06,6.53,true)

  box(lime,-34.5,6.59,0,16,.16,14)
  box(lime,mid,6.59,-10.18,8.2,.16,6.36)
  obj(vault,groins,-30.4,4.76,0,3.9,1.71,7)
  obj(vault,groins,mid,4.12,.15,4.1,2.35,5.45)
  obj(vault,groins,mid,3.55,-8.65,4.1,2.4,3.35)
  basket(mid+1.25,0,4.91,6.47)
  basket(mid,-8.65,4.03,5.95)

  buildCrossArm(geometry,timber,rooms,arcade,floor)
  buildDesk(geometry,timber,arcade)
  landingSeats(geometry,timber,arcade)
  thresholdBust(geometry,timber)
  for(const a of [-1,1])outerLeaf(geometry,timber,chamberPortal,a)
}

function buildCrossArm(geometry,timber,{wall},{head,lime,ashlar,fillet,panelOak},floor){
  const {box,shadow}=geometry
  buildLandingArches(geometry,head,lime,floor.mosaic,mid,post)
  for(const u of [mid-3.8,mid,mid+3.8]){
    box(lime,u,3.26,post,.78,6.52,.78)
    box(panelOak,u,.69,post,.83,1.37,.83)
    for(const [y,h,w,m] of [[.13,.18,.9,timber.walnut],[1.37,.11,.88,timber.edge],
      [3.26,.072,.85,fillet],[3.4,.212,.9,ashlar],[3.54,.066,.96,lime]])
      box(m,u,y,post,w,h,w)
    shadow(u,post,1.8,1.8)
  }
  // Small plate on the nave face only. Lettering unresolved.
  box(timber.walnut,mid,1.75,post+.394,.298,.218,.014)
  box(0xa08c68,mid,1.75,post+.402,.29,.21,.008)
  for(const a of [-1,1])for(const b of [-1,1])
    geometry.orb(timber.brass,mid+a*.128,1.75+b*.089,post+.406,.006,.003,.003)
  // Back the seams where the arched reveals meet the narrower piers.
  box(lime,mid,3.26,-13.4,8.2,6.52,.06)
  wall(mid,-12.272,1.8,6.53)
  buildPairedWindows(geometry,timber,{head,lime,fillet,panelOak},floor,mid,
    (u,v,w)=>wall(u,v,w,6.53))
}

// A quarter-ellipse of oak panelling turns into the left corner.
function buildDesk({box,shadow},{walnut,edge},{panelOak,honey}){
  for(let i=0;i<16;i++){
    const t=(i+.5)*P/32,s=Math.sin(t),c=Math.cos(t)
    const r=Math.atan2(2.23*s,2.03*c),w=Math.hypot(2.23*s,2.03*c)*.099
    for(const [y,h,d,m] of [[.14,.20,.16,walnut],[.63,.88,.14,panelOak],
      [.25,.055,.17,honey],[.978,.05,.17,honey],[1.09,.106,.23,edge]]){
      box(m,-42.25+2.23*c,y,5.36-2.03*s,w+.014,h,d,r-P/2)
    }
  }
  shadow(-41.12,4.27,3,3)
}

// Blue upholstery between scrolled wooden ends on
// both sides of the respond. The near seat fits between leaf and pier.
function landingSeats({box,obj,shadow},{edge},{panelOak,honey}){
  const fabric=new T.MeshStandardMaterial({color:0x19526a,roughness:.96})
  const cheek=new T.Shape()
  cheek.moveTo(-.36,.29);cheek.lineTo(.34,.29)
  cheek.bezierCurveTo(.47,.51,.28,.64,.376,.78)
  cheek.lineTo(-.36,.78);cheek.closePath()
  const arm=new T.ExtrudeGeometry(cheek,{depth:.097,bevelSize:.012,bevelThickness:.012,
    bevelSegments:2,curveSegments:12})
  for(const [u,v,w] of [[-41.8,-2.46,1.96],[-41.85,-7.8,2.02]]){
    box(panelOak,u,.263,v,.73,.182,w-.05)
    box(honey,u,.326,v,.75,.041,w-.028)
    box(fabric,u,.431,v,.7,.156,w-.26)
    box(0x39687a,u+.347,.466,v,.018,.013,w-.25)
    box(fabric,u-.272,.68,v,.156,.465,w-.25,0,0,.1)
    box(0x103543,u-.202,.517,v,.035,.024,w-.265)
    box(0x416f81,u-.174,.874,v,.026,.014,w-.258)
    box(honey,u-.303,.919,v,.134,.05,w-.15)
    for(const a of [-1,1]){
      const z=v+a*(w/2-.078)
      obj(arm,panelOak,u,0,z-.0485,1,1,1)
      box(edge,u,.792,z,.764,.041,.15)
      for(const b of [-1,1]){
        box(panelOak,u+b*.289,.126,z,.101,.18,.104,0,0,b*.28)
        box(honey,u+b*.327,.057,z,.153,.054,.124)
        shadow(u+b*.327,z,.37,.31,.042)
      }
    }
    shadow(u,v,1.37,w+.62)
  }
}

// Separate from the two figures in the window reveals. A straight shaft,
// turned foot and short shoulder cut; the profile looks across the arm.
function thresholdBust({box,cyl,obj,surface,shadow},{white}){
  const u=-41.66,v=-6.12
  const stone=surface('marble_01',.46,1.8,0x948f96)
  box(stone,u,.77,v,.36,1.48,.36)
  shadow(u,v,.82,.83)
  shadow(u,v,.39,.39,1.511)
  cyl(white,u,1.529,v,.11,.038,.102)
  cyl(white,u,1.576,v,.077,.056,.06)
  const s=sculpture((rgb,n,i,t)=>{
    const k=t*(.65+.21*n.getY(i)+.08*n.getZ(i)-.12*n.getX(i))
    rgb.push(k,k*.966,k*.88)
  })
  // Centimetres above the turned foot. No sitter attribution.
  s.form([[-1,0,0,6,6],[1,0,1,9,9],[3,0,2,12,11],[11,0,0,21,12],
    [13,0,0,20,11],[18,0,-1,10,9],[21,0,-1,7,7],[32,0,-1,6,6]],22)
  likeness(s,{y:21,scale:.96,yaw:.13,hair:'plain'})
  for(const a of [-1,1]){
    s.roll([[a*9,19,-2,1.2],[a*12,15,7,1.8],[a*4,4,12,.45]],.88)
    s.roll([[a*7,20,1,.65],[a*8,17,6,1.13],[a,9,11,.39]],1.06)
  }
  obj(s.cast(),new T.MeshStandardMaterial({vertexColors:true}),u,1.6,v,.01,.01,.01,P/2)
}

// Pick out the existing 255 mm oak cap and its undercut, stopping at
// both door openings. The facing relief wall has no painted border.
function landingRails({box,face,paint},{panelFinish,walnut},end){
  const lip=panelFinish(0xa36638,.26)
  const map=paint(8,64,c=>{
    const fall=c.createLinearGradient(0,0,0,64)
    fall.addColorStop(0,'#1c0b0499');fall.addColorStop(.35,'#2c160a42');fall.addColorStop(1,'#29140a00')
    c.fillStyle=fall;c.fillRect(0,0,8,64)
  })
  const shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  function course(x,z,r,w){
    const part=wallParts(box,x,z,r)
    part(lip,0,1.786,.251,w,.038,.019)
    part(walnut,0,1.601,.251,w,.013,.008)
    part(lip,0,.202,.251,w,.018,.012)
    face(shade,x+.188*Math.sin(r),1.512,z+.188*Math.cos(r),w,.101,r)
  }
  course(end,-8.38,P/2,2.76)
  course(end,-12.4,P/2,1.92)
  course(-34.3,-9.33,-P/2,8.06)
  course(-41.4,5.6,P,2.2)
  course(-35.58,5.6,P,2.64)
}

function frostedGlass(paint){
  const map=paint(192,384,c=>{
    const sky=c.createLinearGradient(0,0,52,384)
    for(const [k,col] of [[0,'#9babb0'],[.32,'#d7e4dc'],[.76,'#b3c2c2'],[1,'#869392']])sky.addColorStop(k,col)
    c.fillStyle=sky;c.fillRect(0,0,192,384)
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
      c.fillStyle='#414c4936';c.fillRect(64*i,64*j,64,5)
      c.fillStyle='#f9fff439';c.fillRect(64*i+4,64*j+5,3,58)
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.27,emissiveMap:map,emissive:0x535b63})
}

// A closed glazed door beyond the settee. Stop the oak
// courses at the jambs; the solid leaf backs the lights and masks the
// continuous wall frieze. Only the upper return recesses into the wall.
function glazedReturn({box,obj,face,orb,paint},{walnut,brass},{wall,chamberPortal},{head,lime,panelOak},scroll){
  const v=-10.6,u=chamberPortal
  wall(u,-8.38,2.76,6.53,true)
  wall(u,-12.4,1.92,6.53,true)
  const glass=frostedGlass(paint),arch=head(.84,.84,0,.28,3.17)
  obj(arch,archFinish(arch,lime,.28),u-.14,3.36,v,1,1,1,P/2)
  box(lime,u-.09,2.12,v,.1,4.24,1.68)
  face(scroll,u-.033,2.596,v,1.68,.7,P/2)
  orb(0xbcb4a8,u-.026,3.54,v,.041,.322,.322)
  orb(lime,u-.004,3.54,v,.042,.298,.298)
  const trim=wallParts(box,u+.19,v,P/2)
  // Rebate the projecting oak head to the face of the solid leaf.
  trim(walnut,0,1.15,-.054,1.68,2.24,.15)
  trim(panelOak,0,1.116,.034,1.48,2.172,.043)
  for(const a of [-1,1]){
    trim(panelOak,a*.783,1.15,.011,.106,2.24,.195)
    trim(walnut,a*.352,.399,.059,.577,.504,.023)
    trim(panelOak,a*.352,.399,.073,.528,.459,.021)
    trim(glass,a*.352,1.418,.06,.56,1.354,.024)
    for(const b of [-1,1])trim(panelOak,a*.352+b*.093,1.418,.082,.021,1.36,.034)
    for(let i=-2;i<=2;i++)trim(panelOak,a*.352,1.418+i*.226,.083,.569,.024,.038)
  }
  trim(panelOak,0,1.12,.081,.089,2.18,.052)
  trim(panelOak,0,2.21875,.076,1.68,.1025,.11)
  trim(panelOak,0,2.27925,.025,1.68,.0185,.212)
  trim(walnut,0,2.301,.04,1.72,.035,.206)
  trim(brass,.062,1.034,.112,.046,.2,.04)
  orb(brass,u+.347,1.072,v-.062,.043,.033,.033)
}

// SV-01: light gathered upper panels on the splayed outer pair.
// The second, solid pair folds along the same deep oak reveal.
function outerLeaf({box,cyl},{oak,walnut,brass,cream},x,a){
  const t=-a*.78,c=Math.cos(t),s=Math.sin(t)
  const hinge=x+.33
  function panel(m,u,y,d,w,h,b){
    box(m,hinge+c*u+s*d,y,landingHalf*a-s*u+c*d,w,h,b,t)
  }
  panel(oak,.395,1.36,0,.79,2.61,.086)
  panel(walnut,.395,.452,-a*.045,.6,.51,.025)
  panel(oak,.395,.452,-a*.064,.52,.444,.02)
  panel(cream,.395,1.71,-a*.051,.618,1.68,.027)
  for(let i=0;i<12;i++)panel(0xd6cbb9,.12+i*.05,1.71,-a*.07,.019,1.68,.015)
  panel(brass,.739,1.18,-a*.066,.075,.34,.052)
  for(const y of [1.06,1.30])panel(brass,.739,y,-a*.12,.043,.043,.108)
  cyl(brass,hinge+c*.739-s*a*.15,1.18,a*landingHalf-s*.739-c*a*.15,.024,.28)
}

// SV-01 327° / 16°: lit board on the stair side, round-headed passage,
// patterned intrados and clock over the second (rectangular) opening.
function clockPassage(geometry,timber,{wall},{floor,arcade,scroll}){
  const {obj,box,face}=geometry
  const {head,lime,ashlar,panelOak}=arcade,u=clockAxis
  wall(-41.4,5.6,2.2,6.53)
  wall(-35.58,5.6,2.64,6.53)
  obj(head(1.7,1.58,.01,2.02,4.05),lime,u,2.48,5.46,1,1,1)
  box(ashlar,u,4.21,5.54,.48,.33,.41)
  box(lime,u,4.41,5.52,.62,.09,.52)
  floor.slab(u-1.74,u+1.74,7,7.5)
  face(0x747565,u,.035,5.59,3.23,.83,0,-P/2)
  for(const a of [-1,1]){
    face(floor.mosaic,u,.036,5.59+a*.5,3.28,.17,0,-P/2)
    face(floor.mosaic,u+1.56*a,.037,5.59,.84,.13,P/2,-P/2)
    box(lime,u+a*1.82,1.238,6.464,.284,2.476,2.044)
    box(panelOak,u+a*1.705,.85,6.404,.098,1.7,2.14)
    box(timber.edge,u+a*1.68,1.72,6.4,.11,.08,2.15)
    sideLeaf(geometry,timber,panelOak,a)
  }
  for(const a of [-1,1])face(scroll,u+a*1.67,2.473,6.567,1.493,.1,-a*P/2)
  // Seat the plaster on the timber heads, leaving the full-depth
  // returns down to the spring line on either side of the opening.
  box(lime,u,3.965,7.43,3.46,2.19,.18)
  for(const a of [-1,1])box(lime,u+a*1.401,2.785,7.43,.658,.17,.18)
  clockSurround(geometry,panelOak,scroll)
  clockCase(geometry,timber)
  schedule(geometry,timber)
}

// SV-01 354°: the patterned field continues down both sides of the
// oak casing. Keep the pattern scale and phase through the corners.
function clockSurround({box,obj},oak,scroll){
  const outline=new T.Shape()
  outline.moveTo(-1.7,.297);outline.lineTo(-1.07,.297)
  outline.lineTo(-1.07,2.7);outline.lineTo(1.07,2.7)
  outline.lineTo(1.07,.297);outline.lineTo(1.7,.297)
  outline.lineTo(1.7,4.092);outline.lineTo(-1.7,4.092)
  const field=new T.ShapeGeometry(outline)
  const {position,uv}=field.attributes
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/3.4,(position.getY(i)-2.7)/1.392)
  }
  obj(field,scroll,clockAxis,0,7.33,1,1,1,P)
  // Butt the oak against the back of the room skirting at v=7.3145.
  for(const s of [-1,1])box(oak,clockAxis+s*1.385,.162,7.29225,.63,.27,.0445)
}

function sideLeaf({box,orb,iron},{brass,walnut},oak,a){
  const u=clockAxis+a*1.625
  box(walnut,u,1.21,6.62,.105,2.42,1.18)
  box(oak,u-.036*a,1.175,6.62,.071,2.35,1.04)
  box(walnut,u-.073*a,1.23,6.62,.02,1.92,.76)
  box(oak,u-.084*a,1.23,6.62,.021,1.85,.696)
  orb(iron,u-.1*a,1.72,6.62,.026,.097,.097)
  box(brass,u-.1*a,1.067,6.976,.075,.22,.059)
  orb(brass,u-.16*a,1.12,6.976,.065,.044,.044)
}

// Run a continuous flower-and-vine repeat around the curving soffit.
function paintedArch({paint,obj}){
  const map=paint(512,256,c=>{
    c.fillStyle='#e6d3ac';c.fillRect(0,0,512,256)
    c.strokeStyle='#816352';c.lineWidth=2
    for(const i of [6,12,23])c.strokeRect(i,i,512-2*i,256-2*i)
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      c.save();c.translate(72+i*92,78+j*100)
      for(let k=0;k<8;k++){
        c.rotate(P/4)
        c.fillStyle=k%2?'#b87760':'#8c9772'
        c.beginPath();c.ellipse(0,18,6,12,0,0,P*2);c.fill();c.stroke()
        c.beginPath();c.moveTo(20,21);c.bezierCurveTo(51,36,49,1,39,7);c.stroke()
      }
      c.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,1);map.anisotropy=8
  const art=new T.MeshStandardMaterial({map})
  const barrel=new T.PlaneGeometry(1,1,40)
  const {position,uv}=barrel.attributes
  for(let i=0;i<position.count;i++){
    const a=uv.getX(i)*P
    position.setXYZ(i,-1.69*Math.cos(a),1.57*Math.sin(a),uv.getY(i)*1.46)
    uv.setX(i,uv.getX(i)*1.5)
  }
  barrel.computeVertexNormals()
  obj(barrel,art,clockAxis,2.48,5.9,1,1,1)
  return art
}

function clockCase({box,face,paint,shade},{brass}){
  face(shade,clockAxis,3.18,7.325,.97,1.23,P)
  const u=clockAxis
  const map=paint(256,344,c=>{
    c.fillStyle='#5b6957';c.fillRect(0,0,256,344)
    c.fillStyle='#392d29';c.fillRect(19,19,218,218)
    c.textAlign='center';c.font='46px Georgia'
    for(const i of [-1,1]){
      c.fillRect(128+i*56-43,258,86,69)
      c.fillStyle='#ffefd2';c.fillText(i<0?'A':'M',128+i*56,309)
      c.fillStyle='#392d29'
    }
    c.translate(128,128)
    c.fillStyle='#f9ebd2';c.beginPath();c.arc(0,0,105,0,2*P);c.fill()
    c.fillStyle='#332923'
    for(let i=0;i<60;i++){
      c.fillRect(-1,-101,i%5?2:5,i%5?6:15);c.rotate(P/30)
    }
    c.rotate(P/6);c.fillRect(-5,-63,10,75)
    c.rotate(-P/6);c.fillRect(-2,-88,4,99)
  })
  box(brass,u,3.22,7.258,.54,.717,.152)
  face(new T.MeshStandardMaterial({map}),u,3.22,7.176,.506,.681,P)
}

// Four removable date headers above paired slots. Only
// the headings are legible; indicate the smaller cards without a title.
function scheduleCards(c){
  const tint=c.createLinearGradient(0,0,768,224)
  for(const [k,col] of [[0,'#564c3c'],[.47,'#9b906d'],[1,'#4e4941']])tint.addColorStop(k,col)
  c.fillStyle=tint;c.fillRect(0,0,768,224)
  c.textAlign='center'
  for(let i=0;i<4;i++){
    const x=60+i*176
    c.fillStyle='#fff9ea'
    for(const [dx,w] of [[0,44],[47,24],[74,44]])c.fillRect(x+dx,2,w,21)
    c.fillStyle='#372f23';c.font='11px Georgia'
    c.fillText(['Tirsdag','Onsdag','Torsdag','Fredag'][i],x+22,16,41)
    c.fillText('Oktober',x+96,16,41)
    c.font='17px Georgia';c.fillText(22+i,x+59,18)
    c.fillStyle='#443d32';c.fillRect(x+58,25,3,199)
    c.fillStyle='#bea675';c.fillRect(x+60,25,1,199)
    for(let j=1;j<=8;j++){
      c.fillStyle='#38342e';c.fillRect(x-60,j*25,236,2)
      c.fillStyle='#d3bd8f';c.fillRect(x,j*25+2,118,1)
    }
  }
  for(const [column,row] of [[0,4],[1,4],[1,5],[1,6],[2,3],[2,4],[3,4],[4,4],[4,5],[5,3],[5,4],[5,5]]){
    const x=61+Math.floor(column/2)*176+column%2*61,y=row*25+3
    c.fillStyle='#fff9ea';c.fillRect(x,y,55,20)
    c.fillStyle='#918573';c.fillRect(x+7,y+7,41,1);c.fillRect(x+12,y+11,31,1)
  }
  const light=c.createLinearGradient(0,0,0,196)
  light.addColorStop(0,'#fffada88');light.addColorStop(1,'#fffada00')
  c.fillStyle=light;c.fillRect(0,0,768,196)
}

function schedule({paint,box,face,obj,iron},{brass,glow,walnut}){
  const map=paint(768,224,scheduleCards)
  map.anisotropy=4
  const x=-35.6
  box(walnut,x,2.52,5.432,2.26,.68,.085)
  const lit=new T.MeshStandardMaterial({map,roughness:.43,emissiveMap:map,emissive:0x95886e})
  face(lit,x,2.52,5.384,2.24,.654,P)
  obj(new T.CylinderGeometry(.029,.029,2.56,12),brass,x,2.99,5.29,1,1,1,0,0,P/2)
  box(glow,x,2.966,5.304,2.46,.012,.029)
  for(const a of [-1,0,1])box(brass,x+a*1.07,2.99,5.39,.025,.023,.163)
  // Left as seen from the hall (+u), between the oak stiles.
  const vent=-35.01
  box(walnut,vent,.97,5.406,.54,.322,.036)
  box(iron,vent,.97,5.383,.492,.28,.014)
  for(let i=-6;i<=6;i++)box(0x56493d,vent+i*.035,.97,5.37,.009,.28,.015)
  for(let i=-3;i<=3;i++)box(0x56493d,vent,.97+i*.035,5.369,.492,.009,.011)
}
