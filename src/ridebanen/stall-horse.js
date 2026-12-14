import * as T from 'three'
import {planted,reach} from './drinking.js'

// Body, mane and leg points. Mature greys retain dark skin at the muzzle.
const greys=[
 [0xf3efe4,0xcac1ae,0x928981],
 [0xdadbd9,0x888681,0x625e60],
 [0xe8e5de,0xb4a897,0x79736e],
 [0xf0f0eb,0xbababa,0x858285],
 [0xe1ded6,0x9e9689,0x716963]
]
// Shoulder flexion, poll flexion, glance, trailing hoof offset, tail drift.
const stance=[
 [.04,-.16,.11,4,-5],
 [.22,-.18,-.16,-5,3],
 [.12,-.11,.03,2,6],
 [.29,-.23,-.07,6,-3]
]

function settle(frame,pose,turn,step,drift){
 const smooth=T.MathUtils.smoothstep
 for(let j=0;j<pose.length;j+=3){
  const x=frame[j],y=frame[j+1],z=frame[j+2]
  if(z>18){
   // Turn about the neck base, carrying eyes, mane and nostrils rigidly.
   const a=turn*smooth(z,18,85)*smooth(y,85,110),d=pose[j+2]-28
   pose[j]=x*Math.cos(a)+d*Math.sin(a)
   pose[j+2]=28+d*Math.cos(a)-x*Math.sin(a)
  }else if(z< -105&&y>96){
   pose[j]+=drift*smooth(-z,105,185)
  }else if(z< -25){
   pose[j+2]+=step*(2*smooth(x,-6,6)-1)*(1-smooth(y,15,85))
  }
 }
}

// Passed to populateHerd's optional onStallHorses after the shared GLB loads.
// Each call gives a new static mesh. Geometry is in metres, origin on bedding
// below the barrel, +Y up, +Z towards feed. Place under the indoor layer.
// Variants repeat every 20; repeated meshes share geometry and material.
export function stallHorseFactory({frames,horn,triangles,uv,coat,markings}){
 const rest=planted(frames,horn),cache=new Map()
 return function makeStallHorse({feeding=false,variant=0}={}){
  const i=variant%stance.length,k=variant%greys.length
  const key=(feeding?greys.length:0)+k+i*greys.length*2
  if(!cache.has(key)){
   const [bend,nod,turn,step,drift]=stance[i]
   const {pose}=feeding?reach(rest,.93+.025*i,-.64):reach(rest,bend,nod)
   settle(rest,pose,turn,step,drift)
   const g=new T.BufferGeometry()
   g.setIndex(triangles)
   g.setAttribute('position',new T.BufferAttribute(pose,3))
   g.setAttribute('uv',uv)
   g.setAttribute('color',markings(0,greys[k]))
   g.scale(.0116,.0116,.0116)
   g.computeVertexNormals()
   cache.set(key,g)
  }
  const horse=new T.Mesh(cache.get(key),coat)
  horse.receiveShadow=true
  return horse
 }
}
