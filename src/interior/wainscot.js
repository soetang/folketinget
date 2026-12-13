// Both the mouldings and the applied fields follow the wall. Positive
// depth points into the room, including on the short returns.
export function wallCourses(box,field,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const X=(u,v)=>x+u*c+v*s,Z=(u,v)=>z-u*s+v*c
  function board(m,u,y,v,w,h,d){
    box(m,X(u,v),y,Z(u,v),w,h,d,yaw)
  }
  function panel(u,y,v,w,h,d){
    field(X(u,v),y,Z(u,v),w,h,d,yaw)
  }
  return {board,panel}
}
