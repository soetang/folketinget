// Inset sections of opaque backing in exterior/palace.js (courtRange,
// westRangeBacking and the return wings). Never span a door or arch.
// [west, east, north, south, bottom, top] in world coordinates.
export const backings=[
 [53.5,54.5,-50,-25.5,0,25],
 [53.5,54.5,-11.5,9,0,25],
 [-54.5,-31,-50,9,8.08,25]
]
for(const side of [-1,1]){
 const range=(x1,x2,z1,z2,b=0,t=25)=>{
  backings.push([side<0?-x2:x1,side<0?-x1:x2,z1,z2,b,t])
 }
 range(7.5,54.5,-78.5,-50,8.08)
 range(7.5,54.5,-78.5,-77.5,0,8.08)
 range(53.5,54.5,-77.5,-51,0,8.08)
 range(26.5,54.5,9,41)
 range(18.38,26.5,9,26.3,0,22.3)
}

// Each wall casts a cone from the eye. A box must be beyond the
// wall and fully inside all four sides. For a side with positive
// slope, the lower limit is tightest at the far end of the box.
function within(lo,hi,min,max,near,far){
 return lo>min*(min>0?far:near)&&hi<max*(max<0?far:near)
}

// Each direction has the same near and far box coordinates for all
// its walls. Visit nearer walls first and stop beyond the box.
function direction(){
 const faces=[]
 let count=0
 function clear(){count=0}
 function add(depth,l,r,b,t){
  const f=faces[count]??={}
  let i=count++
  while(i&&faces[i-1].depth>depth){
   faces[i]=faces[i-1]
   i--
  }
  faces[i]=f
  f.depth=depth;f.l=l;f.r=r;f.b=b;f.t=t
 }
 function hides(near,far,left,right,bottom,top){
  for(let i=0;i<count;i++){
   const f=faces[i]
   if(near<f.depth)break
   if(within(left,right,f.l,f.r,near,far)&&within(bottom,top,f.b,f.t,near,far))return true
  }
  return false
 }
 return {clear,add,hides}
}

export function palaceCover(){
 const east=direction(),west=direction(),south=direction(),north=direction()
 let x,y,z
 function add(pos,neg,eye,u,a,b,left,right,bottom,top){
  const forward=eye<a
  const depth=forward?a+.05-eye:eye-(b-.05)
  if(depth<1.6)return
  const side=forward?pos:neg
  side.add(depth+.5,(left+.1-u)/depth,(right-.1-u)/depth,(bottom+.1-y)/depth,(top-.1-y)/depth)
 }
 function update(p,near=.095){
  east.clear();west.clear();south.clear();north.clear()
  if(near>.1)return
  x=p.x;y=p.y;z=p.z
  for(const [a,b,l,h,v,t] of backings){
   add(east,west,x,z,a,b,l,h,v,t)
   add(south,north,z,x,l,h,a,b,v,t)
  }
 }
 function hides({min,max}){
  const a=min.x-x,b=max.x-x,l=min.z-z,r=max.z-z,v=min.y-y,t=max.y-y
  return east.hides(a,b,l,r,v,t)||west.hides(-b,-a,l,r,v,t)||
    south.hides(l,r,a,b,v,t)||north.hides(-r,-l,a,b,v,t)
 }
 return {update,hides}
}
