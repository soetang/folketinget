import * as T from 'three'
import {royalFloor} from './plan.js'
import {line,oval} from './decoration.js'
import {rodBuilder} from '../render/rod.js'

const ivory=0xefe6d4,cream=0xfff4dd,shade=0xb9a689,stone=0x91806d
const wood=0x39211b,leather=0x773824,walnut=0x512d20
const wine=0x80212a,velvet=0x52111a,bronze=0x866237,gilt=0xc89b51,umber=0x544335
const pi=Math.PI,sides=[-1,1]
const edge=-37.1,inside=-34.35,foot=13.36
const steps=13,going=.28,rise=.18,run=steps*going,level=steps*rise
const turn=foot+run
const westWall=-44.5,depth=1.872,apron=3.08
const shortRun=.96,shortRise=.45,sill=2*level+shortRise
export const stairCeiling=sill+3.61

// The shell supplies the thresholds and outer 30 cm. Leave a real opening
// inside the rail; close its section independently of the arrival scene.
function landingFloor({box,block}){
 function carpet(l,r,a,b){
  box(wine,(l+r)/2,-.08,(a+b)/2,r-l,.16,b-a)
 }
 carpet(-44.2,edge,7.3,18.7)
 carpet(edge,-31.9,7.3,foot)
 carpet(inside,-31.9,foot,18.7)
 const x=(edge+inside)/2,z=(foot+18.7)/2
 const width=inside-edge,length=18.7-foot
 // Seat the two projecting corners at the foot without decking the well.
 for(const u of [edge+.1,inside-.1])box(stone,u,-.14,foot+.1,.2,.28,.2)
 box(umber,x,-3.15,z,width,.3,length)
 box(velvet,x,-3,z,1.44,.02,length)
 for(const s of sides){
  const u=x+s*(width/2+.06),v=z+s*(length/2+.06)
  box(stone,u,-1.56,z,.12,3.12,length)
  box(stone,x,-1.56,v,width,3.12,.12)
  for(const y of [-.32,-.53,-2.76]){
   box(shade,u,y,z,.23,.085,length)
   box(shade,x,y,v,width,.085,.23)
  }
 }
 // The route follows the carpet around the well, never the roped flight.
 block((edge-31.6)/2,(foot+19)/2,-31.6-edge+.46,19-foot+.46)
}

function carpetBraid(c){
 c.fillStyle='#530f1a'
 c.fillRect(0,0,64,96)
 for(const s of sides){
  line(c,'#301018',6,32,0,32+28*s,48,32,96)
  line(c,'#b4663f',2,32,0,32+26*s,48,32,96)
  for(let i=-1;i<=1;i++)oval(c,'#bf7949',32+8*i,48+s*11,3,9,-s*i*.49)
 }
}

function runner({g}){
 const map=g.paint(64,96,carpetBraid)
 map.wrapT=T.RepeatWrapping
 map.repeat.y=42
 map.anisotropy=4
 const braid=new T.MeshStandardMaterial({map})
 for(const s of sides)g.face(braid,-38.6+s*1.03,royalFloor+.006,13,.166,11.91,0,-pi/2)
}

// Both flights are drawn in the same frame: +u uphill, +d into the well.
// A continuous sloping bed backs the steps and carries the panelled string.
function flight({box},width,y){
 const pitch=Math.atan2(rise,going),length=Math.hypot(run,level)
 const middle=y+level/2
 box(shade,run/2,middle-.19,-width/2,length,.34,width,pitch)
 for(let i=0;i<steps;i++){
  const u=(i+.5)*going,h=y+(i+1)*rise
  box(ivory,u,h-.146,-width/2,going,.292,width)
  box(cream,u-.018,h-.023,-width/2,going+.036,.046,width+.016)
  box(velvet,u-.016,h-.077,-width/2,going+.05,.19,width*.59)
  box(wine,u-.017,h+.014,-width/2,going+.052,.024,width*.59)
  box(bronze,u-going/2-.048,h-.147,-width/2,.016,.018,width*.62)
 }
 for(const [dy,h,d,m] of [[-.35,.069,.29,umber],[-.211,.2,.26,stone],[-.096,.036,.28,bronze],[.045,.22,.29,ivory]])
  box(m,run/2,middle+dy,0,length,h,d,pitch)
 for(let i=0;i<4;i++){
  const t=(i+.5)/4
  box(shade,run*t,y+level*t-.211,.134,length/4-.095,.137,.018,pitch)
 }
 for(let i=0;i<steps;i++){
  const t=(i+.5)/steps
  const u=t*run,h=y+level*t+.048
  box(shade,u,h,.152,.069,.069,.025,pitch+pi/4)
  for(const s of sides)box(cream,u+s*.064,h+s*.041,.154,.089,.036,.03,pitch+s*.49)
 }
}

