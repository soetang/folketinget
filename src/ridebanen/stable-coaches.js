import {stableDaylight} from './stable-daylight.js'
import * as T from 'three'

const P=Math.PI,sides=[-1,1]
const black=0x17171c,lacquer=0x28272d,claret=0x571629,oak=0x603834,
      brass=0xbd8b44,leaf=0xe5b95e,cream=0xf0dfbb,lining=0xc4a884,
      red=0xcc3734,walnut=0x744c36

// Paint catches the windows; tyres, springs, hood and hammercloth stay matte.
const enamel=stableDaylight(new T.MeshStandardMaterial({color:0x24242a,roughness:.32}),true)
const rim=stableDaylight(new T.MeshStandardMaterial({color:0x38383c,roughness:.39}),true)

// Profiles are cut in elevation, with the box on the left. Keep mirrored
// vehicles right-handed so the gilded reveals shade like their near faces.
function cut(points){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}

function patterns(){
 const taper=new T.BoxGeometry(),v=taper.attributes.position
 for(let i=0;i<v.count;i++){
  const k=v.getY(i)>0?.68:1
  v.setXYZ(i,v.getX(i)*k,v.getY(i),v.getZ(i)*k)
 }
 taper.computeVertexNormals()
 return {
  taper,knob:new T.OctahedronGeometry(1),drum:new T.CylinderGeometry(1,1,1,10).rotateX(P/2),
  tyre:new T.TorusGeometry(.972,.028,5,32),felloe:new T.TorusGeometry(.925,.033,5,32),
  tub:cut([[-.48,1.47],[-.44,1.09],[-.38,.94],[-.25,.84],[-.07,.79],
   [.36,.77],[.6,.81],[.81,.94],[.97,1.17],[1.08,1.47]]),
  quarter:cut([[.42,1.45],[1.08,1.45],[1.09,2.24],[1.01,2.24],
   [.99,1.89],[.96,1.74],[.89,1.63],[.78,1.57],[.64,1.54],[.42,1.54]]),
  hood:cut([[.41,1.29],[-.12,1.91],[.07,1.99],[.42,2],[.86,1.94],
   [1.01,1.79],[1.09,1.39],[1.06,1.24]]),
  fold:cut([[-.12,1.91],[.07,1.99],[.42,2],[.86,1.94],[1.01,1.79],
   [1.09,1.39],[1.06,1.24],[.98,1.42],[.94,1.76],[.81,1.88],[.42,1.94],[.07,1.93],[-.1,1.85]])
 }
}

// Height coordinates are relative to the cobbles. Rails use the same cube
// batch as the framing, including inclined sections and elliptic springs.
function frame(g,parts,X,Z,turn,size=1){
 const c=Math.cos(turn),s=Math.sin(turn)
 const world=(x,y,z)=>[X+size*(x*c+z*s),.18+size*y,Z+size*(z*c-x*s)]
 function put(shape,m,x,y,z,w,h,d,roll=0,pitch=0){
  g.obj(shape,m,...world(x,y,z),size*w,size*h,size*d,turn,pitch,roll)
 }
 const box=(...a)=>put(g.cube,...a)
 const bud=(...a)=>put(parts.knob,...a)
 function line(m,z,x,y,u,v,r,d=r){
  box(m,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+r*.36,r,d,Math.atan2(v-y,u-x))
 }
 function trace(m,z,path,r,d){
  for(let i=1;i<path.length;i++)line(m,z,...path[i-1],...path[i],r,d)
 }
 function shade(x,z,w,d){
  put(g.plane,g.shade,x,.006/size,z,w,d,1,0,-P/2)
 }
 return {box,bud,line,trace,put,parts,shade}
}

function wheel(f,x,r,side,paint,child){
 const {parts,put,box,shade}=f,z=.79*side,finish=paint===black?rim:paint
 put(parts.tyre,child?red:black,x,r,z,r,r,1.48*r)
 put(parts.felloe,finish,x,r,z,r,r,1.25*r)
 const count=child?8:r>.55?16:12
 for(let i=0;i<count/2;i++)box(finish,x,r,z,1.84*r,child?.031:.021,.029,i*2*P/count)
 put(parts.drum,finish,x,r,z,.091,.091,.236)
 put(parts.drum,child?red:black,x,r,z+side*.119,.07,.07,.034)
 put(parts.drum,child?red:brass,x,r,z+side*.14,.04,.04,.017)
 shade(x,z,.58,.21)
}

