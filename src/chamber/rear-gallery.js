import {galleryReturn} from './plaster.js'
import {chamberHalf,chamberHead} from '../interior/chamber-threshold.js'
import {buildEndBoxes} from './rear-boxes.js'
import {galleryBack} from './gallery-seats.js'
import {buildOccupations} from '../assets/sculptures/occupations.js'
import * as T from 'three'
import {buildSkejten} from '../assets/paintings/skejten.js'

const P=Math.PI

export function buildRearGallery(geometry,timber,{hall,balconyCarving}){
 const {chamberFinish}=timber
 buildRearBenches(geometry,chamberFinish)
 buildGalleryPiers(geometry,chamberFinish)
 buildEndBoxes(geometry,chamberFinish,balconyCarving.spindle)
 buildOccupations(geometry,chamberFinish)
 buildRearDoor(geometry,chamberFinish)
 buildSkejten(geometry,chamberFinish)
 buildClocks(geometry,chamberFinish,balconyCarving)
 geometry.batch.scene=hall
 buildFlags(geometry,chamberFinish)
}

// Four chestnut crests and pale inset stairs.
// This is a compressed elevation, not a walkable second visitor route:
// 365 mm pitch between the oak and the lining at 11.71, below the 6.72 soffit.
function buildRearBenches({box,obj,cyl},{cream,white,oak,walnut,edge}){
 const back=galleryBack(),bronze=0x392d26
 box(0xb9afa1,0,5.55,11.77,26,2.58,.12)
 box(walnut,0,4.282,10.98,26,.056,1.58)
 // R-audience3: the lower tier falls into shade directly under the pale rail.
 const soffit=galleryReturn(obj,new T.MeshStandardMaterial({color:0xb6ab9a,roughness:.95}))
 soffit(0,6.78,10.91,26,.12,1.76,P)
 for(const x of [-6.4,0,6.4]){
  for(const [row,n] of [9,8,7,7].entries()){
   const y=5+row*.36,z=10.44+row*.365,w=n*.534
   box(walnut,x,(y+4.31)/2,z+.02,w,y-4.31,.365)
   box(oak,x,y-.057,z-.16,w,.068,.073)
   box(edge,x,y-.018,z-.169,w,.018,.092)
   for(let i=0;i<n;i++)
    obj(back,0x855339,x+(i-(n-1)/2)*.534,y,z,1,1,1,0,.136)
   for(const s of [-1,1])lowerSteps(box,x,s,w,y,z,white)
  }
  for(const s of [-1,1]){
   // Only the upper part of the closed door shows above the rear step.
   const u=x+s*2.28
   box(0x958c80,u,6.105,11.684,.78,1.14,.043)
   box(cream,u,6.082,11.657,.69,1.094,.018)
   box(0xc5bcae,u,6.21,11.64,.55,.69,.018)
   for(const k of [-1,1])box(white,u+k*.38,6.11,11.65,.051,1.15,.064)
   box(white,u,6.675,11.65,.818,.05,.064)
  }
  box(bronze,x,5.344,10.238,5.4,.022,.024)
  for(const u of [-2.46,0,2.46])cyl(bronze,x+u,5.23,10.238,.012,.23)
 }
}

function lowerSteps(box,x,s,w,y,z,white){
 const width=2.7-w/2,u=x+s*(2.7-width/2)
 for(let k=0;k<2;k++){
  const h=y-.48+k*.18-4.31,front=z-.1625+k*.1825
  box(0xbab2a6,u,4.31+h/2,front+.09125,width,h,.1825)
  box(white,u,4.31+h-.021,front,width,.042,.044)
 }
}

function buildGalleryPiers({box,face,obj},{cream,white,oak,edge}){
const cast=galleryReturn(obj,cream)
for(const x of [-9.6,-3.2,3.2,9.6]){
 box(oak,x,4.75,10.94,1.03,.91,1.57)
 box(edge,x,5.096,10.16,1.15,.106,.56)
 cast(x,5.957,10.76,1,1.616,1.94,P)
 box(white,x,5.226,10.02,1.11,.15,.56)
 // R-audience3, X31-plaster-public: the same shafts divide both tiers.
 // Stop 5 mm beyond the rail cap to bury its edge and leave 23 cm
 // to the front walk at z=10.27. Depth inferred from the model rail.
 cast(x,9.125,9.907,1,4.72,.266,P)
 for(const s of [-1,1]){
  face(white,x+s*.409,8.429,9.761,.063,6.35,P)
  face(white,x+s*.345,8.429,9.758,.031,6.35,P)
  for(const z of [9.818,9.996])box(white,x+s*.505,9.125,z,.014,4.72,.031)
  for(let k=0;k<3;k++){
   const d=.082+k*.065
   box(white,x+s*(.49+d/2),6.476+.1*k,10.203,d,.103,.42)
  }
 }
 for(const [y,w,h,d] of [[11.54,1.065,.115,.56],[11.718,1.18,.25,.665],[11.906,1.39,.128,.85]])
  box(y===11.718?cream:white,x,y,10.014,w,h,d)
 for(let j=-3;j<=3;j++)box(white,x+.155*j,11.738,9.662,.086,.173,.077)
}
box(cream,0,12.112,10.208,26,.29,.954)
box(white,0,11.988,10.107,26,.08,.936)
}

