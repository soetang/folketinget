import * as T from 'three'
import {royalFloor} from './plan.js'

// The white plaster turns continuously from the wall cap to the flat
// field. Mitres follow the depth of each course, including the soffit.
const milk=0xfffbef,pearl=0xefe8d9,putty=0xcfc3af,recess=0xaa9b88
const lip=.69

export function stateCove({point,plaster,h,length,id}){
 const table=id==='table'
 const shoulder=table?.35:.28
 let last
 for(const [d,drop,tint] of [
  [.12,.4],[.18,.39,putty],[.21,.36,milk],[.21,.325,pearl],
  [.24,.32,recess],[shoulder,.31,putty],[shoulder,.26,milk],
  [.4,.246,putty],[.44,.207,pearl],[.46,.163,milk],
  [.51,.16,recess],[.55,.14,pearl],[.55,.094,milk],
  [.61,.09,putty],[.65,.066,milk],[lip,0,pearl]
 ]){
  const pair=[point(d,h-drop,d),point(length-d,h-drop,d)]
  if(last)plaster(tint,...last,pair[1],pair[0])
  last=pair
 }
}

// Paint the small plaster cuts in relief at field scale. Keep the warm
// occlusion beside each white arris rather than outlining the whole room.
function bead(c,w){
 for(const [scale,color] of [[1.68,'#b6a995'],[1.32,'#d7cbb7'],[.82,'#fffdf3']]){
  c.lineWidth=w*scale;c.strokeStyle=color;c.stroke()
 }
}

function leaf(c,x,y,angle,size){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 c.beginPath();c.moveTo(0,0)
 c.bezierCurveTo(.12,-.49,.64,-.34,1,-.19)
 c.bezierCurveTo(.69,-.11,.58,.34,0,0)
 c.fillStyle='#b8aa96';c.fill()
 c.translate(0,-.055);c.fillStyle='#fffdf3';c.fill()
 c.beginPath();c.moveTo(.08,0);c.quadraticCurveTo(.45,-.17,.82,-.18)
 c.strokeStyle='#d5c7b1';c.lineWidth=.048;c.stroke();c.restore()
}

// Scrolls with paired leaves, turned to follow each of the four walls.
function garland(c,length,count){
 const step=length/count
 for(let i=0;i<count;i++){
  c.save();c.translate((i+.5)*step,.367)
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   c.beginPath();c.moveTo(0,.1)
   c.bezierCurveTo(step*.65,-.05,step*.42,-.33,step*.25,-.16)
   c.quadraticCurveTo(step*.17,-.05,step*.31,-.06)
   bead(c,.033)
   leaf(c,.014,.1,-1.03,.31)
   leaf(c,.014,.11,.08,step*.44)
   c.restore()
  }
  c.restore()
 }
}

function border(c,w,h,table){
 garland(c,w,table?4:6)
 c.save();c.transform(0,1,1,0,0,0);c.translate(.72,0)
 garland(c,h-.72,table?11:6);c.restore()
 for(const d of [.65,.76]){
  c.beginPath();c.moveTo(w,d);c.lineTo(d+1.02,d)
  c.bezierCurveTo(d+.43,d,d+.81,d+.81,d,d+1.02)
  c.lineTo(d,h);bead(c,d===.65?.055:.029)
 }
 for(let i=0;i<5;i++)leaf(c,.74,.74,.32+i*.34,.57)
}

function rose(c,r,table){
 const n=table?32:24
 for(const radius of [r+.11,r+.21,r+.76,r+.87]){
  c.beginPath()
  for(let i=0;i<=n*8;i++){
   const a=i*Math.PI/(4*n)
   const d=radius+(radius>r+.5?.089*Math.cos(a*8):0)
   c.lineTo(d*Math.cos(a),d*Math.sin(a))
  }
  c.closePath();bead(c,.052)
 }
 for(let i=0;i<n;i++){
  c.rotate(2*Math.PI/n)
  leaf(c,r+.25,0,-.2,.42)
  leaf(c,r+.25,0,.58,.42)
  leaf(c,r+.29,0,.19,.47)
 }
}

// Taffelsalen has more densely framed fields between the two pendants.
// The salon keeps the pale ground clear beyond the two floral roses.
function field(c,w,h,table){
 c.fillStyle='#f6efdf';c.fillRect(0,0,w,h)
 border(c,w,h,table)
 if(table){
  for(const y of [2.28,2.4,h-.69,h-.56]){
   c.beginPath();c.moveTo(.78,y);c.lineTo(w,y);bead(c,.044)
  }
  for(const y of [1.55,h-.04]){
   for(let i=0;i<8;i++)leaf(c,w,y,1.8+i*.38,.59)
   c.beginPath();c.arc(w,y,.73,Math.PI,2*Math.PI);bead(c,.048)
  }
 }
 c.translate(w,h-(table?4.5:3.56))
 rose(c,1.27*(table?1.53:1.16),table)
}

// Mirror a single quadrant across both axes. The map replaces the field
// all the way to the mitre; no plane is laid over the original ceiling.
export function stateField({x0,x1,z0,z1,id,h},g){
 const w=(x1-x0)/2-lip,d=(z1-z0)/2-lip,table=id==='table'
 const width=table?512:768,height=table?1536:896
 const map=g.paint(width,height,c=>{
  c.scale(width/w,height/d)
  field(c,w,d,table)
 })
 map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,roughness:.89})
 const xyz=[],uv=[],indices=[]
 for(const z of [-1,0,1])for(const x of [-1,0,1]){
  const i=xyz.length/3
  xyz.push(w*x,0,d*z)
  uv.push(1-Math.abs(x),Math.abs(z))
  if(x>-1&&z>-1)indices.push(i-4,i-3,i,i-4,i,i-1)
 }
 g.obj(g.texturedTriangles(xyz,uv,indices),material,(x0+x1)/2,royalFloor+h,(z0+z1)/2,1,1,1)
}
