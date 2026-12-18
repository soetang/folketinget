import {outerW,royalZ} from '../exterior/palace-plan.js'
import * as T from 'three'
import {texturedTriangles} from '../render/mesh-surface.js'
import {rodBuilder} from '../render/rod.js'

// u along the frontage, v west from the wall. Both returns meet the
// inner corners of the statue plinths, 1.12 m apart front to back.
// Keep the fitted inner wicket on westAxis. royalZ locates the street doorway.
export const westAxis=-24.5
export const threshold=.65
const wall=outerW,span=6.19,bend=3.45
const inner=7.16-bend,outer=inner-1.12,neck=span-inner,back=4.24
const toe=10.52,sag=toe-7.16,radius=(span**2+sag**2)/(2*sag)
const centre=toe-radius

// Circular courses fade out at the edge of the apron, including its sides.
function grade(u,v){
  const run=Math.hypot(u,Math.max(0,v-centre))
  return threshold*T.MathUtils.clamp((radius-run)/(radius-neck),0,1)
}

export function westHeight(x,z){
  const u=Math.abs(z-royalZ),v=wall-x
  if(v<0||v>toe||u>span)return 0
  if(Math.hypot(span-u,Math.max(0,v-bend))<inner)return 0
  return grade(u,v)
}

export function westKerbOpen(x,z){
  const u=Math.abs(z-royalZ),v=wall-x
  if(v<bend||v>bend+inner+.3||u>span)return true
  // Offset the circular inside edge by a shoulder. The outside ellipse
  // uses its shorter semi-westAxis to keep at least the same clearance.
  const du=span-u,dv=v-bend
  if(Math.hypot(du,dv)>=inner+.3)return true
  return Math.hypot(du/(span-back),dv/outer)<=1-.3/(span-back)
}

export function buildWestApproach(geometry,facades,block){
  const {obj,iron}=geometry
  const rod=rodBuilder(obj,6)
  const glass=new T.MeshStandardMaterial({color:0xc2bda5,emissive:0x28251c,roughness:.27})
  const ring=new T.TorusGeometry(.051,.012,6,12)
  apron(geometry,facades)
  for(const s of [-1,1]){
    kerb(obj,facades,s)
    lampSeat(geometry,facades,block,s)
    const point=(u,y,v)=>[wall-3.4-v,y,royalZ+s*3.32+u]
    lattice(rod,iron,point)
    lantern(geometry,glass,ring,point)
  }
}

// The cap projects over the falling kerb; run the foot back to the
// wall so there is no blind slot behind the lamp.
function lampSeat({box},{stones},block,s){
  const z=royalZ+s*(neck+back)/2,width=back-neck
  const x=wall-(bend+.4)/2
  box(stones[0],x,.3,z,bend-.4,.6,width)
  block(x,z,bend-.4,width)
  box(stones[8],wall-2.56,.816,z,2.32,.432,width-.1)
}

// Indexed strips share their longitudinal edges; split at the sharp
// arrises of the kerb. The cobbles use metres rather than stretched UVs.
function sheet(obj,material,rows,cols,point,reverse=false){
  const pos=[],uv=[],indices=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const [u,y,v,a,b]=point(i,j)
    pos.push(-v,y,u)
    uv.push(a,b)
    if(!i||!j)continue
    const d=j*(cols+1)+i,c=d-1,b0=d-cols-1,a0=b0-1
    if(reverse)indices.push(a0,b0,c,b0,d,c)
    else indices.push(a0,c,b0,b0,c,d)
  }
  obj(texturedTriangles(pos,uv,indices),material,wall,0,royalZ,1,1,1)
}

function apron({obj,surface},{stones}){
  const setts=surface('cobblestone_floor_01',.36,.32,0xc0bcc0)
  const steps=32,n=24
  function paving(i,j){
    const t=Math.max(0,j-1)/steps,a=t*Math.PI/2,f=i/n
    const u=f*(span-inner*Math.cos(a))
    const edge=centre+Math.sqrt(radius**2-(f*span)**2)
    const v=j===0?1.4:bend+inner*Math.sin(a)+t*(edge-7.16)
    // Keep the last course just proud of the level court flags.
    return [u,Math.max(.009,grade(u,v)),v,u,v]
  }
  sheet(obj,setts,steps,2*(n-2),(i,j)=>paving(i-n+2,j))
  for(const s of [-1,1]){
    sheet(obj,stones[0],steps,2,(i,j)=>paving(s*(n-2+i),j),s<0)
  }
  sheet(obj,stones[0],1,2*n,(i,j)=>paving(i-n,steps+j))
}

function kerb(obj,{stones},s){
  const n=32
  function course(i,j){
    const a=j*Math.PI/(2*n),u=span-inner*Math.cos(a),v=bend+inner*Math.sin(a)
    const y=grade(u,v)+.212
    const x=i<2?u:span-(span-back)*Math.cos(a)
    const d=i<2?v:bend+outer*Math.sin(a)
    return [s*x,i===0||i===3?0:y,d,j/8,i]
  }
  for(let k=0;k<3;k++)sheet(obj,stones[k===1?0:1],n,1,(i,j)=>course(i+k,j),s<0)
}

function lattice(rod,iron,point){
  for(const s of [-1,1])for(const k of [-1,1]){
    const foot=point(s*.165,1.062,k*.165),top=point(s*.22,2.78,k*.22)
    rod(iron,foot,top,.025)
    rod(iron,foot,point(-s*.22,2.78,k*.22),.014)
    rod(iron,foot,point(s*.22,2.78,-k*.22),.014)
    rod(iron,foot,point(s*.232,1.028,k*.232),.031)
    rod(iron,top,point(s*.233,3.376,k*.233),.027)
  }
}

function lantern({box,square,orb,obj,iron,green},glass,ring,point){
  const at=y=>point(0,y,0)
  for(const [y,w,h] of [[1.168,.4,.054],[2.697,.488,.052],[2.794,.51,.062],
    [2.858,.489,.048],[3.327,.527,.05],[3.39,.613,.064]])box(iron,...at(y),w,h,w)
  for(const s of [-1,1]){
    orb(iron,...point(s*.189,1.809,0),.044,.053,.044)
    orb(iron,...point(0,1.809,s*.189),.044,.053,.044)
  }
  box(glass,...at(3.094),.414,.44,.414)
  square(green,...at(3.498),.595,.16,.122)
  orb(iron,...at(3.599),.066,.045,.066)
  for(let i=0;i<2;i++)obj(ring,iron,...at(3.676),1,1,1,i*Math.PI/2)
  orb(iron,...at(3.754),.021,.052,.021)
}
