import * as T from 'three'
import {royalFloor} from './plan.js'

// The low stools behind the museum cordon (visitor guide, p.40).
// Fit the lattice to the whole cushion, including the rolled edge.
function damask(c){
 c.fillStyle='#742d29'
 c.fillRect(0,0,256,256)
 for(let row=0;row<=8;row++){
  for(let x=row%2?32:0;x<=256;x+=64){
   c.save()
   c.translate(x,row*32)
   for(let j=0;j<4;j++){
    c.rotate(Math.PI/2)
    c.beginPath()
    c.moveTo(-2,29)
    c.quadraticCurveTo(12,9,29,-2)
    c.strokeStyle='#c8914c'
    c.lineWidth=3
    c.stroke()
    c.beginPath()
    c.ellipse(0,9,3,7,0,0,2*Math.PI)
    c.fillStyle='#d5a255'
    c.fill()
   }
   c.restore()
  }
 }
}

function cushion(){
 const points=[],uv=[],indices=[]
 // Superellipse sections ease from a rounded rectangle to a domed top.
 const ease=v=>Math.sign(v)*Math.pow(Math.abs(v),.47)
 for(const [y,r] of [[.375,.84],[.387,.97],[.406,1],[.441,.955],[.467,.79],[.478,.5],[.481,.19]]){
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,u=ease(Math.cos(a)),v=-ease(Math.sin(a)),k=points.length/3
   points.push(.255*r*u,y,.2205*r*v)
   const scale=(y<.441?1:r)*.496
   uv.push(.5+u*scale,.5+v*scale)
   if(k>=32){
    const j=i===31?k-31:k+1
    indices.push(k-32,j-32,k,k,j-32,j)
   }
  }
 }
 for(let i=1;i<31;i++)indices.push(192,192+i,193+i)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return geometry
}

function underframe(){
 const outline=new T.Shape()
 outline.moveTo(-.21,.39)
 outline.lineTo(.21,.39)
 outline.lineTo(.21,.31)
 outline.bezierCurveTo(.12,.38,.09,.303,0,.303)
 outline.bezierCurveTo(-.09,.303,-.12,.38,-.21,.31)
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:.021,bevelEnabled:false,curveSegments:7})
}

function leg(){
 const stem=new T.LatheGeometry([
  [.018,.01],[.022,.018],[.021,.038],[.013,.064],[.014,.116],[.018,.19],
  [.023,.235],[.031,.277],[.036,.313],[.031,.357],[.029,.392]
 ].map(p=>new T.Vector2(...p)),10)
 const pos=stem.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)
  pos.setZ(i,pos.getZ(i)+.026*Math.cos((y-.3)*19))
 }
 stem.computeVertexNormals()
 return stem
}

export function hallStools(g){
 const pad=cushion(),foot=leg(),apron=underframe()
 const map=g.paint(256,256,damask)
 map.anisotropy=8
 const cloth=new T.MeshStandardMaterial({map,roughness:.88})
 const wood=0x38211c
 return (x,z)=>{
  g.shadow(x,z,.87,.82,royalFloor+.025)
  g.obj(pad,cloth,x,royalFloor,z,1,1,1)
  g.box(wood,x,royalFloor+.375,z,.424,.028,.366)
  for(const s of [-1,1]){
   g.obj(apron,wood,x,royalFloor,z+s*.147,1,1,1,s>0?0:Math.PI)
   g.obj(apron,wood,x+s*.18,royalFloor,z,.84,1,1,s*Math.PI/2)
   for(const t of [-1,1]){
    g.obj(foot,wood,x+s*.19,royalFloor,z+t*.15,1,1,1,Math.atan2(s,t))
   }
  }
 }
}