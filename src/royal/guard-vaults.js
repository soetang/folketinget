import * as T from 'three'
import {tintedSurface} from '../render/mesh-surface.js'

const P=Math.PI

// At a bay edge the *higher* barrel continues into the next span. The
// lower envelope would close every arch with a straight curtain of plaster.
// Each patch owns its edge normals, including the crease on the diagonal.
function groins(){
 const pos=[],rgb=[],index=[]
 for(let side=0;side<4;side++){
  const c=Math.cos(side*P/2),s=Math.sin(side*P/2)
  let previous
  for(let i=-9;i<=9;i++){
   const angle=i*P/18,t=Math.sin(angle),r=Math.abs(t),y=Math.cos(angle)
   const start=pos.length/3
   const strip=r===1?[0]:[0,.62,1]
   for(const u of strip){
    const a=r+(1-r)*u
    pos.push(c*a-s*t,y,s*a+c*t)
    const k=(.38+.53*y)*(u===1?.63:1)
    rgb.push(k,.965*k,.92*k)
   }
   if(previous!==undefined)join(previous,start,strip.length)
   previous=start
  }
 }
 return tintedSurface(pos,rgb,index)

 function join(prev,next,n){
  if(next-prev===1)index.push(prev,next+2,next+1,prev,next+1,next)
  else if(n===1)index.push(prev,prev+1,next,prev+1,prev+2,next)
  else for(let j=0;j<2;j++)
   index.push(prev+j,prev+j+1,next+j,prev+j+1,next+j+1,next+j)
 }
}

// Cross section through two projecting beads, a quirk and a deep soffit.
// One continuous elliptical sweep avoids overlapping boxes at the crown.
function archivolt(){
 const pos=[],rgb=[],index=[]
 const lip=[[1,1.03,.86,.75],[.90,.92,1,1.15],
  [.876,.893,1,1.09],[.865,.876,.84,.48],
  [.826,.83,.94,1.08],[.803,.79,.94,.9],[.803,.79,.76,.53]]
 const section=lip.concat(lip.slice().reverse().map(([r,h,z,k])=>[r,h,-z,k]))
 const n=section.length
 for(let i=0;i<=16;i++){
  const t=i*P/16,c=Math.cos(t),s=Math.sin(t)
  for(const [j,[r,h,z,k]] of section.entries()){
   const a=pos.length/3,v=k*(.74+.26*s)
   pos.push(c*r,s*h,z)
   rgb.push(v,v*.972,v*.923)
   if(i&&j)index.push(a-n-1,a-1,a,a-n-1,a,a-n)
  }
 }
 return tintedSurface(pos,rgb,index)
}

export function guardVault(){
 const material=new T.MeshStandardMaterial({color:0xeee7db,vertexColors:true,roughness:.96})
 return {geometry:groins(),material}
}

export function guardCeiling(g,axis,rows){
 const arch=archivolt(),{geometry:bay,material:lime}=guardVault()
 const spring=6.7,rise=1.27
 // The three pairs are fixed by the floor plan. The last arch reads
 // against the mirror, not a second row of supports in the stair route.
 const lanes=[[axis,2.5],[axis-4.9,2.4],[axis+4.9,2.4]]
 for(const [x,r] of lanes){
  for(const z of rows)g.obj(arch,lime,x,spring,z,r,rise,.365)
  const ends=[-30.7,...rows,-61.8]
  for(let i=1;i<ends.length;i++){
   const z=(ends[i-1]+ends[i])/2,d=(ends[i-1]-ends[i])/2
   g.obj(bay,lime,x,spring,z,r,rise,d)
  }
 }
 for(const s of [-1,1]){
  const x=axis+s*2.5
  for(let i=1;i<rows.length;i++){
   const z=(rows[i-1]+rows[i])/2,r=(rows[i-1]-rows[i])/2
   g.obj(arch,lime,x,spring,z,r,rise,.32,P/2)
  }
 }
}
