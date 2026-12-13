import * as T from 'three'
import {wallCourses} from './wainscot.js'

const P=Math.PI

// Q-pict-stair-head / gallery-overlook: model cool spill from the arcade,
// falling away under both cross-guards. The two baskets light the stone
// separately, including the moving highlight on the polished surface.
const bell=t=>Math.exp(-t*t)
function crossingLight(x,z){
 const offset=Math.abs(z+18.5)
 const depth=44.65-x
 const span=1.1+.11*depth
 const openings=bell(offset/span)+.62*bell((offset-4.3)/span)
 const sky=Math.exp(-depth/3.6)*openings
 const shade=1-.14*bell((8.5-offset)/1.32)
 const fill=shade*(.48+.14*bell((x-41)/3.2))
 return [fill+.51*sky,1.04*fill+.75*sky,1.14*fill+1.08*sky]
}

// About twelve square flags across the clear four metres, inferred from
// the people and steps in the overlook. Cut the last course at each riser.
// One batch, with independent cuts from the existing grey veined stone.
function crossing({obj,tex,tintedVaultGeometry}){
 const points=[],normals=[],uv=[],colors=[],indices=[]
 let seed=704
 const sample=()=>((seed=seed*16807%2147483647)/2147483647)
 function flag(x0,x1,z0,z1){
  const n=points.length/3,u=sample(),v=sample()
  const tone=(sample()<.19?1.31:.72)+.32*sample()
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){
   points.push(x,0,z)
   normals.push(0,1,0)
   uv.push(u+(x-x0)/1.6,v-(z-z0)/1.6)
   const [r,g,b]=crossingLight(x,z)
   colors.push(tone*r,tone*g,tone*b)
  }
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 // Set out from the stair axis. Carry the apron joints (x = 41 ± 2.28)
 // all the way across, so no course ends in the middle of a flag.
 const joint=col=>41+(Math.abs(col)===7?Math.sign(col)*2.28:col/3)
 function courses(left,right,from,to){
  const first=Math.floor((left-41)*3),last=Math.ceil((right-41)*3)
  const start=Math.floor((from+18.5)*3),end=Math.ceil((to+18.5)*3)
  for(let row=start;row<end;row++){
   const z=-18.5+row/3
   for(let col=first;col<last;col++){
    flag(Math.max(joint(col),left),Math.min(joint(col+1),right),Math.max(z,from),Math.min(z+1/3,to))
   }
  }
 }
 courses(38.72,43.28,-27,-25.5)
 courses(34,44.65,-25.5,-11.5)
 courses(38.72,43.28,-11.5,-10)
 const floor=tintedVaultGeometry(points,normals,colors,indices)
 floor.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const stone=new T.MeshStandardMaterial({map:tex('bridge_marble'),vertexColors:true,roughness:.36})
 obj(floor,stone,0,.03,0,1,1,1)
}

function vaultGeometry(tintedVaultGeometry){
const positions=[],normals=[],colors=[],indices=[]
// Each web spans from its diagonal seams to an arched opening.
// Rotate the web in plan before stretching the unit bay to its actual span.
function vertex(u,v,fascia,x,h,j){
 const z=fascia?1:(j?1:Math.abs(x))
 positions.push(u*x-v*z,fascia&&j?5.725:4.54+1.01*h,v*x+u*z)
 if(fascia)normals.push(-v,0,u)
 else normals.push(-u*x,-h/1.01,-v*x)
 const light=fascia?.93:.74+.26*h
 colors.push(light,light,light)
}
for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])web(u,v)
function web(u,v){
  for(const fascia of [false,true]){
    let start=positions.length/3
    for(let i=0;i<=32;i++){
      const angle=(i-16)*P/32,x=Math.sin(angle),h=Math.cos(angle)
      for(let j=0;j<2;j++)vertex(u,v,fascia,x,h,j)
      if(i){
        const k=start+i*2
        if(i!==1||fascia)indices.push(k-2,k,k-1)
        if(i!==32||fascia)indices.push(k-1,k,k+1)
      }
    }
  }
}
return tintedVaultGeometry(positions,normals,colors,indices)
}

