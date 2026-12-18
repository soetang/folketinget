import {westLink} from '../exterior/palace-links.js'
import {passagePlaster} from './passage-plaster.js'
import * as T from 'three'

// RA 94618607: the rectangular way beside the palace opens into a
// wider room, with short, splayed reveals at both ends. Fitted metres.
const {z:linkZ,depth,half}=westLink
const sideAxis=westLink.walk-westLink.axis,halfRoom=half-1.56
const mouth=.9,room=1.55,head=2.52,ceiling=3.12

// The exterior bond and plinth stop inside the granite cheeks. Clip after
// drawing the stones so the exposed street corner and later bays keep their bond.
export function passageReturn(put,z,atLink){
  if(!atLink)return put
  const left=linkZ-z-halfRoom-.08,right=linkZ-z+halfRoom+.08
  return function(g,m,u,y,v,w,h,d,angle){
    const lo=u-w/2,hi=u+w/2
    if(y-h/2>=ceiling||hi<=left||lo>=right)return put(g,m,u,y,v,w,h,d,angle)
    if(lo<left)put(g,m,(lo+left)/2,y,v,left-lo,h,d)
    if(hi>right)put(g,m,(hi+right)/2,y,v,hi-right,h,d)
    // A shallow split face on the render, starting above the skirting.
    const bottom=Math.max(.507,y-h/2),top=y+h/2
    const a=Math.max(lo,left),b=Math.min(hi,right)
    if(top>.67&&b>a)put(g,m,(a+b)/2,(bottom+top)/2,.223,b-a,top-bottom,d*.11)
  }
}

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
  const {cx,cz,r,render,linkBacking,top}=frame
  const x=cx+sideAxis,left=cx+r,right=westLink.right
  const edge=x-room,span=edge-left
  buildLining()

  function buildLining(){
    const wall=passagePlaster(geometry.paint,render,2*halfRoom,ceiling,'wall')
    const pier=linkBacking(wall.material,-1,left+span/2,top/2,cz,span,top,depth)
    wall.project(pier,(p,n,i)=>n.getX(i)>0&&[depth*p.getZ(i),top*(p.getY(i)+.5)])
    block(left+span/2-.08,cz,span+.16,depth+.52)
    const width=right-x-room
    const lining=new T.BoxGeometry()
    wall.project(lining,(p,n,i)=>n.getX(i)<0&&[-depth*p.getZ(i),top*(p.getY(i)+.5)])
    obj(lining,wall.material,right-width/2,top/2,cz,width,top,depth)
    block(right-width/2,cz,width,depth+.52)
    const soffit=passagePlaster(geometry.paint,render,2*halfRoom,2*room,'ceiling')
    const slab=new T.BoxGeometry()
    soffit.project(slab,(p,n,i)=>n.getY(i)<0&&[depth*p.getZ(i),2*room*(p.getX(i)+.5)])
    obj(slab,soffit.material,x,(ceiling+top)/2,cz,2*room,top-ceiling,depth)
  }

  // One continuous plinth between the splays. Project the courses in
  // metres so the cap and its end grain stay in scale at either cheek.
  const base=facades.dressedBox(facades.dressedSheet(2,6,.44),granite.color)
  box(base,x+room-.03,.22,cz,.08,.44,2*halfRoom+.04)
  box(base,x+room-.04,.47,cz,.1,.06,2*halfRoom+.04)
  const cheeks=[]
  for(const s of [-1,1]){
    const z=cz+s*half
    box(granite,x,(ceiling+head)/2,z-s*.78,2*room,ceiling-head,1.56)
    box(granite,x,0,z,2*mouth,.046,.52)
    for(const k of [-1,1]){
      const cheek=new T.Shape()
      cheek.moveTo(k*room,s*half)
      cheek.lineTo(k*mouth,s*half)
      cheek.lineTo(k*mouth,s*(half-.48))
      cheek.lineTo(k*1.17,s*halfRoom)
      cheek.lineTo(k*room,s*halfRoom)
      cheek.closePath()
      cheeks.push(cheek)
      block(x+k*(room+mouth)/2,z-s*.78,room-mouth,1.56)
    }
  }
  obj(new T.ExtrudeGeometry(cheeks,{depth:head,bevelEnabled:false}),granite,x,0,cz,1,1,1,0,-Math.PI/2)
  const pitch=(depth-.52)/16
  for(let i=0;i<16;i++){
    const z=cz+(i-7.5)*pitch
    for(const k of [-1,1])box(stones[8+i%4],x+k*.775,0,z,1.54,.038,pitch-.013)
  }
  shadow(x,cz,6,18,.026)
}
