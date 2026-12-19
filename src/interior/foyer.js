import {thresholdLink} from '../exterior/threshold-link.js'
import {outerE,entryZ,foyerTie} from '../exterior/palace-plan.js'
import {apronRise,approachRest,stoneApron,tileStart,wideSteps} from '../navigation/elevation.js'
import {vaultGeometry} from './groin-vault.js'
import {buildLobbyStair} from './lobby-stair.js'
import * as T from 'three'
import {vestibuleScreen} from './vestibule.js'
import {wallCourses} from './wainscot.js'
import {northLobby} from './north-lobby.js'

const P=Math.PI

// Q-pict-stair-head / gallery-overlook: model cool spill from the arcade,
// falling away under both cross-guards. The two baskets light the stone
// separately, including the moving highlight on the polished surface.
const bell=t=>Math.exp(-t*t)
function crossingLight(x,z){
 const offset=Math.abs(z+18.5)
 const depth=44.65-x
 const span=1.1+.11*depth
 const openings=bell(offset/span)+.12*bell((offset-4.3)/span)
 const sky=Math.exp(-depth/3.6)*openings
 const shade=1-.14*bell((8.5-offset)/1.32)
 const fill=shade*(.48+.14*bell((x-41)/3.2))
 // Soft reflections from the two standards spread across each tiled rest.
 const pool=bell((offset-5.8)/1.64)*bell((Math.abs(x-41)-1.77)/.91)
 return [fill+.51*sky+.31*pool,1.04*fill+.75*sky+.2*pool,1.14*fill+1.08*sky+.1*pool]
}

