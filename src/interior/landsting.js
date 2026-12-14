import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

const chalk=0xfaf9f4, pearl=0xe6e5df, recess=0xc6c5bd
const relief=0xddd8ce, undercut=0xbcb6ac, clothPanel=0x3c393b
const archTrim=0x95928a,archField=0x817e77

function paintPolygon(c){
 return (tone,...points)=>{
  c.fillStyle=tone;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
 }
}

// Static daylight in the two end rooms. Use the floor plane's frame
// after rotation about X. Broaden the pool with distance from the glass,
// retaining a soft valley in the shadow of each pier.
function windowFloor(g,centres,glassZ,halfWidth,reach,shade){
 const p=g.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=-p.getY(i),d=Math.abs(z-glassZ)
  let pool=0
  for(const u of centres){
   const t=(x-u)/(halfWidth+.05*d)
   pool+=Math.exp(-t*t*(.55+.45*t*t))
  }
  rgb.push(...shade(x,z,d,pool*Math.exp(-d/reach)))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
// Keep the wall face shaded. Only the return turns towards the sky;
// the two rooms have opposite depth axes, and the barrel is rotated.
function windowReturn(g,front,back,lip,sky,flatUnderside=false){
 const {position:p,normal:n}=g.attributes,rgb=[]
 for(let i=0;i<p.count;i++){
  // At eye level the sill can be subpixel thin. Match the lip across
  // its underside so MSAA cannot extrapolate the gradient past black.
  const flat=flatUnderside&&n.getY(i)<-.99
  const t=flat?0:(p.getZ(i)-front)/(back-front)
  const k=flat||Math.abs(n.getZ(i))>.99?lip:lip+.44+(sky-lip-.44)*t
  rgb.push(k,k*(1.04+.08*t),k*(1.09+.21*t))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}

function banquetCarpet({face,paint,obj},parquet,arches,noise){
 face(parquet,0,.03,-3,15,16,0,-P/2)
 const weave=paint(256,256,c=>{
  c.fillStyle='#876954';c.fillRect(0,0,256,256)
  for(let i=0;i<27000;i++){
   c.fillStyle=noise()<.5?'#402e232d':'#ebc49830'
   c.fillRect(noise()*256,noise()*256,1,2)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   let x=16+i*64+(j%2)*32,y=32+j*64
   c.fillStyle='#624534';c.fillRect(x-4,y-2,8,5)
   c.fillStyle='#dfb985';c.fillRect(x-2,y-3,4,6);c.fillRect(x-3,y-1,6,2)
  }
 })
 weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(14,15);weave.anisotropy=8
 // R-landsting1: the carpet is centred at z=-3; glass at z=5.8.
 // Feather the whole banquet group into the existing leg shadows.
 const carpet=windowFloor(new T.PlaneGeometry(13.44,14.4,48,52),arches,8.8,1.43,5.6,(x,z,d,pool)=>{
  const row=T.MathUtils.clamp(Math.round((z+4.2)/2.78),0,3)
  const dx=(Math.abs(x)-3.96)/1.8,dz=(z+4.2-row*2.78)/1.32
  const open=1-.61*Math.exp(-(dx**4+dz**4))
  const fill=.17+.56*Math.exp(-d/6)
  return [open*(fill+.66*pool),open*(fill*1.1+1.05*pool),open*(fill*1.28+1.74*pool)]
 })
 obj(carpet,new T.MeshStandardMaterial({map:weave,roughness:1,vertexColors:true}),0,.038,-3,1,1,1,0,-P/2)
}

function paintBouquet(shape,oval,ivory,ink,leaf,rose){
 for(let [x,y,a] of [[253,289,-.9],[531,233,.54],[493,313,.9],[313,393,-.65],[456,124,.2]]){
  oval(leaf,x,y,36,101,a);oval('#97a272',x+13,y,12,88,a)
 }
 // Separate flower heads across the upper field, with stems visible
 // through the glass. The lower still life is an interpretation.
 shape('#b0bfc377',245,343,507,310,466,774,279,788)
 for(const [x,y,r] of [[192,221,59],[267,172,78],[372,164,72],[444,218,58],[315,247,62]]){
  const foot=368+(x-320)*.38
  shape(leaf,x-8,y,x+8,y,foot+7,773,foot-7,773)
  shape('#a6ba80',x,y,x+6,y,foot+5,773)
  oval('#7c363a',x,y,r,r*.79)
  for(let i=0;i<11;i++){
   const a=i*2.4,d=r*(.73-.056*i)
   const u=x+d*Math.cos(a),v=y+.83*d*Math.sin(a)
   oval([rose,'#ee8661','#cd594b','#f4ac69','#a73f38'][i%5],u,v,r*.29,r*.46,a)
   oval('#ffd18c88',u-4,v-5,r*.07,r*.34,a)
  }
 }
 oval(ink,371,341,130,13,-.11)
 oval(ivory,371,335,126,5,-.11)
 shape('#cfdeeb40',248,344,497,322,462,759,285,774)
 shape(ivory,247,340,265,366,284,737)
 shape(ivory,480,338,497,325,459,755)
 oval('#ae987e',373,766,94,15,-.06)
 oval(ivory,371,761,82,6,-.06)
}

// Faceted still life after the wall hanging in the window-end photograph.
function floralHanging(paint,noise){
 return new T.MeshStandardMaterial({map:paint(864,1024,c=>{
  const shape=paintPolygon(c)
  function oval(color,x,y,w,h,a=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*P);c.fill()
  }
  const ivory='#f3dfb2',ink='#30334a',leaf='#336452',rose='#cb5045'
  for(let [i,color] of ['#dc9860','#ceb3aa','#857989','#a4522b','#dd8933','#c38171','#996c7d','#896581'].entries()){
   c.fillStyle=color;c.fillRect(i*108,0,108,1024)
  }
  shape('#516f8d',0,320,350,97,320,372,0,607)
  shape('#e8b99a',0,279,351,62,351,105,0,353)
  shape('#ae7463',0,638,864,592,864,1024,0,1024)
  shape('#353d67',0,638,864,571,864,612,0,653)
  shape('#e9b46b',632,642,864,614,864,689,632,682)
  oval('#704755',460,840,352,56,.14)
  oval('#c6bac3',383,787,298,54)
  oval(ink,383,784,263,38)
  for(let i=0;i<22;i++){
   let x=715+noise()*142,y=555-noise()*110
   oval([ink,'#eead34','#642e45','#ab4940'][i%4],x,y,25,23)
   oval(ivory,x-6,y-9,6,3,-.6)
  }
  paintBouquet(shape,oval,ivory,ink,leaf,rose)
  oval('#dbbf98',625,790,84,12)
  shape(ivory,616,789,625,535,634,789)
  shape('#dfc7a380',562,236,686,218,663,512,624,562,583,503)
  shape(ivory,562,236,579,252,595,492)
  shape(ivory,663,227,685,218,651,450)
  oval('#945b36',624,495,39,14);oval(ivory,612,488,20,6)
  for(const [x,y,r] of [[178,875,46],[263,894,39],[717,844,32],[770,871,24]]){
   oval('#58384a',x+23,y+17,r*1.52,r*.34,.13)
   oval(rose,x,y,r,r*.78)
   oval('#ed9c51',x-8,y-7,r*.73,r*.56,-.44)
   oval(ivory,x-14,y-14,r*.19,r*.08,-.44)
   oval(leaf,x+12,y-r*.87,r*.49,r*.13,-.53)
  }
  for(let i=0;i<46000;i++){
   c.fillStyle=noise()<.5?'#fff5d71a':'#36243719'
   c.fillRect(noise()*864,noise()*1024,2,4)
  }
 }),roughness:1})
}

// The gallery photograph shows another hanging in the adjoining bay.
// A garden table against a window, composed in strips of flat colour.
function galleryHanging(paint){
 return new T.MeshStandardMaterial({roughness:1,map:paint(768,768,c=>{
  const ink='#332c44',paper='#f2eada'
  for(const [i,tone] of ['#bf8156','#d7a35f','#7d7190','#553f62','#d0b38b','#e2c888'].entries()){
   c.fillStyle=tone;c.fillRect(i*128,0,128,768)
  }
  const polygon=paintPolygon(c)
  c.fillStyle=paper;c.fillRect(0,0,340,520)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=i*84,y=[0,68,337][j],h=[58,257,172][j]
   c.fillStyle=[ink,'#efca78','#806769','#60858a','#415054'][(i+2*j)%5]
   c.fillRect(x,y,74,h)
   if(j===1)polygon('#f0d7b4',x,y,x+74,y,x+74,y+78+i*25,x,y+34+i*25)
  }
  polygon(ink,0,561,619,393,768,506,768,768,0,768)
  polygon('#a05343',0,609,672,431,768,501,768,705,550,768,0,703)
  polygon('#cb8862',0,639,416,502,567,768,0,768)
  polygon('#e6ad82',617,60,768,35,768,477,657,411)
  polygon(ink,283,343,514,319,489,620,322,647)
  polygon('#719da2',301,355,490,332,464,597,344,624)
  polygon(paper,312,359,341,384,346,580)
  for(let i=0;i<5;i++){
   const x=185+i*102,y=[199,250,101,215,156][i]
   polygon('#334b37',x,y,x+9,y,444-i*19,598,430-i*19,575)
   polygon('#657142',x,y+41,x-43,y+8,x-65,y+21,x-11,y+68)
   polygon(i%2?'#b95948':paper,x-50,y-63,x-6,y-38,x+28,y-69,x+44,y-26,x+8,y+18,x-34,y+8)
  }
  polygon('#d3b6ad40',128,0,256,0,256,768,128,768)
 })})
}

