import {royalFloor} from './plan.js'

export function oval(c,color,x,y,w,h,angle=0){
 c.fillStyle=color
 c.beginPath()
 c.ellipse(x,y,w,h,angle,0,2*Math.PI)
 c.fill()
}

export function line(c,color,width,...points){
 c.beginPath()
 c.strokeStyle=color
 c.lineWidth=width
 c.moveTo(points[0],points[1])
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.stroke()
}

// +Z projects into the room. Keep the drawn and walkable footprints
// together even on the angled wall segments of Tronsalen.
export function wallFrame(x,z,angle){
 const c=Math.cos(angle),s=Math.sin(angle)
 function at(u,y,d){
  return [x+c*u+s*d,royalFloor+y,z+c*d-s*u]
 }
 function footprint(u,d,w,t){
  const [a,,b]=at(u,0,d)
  return [a,b,Math.abs(c*w)+Math.abs(s*t),Math.abs(s*w)+Math.abs(c*t)]
 }
 return {at,footprint}
}
