import * as T from 'three'
import {eastBend,westBend} from './south-plan.js'

const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))
const cross=([x,z,u,v],d)=>[x+(u-x)*d/4,z+(v-z)*d/4]
function along(rows,t){
 const i=Math.min(rows.length-2,Math.max(0,Math.floor(t)))
 return mix(rows[i],rows[i+1],t-i)
}

// Remap all three parts of a bay with the same cross sections. On the
// opposite wing the local pitch runs backwards, preserving face winding.
function vault(parts,side,pitch,sections,a,b){
 return parts.map(([source,m,u])=>{
  const g=source.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const t=.5+side*p.getX(i)/pitch
   const row=along(sections,a+(b-a)*t)
   const [x,z]=cross(row,u-p.getZ(i))
   p.setXYZ(i,side*x,p.getY(i),z)
  }
  g.computeVertexNormals()
  return [g,m]
 })
}

// Offset the eaves at the two adjoining faces, meeting in a mitre.
function offset(line,d){
 return line.map(([x,z],i)=>{
  const [a,b]=line[Math.max(0,i-1)],[c,e]=line[Math.min(line.length-1,i+1)]
  if(i===0)return [x+d,z]
  const l=Math.hypot(e-b,c-a)
  return [x+d*(e-b)/l,z-d*(c-a)/l]
 })
}