function spindle(){
 const profile=[[.08,.14],[.08,.21],[.046,.23],[.066,.27],[.101,.32],[.104,.373],
  [.085,.39],[.108,.408],[.052,.55],[.038,.68],[.065,.7],[.044,.74],[.083,.785],[.083,.85]]
 return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),8)
}

function rail(f,lathe,length,y,dy=0,d=0){
 const {box,object}=f
 const pitch=Math.atan2(dy,length),span=Math.hypot(length,dy)
 const n=Math.round(length/.265)
 for(const [h,w,b,m] of [[.083,.166,.305,ivory],[.16,.038,.317,cream],
  [.858,.122,.27,ivory],[.925,.035,.318,shade],[.953,.026,.338,bronze],[.999,.078,.36,cream]])
  box(m,length/2,y+dy/2+h,d,span,w,b,pitch)
 for(let i=1;i<n;i++){
  const t=i/n,u=length*t,v=y+dy*t
  object(lathe,ivory,u,v,d,1,1,1)
  box(shade,u,v+.193,d,.16,.108,.16)
  box(ivory,u,v+.815,d,.16,.108,.16)
 }
}

function newel(f,u,y,d){
 f.box(ivory,u,y+.51,d,.36,1.02,.36)
 f.column(cream,u,y+.525,d,.211,.81)
 for(const h of [.075,.934,1.018])
  f.box(h===.934?shade:cream,u,y+h,d,.386,h===.075?.15:.073,.386)
}

function rope(g,width){
 const rod=rodBuilder(g.obj,6)
 const at=t=>[inside+t*width,royalFloor+.64+.92*(t-.5)**2,foot-.06]
 for(let i=0;i<10;i++)rod(umber,at(i/10),at((i+1)/10),.014)
}

function rose(f,u,d,y){
 f.column(umber,u,y-.044,d,.48,.094,.52)
 f.column(gilt,u,y-.093,d,.396,.061)
 for(let j=0;j<5;j++){
  const a=j*2*pi/5
  f.oval(f.glow,u+.226*Math.cos(a),y-.142,d+.226*Math.sin(a),.113,.086,.113)
 }
}

// 94618601 and the visitor views show the climb turning across the
// Alexander end. Shorten it to keep the present book-room crossing clear.
function stair(ctx,frame){
 const lower=frame(ctx,inside,foot,-pi/2),upper=frame(ctx,inside,turn,pi)
 const gallery=frame(ctx,edge,foot,-pi/2),end=frame(ctx,edge,foot)
 const lathe=spindle(),width=2.39
 flight(lower,width,0)
 flight(upper,1.64,level)
 lower.box(ivory,run+.89,level-.204,-width/2,1.78,.408,width)
 lower.box(wine,run+.81,level+.01,-width/2,1.62,.02,width*.59)
 lower.box(stone,run+1.69,level/2,-width/2,.32,level,width)
 lower.box(cream,run+.82,level-.243,.028,1.64,.148,.096)
 rail(lower,lathe,run,0,level)
 rail(lower,lathe,run,0,level,-width+.116)
 rail(upper,lathe,run,level,level)
 rail(gallery,lathe,18.78-foot,0)
 rail(end,lathe,inside-edge,0)
 for(const d of [0,-width+.116]){
  newel(lower,0,0,d)
  newel(lower,run,level,d)
 }
 newel(gallery,0,0,0)
 newel(gallery,18.78-foot,0,0)
 newel(upper,run,2*level,0)
 rope(ctx.g,width-.116)
 highLanding(frame(ctx,inside-run,turn,pi),lathe)
 upperDoor(frame(ctx,westWall,turn+depth/2,pi/2))
 rail(upper,lathe,run,level,level,-1.55)
 upper.box(stone,run/2,1.5*level-.206,-1.731,Math.hypot(run,level),.3,.277,Math.atan2(rise,going))
 newel(upper,0,level,-1.55)
 newel(upper,run,2*level,-1.55)
 rose(upper,run+1.23,-.893,2*level-.396)
}

