import * as T from 'three'
import {gateQueens,atQueenBase} from './queens.js'
import {buildVestibule,vestibuleOpen,vestibuleHeight} from './vestibule.js'
import {rodBuilder} from '../render/rod.js'

const P=Math.PI,H=P/2,street=.65,hall=2.73,upper=8.43
const door=-42.5,axis=-58.6,kerb=.12
// Drawing 94618601: two short returns flank the longer court-side flight.
// Fit the rise to the two existing floors and keep the lower gate at -29.2.
const foot=-57.6,corner=-54.3,left=-27.8,right=-21.8
const rise=(upper-hall)/42,first=hall+10*rise,second=upper-12*rise
const rows=[-35,-41,-47],piers=[-49.8,-45,-40,-35.2],signs=[-1,1]

// Each flight occupies a disjoint strip, including at the inside of the elbow.
const paths=[
 [-54.5,-52.1,-25.58,-23.42],[-52.1,-32.8,-27.5,-21.5],
 [-33.25,-31,-24.004,-23.676],
 [-44.05,-40.95,-30.12,-26],[-43.51,-41.49,-31.1,-30],
 [-49.5,-35.5,-61.36,-31],[-36,-30.7,-59.55,-57.65],
 [-30.06,-28.34,-60.4,-59.86],[-30.8,-28.32,-59.86,-51.14],
 [-29,-20,-53.8,-51.14],[-21.32,-18.54,-59.83,-51.14],
 [-20.88,-19.12,-60.4,-59.7]
]
// Include shoulder clearance around the shop front, cases, sign and desk.
const fixtures=[
 [-50,-47.66,-43.34,-30.7],[-50,-47.66,-47.3,-44.66],
 [-50,-48.89,-45.1,-42.9],[-48,-46.33,-40.46,-35.54],
 [-45.94,-43.95,-38.86,-37.26],[-44.65,-43.59,-46.64,-45.98],
 [-41.93,-40.3,-47.77,-46.23],[-36.82,-35.88,-56.98,-55.86]
]
function inHall(x,z){
 if(fixtures.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))return false
 if(Math.abs(Math.abs(x-door)-2.5)<.97&&rows.some(r=>Math.abs(r-z)<.97))return false
 return true
}
export function arrivalOpen(x,z){
 if(!paths.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return false
 if(atQueenBase(x,z))return false
 if(z>=-28)return !piers.some(a=>Math.abs(a-x)<.94&&Math.abs(Math.abs(z+24.5)-2.2)<.94)
 return x>=-35||inHall(x,z)
}
function climb(distance,run,count){
 return Math.max(0,Math.min(distance/run,count))
}
function passageHeight(x,z){
 const edge=z>=-23||(z<=-26&&Math.abs(x-door)>=2)
 const road=street-(street-.108)*climb(x+34.5,3.5,1)
 return edge&&x>=-52.25&&x<=-31.34?road+kerb:road
}
export function arrivalHeight(x,z){
 if(x>=-5.61)return 1.26
 if(vestibuleOpen(x,z))return vestibuleHeight(x,z)
 if(z>=-27.5&&(z>=-26.4||Math.abs(x-door)>=2))return passageHeight(x,z)
 if(x< -31.4)return street+climb(-26.4-z,.3,13)*.16
 if(x<=left)return hall+rise*climb(z-foot,.33,10)
 if(x<right)return first+rise*(x-left)/.3
 return second+rise*climb(corner-z,.33,12)
}
export function arrivalName(x,z){
 if(vestibuleOpen(x,z))return 'Kongeporten · historisk forbindelse'
 if(z>=-28)return 'Dronningeporten'
 if(x>=-31.4)return 'Kongetrappen'
 return z<=-30.5?'Drabantsalen':'Dronningeporten'
}

const chalk=0xf5ebda,plaster=0xe6ddce,putty=0xb9aa96,shadow=0x786959
const gilt=0xc89748,ochre=0xe7be77,bronze=0x574130
function block({box},m,a,b,c,d,lo,hi){
 box(m,(a+b)/2,(lo+hi)/2,(c+d)/2,b-a,hi-lo,d-c)
}
function floor(g,m,a,b,c,d,h){
 block(g,m,a,b,c,d,h-.13,h)
}
function repeated(map,x,y){
 const t=map.clone()
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.repeat.set(x,y)
 t.anisotropy=4
 return new T.MeshStandardMaterial({map:t,roughness:.48})
}
function checks(g,a,b,c,d){
 floor(g,putty,a,b,c,d,hall-.008)
 g.face(repeated(g.checks,(b-a)/3.2,(d-c)/3.2),(a+b)/2,hall,(c+d)/2,b-a,d-c,0,-H)
}
function checker(c){
 c.fillStyle='#726c61'
 c.fillRect(0,0,384,384)
 for(let i=0;i<64;i++){
  const x=i%8,y=i>>3
  const n=188+14*Math.sin(i*31)-68*((x+y)%2)
  c.fillStyle=`rgb(${n+8},${n+3},${n-4})`
  c.fillRect(x*48+.35,y*48+.35,47.3,47.3)
 }
 for(let i=0;i<8000;i++){
  c.fillStyle=i%2?'#ffffff0d':'#341e0c0d'
  const x=192+192*Math.sin(i*41),y=192+192*Math.sin(i*179.34)
  c.fillRect(x,y,1+i%4,1+i%3)
 }
}
function braid(c){
 c.fillStyle='#8c182a'
 c.fillRect(0,0,512,96)
 for(const x of [30,482]){
  c.fillStyle='#460e1b'
  c.fillRect(x-23,0,46,96)
  c.strokeStyle='#d5a467'
  c.lineWidth=1.6
  for(const s of signs){
   c.beginPath()
   c.moveTo(x,0)
   c.bezierCurveTo(x+s*26,36,x+s*26,60,x,96)
   c.stroke()
   c.fillStyle='#c69151'
   c.fillRect(x+s*21,0,1.8,96)
   for(let i=-1;i<=1;i++){
    c.beginPath()
    c.ellipse(x+i*7,48+11*s,2.4,9,-i*s*.54,0,2*P)
    c.fill()
   }
  }
 }
}
function pendant(g,x,y,z,top){
 g.cyl(bronze,x,(top+y+.68)/2,z,.018,top-y-.68,.018,6)
 for(const s of signs)g.rod(bronze,[x,y+.68,z],[x+s*.2,y+.15,z],.009)
 g.orb(g.glow,x,y,z,.18,.21,.18)
 g.cyl(gilt,x,y+.15,z,.22,.07,.17,12)
 g.cyl(gilt,x,y-.22,z,.025,.06,.085,8)
}
function arc(g,m,x,y,z,r,h,w,d,rot=0,n=14){
 for(let i=0;i<n;i++){
  const t=(i+.5)*P/n,dx=r*Math.cos(t),dy=h*Math.sin(t)
  const span=Math.hypot(r*Math.sin(t),h*Math.cos(t))*P/n
  g.box(m,x+dx*Math.cos(rot),y+dy,z-dx*Math.sin(rot),span+.035,w,d,rot,0,
   Math.atan2(-h*Math.cos(t),r*Math.sin(t)))
 }
}
function frame(g,m,x,y,z,w,h,b,d,rot=0){
 for(const s of signs){
  g.box(m,x+s*w/2*Math.cos(rot),y,z-s*w/2*Math.sin(rot),b,h+b,d,rot)
  g.box(m,x,y+s*h/2,z,w,b,d,rot)
 }
}
function capital(g,x,y,z,w){
 for(const [dy,b,h,m] of [[-.17,0,.24,putty],[-.04,.09,.08,chalk],[.06,.17,.13,plaster],[.16,.27,.09,chalk]]){
  g.box(m,x,y+dy,z,w+b,h,w+b)
 }
}
function gatePost(g,x,z){
 const m=g.grey
 g.box(m,x,1.46,z,1.07,1.62,1.07)
 for(const [y,b,h] of [[.85,1.29,.4],[1.09,1.18,.12],[2.22,1.19,.14],[2.32,1.28,.08]]){
  g.box(m,x,y,z,b,h,b)
 }
 g.cyl(m,x,4.14,z,.51,3.54,.46)
 for(const y of [2.41,2.51,5.78])g.cyl(m,x,y,z,.56,.095,.56)
 for(const [y,b] of [[1.168,1.14],[2.124,1.15],[2.247,1.235]])g.box(m,x,y,z,b,.042,b)
 g.cyl(m,x,2.59,z,.55,.09,.506)
 g.cyl(m,x,5.705,z,.46,.082,.54)
 capital(g,x,6.08,z,1.01)
 g.shadow(x,z,1.4,1.4,street+kerb+.006)
 // Carved leaf fans below the square abacus (visitor guide, p.12).
 for(let i=0;i<8;i++){
  const a=i*P/4
  for(const s of signs)g.obj(g.oval,chalk,x+.5*Math.sin(a),5.98,z+.5*Math.cos(a),
   .087,.206,.078,a,.34,s*.42)
 }
}
function innerGate(g){
 // The open wicket shares its jambs with the carved outer leaf. The
 // grey field is the inside of the double door (visitor guide, p. 63).
 const x=-31,wall=-31.34
 block(g,plaster,wall,x,-28.1,-25.95,0,7.97)
 block(g,plaster,wall,x,-23.05,-20.9,0,7.97)
 block(g,plaster,wall,x,-25.95,-23.05,4.7,7.97)
 block(g,putty,-31.07,x,-25.95,-24.3095,0,2.547)
 block(g,putty,-31.07,x,-23.372,-23.05,0,2.547)
 block(g,putty,-31.07,x,-25.95,-23.05,2.547,4.7)
 for(const s of signs){
  const z=-24.5+s*.72
  for(const [y,h] of [[3.52,1.52],[4.43,.2]]){
   frame(g,shadow,x-.09,y,z,1.17,h,.067,.05,H)
   frame(g,plaster,x-.12,y,z,1.09,h-.08,.055,.04,H)
  }
  g.box(g.brass,x-.104,1.49,-24.5+s*.13,.08,.42,.1)
  g.orb(g.brass,x-.18,1.5,-24.5+s*.13,.07,.07,.05)
 }
 frame(g,shadow,x-.09,1.41,-25.22,1.17,2.12,.067,.05,H)
 frame(g,plaster,x-.12,1.41,-25.22,1.09,2.04,.055,.04,H)
 // The fanlight and its transom sit on the hall face of the plaster.
 g.box(g.grey,wall-.065,4.79,-24.5,.45,.2,3.7)
 const fan=new T.CircleGeometry(1.59,32,0,P)
 g.obj(fan,g.glow,wall-.05,4.81,-24.5,1,1,1,-H)
 arc(g,g.grey,wall-.12,4.81,-24.5,1.64,1.64,.18,.25,H)
 fanScrolls(g,wall-.16)
}

// The inner fan has a bowed lower edge and mirrored scrolls, not the
// radial bars of the shop fanlights. Work in the plane of the head.
function fanScrolls(g,x){
 for(const s of signs){
  const at=(u,v)=>[x,4.81+v,-24.5+s*u]
  for(let i=0;i<12;i++){
   const bow=j=>at(j*.13,.09+.23*Math.cos(j*P/24)**4)
   g.rod(g.grey,bow(i),bow(i+1),.086)
  }
  for(const [u,v,r,phase,dir] of [[.454,.724,.405,0,1],[.366,1.218,.277,P,-1],
   [1.035,.467,.326,P,1],[1.028,.938,.203,0,-1],[1.394,.257,.122,P,1]]){
   const coil=j=>{
    const a=phase+dir*j*.36,b=r*(1-j/26)
    return at(u+b*Math.cos(a),v+b*Math.sin(a))
   }
   for(let j=0;j<21;j++)g.rod(bronze,coil(j),coil(j+1),.037)
   g.orb(bronze,...coil(21),.056,.059,.059)
  }
  g.rod(bronze,at(.085,.35),at(.085,1.53),.046)
  g.rod(bronze,at(.071,.929),at(1.09,.874),.044)
  g.rod(bronze,at(.81,.184),at(.834,1.34),.043)
 }
 g.box(g.grey,x,5.079,-24.5,.234,.29,.32)
}
function entryFlight(g){
 for(let i=0;i<13;i++){
  const z=-26.4-.3*i,y=street+.16*(i+1)
  g.box(g.marble,door,y-.085,z-.15,4,.17,.3)
  g.box(g.grey,door,y-.032,z+.006,4,.048,.045)
 }
 floor(g,g.marble,-44.5,-40.5,-30.6,-30.3,hall)
 for(const s of signs){
  const x=door+s*1.86
  g.box(g.grey,x,1.64,-28.45,.27,.54,4.38,0,.49)
  g.rod(g.brass,[x,1.65,-26.4],[x,3.73,-30.3],.042)
  for(const i of [0,6,12]){
   const y=.81+.16*i,z=-26.55-.3*i
   g.cyl(g.brass,x,y+.47,z,.029,.95,.029,8)
  }
  g.box(g.grey,x,4.42,-30.26,.45,3.42,.5)
  g.box(bronze,door+s*1.42,4.42,-30.24,.22,3.42,.38)
  g.box(bronze,door+s*.8,6.37,-30.24,1.85,.16,.44,0,0,-s*.31)
 }
 g.box(bronze,door,6.09,-30.24,3.56,.19,.56)
 pendant(g,door,5.52,-28.6,7.88)
}
function passage(g){
 const setts=length=>g.surface('cobblestone_floor_01',length/2.5,3,0xa7b8d0)
 floor(g,setts(20),-54.5,-34.5,-28.1,-20.9,street)
 // Grade the last bay to the inner sill. The change in level is fitted
 // to the two model courtyards, rather than a surveyed gradient.
 const angle=Math.atan2(.108-street,3.5)
 // Keep the setts the same length across the short sloping return.
 const ramp=setts(3.5/Math.cos(angle))
 g.box(ramp,-32.75+Math.sin(angle)*.065,(street+.108)/2-Math.cos(angle)*.065,
  -24.5,3.5/Math.cos(angle),.13,7.2,0,0,angle)
 floor(g,plaster,-54.5,-31,-28.1,-20.9,8.05)
 block(g,plaster,-54.5,-52.25,-28.1,-26,street,7.97)
 block(g,plaster,-54.5,-52.25,-23,-20.9,street,7.97)
 block(g,plaster,-54.5,-52.25,-26,-23,4.8,7.97)
 block(g,plaster,-52.25,-31.34,-21.1,-20.9,0,7.97)
 for(const [a,b] of [[-52.25,-44.5],[-40.5,-31.34]]){
  block(g,plaster,a,b,-28.1,-27.9,0,7.97)
  block(g,g.grey,a,b,-27.92,-27.8,0,2.31)
  const end=Math.min(-34.5,b)
  block(g,g.grey,a,end,-27.9,-26,street,street+kerb)
 }
 block(g,g.grey,-52.25,-31.34,-21.2,-21.08,0,2.31)
 // V12: continuous raised margins follow the grade, clear of the stair mouth.
 block(g,g.grey,-52.25,-34.5,-23,-21.1,street,street+kerb)
 const run=3.16,mid=-34.5+run/2
 for(const z of [-26.95,-22.05]){
  g.box(g.grey,mid,street+run/2*Math.tan(angle)+kerb/2,z,run/Math.cos(angle),kerb*Math.cos(angle),1.9,0,0,angle)
 }
 for(const x of piers){
  for(const z of [-26.7,-22.3])gatePost(g,x,z)
  arc(g,plaster,x,6.19,-24.5,2.21,1.56,.27,.66,H)
  arc(g,chalk,x,6.19,-24.5,2.1,1.44,.095,.74,H)
 }
 for(let i=1;i<piers.length;i++){
  const r=(piers[i]-piers[i-1])/2
  for(const z of [-26.7,-22.3])arc(g,chalk,piers[i]-r,6.19,z,r,1.43,.17,.52)
 }
 for(const s of signs)g.box(plaster,door+s*2.08,4.31,-29.1,.2,7.32,2.4)
 floor(g,plaster,-44.6,-40.4,-30.5,-28.1,8.05)
 block(g,plaster,-44.5,-40.5,-28.1,-27.9,7.3,7.97)
 arc(g,chalk,door,6.24,-27.97,2,1.25,.24,.35)
 gateQueens(g)
 innerGate(g)
 entryFlight(g)
}
function gatheredCloth(oval){
 // The gathered skirt falls in unequal folds, with a knee exposed
 // on the other side. Carry the cloth around the back of the support.
 for(let i=0;i<6;i++){
  const h=.68+.086*Math.cos(i*.91)
  oval(-.26+i*.104,5.25+.04*i-h,-.37,.081,h,.127,-.23+i*.092)
 }
 for(let i=0;i<4;i++)oval(-.31+i*.113,4.76+.088*i,.34,.085,.59-.07*i,.123,.36)
 for(let i=0;i<3;i++)oval(.29,5.17+i*.074,.04,.13,.087,.45,-.18)
}

// The support is carved as one leaning mass, with compressed shoulders,
// crossed forearms, a projecting knee and the cloth gathered to one hip.
function giant(g,x,z,s){
 const stone=g.lime
 const oval=(u,y,v,w,h,d,r=0)=>g.obj(g.oval,stone,x+s*u,y,z+v,w,h,d,0,0,r*s)
 g.shadow(x,z,2.42,2.42,hall+.012)
 for(const [y,b,h] of [[2.83,1.3,.2],[3.32,1.12,.8],[3.79,1.22,.16]]){
  g.box(g.grey,x,y,z,b,h,b)
 }
 oval(-.08,4.76,0,.37,1.03,.44)
 oval(.01,5.62,0,.36,.53,.42)
 oval(.08,5.99,0,.39,.39,.6)
 for(const k of signs){
  const shift=k===1?.26:0
  oval(.15+shift,3.94,.27*k,.29,.12,.145)
  oval(.05+shift,4.37,.27*k,.17,.48,.16,-.15)
  oval(.12+shift,4.94,.25*k,.22,.53,.23,.33)
  oval(.33,5.95,.21*k,.14,.21,.23)
  oval(.04,6.03,.53*k,.21,.26,.18)
  oval(.26,5.84,.6*k,.16,.37,.15,.68)
  oval(.46,5.83,.48*k,.13,.31,.14,-.38)
  oval(.5,6.07,.35*k,.11,.17,.13)
 }
 gatheredCloth(oval)
 oval(.45,6.07,0,.26,.29,.244,.44)
 oval(.63,5.98,0,.132,.2,.17)
 oval(.757,5.96,0,.06,.085,.044)
 for(let i=-2;i<=2;i++){
  oval(.66,6.14,.074*i,.088,.117,.075)
  oval(.69,5.79+.02*Math.abs(i),.059*i,.067,.115,.056)
 }
 capital(g,x,6.57,z,1.05)
 for(const k of signs){
  const front=z+k*.49
  g.orb(chalk,x,6.93,front,.139,.148,.063)
  for(const u of signs)g.obj(g.oval,plaster,x+u*.155,6.9,front,.072,.149,.061,0,0,-u*.79)
 }
}
function guardBays(g,z){
 for(const s of signs){
  giant(g,door+s*2.5,z,-s)
  // Small spot heads mounted on the capital, above the shoulders.
  g.orb(g.glow,door+s*1.88,6.51,z+.47,.067,.058,.068)
  const x=door+s*7.31
  g.box(plaster,x,4.65,z,.39,3.84,.91)
  capital(g,x,6.57,z,.47)
  arc(g,plaster,door+s*4.85,6.7,z,2.36,1.26,.19,.56)
  arc(g,chalk,door+s*2.5,6.7,z-3,3,1.26,.21,.47,H)
 }
 arc(g,plaster,door,6.7,z,2.5,1.27,.23,.61)
 arc(g,chalk,door,6.7,z,2.48,1.18,.08,.68)
 pendant(g,door,5.97,z-2.95,7.99)
}
function windowBay(g,x,z){
 const m=0xc9d2d1
 g.box(g.day,x,4.92,z,.07,2.96,2.27)
 frame(g,putty,x+.005,4.89,z,2.39,3.09,.16,.22,H)
 for(let i=-1;i<=1;i++)g.box(chalk,x,4.92+i*.76,z,.15,.065,2.31)
 g.box(chalk,x,4.92,z,.16,3,.105)
 g.box(m,x,3.12,z,.15,.61,2.46)
 g.box(chalk,x,3.4,z,.37,.09,2.63)
 arc(g,plaster,x,6.4,z,1.25,.44,.17,.24,H)
}
// Fixed, subdued impression of the opposite portal and vaults in the
// arched glass. Keep the end wall solid; this is not another passage.
function mirrorView(c){
 c.beginPath()
 c.ellipse(128,67,128,67,0,P,2*P)
 c.lineTo(256,384);c.lineTo(0,384);c.closePath();c.clip()
 const haze=c.createLinearGradient(0,0,0,384)
 haze.addColorStop(0,'#918f7d');haze.addColorStop(.6,'#cec8b6');haze.addColorStop(1,'#898578')
 c.fillStyle=haze
 c.fillRect(0,0,256,384)
 for(const r of [125,97,76,59]){
  const y=276-r*1.52
  c.beginPath()
  c.moveTo(128-r,313+r*.4)
  c.ellipse(128,y,r,r*.54,0,P,2*P)
  c.lineTo(128+r,313+r*.4)
  c.strokeStyle='#7d796c66';c.lineWidth=6;c.stroke()
  c.strokeStyle='#f8efd933';c.lineWidth=3;c.stroke()
 }
 c.fillStyle='#777566'
 c.fillRect(88,217,80,113)
 c.fillStyle='#aca996'
 c.fillRect(96,226,64,101)
 c.fillStyle='#e3dfc5'
 c.fillRect(124,239,8,16)
}

function mirror(g){
 const x=door
 const glass=new T.MeshStandardMaterial({map:g.paint(256,384,mirrorView),alphaTest:.5,roughness:.27})
 g.face(glass,x,5.08,-61.7,3.1,4.32)
 for(const s of signs){
  g.box(g.grey,x+s*1.63,4.74,-61.65,.24,3.8,.29)
  g.box(g.brass,x+s*1.48,4.74,-61.6,.045,3.8,.16)
 }
 arc(g,g.grey,x,6.52,-61.61,1.62,.8,.26,.27)
 arc(g,gilt,x,6.52,-61.48,1.49,.72,.055,.05)
 g.orb(g.grey,x,7.38,-61.42,.45,.53,.18)
 g.orb(plaster,x,7.42,-61.23,.22,.28,.09)
}
function portrait(c){
 const ground=c.createLinearGradient(0,0,0,320)
 ground.addColorStop(0,'#45495a')
 ground.addColorStop(.74,'#888781')
 ground.addColorStop(1,'#2d2726')
 c.fillStyle=ground
 c.fillRect(0,0,224,320)
 function oval(x,y,w,h,t,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,t,0,2*P)
  c.fill()
 }
 for(let i=0;i<32;i++){
  const t=(i+1)/33
  oval(106+38*Math.sin(t*6),201,9,92,.42*Math.sin(t*6),['#181619','#807669','#322e30','#c9bb9e'][i%4])
 }
 oval(117,121,22,44,.03,'#292632')
 oval(116,114,5,39,.63,'#7ebac1')
 oval(116,68,16,19,0,'#e1d8cc')
 oval(112,74,12,16,0,'#d7a07d')
 oval(107,73,4,1,.04,'#502f24')
 oval(111,81,3,1,.03,'#994d46')
 for(const s of signs){
  oval(116+s*28,132,7,39,-s*.19,'#443938')
  oval(116+s*34,171,5,12,0,'#d7a07d')
 }
 for(let i=0;i<140;i++)oval(116+24*Math.sin(i),99+16*Math.sin(i*37),1.2,2,i,'#eee0ce92')
}
const ink=0x343135,red=0x861c25
// The three fanlights mark the shop, till and cloakroom (visitor guide,
// Jan 2025, pp. 14–22). Keep the recesses within the modelled hall.
// Ground plan 602: the shop strip behind the arches is about 3/4 of
// a pier pitch. V16 and Binu 21 show daylight beyond the open leaves.
function shopRoom(g){
 const back=-51.8,front=-49.8
 block(g,plaster,back-.2,back,-39.6,-30.52,hall,8.02)
 for(const z of [-39.5,-30.62])block(g,plaster,back,front,z-.1,z+.1,hall,8.02)
 floor(g,putty,back,front,-39.4,-30.72,hall+.005)
 floor(g,plaster,back,front,-39.4,-30.72,8.14)
 const fan=new T.CircleGeometry(1.16,24,0,P)
 for(const z of [-38,-32.8]){
  windowBay(g,back+.07,z)
  g.obj(fan,g.day,back+.09,6.4,z,1,.36,1,H)
 }
 for(const y of [3.36,3.8,4.24,4.68]){
  g.box(chalk,-50.6,y,-39.2,1.56,.045,.4)
  for(let i=-2;i<=2;i++)g.box(i%2?shadow:ochre,-50.6+i*.29,y+.15,-39.18,.19,.25,.23)
 }
 // Stock runs between windows, leaving the view through both arches.
 for(let i=0;i<5;i++){
  const y=3.05+i*.46
  g.box(chalk,back+.23,y,-35.4,.46,.045,2.48)
  for(let j=-3;j<=3;j++)g.box(j%2?bronze:gilt,back+.27,y+.17,-35.4+j*.34,.2,.29,.26)
 }
}
function shopFront(g){
 const x=-47.96
 for(const [a,b] of [[-47,-45.4],[-42.6,-39.4],[-36.6,-34.2],[-31.4,-30.72]]){
  block(g,plaster,-49.8,x,a,b,hall,8.02)
 }
 block(g,plaster,-49.8,x,-47,-30.72,5.75,8.02)
 floor(g,putty,-49.8,x,-47,-30.72,hall+.005)
 const fan=new T.CircleGeometry(1.38,24,0,P)
 for(const z of [-32.8,-38,-44]){
  frame(g,putty,x,4.2,z,2.88,3.06,.12,.19,H)
  g.obj(fan,ochre,x+.02,5.8,z,1,.67,1,H)
  for(const r of [.64,1.4])arc(g,putty,x+.062,5.8,z,r,r*.67,.084,.063,H)
  for(let i=1;i<8;i++){
   const t=i*P/8
   g.rod(putty,[x+.07,5.8,z],[x+.07,5.8+.92*Math.sin(t),z+1.37*Math.cos(t)],.024)
  }
  for(const s of signs){
   const edge=z+s*1.35
   // Openwork upper leaf; the rails must not fill the glazing.
   g.box(putty,x-.65,3.07,edge,1.3,.68,.08)
   for(const u of [-1.245,-.055])g.box(putty,x+u,4.56,edge,.11,2.34,.08)
   g.box(putty,x-.65,5.63,edge,1.1,.2,.08)
   frame(g,chalk,x-.65,4.45,edge-s*.04,1.08,2.13,.052,.04)
   for(let j=-2;j<=2;j++)g.box(chalk,x-.65,4.45+j*.36,edge-s*.04,1.08,.04,.05)
  }
 }
 shopRoom(g)
}
function cloakroom(g){
 g.box(shadow,-49.5,3.81,-44,.53,2.16,2.54)
 for(let row=0;row<6;row++)for(let col=0;col<6;col++){
  const y=3.08+row*.31,z=-45.025+col*.41
  g.box(ink,-49.22,y,z,.06,.293,.39)
  g.box(putty,-49.18,y+.061,z+.119,.027,.077,.055)
  g.box(g.brass,-49.17,y-.045,z+.119,.028,.045,.035)
 }
 for(const s of signs){
  const z=-44+s*1.04
  for(const x of [-48.92,-48.11]){
   g.box(chalk,x,3.6,z,.047,1.74,.047)
   g.box(ink,x,2.75,z,.1,.04,.36)
  }
  g.box(chalk,-48.515,4.44,z,.87,.084,.065)
  for(let i=0;i<6;i++){
   const x=-48.84+i*.13
   g.rod(g.brass,[x,4.44,z],[x,4.51,z-s*.08],.012)
  }
 }
}
function showcase(g,x,z,width,r){
 const piece=(m,u,y,v,w,h,d)=>g.box(m,x+u*Math.cos(r)+v*Math.sin(r),y,
  z-u*Math.sin(r)+v*Math.cos(r),w,h,d,r)
 piece(chalk,0,3.29,0,width,.91,.86)
 piece(bronze,0,3.765,0,width+.02,.04,.87)
 piece(g.glow,0,3.33,.435,width-.12,.66,.02)
 piece(chalk,0,3.33,.49,width,.03,.13)
 const count=Math.floor(width/.26)
 for(let i=0;i<count;i++){
  const u=(i-(count-1)/2)*.26
  for(const j of [0,1]){
   const y=3.01+j*.34,h=.15+.035*((i+j)%4)
   piece([red,bronze,gilt,shadow][(i+j)%4],u,y+h/2,.48,.21,h,.069)
   piece(ochre,u,y+h*.63,.519,.15,.035,.01)
  }
 }
 for(const s of signs)for(const t of signs)g.orb(ink,x+s*(r?.34:width/2-.1),2.79,z+t*(r?width/2-.1:.34),.055,.061,.055)
 g.shadow(x,z,r?1.52:width+.6,r?width+.6:1.52,hall+.011)
}
function ticketDesk(g){
 showcase(g,-47.18,-38,4.26,H)
 for(const s of signs){
  const z=-38+s*1.34
  g.box(ink,-47.23,3.92,z,.14,.27,.12)
  g.box(ink,-47.23,4.09,z,.066,.32,.49,0,0,.2)
  g.box(ink,-46.86,3.831,z,.15,.09,.13)
  g.box(chalk,-46.92,3.801,z-s*.45,.25,.032,.34)
  g.box(red,-45.09,hall+.007,z,3.02,.014,1.09)
 }
 showcase(g,-44.95,-38,1.36,0)
 g.box(chalk,-44.95,4.03,-38,.069,.51,.069)
 for(const y of [3.8,4.26]){
  g.box(gilt,-44.95,y,-38,.79,.028,.59)
  for(let i=-2;i<=2;i++)g.box(bronze,-44.95+i*.138,y+.089,-38,.099,.15,.11)
 }
 showcase(g,-48.64,-32.8,2.32,H)
}
function plaque(g,x,y,z,w,h,r,text){
 const map=g.paint(512,160,c=>{
  c.fillStyle='#353236'
  c.fillRect(0,0,512,160)
  c.fillStyle='#fff9ee'
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 82px sans-serif'
  c.fillText(text,256,84,476)
 })
 g.face(new T.MeshStandardMaterial({map}),x,y,z,w,h,r)
}
function wayfinding(g){
 // WC beside the entrance; the cloakroom arrow faces returning visitors.
 const x=-38.6
 g.box(putty,x,3.9,-30.77,1.15,2.34,.1)
 frame(g,shadow,x,3.88,-30.83,1.18,2.39,.06,.045)
 frame(g,putty,x,3.88,-30.82,1.36,2.51,.12,.14)
 for(const [y,h] of [[3.26,.69],[4.36,1.19]])frame(g,plaster,x,y,-30.84,.85,h,.046,.048)
 g.orb(g.brass,x+.45,3.79,-30.9,.05,.074,.05)
 plaque(g,x,4.36,-30.846,.25,.19,P,'WC')
 g.box(red,door,hall+.007,-31.44,2.21,.014,1.42)
 g.cyl(ink,-44.12,2.75,-46.31,.18,.04)
 g.cyl(ink,-44.12,3.32,-46.31,.018,1.13)
 g.box(chalk,-44.12,3.95,-46.31,.48,.62,.034)
 plaque(g,-44.12,3.95,-46.33,.48,.18,P,'Garderobe →')
}
function ticketCheck(g){
 // Draped check-in table at the last giant; shoe covers at the passage.
 g.cyl(chalk,-41.15,3.29,-47,.48,1.12,.42,24)
 g.cyl(plaster,-41.15,3.86,-47,.43,.032,.43,24)
 g.box(ink,-41.15,3.913,-47,.21,.076,.12)
 g.cyl(chalk,-36.35,2.75,-56.42,.19,.04)
 g.cyl(chalk,-36.35,3.47,-56.42,.023,1.44)
 g.box(ink,-36.35,4.22,-56.42,.04,.32,.53)
 plaque(g,-36.327,4.22,-56.42,.51,.3,H,'EXIT')
 for(const s of signs){
  const z=axis+s*1.56
  for(const x of [-33.78,-33.19,-32.6]){
   g.box(shadow,x,3.16,z,.51,.86,.46)
   g.box(putty,x,3.57,z,.54,.11,.5)
   g.box(ink,x,3.63,z,.47,.02,.43)
   g.box(0x34659b,x,3.7,z+s*.195,.35,.17,.047)
  }
 }
}
function service(g){
 shopFront(g)
 cloakroom(g)
 ticketDesk(g)
 wayfinding(g)
 ticketCheck(g)
}
function gateway(g,x){
 for(const [a,b] of [[-60.6,-59.9],[-57.3,-56.6]])block(g,plaster,x-.12,x+.12,a,b,hall,8)
 block(g,plaster,x-.12,x+.12,-59.9,-57.3,6.18,8)
 frame(g,putty,x,4.46,axis,2.76,3.64,.21,.38,H)
 g.box(putty,x,6.63,axis,.51,.16,3.42)
 for(const s of signs)g.box(bronze,x,4.46,axis+s*1.26,.36,3.46,.08)
}
// Intersect the two barrel profiles over each pair of giant supports.
// The four patches meet along the diagonals; normals split at the groins.
function guardVaults(g){
 const xyz=[],index=[]
 for(let side=0;side<4;side++){
  const a=side*H,c=Math.cos(a),s=Math.sin(a)
  for(let i=0;i<=12;i++){
   const t=i*P/24,r=Math.sin(t),y=1.27*Math.cos(t)
   const k=xyz.length/3
   if(i===0){
    xyz.push(0,y,0)
    continue
   }
   for(const u of signs)xyz.push(r*(c-u*s),y,r*(s+u*c))
   index.push(i===1?k-1:k-2,k,k+1)
   if(i>1)index.push(k-2,k+1,k-1)
  }
 }
 const shell=g.texturedTriangles(xyz,null,index)
 for(const z of rows.slice(1)){
  g.obj(shell,chalk,door,6.7,z+3,2.5,1,3)
  for(const s of signs)g.obj(shell,chalk,door+s*4.85,6.7,z+3,2.35,1,3)
 }
}