function underframe(f,front,rear,paint,child=false){
 const {box,trace,line,shade}=f
 shade(0,0,rear-front+1.05,1.97)
 for(const [x,r] of [[front,.5],[rear,.68]]){
  box(black,x,r,0,.07,.07,1.59)
  for(const s of sides){
   wheel(f,x,r,s,paint,child)
   const z=s*.49
   for(const k of sides)trace(black,z,[[x-.42,r+.15],[x-.22,r+.15+k*.076],
    [x,r+.15+k*.1],[x+.22,r+.15+k*.076],[x+.42,r+.15]],.023,.052)
   box(black,x,r+.12,z,.086,.28,.086)
  }
 }
 for(const s of sides){
  const z=s*.49
  trace(black,z,[[front-.41,.65],[front+.14,.71],[-.45,.64],[.25,.65],[rear-.41,.83],[rear+.41,.83]],.064,.075)
  line(black,z,.24,.63,.24,.81,.065)
  line(black,z,-.237,.645,-.237,.907,.051)
  line(black,z,-.11,.65,-.11,.37,.036)
  box(black,-.11,.36,s*.66,.45,.047,.39)
  box(paint,-.11,.375,s*.86,.45,.018,.018)
 }
}

function crown({box,bud,line},x,y,z,r){
 box(brass,x,y,z,r*1.5,r*.38,r)
 bud(claret,x,y+r*.49,z,r*.77,r*.62,r*.65)
 for(const s of sides){
  line(leaf,z,x+s*r*.54,y,x+s*r,y+r*.96,r*.22)
  line(leaf,z,x+s*r,y+r*.96,x,y+r*.74,r*.19)
 }
 bud(leaf,x,y+r*1.2,z,r*.31,r*.48,r*.31)
}

function arms(f,x,y,z,s){
 const {bud,line,box}=f
 bud(oak,x,y,z,.128,.145,.019)
 for(const k of sides){
  bud(brass,x+.108*k,y+.025,z,.043,.08,.021)
  line(brass,z,x+k*.145,y+.068,x+k*.085,y-.082,.012)
  line(brass,z,x+k*.14,y-.089,x,y-.125,.014)
 }
 box(claret,x,y,z+s*.017,.11,.123,.009)
 box(cream,x-.012,y,z+s*.023,.013,.114,.006)
 box(cream,x,y+.012,z+s*.024,.106,.014,.006)
 crown(f,x,y+.134,z,.048)
}

function lamp(f,x,y,s,royal){
 const {box,bud,line,put,parts}=f,z=s*.658
 box(black,x+.21,y-.24,s*.594,.041,.041,.168)
 line(black,z,x+.21,y-.24,x,y-.18,.023)
 box(black,x,y-.124,z,.031,.2,.031)
 box(brass,x,y+.086,z,.152,.025,.146)
 box(cream,x,y,z,.125,.166,.117)
 for(const k of sides)box(black,x+k*.064,y,z,.012,.16,.135)
 box(black,x,y-.094,z,.151,.031,.147)
 put(parts.taper,black,x,y+.125,z,.172,.061,.16)
 bud(brass,x,y-.135,z,.043,.044,.043)
 if(royal)crown(f,x,y+.16,z,.043)
}

function hammercloth(f,velvet){
 const silk=velvet===claret?leaf:walnut
 const {box,put,parts,line,bud}=f
 put(parts.taper,velvet,-1.34,1.78,0,1.08,.61,1.29)
 box(black,-1.34,2.085,0,.72,.084,.88)
 box(brass,-1.34,2.052,0,.77,.038,.94)
 box(brass,-1.34,1.475,0,1.1,.048,1.31)
 for(const s of sides){
  for(const [y,w,d] of [[1.45,1.07,1.31],[2.035,.74,.936]]){
   for(let i=-7;i<=7;i++){
    box(i%2?brass:silk,-1.34+i*w/15,y-.052,s*d/2,.045,.132,.029)
    box(i%2?brass:silk,-1.34+s*w/2,y-.052,i*d/15,.023,.132,.048)
   }
  }
  box(brass,-1.34,1.73,s*.569,.97,.039,.037)
  for(const k of sides){
   line(brass,s*.588,-1.34+k*.37,2.045,-1.34+k*.455,1.57,.018)
   bud(leaf,-1.34+k*.455,1.56,s*.6,.046,.09,.04)
  }
  crown(f,-1.34,1.741,s*.58,.078)
 }
}

