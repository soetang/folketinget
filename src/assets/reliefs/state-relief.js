import * as T from 'three'
import {sculpture} from '../../render/sculpture.js'

const sides=[-1,1],pi=Math.PI
function carving(){
 return sculpture((rgb,n,i,t)=>{
  const l=t*(.87+.13*n.getY(i))
  rgb.push(l,l,l)
 })
}
function stone(color){
 return new T.MeshStandardMaterial({color,roughness:.86,vertexColors:true})
}

// Local origin at the foot of the socle. Keep chin, cheek and temple
// sections separate so a head turn is legible even against a pale wall.
function head(s,turn){
 s.pose(new T.Matrix4().makeRotationY(turn),()=>{
  s.form([[.498,0,.066,.027,.035],[.52,0,.046,.069,.073],
   [.564,0,.021,.095,.102],[.609,0,.016,.105,.113],
   [.634,0,.012,.104,.105],[.657,0,.012,.109,.119],
   [.704,0,0,.11,.122],[.758,0,-.013,.079,.086],[.776,0,-.018,.002,.003]],14)
  s.form([[.592,0,.124,.021,.015],[.603,0,.137,.018,.024],[.659,0,.12,.011,.009]],7)
  s.roll([[-.034,.565,.12,.002],[0,.568,.126,.008],[.034,.565,.12,.002]],.76,5)
  for(const a of sides){
   s.roll([[a*.013,.643,.126,.006],[a*.047,.649,.118,.012],[a*.086,.635,.081,.003]],1,5)
   s.roll([[a*.021,.628,.117,.002],[a*.046,.629,.114,.006],[a*.074,.624,.093,.002]],.64,5)
   s.roll([[a*.094,.577,.01,.006],[a*.109,.608,.006,.02],[a*.1,.643,.001,.012]],.95)
   for(let j=0;j<4;j++){
    const x=a*(.035+j*.023)
    s.roll([[x,.686-j*.018,.104-j*.028,.014],[x,.742-j*.024,.077-j*.021,.038],
     [x*.8,.758-j*.012,-.02,.042],[x*.86,.691,-.093,.036],
     [x*.73,.593,-.088,.014]],.81,6)
   }
  }
 })
}
function bust(turn){
 const s=carving()
 s.form([[0,0,0,.148,.137],[.034,0,0,.15,.138],[.055,0,0,.105,.099],
  [.103,0,0,.082,.08],[.131,0,0,.131,.116],[.171,0,0,.211,.141],
  [.255,0,0,.291,.158],[.331,0,0,.278,.141],[.397,0,0,.188,.107],
  [.433,0,0,.083,.084],[.548,0,.008,.072,.076]],18)
 for(let i=0;i<4;i++){
  const h=i*.038
  s.roll([[-.253,.306+h*.27,.037,.014],[-.161,.221+h,.115,.028],
   [.019,.166+h,.145,.022],[.178,.207+h,.114,.024],[.253,.333,.04,.008]],.87+i*.04)
 }
 head(s,turn)
 return s.cast()
}

// Standing marble in the Tårngalleriet recesses. Fall of the skirt
// crosses the supporting leg; the free arm falls beside the mantle.
function niche(){
 const s=carving()
 s.form([[0,0,0,.269,.182],[.055,0,0,.28,.191],[.089,0,0,.231,.165,0],
  [.48,-.018,0,.221,.15,.6],[.877,.035,0,.2,.153,1.1],
  [1.01,.027,0,.146,.114],[1.23,0,.01,.194,.157],
  [1.342,0,0,.215,.12],[1.402,0,0,.075,.079],[1.514,0,0,.063,.071]],24)
 s.pose(new T.Matrix4().makeTranslation(0,.965,0),()=>head(s,-.39))
 for(let i=-2;i<=2;i++)s.roll([[i*.092,.065,.132-i*i*.015,.029],
  [i*.076-.03,.45,.144-i*i*.014,.035],[i*.054+.04,.93,.123-i*i*.013,.012]],.96)
 s.roll([[-.139,1.346,0,.081],[-.222,1.26,.041,.074],[-.253,1.01,.114,.058],
  [-.153,.973,.182,.047],[.03,1.032,.177,.034]],1,9)
 s.roll([[.14,1.349,0,.071],[.219,1.257,0,.069],[.241,1.021,.034,.051],
  [.248,.854,.079,.034],[.23,.777,.091,.042],[.219,.72,.082,.009]],1,9)
 for(let j=0;j<3;j++)s.roll([[-.19,1.34-j*.038,.084,.025],[-.082,1.18-j*.057,.155,.026],
  [.084,1.06-j*.04,.151,.031],[.176,.932-j*.044,.09,.019]],.93)
 return s.cast()
}