function guardRoom(g){
 checks(g,-50,-35,-62,-30.6)
 floor(g,chalk,-50,-35,-62,-30.5,8.14)
 block(g,plaster,-50,-49.8,-62,-39.4,hall,8.03)
 block(g,plaster,-50,-35,-62,-61.8,hall,8.03)
 for(const [a,b] of [[-50,-43.8],[-41.2,-35]])block(g,plaster,a,b,-30.72,-30.5,hall,8.03)
 block(g,plaster,-43.8,-41.2,-30.72,-30.5,6,8.03)
 for(const [a,b] of [[-62,-60.6],[-56.6,-30.5]])block(g,plaster,-35.2,-35,a,b,hall,8.03)
 for(const x of [-35.11,-31.32])gateway(g,x)
 checks(g,-35,-31.32,-60.6,-56.6)
 floor(g,plaster,-35,-31.32,-60.6,-56.6,8.14)
 for(const s of signs)g.box(plaster,-33.16,5.37,axis+s*1.92,3.7,5.28,.16)
 pendant(g,-33.25,5.91,axis,8)
 for(const z of rows)guardBays(g,z)
 guardVaults(g)
 for(const z of [-50,-54.4,-58.6])windowBay(g,-49.73,z)
 for(const z of [-33,-38,-49,-54])windowBay(g,-35.27,z)
 const painting=new T.MeshStandardMaterial({map:g.paint(224,320,portrait)})
 g.face(painting,-35.31,5.08,-44,2.52,3.54,-H)
 frame(g,gilt,-35.31,5.08,-44,2.58,3.6,.105,.15,H)
 frame(g,putty,-35.29,5.08,-44,2.74,3.76,.11,.14,H)
 mirror(g)
 service(g)
}
function flight(g,x,y,z,n,run,r,w){
 const along=(u,h,d)=>[x+Math.cos(r)*u-Math.sin(r)*d,y+h,z-Math.sin(r)*u-Math.cos(r)*d]
 for(let i=0;i<n;i++){
  const h=(i+1)*rise,d=i*run,depth=y-hall+h
  g.box(g.marble,...along(0,h-depth/2,d+run/2),w,depth,run,r)
  g.box(chalk,...along(0,h-.024,d),w,.047,.045,r)
  const end=d+run-(i===n-1?0:.029)
  g.face(g.runner,...along(0,h+.012,(d-.029+end)/2),2,end-d+.029,r,-H)
  g.face(g.runner,...along(0,h-rise/2,d-.029),2,rise+.026,r)
  g.rod(g.brass,along(-1.09,h+.027,d+run-.055),along(1.09,h+.027,d+run-.055),.016)
 }
 const length=n*run,angle=Math.atan2(rise,run),edge=.1-w/2
 for(const [h,b,t,m] of [[.12,.27,.25,plaster],[.24,.22,.042,gilt],[.98,.24,.14,chalk],[1.08,.26,.065,g.brass]]){
  g.box(m,...along(edge,n*rise/2+h,length/2),b,t,Math.hypot(n*rise,length)+.04,r,angle)
 }
 for(let i=0;i<=n;i++){
  const point=h=>along(edge,h+i*rise,i*run)
  g.box(chalk,...point(.59),.144,.77,.111,r)
  for(const a of [.31,.85])g.box(g.brass,...point(a),.183,.047,.142,r)
  g.rod(g.brass,point(.3),point(.91),.063)
 }
}
function carpet(g,x,y,z,w,d,r=0){
 g.face(repeated(g.braid,1,d/.36),x,y+.012,z,w,d,r,-H)
}
function stair(g){
 floor(g,g.marble,-31.32,-18,-60.4,-50.6,hall)
 flight(g,-29.51,hall,foot,10,.33,P,3.42)
 block(g,g.marble,-31.22,left,corner,-50.6,hall,first)
 flight(g,left,first,-52.45,20,.3,-H,3.7)
 block(g,g.marble,right,-18,corner,-50.6,hall,second)
 flight(g,-19.9,second,corner,12,.33,0,3.8)
 block(g,plaster,right,-18,-60.4,-58.26,hall,upper)
 // Newels tie the inside rails together at the two level turns.
 for(const [x,y] of [[left,first],[right,second]]){
  g.cyl(chalk,x,y+.52,corner,.234,1.04)
  g.cyl(g.brass,x,y+1.064,corner,.246,.076)
 }
 // Butt the braid at the turns: no coincident carpet faces.
 carpet(g,-30.915,hall,axis,2,.81,-H)
 // V25/V60: the stair runner crosses the visitor line, continuing to
 // the historical threshold. Keep the centre plain where the braids meet.
 g.box(0x8c182a,-29.51,hall+.006,axis,2,.012,2)
 carpet(g,-29.51,hall,-59.995,2,.79,P)
 carpet(g,-25.155,hall,axis,2,6.71,-H)
 for(const [x,y,u,length] of [[-29.51,first,-28.155,.71],[-19.9,second,-21.35,.9]]){
  carpet(g,x,y,-52.875,2,2.85)
  carpet(g,u,y,-52.45,2,length,-H)
 }
 carpet(g,-19.9,upper,-60.08,2,3.64)
 carpet(g,-22.8,upper,-62.9,2,17.54,-H)
 g.box(chalk,-21.7,8.94,-59.33,.22,1.06,2.14)
 g.box(g.brass,-21.7,9.49,-59.33,.23,.065,2.14)
}