function foyerScene(){
const ground=new T.Scene()
ground.position.y=2.4
ground.add(new T.HemisphereLight(0xfffaf2,0xf6d8b8,1.4))
const foyerKey=new T.DirectionalLight(0xffecda,1.42)
foyerKey.position.set(45,5,-18)
foyerKey.target.position.set(29,0,-23)
ground.add(foyerKey,foyerKey.target)
return ground
}

export function buildFoyer(geometry,timber,rooms){
const {batch,surface,obj,box,orb,face,cyl,tintedVaultGeometry,paint,shadow}=geometry
const {glow,walnut,cream,white,brass,panelFinish}=timber
const {marble}=rooms

const ground=foyerScene()
batch.scene=ground
// Ground-local heights. Stuen opens straight through to the two stair wells.
const field=panelFinish(0x804d30,.43),stave=field
const raisedOak=timber.raisedField(stave,.008/.011)
const umber=0x472818,bevel=0xaa693b,fillet=0xe0b879,limestone=0xceba9d
const eastHalf=1.6+.04,gateHalf=1.4+.04
const north=(a,b,z)=>run((a+b)/2,z,0,b-a)
const south=(a,b,z)=>run((a+b)/2,z,P,b-a)
const west=(x,a,b)=>run(x,(a+b)/2,P/2,b-a)
const east=(x,a,b)=>run(x,(a+b)/2,-P/2,b-a)

paving()
west(34,-21.5,-11.5)
courtDoors()
passages()
gates()
stairArches()
south(38.72,43.28,4)
vaults()
pendants()
return ground

function paving(){
// Fine mosaic in the outer vestibule, up to the three stone sills.
const stoneFloor=(()=>{
 let state=704
 const noise=()=>((state=state*16807%2147483647)/2147483647)
 const map=paint(512,512,c=>{
  c.fillStyle='#ab9985';c.fillRect(0,0,512,512)
  for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
   c.fillStyle=`hsl(${31+noise()*9} 32% ${74+noise()*12}%)`
   c.fillRect(x,y,7.6,7.6)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4.925,7);map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.48})
})()
const border=surface('marble_01',2,.18,0x514b44)
crossing(geometry)
face(stoneFloor,49.575,.03,-18.5,9.85,14,0,-P/2)
stone(31,34,-25.5,-21.5)
stone(31,38.72,-27,-25.5)
stone(31,38.72,-29.47,-27)
stone(37.66,38.72,-29.62,-29.47)
stone(31,33.35,-31.5,-29.47)
stone(31,34.6,-41,-31.5)
stone(31,45,-45,-41)
stone(38.72,43.28,-41,-27)
stone(38.72,43.28,-10,4)
// Polished border in the adjoining passage.
function band(x,z,w,d){
 box(border,x,.032,z,w,.004,d)
 for(const a of [-1,1]){
  const h=w>d
  box(0x877363,x+(h?0:a*.141),.032,z+(h?a*.141:0),h?w:.023,.004,h?.023:d)
 }
}
for(const a of [-1,1]){
 band(32.8+a*1.27,-37.15,.143,11.58)
 edging(49.5,-18.5+6.32*a,8.48,.117)
 edging(53.74,-18.5+4.08*a,.117,4.59)
}
const sill=surface('marble_01',.45,1.3,0xbcbeb3)
for(const z of [-22.8,-18.5,-14.2]){
 box(sill,44.65,.032,z,1.24,.004,3.22)
 for(const a of [-1,1])box(0xa7885d,44.65+a*.535,.035,z,.021,.002,3.22)
}
}

function stone(a,b,c,d){
 const w=b-a,h=d-c
 face(surface('marble_01',w/1.6,h/3.5,0xffeee0),(a+b)/2,.03,(c+d)/2,w,h,0,-P/2)
}
// Edge the perimeter rather than laying a compass across the walking axis.
function edging(x,z,w,d){
 box(0x6a3431,x,.032,z,w,.004,d)
 const horizontal=w>d
 for(const a of [-1,1])
  box(0xefe1bf,x+(horizontal?0:a*.083),.032,z+(horizontal?a*.083:0),horizontal?w:.019,.004,horizontal?.019:d)
}

