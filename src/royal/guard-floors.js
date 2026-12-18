import {innerW} from '../exterior/palace-plan.js'
import * as T from 'three'
import {texturedTriangles,tintedSurface} from '../render/mesh-surface.js'

// Static light on the two floors. The arrival scene has no shadow camera.
// Keep the stone, the seam at the ramp and the light field on one surface.
export function gradedFloor(g,material,xs,zs,height,light){
 const pos=[],rgb=[],uv=[],index=[],n=zs.length
 const u=x=>(x-xs[0])/(xs.at(-1)-xs[0]),v=z=>(zs.at(-1)-z)/(zs.at(-1)-zs[0])
 for(const [i,x] of xs.entries())for(const [j,z] of zs.entries()){
  const a=pos.length/3
  pos.push(x,height(x,z),z)
  uv.push(u(x),v(z))
  rgb.push(...light(x,z))
  if(i&&j)index.push(a-n-1,a-n,a-1,a-n,a,a-1)
 }
 material.vertexColors=true
 g.obj(texturedTriangles(pos,uv,index,rgb),material,0,0,0,1,1,1)
}

export function aisleLight(x,z){
 // DKS cross-axis: cool light is strongest at the window feet. The
 // central run recedes into warm shade below the successive capitals.
 const east=Math.exp(-((x+35.5)**2)/16),west=Math.exp(-((x+49.5)**2)/14)
 const sun=east*(.66+.23*Math.cos((z+38)*1.2))+west*(z< -47?.56:.25)
 const k=.52+.08*Math.cos((z+38)*Math.PI/3)
 return [k+.71*sun,k*.95+.87*sun,k*.89+sun]
}

export function passageStone(g,street,kerb){
 const road=x=>street-(street-.108)*Math.max(0,x-innerW+3.5)/3.5
 const xs=[-54.5,-52.25,-51.8,-49.8,-47.4,-45,-42.5,-40,innerW-3.5,-37.6,-35.96,innerW]
 const zs=[-28.1,-26,-25.87,-25.55,-24.5,-23.45,-23.13,-23,-20.9]
 const m=g.surface('cobblestone_floor_01',(54.5+innerW)/2.5,3,0xabb9c8)
 gradedFloor(g,m,xs,zs,road,(x,z)=>{
  const side=Math.abs(z+24.5)
  const court=Math.exp(-(x+54.5)/5.5)
  const k=(.38+.76*court+.14*Math.exp((x-innerW)/2))*(1-.59*Math.min(1,Math.max(0,(side-1.03)/.47)))
  return [k,k*(.95+.08*court),k*(.92+.19*court)]
 })
 const pos=[],rgb=[],index=[]
 // Guide p.12: the lip turns back into the jamb, with a bright eased
 // edge over a darker riser. Keep the 4 m stair mouth entirely clear.
 function marginPath(from,to){
  const path=[]
  if(from===-52.25){
   for(let i=0;i<8;i++){
    const a=i*Math.PI/16
    path.push([from+.15*(1-Math.cos(a)),1.5+.15*(1-Math.sin(a))])
   }
   from+=.15
  }
  path.push([from,1.5])
  for(const x of xs)if(x>from&&x<to)path.push([x,1.5])
  path.push([to,1.5])
  return path
 }
 function ledge(side,from,to){
  const outer=side>0?3.4:3.3
  const path=marginPath(from,to)
  for(const [i,[x,d]] of path.entries()){
   const edge=[[d,-.005,.21],[d,kerb-.027,.35],[d+.012,kerb-.008,.75],
    [d+.029,kerb,.96],[d+.046,kerb,.58],[d+.29,kerb,.47],[d+.303,kerb,.23],[outer,kerb,.31]]
   const n=edge.length
   for(const [j,[w,y,k]] of edge.entries()){
    const a=pos.length/3,l=k*(.63+.49*Math.exp(-(x+52.25)/5))
    pos.push(x,road(x)+y,-24.5+side*w)
    rgb.push(l,l*.975,l*.94)
    if(i&&j){
     const u=side>0?a-n:a-1,v=side>0?a-1:a-n
     index.push(a-n-1,u,v,u,a,v)
    }
   }
  }
 }
 function closeEnd(x,d,outer,sign){
  const i=pos.length/3
  for(const [z,y] of [[d,0],[outer,0],[outer,kerb],[d+.029,kerb]]){
   pos.push(x,street+y,-24.5-z)
   rgb.push(.18,.17,.16)
  }
  if(sign>0)index.push(i,i+1,i+2,i,i+2,i+3)
  else index.push(i,i+2,i+1,i,i+3,i+2)
 }
 ledge(1,-52.25,innerW-.34)
 ledge(-1,-52.25,-44.5)
 ledge(-1,-40.5,innerW-.34)
 closeEnd(-44.5,1.5,3.3,1)
 closeEnd(-40.5,1.5,3.3,-1)
 const stone=new T.MeshStandardMaterial({color:0xb5ab9e,vertexColors:true,roughness:.82})
 g.obj(tintedSurface(pos,rgb,index),stone,0,0,0,1,1,1)
}
