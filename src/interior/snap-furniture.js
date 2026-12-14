import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const P=Math.PI
const sides=[-1,1]

// Bake the small parts once. Each chair or centrepiece takes one instance,
// with colour changes across the parts rather than separate material batches.
function tinted(g,tone,x,y,z){
 const c=new T.Color(tone),rgb=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,c.r,c.g,c.b)
 g.setAttribute('color',rgb)
 return g.translate(x,y,z)
}

// The back faces +Z. One continuous bent strip on either side runs from
// the seat front down to the floor, around the heel and up to the crest.
function runner(){
 // Outer and inner edges of the strip, in (z,y).
 const path=[
  [-.211,.44,-.187,.44],[-.211,.033,-.187,.036],
  [-.201,.010,-.183,.027],[-.178,0,-.175,.024],
  [.185,0,.181,.024],[.208,.010,.190,.028],
  [.218,.033,.194,.036],[.195,.45,.171,.45],
  [.211,.62,.187,.62],[.251,.86,.227,.86]
 ]
 const g=new T.BoxGeometry(.034,1,1,1,path.length-1,1)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const row=path[Math.round((p.getY(i)+.5)*(path.length-1))]
  const k=p.getZ(i)>0?0:2
  p.setXYZ(i,p.getX(i),row[k+1],row[k])
 }
 g.computeVertexNormals()
 return g
}

// The leather wraps under the rim; the top sinks slightly towards the
// middle. Use a single indexed shell, including the welt at the seam.
function leather(){
 const rings=[[.96,.435],[1,.441],[1,.447],[.992,.449],[1,.451],[.965,.461],[.79,.468],[.36,.463]]
 const g=new T.CylinderGeometry(1,1,1,16,rings.length-1)
 const p=g.attributes.position
 const corner=t=>Math.sign(t)*Math.pow(Math.abs(t),.32)
 for(let i=0;i<p.count;i++){
  const [r,h]=rings[Math.round((p.getY(i)+.5)*(rings.length-1))]
  const x=p.getX(i),z=p.getZ(i)
  p.setXYZ(i,.201*r*corner(x),h,.205*r*corner(z))
 }
 g.computeVertexNormals()
 return tinted(g,0x332c31,0,0,-.009)
}

// Slats bow away from the sitter and dip at the spine. The two long
// arrises catch light above the dark gaps, even at dining-room distance.
function slat(j){
 const h=j?.031:.065,y=j?.545+j*.037:.514
 const g=new T.BoxGeometry(.404,h,.014,4)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/.202,bow=1-u*u
  p.setZ(i,p.getZ(i)+.186+.15*(y+p.getY(i)-.52)+.045*bow)
  p.setY(i,p.getY(i)-.012*bow)
 }
 g.computeVertexNormals()
 tinted(g,j%2?0xc5793d:0xbe7035,0,y,0)
 const rgb=g.attributes.color
 for(let i=0;i<p.count;i++){
  const gain=(p.getY(i)>y-.012?1.15:.72)*(1-.18*(p.getX(i)/.202)**4)
  rgb.setXYZ(i,rgb.getX(i)*gain,rgb.getY(i)*gain,rgb.getZ(i)*gain)
 }
 return g
}

export function diningChair(){
 const parts=[],strip=runner()
 for(const s of sides)parts.push(tinted(strip.clone(),0xb96c35,s*.214,0,0))
 parts.push(tinted(new T.BoxGeometry(.414,.027,.419),0xad5a27,0,.421,-.009))
 parts.push(leather())
 for(let j=0;j<=8;j++)parts.push(slat(j))
 return mergeGeometries(parts)
}
function condiments(){
 const parts=[tinted(new T.BoxGeometry(.176,.009,.106),0xfff9eb,0,.0045,0)]
 for(const s of sides){
  const tone=s<0?0xe9c999:0xb57945
  parts.push(tinted(new T.CylinderGeometry(.019,.026,.067,8),tone,s*.048,.0425,0))
  parts.push(tinted(new T.CylinderGeometry(.021,.026,.023,8),0xd6ac74,s*.048,.0875,0))
 }
 parts.push(tinted(new T.BoxGeometry(.032,.046,.048),0xf7f1df,0,.032,0))
 for(const s of sides)parts.push(tinted(new T.BoxGeometry(.004,.033,.036).rotateZ(-s*.18),0xfffcf4,s*.009,.069,0))
 return mergeGeometries(parts)
}