// Long ink studies hang between the fluted capitals over the end bays.
function wallStudy(paint,glass){
 return new T.MeshStandardMaterial({roughness:1,map:paint(768,320,c=>{
  c.fillStyle='#f6f1e7';c.fillRect(0,0,768,320)
  c.strokeStyle='#393336'
  for(let i=0;i<3;i++){
   c.lineWidth=i?1.6:3;c.beginPath()
   c.moveTo(20,183+i*6);c.lineTo(360,169+i*9);c.lineTo(373+i*10,320)
   c.moveTo(456+i*15,320);c.bezierCurveTo(487,64+i*17,467,29+i*24,746,37+i*30)
   c.stroke()
  }
  c.translate(185,0)
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.beginPath()
   c.moveTo(0,277);c.lineTo(56,290);c.lineTo(0,290)
   c.moveTo(0,277);c.bezierCurveTo(4,187,-4,182,21,151)
   c.bezierCurveTo(glass?50:121,119,glass?42:81,73,glass?41:128,12)
   c.moveTo(0,181);c.quadraticCurveTo(56,138,glass?33:101,63)
   c.stroke();c.restore()
  }
 })})
}

// A raised scroll and its undercut in a single painted pass per moulding.
function scrollwork(c){
 for(const side of [-1,1])for(const [dy,color,width] of [[6,'#998e80',10],[0,'#fffdf7',7],[-4,'#d4cfc2',2]]){
  c.save();c.translate(80,48+dy);c.scale(side,1)
  c.lineWidth=width;c.strokeStyle=color;c.lineCap='round';c.beginPath()
  c.moveTo(0,27);c.bezierCurveTo(21,22,32,-40,63,-22)
  c.bezierCurveTo(87,-9,59,25,48,3);c.quadraticCurveTo(47,-10,59,-6)
  c.moveTo(0,18);c.bezierCurveTo(24,-7,7,-24,0,-31)
  c.moveTo(28,4);c.quadraticCurveTo(37,34,73,23)
  c.stroke();c.restore()
 }
}