// R-audience3, Google Skejten reverse: a pale field between two three-panel
// stiles. The inscription belongs to the Vandrehallen face only. Keep the
// inner mouldings clear of the two leaves folded into the deep reveal.
function buildRearDoor({box},{walnut,oak,edge,cream,white}){
 const half=chamberHalf,height=chamberHead,trim=.38
 const outer=half+trim,head=height+trim*.7
 function casing(m,offset,width,depth){
  const u=half+offset,h=height+.7*offset
  for(const s of [-1,1])box(m,s*(u+width/2),h/2,10.425-depth/2,width,h,depth)
  box(m,0,h+width*.35,10.425-depth/2,2*(u+width),width*.7,depth)
 }
 // The innermost step also lines the soffit of the opening.
 box(oak,0,(height+4.29)/2,10.537,2*outer,4.29-height,.224)
 box(oak,0,4.152,10.92,5.4,.276,.56)
 casing(walnut,0,.054,.076)
 casing(edge,.054,.061,.105)
 casing(oak,.115,.129,.064)
 casing(edge,.244,.065,.121)
 casing(oak,.309,trim-.309,.088)
 box(cream,0,(head+4.04)/2,10.521,5.4,4.04-head,.218)
 box(walnut,0,3.966,10.306,5.4,.09,.26)
 box(edge,0,4.017,10.29,5.4,.067,.331)
 for(const s of [-1,1]){
  const centre=s*(outer+2.7)/2
  box(oak,s*(half+trim/2),height/2,10.537,trim,height,.224)
  box(cream,centre,head/2,10.521,2.7-outer,head,.218)
  box(walnut,centre,.132,10.39,2.7-outer,.264,.098)
  box(edge,centre,.277,10.368,2.7-outer,.058,.125)
  box(white,s*2.661,2.117,10.405,.033,3.642,.033)
  box(oak,s*2.69,2.01,10.312,.044,4.02,.251)
  buildDoorStile(box,s*3.2,oak,walnut,edge)
 }
}

function buildDoorStile(box,x,oak,walnut,edge){
 box(oak,x,2.01,10.376,1.005,4.02,.493)
 for(const y of [.728,1.868,3.008]){
  box(walnut,x,y,10.12,.813,1.105,.054)
  box(y===1.868?edge:oak,x,y,10.096,.743,1.034,.075)
 }
 for(const s of [-1,1])box(edge,x+s*.463,2,10.126,.063,4,.158)
}

function buildClocks({obj,cube,sphere,cyl,paint},chamberFinish,balconyCarving){
// The clocks above the press and in front of the royal seats face each
// other. Share the dial and case geometry, turning the whole assembly.
const mountSide=(side,geo,m,u,v,d,w,h,b,rx=0,rz=0)=>{
 obj(geo,m,side*(12.09-d),4.62+v,3+side*u,w,h,b,-side*P/2,rx,rz)
}
const mount=(...args)=>{
 for(const side of [-1,1])mountSide(side,...args)
}
const block=(...args)=>mount(cube,...args)
const bead=(m,u,v,d,w,h,b,r=0)=>mount(sphere,m,u,v,d,w,h,b,0,r)
const black=0x1d1714
block(0x514842,0,0,-.077,2.52,.68,.054)
for(let s of [-1,1]){
 block(chamberFinish.wood,0,s*.369,-.032,2.6,.084,.207)
 block(chamberFinish.edge,0,s*.333,.043,2.6,.022,.071)
 block(chamberFinish.walnut,0,s*.403,.026,2.6,.015,.096)
}
// Royal balcony: four narrower cups per bank. F-e62 shows three at the press.
function bank(side,count,first,pitch,width){
 for(const s of [-1,1])for(let j=0;j<count;j++)
  mountSide(side,balconyCarving.spindle,balconyCarving.cup,s*(first+j*pitch),-.327,.012,width,.654,.208)
}
bank(-1,4,.44,.248,.194)
bank(1,3,.516,.303,.222)
clockCase(block,mount,chamberFinish)
for(const s of [-1,1]){
 for(const side of [-1,1])cyl(black,side*11.998,4.62+s*.119,3-side*.255,.005,.081)
 for(const k of [-1,1])bead(black,-.255,s*.119+k*.039,.092,.006,.005,.006)
}
bead(black,.241,0,.111,.009,.009,.014)
clockBezel(mount,chamberFinish)
const dial=paint(768,768,paintDial)
dial.anisotropy=4
mount(new T.CircleGeometry(.19,80),new T.MeshStandardMaterial({map:dial,roughness:.27}),0,0,.113,1,1,1)
bead(black,0,0,.115,.008,.008,.005)
}