function boxSeat(f,royal){
 const {box,trace,line}=f
 for(const s of sides){
  const z=.42*s
  trace(black,z,[[-.32,.89],[-.69,1.02],[-1.07,1.34],[-1.43,1.44],[-1.73,1.38],[-2.08,1.59]],.044)
  trace(black,z,[[-1.7,.67],[-1.51,.91],[-1.52,1.21],[-1.68,1.42]],.041)
  trace(black,z,[[-.89,.71],[-1.12,.88],[-1.23,1.14],[-1.17,1.41]],.05)
  line(black,z,-1.68,.64,-2.02,.52,.034)
 }
 box(black,-1.98,1.536,0,.407,.049,.95,-.51)
 box(black,-1.96,.545,0,.06,.052,1.09)
 box(black,-1.34,1.442,0,1.07,.084,1.29)
 hammercloth(f,royal?claret:lacquer)
}

function upholstery({box,bud}){
 box(lining,.31,2.2,0,1.417,.035,1.089)
 box(lining,.79,1.485,0,.48,.106,1.08)
 box(cream,1,1.851,0,.103,.75,1.07,-.075)
 for(let i=-3;i<=3;i++){
  box(cream,.941,1.868,i*.143,.081,.692,.139,-.075)
  for(let j=0;j<4;j++)bud(lining,.887,1.61+j*.155,i*.143,.023,.029,.028)
 }
}

function cabin(f,gilt,royal){
 const {box,put,parts,trace,line,bud}=f
 const body=gilt?leaf:enamel,trim=gilt?brass:rim
 put(parts.tub,body,0,0,0,1,1,1.18)
 box(trim,.3,1.464,0,1.58,.048,1.236)
 box(black,.3,2.237,0,1.63,.068,1.28)
 box(body,.3,2.278,0,1.55,.038,1.21)
 upholstery(f)
 for(const s of sides){
  const z=s*.59
  put(parts.quarter,body,0,0,z,1,1,.061)
  for(const x of [-.443,.324,1.05]){
   box(body,x,1.85,z,.074,.762,.084)
   box(trim,x-.027,1.85,s*.635,.012,.744,.009)
  }
  box(body,-.066,1.535,z,.755,.105,.07)
  box(trim,.3,2.193,z,1.56,.026,.097)
  box(brass,.3,1.468,s*.622,1.566,.012,.014)
  box(brass,.3,2.209,s*.644,1.59,.013,.012)
  line(trim,s*.6,.324,1.47,.324,.784,.018)
  trace(trim,s*.598,[[-.421,1.466],[-.389,1.106],[-.31,.956],[-.201,.898],[.323,.854]],.016)
  box(brass,.302,1.337,s*.618,.153,.022,.044)
  bud(brass,.36,1.342,s*.646,.031,.025,.024)
  for(const y of [1.046,1.382])box(brass,-.399,y,s*.603,.044,.057,.032)
  arms(f,-.09,1.103,s*.604,s)
  lamp(f,-.645,1.939,s,royal)
  if(royal)for(const x of [-.43,1.03])crown(f,x,2.3,s*.551,.057)
 }
}

function coach(f,gilt=false,wedding=false){
 underframe(f,-1.3,1.35,gilt?oak:black)
 cabin(f,gilt,wedding||gilt)
 boxSeat(f,gilt||wedding)
 for(const s of sides){
  const z=s*.49
  f.trace(black,z,[[.68,.822],[1.05,1.284],[1.31,1.45],[1.55,1.443],[1.696,1.311],[1.69,1.08],[1.535,.824]],.035)
  f.trace(gilt?brass:lacquer,z,[[1.093,1.29],[1.31,1.176],[1.44,1.22],[1.47,1.346],[1.36,1.369],[1.32,1.307]],.027)
 }
 f.box(black,1.619,.88,0,.378,.051,1.11)
}


function canopy(f){
 const {box,put,parts,line,bud}=f
 put(parts.fold,black,0,0,0,1,1,1.26)
 put(parts.fold,lining,.02,-.026,0,.95,1,1.19)
 for(const s of sides){
  put(parts.hood,lacquer,0,0,s*.585,1,1,.065)
  for(const [x,y] of [[-.09,1.901],[.435,1.98],[.85,1.917]]){
   line(black,s*.628,.49,1.314,x,y,.026)
   bud(brass,x,y,s*.627,.015,.015,.022)
  }
  bud(brass,.49,1.314,s*.633,.048,.048,.021)
 }
 box(cream,.935,1.553,0,.106,.535,1.065,-.16)
}