// The local +depth axis points into the room. Quarter-sawn fields,
// double sunk mouldings and a continuous cap rail return into each reveal.
function run(x,z,r,w){
 const {board:B,panel}=wallCourses(box,raisedOak,x,z,r)
 B(cream,0,2.92,0,w,5.84,.22)
 B(umber,0,.9,.122,w,1.78,.057)
 const n=Math.max(1,Math.round(w/1.14)),b=w/n
 for(let i=0;i<n;i++){
  const u=(i+.5)*b-w/2
  B(stave,u,.91,.157,b-.019,1.44,.029)
  if(b<.41)continue
  for(const [y,h] of [[.658,.806],[1.344,.451]]){
   for(const [m,inset,v] of [[umber,.127,.175],[bevel,.154,.181],[walnut,.208,.188]])
    B(m,u,y,v,b-inset,h-inset+.126,.011)
   panel(u,y,.195,b-.242,h-.116,.011)
  }
 }
 for(const [m,y,h,v,d] of [[umber,.117,.18,.179,.091],[bevel,.224,.042,.183,.076],
   [bevel,1.601,.052,.18,.072],[field,1.683,.114,.193,.095],[umber,1.756,.035,.206,.111],
   [bevel,1.807,.067,.219,.119],[fillet,1.831,.011,.282,.008],
   [limestone,4.17,.052,.146,.11],[cream,4.31,.225,.142,.125],[white,4.459,.085,.181,.172]])
  B(m,0,y,v,w,h,d)
}
// Court-side opening is offset on sheet 94618610. Multi-light oak doors
// above kick panels, beyond the information desk.
function courtDoors(){
 const z=-19.38
 const glass=new T.MeshStandardMaterial({color:0xc2d0d2,roughness:.31,emissive:0x57595b})
 const B=(m,u,y,w,h,t,v)=>box(m,34+v,y,z+u,t,h,w)
 B(umber,0,1.58,2.77,3.12,.13,.243)
 for(const a of [-1,1]){
  const u=a*.592
  B(field,a*1.302,1.62,.222,3.18,.167,.309)
  B(bevel,a*1.302,1.62,.127,3.18,.025,.397)
  B(stave,u,1.548,1.16,3.025,.075,.333)
  B(umber,u,.574,.95,.872,.027,.378)
  B(bevel,u,.574,.866,.794,.024,.401)
  B(field,u,.574,.794,.719,.023,.416)
  B(glass,u,2.047,.913,1.755,.016,.379)
  for(let i=-1;i<=1;i++)B(walnut,u+i*.228,2.047,.034,1.78,.036,.399)
  for(let i=-2;i<=2;i++)B(walnut,u,2.047+i*.291,.934,.032,.032,.399)
  B(brass,a*.098,1.166,.066,.329,.024,.389)
  orb(brass,34.438,1.17,z+a*.098,.055,.05,.05)
 }
 for(const [m,w,h,y] of [[field,2.92,.133,3.123],[umber,2.97,.046,3.2125],[bevel,3.03,.071,3.271]])
  B(m,0,y,w,h,.256,.298)
}

function passages(){
east(54.5,-25.5,-18.5-eastHalf);east(54.5,-18.5+eastHalf,-11.5)
// Cut the plaster and all dado courses 40 mm back from each finished
// jamb. The plaster over the lintel fills the same rough opening.
for(const [wall,z] of [[north,-25.5],[south,-11.5]]){
 wall(43,48-gateHalf,z);wall(48+gateHalf,54.5,z)
}
south(34,39,-11.5)
south(31,34,-21.5)
west(31,-45,-41)
west(31,-31.5,-21.5)
north(31,37,-45)
east(45,-45,-41)
south(34.6,45,-41)
// The arcade behind the stair replaces the east lining of this passage.
north(31,36.16,-5.5)
south(31,38.72,4)
south(33.35,34.6,-31.5)
east(33.35,-31.5,-29.47)
north(37.66,39,-29.62)
// Close the cut ends of the landing walls, including the projecting rails.
box(cream,33.255,2.92,-29.454,.404,5.84,.032)
box(cream,37.644,2.92,-29.532,.032,5.84,.416)
}