function clockCase(block,mount,chamberFinish){
// Mortised frame: run the oak across the rails and up the two stiles.
block(chamberFinish.walnut,0,0,-.006,.657,.658,.146)
for(const s of [-1,1]){
 block(chamberFinish.oak,s*.287,0,.074,.081,.648,.012)
 block(chamberFinish.wood,0,s*.261,.073,.49,.136,.012)
}
// The door's scooped corners return into a narrow, stepped quirk.
const panel=new T.Shape()
panel.moveTo(-.18,.245);panel.lineTo(.18,.245)
panel.absarc(.245,.245,.065,P,1.5*P,false);panel.lineTo(.245,-.18)
panel.absarc(.245,-.245,.065,P/2,P,false);panel.lineTo(-.18,-.245)
panel.absarc(-.245,-.245,.065,0,P/2,false);panel.lineTo(-.245,.18)
panel.absarc(-.245,.245,.065,-P/2,0,false)
const lid=new T.ExtrudeGeometry(panel,{depth:.009,curveSegments:5,bevelSegments:2,bevelThickness:.003,bevelSize:.003})
for(const [m,size,d] of [[chamberFinish.walnut,1.03,.076],[chamberFinish.edge,1.012,.084],[chamberFinish.wood,.99,.092]])
 mount(lid,m,0,0,d,size,size,1)
}

function clockBezel(mount,chamberFinish){
// One continuous turned section, outer rebate to inner brass sight edge.
// The oak grain runs across the moulding, independent of the lathe seam.
const profile=[
 [.234,.102,0x56331e],[.232,.108,0x694129],[.229,.109,0xae7951],
 [.226,.108,0x774627],[.223,.116,0x94613c],[.218,.124,0xac774e],
 [.212,.128,0xb78056],[.205,.127,0xab7247],[.200,.123,0x895637],
 [.198,.119,0x623819],[.196,.120,0xc2955a],[.194,.118,0x593816],
 [.192,.119,0x986c32],[.190,.120,0xffdb8b],[.188,.119,0xba873f],
 [.187,.115,0x62471e],[.187,.110,0x322216]
]
const bezel=new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),80)
const {position,uv}=bezel.attributes,colors=profile.map(([,,color])=>new T.Color(color))
const tint=new T.BufferAttribute(new Float32Array(position.count*3),3)
for(let i=0;i<position.count;i++){
 const color=colors[i%profile.length]
 tint.setXYZ(i,color.r,color.g,color.b)
 uv.setXY(i,.5+position.getX(i),.5+position.getZ(i))
}
bezel.setAttribute('color',tint)
mount(bezel,new T.MeshStandardMaterial({map:chamberFinish.wood.map,vertexColors:true,roughness:.36}),0,0,0,1,1,1,P/2)
}

