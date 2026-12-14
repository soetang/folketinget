import * as T from 'three'
import {snapClock} from './snap-clock.js'

// Google tour, October 2013: 35/42 outside the two arches, 40 looking
// in four directions, 34 towards the members' room, 45/50 towards the
// green room. The fittings and lettering are reconstructed from those views.
const P=Math.PI,floor=1.23,height=4.42,head=2.89
const plum=0x493552,ink=0x28272a,oak=0x8e4824,honey=0xcf8849
const ivory=0xf5f0e5,stone=0xc9ae81,steel=0xa9afb1
const sides=[-1,1]

export function buildSnapCafe(geometry,timber){
 const {obj,paint,surface}=geometry
 const {brass,glow}=timber
 // Heights below are measured from the raised terrazzo and parquet.
 const above=fn=>(m,x,y,z,...args)=>fn(m,x,floor+y,z,...args)
 const box=above(geometry.box),cyl=above(geometry.cyl),orb=above(geometry.orb)
 const face=above(geometry.face)
 const shadow=(x,z,w,d)=>geometry.shadow(x,z,w,d,floor+.009)
 const glass=new T.MeshStandardMaterial({color:0xb8dedb,transparent:true,opacity:.115,
  roughness:.14,depthWrite:false,side:T.DoubleSide})
 const wash=new T.MeshStandardMaterial({color:0xc2cbca,emissive:0x566367,roughness:.36})
 const chrome=new T.MeshStandardMaterial({color:0xc7cacc,metalness:.39,roughness:.29})
 const label=lettering(paint,face)
 const tools={wood:geometry.wood,box,cyl,orb,face,shadow,glass,chrome,brass,glow,wash,label,paint,surface}
 const parquet=blockFloor(paint)
 const stoneFloor=terrazzo(paint)
 const cast=(shape,m,x,y,z,d,r=0)=>{
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:26})
  obj(g,m,x,floor+y,z,1,1,1,r)
 }
 const slab=(m,a,b,c,d)=>box(m,(a+b)/2,height/2,(c+d)/2,b-a,height,d-c)
 function span(m,a,b,c,d){
  const x=(a+b)/2,z=(c+d)/2
  face(m,x,0,z,b-a,d-c,0,-P/2)
  box(ivory,x,height+.06,z,b-a,.12,d-c)
 }
 const shell={...tools,cast,slab,span,parquet}
 crossing(shell,stoneFloor)
 screens(shell)
 cafeShell(shell)
 passage(shell)
 members(shell)
 counters(tools)
 tables(tools)
}

function lettering(paint,face){
 const cache=new Map()
 return (text,x,y,z,w,h,r)=>{
  if(!cache.has(text)){
   const map=paint(1536,176,c=>{
    c.font='500 130px Arial,sans-serif'
    c.textAlign='center'
    c.translate(768,0)
    c.scale(1480/c.measureText(text).width,1)
    c.fillStyle='#58402a'
    c.fillText(text,4,142)
    c.fillStyle='#efd49a'
    c.fillText(text,0,137)
   })
   cache.set(text,new T.MeshBasicMaterial({map,alphaTest:.38,side:T.DoubleSide}))
  }
  face(cache.get(text),x,y,z,w,h,r)
 }
}

// Basket-weave oak, with the grain changing direction every five strips.
function blockFloor(paint){
 const map=paint(768,768,c=>{
  let seed=298
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.save();c.translate(i*96+48,j*96+48)
   if((i+j)%2)c.rotate(P/2)
   for(let k=0;k<5;k++){
    const y=-48+19.2*k
    c.fillStyle=`hsl(${32+4*rand()} 46% ${54+rand()*12}%)`
    c.fillRect(-48,y,96,20)
    for(let n=0;n<27;n++){
     c.fillStyle=n%2?'#69330821':'#ffeba828'
     c.fillRect(-48+rand()*20,y+rand()*18,55+rand()*21,.85)
    }
    c.fillStyle='#60351b55';c.fillRect(-48,y,96,.86)
   }
   c.restore()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(3.2,3);map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.52})
}

