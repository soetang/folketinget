// Work along each wall with positive depth pointing into the room.
export function wallParts(box,u,v,r){
  const c=Math.cos(r),s=Math.sin(r)
  return (m,x,y,d,w,h,t,tilt=0)=>box(m,u+c*x+s*d,y,v-s*x+c*d,w,h,t,r,tilt)
}