function galleryMouldings(paint){
 const plasterScroll=new T.MeshStandardMaterial({map:paint(640,96,c=>{
  c.fillStyle='#ddd8ce';c.fillRect(0,0,640,96)
  for(let i=0;i<4;i++){scrollwork(c);c.translate(160,0)}
 })})
 plasterScroll.map.anisotropy=4
 const galleryDoor=new T.MeshStandardMaterial({map:paint(256,640,c=>{
  c.fillStyle='#ebe8e0';c.fillRect(0,0,256,640)
  for(let i=0;i<4;i++){
   c.save();c.translate(128,320);c.rotate(i*P/2)
   c.translate(-80,i%2?-125:-307);scrollwork(c);c.restore()
  }
  for(const sx of [-1,1])for(const sy of [-1,1]){
   c.save();c.translate(128,320);c.scale(sx,sy)
   for(const tone of ['#a49b8f','#fffdf7']){
    c.lineWidth=5;c.strokeStyle=tone;c.beginPath()
    c.moveTo(0,303);c.bezierCurveTo(208,308,22,141,108,58)
    c.quadraticCurveTo(120,50,123,0)
    // Q-land-sakena: the raised stems curl back into the corner fields.
    c.moveTo(98,72);c.bezierCurveTo(40,108,32,31,76,45)
    c.bezierCurveTo(94,52,68,76,65,57)
    c.moveTo(83,211);c.bezierCurveTo(80,242,22,247,36,207)
    c.bezierCurveTo(43,190,68,212,51,217)
    c.moveTo(16,288);c.bezierCurveTo(57,278,81,238,93,207)
    c.moveTo(14,79);c.quadraticCurveTo(45,99,51,135)
    c.stroke();c.translate(-3,-3)
   }
   c.restore()
  }
 })})
 galleryDoor.map.anisotropy=4
 return {plasterScroll,galleryDoor}
}

function wallClock(paint){
 return new T.MeshBasicMaterial({map:paint(256,256,c=>{
  c.fillStyle='#48433e';c.fillRect(0,0,256,256)
  c.translate(128,128)
  c.fillStyle='#e2dbce';c.beginPath();c.arc(0,0,116,0,2*P);c.fill()
  c.fillStyle='#342e2b'
  for(let i=0;i<60;i++){
   c.rotate(P/30);c.fillRect(-1.5,-110,3,i%5?7:15)
  }
  c.rotate(.28);c.fillRect(-3,-93,6,103)
  c.rotate(2.16);c.fillRect(-4,-69,8,79)
 })})
}

// Deep plaster barrels terminate at a second, smaller arch round the sash.
function head(width,rise,top,depth){
 const s=new T.Shape()
 s.moveTo(-2.5,0);s.lineTo(-width,0)
 s.absellipse(0,0,width,rise,P,0,true,0)
 s.lineTo(2.5,0);s.lineTo(2.5,top);s.lineTo(-2.5,top);s.closePath()
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:18})
}

function windowWall({box,obj,face,orb,paint,sphere},arches,wellPlaster,arc,hub){
 const barrel=windowReturn(head(1.49/.94,2.1,4.59,.78),.78,0,.24,2.23)
 const jamb=windowReturn(new T.BoxGeometry(),-.5,.5,.24,2.23)
 const reveal=head(1.05/.94,1.05,4.59,.11),sash=0xa7a6a1
 const daylight=new T.MeshBasicMaterial({color:new T.Color().setScalar(1.26),map:paint(1536,768,c=>{
  const sky=c.createLinearGradient(0,0,0,768)
  sky.addColorStop(0,'#e1efff');sky.addColorStop(.71,'#fffefa');sky.addColorStop(1,'#e4f0ff')
  c.fillStyle=sky;c.fillRect(0,0,1536,768)
  // Suggest the distant blue roof and masonry visible below the transom in R1.
  for(let i=0;i<9;i++){
   const y=[544,507,494,561,607,601,609,583,552][i],x=i*172
   c.fillStyle='#98afc4';c.fillRect(x,y,172,80)
   c.fillStyle='#e2e8eb';c.fillRect(x,y+47,172,230)
   for(let k=0;k<6;k++){
    c.fillStyle='#d3e2ec';c.fillRect(x+5+k*28,y+23,15,20)
    c.fillStyle='#879eb2';c.fillRect(x+7+k*28,y+25,11,16)
    for(let j=0;j<4;j++)c.fillRect(x+6+k*28,y+56+39*j,13,28)
   }
  }
 })})
 // Box the lightwell on all sides for oblique views from the perimeter aisle.
 box(0xe2ecf4,0,4.75,7.36,20,9.7,.1)
 face(daylight,0,4.75,7.29,20,9.7,P)
 for(const s of [-1,1])box(0xe2ecf4,s*9.95,4.75,6.1,.12,9.7,2.55)
 for(const y of [-.04,9.65])box(pearl,0,y,6.15,20,.1,2.55)

 function windowRecess(x){
  for(const [geo,z,m] of [[barrel,5.78,wellPlaster],[reveal,5.89,pearl]])
   obj(geo,m,x,5.01,z,.94,1,1,P)
  box(pearl,x,.53,5.445,4.7,1.06,.89)
  box(chalk,x,1.075,5.29,3.21,.084,1.16)
  for(const s of [-1,1]){
   obj(jamb,wellPlaster,x+s*1.92,3.035,5.39,.86,3.95,.78)
   box(pearl,x+s*1.7,3.035,5.835,1.3,3.95,.11)
   for(const [offset,w,d] of [[1.14,.11,.11],[1.24,.047,.18],[1.31,.06,.12]])
    box(relief,x+s*offset,3.04,5.755,w,3.96,d)
   box(chalk,x+s*1.52,3.02,5.35,.067,3.82,.8)
   for(const y of [1.32,4.86,5.01])
    box(chalk,x+s*1.53,y,5.33,.16,.09,.91)
   // Low shutter panels across the window apron.
   box(archTrim,x+s*.691,.568,4.969,1.32,.81,.079)
   box(archField,x+s*.691,.568,4.919,1.204,.693,.036)
  }
 }

 function fanlightAndSash(x){
  for(const r of [1.14,1.24,1.31])obj(arc,relief,x,5.01,5.722,r,r,1)
  for(const r of [.38,.74])obj(arc,sash,x,5.01,5.82,r,r,.7)
  for(let j=1;j<8;j++){
   const a=j*P/8
   box(sash,x+.56*Math.cos(a),5.01+.56*Math.sin(a),5.829,1.12,.023,.04,0,0,a)
  }
  obj(hub,sash,x,5.01,5.8,1,1,1,P)
  for(let j=-1;j<=1;j++)box(sash,x+j*.56,3.055,5.801,j?.034:.114,3.91,.094)
  for(let j=0;j<=10;j++)
   box(sash,x,1.1+.391*j,5.782,2.265,j%5?.033:.107,.084)
 }

 function floralBosses(x){
  // Floral bosses fill the shoulders between the arch and entablature.
  for(const s of [-1,1])for(const [dx,y,r] of [[1.47,6.89,.144],[1.18,7.16,.12],[.82,7.32,.095],[1.58,6.43,.094]]){
   for(let j=0;j<6;j++){
    let a=j*P/3
    obj(sphere,archTrim,x+s*dx+r*Math.cos(a),y+r*Math.sin(a),4.97,r*.78,r*.33,.052,0,0,a)
   }
   orb(archTrim,x+s*dx,y,4.941,r*.47,r*.47,.055)
  }
 }

 for(const x of arches){
  windowRecess(x)
  fanlightAndSash(x)
  floralBosses(x)
 }
 for(const s of [-1,1])box(pearl,s*7.275,4.8,5.45,.45,9.6,.9)
}

