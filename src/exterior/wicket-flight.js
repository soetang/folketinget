import * as T from 'three'
import {texturedRelief} from '../render/mesh-surface.js'

// F-detail3s: seven exposed risers, inset behind a short flagged sill.
// Fit their pitch between the existing court level and the pavement.
const count=7,foot=41.22,sill=.035
export function wicketHeight(z,turn,landing){
 const pitch=(foot-turn)/count
 const run=T.MathUtils.clamp((foot-z)/pitch+.5,0,count)
 return (landing-sill)*run/count+sill*(1-T.MathUtils.smoothstep(z,foot,41.64))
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

function section(mesh,z,y,h,d,shade){
 // A short roundover catches the daylight. Unwrap along the tread so
 // the granite flecks keep their scale as they turn down the riser.
 const profile=[[0,-h,.48],[0,-h+.024,.73],[0,-.013,.92],
  [.003,-.005,1.08],[.011,0,1.26],[.026,0,1],[d-.046,0,.92],[d,0,.54]]
 const across=[[-.76,.49],[-.68,.78],[-.43,1],[.43,1],[.68,.78],[.76,.49]]
 for(const [j,[t,v,light]] of profile.entries()){
  for(const [i,[x,gain]] of across.entries()){
   const k=mesh.count,l=k-across.length
   mesh.vertex(x,y+v,z-t,x*1.6,(z-t-v)*1.6,shade*gain*light)
   if(i&&j)mesh.indices.push(l-1,l,k,l-1,k,k-1)
  }
 }
}

export function wicketFlight({obj,box,paint},x,turn,landing){
 const mesh=texturedRelief(.99,.97),stone=granite(paint)
 const h=(landing-sill)/count,d=(foot-turn)/count
 for(let i=0;i<count;i++){
  const shade=.56+.41*Math.abs(i-3)/3
  section(mesh,foot-i*d,sill+(i+1)*h,h,d,shade)
 }
 obj(mesh.finish(),stone,x,0,0,1,1,1)
 const flag=stone.clone()
 flag.vertexColors=false
 box(0x514b44,x,.013,41.43,1.52,.026,.42)
 for(let i=-1;i<=1;i++)box(flag,x+i*.506,.03,41.43,.501,.01,.418)
}