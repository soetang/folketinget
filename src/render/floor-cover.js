// Project the whole batch, not its centre. With positive depths each
// extreme is on one of the two horizontal faces. Bracket thin finishes
// to absorb float rounding; keep a margin around every exposed edge.
export function belowFloor(rects,{min,max},{x,y,z},bottom,top=bottom,inset=0){
 if(y<=top||max.y>=bottom)return false
 const a=(y-bottom)/(y-max.y),b=(y-top)/(y-min.y)
 const l=x+(min.x-x)*(min.x<x?a:b),r=x+(max.x-x)*(max.x>x?a:b)
 const n=z+(min.z-z)*(min.z<z?a:b),s=z+(max.z-z)*(max.z>z?a:b)
 return contained(rects,l,r,n,s,inset)
}

function contained(rects,l,r,n,s,inset){
 for(const rect of rects)
  if(l>rect[0]+inset&&r<rect[1]-inset&&n>rect[2]+inset&&s<rect[3]-inset)return true
 return false
}
