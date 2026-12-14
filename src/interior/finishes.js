import * as T from 'three'

const P=Math.PI

export function createInterior(geometry,timber){
const {batch,surface,box,orb,face,cyl,paint,dark}=geometry
const {glow,edge,cream,white,brass,oak}=timber

// Hall-local distance from the entrance axis to each cross-guard pier.
const guardPier=7.58,hearthPier=3
// The chamber portal uses hall-local X; the walk and labels use world Z.
const chamberPortal=-42.5,portalZ=chamberPortal-18.5
const interior=new T.Scene()
batch.scene=interior
interior.add(new T.HemisphereLight(0xfffaf0,0xffdbbb,1.67))
const warm=new T.DirectionalLight(0xffe6c6,1.35);warm.position.set(-5,7,3);batch.scene.add(warm,warm.target)
const marble=surface('marble_01',1,1,0xe4ddca),blackMarble=surface('marble_01',1,1,0x444144),parquet=surface('herringbone_parquet',5,5)
function plaque(label,x,y,z,w,r=0){
let m=new T.MeshBasicMaterial({map:paint(1024,144,c=>{c.fillStyle='#322821';c.fillRect(0,0,1024,144);c.strokeStyle='#c89c64';c.lineWidth=5;c.strokeRect(7,7,1010,130);c.fillStyle='#ffe2a8';c.font='61px Georgia';c.textAlign='center';c.fillText(label,512,94)})})
face(m,x,y,z,w,w*.141,r)}
function chandelier(x,z,y,H){
cyl(dark,x,(H+y)/2,z,.024,H-y)
cyl(brass,x,y,z,.17,1.4,.085)
orb(brass,x,y-.7,z,.24,.31,.24)
for(let j=0;j<10;j++){let t=j*P/5,u=Math.sin(t),v=Math.cos(t)
box(brass,x+u*.44,y-.33,z+v*.44,.054,.044,.88,t)
box(brass,x+u*.44,y+.59,z+v*.44,.023,1.63,.023,t,-.54)
cyl(brass,x+u*.87,y-.2,z+v*.87,.04,.32,.115)
orb(glow,x+u*.87,y+.02,z+v*.87,.096,.156,.096)}
let bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,y-.8,z);batch.scene.add(bulb)}
// Plaster, oak and rails meet edge to edge, so only one material
// closes the end of each course at a doorway or exposed corner.
function wallCourses(h,course,{panel=.37,rail=.5,plaster=.28}={}){
  course(oak,0,.0725,panel)
  course(edge,.0725,.2075,rail)
  course(oak,.2075,1.5625,panel)
  course(edge,1.5625,1.8175,rail)
  course(cream,1.8175,h-.3975,plaster)
  course(white,h-.3975,h-.2625,rail)
  course(cream,h-.2625,h-.2175,plaster)
  course(white,h-.2175,h-.0825,rail)
  course(cream,h-.0825,h,plaster)
}
function wall(x,z,w,h,side=false,back=.25){
  const t=side?P/2:0
  wallCourses(h,(m,bottom,top,depth)=>{
    const cut=top<=1.8175?Math.max(0,depth/2-back):0
    box(m,x+(side?cut/2:0),(bottom+top)/2,z+(side?0:cut/2),w,top-bottom,depth-cut,t)
  })
  for(let j=-w/2+.24;j<w/2;j+=1.3)
    box(edge,x+(side?0:j),.84,z+(side?j:0),.09,1.59,.43,t)
}
// Leave 40 mm behind the finished 3.40 × 4 m reveals. The wall,
// dado and cap stop inside the jambs; only the lintel forms the soffit.
const roughHalf=1.74,roughHead=4.04
function portalWall(x,span,h){
  for(const a of [-1,1])wall(x,a*(span+roughHalf)/2,span-roughHalf,h,true)
  box(cream,x,(roughHead+h)/2,0,.28,h-roughHead,2*roughHalf)
}
return {guardPier,hearthPier,chamberPortal,portalZ,interior,marble,blackMarble,parquet,plaque,
    chandelier,wall,wallCourses,roughHalf,roughHead,portalWall}
}