function lilies(){
 const parts=[tinted(new T.CylinderGeometry(.039,.039,.008,12),0xa2c8bc,0,.004,0)]
 // Three divergent stems; six pointed petals per bloom.
 for(let i=0;i<3;i++){
  const a=i*2*P/3,r=i===0 ? .025 : .063,h=i===0 ? .318 : .272
  const x=r*Math.sin(a),z=r*Math.cos(a)
  const stem=new T.CylinderGeometry(.003,.003,Math.hypot(r,h-.13),4)
  stem.rotateX(Math.atan2(r,h-.13)).rotateY(a)
  parts.push(tinted(stem,0x538632,x/2,(h+.13)/2,z/2))
  const leaf=new T.ConeGeometry(.014,.093,4).rotateX(.99).rotateY(a)
  parts.push(tinted(leaf,0x548638,.055*Math.sin(a),.218,.055*Math.cos(a)))
  for(let j=0;j<6;j++){
   const b=a+j*P/3,tilt=j%2 ? .87 : 1.42
   const petal=new T.ConeGeometry(.019,.057,4).translate(0,.026,0)
   petal.rotateX(tilt).rotateY(b).rotateX(.45).rotateY(a)
   parts.push(tinted(petal,j%2?0xffad29:0xf66317,x,h,z))
  }
  parts.push(tinted(new T.ConeGeometry(.012,.035,5),0xffda57,x,h+.013,z))
 }
 for(const s of sides){
  const stalk=new T.CylinderGeometry(.003,.003,.138,4).rotateZ(s*.095)
  parts.push(tinted(stalk,0x587831,-s*.006,.072,0))
 }
 return mergeGeometries(parts)
}

// The two narrow contact strips follow the sleds even on rotated settings.
export function chairContacts({shadow,face,shade},x,y,z,a,offset=0){
 const c=Math.cos(a),s=Math.sin(a)
 x+=s*offset
 z+=c*offset
 shadow(x,z,.78,.78,y+.003)
 for(const side of sides)
  face(shade,x+c*side*.214,y+.004,z-s*side*.214,.115,.61,a,-P/2)
}

// Broad, soft reflection of the bright window wall on waxed surfaces.
export function windowSheen(paint){
 const map=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fffaef38')
  g.addColorStop(.55,'#fff8ea19')
  g.addColorStop(1,'#fff8ea00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}

export function snapFurniture(geometry,timber){
 const {obj,cube,face,shade,shadow}=geometry
 const sheen=windowSheen(geometry.paint)
 const honey=timber.panelFinish(0xca793a,.31)
 const grey=new T.MeshStandardMaterial({color:0x83827d,roughness:.48,metalness:.23})
 const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.42})
 const glass=new T.MeshStandardMaterial({color:0xb6ebe8,transparent:true,opacity:.36,
  roughness:.15,depthWrite:false,side:T.DoubleSide})
 const chair=diningChair(),tray=condiments(),flowers=lilies()
 const vase=new T.CylinderGeometry(.033,.039,.18,12,1,true)
 const disk=new T.CylinderGeometry(1,1,1,36),post=new T.CylinderGeometry(1,1,1,10)

 function rectangle(place,seats,contact){
  const half=seats===6 ? 1.06 : .76
  contact(0,0,half*2+.4,1.6)
  place(cube,honey,0,.723,0,half*2,.034,.84)
  for(const sign of sides){
   const leg=sign*(half-.105)
   place(post,grey,leg,.365,0,.041,.682,.041)
   place(cube,grey,leg,.013,0,.065,.026,.714)
   contact(leg,0,.19,.99)
   for(let i=0;i<seats/2;i++){
    const u=(i-(seats/2-1)/2)*.62
    place(chair,satin,u,0,sign*.635,1,1,1,sign<0?P:0)
   }
  }
 }

 return function table(x,y,z,yaw,seats,round=false){
  const c=Math.cos(yaw),s=Math.sin(yaw),six=seats===6
  function place(g,m,u,h,v,w=1,b=1,d=1,a=0){
   const px=x+c*u+s*v,pz=z-s*u+c*v
   obj(g,m,px,y+h,pz,w,b,d,yaw+a)
   if(g===chair)chairContacts(geometry,px,y,pz,yaw+a)
  }
  function contact(u,v,w,d){
   face(shade,x+c*u+s*v,y+.003,z-s*u+c*v,w,d,yaw,-P/2)
  }
  if(round){
   shadow(x,z,1.32,1.32,y+.003)
   place(disk,honey,0,.723,0,.605,.034,.605)
   place(post,grey,0,.364,0,.064,.684,.064)
   place(disk,grey,0,.012,0,.335,.024,.335)
   for(let i=0;i<4;i++){
    const a=i*P/2
    place(chair,satin,.69*Math.sin(a),0,.69*Math.cos(a),1,1,1,a)
   }
  }else{
   rectangle(place,seats,contact)
  }
  const width=round?1.02:six?1.92:1.36
  face(sheen,x+s*.06,y+.741,z+c*.06,width,.71,yaw,-P/2)
  const vaseX=round ? .105 : six ? .81 : .54
  shadow(x+c*vaseX,z-s*vaseX,.17,.17,y+.742)
  place(tray,satin,round?-.105:0,.74,0)
  place(vase,glass,vaseX,.83,0)
  place(flowers,satin,vaseX,.74,0)
 }
}
