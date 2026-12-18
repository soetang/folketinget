import * as T from 'three'
import {texturedRelief} from '../render/mesh-surface.js'

// F-detail3s: seven exposed risers, inset behind a short flagged sill.
// Fit their pitch between the existing court level and the pavement.
const count=7,foot=36.91,sill=.035
export function wicketHeight(z,turn,landing){
 const pitch=(foot-turn)/count
 const run=T.MathUtils.clamp((foot-z)/pitch+.5,0,count)
 return (landing-sill)*run/count+sill*(1-T.MathUtils.smoothstep(z,foot,37.33))
}

function granite(paint){
 const map=paint(256,256,c=>{
  let seed=561
  const noise=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle='#aca79e';c.fillRect(0,0,256,256)
  for(let i=0;i<32000;i++){
   const r=.55+noise()**5*2
   c.fillStyle=['#251e1a82','#fff8e389','#60595880','#eeddb35a'][i%4]
   c.fillRect(noise()*256,noise()*256,r,r*.79)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.82})
}

// Each course is a solid slab with the same eased edge on both returns.
// Unwrap in metres, not box proportions: the longest riser is over 21 m.
function slab(mesh,x,y,z,w,h,d,shade){
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
 const profile=[[0,-Math.min(y,h+.016),.39],[0,-h+.002,.5],[0,-h*.75,.73],[0,-.013,.92],
  [.003,-.005,1.08],[.011,0,1.26],[.026,0,1]]
 for(let side=0;side<4;side++){
  const [a,b]=corners[side],[c,e]=corners[(side+1)%4]
  for(const [j,[t,v,light]] of profile.entries()){
   const k=mesh.count
   for(const [sx,sz] of [[a,b],[c,e]]){
    const u=x+sx*(w/2-t),q=z+sz*(d/2-t)-Math.max(0,-v-h)
    mesh.vertex(u,y+v,q,(u+(a===c?a*v:0))*1.6,(q+(b===e?b*v:0))*1.6,shade*light)
   }
   if(j)mesh.indices.push(k-2,k-1,k+1,k-2,k+1,k)
  }
 }
 const i=mesh.count
 for(const [a,b] of corners){
  const u=x+a*(w/2-.026),v=z+b*(d/2-.026)
  mesh.vertex(u,y,v,u*1.6,v*1.6,shade)
 }
 mesh.indices.push(i,i+1,i+2,i,i+2,i+3)
}

export function galleryStone({obj,paint}){
 const mesh=texturedRelief(.99,.97),stone=granite(paint)
 return {
  course:(...args)=>slab(mesh,...args),
  finish:()=>obj(mesh.finish(),stone,0,0,0,1,1,1)
 }
}

export function wicketFlight(course,x,turn,landing){
 const h=(landing-sill)/count,d=(foot-turn)/count
 for(let i=0;i<count;i++){
  const shade=.56+.41*Math.abs(i-3)/3
  course(x,sill+(i+1)*h,foot-(i+.5)*d,1.52,h,d,shade)
 }
 for(let i=-1;i<=1;i++)course(x+i*.506,sill,37.12,.506,sill,.42,.98)
}