// Preserve the block scale and orientation in the narrower reveals.
function parquetBay(parquet,w,d){
 const material=parquet.clone()
 material.map=parquet.map.clone()
 material.map.repeat.set(w*3.2/11,d*3/9.8)
 return material
}

function terrazzo(paint){
 const map=paint(512,512,c=>{
  c.fillStyle='#d5bc8a';c.fillRect(0,0,512,512)
  let n=38
  const rnd=()=>((n=n*48271%2147483647)/2147483647)
  for(let i=0;i<41000;i++){
   c.fillStyle=i%2?'#fff5ce80':'#63483463'
   c.fillRect(512*rnd(),512*rnd(),1.7,1.7)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(5,3)
 return new T.MeshStandardMaterial({map,roughness:.6})
}

function crossing(g,m){
 const {span,slab,box,glow}=g
 span(m,36.4,45.6,6,12.2)
 slab(ivory,38.8,43.2,6,8.4)
 box(0x813e26,41,.003,8.51,4.4,.006,.22)
 box(0x754028,41,.066,8.43,4.4,.132,.065)
 for(const a of sides){
  const x=41+a*4.6
  slab(ivory,Math.min(x,x+a*.14),Math.max(x,x+a*.14),6,12.2)
  const inner=41+a*2.2
  box(0x754028,inner+a*.03,.066,7.2,.06,.132,2.4)
  box(0x813e26,inner+a*.11,.003,7.31,.22,.006,2.62)
  box(0x813e26,x-a*.21,.003,9.1,.42,.006,6.2)
  box(ink,x-a*.434,.003,9.1,.022,.006,6.2)
  panelledEnd(g,x,a)
  // Return the impost band around the piers under the last groins.
  for(const z of [6,8.4,11.91]){
   box(stone,x-a*.073,2.98,z,.146,.204,.48)
   box(stone,x-a*.09,3.1,z,.18,.047,.55)
  }
  box(stone,inner+a*.028,2.98,8.37,.31,.204,.32)
  box(stone,inner+a*.028,3.1,8.37,.35,.047,.36)
  box(glow,x-a*.02,3.42,10.6,.048,.67,1.32)
  for(const v of [-.68,0,.68])box(stone,x-a*.078,3.42,10.6+v,.13,.74,.075)
  for(const y of [3.04,3.8])box(stone,x-a*.088,y,10.6,.18,.077,1.52)
 }
}

function panelledEnd({box,orb,glow},x,a){
 box(oak,x-a*.055,.7,9.1,.11,1.4,6.2)
 for(let i=0;i<8;i++){
  const z=6.3875+i*.775
  box(0x69331c,x-a*.116,.712,z,.026,1.073,.68)
  box(0xb66b3c,x-a*.135,.712,z,.019,1.008,.618)
  box(oak,x-a*.152,.712,z,.024,.945,.56)
 }
 for(const [y,d] of [[.092,.21],[1.341,.17],[1.419,.213]])
  box(oak,x-a*d/2,y,9.1,d,.086,6.2)
 for(const z of [7.28,9.09]){
  box(ink,x-a*.055,1.92,z,.07,.95,.043)
  box(ink,x-a*.185,2.34,z,.33,.041,.046)
  orb(glow,x-a*.326,2.14,z,.11,.17,.11)
  box(ink,x-a*.326,2.29,z,.18,.044,.18)
 }
}

// The arch is a real hole through both finishes. A separate narrow
// curved metal band holds the glazed fanlight above the transom.
function arch(radius,rise,h){
 const shape=new T.Shape()
 shape.moveTo(-radius,0)
 shape.absellipse(0,0,radius,rise,P,0,true)
 shape.lineTo(radius,h);shape.lineTo(-radius,h);shape.closePath()
 return shape
}

function screens(g){
 const {box,cast,slab,glass}=g
 // Dark reflective glazing only on the two open outer screens.
 const screen=glass.clone()
 screen.color.setHex(0x80939e);screen.opacity=.34;screen.roughness=.22
 for(const [a,b] of [[35.5,36.6],[40,42],[45.4,46.5]]){
  slab(ivory,a,b,12,12.2)
  slab(plum,a,b,12.2,12.32)
 }
 for(const x of [38.3,43.7]){
  const frame=arch(1.7,1.59,height-2.56)
  cast(frame,ivory,x,2.56,12,.2)
  cast(frame,plum,x,2.56,12.2,.12)
  const bead=new T.Shape()
  bead.moveTo(-1.7,0)
  bead.absellipse(0,0,1.7,1.59,P,0,true)
  bead.absellipse(0,0,1.65,1.54,0,P,false)
  bead.closePath()
  cast(bead,ink,x,2.56,12.08,.087)
  glazedDoor(g,x,screen)
 }
 box(ivory,41,2.84,12.37,.42,.59,.1)
 g.face(snapClock(g.paint),41,2.84,12.424,.412,.55)
 box(0x138a6d,41,2.32,12.37,.25,.23,.11)
}

function glazedDoor({box,cast,label,cyl,brass},x,glass){
 const pane=new T.Shape()
 pane.moveTo(-1.65,0);pane.absellipse(0,0,1.65,1.54,P,0,true)
 pane.lineTo(1.65,-.31);pane.lineTo(-1.65,-.31);pane.closePath()
 cast(pane,glass,x,2.56,12.111,.012)
 box(ink,x,2.25,12.12,3.4,.066,.079)
 for(const a of sides){
  box(steel,x,2.273,12.12+a*.041,3.39,.009,.005)
  box(steel,x+a*1.038,1.944,12.12,.008,3.59,.024)
  box(steel,x+a*1.011,1.12,11.141,.021,2.118,.009)
 }
 box(steel,x,.004,12.12,2.02,.008,.17)
 label('SNAPSTINGET',x,2.61,12.065,1.65,.246,P)
 for(const a of sides){
  box(ink,x+a*1.674,1.28,12.12,.052,2.56,.082)
  box(ink,x+a*1.011,1.891,12.12,.048,3.782,.074)
  box(glass,x+a*1.342,1.125,12.12,.614,2.25,.017)
  box(ink,x+a*1.342,.067,12.12,.63,.134,.09)
  // Leaves folded back into the outer hall, with paired brass pulls.
  const u=x+a*1.011
  box(glass,u,1.115,11.6,.016,2.2,.978)
  for(const [y,h] of [[.089,.168],[2.18,.046]])box(ink,u,y,11.6,.066,h,1)
  box(ink,u,1.115,11.115,.067,2.194,.045)
  for(const side of sides)cyl(brass,u+side*.082,1.115,11.239,.016,1.275)
  for(const y of [.57,1.66])box(brass,u,y,11.239,.174,.022,.022)
 }
}

function cafeShell({box,cyl,orb,slab,span,parquet,glow}){
 // The plum café itself is the intermediate room seen past the glass.
 // Keep the full 9.8 m block-floor field and the offset inner portal.
 const shaded=parquet.clone()
 shaded.color.setHex(0xc0b7b4)
 span(shaded,35.5,46.5,12.2,22)
 slab(plum,46.5,46.65,12.2,22)
 slab(plum,35.35,35.5,12.2,17.4)
 slab(plum,35.35,35.5,20,22)
 for(const a of sides){
  for(const [d,h] of [[.07,.24],[.14,.16],[.27,.083]]){
   box(ivory,41+a*(5.5-d/2),height-h/2,17.1,d,h,9.8)
   box(ivory,41,height-h/2,17.1+a*(4.9-d/2),11-2*d,h,d)
  }
  const x=41+a*2.34
  cyl(ivory,x,4.36,17.1,1.01,.12,1.1,48)
  cyl(0xbe984f,x,4.292,17.1,.91,.032,.91,48)
  cyl(0x604733,x,4.269,17.1,.788,.019,.844,48)
  cyl(0xbe984f,x,4.25,17.1,.71,.023,.752,48)
  orb(glow,x,4.267,17.1,.69,.077,.69)
 }
}

function passage({span,parquet,box,cast,slab,label,glow}){
 span(parquetBay(parquet,4.5,2.6),31,35.5,17.4,20)
 const profile=arch(1.3,.403,height-3.12)
 cast(profile,ivory,35.23,3.12,18.7,.254,P/2)
 cast(profile,plum,35.484,3.12,18.7,.016,P/2)
 label('RESTAURANT',35.32,2.996,18.7,1.53,.237,P/2)
 box(glow,35.19,3.164,18.7,.056,.125,2.23)
 for(const a of sides){
  const z=18.7+a*1.3
  slab(ivory,31,35.35,Math.min(z,z+a*.12),Math.max(z,z+a*.12))
  box(0xb2aa9e,33.18,1.026,z-a*.017,4.34,2.052,.035)
  for(let i=0;i<4;i++)box(ivory,31.12+i*1.36,1.059,z-a*.053,.087,2.118,.106)
  box(ivory,33.18,2.116,z-a*.052,4.34,.108,.103)
  box(glow,33.18,2.178,z-a*.046,4.34,.021,.082)
  box(ivory,31.12,head/2,18.7+a*1.2,.24,head,.2)
  box(ivory,33.14,4.31,z-a*.105,4.28,.222,.21)
 }
 box(ivory,31.12,(head+height)/2,18.7,.24,height-head,2.6)
 box(ivory,31.26,head+.064,18.7,.055,.128,2.53)
 box(ivory,35.33,3.966,18.7,.3,.908,2.6)
}

function members({box,slab,face,parquet,label,glass,cyl,brass}){
 slab(plum,35.5,38,22,22.15)
 slab(plum,41.6,46.5,22,22.15)
 box(plum,39.8,(head+height)/2,22.075,3.6,height-head,.15)
 label('MEDLEMMERNES SPISESAL',39.8,3.172,21.979,3.09,.309,P)
 face(parquetBay(parquet,3.6,1.3),39.8,0,22.65,3.6,1.3,0,-P/2)
 box(ivory,39.8,head+.08,22.725,3.6,.16,1.15)
 for(const a of sides){
  box(ivory,39.8+a*1.87,head/2,22.725,.14,head,1.15)
  const x=39.8+a*1.758
  box(glass,x,1.416,22.67,.022,2.83,1.202)
  box(0x725335,x,.041,22.67,.034,.082,1.202)
  for(const s of sides)cyl(brass,x+s*.071,1.29,22.172,.019,1.51)
  for(const y of [.62,1.96])box(brass,x,y,22.172,.146,.026,.026)
 }
}

// Frame 40: the backlit band runs continuously behind the counters.
// Small monochrome studies stand in for the historical photographs.
function gallery(paint){
 return [0,1,2,3,4].map(n=>{
  const map=paint(320,216,c=>{
   c.fillStyle='#787b7c';c.fillRect(0,0,320,216)
   c.fillStyle='#b8bdbd';c.fillRect(0,0,320,49)
   c.fillStyle='#494b4e';c.fillRect(0,145,320,71)
   const count=3+n%3
   const gap=320/count
   for(let i=0;i<count;i++){
    const x=gap*(i+.5)-23
    c.fillStyle='#323637';c.fillRect(x,54,46,87)
    c.fillStyle='#dcdddd';c.fillRect(x+4,58,38,78)
    c.fillStyle='#65696a';c.fillRect(x+21,58,4,78);c.fillRect(x,81,46,5)
    c.fillStyle='#babcb9';c.fillRect(x-9,24,10,141)
    c.fillStyle='#363a3b';c.fillRect(x+8,137,19,43)
    c.fillStyle='#e8e7df';c.fillRect(x-9,151+n*7,gap-6,18+n*4)
    if((n+i)%3===1){
     c.fillStyle='#353336';c.beginPath();c.arc(x+19,127,10,0,2*P);c.fill()
     c.beginPath();c.ellipse(x+19,154,17,22,0,0,2*P);c.fill()
    }
   }
   for(let i=0;i<=n;i++){
    const x=160+(i-n/2)*94
    c.fillStyle='#404447';c.fillRect(x,0,3,44)
    c.fillStyle='#f0eee3';c.beginPath();c.arc(x,44,13,0,2*P);c.fill()
   }
  })
  return new T.MeshBasicMaterial({map})
 })
}

// Set the print back from the lip, inside a separate lit metal channel.
function printCase({box,face,glass,glow},print,x,z,r,w){
 const u=Math.cos(r),v=-Math.sin(r)
 const part=(m,k,y,d,b,h,t)=>box(m,x+u*k-v*d,y,z+v*k+u*d,b,h,t,r)
 part(ink,0,1.49,.059,w+.078,.594,.016)
 part(ivory,0,1.49,.069,w+.041,.548,.008)
 face(print,x-v*.074,1.49,z+u*.074,w,.48,r)
 for(const a of sides){
  part(steel,a*(w/2+.033),1.49,.088,.012,.577,.069)
  part(a>0?steel:ink,0,1.49+a*.286,.088,w+.078,.014,.069)
 }
 part(glow,0,1.761,.094,w+.037,.012,.029)
 part(glass,0,1.49,.109,w+.049,.553,.004)
}

function counters(g){
 const {box,wash,glow,paint,label}=g
 const prints=gallery(paint)
 // The high table meets a single backlit print between the glass arches.
 box(wash,41,1.49,12.348,1.94,1.032,.056)
 box(glow,41,1.978,12.416,1.94,.034,.18)
 box(steel,41,2.035,12.432,1.94,.079,.224)
 printCase(g,prints[0],41,12.32,0,.82)
 // Shelf axes point into the café. Leave the west arch and both dining
 // room jambs clear, even at the ends of the bar tops.
 function shelf(x,z,r,w,n){
  const u=Math.cos(r),v=-Math.sin(r)
  const B=(m,y,d,b,h,t)=>box(m,x-v*d,y,z+u*d,b,h,t,r)
  B(wash,1.49,.025,w,1.032,.05)
  B(glow,1.978,.116,w,.034,.18)
  B(steel,2.035,.112,w,.079,.224)
  B(honey,1.006,.226,w,.045,.452)
  for(let i=0;i<n;i++){
   const k=((i+.5)/n-.5)*w
   printCase(g,prints[(i+Math.round(z))%5],x+u*k,z+v*k,r,.72)
   stool(g,x+u*k-v*.719,z+v*k+u*.719)
  }
 }
 shelf(35.5,14.89,P/2,4.94,5)
 shelf(35.5,21,P/2,1.96,2)
 shelf(36.969,22,P,1.99,2)
 shelf(44.05,22,P,4.79,5)
 shelf(45.96,13.43,-P/2,1.99,2)
 box(plum,46.24,1.02,13.43,.52,2.04,2.04)
 label('CAFÉ',46.476,2.48,15.87,1.27,.299,-P/2)
 label('KABINETTER',46.476,2.48,19.5,1.74,.239,-P/2)
 service(g)
}

function service({box,cyl,chrome,wash,glow,surface}){
 const marble=surface('marble_01',1,3,0xece9df)
 box(plum,44.66,.47,17.42,.69,.94,5.08)
 box(marble,44.66,.984,17.42,.776,.088,5.13)
 box(wash,46.44,1.453,17.42,.12,1.115,5.36)
 box(plum,46.21,.461,17.42,.58,.922,5.36)
 box(marble,46.21,.943,17.42,.6,.042,5.36)
 box(glow,46.28,1.988,17.42,.43,.041,5.36)
 box(chrome,46.23,2.046,17.42,.54,.088,5.36)
 // Espresso machine, stacked porcelain and till.
 box(chrome,46.09,1.19,16.56,.36,.431,.853)
 box(ink,45.9,1.189,16.56,.058,.263,.734)
 for(const z of [16.36,16.75]){
  box(chrome,45.812,1.275,z,.204,.059,.079)
  cyl(ivory,45.855,1.106,z,.05,.094,.069)
 }
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)
  cyl(ivory,46.061,1.006+j*.047,15.1+.14*i,.046,.078,.062)
 box(steel,44.628,1.116,15.41,.349,.177,.48)
 box(ink,44.728,1.293,15.41,.081,.271,.412)
 // Chilled display and the row of coloured bottles above it.
 box(chrome,44.918,1.355,18.64,.069,.615,1.667)
 for(const y of [1.052,1.337,1.662])box(chrome,44.624,y,18.64,.65,.044,1.676)
 for(const z of [17.82,19.46])box(steel,44.621,1.35,z,.645,.642,.037)
 for(let i=0;i<11;i++){
  const z=17.986+i*.131
  const tone=[0xbba146,0x59644c,0x692d2e,0xb86a38][i%4]
  cyl(tone,44.57,1.806,z,.048,.244)
  cyl(tone,44.57,1.955,z,.048,.055,.019)
  cyl(tone,44.57,2.016,z,.019,.08)
  cyl(ink,44.57,2.058,z,.021,.027)
  cyl(i%2?ivory:0xe9aa56,44.57,1.807,z,.049,.107)
 }
}

function stool({box,cyl,chrome,shadow},x,z){
 shadow(x,z,.82,.74)
 shadow(x,z,.49,.49)
 cyl(ink,x,.007,z,.153,.014)
 cyl(steel,x,.072,z,.049,.048,.03)
 cyl(ink,x,.748,z,.161,.018,.17,24)
 cyl(chrome,x,.025,z,.151,.049,.102)
 cyl(chrome,x,.39,z,.022,.71)
 cyl(ink,x,.782,z,.171,.071,.168,24)
 cyl(chrome,x,.728,z,.058,.039,.159)
 for(const a of sides){
  box(chrome,x+a*.069,.477,z,.014,.443,.014,0,0,a*.209)
  box(chrome,x,.26,z+a*.104,.24,.013,.013)
  box(chrome,x+a*.115,.26,z,.013,.013,.218)
 }
}

function tables(g){
 const {box,cyl,chrome,shadow,wood,orb}=g
 box(honey,41,1.028,13.585,.574,.054,2.53)
 for(const z of [12.49,14.67])cyl(chrome,41,.507,z,.052,1.014)
 for(const a of sides)for(const z of [12.89,13.59,14.29])stool(g,41+a*.55,z)
 shadow(42,18.7,2.9,2.33)
 box(wood,42,.769,18.7,2.12,.061,.942)
 for(const a of sides){
  for(const s of sides)box(steel,42+a*.885,.381,18.7+s*.355,.065,.762,.065)
  for(const x of [41.31,42,42.69])chair(g,x,a)
 }
 cyl(0x779394,42,.877,18.7,.079,.154,.054)
 for(let i=0;i<7;i++){
  const t=i*2.4,x=42+.079*Math.cos(t),z=18.7+.079*Math.sin(t)
  cyl(0x577544,x,.986,z,.008,.153)
  orb(i%2?0xe77b29:0xe6511a,x,1.064+i*.009,z,.071,.059,.064)
 }
}

function chair({box,chrome,shadow},x,a){
 const z=18.7+a*.667
 shadow(x,z,.68,.622)
 box(0xb8672b,x,.457,z,.454,.047,.427)
 for(const s of sides){
  for(const end of sides){
   box(ink,x+s*.194,.011,z+end*.167,.028,.022,.071)
   shadow(x+s*.194,z+end*.167,.104,.178)
  }
  box(chrome,x+s*.194,.032,z,.023,.023,.439)
  box(chrome,x+s*.194,.236,z-a*.193,.022,.425,.022)
  box(chrome,x+s*.194,.656,z+a*.191,.022,.44,.022)
 }
 for(let i=0;i<6;i++)box(0xb8672b,x,.629+i*.05,z+a*.209,.454,.039,.026)
}