function tablet(label,x,y,z,w,r=0){
 const B=(m,d,b,h,t)=>box(m,x+d*Math.sin(r),y,z+d*Math.cos(r),b,h,t,r)
 B(walnut,0,w+.135,.458,.106);B(bevel,.05,w+.085,.402,.036);B(brass,.078,w+.032,.351,.024)
 const map=paint(1608,180,c=>{
  c.fillStyle='#f6edd6';c.fillRect(0,0,1608,180)
  c.fillStyle='#34251b';c.font='117px "Times New Roman",serif';c.textAlign='center'
  if('letterSpacing' in c)c.letterSpacing='8px'
  c.fillText(label,804,130,1455)
 })
 face(new T.MeshStandardMaterial({map,roughness:.72}),x+.092*Math.sin(r),y,z+.092*Math.cos(r),w,.32,r)
 for(let a of [-1,1])orb(brass,x+.1*Math.sin(r)+a*(w/2-.055)*Math.cos(r),y,z+.1*Math.cos(r)-a*(w/2-.055)*Math.sin(r),.014,.014,.014)
}
function gate(x,z,r,w,label,rough=w+.01){
 const B=(m,u,y,v,b,h,t)=>box(m,x+u*Math.cos(r)+v*Math.sin(r),y,z-u*Math.sin(r)+v*Math.cos(r),b,h,t,r)
 B(cream,0,4.665,0,rough,2.35,.22)
 for(let a of [-1,1]){
  const u=a*(w/2+.134)
  B(stave,u,1.79,0,.265,3.54,.59)
  B(bevel,u,1.85,.3,.202,3.25,.04)
  B(stave,u,1.85,.324,.144,3.15,.023)
  B(walnut,u,.203,0,.268,.354,.68)
  for(const [y,b] of [[3.31,.312],[3.4,.375],[3.48,.442]])B(field,u,y,0,b,.082,.68)
 }
 for(const [y,h,b,m] of [[3.55,.137,.77,field],[3.662,.074,.83,bevel],[3.94,.5,.68,stave],[4.224,.068,.8,umber],[4.294,.076,.93,field]])
  B(m,0,y,0,w+b,h,b*.89)
 tablet(label,x+.35*Math.sin(r),3.939,z+.35*Math.cos(r),w-.09,r)
}

function gates(){
gate(54.5,-18.5,-P/2,3.2,'RIGSDAGSGÅRDEN',2*eastHalf)
gate(48,-25.5,0,2.8,'TILHØRERLOGEN',2*gateHalf)
gate(48,-11.5,P,2.8,'SIDEGANG',2*gateHalf)
gate(41,-61,0,2.8,'FÆLLESSALEN',2*gateHalf)
tablet('FÆLLESSALEN  →',31.22,2.64,-23.48,2.78,P/2)
tablet('FÆLLESSALEN  →',32.94,2.74,-44.8,2.76)
tablet('P A T E R N O S T E R',35.5,3.89,-29.29,3.12)
}
// A four-metre clear arch under each cross-guard. The stepped stone
// courses turn through the reveal and read from both flights and foyer.
function stairArches(){
const springLine=2.98
const stairHead=new T.Shape()
stairHead.moveTo(-2.5,2.85);stairHead.lineTo(-2.5,0)
stairHead.absellipse(0,0,2.23,1.78,P,0,true)
stairHead.lineTo(2.5,0);stairHead.lineTo(2.5,2.85);stairHead.closePath()
function archCourse(inner,outer,lo=0,hi=P){
 const profile=new T.Shape()
 profile.absellipse(0,0,2+inner,1.55+inner,lo,hi,false)
 profile.absellipse(0,0,2+outer,1.55+outer,hi,lo,true)
 profile.closePath()
 return profile
}
const voussoir=0x93806a,keyStone=0x695343
const courses=[
 [stairHead,cream,.38],
 [archCourse(0,.35),limestone,.48],
 [archCourse(.037,.081),white,.528],
 [archCourse(.259,.316),cream,.514],
 [[archCourse(-.014,.38,.67,.82),archCourse(-.014,.38,P-.82,P-.67),
   archCourse(-.022,.385,P/2-.186,P/2+.186)],voussoir,.57,4],
 [archCourse(-.063,.44,P/2-.106,P/2+.106),keyStone,.625,4]
].map(([shape,m,depth,curveSegments=20])=>[
 new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments}).translate(0,0,-depth/2),m
])
for(const side of [-1,1])stairOpening(side)
function stairOpening(a){
 const z=-18.5+8.5*a
 // Returns are outside the 4m stair aperture; the open west cheek on
 // the north flight gives the lift its full landing.
 if(a>0)west(38.72,-11.5,-10)
 east(43.28,a<0?-27:-11.5,a<0?-25.5:-10)
 for(const x of [38.72,43.28])respond(x,a)
 finishArch(z-a*.13,a)
}
function respond(x,a){
  const z0=a<0&&x<41?-27:-18.5+7*a
  box(stave,x,1.03,z0,.54,2.02,.37)
  for(let [y,w,h,m] of [[.17,.58,.28,walnut],[1.88,.56,.11,umber],[1.99,.62,.129,field],[2.09,.55,.073,bevel]])
   box(m,x,y,z0,w,h,w*.79)
  box(marble,x,3.29,z0,.45,2.34,.42)
  for(let [y,b,h] of [[4.13,.53,.08],[4.27,.62,.2],[4.42,.74,.1],[4.54,.89,.14]])
   box(limestone,x,y,z0,b,h,b*.86)
}
function finishArch(axis,a){
 for(const [g,m] of courses)obj(g,m,41,springLine,axis,1,1,1)
 for(const side of [-1,1]){
  const x=41+side*2.175
  box(limestone,x,1.5,axis,.35,springLine,.48)
  for(const [u,w,d,m] of [[.059,.044,.528,white],[.2875,.057,.514,cream]])
   box(m,41+side*(2+u),1.5,axis,w,springLine,d)
  for(const y of [1.86,springLine-.09])box(voussoir,x+side*.025,y,axis,.40,.207,.57)
  box(voussoir,x+side*.03,.19,axis,.41,.35,.55)
 }
 // Taller key on the stair face; the direction tablet sits on the reverse.
 box(keyStone,41,5.076,axis+a*.24,.51,.28,.16)
 box(keyStone,41,5.313,axis+a*.221,.423,.203,.13)
 box(white,41,5.632,axis+a*.21,4.57,.196,.24)
 tablet('↑   VANDREHALLEN   ·   1. SAL',41,5.212,axis-a*.239,3.62,a<0?0:P)
}
}