function openCar(f,top,raised,paint){
 const {box,put,parts,line,trace}=f
 underframe(f,-1,1.027,paint)
 put(parts.tub,enamel,0,.143,0,1,.822,1.135)
 box(top?cream:oak,.633,1.345,0,.503,.133,1.065)
 box(top?lining:oak,.883,1.477,0,.109,.36,1.067,-.21)
 const h=raised?1.693:1.291
 put(parts.taper,enamel,-.845,(h+.786)/2,0,.68,h-.786,1.09)
 box(black,-.845,h,0,.631,.075,1.202)
 box(oak,-.845,h+.068,0,.531,.089,1.083)
 for(const s of sides){
  const z=s*.571
  trace(black,z,[[-1.435,h-.17],[-1.24,h-.334],[-.736,.721],[-.34,.917]],.038)
  trace(rim,z,[[-.48,1.316],[-.127,1.114],[.124,1.097],[.431,1.32],[1.054,1.346]],.042)
  line(black,z,-.591,h,-.549,h+.373,.032)
  if(raised)lamp(f,-1.147,h+.132,s,false)
  if(!top)trace(black,z,[[.307,1.29],[.411,1.528],[1.008,1.528],[1.066,1.314]],.031)
 }
 box(black,-1.352,h-.239,0,.265,.045,1.181,-.77)
 box(oak,-.554,h+.337,0,.106,.141,1.165,-.078)
 if(top)canopy(f)
}

function playCoach(f){
 const {box,line,trace,bud}=f
 underframe(f,-1.313,1.345,red,true)
 box(walnut,0,.688,0,1.86,.148,1.282)
 box(claret,0,2.273,0,1.99,.084,1.253)
 for(const s of sides){
  box(brass,s*.911,1.498,0,.111,1.615,1.285,-s*.098)
  box(claret,s*.651,.952,0,.433,.351,1.142)
  box(claret,s*.799,1.344,0,.09,.685,1.142)
  const z=s*.628
  box(leaf,0,2.229,z,2.02,.185,.092)
  for(const k of sides){
   box(leaf,k*.611,1.054,z,.516,.645,.084)
   box(leaf,k*.331,1.489,z,.065,1.542,.105)
   line(leaf,z,k*.823,.72,k*.985,2.312,.081)
   trace(leaf,z,[[0,2.292],[.244*k,2.419],[.407*k,2.339],[.531*k,2.434],
    [.788*k,2.34],[1.078*k,2.344],[1.134*k,2.465],[1.044*k,2.482]],.051)
   const x=k*1.05
   trace(red,s*.846,[[k*1.329,.643],[x,.894],[.847*k,.879],[.695*k,.74],[.708*k,.571],
    [.816*k,.501],[.914*k,.58],[.869*k,.697]],.046)
  }
  bud(leaf,0,2.351,z,.162,.13,.06)
 }
 crown(f,.67,2.365,.627,.192)
 box(black,0,.167,.776,.593,.334,.628)
 box(black,0,.333,.677,.593,.635,.301)
}

// A small original elevation for the inclined bilingual labels. Keep the
// illustrated panels on shared textures, independent of the scene seed.
function label(g,title,caption,paint){
 const map=g.paint(512,288,c=>{
  c.fillStyle='#353439'
  c.fillRect(0,0,512,288)
  c.fillStyle='#f8eed5'
  c.font='23px serif'
  c.fillText(title,18,31)
  c.fillStyle='#aaa39a'
  c.fillRect(17,45,478,170)
  c.fillStyle='#555052'
  for(let i=0;i<11;i++)c.fillRect(21+44*i,56,34,132)
  c.strokeStyle='#211c21'
  for(const [x,r] of [[150,31],[350,43]]){
   c.lineWidth=5
   c.beginPath();c.arc(x,207-r,r,0,2*P);c.stroke()
   c.lineWidth=2
   for(let i=0;i<12;i++){
    c.beginPath();c.moveTo(x,207-r);c.lineTo(x+r*Math.sin(i*P/6),207-r+r*Math.cos(i*P/6));c.stroke()
   }
  }
  c.fillStyle=paint
  c.fillRect(217,69,115,91)
  c.fillRect(138,138,197,9)
  c.fillRect(121,87,64,47)
  c.fillStyle='#efe2be'
  for(const x of [225,280])c.fillRect(x,77,43,47)
  c.font='21px serif'
  c.fillText(caption,18,255)
  c.fillRect(18,269,478,1)
 })
 return new T.MeshStandardMaterial({map})
}

