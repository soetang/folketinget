import * as T from 'three'
import {tintedSurface} from '../render/mesh-surface.js'

const gold=0xd09c48,edge=0xffdb8a,groove=0x875524
const sides=[-1,1],pi=Math.PI
const suites={
 blue:{cloth:0x244163,welt:0x647995,wood:gold,oval:true},
 pearl:{cloth:0xa59f98,welt:0xd9cdb6,wood:0xede2cd},
 amber:{cloth:0xb99160,welt:0xd9bc89,wood:0x593321},
 claret:{cloth:0x873141,welt:0xc5796f,wood:gold,oval:true}
}

function circle(n){
 return Array.from({length:n},(_,i)=>[Math.cos(2*pi*i/n),Math.sin(2*pi*i/n)])
}

function cushionCorners(){
 const points=[]
 for(let i=0;i<4;i++){
  const a=i*pi/2
  for(let j=0;j<=2;j++){
   const x=.82+.18*Math.cos(j*pi/4),y=.82+.18*Math.sin(j*pi/4)
   points.push([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])
  }
 }
 return points
}

// Sections progress from back to front (or bottom to top). Keep the
// normal continuous over rolls and welts; duplicate no vertices at seams.
function surface(){
 const xyz=[],rgb=[],indices=[],color=new T.Color()
 function vertex([x,y,z],tint,gain=1){
  color.setHex(tint)
  xyz.push(x,y,z)
  rgb.push(color.r*gain,color.g*gain,color.b*gain)
 }
 function sweep(outline,sections,point,hollow=false){
  const n=outline.length,first=xyz.length/3
  for(const [w,h,d,tint,gain] of sections){
   for(const [x,y] of outline)vertex(point(x*w,y*h,d),tint,gain)
  }
  const last=xyz.length/3-n
  for(let a=first;a<last+(hollow?n:0);a+=n){
   const b=a===last?first:a+n
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    indices.push(a+i,a+j,b+i,a+j,b+j,b+i)
   }
  }
  if(hollow)return
  cap(point,sections[0],first,n,-1)
  cap(point,sections.at(-1),last,n,1)
 }
 function cap(point,[,,d,tint,gain],start,n,s){
  const centre=xyz.length/3
  vertex(point(0,0,d),tint,gain)
  for(let i=0;i<n;i++)indices.push(centre,start+i,start+(i+n+s)%n)
 }
 return {sweep,finish:()=>tintedSurface(xyz,rgb,indices)}
}

// Six-sided turning with a narrow neck, flared shoe and contrasting
// collars. The rear feet sweep towards the wall under the open back.
function foot(frame,wood,x,front){
 const at=(u,v,y)=>[x+u,y,(front ? .867+.017*Math.sin(10*y):.305+.067*Math.sin(4*y))-v]
 frame.sweep(circle(6),[
  [.016,.016,.005,groove],[.023,.023,.029,gold],[.015,.015,.057,edge],
  [.018,.018,.25,wood],[.025,.025,.303,wood],[.034,.034,.318,gold],
  [.024,.024,.342,groove],[.033,.033,.357,edge],[.031,.031,.405,wood]
 ],at)
}

// A small fan of chased leaves at the crown and apron centre.
function carving(frame,x,y,z,size){
 for(const i of [-1,0,1]){
  const a=i*.89,c=Math.cos(a),s=Math.sin(a)
  frame.sweep(circle(5),[
   [.012,.029,-.01,groove],[.019,.038,0,gold],[.006,.026,.014,edge]
  ],(u,v,d)=>[x+size*(c*u+s*(v+.022)),y+size*(c*(v+.022)-s*u),z+size*d])
 }
}

function seat({frame,pad,half,finish}){
 const {cloth,welt,wood}=finish
 const outline=cushionCorners(),at=(x,v,y)=>[x,y,.62-v]
 frame.sweep(outline,[
  [half-.049,.284,.365,groove],[half-.033,.3,.38,gold],
  [half-.036,.298,.42,wood],[half-.024,.309,.438,edge]
 ],at)
 // Pull the seam out past the two cushion rolls so it reads in profile.
 pad.sweep(outline,[
  [half-.046,.269,.429,cloth,.48],[half-.025,.292,.451,cloth,.78],
  [half-.017,.299,.48,cloth],[half-.013,.304,.491,welt],
  [half-.018,.299,.5,cloth],[half-.032,.282,.543,cloth,1.14],
  [half-.078,.238,.561,cloth]
 ],at)
 carving(frame,0,.395,.932,.75)
}

// Christian 9: pinched crest and fuller shoulders above a narrow heel.
// The gilt bead and the piping follow the same contour at different depths.
function medallion({frame,pad,finish},width,z){
 const outline=circle(20).map(([x,y])=>[x*(.96+.16*y),y-.13*Math.max(0,y)**24])
 const at=(x,y,d)=>[x,.876+y,z+d-.115*y]
 frame.sweep(outline,[
  [width-.04,.237,-.03,groove],[width,.275,-.028,gold],
  [width,.275,.012,gold],[width-.01,.265,.032,edge],
  [width-.024,.251,.021,groove],[width-.036,.239,.026,gold]
 ],at,true)
 pad.sweep(outline,[
  [width-.031,.243,-.03,finish.cloth,.5],[width-.029,.247,.023,finish.welt],
  [width-.034,.242,.035,finish.welt],[width-.044,.232,.046,finish.cloth,.87],
  [width-.098,.18,.068,finish.cloth,1.23]
 ],at)
 carving(frame,0,1.105,z+.001,1.2)
}