// Shallow, open-backed modelling: three samples across each stroke.
// The edges return into the plaster; the spine catches grazing light.
function relief(s){
 return (path,height=.046)=>{
  s.sheet(path.length,3,(i,j)=>{
   const [x,y,r]=path[j],p=path[j-1]||path[j],q=path[j+1]||path[j]
   const dx=q[0]-p[0],dy=q[1]-p[1],u=(i-1)*r/Math.hypot(dx,dy)
   return [x+dy*u,y-dx*u,i===1?height:-.004,i===1?1:.73]
  })
 }
}
function walker(draw,x,step,reach){
 for(const a of sides){
  const k=x+a*step
  draw([[x,.29,.047],[k,.16,.031],[k*2-x,.051,.021],[k*2-x-.056,.032,.009]])
 }
 draw([[x,.229,.109],[x,.361,.089],[x+.013,.44,.056],[x,.528,.086],[x,.568,.022]])
 draw([[x,.55,.014],[x-.01,.604,.052],[x,.65,.043],[x,.665,.006]],.063)
 draw([[x,.501,.033],[x-.081,.46+reach,.024],[x-.165,.49+reach,.015]],.067)
 draw([[x+.03,.515,.026],[x+.112,.383,.022],[x+.074,.325,.013]],.054)
}
function chariot(draw){
 for(const a of sides){
  draw([[-.21,.294,.046],[-.27+a*.073,.181,.024],[-.37+a*.094,.067,.013],[-.32+a*.088,.044,.009]])
  draw([[.07,.304,.055],[.131+a*.036,.163,.025],[.203+a*.081,.045,.013]])
 }
 draw([[-.301,.32,.017],[-.224,.348,.093],[-.021,.335,.072],[.084,.348,.096],
  [.169,.317,.029],[.264,.18,.009]],.055)
 draw([[-.197,.34,.085],[-.258,.478,.071],[-.317,.544,.051],[-.38,.486,.048],[-.427,.427,.02]],.062)
 draw([[-.299,.524,.028],[-.32,.619,.004]])
 draw([[.177,.32,.012],[.275,.237,.044],[.452,.243,.061],[.485,.302,.008]])
 walker(draw,.354,.025,.013)
 draw([[.262,.477,.009],[-.11,.415,.012],[-.39,.476,.006]],.076)
 const wheel=t=>[.348+.133*Math.sin(t),.163+.133*Math.cos(t),.015]
 draw(Array.from({length:17},(_,j)=>wheel(j*pi/8)),.078)
 for(let j=0;j<4;j++)draw([wheel(j*pi/4),[.348,.163,.011],wheel(j*pi/4+pi)],.053)
}
function procession(){
 const s=carving(),draw=relief(s)
 // Centres in metres, combined into a single strip per chord.
 chariot(draw)
 const cart=s.cast()
 walker(draw,-.22,.079,.105)
 walker(draw,.18,.042,-.12)
 const pair=s.cast()
 let index=0
 return ({g,w,a,at},m)=>{
  const count=Math.round(w/.96)
  for(let i=0;i<count;i++){
   const geo=index++%4===0?cart:pair
   g.obj(geo,m,...at(((i+.5)/count-.5)*w,7.777,.141),w/count,1,1,a)
  }
 }
}
export function towerCarvings(){
 const m=stone(0xf5ebd9),figure=niche(),portrait=bust(.23),run=procession()
 return {
  procession:p=>run(p,m),
  effigy:p=>p.g.obj(figure,m,...p.at(0,1.024,.457),1,1,1,p.a),
  landing:p=>p.g.obj(portrait,m,...p.at(0,1.332,.61),1,1,1,p.a)
 }
}

// Christian IX: interrupted pediment with paired scroll ends, fluted
// keystone and a garland hung above each return. Height is above floor.
function pediment(){
 const s=carving()
 for(const a of sides){
  const arc=(t,r,z,w)=>[a*(.224+1.236*Math.cos(t)),4.246+r*Math.sin(t),z,w]
  for(const [r,z,w] of [[.704,.321,.114],[.79,.425,.052],[.615,.411,.036]]){
   s.roll(Array.from({length:15},(_,j)=>arc(j*pi/28,r,z,w)),1,8)
  }
  for(let i=0;i<15;i++){
   const t=(i+.5)*pi/30
   s.roll([arc(t,.622,.414,.026),arc(t,.704,.431,.036)],.79,5)
  }
  // Volute returning inwards at the break in the arch.
  s.roll(Array.from({length:19},(_,j)=>{
   const t=j*pi/8,r=.147-j*.006
   return [a*(.228-r*Math.sin(t)),4.905+r*Math.cos(t),.45,.045-j*.001]
  }),1,7)
  const swag=(t,w=0)=>[a*(.126+1.199*t),5.45-.16*t-.281*Math.sin(pi*t),.254,w]
  s.roll(Array.from({length:15},(_,j)=>swag(j/14,.038)),.78)
  s.roll([[a*1.325,5.085,.211,.024],swag(1,.058),[a*1.334,5.351,.222,.015]])
  for(let i=1;i<14;i++){
   const [x,y,z]=swag(i/14)
   s.roll([[x-.07*a,y+.059,z,.006],[x,y,z+.03,.062],[x+.024*a,y-.108,z,.005]],.93,5)
  }
  for(let i=0;i<3;i++){
   const h=i*.079
   s.roll([[a*.068,4.79,.294,.035],[a*.256,4.57+h,.354,.07],
    [a*.461,4.423+h,.31,.045],[a*(.877-i*.124),4.34+h,.268,.004]])
  }
 }
 s.form([[4.258,0,.361,.182,.129],[4.341,0,.361,.207,.142],
  [4.42,0,.36,.113,.09],[4.78,0,.361,.163,.143],[5.064,0,.324,.086,.084]],14)
 s.form([[4.97,0,.261,.059,.054],[5.104,0,.286,.179,.119],
  [5.332,0,.271,.207,.141],[5.435,0,.283,.135,.113],[5.514,0,.29,.012,.02]],14)
 for(let i=-3;i<=3;i++){
  const x=i*.035
  s.roll([[x,5.32,.361,.014],[x*1.63,5.491,.351,.041],[x*1.464,5.589-.015*i*i,.31,.005]])
 }
 return s.cast()
}
export function salonCarvings(){
 return {stone:stone(0xcbbca8),marble:stone(0xfff7e9),pediment:pediment(),
  left:bust(-.31),right:bust(.24)}
}