function wallLamp(g,x,y,z){
 g.orb(g.brass,x,y,z,.22,.4,.081)
 for(const s of [-1,0,1]){
  const a=x+s*.19,b=y+.22-.14*Math.abs(s)
  g.rod(g.brass,[x,y-.27,z],[a,b,z+.22],.027)
  g.cyl(chalk,a,b+.13,z+.22,.034,.25,.034,8)
  g.orb(g.glow,a,b+.28,z+.22,.06,.113,.06)
 }
}
function lowerPortal(g){
 // The leaves sit back in the passage. Keep the full reveal clear to the marble floor.
 for(const [a,b] of [[-31.22,-30.4],[-28,-26.3],[-24.7,right]])block(g,plaster,a,b,-60.4,-60.21,hall,upper)
 block(g,plaster,-30.4,-28,-60.4,-60.21,6.08,upper)
 const x=-29.2
 for(const s of signs){
  g.box(putty,x+s*1.31,4.405,-60.13,.22,3.35,.16)
  g.box(chalk,x+s*1.31,4.405,-60.03,.12,3.35,.04)
 }
 g.box(putty,x,6.19,-60.11,2.84,.22,.2)
 g.box(gilt,x,6.325,-60.09,2.94,.05,.24)
 g.box(chalk,x,6.42,-60.06,3.12,.14,.3)
}
// Between the two lamps, behind the urn in the descending view (V60).
function footNiche(g){
 const x=-25.5,spring=5.52
 const wall=new T.Shape()
 wall.moveTo(-.8,upper-spring)
 wall.lineTo(-.8,0)
 wall.absarc(0,0,.8,P,0,true)
 wall.lineTo(.8,upper-spring)
 wall.closePath()
 const head=new T.ExtrudeGeometry(wall,{depth:.53,bevelEnabled:false})
 g.obj(head,plaster,x,spring,-60.74,1,1,1)
 block(g,putty,x-.8,x+.8,-60.83,-60.74,hall,upper)
 floor(g,g.marble,x-.8,x+.8,-60.74,-60.4,hall)
 for(const s of signs){
  const u=x+s*1.76
  block(g,plaster,x+s*.8-.04,x+s*.8+.04,-60.74,-60.21,hall,spring)
  g.box(chalk,x+s*.8,(hall+spring)/2,-60.16,.11,spring-hall,.12)
  g.box(ochre,u,5.59,-60.17,1.22,4.86,.11)
  wallLamp(g,u,5.33,-59.98)
 }
 arc(g,chalk,x,spring,-60.16,.8,.8,.11,.12)
 // Binu 20: a second closed pair ends the transverse runner under the return.
 for(const s of signs){
  const z=axis+s*.49
  g.box(chalk,right-.04,4.31,z,.08,3.16,.97)
  for(const [y,h] of [[3.31,.86],[4.92,1.63]])frame(g,putty,right-.09,y,z,.75,h,.046,.045,H)
  g.orb(g.brass,right-.14,3.91,axis+s*.09,.05,.07,.05)
 }
 frame(g,putty,right-.1,4.34,axis,2.08,3.29,.12,.17,H)
}
function landingRail(g){
 // Pierced white arcade, with a solid tablet at each third (601 and V59).
 const z=-60.4,x=-26.95
 for(const [y,h,d,m] of [[.1,.2,.44,chalk],[.21,.04,.32,gilt],[.98,.14,.29,chalk],[1.08,.065,.32,g.brass]]){
  g.box(m,x,upper+y,z,8.1,h,d)
 }
 for(let i=0;i<=24;i++){
  const u=-31+i*.3375
  if(i%8===0){
   g.box(chalk,u,upper+.57,z,.36,.78,.34)
   for(const s of signs)frame(g,gilt,u,upper+.57,z+s*.17,.25,.58,.021,.029)
  }else{
   g.box(chalk,u,upper+.56,z,.108,.72,.16)
   for(const y of [.29,.84])g.box(g.brass,u,upper+y,z,.156,.056,.19)
   g.rod(g.brass,[u,upper+.31,z],[u,upper+.82,z],.085)
  }
  if(i<24)arc(g,gilt,u+.16875,upper+.79,z,.134,.119,.034,.176,0,6)
 }
}