function wallElevations({box,obj,face,orb,paint,sphere,plane},{brass},{roughHalf,roughHead},
 {floral,galleryArt,plasterScroll,galleryDoor,clock}){
 // The axial piers face away from the sky, including their relief.
 const pierTones=[relief,chalk,pearl],pierScroll=plasterScroll.clone()
 pierScroll.color.setScalar(.29)
 // Elevation frames: u is horizontal, v projects into the room.
 function elevation(x,z,r,L){
  const door=r===0,windows=r===P,side=!windows&&!door
  const [relief,chalk,pearl]=windows?[archField,archTrim,archField]:pierTones
  const co=Math.cos(r),si=Math.sin(r)
  function b(m,u,y,v,w,h,d,a=0){
   box(m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,r,0,a)
  }
  function panel(u,y,w,h,m=pearl,v=.035){
   b(undercut,u,y,v,w,h,.043)
   b(chalk,u,y,v+.021,w-.05,h-.05,.05)
   b(m,u,y,v+.051,w-.15,h-.15,.019)
  }
  function pierScrolls(u,w){
   // Narrow vertical returns of the same scroll moulding around each shaft.
   if(!door)for(const edge of [u-w/2+.094,u+w/2-.094])
    for(let j=-2;j<=2;j++)
     obj(plane,windows?pierScroll:plasterScroll,x+edge*co+.19*si,2.56+j*.826,z-edge*si+.19*co,.826,.076,1,r,0,P/2)
  }
  function pier(u,w){
   b(relief,u,2.58,.077,w,5.16,.143)
   b(chalk,u,2.56,.151,w-.104,4.28,.071)
   b(pearl,u,2.56,.191,w-.28,4.04,.028)
   pierScrolls(u,w)
   for(const s of [-1,1])b(chalk,u+s*(w/2-.157),2.56,.213,.036,4,.034)
   for(const [y,h,d] of [[.165,.33,.278],[.37,.085,.228],[4.735,.118,.24],[4.87,.128,.296],[5.01,.082,.318],[5.64,.129,.312],[5.78,.094,.28],[8.045,.159,.3],[8.18,.128,.314]]){
    // End the outer window mouldings at the side pier's return.
    const width=w+.096
    const cut=windows?Math.max(0,Math.abs(u)+width/2+d-7.5):0
    b(chalk,u-Math.sign(u)*cut/2,y,d/2,width-cut,h,d)
   }
   b(relief,u,5.316,.108,w,.59,.22)
   b(chalk,u,5.333,.222,w-.136,.391,.046)
   b(pearl,u,6.89,.084,w-.065,2.14,.19)
   for(let i=-3;i<=3;i++)b(chalk,u+i*(w-.24)/6,6.86,.188,.052,1.94,.075)
   garland(u,w)
  }

  function garland(u,w){
   // The window piers carry a wider, drooping garland below the cap.
   const count=windows?5:2
   for(let i=-count;i<=count;i++){
    const t=i/count,a=u+t*(windows?w*.39:.25)
    const y=7.928-(windows?.27:.107)*Math.cos(t*1.54)
    if(windows)obj(sphere,0x645f56,x+a*co+.23*si,y-.079,z-a*si+.23*co,.077,.156,.064,r,0,t*.64)
    const d=windows?.26:.222
    obj(sphere,chalk,x+a*co+d*si,y,z-a*si+d*co,.073,.193,.085,r,0,t*.64)
   }
  }

  function lobbyEntrance(){
   for(const s of [-1,1]){
    // The lobby walnut ends at hall x=42.76 (jamb) and 42.72 (head).
    // Butt the pale returns to it, measured from this wall at x=42.77.
    b(pearl,s*(7.5+roughHalf)/2,4.8,-.091,7.5-roughHalf,9.6,.2)
    b(chalk,s*1.87,2,.145,.34,4,.31)
    b(recess,s*1.9,2,.305,.145,3.92,.025)
    b(chalk,s*1.9,2,.32,.115,3.88,.025)
    for(const u of [3.15,5.93]){
     panel(s*u,2.59,2.11,4.23)
     panel(s*u,6.95,2.11,1.91)
    }
   }
   b(pearl,0,(9.6+roughHead)/2,-.093,2*roughHalf,9.6-roughHead,.205)
   b(chalk,0,4.18,.135,3.8,.36,.37)
   b(chalk,0,4.4,.15,4.1,.12,.57)
   b(chalk,0,4.924,.106,4.65,.564,.265)
   b(relief,0,5.206,.135,4.8,.109,.325)
   panel(0,6.621,3.92,2.59)
   for(const u of [-4.55,4.55])pier(u,.738)
  }

  function galleryRecess(end){
   // Leave the entire reveal to the lining: 100 mm jambs and
   // 80 mm beds around the clear 4.20 × 2.20 m opening.
   b(pearl,-2.475,4.8,-.112,11.05,9.6,.224)
   b(pearl,7.725,4.8,-.112,.55,9.6,.224)
   b(pearl,end,1.18,-.112,4.4,2.36,.224)
   b(pearl,end,7.16,-.112,4.4,4.88,.224)
   b(0x302e2c,end,3.54,-1.69,4.34,2.3,.13)
   for(const s of [-1,1]){
    b(relief,end+s*2.15,3.54,-.84,.1,2.36,1.68)
    b(recess,end,3.54+s*1.14,-.84,4.2,.08,1.68)
   }
  }

  function galleryLeaves(end){
   for(let i=0;i<4;i++){
    const u=end+(i-1.5)*.995
    panel(u,1.24,.974,2.27)
    panel(u,1.27,.803,1.71,chalk,.102)
    face(galleryDoor,x-.167,1.27,z+u,.651,1.558,r)
    b(pearl,u,2.411,.145,.975,.19,.114)
    face(plasterScroll,x-.206,2.411,z+u,.947,.178,r)
    // Only the two outer leaves have handles; the middle two are blind.
    if(i===0||i===3){
     const hand=i===0?1:-1
     b(0x574735,u+hand*.379,1.154,.166,.037,.111,.046)
     b(0x574735,u+hand*.344,1.185,.197,.107,.021,.027)
    }
   }
  }

  function galleryRailing(end){
   for(const h of [2.28,2.42,3.24,3.35])b(chalk,end,h,.076,4.23,.092,.244)
   for(let j=-16;j<=16;j++){
    const u=end+j*.127
    b(pearl,u,2.83,.078,j%8?.045:.123,.8,.101)
    if(j%8)for(const h of [2.61,2.91,3.08])
     orb(chalk,x-.078,h,z+u,.063,.078,.051)
   }
   // Stepped gallery front behind the turned railing, with six reading shades.
   b(0x736e67,end,3.112,-.73,4.14,1.336,.168)
   b(pearl,end,3.342,-.34,4.14,.051,.66)
   b(pearl,end,3.78,-.684,4.14,.074,.306)
   b(recess,end,3.724,-.559,4.14,.038,.058)
   for(let j=0;j<6;j++){
    const u=end+(j-2.5)*.623
    b(relief,u,3.577,-.619,.548,.304,.062)
    b(brass,u,3.498,-.297,.021,.274,.021)
    orb(brass,x+.297,3.634,z+u,.083,.073,.092)
    b(0x484441,u,3.613,-.297,.201,.027,.153)
   }
  }

  function pairedDoors(end){
   b(pearl,0,4.8,-.112,16,9.6,.224)
   for(const s of [-1,1]){
    b(relief,end+s*1.102,2.48,.027,2.19,4.48,.05)
    panel(end+s*.409,1.214,.812,2.418)
    panel(end+s*.409,1.298,.593,1.888,chalk,.106)
    b(brass,end+s*.091,1.11,.187,.055,.134,.072)
   }
   b(chalk,end,2.434,.085,1.83,.094,.163)
  }

  function wallHangings(sign){
   for(const u of [0,-5.15*sign]){
    const w=u===0?4.37:3.98
    panel(u,2.583,w,4.432,clothPanel)
    if(u===0)face(x>0?galleryArt:floral,x-sign*.107,2.583,z,w-.165,4.265,r)
    else b(0x504d4d,u,2.583,.106,.019,4.22,.027)
    if(x<0&&u===0){
     b(pearl,0,4.804,.195,w,.145,.145)
     obj(new T.CircleGeometry(.27,40),clock,x+.193,5.477,z,1,1,1,r)
    }
   }
  }

  function sideFrieze(){
   for(const [y,h,d] of [[4.83,.071,.192],[4.955,.126,.148],[5.089,.079,.221],[5.793,.115,.186],[5.897,.084,.257]])
    b(d<.19?undercut:chalk,0,y,.024,L,h,d)
   for(let i=-7;i<=7;i++){
    if(x<0&&i===0)continue
    panel(i*1.036,5.444,.961,.52)
    for(const s of [-1,1])b(relief,i*1.036+s*.27,5.444,.113,.139,.139,.052,P/4)
   }
  }

  function sideBay(){
   const sign=Math.sign(x),end=sign*5.25
   // Real recess behind the left balustrade; the opposite bay has paired doors.
   if(x>0){
    galleryRecess(end)
    galleryLeaves(end)
    galleryRailing(end)
   }else pairedDoors(end)
   for(const u of [-7.58,-2.65,2.65,7.58])pier(u,.746)
   const studyU=sign*5.115
   b(undercut,studyU,6.97,.039,3.76,1.743,.086)
   face(wallStudy(paint,x>0),x-sign*.088,6.99,z+sign*studyU,3.734,1.718,r)
   for(const u of [-5.115,0,5.115]){
    const span=u===0?4.416:4.047
    for(let k=-2;k<=2;k++)
     face(plasterScroll,x-sign*.104,4.946,z+sign*(u+k*span/5),span/5,.168,r)
   }
   wallHangings(sign)
   sideFrieze()
  }

  function skirtingAndCornice(){
   if(!windows)for(const [y,h,d] of [[.106,.196,.24],[.278,.095,.189],[.358,.058,.143]]){
    if(door)for(const s of [-1,1])b(chalk,s*4.68,y,.051,5.64,h,d)
    else b(chalk,0,y,.043,L,h,d)
   }
   for(const [y,h,d] of [[8.18,.107,.194],[8.29,.109,.33],[8.44,.158,.487],[8.65,.21,.682],[8.85,.137,.812],[8.986,.118,.95],[9.18,.272,1.094],[9.407,.186,1.255],[9.555,.102,1.357]]){
    // The window cornice owns both corners. Shorten the side beds
    // by their projection, keeping the opposite end at the lobby.
    const cut=side?d:0
    b([8.29,8.85,9.407].includes(y)?relief:chalk,-Math.sign(x)*cut/2,y,d/2,L-cut,h,d)
   }
  }

  if(door)lobbyEntrance()
  if(windows)for(const u of [-7.05,-2.35,2.35,7.05])pier(u,Math.abs(u)>5?.69:1.28)
  if(side)sideBay()
  skirtingAndCornice()
 }
 for(const [x,z,r,L] of [[0,5,P,15],[0,-10.73,0,15],[-7.5,-3,P/2,16],[7.5,-3,-P/2,16]])elevation(x,z,r,L)
}