// Groin vaults over the clear span, then smaller matching bays through
// the turn to Fællessalen. The stair apertures have no ceiling or floor.
function vaults(){
const plaster=new T.MeshStandardMaterial({color:0xfff6e5,vertexColors:true,roughness:.92})
const bay=vaultGeometry(tintedVaultGeometry)
function vault(a,b,c,d){
 const x=(a+b)/2,z=(c+d)/2
 obj(bay,plaster,x,0,z,(b-a)/2,1,(d-c)/2)
 box(cream,x,5.776,z,b-a,.138,d-c)
}
// 94618610: two substantial piers and two wall responds, three passages
// on 4.3 m centres. The two sides of the arcade meet separate vaults.
for(const [a,b] of [[34,38.72],[38.72,44.65],[44.65,50],[50,54.5]])vault(a,b,-25.5,-11.5)
arcade()
function capitals(){
for(const z of [-25.5,-11.5])for(const x of [34,38.72,44.65,50,54.5]){
 for(const [y,b,h] of [[4.18,.59,.082],[4.325,.67,.212],[4.466,.83,.089],[4.556,.97,.094]])
  box(limestone,x,y,z+(z<-18?.19:-.19),b,h,b*.55)
}
}
capitals()
vault(31,34,-25.5,-21.5)
vault(31,33.35,-29.47,-25.5)
vault(33.35,39,-29.47,-25.5)
vault(39,43.28,-27,-25.5)
vault(38.72,43.28,-11.5,-10)
vault(31,33.35,-31.5,-29.47)
// Carry the existing passage rhythm around the court-side stair returns.
// North: stop the first bay at the rear of the lift (z=-31.5).
for(let j=0;j<2;j++){
 for(const z of [-41+j*4.75,-5.5+j*4.75]){
  vault(31,34.6,z,z+4.75)
 }
}
box(marble,37.44,.007,-7.75,2.56,.046,4.5)
for(const z of [-36.25,-.75]){
 box(marble,36.66,.007,z,4.12,.046,9.5)
 edging(35.39,z,.107,9.47)
}
box(marble,32.8,.007,-.75,3.6,.046,9.5)
edging(31.53,-.75,.107,9.47)
for(const [a,b] of [[31,34.6],[34.6,39.5],[39.5,42.5],[42.5,45]])vault(a,b,-45,-41)
assemblyLobby(vault)
}