// 94618606: a short stepped connection at the outer corner of the well.
// Carry the return over the Alexander arch, then up to the chest wall.
// Only the open edge gets a guard. Nothing here blocks the walk below.
function highLanding(f,lathe){
 const {box}=f,y=2*level,end=inside-run-westWall-.12
 const lip=apron+shortRun
 box(ivory,end/2,y-.198,-depth/2,end,.396,depth)
 box(umber,end/2,y-.382,-.055,end,.067,.11)
 box(shade,end/2,y-.124,-.026,end,.092,.057)
 box(wine,apron/2,y+.012,-.82,apron,.024,.968)
 for(let i=0;i<3;i++){
  const a=apron+i*shortRun/3,h=y+(i+1)*shortRise/3
  const b=i===2?end:a+shortRun/3
  box(ivory,(a+b)/2,(h+y)/2,-depth/2,b-a,h-y,depth)
  box(cream,(a+b)/2-.016,h-.022,-depth/2,b-a+.032,.044,depth+.008)
  box(wine,(a+b)/2,h+.012,-.82,b-a,.024,.968)
  box(velvet,a-.018,h-.076,-.82,.038,shortRise/3+.024,.968)
  box(bronze,a-.044,h-.126,-.82,.021,.021,1.005)
 }
 rail(f,lathe,apron,y)
 newel(f,apron,y,0)
 rail(f.turn(apron,0),lathe,shortRun,y,shortRise)
 newel(f,lip,sill,0)
 rail(f.turn(lip,0),lathe,end-lip,sill)
}

function surround(f,r,low=false){
 const h=low?3.4:3.76,rise=low?.53:1.04
 for(const s of sides)for(let i=0;i<8;i++)
  f.box(stone,s*(r+.18),h*(i+.5)/8,.18,i%2?.24:.42,h/8-.015,.18)
 for(let i=0;i<=16;i++){
  const a=pi*i/16,x=(r+.15)*Math.cos(a),y=h+rise*Math.sin(a)
  const dx=(r+.15)*Math.sin(a),dy=rise*Math.cos(a)
  f.box(stone,x,y,.2,Math.hypot(dx,dy)*.187,.27,.2,-Math.atan2(dy,dx))
 }
 f.box(ivory,0,h+rise+.03,.263,.39,.453,.22)
 f.face(f.art(2),0,h+rise*.47,.27,1.41,rise*.52)
}

function moulding({box},u,y,d,w,h,m,t){
 for(const s of sides){
  box(m,u+s*(w-t)/2,y,d,t,h,.037)
  box(m,u,y+s*(h-t)/2,d,w-2*t,t,.037)
 }
}

// Closed leaves on the chest wall, not additional visitor openings.
function closedDoor(f,u){
 f.solid(u,.246,.49+1.6,.41)
 f.box(ivory,u,1.45,.242,1.57,2.9,.088)
 moulding(f,u,1.45,.305,1.52,2.89,cream,.076)
 for(const y of [.53,1.43,2.33]){
  moulding(f,u,y,.296,1.095,.736,shade,.035)
  moulding(f,u,y,.32,1.044,.685,cream,.041)
 }
 for(const s of sides)for(let i=0;i<5;i++)
  f.box(stone,u+s*.91,1.18+i*.373,.24,i%2?.255:.331,.359,.245)
 for(let i=-3;i<=3;i++)
  f.box(stone,u+i*.296,3.052,.24,.286,i?.351:.49,.269)
 f.box(bronze,u-.613,1.24,.343,.066,.235,.04)
 f.oval(gilt,u-.613,1.254,.4,.055,.053,.064)
}

// A fitted closed pair in a deep stone casing, borrowing the lower
// landing's joinery. The plan does not establish a destination or finish.
function upperDoor(f){
 const {box,oval}=f
 box(umber,0,sill+1.29,.155,1.49,2.58,.06)
 for(const s of sides){
  const u=s*.352
  box(ivory,u,sill+1.28,.196,.69,2.54,.054)
  for(const [h,height] of [[.46,.67],[1.69,1.44]]){
   moulding(f,u,sill+h,.229,.56,height,shade,.046)
   moulding(f,u,sill+h,.251,.49,height-.07,cream,.033)
  }
  box(walnut,s*.741,sill+1.29,.254,.082,2.58,.268)
  for(let i=0;i<7;i++)
   box(stone,s*.874,sill+(i+.5)*.37,.296,i%2?.227:.29,.359,.36)
  box(cream,s*.753,sill+1.29,.422,.079,2.58,.067)
  box(bronze,s*.089,sill+1.11,.243,.058,.24,.036)
  oval(gilt,s*.089,sill+1.13,.293,.051,.05,.058)
 }
 box(cream,0,sill+2.606,.302,1.99,.083,.382)
 for(let i=-3;i<=3;i++)
  box(stone,i*.281,sill+2.769,.303,.272,i?.25:.39,i?.346:.411)
 box(cream,0,sill+2.937,.331,2.06,.087,.43)
 box(bronze,0,sill+.017,.326,1.416,.034,.402)
}