function cofferedCeiling(box){
 // Plaster beams spring from the pier heads, bounding nine stepped coffers.
 for(const s of [-1,1]){
  for(const [h,w,tone] of [[.14,.892,undercut],[.265,.705,recess],[.422,.595,relief],[.459,.461,chalk]]){
   box(tone,s*2.35,9.6-h/2,-3,w,h,14.58)
   // End each bed at the longitudinal beams to avoid coplanar soffits.
   const inside=2.35-w/2,outside=2.35+w/2,z=-3+s*2.65
   box(tone,0,9.6-h/2,z,2*inside,h,.86*w)
   for(const end of [-1,1])box(tone,end*(7.15+outside)/2,9.6-h/2,z,7.15-outside,h,.86*w)
  }
 }
 for(const x of [-4.62,0,4.62])for(const z of [-8,-3,2]){
  const w=x===0?3.29:3.05,d=z===-3?3.89:3.37
  for(const s of [-1,1]){
   box(recess,x+s*w/2,9.534,z,.081,.132,d-.081)
   box(recess,x,9.534,z+s*d/2,w+.081,.132,.081)
  }
 }
}

function pendantLights({batch,box,orb,cyl},glow){
 // Four opaline bowls on long bronze drops in R-landsting1.
 for(const x of [-2.47,2.47])for(const z of [-4.21,.01]){
  const bronze=0x73502d
  cyl(chalk,x,9.55,z,.38,.1,.414,32)
  cyl(bronze,x,7.99,z,.021,3.02)
  for(const y of [6.52,6.68,6.81])cyl(bronze,x,y,z,.089,.057,.084)
  for(let j=0;j<6;j++){
   const a=j*P/3
   box(bronze,x+.182*Math.sin(a),5.963,z+.182*Math.cos(a),.02,1.209,.02,a,-.305)
   orb(bronze,x+.364*Math.sin(a),5.391,z+.364*Math.cos(a),.042,.086,.042)
  }
  orb(glow,x,5.281,z,.372,.322,.372)
  cyl(bronze,x,5.343,z,.407,.132,.344,32)
  cyl(bronze,x,5.295,z,.43,.042,.43,32)
  orb(bronze,x,4.974,z,.071,.056,.071)
 }
 const bounce=new T.PointLight(0xfff5e6,48,14)
 bounce.position.set(0,5,-2);batch.scene.add(bounce)
}

