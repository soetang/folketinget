import * as T from 'three'
import {rodBuilder} from '../render/rod.js'

const P=Math.PI,H=P/2,street=.65,hall=2.73,upper=8.43
const door=-42.5,axis=-52.6,turn=-22,foot=-27.4,corner=-54.6
const rise=(upper-hall)/34,landing=hall+18*rise
const rows=[-35,-41,-47],piers=[-49.8,-45,-40,-35.2],signs=[-1,1]

// Each flight occupies a disjoint strip, including at the inside of the elbow.
const paths=[
 [-54.5,-52.1,-25.58,-23.42],[-52.1,-32.8,-27.5,-21.5],
 [-44.05,-40.95,-30.12,-26],[-43.51,-41.49,-31.1,-30],
 [-49.5,-35.5,-55.5,-31],[-36,-34.4,-53.55,-51.65],
 [-34.6,-31.6,-54.1,-51.1],[-32,-30.7,-53.55,-51.65],
 [-30.8,-27.35,-59.9,-51],[-27.4,-18.4,-54.12,-51],
 [-21.52,-18.4,-59.85,-52],[-21.52,-18.48,-60.4,-59.7]
]
function inHall(x,z){
 if(x<-47.75&&z<-36&&z>-43)return false
 if(Math.abs(Math.abs(x-door)-2.5)<.97&&rows.some(r=>Math.abs(r-z)<.97))return false
 return true
}
function inStair(x,z){
 if(x>-27.9&&z<-54.12&&x<turn)return false
 if(x>-30.1&&x<-28.3&&z<-58.5)return false
 return true
}
export function arrivalOpen(x,z){
 if(!paths.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return false
 if(z>=-28)return !piers.some(a=>Math.abs(a-x)<.94&&Math.abs(Math.abs(z+24.5)-2.2)<.94)
 return x<-35?inHall(x,z):inStair(x,z)
}
function climb(distance,run,count){
 return Math.max(0,Math.min(distance/run,count))
}
export function arrivalHeight(x,z){
 if(x< -31.4)return street+climb(-26.4-z,.3,13)*.16
 if(x<turn)return hall+rise*climb(x-foot,.3,18)
 return z<=-59.08?upper:landing+rise*climb(corner-z,.28,16)
}
export function arrivalName(x,z){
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
 capital(g,x,6.08,z,1.01)
 g.shadow(x,z,2.6,2.6,.662)
}
function innerGate(g){
 const x=-32.31
 g.box(shadow,x,2.7,-24.5,.16,4.1,3.25)
 for(const s of signs){
  const z=-24.5+s*.79
  g.box(putty,x-.1,2.7,z,.14,4.1,1.54)
  for(const [y,h] of [[1.24,.72],[2.72,1.75],[4.14,.66]]){
   frame(g,shadow,x-.18,y,z,1.17,h,.067,.05,H)
   frame(g,plaster,x-.21,y,z,1.09,h-.08,.055,.04,H)
  }
  g.box(g.brass,x-.2,1.9,-24.5+s*.17,.08,.42,.12)
  g.orb(g.brass,x-.29,1.91,-24.5+s*.17,.07,.07,.07)
 }
 g.box(g.grey,x-.065,4.79,-24.5,.45,.2,3.7)
 const fan=new T.CircleGeometry(1.59,32,0,P)
 g.obj(fan,g.glow,x-.05,4.81,-24.5,1,1,1,-H)
 arc(g,g.grey,x-.12,4.81,-24.5,1.64,1.64,.18,.25,H)
 for(let i=0;i<7;i++){
  const t=(i+.5)*P/7
  const v=(a,r)=>[x-.16,4.81+r*Math.sin(a),-24.5+r*Math.cos(a)]
  g.rod(bronze,v(t,0),v(t,1.58),.025)
  for(const s of signs)for(let k=0;k<11;k++){
   const coil=j=>v(t+s*(.105+.094*Math.cos(j*.61)),1.18+.28*Math.sin(j*.61))
   g.rod(bronze,coil(k),coil(k+1),.023)
  }
 }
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
 floor(g,g.road,-54.5,-32,-28.1,-20.9,street)
 floor(g,plaster,-54.5,-32,-28.1,-20.9,8.05)
 block(g,plaster,-54.5,-52.25,-28.1,-26,street,7.97)
 block(g,plaster,-54.5,-52.25,-23,-20.9,street,7.97)
 block(g,plaster,-54.5,-52.25,-26,-23,4.8,7.97)
 block(g,plaster,-32.2,-32,-28.1,-20.9,street,7.97)
 block(g,plaster,-52.25,-32,-21.1,-20.9,street,7.97)
 for(const [a,b] of [[-52.25,-44.5],[-40.5,-32]]){
  block(g,plaster,a,b,-28.1,-27.9,street,7.97)
  block(g,g.grey,a,b,-27.92,-27.8,street,2.31)
  g.box(g.grey,(a+b)/2,.674,-26,b-a,.048,.25)
 }
 block(g,g.grey,-52.25,-32,-21.2,-21.08,street,2.31)
 g.box(g.grey,-42.25,.674,-23,19.5,.048,.25)
 for(const x of piers){
  for(const z of [-26.7,-22.3])gatePost(g,x,z)
  arc(g,plaster,x,6.19,-24.5,2.21,1.56,.27,.66,H)
  arc(g,chalk,x,6.19,-24.5,2.1,1.44,.095,.74,H)
 }
 for(const s of signs)g.box(plaster,door+s*2.08,4.31,-29.1,.2,7.32,2.4)
 floor(g,plaster,-44.6,-40.4,-30.5,-28.1,8.05)
 block(g,plaster,-44.5,-40.5,-28.1,-27.9,7.3,7.97)
 arc(g,chalk,door,6.24,-27.97,2,1.25,.24,.35)
 innerGate(g)
 entryFlight(g)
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
 for(let i=0;i<6;i++)oval(-.26+i*.104,4.55+.05*i,-.37,.106,.76,.14,-.15+i*.073)
 for(let i=0;i<3;i++)oval(.29,5.17+i*.074,.04,.13,.087,.45,-.18)
 oval(.45,6.07,0,.26,.29,.244,.44)
 oval(.63,5.98,0,.132,.2,.17)
 oval(.757,5.96,0,.06,.085,.044)
 for(let i=-2;i<=2;i++){
  oval(.66,6.14,.074*i,.088,.117,.075)
  oval(.69,5.79+.02*Math.abs(i),.059*i,.067,.115,.056)
 }
 capital(g,x,6.57,z,1.05)
}
function guardBays(g,z){
 for(const s of signs){
  giant(g,door+s*2.5,z,-s)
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
function mirror(g){
 const x=door
 g.box(0x909893,x,4.74,-55.76,3.1,3.58,.08)
 for(let j=0;j<4;j++){
  const w=2.84-j*.6
  frame(g,0xb7b5a8,x,4.76,-55.7+j*.005,w,w*.93,.085,.01)
 }
 for(const s of signs){
  g.box(g.grey,x+s*1.63,4.74,-55.65,.24,3.8,.29)
  g.box(g.brass,x+s*1.48,4.74,-55.6,.045,3.8,.16)
 }
 arc(g,g.grey,x,6.52,-55.61,1.62,.8,.26,.27)
 arc(g,gilt,x,6.52,-55.48,1.49,.72,.055,.05)
 g.orb(g.grey,x,7.38,-55.42,.45,.53,.18)
 g.orb(plaster,x,7.42,-55.23,.22,.28,.09)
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
function service(g){
 g.box(0x60534b,-48.95,3.24,-39.5,1.65,1.02,6.05)
 g.box(bronze,-48.95,3.78,-39.5,1.76,.11,6.2)
 for(let i=0;i<5;i++){
  const z=-37.1-i*1.2
  g.box(g.day,-48.11,3.29,z,.06,.54,1.13)
  g.box(putty,-48.06,3.28,z,.18,.036,1.12)
  for(let k=0;k<6;k++){
   g.box([gilt,shadow,bronze][k%3],-48.02,3.43,z-.4+k*.157,.12,.23,.12)
  }
  g.box(0x393337,-48.68,4.02,z,.08,.36,.54,0,0,.22)
  g.box(bronze,-48.68,3.91,z,.16,.27,.12)
 }
}
function gateway(g,x){
 for(const [a,b] of [[-54.6,-53.9],[-51.3,-50.6]])block(g,plaster,x-.12,x+.12,a,b,hall,8)
 block(g,plaster,x-.12,x+.12,-53.9,-51.3,6.18,8)
 frame(g,putty,x,4.46,axis,2.76,3.64,.21,.38,H)
 g.box(putty,x,6.63,axis,.51,.16,3.42)
 for(const s of signs)g.box(bronze,x,4.46,axis+s*1.26,.36,3.46,.08)
}
function guardRoom(g){
 checks(g,-50,-35,-56,-30.6)
 floor(g,chalk,-50,-35,-56,-30.5,8.14)
 block(g,plaster,-50,-49.8,-56,-30.5,hall,8.03)
 block(g,plaster,-50,-35,-56,-55.8,hall,8.03)
 for(const [a,b] of [[-50,-43.8],[-41.2,-35]])block(g,plaster,a,b,-30.72,-30.5,hall,8.03)
 block(g,plaster,-43.8,-41.2,-30.72,-30.5,6,8.03)
 for(const [a,b] of [[-56,-54.6],[-50.6,-30.5]])block(g,plaster,-35.2,-35,a,b,hall,8.03)
 for(const x of [-35.11,-31.32])gateway(g,x)
 checks(g,-35,-31.32,-54.6,-50.6)
 floor(g,plaster,-35,-31.32,-54.6,-50.6,8.14)
 for(const s of signs)g.box(plaster,-33.16,5.37,axis+s*1.92,3.7,5.28,.16)
 pendant(g,-33.25,5.91,axis,8)
 for(const z of rows)guardBays(g,z)
 for(const z of [-32.9,-44,-50,-53.5])windowBay(g,-49.73,z)
 for(const z of [-33,-38,-49])windowBay(g,-35.27,z)
 const painting=new T.MeshStandardMaterial({map:g.paint(224,320,portrait)})
 g.face(painting,-35.31,5.08,-44,2.52,3.54,-H)
 frame(g,gilt,-35.31,5.08,-44,2.58,3.6,.105,.15,H)
 frame(g,putty,-35.29,5.08,-44,2.74,3.76,.11,.14,H)
 mirror(g)
 service(g)
}
function flight(g,x,y,z,n,run,r){
 const along=(u,h,d)=>[x+Math.cos(r)*u-Math.sin(r)*d,y+h,z-Math.sin(r)*u-Math.cos(r)*d]
 for(let i=0;i<n;i++){
  const h=(i+1)*rise,d=i*run
  g.box(g.marble,...along(0,h/2,d+run/2),4,h,run,r)
  g.box(chalk,...along(0,h-.024,d),4,.047,.045,r)
  const end=d+run-(i===n-1?0:.029)
  g.face(g.runner,...along(0,h+.012,(d-.029+end)/2),2.28,end-d+.029,r,-H)
  g.face(g.runner,...along(0,h-rise/2,d-.029),2.28,rise+.026,r)
  g.rod(g.brass,along(-1.22,h+.027,d+run-.055),along(1.22,h+.027,d+run-.055),.016)
 }
 const length=n*run,angle=Math.atan2(rise,run)
 for(const [h,w,b,m] of [[.12,.27,.25,plaster],[.24,.22,.042,gilt],[.98,.24,.14,chalk],[1.08,.26,.065,g.brass]]){
  g.box(m,...along(-1.9,n*rise/2+h,length/2),w,b,Math.hypot(n*rise,length)+.04,r,angle)
 }
 for(let i=0;i<=n;i++){
  const point=h=>along(-1.9,h+i*rise,i*run)
  g.box(chalk,...point(.59),.17,.77,.111,r)
  for(const a of [.31,.85])g.box(g.brass,...point(a),.183,.047,.142,r)
  g.rod(g.brass,point(.3),point(.91),.063)
 }
}
function carpet(g,x,y,z,w,d,r=0){
 g.face(repeated(g.braid,1,d/.36),x,y+.012,z,w,d,r,-H)
}
function stair(g){
 floor(g,g.marble,-31.32,-18,-60.4,-50.6,hall)
 flight(g,foot,hall,axis,18,.3,-H)
 floor(g,g.marble,turn,-18,corner,-50.6,landing)
 block(g,plaster,turn,-21.89,corner,-50.6,hall,landing-.1)
 block(g,plaster,turn,-18,corner,corner+.1,hall,landing-.1)
 flight(g,-20,landing,corner,16,.28,0)
 block(g,plaster,turn,-18,-60.4,-59.08,hall,upper)
 for(const [x,y,z,w,d,r] of [[-29.36,hall,axis,2.28,3.92,-H],[-21.57,landing,axis,2.28,.86,-H],[-20,landing,-53.03,2.28,3.14,0],[-20,upper,-59.74,2.28,1.32,0]]){
  carpet(g,x,y,z,w,d,r)
 }
 g.box(chalk,-21.9,8.94,-59.74,.22,1.06,1.32)
 g.box(g.brass,-21.9,9.49,-59.74,.23,.065,1.32)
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
function stairWell(g){
 floor(g,chalk,-31.42,-17.8,-60.4,-50.4,14.95)
 block(g,plaster,-31.42,-31.22,-60.4,-54.6,hall,14.84)
 block(g,plaster,-31.42,-31.22,-54.6,-50.4,7.99,14.84)
 block(g,plaster,-31.42,-17.8,-50.6,-50.4,hall,14.84)
 block(g,plaster,-18,-17.8,-60.4,-50.6,hall,14.84)
 // The gallery shell faces into the gallery. Close its reverse here,
 // carrying both jambs and the soffit to the middle of the partition.
 block(g,plaster,-31.22,turn,-60.4,-60.21,hall,upper)
 for(const [a,b] of [[-31.22,-21.9],[-18.1,-18]]){
  block(g,plaster,a,b,-60.4,-60.21,upper,14.82)
 }
 block(g,plaster,-21.9,-18.1,-60.4,-60.21,upper+3.35,14.82)
 for(const [a,b] of [[-31.2,-28],[-28,-24.3],[-24.3,-21.4],[-21.4,-18]]){
  g.box(ochre,(a+b)/2,6.17,-50.64,b-a-.35,3.63,.105)
  frame(g,chalk,(a+b)/2,6.17,-50.71,b-a-.62,3.32,.04,.04)
  frame(g,gilt,(a+b)/2,11.38,-50.72,b-a-.24,5.25,.06,.055)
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
  g.box(m,-31.2,y,-57.48,b,h,5.8)
 }
 for(const x of [-29.2,-25.5]){
  g.box(ochre,x,5.59,-60.17,3.24,4.86,.11)
  frame(g,chalk,x,5.59,-60.08,3.04,4.64,.065,.09)
  wallLamp(g,x,5.33,-59.98)
 }
 for(const x of [-22.69,-26.91])wallLamp(g,x,10.73,-59.91)
 arc(g,g.brass,-20,12.28,-60.07,1.94,1.41,.098,.15)
 arc(g,chalk,-20,12.28,-60.08,1.8,1.29,.17,.14)
}
function vase(g){
 const x=-27.4,z=-54.49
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
  lime:geometry.surface('marble_01',1,1,0xe3d5c1),
  road:geometry.surface('cobblestone_floor_01',8,3,0x938883)}
 passage(g)
 guardRoom(g)
 stairWell(g)
 stair(g)
 vase(g)
 standard(g)
}