// Fredensborg: a shallow upholstered panel above an open rail. The
// settee has three separate framed fields, not one elongated chair back.
function panel({frame,pad,finish},x,w){
 const at=(u,v,d)=>[x+u,.922+v,.352+d-.18*v]
 const outline=cushionCorners()
 frame.sweep(outline,[
  [w-.028,.121,-.03,groove],[w,.152,-.024,finish.wood],
  [w,.152,.025,finish.wood],[w-.016,.136,.036,edge],[w-.03,.12,.02,groove]
 ],at,true)
 pad.sweep(outline,[
  [w-.024,.127,-.025,finish.cloth,.7],[w-.024,.127,.027,finish.welt],
  [w-.032,.119,.039,finish.cloth,.81],[w-.06,.088,.05,finish.cloth,1.16]
 ],at)
}

function arms({frame,pad,finish,half},s){
 const x=s*(half-.045),at=(u,v,d)=>[x+u,.73+v+.11*(.85-d),d]
 const post=(u,v,y)=>[x+u,y,.822-.037*Math.sin((y-.5)*pi/.24)-v]
 frame.sweep(circle(6),[
  [.027,.028,.434,finish.wood],[.017,.02,.577,gold],
  [.023,.021,.664,finish.wood],[.037,.033,.706,edge],[.032,.032,.748,gold]
 ],post)
 frame.sweep(circle(6),[
  [.023,.024,.339,finish.wood],[.022,.019,.743,finish.wood],
  [.034,.031,.838,gold],[.021,.02,.874,edge]
 ],at)
 if(finish.oval)pad.sweep(circle(6),[
  [.02,.012,.481,finish.welt],[.042,.026,.509,finish.cloth],
  [.042,.026,.729,finish.cloth],[.025,.012,.756,finish.welt]
 ],(u,v,d)=>at(u,v+.029,d))
}

function supports(model,s){
 const {frame,finish,half,sofa}=model
 const x=s*(half-.063)
 foot(frame,finish.wood,x,true)
 foot(frame,finish.wood,x,false)
 if(sofa)foot(frame,finish.wood,x/3,true)
 const end=finish.oval&&!sofa ? .86:1.04
 frame.sweep(circle(6),[
  [.025,.024,.401,gold],[.018,.021,.64,finish.wood],
  [.025,.026,.77,edge],[.022,.022,end,finish.wood]
 ],(u,v,y)=>[x+u,y,.397-.14*(y-.52)-v])
 if(finish.oval||sofa)arms(model,s)
}

function build(width,finish){
 const model={frame:surface(),pad:surface(),half:width/2,sofa:width>1,finish}
 seat(model)
 for(const s of sides)supports(model,s)
 if(finish.oval){
  if(model.sofa){
   const wing=(model.half-.042-.283)/2
   for(const s of sides)panel(model,s*(.283+wing),wing)
  }
  medallion(model,model.sofa ? .325:width/2-.046,.36)
 }
 else{
  const span=width-.084,n=model.sofa?3:1
  for(let j=0;j<n;j++){
   const x=span*((j+.5)/n-.5)
   panel(model,x,span/(2*n)+.001)
   carving(model.frame,x,1.064,.36,.78)
  }
 }
 return [model.frame.finish(),model.pad.finish()]
}

// Fløjlsgemakket: front and rear bows tied by a common pivot.
function velvetStool(){
 const frame=surface(),pad=surface(),outline=cushionCorners()
 const at=(x,v,y)=>[x,y,.537-v]
 frame.sweep(outline,[
  [.278,.201,.374,groove],[.308,.227,.39,gold],[.315,.232,.406,edge],
  [.305,.225,.418,gold]
 ],at)
 const red=0x86122c
 pad.sweep(outline,[
  [.301,.222,.412,red,.55],[.315,.231,.42,red,.8],[.319,.235,.455,red],
  [.32,.236,.464,0xefaf76],[.315,.232,.471,red],[.265,.193,.504,red,1.22],
  [.15,.105,.517,red]
 ],at)
 const axle=(x,y,d)=>[x,.202+y,d]
 frame.sweep(circle(12),[
  [.029,.029,.317,edge],[.042,.042,.334,gold],[.042,.042,.38,groove],
  [.024,.024,.4,gold],[.024,.024,.674,gold],[.042,.042,.694,groove],
  [.042,.042,.74,gold],[.029,.029,.757,edge]
 ],axle)
 // Each bow is a stack of horizontal sections, widening into the
 // pivot and narrowing to a flat shoe on the parquet.
 const sections=[
  [.024,.027,.012,.235],[.028,.03,.032,.232],[.024,.027,.078,.213],
  [.028,.026,.124,.179],[.042,.027,.163,.119],[.068,.027,.201,.068],
  [.046,.027,.241,.114],[.032,.029,.28,.173],[.033,.031,.331,.206],
  [.04,.033,.39,.218]
 ]
 const rails=sections.map(([w,h],i)=>[w,h,i,i===1?edge:gold])
 for(const d of [.365,.709])for(const s of sides){
  frame.sweep(outline,rails,(x,v,i)=>[s*sections[i][3]+x,sections[i][2],d-v])
 }
 return [frame.finish(),pad.finish()]
}

export function salonSeats(){
 const models=new Map()
 const frame=new T.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.36})
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
 return function draw(shape,u,style,width){
  const key=style+width
  if(!models.has(key))models.set(key,style==='stool'?velvetStool():build(width,suites[style]))
  const [trim,padding]=models.get(key)
  shape(trim,frame,u,0,0,1,1,1)
  shape(padding,cloth,u,0,0,1,1,1)
 }
}