function display(g,f,count,spacing,labels){
 const {box,bud,trace,shade,put}=f
 for(let i=0;i<=count;i++){
  const x=i*spacing,m=labels[i]
  box(black,x,.444,0,.022,.888,.022)
  box(black,x,.012,0,.299,.024,.044)
  box(black,x,.014,0,.046,.026,.267)
  bud(brass,x,.89,0,.031,.042,.031)
  shade(x,0,.48,.36)
  if(m){
   box(lacquer,x,1.035,-.106,.544,.316,.025,0,-.726)
   put(g.plane,m,x,1.046,-.093,.521,.294,1,0,-.726)
   box(black,x,.944,-.053,.022,.18,.022,0,-.47)
  }
  if(i<count)trace(black,0,[[x,.777],[x+.25*spacing,.673],[x+.5*spacing,.642],
   [x+.75*spacing,.673],[x+spacing,.777]],.013)
 }
}

function nursery(f){
 const {box,trace,line,shade}=f
 shade(0,0,1.55,1.14)
 box(enamel,0,.4,0,1.01,.102,.63)
 box(oak,.18,.506,0,.563,.141,.56)
 box(lacquer,.463,.645,0,.07,.456,.6,-.13)
 for(const x of [-.47,.45]){
  box(black,x,.25,0,.045,.045,.82)
  for(const s of sides){
   const z=s*.41
   f.put(f.parts.tyre,rim,x,.25,z,.25,.25,.44)
   for(let i=0;i<5;i++)box(black,x,.25,z,.484,.015,.017,i*P/5)
   f.bud(brass,x,.25,s*.44,.027,.027,.018)
   line(black,s*.267,x,.25,x*.6,.397,.036)
  }
 }
 for(const s of sides){
  trace(black,s*.308,[[-.183,.419],[-.103,.668],[.475,.733]],.031)
  line(black,s*.229,-.46,.425,-.772,1.34,.026)
 }
 box(walnut,-.772,1.34,0,.044,.044,.537)
}

function bench({box,line,shade}){
 box(walnut,0,.437,0,1.697,.047,.414)
 shade(0,0,2.025,.79)
 for(const s of sides){
  const x=s*.631
  box(cream,x,.213,0,.107,.416,.21)
  box(cream,x,.033,0,.139,.066,.427)
  line(cream,0,x,.131,x*.6,.394,.071,.115)
 }
 box(cream,0,.389,0,1.643,.055,.388)
}

function exhibits(g,at){
 const gala=label(g,'Galakareter','State coaches','#211f23')
 const open=label(g,'De Kongelige Stalde','The Royal Stables','#2b2626')
 const wedding=label(g,'Guldbryllupskareten','Golden Wedding Anniversary Coach  ·  1892','#19191c')
 const gold=label(g,'Guldkareten','The Gold Coach  ·  1840','#c69949')
 display(g,at(68.212,98.8,P/2),6,4.16,[open,gala,null,open,gala,gala])
 display(g,at(75.683,73.84,-P/2),6,4.16,[gala,wedding,open,null,open,null,open])
 display(g,at(69.7,71.555,0),2,2.25,[null,gold])
}

export function buildStableCoaches(geometry){
 const parts=patterns()
 const at=(...args)=>frame(geometry,parts,...args)
 coach(at(71.95,70,0),true)
 // Court side: tall driving seat, closed gala coaches and the plywood
 // children's exhibit. Front boxes face the approaching visitor.
 openCar(at(66.941,98.8,P/2),false,true,black)
 coach(at(66.95,94.64,P/2,.936))
 coach(at(66.941,90.48,P/2,.97))
 openCar(at(66.941,86.32,P/2,.97),true,true,oak)
 coach(at(66.941,82.16,P/2,.954))
 coach(at(66.941,78,P/2,.94))
 playCoach(at(66.896,73.84,P/2,.925))
 // Window side: compact open vehicles parked across the bays, then
 // longitudinal barouche and gala vehicles with larger turning circles.
 openCar(at(76.961,98.8,0,.774),true,false,black)
 openCar(at(77.023,94.64,P,.74),false,true,oak)
 openCar(at(76.961,90.48,.082,.717),false,false,black)
 openCar(at(76.961,86.32,0,.77),true,true,oak)
 openCar(at(76.997,82.16,-P/2),true,false,oak)
 coach(at(76.98,78,-P/2,.967),false,true)
 coach(at(76.98,73.84,-P/2,.932))
 nursery(at(66.357,69.378,P/2))
 nursery(at(66.357,71.112,P/2,.894))
 bench(at(67.856,70.453,P/2))
 exhibits(geometry,at)
}