// The tables in R-landsting1 are a temporary banquet fit-out. Use facing
// groups rather than parliamentary rows, leaving the full centre walk free.
function banquetTables({obj,box,paint,shadow}){
 const beech=0xb88a5a,top=.81
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
 // Closed sections, bottom to top. Share each profile across the entire room.
 function sections(n,rows,point,caps='both'){
  const alpha=caps==='glass'
  const positions=[],colors=[],index=[],color=new T.Color()
  rows.forEach((row,j)=>{
   for(let i=0;i<n;i++){
    const [x,y,z,tone,shade=1,opacity=1]=point(row,i,2*P*i/n)
    positions.push(x,y,z)
    color.setHex(tone).multiplyScalar(shade)
    colors.push(color.r,color.g,color.b)
    if(alpha)colors.push(opacity)
    if(j){
     const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
     index.push(a,b,a+n,b,b+n,a+n)
    }
   }
  })
  const last=n*(rows.length-1)
  if(caps==='cloth'){
   // Flat cap, open hem. A centre fan keeps the top normals even.
   positions.push(0,top,0);colors.push(...colors.slice(last*3,last*3+3))
   for(let i=0;i<n;i++)index.push(last+n,last+i,last+(i+1)%n)
  }else if(!alpha)for(let i=1;i<n-1;i++){
   if(caps==='both')index.push(0,i+1,i)
   index.push(last,last+i,last+i+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,alpha?4:3))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }

 function tablecloth(){
  // A continuous drop bends over the tabletop. The surplus at each corner
  // falls lower, opening into a pleat below the radius of the edge.
  const edge=[]
  for(let q=0;q<4;q++){
   const sx=q<2?1:-1,sz=q===0||q===3?1:-1
   for(let j=0;j<=6;j++){
    const a=q*P/2+j*P/12
    edge.push([sx*1.214,sz*.654,Math.sin(a),Math.cos(a),Math.sin(j*P/6)])
   }
   const n=q%2?26:14
   for(let j=1;j<n;j++){
    const k=1-2*j/n
    edge.push(q%2?[sx*1.214*k,sz*.654,0,sz,0]:[sx*1.214,sz*.654*k,sx,0,0])
   }
  }
  return sections(edge.length,[
   [.454,1,.04,.69],[.467,.97,.04,.84],[.65,.43,.037,.92],
   [.786,.05,.031,.96],[.805,0,.026,1],[top,0,.012,1]
  ],([y,t,r,light],i)=>{
   const [x,z,nx,nz,corner]=edge[i]
   const ripple=Math.sin(i*1.4+t*.6)+.52*Math.cos(i*.72-t)
   const pleat=corner*(.061+.027*Math.cos(corner*2*P))
   const d=r+t*(.011*ripple+pleat)
   return [x+nx*d,y+t*(.008*ripple-.123*corner),z+nz*d,0xe5e2de,light*(1+t*(.13*ripple-.15-.14*corner))]
  },'cloth')
 }
 const cloth=tablecloth()

 // Rounded, blue-grey upholstered pads; the back cups the sitter.
 function cushion(rows,back){
  return sections(back?10:8,rows,([y,w,d,r,light],i)=>{
   // Fan the caps from the hollow of the curved back.
   if(back)i=(i+9)%10
   const side=i<(back?5:4)?1:-1,j=i%(back?5:4)
   const x=side*[w-r,w,w,w-r,0][j],z=side*[d,d-r,r-d,-d,-d][j]
   return [x,y,z+(back?-.221-.12*(y-.76)+.54*x*x:0),0x52606c,light]
  })
 }
 const pad=cushion([[.434,.209,.182,.02,.58],[.45,.228,.208,.034,.84],
  [.49,.228,.21,.036,.94],[.509,.208,.19,.026,1.08]],false)
 const backrest=cushion([[.598,.195,.024,.016,.65],[.623,.224,.036,.026,.87],
  [.891,.229,.036,.021,1],[.919,.193,.022,.015,1.14]],true)
 // The front stile turns into the arm rail in a single bend.
 const arm=sections(4,[[.039,.204,-.06],[.578,.171,0],[.626,.151,.785],[.646,.103,P/2],[.646,-.193,P/2]],([y,z,a],i)=>{
  const v=i===0||i===3 ? .017 : -.017
  return [i<2?.017:-.017,y+v*Math.sin(a),z+v*Math.cos(a),beech,i===0||i===3?1.12:.84]
 })
 const china=new T.MeshStandardMaterial({vertexColors:true,roughness:.32})
 const silver=new T.MeshStandardMaterial({color:0xb6b8b7,roughness:.26,metalness:.45})
 function lathe(n,rows,caps){
  return sections(n,rows,([y,r,c],i,a)=>[r*Math.sin(a),y,r*Math.cos(a),c],caps)
 }
 const plate=lathe(16,[[0,.084,0x948979],[.018,.133,0xfffcf4],
  [.019,.12,0xfffdfb],[.009,.084,0xe9e6df]],'top')
 const roll=lathe(8,[[-.091,.011,0x988878],[-.098,.023,0xf7f1e9],
  [.098,.023,0xfdf9f1],[.091,.011,0x988878]])
 // Transparent bowls, with the tall windows picked up as narrow highlights.
 // Keep the stems, rims and feet in the same instanced pass as the glass.
 const crystal=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
 function glass(rows){
  return sections(8,rows,([y,r,opacity],i,a)=>{
   const bright=i===1||i===5
   return [r*Math.sin(a),y,r*Math.cos(a),bright?0xfffdf6:0x546470,
    bright?1.6:1,Math.min(1,opacity*(bright?1.7:1))]
  },'glass')
 }
 const goblet=glass([[0,.035,.68],[.009,.004,.86],[.085,.004,.83],
  [.101,.034,.39],[.136,.045,.12],[.197,.038,.16],[.2,.037,.75],[.2,.034,.48]])
 const tumbler=glass([[0,.032,.72],[.011,.033,.32],[.101,.037,.17],[.101,.034,.86]])

 function place(x,z,a,offset){
  const sn=Math.sin(a),cs=Math.cos(a)
  function part(m,u,y,v,w,h,d,pitch=0){
   box(m,x+u*cs+v*sn,y,z-u*sn+v*cs,w,h,d,a,pitch)
  }
  shadow(x,z,1.14,1.03,.044)
  obj(pad,fabric,x,0,z,1,1,1,a)
  obj(backrest,fabric,x,0,z,1,1,1,a)
  for(const s of [-1,1]){
   const u=s*.246
   obj(arm,fabric,x+u*cs,0,z-u*sn,1,1,1,a)
   part(beech,u,.351,-.188,.034,.625,.038,.066)
   part(beech,u,.416,0,.035,.052,.39)
   part(beech,s*.223,.645,-.167,.04,.03,.03)
   part(0x513e2e,u+s*.018,.645,-.167,.004,.014,.014)
  }
  part(beech,0,.42,0,.49,.038,.372)
  const px=x+.49*sn,pz=z+.49*cs
  shadow(px,pz,.37,.37,top+.001)
  obj(plate,china,px,top,pz,1,1,1,a)
  obj(roll,fabric,px,top+.034,pz,1,1,1,a+.12*Math.sin(13*x+z),0,-P/2)
  // +u is the diner's left.
  for(const s of [-1,1])part(silver,s*.156,.814,.442,.014,.008,.123)
  part(silver,-.154,.816,.555,.019,.004,.106)
  part(silver,.156,.815,.514,.023,.005,.027)
  for(let j=-1;j<=1;j++)part(silver,.156+j*.009,.816,.55,.004,.004,.048)
  // Turn the glass groups inwards at the corners to clear the end settings.
  for(const [g,u,v,scale] of [[goblet,0,.746,1],[goblet,-.098,.683,.86],[tumbler,.098,.691,1]]){
   const gx=x+(offset+u)*cs+v*sn,gz=z-(offset+u)*sn+v*cs
   shadow(gx,gz,.128,.128,top+.001)
   obj(g,crystal,gx,top,gz,scale,scale,scale,a)
  }
 }

 // One small atlas for the folded number cards seen alongside the flowers.
 const numbers=paint(1024,128,c=>{
  c.fillStyle='#eeeae1';c.fillRect(0,0,1024,128)
  c.fillStyle='#3d3a38';c.font='82px Georgia';c.textAlign='center'
  for(const [i,n] of [34,35,36,37,25,26,27,28].entries())c.fillText(String(n),64+i*128,93)
 })
 const corners=[],uv=[],faces=[]
 function card(x,z,id){
  for(const sign of [-1,1]){
   const start=corners.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    corners.push(x+sign*(u-.5)*.136,top+.142*v,z+sign*(1-v)*.048)
    uv.push((id+.04+.92*u)/8,v)
   }
   faces.push(start,start+1,start+2,start,start+2,start+3)
  }
 }
 const bud=new T.IcosahedronGeometry(1,0)

 function centrepiece(x,z,row){
  shadow(x,z,.225,.225,top+.001)
  obj(tumbler,crystal,x,top,z,1.55,1.85,1.55)
  for(let j=0;j<9;j++){
   const t=j*2.4+row,r=.012*j,h=1.135-.75*r
   const dx=Math.sin(t),dz=Math.cos(t),bx=x+r*dx,bz=z+r*dz
   box(0x506447,x+r*.5*dx,(h+.82)/2,z+r*.5*dz,.006,Math.hypot(h-.82,r),.006,t,Math.atan2(r,h-.82))
   obj(bud,0x52654d,bx,h-.05,bz,.021,.065,.012,t,.84)
   const flower=j%3===0?0x9d424e:0xf5ebce
   obj(bud,flower,bx,h,bz,.036,.031,.036,t)
   obj(bud,flower,bx+.017*dx,h+.018,bz+.017*dz,.023,.022,.024,t)
  }
 }

 function table(x,z,row,s){
  shadow(x,z,4.84,2.77,.042)
  obj(cloth,fabric,x,0,z,1,1,1,row%2?P:0)
  box(beech,x,.782,z,2.44,.05,1.32)
  for(const a of [-1,1]){
   for(const k of [-1,1]){
    box(beech,x+a*1.121,.414,z+k*.56,.065,.75,.065)
    place(x+a*1.541,z+k*.336,-a*P/2,-a*k*.146)
   }
   for(const k of [-1,0,1])place(x+k*.745,z+a*.983,a<0?0:P,k?a*k*.137:-.124)
  }
  card(x-s*.291,z,row+(s>0?4:0))
  centrepiece(x,z,row)
 }

 for(const s of [-1,1])for(let row=0;row<4;row++){
  const x=s*3.96,z=-7.2+row*2.78
  table(x,z,row,s)
 }
 const cards=texturedTriangles(corners,uv,faces)
 obj(cards,new T.MeshStandardMaterial({map:numbers}),0,0,0,1,1,1)
}