function stairHead(g){
 // Match the gallery opening in shell.js, leaving solid piers at both ends.
 for(const [a,b] of [[-31.22,-31],[-22.9,-21.2],[-18.8,-18]]){
  block(g,plaster,a,b,-60.51,-60.21,upper,14.82)
 }
 block(g,plaster,-31,-22.9,-60.51,-60.21,upper+5.8,14.82)
 block(g,plaster,-21.2,-18.8,-60.4,-60.21,upper+3.35,14.82)
 for(const x of [-31,-22.9]){
  g.box(chalk,x,11.33,-60.39,.14,5.8,.49)
  g.box(gilt,x,11.33,-60.135,.038,5.8,.028)
 }
 g.box(chalk,-26.95,14.23,-60.39,8.3,.19,.53)
 g.box(gilt,-26.95,14.16,-60.39,8.27,.047,.55)
 landingRail(g)
 wallLamp(g,-22.4,10.96,-60.12)
 // Matching lunettes over the flight and the turn to Tårngalleriet (pp. 27, 59).
 lunette(g,-20,12.22,-60.14,0)
 lunette(g,-14.2,12.345,-62.9,-H)
 for(const x of [-21.24,-18.76])g.box(gilt,x,10.13,-60.18,.067,3.4,.09)
 for(const [y,h,d,m] of [[11.85,.14,.21,chalk],[11.96,.07,.24,gilt],[12.15,.095,.25,chalk]]){
  g.box(m,-20,y,-60.21,3.2,h,d)
 }
 for(let i=-13;i<=13;i++)g.box(gilt,-20+i*.115,12.07,-60.13,.052,.15,.1)
}
function lunette(g,x,y,z,r){
 arc(g,g.brass,x,y,z,1.94,1.61,.079,.17,r)
 arc(g,chalk,x,y,z,1.78,1.46,.26,.18,r)
 arc(g,gilt,x,y,z,1.62,1.32,.052,.17,r)
 const c=Math.cos(r),s=Math.sin(r)
 g.box(chalk,x,y-.038,z,3.98,.083,.162,r)
 for(let i=1;i<14;i++){
  const t=i*P/14,u=1.78*Math.cos(t),v=y+1.46*Math.sin(t)
  g.box(putty,x+u*c+.09*s,v,z-u*s+.09*c,.22,.151,.033,r,0,t-H)
  g.orb(gilt,x+u*c+.115*s,v,z-u*s+.115*c,.044,.044,.044)
 }
}
// Tonal study of the large woven field between the two lit bays.
function wallHanging(c){
 const sky=c.createLinearGradient(0,0,0,288)
 sky.addColorStop(0,'#53483f')
 sky.addColorStop(.52,'#d3b898')
 sky.addColorStop(1,'#584134')
 c.fillStyle=sky
 c.fillRect(0,0,384,288)
 function dab(color,x,y,w,h,t){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,t,0,2*P)
  c.fill()
 }
 for(let i=0;i<80;i++){
  const t=i*2.35
  dab(i%2?'#ead6b856':'#66564342',192+190*Math.sin(t),86+60*Math.cos(i),62,14,.34*Math.sin(t))
 }
 for(let i=0;i<33;i++){
  const x=6+i*11.6,y=151+Math.sin(7*i)*27+i%4*17
  dab(['#8b4839','#d5a567','#594738','#494944','#c7b59d'][i%5],x,y+51,19,57,.48*Math.sin(i))
  dab('#dbb288',x,y,9,13,.35)
  dab('#644533',x-3,y-9,11,7,-.29)
 }
 c.fillStyle='#ffe2a721'
 for(let i=0;i<384;i+=2)c.fillRect(i,0,1,288)
}

