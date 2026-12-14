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

function behind(f,a,b,left,right,bottom,top){
 const near=f.sign===1?a:-b
 if(near<f.depth)return false
 const far=f.sign===1?b:-a
 return within(left,right,f.l,f.r,near,far)&&within(bottom,top,f.b,f.t,near,far)
}

export function palaceCover(){
 const faces=[]
 let count=0,x,y,z
 function add(swapped,eye,u,a,b,left,right,bottom,top){
  const sign=eye<a?1:-1,w=sign===1?a+.05:b-.05
  const depth=sign*(w-eye)
  if(depth<1.6)return
  const f=faces[count]??={}
  count++
  f.swap=swapped;f.sign=sign;f.depth=depth+.5
  f.l=(left+.1-u)/depth
  f.r=(right-.1-u)/depth
  f.b=(bottom+.1-y)/depth
  f.t=(top-.1-y)/depth
 }
 function update(p,near=.095){
  count=0
  if(near>.1)return
  x=p.x;y=p.y;z=p.z
  for(const [a,b,l,h,v,t] of backings){
   add(false,x,z,a,b,l,h,v,t)
   add(true,z,x,l,h,a,b,v,t)
  }
 }
 function hides({min,max}){
  const west=min.x-x,east=max.x-x,north=min.z-z,south=max.z-z
  for(let i=0;i<count;i++){
   const f=faces[i]
   if(f.swap?behind(f,north,south,west,east,min.y-y,max.y-y):
     behind(f,west,east,north,south,min.y-y,max.y-y))return true
  }
  return false
 }
 return {update,hides}
}