// About twelve square flags across the clear four metres, inferred from
// the people and steps in the overlook. Cut the last course at each riser.
// One batch, with independent cuts from the existing grey veined stone.
function crossing({obj,box,tex,tintedVaultGeometry}){
 const points=[],normals=[],uv=[],colors=[],indices=[]
 let seed=704
 const sample=()=>((seed=seed*16807%2147483647)/2147483647)
 function flag(x0,x1,z0,z1,y=0){
  const n=points.length/3,u=sample(),v=sample()
  const warm=sample(),tone=.88+.28*sample()
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){
   points.push(x,y,z)
   normals.push(0,1,0)
   uv.push(u+(x-x0)/1.6,v-(z-z0)/1.6)
   const [r,g,b]=crossingLight(x,z)
   colors.push(tone*r*(1+.085*warm),tone*g,tone*b*(1-.09*warm))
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
 // Two full-width tiled rests between the short flights. Keep the
 // joints clear of the brass sockets and carry the cut through the dado.
 const h=wideSteps.count*apronRise,span=stoneApron.start-tileStart
 for(const dir of [-1,1]){
  const mid=approachRest(dir)
  box(0x776b57,41,h/2+.022,mid,wideSteps.width,h,span)
  for(let i=0;i<12;i++)for(let j=0;j<4;j++){
   const w=wideSteps.width/12,x=41+(i-6)*w,z=mid+(j-2)*span/4
   flag(x,x+w,z,z+span/4,h)
  }
 }
 const floor=tintedVaultGeometry(points,normals,colors,indices)
 floor.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const stone=new T.MeshStandardMaterial({map:tex('bridge_marble'),vertexColors:true,roughness:.31})
 obj(floor,stone,0,.03,0,1,1,1)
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
const {batch,surface,obj,box,orb,face,cyl,tintedVaultGeometry,paint}=geometry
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
stairLandings()
vaults()
pendants()
return ground

// Stair-side panorama: a full-width landing between the flanking
// lamp standards and the oak newels, level into both side corridors.
function stairLandings(){
 stairMosaic(39,43,-29,-27,-1)
 stairMosaic(36.4,43.99,-10,-8,1)
 // Keep the well open to the chandelier. Only the side returns are covered.
 box(cream,37.7,5.752,-9,2.6,.145,2)
 box(cream,43.495,5.752,-9,.99,.145,2)
 noticeCase()
 for(const [a,b] of [[36.4,38.67],[43.33,43.99]]){
  box(cream,(a+b)/2,3.45,-10.07,b-a,4.44,.14)
  box(field,(a+b)/2,1.87,-9.957,b-a,1.28,.086)
  box(bevel,(a+b)/2,2.55,-9.932,b-a,.08,.136)
 }
 for(const s of [-1,1]){
  const x=s<0?36.32:44.07
  box(cream,x,3.45,-9,.16,4.44,2)
  box(field,x-s*.12,1.87,-9,.08,1.28,2)
  box(bevel,x-s*.14,2.55,-9,.12,.08,2)
  box(umber,x-s*.14,1.34,-9,.12,.22,2)
  for(const z of [-9.48,-8.52])box(walnut,x-s*.165,1.9,z,.018,.87,.82)
 }
}

// Court-side notice case seen when turning back from the oak newel.
function noticeCase(){
 const x=37.42
 box(field,x,2.84,-9.894,1.06,1.11,.106)
 box(umber,x,2.84,-9.833,.958,1.024,.018)
 box(0xe9e5d7,x,2.84,-9.818,.923,.99,.018)
 box(glow,x,3.319,-9.802,.922,.026,.016)
 box(0x454239,x,2.264,-9.77,1.146,.044,.29)
 for(const s of [-1,1]){
  box(0xfaf5e9,x+.22*s,2.63,-9.804,.35,.422,.014)
  for(let i=0;i<5;i++)box(0x948978,x+.22*s,2.76-i*.041,-9.795,.256,.008,.004)
  box(brass,x+.22*s,2.827,-9.79,.019,.018,.012)
 }
}

// Both stair panoramas show red borders across the flat at the oak flight.
function stairMosaic(a,b,c,d,dir){
 const map=paint(512,256,ctx=>{
  ctx.fillStyle='#cbb388';ctx.fillRect(0,0,512,256)
  let seed=1042
  for(let i=0;i<28000;i++){
   seed=seed*16807%2147483647
   ctx.fillStyle=i%2?'#ffebc154':'#48342547'
   ctx.fillRect(seed%512,(seed>>10)%256,1,1)
  }
 })
 map.wrapS=T.RepeatWrapping
 map.repeat.x=(b-a)/4
 const mosaic=new T.MeshStandardMaterial({map,roughness:.36})
 box(mosaic,(a+b)/2,1.17,(c+d)/2,b-a,.12,d-c)
 const z=(c+d)/2
 for(const s of [-1,1]){
  const edge=z+dir*s*.868
  box(0x76382a,41,1.232,edge,4,.004,.132)
  for(const k of [-1,1])box(k<0?umber:bevel,41,1.232,edge+k*.074,4,.004,.013)
 }
}

function paving(){
// Fine mosaic in the outer vestibule, up to the sill and the two niche floors.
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
// Carry the lining up to the gate backing above the lower exterior transom.
thresholdLink(geometry,foyerTie,outerE,entryZ,.03,2.79,1.56,stoneFloor,cream,3.49)
face(stoneFloor,49.575,.03,-18.5,9.85,14,0,-P/2)
stone(31,34,-25.5,-21.5)
stone(31,38.72,-31.5,-25.5)
stone(31,34.6,-41,-31.5)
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
 band(32.8+a*1.27,-36.25,.143,9.5)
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
function run(x,z,r,w,sill=0){
 // Retain the fixed ceiling courses above the raised landing.
 const place=put=>(m,u,y,...args)=>put(m,u,y+(y<2?sill:0),...args)
 const panelAt=(u,y,...args)=>raisedOak(u,y+sill,...args)
 const {board:B,panel}=wallCourses(place(box),panelAt,x,z,r)
 B(cream,0,2.92,0,w,5.84,.22)
 // Butt the backing board to the .11 plaster face at exposed ends.
 B(umber,0,.9,.13025,w,1.78,.0405)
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
 // Terminate the timber against the outside of the stone cheek.
 // The former 43 m end put the dado across the third flared tread.
 wall(43.71,48-gateHalf,z);wall(48+gateHalf,54.5,z)
 box(cream,43.355,2.92,z+(z< -18.5?-.055:.055),.71,5.84,.11)
}
south(34,38.29,-11.5)
box(cream,38.645,2.92,-11.445,.71,5.84,.11)
south(31,34,-21.5)
west(31,-31.5,-21.5)
// End the low window walk against plaster, not a connection up to the lobby.
north(31,36.16,-41)
// Return the dado from the apron respond to the first arcade pier.
east(38.26,-27,-25.5)
north(34.6,36.16,-31.5)
box(cream,34.575,2.92,-31.412,.05,5.84,.404)
north(31,36.16,-5.5)
south(31,36.4,4)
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
function gate(x,z,r,w,label,rough=w+.01,back=Infinity){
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
 for(const [y,h,b,m] of [[3.55,.137,.77,field],[3.662,.074,.83,bevel],[3.94,.5,.68,stave],[4.224,.068,.8,umber],[4.294,.076,.93,field]]){
  const front=b*.89/2,rear=Math.min(front,back)
  B(m,0,y,(front-rear)/2,w+b,h,front+rear)
 }
 tablet(label,x+.35*Math.sin(r),3.939,z+.35*Math.cos(r),w-.09,r)
}

function gates(){
gate(54.5,-18.5,-P/2,3.2,'RIGSDAGSGÅRDEN',2*eastHalf)
// Keep the crown inside the stair plaster 400 mm behind the gate.
gate(48,-25.5,0,2.8,'TILHØRERLOGEN',2*gateHalf,.395)
gate(48,-11.5,P,2.8,'SIDEGANG',2*gateHalf)
}
// A four-metre clear arch under each cross-guard. The stepped stone
// courses turn through the reveal and read from both flights and foyer.
function stairArches(){
// Both split approaches reach 1.23. The spring band sits just below
// the opals; the much shallower crown still clears the upper sightline.
const springLine=3.72,rise=.94,head=5.83-springLine
const stairHead=new T.Shape()
stairHead.moveTo(-2.5,head);stairHead.lineTo(-2.5,0)
stairHead.absellipse(0,0,2.23,rise+.23,P,0,true)
stairHead.lineTo(2.5,0);stairHead.lineTo(2.5,head);stairHead.closePath()
function archCourse(inner,outer,lo=0,hi=P){
 const profile=new T.Shape()
 profile.absellipse(0,0,2+inner,rise+inner,lo,hi,false)
 profile.absellipse(0,0,2+outer,rise+outer,hi,lo,true)
 profile.closePath()
 return profile
}
// 5FYJDd6Ow3OdP3Ocij5fGg and the reverse CjVUiJToo_v_N6jWDsQlSg:
// white brick spandrels, rough cross-bands with dressed margins, warm key.
const brick=paint(256,256,c=>{
 c.fillStyle='#d5cec2';c.fillRect(0,0,256,256)
 c.fillStyle='#faf7f0'
 for(let i=0;i<12;i++)for(let j=-1;j<4;j++)
  c.fillRect(64*j+32*(i%2),256*i/12,62,19)
})
brick.wrapS=brick.wrapT=T.RepeatWrapping
const spandrel=new T.MeshStandardMaterial({map:brick,roughness:.94,emissive:0x57534c})
// Use diffuse grain on the short cross-cuts. Tangent-space granite
// normals on the narrow extruded edges turned nearly black on the bend.
const grain=surface('granite_tile',2,2).map
const voussoir=new T.MeshStandardMaterial({map:grain,roughness:.96,emissive:0x867b64})
const keyStone=0xc38d5e,edge=0xdcc9a5
const bands=[[.67,.79],[P-.79,P-.67],[P/2-.186,P/2-.106],[P/2+.106,P/2+.186]]
const margins=bands.flatMap(([l,r])=>[
 archCourse(0,.37,l,l+.009),archCourse(0,.37,r-.009,r),
 archCourse(.061,.083,l+.009,r-.009),archCourse(.26,.281,l+.009,r-.009)
])
// Plate 2: the cut blocks interrupt both concentric mouldings. Keep
// their bed joints on the same radial cuts, visible from both sides.
const joints=bands.flatMap(([l,r])=>[
 archCourse(0,.35,l-.009,l),archCourse(0,.35,r,r+.009)
])
const courses=[
 [stairHead,spandrel,.17],
 [archCourse(0,.35),white,.216],
 [archCourse(.037,.081),cream,.238],
 [archCourse(.259,.316),cream,.232],
 [[archCourse(-.014,.38,.67,.79),archCourse(-.014,.38,P-.79,P-.67),
   archCourse(-.022,.385,P/2-.186,P/2+.186)],voussoir,.256,4],
 [joints,0x927c62,.244,2],
 [margins,edge,.264,3],
 [archCourse(-.063,.44,P/2-.106,P/2+.106),keyStone,.312,4],
 [[archCourse(.051,.064,P/2-.106,P/2+.106),
   archCourse(.264,.277,P/2-.106,P/2+.106)],0xae794f,.322,4]
].map(([shape,m,depth,curveSegments=20])=>[
 new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments}).translate(0,0,-depth/2),m
])
// Set out courses in metres on the long face, matching the spandrel.
const depth=1.54,brickHeight=5.8-springLine
const wall=spandrel.clone()
wall.map=brick.clone()
wall.map.repeat.set(depth,brickHeight)
const shade=0x695a49,soffit=0xcabda6
for(const side of [-1,1])stairOpening(side)
crossingCeiling()
function stairOpening(a){
 const z=-18.5+8.5*a
 // The lamp axis is .39 in front of the threshold. Keep the inner
 // mouldings behind the .26-radius basket, even at its outermost lip.
 finishArch(z+a*.02,a)
 for(const side of [-1,1])cheek(z,a,side)
 cofferedReturn(z,a)
}

// Pano links 1/22: the dado dies into pale stone beside the standards.
// A narrow belt carries the spring around the white brick returns; no
// separate timber posts or projecting capitals in the foreground.
function cheek(z,a,side){
 const x=41+side*2.52,Z=t=>z-a*t
 box(white,x,2.47,Z(.74),.38,2.5,depth)
 box(soffit,x,.625,Z(.74),.38,1.19,depth)
 box(limestone,x,1.22,Z(.74),.41,.066,depth)
 box(wall,x,springLine+brickHeight/2,Z(.74),depth,brickHeight,.38,P/2)
 for(const [y,b,d,m] of [[springLine-.18,.032,.42,limestone],
   [springLine-.09,.15,.4,edge],[springLine,.036,.43,limestone]])
  box(m,x,y,Z(.74),d,b,depth+.025)
}
function finishArch(axis,a){
 for(const [g,m] of courses)obj(g,m,41,springLine,axis,1,1,1)
 for(const side of [-1,1]){
  const x=41+side*2.175
  // Dress both faces of the reveal, including the return to the landing.
  const halfBand=.207/2,belt=2.54
  for(const [lo,hi] of [[.365,belt-halfBand],[belt+halfBand,springLine-.09-halfBand]])
   box(white,x,(lo+hi)/2,axis,.35,hi-lo,.216)
  for(const [u,w,d,m] of [[.059,.044,.238,white],[.2875,.057,.232,cream]])
   box(m,41+side*(2+u),springLine/2,axis,w,springLine,d)
  for(const y of [belt,springLine-.09]){
   box(0x927c62,x+side*.025,y,axis,.39,.229,.244)
   box(voussoir,x+side*.025,y,axis,.40,.207,.256)
   for(const k of [-1,1])box(limestone,x+side*.025,y+k*.09,axis,.40,.022,.264)
  }
  box(voussoir,x+side*.03,.19,axis,.41,.35,.248)
 }
 // Taller key on the stair face.
 box(keyStone,41,5.191,axis+a*.108,.51,.23,.072)
 box(edge,41,5.29,axis+a*.111,.535,.035,.094)
 box(keyStone,41,5.36,axis+a*.099,.423,.116,.06)
 box(white,41,5.632,axis+a*.095,4.57,.196,.108)
}
// 1926, plate 2: five recessed fields across,
// a dark bed moulding and a continuous band just above the key.
function cofferedReturn(z,a){
 const Z=t=>z-a*t
 // Close the ends and the sides all the way up to the backing.
 // The stepped lip sits outside the ten recessed fields, so there
 // is no view into the slab or exposed ends of the coffer rails.
 box(cream,41.685,5.747,Z(1.25),5.93,.18,2.5)
 box(soffit,41,5.407,Z(.165),4.5,.51,.37)
 box(soffit,41,5.407,Z(2.305),4.5,.51,.39)
 box(soffit,38.505,5.407,Z(1.25),.49,.51,2.5)
 box(soffit,43.95,5.407,Z(1.25),1.4,.51,2.5)
 box(cream,44.035,4.981,Z(1.17),1.23,.342,2.34)
 for(const [y,h,w,m] of [[5.125,.066,.235,limestone],[5.065,.058,.17,edge],
   [5.016,.046,.118,soffit],[4.982,.024,.08,limestone]]){
  for(const side of [-1,1]){
   box(m,41+side*(2.25+w/2),y,Z(1.23),w,h,1.76+2*w)
   box(m,41,y,Z(1.23+side*(.88+w/2)),4.5,h,w)
  }
 }
 for(const t of [.79,1.67])cofferRow(Z(t),.88)
}

// The two short returns flank a separate five-by-nine field. Its
// middle recess carries the canopy, centred on the stair axis.
function crossingCeiling(){
 box(cream,41.685,5.747,-18.5,5.93,.18,12)
 for(let row=-4;row<=4;row++)cofferRow(-18.5+row*1.23,1.23)
 const left=38.75,right=43.25
 for(const [a,b] of [[38.72,left],[right,44.65]])
  box(soffit,(a+b)/2,5.426,-18.5,b-a,.476,12)
 for(const k of [-1,1]){
  box(soffit,41,5.426,-18.5+k*5.7675,4.5,.476,.465)
  for(const [u,w,y,m] of [[.024,.048,5.175,limestone],[.086,.076,5.144,cream]]){
   box(m,41+k*(2.25-u),y,-18.5,w,.09,11.07)
   box(m,41,y,-18.5+k*(5.535+u),4.5,.09,w)
  }
 }
}
function cofferRow(z,depth){
 for(let i=-2;i<=2;i++){
  const x=41+i*.9
  box(shade,x,5.525,z,.89,.29,depth-.01)
  box(soffit,x,5.39,z,.497,.073,depth-.383)
  for(const k of [-1,1]){
   box(soffit,x+k*.381,5.296,z,.138,.216,depth)
   box(soffit,x,5.296,z+k*(depth/2-.064),.624,.216,.128)
   box(limestone,x+k*.309,5.263,z,.043,.044,depth-.262)
   box(limestone,x,5.263,z+k*(depth/2-.131),.575,.044,.043)
  }
 }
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
// The inner crossing and vestibule meet at the recessed screen.
for(const [a,b] of [[34,38.72],[44.65,50],[50,54.5]])vault(a,b,-25.5,-11.5)
vestibuleScreen(geometry,timber,field)
function capitals(){
for(const z of [-25.5,-11.5])for(const x of [34,44.65,50,54.5]){
 for(const [y,b,h] of [[4.18,.59,.082],[4.325,.67,.212],[4.466,.83,.089],[4.556,.97,.094]])
  box(limestone,x,y,z+(z<-18?.19:-.19),b,h,b*.55)
}
}
capitals()
vault(31,34,-25.5,-21.5)
// The outer bay continues into the lower window aisle.
vault(31,34.6,-31.5,-25.5)
vault(34.6,36.16,-31.5,-27)
vault(34.6,38.72,-27,-25.5)
for(let j=0;j<2;j++){
 for(const z of [-41+j*4.75,-5.5+j*4.75]){
  vault(31,34.6,z,z+4.75)
 }
}
for(const z of [-36.25,-.75]){
 if(z< -10)box(marble,36.66,.007,z,4.12,.046,9.5)
 else box(marble,35.5,.007,z,1.8,.046,9.5)
 edging(35.39,z,.107,9.47)
}
box(marble,32.8,.007,-.75,3.6,.046,9.5)
edging(31.53,-.75,.107,9.47)
vault(36.16,41,-45,-41)
vault(41,45,-45,-41)
vault(37,41,-52.25,-45)
vault(41,45,-52.25,-45)
assemblyLobby(vault)
}

// The wardrobe, both arches and the painted passage all share the apron datum.
function assemblyLobby(vault){
 const N=(a,b,z)=>run((a+b)/2,z,0,b-a,1.2)
 const S=(a,b,z)=>run((a+b)/2,z,P,b-a,1.2)
 const W=(x,a,b)=>run(x,(a+b)/2,P/2,b-a,1.2)
 const E=(x,a,b)=>run(x,(a+b)/2,-P/2,b-a,1.2)
 S(39,43,-41)
 W(36.16,-45,-41);N(36.16,37,-45)
 // The visitor layer is culled from this end. Line the two visible
 // faces independently and stop at its existing masonry, x=44.05.
 box(cream,44.535,3.52,-40.98,.97,4.58,.04)
 box(cream,44.047,3.52,-42.29,.018,4.58,2.62)
 box(cream,44.53,3.52,-43.606,.96,4.58,.031)
 E(45,-45,-43.59)
 W(37,-61,-57.66);W(37,-55.84,-45)
 E(45,-61,-45)
 N(30,41-gateHalf,-61);N(41+gateHalf,52,-61)
 northLobby(geometry,timber,tablet)
 liftPassage(vault,{N,S,W,E})
}

// 1926 Stue: turn round the stair before reaching the bank. The fitted
// connection ends at x=26.05, on the centreline of the double-sided lining.
function liftPassage(vault,{N,S,W,E}){
 S(26.05,37,-55.35)
 N(29.8,37,-58.15)
 E(29.8,-65.5,-58.15)
 N(26.05,29.8,-65.5)
 W(26.16,-62.19,-55.35);W(26.16,-65.5,-64.01)
 N(26.16,27.59,-61);N(29.41,29.8,-61)
 for(const x of [29.8,33.4]){
  vault(x,x+3.6,-58.15,-55.35)
  landingLamp(x+1.8,-56.75,5.55)
 }
 for(const [a,b] of [[-65.5,-61],[-61,-55.35]]){
  vault(26.05,29.8,a,b)
  landingLamp(27.925,(a+b)/2,5.55)
 }
 passageHead(37,-56.75,P/2,'P A T E R N O S T E R')
 passageHead(28.5,-61,0,'P A T E R N O S T E R')
 passageHead(26.05,-63.1,-P/2,'FÆLLESSALEN')
 liftLanding()

 function passageHead(x,z,yaw,label){
  // The jambs cover the rail ends on both faces, leaving 1.68 m clear.
  const {board:B}=wallCourses(box,raisedOak,x,z,yaw)
  B(cream,0,4.94,0,1.82,1.8,.44)
  for(const a of [-1,1]){
   B(stave,a*.91,2.63,0,.14,2.8,.84)
   B(bevel,a*.92,1.35,0,.16,.24,.88)
  }
  B(field,0,4.09,0,1.96,.18,.84)
  B(bevel,0,4.21,0,2.02,.06,.88)
  tablet(label,x+.28*Math.sin(yaw),4.56,z+.28*Math.cos(yaw),1.86,yaw)
 }

 function liftLanding(){
  // L-shaped parquet: the box projects to z=-61 and the passage
  // beside it stops at the closed stair end, not at another opening.
  face(rooms.parquet,21.85,1.23,-63.25,8.4,4.5,0,-P/2)
  face(rooms.parquet,24.225,1.23,-59.75,3.65,2.5,0,-P/2)
  gateReturn()
  run(22.4,-59.75,P/2,2.5,1.2)
  run(24.995,-58.5,P,1.89,1.2)
  run(25.94,-64.755,-P/2,1.49,1.2);run(25.94,-60.345,-P/2,3.69,1.2)
  run(18.375,-65.5,0,1.45,1.2);run(23.52,-65.5,0,4.84,1.2)
  landingDoors()
  // Stop the ceiling at the front fascia, 48 mm beyond the sill.
  box(white,21.85,4.61,-63.274,8.4,.14,4.452)
  box(white,24.225,4.61,-59.774,3.65,.14,2.548)
  landingLamp(20.1,-63.25,4.54)
  liftEnclosure()
  buildLobbyStair(geometry,timber)
 }

 function liftEnclosure(){
  // Ground-local y=0…6. The bank provides the jambs to 2.92 m and
  // the iron shaft. Return the casing to its back without capping cars.
  for(const a of [-1,1]){
   const x=20.1+a*2.0875
   box(cream,x,3,-59.73,.175,6,1.26)
   box(cream,x,5.06,-60.593,.175,1.88,.466)
   box(cream,20.1+a*2.1675,5.06,-60.937,.015,1.88,.222)
   box(cream,20.1+a*2.08,5.94,-60.913,.16,.12,.174)
  }
  box(cream,20.1,3,-59.02,4.35,6,.16)
  // The left and right reveals meet the two side walls. Run the oak
  // stiles to the sill but keep the opening and metal kick plates clear.
  box(cream,17.7875,3,-60.914,.275,6,.268)
  box(cream,22.3375,3,-60.89,.125,6,.22)
  box(walnut,22.47,2.27,-61.085,.39,4.54,.17)
 }

 // Three fitted rises bridge the gate landing and the higher lobby.
 function gateReturn(){
  run(17.65,-64.755,P/2,1.49,1.2);run(17.65,-61.595,P/2,1.19,1.2)
  // End the lining flush with the shaft-side face of the partition.
  box(cream,17.65,5.09,-63.1,.22,1.5,1.82)
  for(const a of [-1,1]){
   box(stave,17.75,2.765,-63.1+a*.91,.42,3.07,.14)
   box(bevel,17.76,1.35,-63.1+a*.92,.44,.24,.16)
  }
  box(field,17.75,4.39,-63.1,.42,.18,1.96)
  box(bevel,17.76,4.51,-63.1,.44,.06,2.02)

  // Ground-local y=.83 at the stone portal. Widen westwards once
  // past the outer cheek (z=-60.84), clear of the lift front.
  const ash=surface('marble_01',.8,.4,0xb6a792)
  function block(m,x0,x1,z0,z1,b,t){
   box(m,(x0+x1)/2,(b+t)/2,(z0+z1)/2,x1-x0,t-b,z1-z0)
  }
  block(cream,16.48,17.8,-58.1,-57.91,0,3.38)
  block(cream,17.8,17.94,-60.76,-57.91,0,3.38)
  block(cream,17.54,17.92,-61,-60.76,0,3.38)
  block(cream,16.06,16.24,-64.12,-60.84,0,3.38)
  block(cream,16.24,17.54,-64.12,-63.98,0,3.38)
  block(white,16.48,17.8,-60.76,-58.1,3.38,3.52)
  block(white,16.24,17.54,-63.98,-60.76,3.38,3.52)
  // Close the ceiling edge between the oak jambs up to the lintel.
  block(cream,17.54,17.76,-63.94,-62.26,3.38,4.3)
  block(ash,16.48,17.8,-60.76,-58.1,.63,.83)
  for(let i=0;i<2;i++){
   const z=-60.76-i*.32,h=.83+(i+1)*.4/3
   block(ash,16.24,17.54,z-.32,z+.001,h-.2,h)
   block(limestone,16.24,17.54,z-.03,z+.002,h-.04,h+.002)
  }
  block(ash,16.24,17.65,-63.98,-61.399,1.03,1.23)
  block(limestone,16.24,17.54,-61.43,-61.398,1.19,1.232)
  box(walnut,16.34,1.93,-61.08,.064,.067,1.3,0,Math.atan(.4/.96))
  for(const a of [-1,1])box(brass,16.29,1.91+a*.18,-61.08-a*.432,.1,.026,.042)
 }

 // The low wood panelling, closed doors opposite the cars and round
 // opal light follow the wood landing in gyLeUVsVsk4 (3:44–3:48).
 function landingDoors(){
  const door=(m,x,y,...args)=>box(m,x,y+1.2,...args)
  box(cream,20.1,5.02,-65.5,2,1.64,.22)
  door(umber,20.1,1.515,-65.45,2,2.97,.17)
  for(const a of [-1,1]){
   const x=20.1+a*.455
   door(field,20.1+a*.96,1.515,-65.32,.14,2.97,.25)
   door(stave,x,1.49,-65.34,.88,2.92,.08)
   for(const [y,h] of [[.59,.78],[1.99,1.72]]){
    door(umber,x,y,-65.29,.72,h,.04)
    door(bevel,x,y,-65.26,.68,h-.04,.035)
    door(field,x,y,-65.24,.59,h-.13,.031)
   }
   door(brass,20.1+a*.074,1.13,-65.25,.056,.29,.12)
  }
  door(field,20.1,3.065,-65.32,2.06,.13,.25)
  door(walnut,20.1,3.156,-65.31,2.16,.052,.31)
 }

 function landingLamp(x,z,top){
  cyl(white,x,top-.037,z,.27,.12,.34,32)
  cyl(brass,x,top-.32,z,.018,.48)
  cyl(walnut,x,top-.58,z,.39,.069,.33,32)
  cyl(glow,x,top-.647,z,.36,.076,.36,32)
 }
}

// R-landing2: suspended metal basket, open ribs and downturned opal shades.
function pendants(){
 const bronze=new T.MeshStandardMaterial({color:0x493122,metalness:.55,roughness:.36})
 const hoop=new T.TorusGeometry(1,.026,7,48)
 // Reverse view from the arch: single open hoop with scrolled stays.
 const scroll=new T.TubeGeometry(new T.CatmullRomCurve3([
  [.09,4.99],[.23,4.65],[.63,4.42],[.79,4.26],[.74,4.035],
  [.57,4.15],[.59,4.27],[.69,4.25],[.665,4.17],[.63,4.19]
 ].map(([r,y])=>new T.Vector3(0,y,r))),24,.013,5)
 for(const [x,arms,top,rim] of [[41,10,5.36,.222],[47.55,12,5.5535,.276]]){
  const z=-18.5,axial=x===41
  cyl(bronze,x,top-.0335,z,.127,.067,rim,32)
  cyl(bronze,x,(top+4.996)/2,z,.019,top-4.996)
  for(const [h,r] of [[5.043,.099],[4.961,.133],[4.037,.753],[3.923,.704],[3.798,.446],[3.616,.159]])
   obj(hoop,bronze,x,h,z,r,r,.79,0,P/2)
  if(axial)cyl(bronze,x,4.3,z,.018,1.37)
  else{
   cyl(bronze,x,3.98,z,.705,.102,.755,48)
   cyl(bronze,x,3.719,z,.159,.171,.46,32)
  }
  orb(brass,x,3.545,z,.131,.17,.131)
  orb(bronze,x,3.365,z,.055,.091,.055)
  for(let i=0;i<arms;i++){
   const a=i*2*P/arms,dx=Math.sin(a),dz=Math.cos(a)
   const strut=(y,r,h,s,t)=>{
    const k=(r+s)/2
    box(bronze,x+dx*k,(y+h)/2,z+dz*k,t,Math.hypot(y-h,r-s),t,a,Math.atan2(r-s,y-h))
   }
   if(axial){
    obj(scroll,bronze,x,0,z,1,1,1,a)
    strut(4.035,.74,3.932,.703,.023)
    strut(3.798,.436,3.616,.159,.024)
   }else strut(4.99,.093,4.035,.74,.018)
   strut(3.932,.703,3.798,.436,.034)
   strut(3.997,.726,3.898,.887,.031)
   const u=x+dx*.887,v=z+dz*.887
   cyl(bronze,u,3.824,v,.104,.159,.032)
   cyl(brass,u,3.747,v,.106,.017)
   cyl(glow,u,3.659,v,.084,.162,.102)
   orb(glow,u,3.587,v,.084,.049,.084)
   orb(brass,x+dx*.732,3.985,z+dz*.732,.034,.034,.034)
  }
  const bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,4.08-.8,z);batch.scene.add(bulb)
 }
for(const [x,z] of [[36.36,-18.5],[52.25,-18.5],[32.5,-23.5],[32.8,-28.5],[32.8,-33.875],[32.8,-38.625],[38.6,-43],[43,-43],[39,-48.625],[43,-48.625]]){
 cyl(white,x,5.48,z,.39,.135,.51,32)
 cyl(brass,x,4.88,z,.025,1.17)
 cyl(brass,x,4.31,z,.287,.123,.089,28)
 orb(glow,x,4.067,z,.345,.318,.345)
 cyl(brass,x,4.032,z,.354,.041,.354,28)
 orb(brass,x,3.747,z,.077,.081,.077)
}
}
}
