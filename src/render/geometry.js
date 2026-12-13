import {texturedTriangles} from './mesh-surface.js'
import {skyCanvas} from '../sky.js'
import {textureCanvas} from '../surfaces.js'
import * as T from 'three'

const P=Math.PI

// Three culls the whole batch by one sphere. Bisect expensive groups
// along their widest ground axis, keeping nearby detail together.
function splitDistantInstances(list){
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
 for(const {elements:e} of list){
  x0=Math.min(x0,e[12]);x1=Math.max(x1,e[12])
  z0=Math.min(z0,e[14]);z1=Math.max(z1,e[14])
 }
 if(Math.max(x1-x0,z1-z0)<=32)return
 const x=x1-x0>z1-z0,axis=x?12:14,mid=x?(x0+x1)/2:(z0+z1)/2
 const left=[],right=[]
 for(const v of list)(v.elements[axis]<mid?left:right).push(v)
 return [left,right]
}

export function createGeometry({mobile,painting,out}){
// A flush submits every pending instance to the current scene. Scene builders
// share this target and one deterministic random stream in construction order.
const batch={scene:out,tower:false,seed:218}
const rand=()=>((batch.seed=batch.seed*16807%2147483647)/2147483647)
const cache={},textureSources=new Map()
function tex(n,x=1,y=1){
 // Keep independent repeat/rotation settings but upload each canvas just once.
 if(!textureSources.has(n)){
  const source=n==='sky'?skyCanvas():n.startsWith('art')?painting(Number(n.slice(3))):textureCanvas(n)
  const t=new T.CanvasTexture(source)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=8
  if(!n.includes('nor'))t.colorSpace=T.SRGBColorSpace
  textureSources.set(n,t)
 }
 const texture=textureSources.get(n).clone()
 texture.repeat.set(x,y)
 return texture
}
function mat(c){if(c.isMaterial)return c
return cache[c]??=new T.MeshStandardMaterial(typeof c==='number'?{color:c}:{map:tex(c)})}
function surface(n,x,y,color=0xffffff){return new T.MeshStandardMaterial({map:tex(n+'diff',x,y),normalMap:tex(n+'nor_gl',x,y),color,roughness:.79})}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),plane=new T.PlaneGeometry(),shapes={},batches=new Map(),fixed=new T.Object3D()
const beadSphere=new T.SphereGeometry(1,12,6)
// Opt in only known, static outdoor shapes. Keep the original UV seams,
// tube profiles and axes (the wheel disc is already rotated into XY).
const outdoorRoundLevels=new Map()
function outdoorBallLevel(full,w,h){
 const {radius}=full.parameters
 const error=radius*(1-Math.cos(P/w)*Math.cos(P/(2*h)))
 outdoorRoundLevels.set(full,{far:new T.SphereGeometry(radius,w,h),error})
}
function outdoorRingLevel(full,n){
 const {radius,tube,radialSegments,arc}=full.parameters
 const error=(radius+tube)*(1-Math.cos(arc/(2*n)))
 outdoorRoundLevels.set(full,{far:new T.TorusGeometry(radius,tube,radialSegments,n,arc),error})
}
outdoorBallLevel(sphere,8,6)
outdoorRoundLevels.set(beadSphere,outdoorRoundLevels.get(sphere))
function batchKey(geo,m,z){
 const banded=geo===cube||geo===sphere||geo===beadSphere
 return geo.uuid+m.uuid+(banded?'@'+Math.floor(z/55):'')
}
function obj(geo,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
// Keep all longitudes. Only simplify small beads at least 32 radii
// above the highest outdoor eye level, including the entrance steps.
if(geo===sphere&&batch.scene===out&&Math.max(Math.abs(w),Math.abs(h),Math.abs(d))<=Math.min(.18,(y-4.1)/32))geo=beadSphere
m=mat(m)
const key=batchKey(geo,m,z)
if(!batches.has(key))batches.set(key,{geo,m,ms:[]})
fixed.position.set(x,y,z);fixed.scale.set(w,h,d);fixed.rotation.set(rx,ry,rz,'YXZ');fixed.updateMatrix()
batches.get(key).ms.push(fixed.matrix.clone())}
function flush(){
 for(const {geo,m,ms} of batches.values()){
  const spatial=batch.scene===out&&!batch.tower&&!m.transparent
  const triangles=(geo.index??geo.attributes.position).count/3
  function submit(list){
   if(spatial&&list.length>1&&triangles*list.length>=18000){
    const halves=splitDistantInstances(list)
    if(halves){
     for(const half of halves)submit(half)
     return
    }
   }
   const a=new T.InstancedMesh(geo,m,list.length)
   list.forEach((v,i)=>a.setMatrixAt(i,v))
   a.castShadow=!m.transparent&&!m.isMeshBasicMaterial
   a.receiveShadow=true;a.userData.tower=batch.tower
   batch.scene.add(a)
  }
  submit(ms)
 }
 batches.clear()
}
const box=(...a)=>obj(cube,...a),orb=(...a)=>obj(sphere,...a),face=(m,x,y,z,w,h,r=0,rx=0)=>obj(plane,m,x,y,z,w,h,1,r,rx)
function cyl(m,x,y,z,r,h,t=r,n=16,rot=0){let k=[r,t,n].join();obj(shapes[k]??=new T.CylinderGeometry(t,r,1,n),m,x,y,z,1,h,1,rot)}
function square(m,x,y,z,w,h,t){cyl(m,x,y,z,w*.7071,h,t*.7071,4,P/4)}
function tintedVaultGeometry(positions,normals,colors,indices){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 return g
}
function paint(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'));let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
const shade=new T.MeshBasicMaterial({map:paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
const shadow=(x,z,w,d,y=.045)=>face(shade,x,y,z,w,d,0,-P/2)
const sky=tex('sky')
const sun=lightCourtyards(batch.scene,sky,mobile)
const trim=0x938271,light=0xb6a28d,iron=0x252a28,copper=0x5e4542,green=0x47756b,gold=0xd3a458,dark=0x493935,stone=surface('granite_wall',3,2),tile=surface('granite_tile',2,2)
const wood=surface('wood_table',1,1,0xe3b995)
return {batch,rand,tex,mat,surface,cube,sphere,plane,shapes,outdoorRoundLevels,outdoorBallLevel,
    outdoorRingLevel,obj,flush,box,orb,face,cyl,square,texturedTriangles,tintedVaultGeometry,
    paint,shade,shadow,sky,sun,trim,light,iron,copper,green,gold,dark,stone,tile,wood}
}

function lightCourtyards(scene,sky,mobile){
 sky.mapping=T.EquirectangularReflectionMapping
 scene.background=sky
 scene.backgroundRotation.y=1.6
 scene.fog=new T.FogExp2(0xdedfeb,.0027)
 scene.add(new T.HemisphereLight(0xddeaff,0xffefe3,1.55))
 const sun=new T.DirectionalLight(0xfff5e8,2.25)
 sun.position.set(-70,92,70)
 sun.target.position.set(0,0,45)
 scene.add(sun,sun.target)
 sun.castShadow=true
 sun.shadow.mapSize.set(mobile?1536:3072,mobile?1536:3072)
 sun.shadow.autoUpdate=false
 sun.shadow.needsUpdate=true
 Object.assign(sun.shadow.camera,{left:-88,right:88,top:94,bottom:-78,near:1,far:245})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.017
 sun.shadow.bias=-.00015
 return sun
}