function arcade(){
 const x=44.65,spring=3.22,r=1.61
 const edgingStone=surface('marble_01',.52,1.2,0xdfd5c2)
 for(const offset of [-6.45,-2.15,2.15,6.45]){
  const z=-18.5+offset
  shadow(x,z,3.8,2.55,.041)
  box(cream,x,spring/2,z,1.57,spring,1.08)
  // Wainscot returns around the plinth. Recessed fields on each face.
  box(umber,x,.774,z,1.614,1.496,1.125)
  for(const a of [-1,1]){
   for(const [m,p,inset] of [[field,.812,.04],[umber,.826,.178],[bevel,.84,.231],[stave,.85,.285]]){
    box(m,x+a*p,.777,z,.019,1.24-inset,1.115-inset)
    box(m,x,.777,z+a*(p-.245),1.6-inset,1.24-inset,.019)
   }
  }
  for(const [y,h,extra,m] of [[.147,.224,.16,walnut],[.279,.044,.123,bevel],[1.365,.04,.143,umber],
      [1.435,.105,.17,field],[1.513,.051,.23,bevel],[1.572,.065,.14,edgingStone],
      [2.927,.072,.097,limestone],[3.055,.186,.139,edgingStone],[3.173,.05,.215,limestone],
      [3.225,.057,.27,edgingStone]])
   box(m,x,y,z,1.57+extra,h,1.08+(Math.abs(offset)>6?Math.min(extra,.22):extra))
 }
 // A continuous curved intrados instead of a ring of intersecting blocks.
 const arch=new T.Shape()
 arch.moveTo(-7,0)
 for(const u of [-4.3,0,4.3]){
  arch.lineTo(u-r,0)
  arch.absellipse(u,0,r,1.54,P,0,true)
 }
 arch.lineTo(7,0);arch.lineTo(7,2.48);arch.lineTo(-7,2.48);arch.closePath()
 const web=new T.ExtrudeGeometry(arch,{depth:1.57,bevelEnabled:false,curveSegments:26})
 const trim=new T.Shape()
 trim.absellipse(0,0,r+.01,1.55,0,P,false)
 trim.absellipse(0,0,r+.098,1.638,P,0,true)
 trim.closePath()
 const rim=new T.ExtrudeGeometry(trim,{depth:.044,bevelEnabled:false,curveSegments:26})
 obj(web,cream,x-.785,spring,-18.5,1,1,1,P/2)
 for(const z of [-22.8,-18.5,-14.2]){
  for(const a of [-1,1])obj(rim,0xe5d6be,x+a*.8-.022,spring,z,1,1,1,P/2)
 }
}

// 94618610, rounded end: the last groin vault opens through a narrow
// central doorway into a separate lobby. Keep the existing x=41 aisle;
// the drawing places the two thresholds near z=-52 and -61.
function assemblyLobby(vault){
 stone(37,45,-61,-45)
 west(37,-61,-45);east(45,-61,-45)
 north(30,41-gateHalf,-61);north(41+gateHalf,52,-61)
 vault(37,45,-52.25,-45)
 for(const a of [-1,1]){
  const x=41+a*1.5
  box(marble,x,2.34,-45,.62,4.62,.76)
  for(const [m,y,h,w] of [[limestone,.17,.28,.81],[white,.38,.14,.73],
      [limestone,4.17,.1,.7],[cream,4.31,.2,.79],[white,4.46,.1,.93]])
   box(m,x,y,-45,w,h,w+.12)
 }
 // The two cap rails reach .13+.286 m from the partition centre.
 // Return the lining past both, keeping the 1.80 m clear width.
 const half=.9+.04
 for(const [a,b] of [[37,41-half],[41+half,45]]){
  north(a,b,-52.12);south(a,b,-52.38)
 }
 box(cream,41,4.55,-52.25,2*half,2.58,.48)
 for(const a of [-1,1]){
  box(stave,41+a*.96,1.66,-52.25,.12,3.28,.85)
  box(limestone,41+a*1.07,1.69,-52.25,.17,3.33,.68)
  box(white,41+a*1.07,.18,-52.25,.22,.31,.76)
 }
 for(const [m,y,h,w,t] of [[field,3.27,.13,2.14,.85],[limestone,3.4,.15,2.33,.68],
    [white,3.522,.1,2.48,.78],[cream,3.618,.1,2.59,.88]])
  box(m,41,y,-52.25,w,h,t)
 tablet('UDGANG',41,3.94,-52.52,1.63,P)
 tablet('UDGANG  →',41,2.74,-41.24,2.24,P)
 box(cream,41,5.776,-56.625,8,.138,8.75)
 for(const a of [-1,1])lobbySides(a)
 function lobbySides(a){
  for(const [y,h,d] of [[4.83,.72,.16],[5.23,.1,.23],[5.35,.15,.32],
     [5.47,.09,.43],[5.59,.16,.58],[5.68,.06,.75]]){
   box(white,41+a*(4-d/2),y,-56.625,d,h,8.75)
   box(white,41,y,-56.625+a*(4.375-d/2),8-2*d,h,d)
  }
  for(const [z,len] of [[-48.625,6.1],[-56.625,7.15]]){
   edging(41+3.28*a,z,.108,len)
   edging(41,z+a*len/2,6.56,.108)
  }
  // Opposed side doors near the inner end of the lobby.
  const x=41+a*4,z=-53.61
  box(umber,x-a*.288,1.58,z,.09,3.12,1.39)
  box(stave,x-a*.34,1.56,z,.055,3.04,1.14)
  for(const [y,h] of [[.72,.97],[2.12,1.48]]){
   box(umber,x-a*.377,y,z,.03,h,.91)
   box(bevel,x-a*.396,y,z,.02,h-.064,.845)
   box(field,x-a*.411,y,z,.02,h-.146,.763)
  }
  box(brass,x-a*.44,1.22,z+.45,.062,.27,.078)
  orb(brass,x-a*.495,1.21,z+.45,.068,.064,.064)
  box(field,x-a*.325,3.18,z,.154,.14,1.54)
 }
}