export function buildLandsting(geometry,timber,rooms){
 const {batch,flush,paint,box}=geometry
 const {interior,parquet}=rooms
 const wellPlaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})

 // Landstingssalen uses its own frame: z=-11 meets the lobby at hall x=42.5.
 flush()
 const landsting=new T.Group()
 landsting.position.set(53.5,0,0)
 landsting.rotation.y=P/2
 interior.add(landsting)
 batch.scene=landsting
 // The carpet and floral hanging share one grain sequence.
 let grainSeed=537
 const noise=()=>((grainSeed=grainSeed*16807%2147483647)/2147483647)
 const arches=[-4.7,0,4.7]
 banquetCarpet(geometry,parquet,arches,noise)
 const floral=floralHanging(paint,noise)

 // The square end of R-plan-94618609-wide has three divisions on each
 // elevation. Keep the existing 15 x 16 footprint and the Vandrehallen axis.
 // R-landsting1 looks along +Z: gallery on +X, tapestry (R-landsting2) on -X.
 box(pearl,0,9.7,-3,15,.2,16)
 const galleryArt=galleryHanging(paint)
 const {plasterScroll,galleryDoor}=galleryMouldings(paint)
 const arc=new T.TorusGeometry(1,.027,6,36,P),hub=new T.CircleGeometry(.15,20,0,P)
 const clock=wallClock(paint)
 windowWall(geometry,arches,wellPlaster,arc,hub)
 wallElevations(geometry,timber,rooms,{floral,galleryArt,plasterScroll,galleryDoor,clock})
 cofferedCeiling(box)
 pendantLights(geometry,timber.glow)
 banquetTables(geometry)
 flush()
 batch.scene=interior
 return {windowFloor,wellPlaster,windowReturn}
}
