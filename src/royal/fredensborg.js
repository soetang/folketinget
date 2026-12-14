import * as T from 'three'
import {royalFloor} from './plan.js'

const sides=[-1,1]

function basket(board,x,z,w,h,seed){
 const oak=[0xbc8557,0xb47949,0xc08652,0xa96e46,0xca915e,0xb87e50,0xba8251]
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const l=x+i*w/2,t=z+j*h/2
  for(let k=0;k<3;k++){
   const tint=oak[(seed*3+i*5+j*4+k*2)%oak.length]
   if(i===j)board(l,t+k*h/6,w/2,h/6,tint)
   else board(l+k*w/6,t,w/6,h/2,tint)
  }
 }
}

function inset(index){
 return index===0?0:.06
}

// 7.46 x 11.86 between skirtings. Run the long rails through the joints.
function fields(board){
 for(const s of sides){
  board(s*3.65-.08,-5.93,.16,11.86,0x59311f)
  board(-3.57,s*5.85-.08,7.14,.16,0x59311f)
 }
 const dx=7.14/5,dz=11.54/8,dark=0x734127
 for(let i=0;i<5;i++){
  const l=-3.57+i*dx
  if(i)board(l-.06,-5.77,.12,11.54,dark)
  const start=l+inset(i),end=l+dx-inset(4-i)
  for(let j=0;j<8;j++){
   const t=-5.77+j*dz
   if(j)board(start,t-.06,end-start,.12,dark)
   basket(board,start,t+inset(j),end-start,dz-inset(j)-inset(7-j),i+5*j)
  }
 }
}

// Offset depth rather than raising the walking surface at either opening.
export function parquetFields({g,timber},x){
 const xyz=[],uv=[],rgb=[],indices=[],color=new T.Color()
 fields((l,t,w,h,tint)=>{
  const n=xyz.length/3,shift=n*.173
  color.setHex(tint)
  for(const [u,v] of [[0,0],[0,h],[w,h],[w,0]]){
   xyz.push(l+u,0,t+v)
   uv.push(shift+(w>h?v:u),shift*.37+(w>h?u:v))
   rgb.push(color.r,color.g,color.b)
  }
  indices.push(n,n+1,n+2,n,n+2,n+3)
 })
 const material=new T.MeshStandardMaterial({map:timber.chamberFinish.oak.map,vertexColors:true,
  roughness:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 g.obj(g.texturedTriangles(xyz,uv,indices,rgb),material,x,royalFloor,-71.55,1,1,1)
}

// The console portrait alone has a raised centre above square shoulders.
export function consolePortrait({box,gold,shape,g,pics},u){
 const path=[[.997,0],[.997,3.35]]
 for(let i=0;i<=16;i++){
  const t=i/8-1
  path.push([-.59*t,3.63-.28*t*t])
 }
 path.push([-.997,3.35],[-.997,0],[.997,0])
 const xyz=[0,1.815,0],uv=[.5,.5],indices=[]
 for(const [i,[x,y]] of path.entries()){
  xyz.push(x,y,0);uv.push(.5+x/1.994,y/3.63)
  if(!i)continue
  indices.push(0,i,i+1)
  const [a,b]=path[i-1],r=Math.atan2(y-b,x-a),length=Math.hypot(x-a,y-b)
  box(gold,u+(x+a)/2,1.735+(y+b)/2,.2,length+.044,.082,.06,r)
 }
 shape(g.texturedTriangles(xyz,uv,indices),pics[9],u,1.735,.15,1,1,1)
}

export function consoleCarving({box,shape,ball,gold},u){
 for(const s of sides){
  for(let i=0;i<9;i++){
   const a=Math.PI*i/8
   shape(ball,gold,u+s*(.08+i*.086),.8-.105*Math.sin(a),.842,.058,.044,.027)
  }
  box(gold,u+s*.38,.166,.78,.79,.032,.039,.08*s)
 }
 shape(ball,gold,u,.247,.78,.084,.093,.084)
 shape(ball,gold,u,.79,.852,.092,.084,.044)
}

// Seat the frieze on the existing casing (shell crown ends at 3.84).
export function salonLintel({box,shape,ball,gold}){
 box(0xb7aa96,0,4.072,.17,2.88,.464,.096)
 for(const s of sides){
  box(gold,s*1.35,4.072,.24,.082,.464,.058)
  box(gold,0,4.072+s*.173,.227,2.69,.026,.028)
 }
 box(0xe6d7bd,0,4.331,.235,3.04,.074,.25)
 box(gold,0,4.295,.31,3,.023,.081)
 shape(ball,gold,0,4.072,.234,.223,.223,.048)
 shape(ball,0x948571,0,4.072,.257,.191,.191,.047)
 shape(ball,gold,0,4.072,.278,.154,.154,.045)
 shape(ball,0xdbcab0,0,4.072,.296,.136,.136,.041)
}