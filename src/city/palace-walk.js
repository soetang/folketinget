import * as T from 'three'

// RA 94618607: the rectangular way beside the palace opens into a
// wider room, with short, splayed reveals at both ends. Fitted metres.
const sideAxis=17.24
const mouth=.9,room=1.55,head=2.52,ceiling=3.12

export function passageCourse(B,m,u,y,v,w,h,d){
  const edge=sideAxis-mouth
  if(u+w/2<=edge||y-h/2>=head)return B(m,u,y,v,w,h,d)
  const lo=u-w/2,hi=u+w/2,right=sideAxis+mouth
  if(lo<edge)B(m,(lo+edge)/2,y,v,edge-lo,h,d)
  if(hi>right)B(m,(hi+right)/2,y,v,hi-right,h,d)
  if(y+h/2>head){
    const a=Math.max(lo,edge),b=Math.min(hi,right),t=y+h/2-head
    B(m,(a+b)/2,head+t/2,v,b-a,t,d)
  }
}

export function palaceWalk(geometry,facades,block,frame){
  const {box,obj,shadow}=geometry
  const {granite,stones}=facades
  const {cx,cz,r,render,linkBacking}=frame
  const x=cx+sideAxis,left=cx+r,right=cx+19
  const edge=x-room,span=edge-left
  linkBacking(render,-1,left+span/2,6.51,cz,span,13.02,12.5)
  block(left+span/2-.08,cz,span+.16,13.02)
  const width=right-x-room
  box(render,right-width/2,6.51,cz,width,13.02,12.5)
  block(right-width/2,cz,width,13.02)
  box(render,x,(ceiling+13.02)/2,cz,2*room,13.02-ceiling,12.5)
  const cheeks=[]
  for(const s of [-1,1]){
    const z=cz+s*6.25
    box(granite,x,(ceiling+head)/2,z-s*.78,2*room,ceiling-head,1.56)
    box(granite,x,0,z,2*mouth,.046,.52)
    for(const k of [-1,1]){
      const cheek=new T.Shape()
      cheek.moveTo(k*room,s*6.25)
      cheek.lineTo(k*mouth,s*6.25)
      cheek.lineTo(k*mouth,s*5.77)
      cheek.lineTo(k*1.17,s*4.69)
      cheek.lineTo(k*room,s*4.69)
      cheek.closePath()
      cheeks.push(cheek)
      block(x+k*(room+mouth)/2,z-s*.78,room-mouth,1.56)
    }
  }
  obj(new T.ExtrudeGeometry(cheeks,{depth:head,bevelEnabled:false}),granite,x,0,cz,1,1,1,0,-Math.PI/2)
  const pitch=11.98/16
  for(let i=0;i<16;i++){
    const z=cz+(i-7.5)*pitch
    for(const k of [-1,1])box(stones[8+i%4],x+k*.775,0,z,1.54,.038,pitch-.013)
  }
  shadow(x,cz,6,18,.026)
}