function paintDial(c){
 c.translate(384,384);c.scale(.75,.75)
 const enamel=c.createRadialGradient(-32,-42,90,0,0,505)
 for(const [t,col] of [[0,'#fffefa'],[.76,'#eff0ec'],[.93,'#e1e3df'],[.98,'#bbb9ad'],[1,'#716656']])
  enamel.addColorStop(t,col)
 c.fillStyle=enamel;c.fillRect(-512,-512,1024,1024)
 const ink='#14151b'
 c.fillStyle=c.strokeStyle=ink
 for(let i=0;i<60;i++){
  c.fillRect(-6,-487,12,13);c.rotate(P/30)
 }
 paintNumerals(c)
 // Pierced steel hands, fixed at 11:20. Bake the stand-off shadow into
 // the enamel, with the longer hand crossing the four o'clock batons.
 const hand=(angle,path,y,w,h)=>{
  c.save();c.rotate(angle)
  c.fill(new Path2D(path))
  c.beginPath();c.ellipse(0,y,w,h,0,0,2*P);c.lineWidth=15;c.stroke()
  c.restore()
 }
 for(const shadow of [true,false]){
  c.save()
  if(shadow){c.translate(4,9);c.fillStyle=c.strokeStyle='#30222a36'}
  hand(-P/9,'M-27 0L-10 -69L-8 -187H8L10 -69L27 0Z M-8 -256L-5 -385L0 -400L5 -385L8 -256Z',-222,61,40)
  hand(2*P/3,'M-25 0L-9 -51L-6 -127H6L9 -51L25 0Z M-9 -180L-6 -444L0 -463L6 -444L9 -180Z',-154,28,28)
  c.beginPath();c.arc(0,0,36,0,2*P);c.fill()
  c.restore()
 }
 // Bent window reflections in the glass; no transparent second surface.
 for(const [x,y,a,w,h] of [[-278,-246,-.13,27,45],[-389,-175,-.06,22,32],[-100,-323,-.09,21,30],[282,-127,.1,17,58]]){
  c.save();c.translate(x,y);c.rotate(a)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   c.fillStyle=j===1?'#f7fcff88':'#f7fcff47'
   c.fillRect(i*w-j*j*1.5,j*h,w-3,h-4)
  }
  c.restore()
 }
}

function paintNumerals(c){
 // Condensed upright strokes, clockmaker's IIII and square minute punches.
 const advance=ch=>ch==='I'?20:43
 for(const num of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
  let x=0
  for(const ch of num)x-=advance(ch)/2
  for(const ch of num){
   if(ch==='I')c.fillRect(x+5,-458,10,148)
   else{
    c.beginPath();c.moveTo(x+5,-458);c.lineTo(x+(ch==='X'?38:22),-310)
    c.moveTo(x+38,-458);c.lineTo(x+(ch==='X'?5:22),-310)
    c.lineWidth=9;c.stroke()
   }
   x+=advance(ch)
  }
  c.rotate(P/6)
 }
}

function buildFlags({paint,box,obj,orb},chamberFinish){
// Ceremonial Dannebrog: hoist along the staff, split fly falling vertically.
const silk=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.83,map:paint(448,896,c=>{
 c.fillStyle='#be092e';c.fillRect(0,0,448,896)
 c.fillStyle='#fff9ee';c.fillRect(192,0,64,896);c.fillRect(0,192,448,64)
})})
const cloth=new T.PlaneGeometry(1,1,56,36),{position,uv}=cloth.attributes
const angle=.59,dx=Math.cos(angle),dy=Math.sin(angle)
for(let i=0;i<position.count;i++){
 const u=uv.getX(i),v=1-uv.getY(i)
 const along=1.48+2*u,drop=4*v-1.28*Math.max(0,2*v-1)*(1-Math.abs(2*u-1))
 const gather=1-Math.exp(-1.35*drop),phase=7*P*u+.55*Math.sin(6*u+drop)
 const fold=Math.sin(phase)+.32*Math.sin(1.84*phase+.3)
 position.setXYZ(i,dx*along+gather*(.42-.93*u+.045*Math.cos(phase)),
  dy*along-drop-.03-gather*(.18*Math.sin(P*u)+.045*fold),
  gather*(.145*fold+.09*Math.sin(5*u+drop)))
 uv.setY(i,1-drop/4)
}
cloth.computeVertexNormals()
// R-dais1 centres the press flag over the clock. The four lights in
// F-e62 have no deep fin between them. Fit a longer staff to the centre
// pier instead, keeping the hanging silk clear of the chairs below.
const staff=new T.CylinderGeometry(.032,.046,1,16)
for(const s of [-1,1]){
 const press=s===1,z=press?3:0
 const extension=press?(14.85-12.96)/dx:0
 const at=t=>[s*(12.96-dx*t),8.25+dy*t,z]
 const [x,y]=at(-extension)
 box(chamberFinish.walnut,x-s*.08,y,z,.24,.68,.37)
 box(chamberFinish.brass,x-s*.22,y,z,.055,.54,.27)
 obj(staff,chamberFinish.walnut,...at((3.7-extension)/2),1,3.7+extension,1,0,0,s*(P/2-angle))
 for(const t of [.32-extension,1.48,3.48,3.64])orb(chamberFinish.brass,...at(t),.063,.063,.063)
 orb(chamberFinish.brass,...at(3.74),.098,.098,.098)
 obj(cloth,silk,...at(0),1,1,1,s===1?P:0)
}
}