// Two tall, recessed lights flank the hanging above the court-side flight.
// A luminous back to the reveal keeps the indoor and outdoor shells separate.
function stairLight(g,x){
 const z=-50.6
 g.box(g.day,x,10.72,z+.38,2.22,3.64,.06)
 for(const s of signs){
  g.box(plaster,x+s*1.17,10.72,z+.19,.14,3.64,.48)
  g.box(chalk,x+s*.55,10.72,z+.312,.044,3.64,.065)
  for(let i=0;i<4;i++){
   g.box(i%2?ochre:gilt,x+s*(.82+.084*i),10.75,z+.082-i*.027,.109,3.61,.14)
  }
  g.box(ochre,x+s*.668,12.12,z-.04,.24,1.42,.15,0,0,s*.82)
 }
 g.box(chalk,x,10.72,z+.294,.091,3.64,.086)
 for(let i=0;i<=6;i++)g.box(chalk,x,8.92+i*.6,z+.292,2.2,i===3?.106:.052,.062)
 for(const y of [8.88,12.56])g.box(chalk,x,y,z+.12,2.45,.12,.65)
 for(let i=-4;i<=4;i++)g.box(chalk,x+i*.24,9.23,z-.08,.093,.65,.14)
 g.box(gilt,x,9.56,z-.08,2.37,.057,.17)
 arc(g,chalk,x,12.54,z-.08,1.22,1.21,.18,.23)
 arc(g,gilt,x,12.54,z-.08,1.095,1.08,.052,.25)
}
function stairWell(g){
 floor(g,chalk,-31.42,-17.8,-60.4,-50.4,14.95)
 block(g,plaster,-31.42,-31.22,-56.6,-50.4,hall,14.84)
 block(g,plaster,-31.42,-31.22,-60.4,-56.6,7.99,14.84)
 for(const [a,b] of [[-31.42,-30.61],[-28.41,-21],[-18.8,-17.8]]){
  block(g,plaster,a,b,-50.6,-50.4,hall,14.84)
 }
 for(const x of [-29.51,-19.9]){
  block(g,plaster,x-1.1,x+1.1,-50.6,-50.4,hall,8.92)
  block(g,plaster,x-1.1,x+1.1,-50.6,-50.4,12.52,14.84)
  stairLight(g,x)
 }
 block(g,plaster,-18,-17.8,-60.4,-50.6,hall,14.84)
 lowerPortal(g)
 stairHead(g)
 const hanging=new T.MeshStandardMaterial({map:g.paint(384,288,wallHanging),roughness:.92})
 g.face(hanging,-24.7,11.44,-50.73,5.63,4.52,P)
 frame(g,gilt,-24.7,11.44,-50.71,5.75,4.64,.132,.18)
 frame(g,chalk,-24.7,11.44,-50.71,6.03,4.92,.133,.16)
 for(const [a,b] of [[-31.2,-28],[-28,-24.3],[-24.3,-21.4],[-21.4,-18]]){
  g.box(ochre,(a+b)/2,6.17,-50.64,b-a-.35,3.63,.105)
  frame(g,chalk,(a+b)/2,6.17,-50.71,b-a-.62,3.32,.04,.04)
 }
 for(const z of [-52.96,-57.75]){
  g.box(ochre,-18.05,6.16,z,.11,3.66,4.27)
  frame(g,chalk,-18.12,6.16,z,4,3.41,.054,.04,H)
  frame(g,gilt,-18.12,11.39,z,4.26,5.31,.069,.059,H)
  frame(g,gilt,-18.14,11.39,z,4.02,5.12,.032,.029,H)
 }
 for(const [y,b,h,m] of [[4.13,.23,.14,chalk],[8.18,.24,.21,chalk],[8.32,.28,.05,gilt],[14.25,.37,.09,gilt],[14.55,.55,.49,plaster]]){
  g.box(m,-24.6,y,-50.6,13.2,h,b)
  g.box(m,-18,y,-55.53,b,h,9.7)
  g.box(m,-31.2,y,-53.6,b,h,6)
 }
 footNiche(g)
}