// R-landing2: suspended metal basket, open ribs and downturned opal shades.
function pendants(){
 const bronze=new T.MeshStandardMaterial({color:0x493122,metalness:.55,roughness:.36})
 const hoop=new T.TorusGeometry(1,.026,7,48)
 for(const x of [41,47.55]){
  const z=-18.5
  cyl(bronze,x,5.52,z,.127,.067,.276,32)
  cyl(bronze,x,5.258,z,.019,.524)
  for(const [h,r] of [[5.043,.099],[4.961,.133],[4.037,.753],[3.923,.704],[3.798,.446],[3.616,.159]])
   obj(hoop,bronze,x,h,z,r,r,.79,0,P/2)
  cyl(bronze,x,3.98,z,.705,.102,.755,48)
  cyl(bronze,x,3.719,z,.159,.171,.46,32)
  orb(brass,x,3.545,z,.131,.17,.131)
  orb(bronze,x,3.365,z,.055,.091,.055)
  for(let i=0;i<12;i++){
   const a=i*P/6,dx=Math.sin(a),dz=Math.cos(a)
   const strut=(y,r,h,s,t)=>{
    const k=(r+s)/2
    box(bronze,x+dx*k,(y+h)/2,z+dz*k,t,Math.hypot(y-h,r-s),t,a,Math.atan2(r-s,y-h))
   }
   strut(4.99,.093,4.035,.74,.018)
   strut(3.932,.703,3.798,.436,.034)
   strut(3.997,.706,3.898,.887,.031)
   const u=x+dx*.887,v=z+dz*.887
   cyl(bronze,u,3.824,v,.104,.159,.032)
   cyl(brass,u,3.747,v,.106,.017)
   cyl(glow,u,3.659,v,.084,.162,.102)
   orb(glow,u,3.587,v,.084,.049,.084)
   orb(brass,x+dx*.732,3.985,z+dz*.732,.034,.034,.034)
  }
  const bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,4.08-.8,z);batch.scene.add(bulb)
 }
for(const [x,z] of [[36.36,-18.5],[52.25,-18.5],[32.5,-23.5],[32.8,-33.875],[32.8,-38.625],[32.8,-43],[41,-43],[41,-48.625],[41,-56.625]]){
 cyl(white,x,5.48,z,.39,.135,.51,32)
 cyl(brass,x,4.88,z,.025,1.17)
 cyl(brass,x,4.31,z,.287,.123,.089,28)
 orb(glow,x,4.067,z,.345,.318,.345)
 cyl(brass,x,4.032,z,.354,.041,.354,28)
 orb(brass,x,3.747,z,.077,.081,.077)
}
}
}