export function buildSouthBend(side,kit){
 const {obj,box,shadow,block,station,parts,pitch,spring,courses,
   trim,setts,recess,ashlar,plaster,seam,sheetMetal}=kit
 const {sections,seats,end,street}=side>0?eastBend:westBend
 const front=sections.map(r=>r.slice(0,2)),back=sections.map(r=>r.slice(2))
 const wall=[...back.slice(0,-1),end]
 const plan=(a,b)=>[...a,...b.slice().reverse()]
 const strip=(a,b)=>plan(sections.map(r=>cross(r,a)),sections.map(r=>cross(r,b)))
 function solid(m,line,lo,hi){
  const shape=new T.Shape(line.map(([x,z])=>new T.Vector2(side*x,-z)))
  const g=new T.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false})
  obj(g,m,0,lo,0,1,1,1,0,-Math.PI/2)
 }
 solid(trim,plan(front,back),0,.18)
 const paving=new T.ShapeGeometry(new T.Shape(plan(front,back).map(([x,z])=>new T.Vector2(side*x,-z))))
 obj(paving,setts,0,.182,0,1,1,1,0,-Math.PI/2)
 solid(plaster,strip(1.04,4),6.495,7.145)
 for(const [m,w,y,h] of courses)solid(m,strip(-w,.24+w),y-h/2,y+h/2)
 solid(recess,plan(wall,street),0,7.24)
 solid(plaster,plan(wall,street),7.24,11.455)
 solid(ashlar,plan(offset(wall,-.21),offset(street,.21)),11.455,11.705)
 solid(seam,plan(offset(wall,-.37),offset(street,.37)),11.705,11.86)
 roof()
 barrier(wall)
 barrier(street)
 for(let i=1;i<seats.length;i++)bay(i)
 windows()

 function barrier(line){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i]
   const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5)
   for(let j=0;j<n;j++){
    const [x,z]=mix(a,b,(j+.5)/n)
    block(side*x,z,Math.abs(b[0]-a[0])/n+.08,Math.abs(b[1]-a[1])/n+.08)
   }
  }
 }

 function bay(i){
  const a=seats[i-1],b=seats[i],row=sections[b]
  for(const [g,m] of vault(parts,side,pitch,sections,a,b))obj(g,m,0,spring,0,1,1,1)
  const [x,z]=cross(along(sections,(a+b)/2),-.075)
  box(plaster,side*x,6.37,z,.37,.57,.23)
  const last=i===seats.length-1
  const yaw=last?Math.PI:Math.atan2(-side*(row[2]-row[0]),row[1]-row[3])
  // Carry the foot out under the inner edge of the projecting impost.
  // Centre the terminal boot under the shared spring, leaving both
  // shoulders of the first perpendicular opening clear.
  const projection=last?-.47:.42
  const u=row[0]+side*projection*Math.sin(yaw),v=row[1]+projection*Math.cos(yaw)
  // The boot projects into the arena beyond the slab edge.
  box(trim,side*u,.09,v,1.98,.18,1.58,yaw)
  station(side*u+.61*Math.sin(yaw),v+.61*Math.cos(yaw),yaw).pier(false,false)
  if(!last)box(ashlar,side*row[0]-.78*Math.sin(yaw),3.67,
    row[1]-.78*Math.cos(yaw),2.02,.27,1.12,yaw)
  foot(u,v,yaw)
  shadow(side*u,v,4.6,4.6,.19)
  if(!last){
   respond(row,yaw)
   backDetail(i,a,b)
  }
 }

 // Bound each rotated boot in strips: the full axis-aligned box clips
 // the empty corners beside the inside shoulder.
 function foot(u,v,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw),step=1.94/12
  for(let j=0;j<12;j++){
   const t=(j-5.5)*step
   block(side*u+t*c,v-t*s,Math.abs(step*c)+1.54*Math.abs(s),Math.abs(step*s)+1.54*Math.abs(c))
  }
 }

 function respond([x,z,u,v],yaw){
  const d=Math.hypot(u-x,v-z)
  const [a,b]=mix([x,z],[u,v],1-.13/d)
  station(side*u+4*Math.sin(yaw),v+4*Math.cos(yaw),yaw).backPier(false,d)
  block(side*a,b,.98*Math.abs(Math.cos(yaw))+.47*Math.abs(Math.sin(yaw)),
    .98*Math.abs(Math.sin(yaw))+.47*Math.abs(Math.cos(yaw)))
 }

 function backDetail(i,a,b){
  const t=(a+b)/2
  const [x,z]=along(wall,t),[u,v]=along(wall,t-.45),[w,d]=along(wall,t+.45)
  const yaw=Math.atan2(-side*(d-v),w-u)
  const detail=station(side*x+4*Math.sin(yaw),z+4*Math.cos(yaw),yaw)
  if(i===4)detail.portal()
  else detail.window(4,3.13,2.04,3.36)
 }

 function windows(){
  for(const [line,f] of [[wall,1],[street,-1]]){
   for(let i=0;i<8;i++){
    const t=(i+.5)*(line.length-1)/8
    const [x,z]=along(line,t),[a,b]=along(line,t-.25),[c,d]=along(line,t+.25)
    const yaw=Math.atan2(-side*f*(d-b),f*(c-a))
    const bay=station(side*x,z,yaw)
    bay.window(0,9.85,2.14,2.85)
    if(f<0&&i<7)bay.window(0,4.89,2.08,1.46)
   }
  }
 }

 function roof(){
  const inner=offset(wall,-.37),outer=offset(street,.37)
  const ridge=[[wall[0][0]+4.43,wall[0][1]],[wall[0][0]+4.57,wall[0][1]],[72,158],[74,164],[72,171],
    [68,177],[62,182],[54,186],[46,188]]
  // Triangulate each pitch independently so the two eaves can have
  // different station counts. A hip closes the taper above the quay.
  for(const [x,z] of [ridge[3],ridge[6]]){
   box(ashlar,side*x,14.01,z,1.11,2,1.33)
   box(trim,side*x,14.94,z,1.35,.2,1.53)
  }
  pitchFace(inner,0)
  pitchFace(outer,1)
  surface(ridge.slice(0,3))
  surface([inner.at(-1),outer.at(-1),ridge.at(-1)])
  function pitchFace(line,start){
   // Pair successive eave and ridge stations. Triangulating the entire
   // outline can leave flat patches coincident with the cornice below.
   const crest=[ridge[start],...ridge.slice(2)]
   const points=[...line,...crest],indices=[]
   const dist=([x,z],[u,v])=>(x-u)**2+(z-v)**2
   let i=0,j=0
   while(i<line.length-1||j<crest.length-1){
    const k=line.length+j
    if(j===crest.length-1||i<line.length-1&&dist(line[i+1],crest[j])<dist(line[i],crest[j+1])){
     indices.push(i,i+1,k)
     i++
    }else{
     indices.push(i,k+1,k)
     j++
    }
   }
   if((start===1)===(side===1))indices.reverse()
   surface(points,indices)
  }
  function surface(points,indices){
   const outline=points.map(([x,z])=>new T.Vector2(side*x,-z))
   const g=indices?new T.BufferGeometry().setFromPoints(outline):new T.ShapeGeometry(new T.Shape(outline))
   if(indices){
    g.setIndex(indices)
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length*2),2))
   }
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const high=ridge.some(([x,z])=>Math.hypot(side*x-p.getX(i),z+p.getY(i))<.001)
    if(high)p.setZ(i,1.97)
    g.attributes.uv.setXY(i,p.getX(i)/11,p.getY(i)/11)
   }
   g.computeVertexNormals()
   obj(g,sheetMetal,0,11.86,0,1,1,1,0,-Math.PI/2)
  }
 }
}