function chest(f){
 const {box,column,solid,oval}=f
 solid(0,.71,2.061,.942)
 box(wood,0,.531,.713,1.951,.674,.841)
 box(walnut,0,.847,.713,2.06,.116,.94)
 box(walnut,0,.212,.713,2.021,.096,.91)
 for(const s of sides){
  for(const d of [.413,1.013]){
   column(wood,s*.847,.113,d,.082,.201,.128)
   oval(walnut,s*.847,.11,d,.124,.088,.124)
  }
  moulding(f,s*.447,.528,1.14,.844,.436,walnut,.044)
  box(bronze,s*.447,.573,1.193,.302,.038,.06)
  for(const t of sides)oval(bronze,s*.447+t*.145,.607,1.185,.043,.056,.046)
 }
 box(bronze,0,.735,1.178,.122,.18,.036)
}

function chair(f,u){
 const {column,box,solid,oval}=f
 solid(u,.687,.589,.67)
 for(const s of sides){
  const x=u+s*.243
  for(const d of [.422,.944]){
   column(wood,x,.224,d,.033,.448,.05)
   for(const y of [.062,.344])column(walnut,x,y,d,.056,.068)
  }
  column(wood,x,.933,.421,.042,.972)
  for(const y of [.65,1.245,1.401])oval(walnut,x,y,.421,.061,.082,.06)
 }
 box(wood,u,.443,.68,.56,.091,.616)
 box(leather,u,.532,.68,.59,.109,.647)
 box(walnut,u,1.019,.411,.454,.722,.073)
 box(leather,u,1.019,.452,.347,.634,.067)
 for(let i=-2;i<=2;i++)oval(wood,u+i*.077,1.427-.026*i*i,.419,.068,.084,.05)
 box(wood,u,.166,.929,.481,.064,.043)
}

// A dark group study for the large gilt-framed canvas, not an attribution.
function study(c){
 const light=c.createRadialGradient(183,109,11,245,156,314)
 light.addColorStop(0,'#a57947')
 light.addColorStop(.56,'#4e3426')
 light.addColorStop(1,'#241918')
 c.fillStyle=light
 c.fillRect(0,0,512,384)
 for(let i=0;i<9;i++){
  const x=34+i*55,h=116+Math.cos(i*1.6)*32
  const coat=['#372626','#775138','#4a3332','#352b2a','#793522'][i%5]
  oval(c,'#301e19',x,h,28,34)
  oval(c,'#a2714b',x+6,h+7,17,23,-.27)
  oval(c,'#e3b880',x+12,h+2,9,15)
  oval(c,coat,x-3,h+133,46,109,-.067)
  line(c,'#ae805e',7,x-24,h+32,x+19,h+47,x+8,h+26)
  line(c,'#25161b88',18,x-24,h+57,x-47,h+128,x+11,h+136)
  oval(c,'#a67550',x+14,h+132,15,8)
 }
 for(let i=0;i<6500;i++)
  oval(c,i%2?'#f1bc7521':'#160c1370',256+256*Math.sin(i*31),192+192*Math.cos(i*1.79),1.4,4,.23)
}

function chestWall(f){
 const painting=new T.MeshStandardMaterial({map:f.g.paint(512,384,study),roughness:.63})
 f.face(painting,0,3.009,.187,3.995,3.37)
 moulding(f,0,3.009,.211,4.14,3.51,umber,.081)
 moulding(f,0,3.009,.237,4.08,3.45,gilt,.046)
 chest(f)
 for(const s of sides){
  closedDoor(f,s*4.29)
  chair(f,s*1.59)
  chair(f,s*2.39)
 }
}

export function buildQueensStair(ctx,frame){
 const ground=frame(ctx,0,0)
 landingFloor(ground)
 runner(ctx)
 stair(ctx,frame)
 rose(ground,-38.6,10.1,stairCeiling)
 surround(frame(ctx,-38.6,7),1.53)
 surround(frame(ctx,-38.6,19,pi),1.53,true)
 surround(frame(ctx,-31.6,11.65,-pi/2),1.28)
 chestWall(frame(ctx,westWall,13,pi/2))
}