function vase(g){
 const x=-27.31,z=-57.23
 for(const [y,r,t,h,m] of [[3.17,.37,.37,.88,chalk],[3.64,.4,.4,.08,gilt],[3.76,.21,.115,.17,plaster],[3.98,.115,.31,.29,chalk],[4.28,.31,.4,.32,chalk],[4.46,.43,.43,.045,gilt]]){
  g.cyl(m,x,y,z,r,h,t)
 }
 for(let i=0;i<32;i++){
  const t=i*2.4,r=Math.sqrt(i/32)*.45
  g.obj(g.oval,[0x945457,0x897347,0x99505a][i%3],x+r*Math.cos(t),4.97-r*r*2,z+r*Math.sin(t),.195,.172,.18)
 }
}
function standard(g){
 const x=-24,z=-56
 g.cyl(bronze,x,6.56,z,.066,7.66)
 g.cyl(bronze,x,3.01,z,.56,.58,.21)
 g.orb(g.brass,x,10.42,z,.14,.24,.14)
 g.box(g.brass,x,9.8,z,2.65,.058,.06)
 g.box(0x951d25,x,8.15,z,2.38,3.23,.055)
 for(const s of signs){
  const tail=new T.BufferGeometry()
  tail.setAttribute('position',new T.Float32BufferAttribute([0,6.55,0,s*1.19,6.55,0,s*1.19,4.94,0],3))
  tail.computeVertexNormals()
  g.obj(tail,new T.MeshStandardMaterial({color:0x951d25,side:T.DoubleSide}),x,0,z,1,1,1)
  g.box(chalk,x,8.15,z+s*.038,.31,3.2,.032)
  g.box(chalk,x,8.5,z+s*.044,2.38,.32,.029)
  g.box(gilt,x,8.5,z+s*.058,1.03,1.22,.045)
  for(const u of signs)for(const v of signs){
   g.box(u*v===1?0x365374:0xa7342d,x+u*.221,8.5+v*.262,z+s*.089,.39,.45,.03)
  }
  g.orb(g.brass,x,8.53,z+s*.126,.26,.39,.052)
 }
}
export function buildRoyalArrival(geometry,timber){
 const braidMap=geometry.paint(512,96,braid)
 const g={...geometry,brass:timber.brass,glow:timber.glow,
  checks:geometry.paint(384,384,checker),runner:repeated(braidMap,1,1),braid:braidMap,
  oval:new T.SphereGeometry(1,8,6),rod:rodBuilder(geometry.obj,6),
  day:new T.MeshBasicMaterial({color:0xe9f2f4}),
  marble:geometry.surface('marble_01',2,1,0xfff9ef),
  grey:geometry.surface('marble_01',1,1,0xc0afa0),
  lime:geometry.surface('marble_01',1,1,0xe3d5c1)}
 // The shared marble map is ochre. Cool its tint only in the gate and hall.
 const grey=geometry.surface('marble_01',1,1,0xa5bedf)
 const lime=geometry.surface('marble_01',1,1,0xe3f6ff)
 lime.emissive.setHex(0x484850)
 passage({...g,grey,marble:lime})
 guardRoom({...g,grey,lime})
 stairWell(g)
 stair(g)
 vase(g)
 standard(g)
 buildVestibule(g)
}
