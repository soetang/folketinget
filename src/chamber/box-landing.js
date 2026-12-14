import {shadedBlock} from './plaster.js'
import * as T from 'three'

// Dimension the junction with the reading suite and stair in world metres.
export function buildBoxLanding({box,cyl,obj,paint},finish){
 const {cream,white,walnut,brass}=finish
 function block(m,x0,x1,y0,y1,z0,z1){
  box(m,(x0+x1)/2-41,(y0+y1)/2-8.4,(z0+z1)/2+73,x1-x0,y1-y0,z1-z0)
 }
 // Reading ceiling ends at X=26.05, top 13.364.
 block(landingRunner(paint),23.58,26.06,13.37,13.42,-73.12,-65.5)
 block(white,23.58,26.06,16.32,16.44,-73.12,-65.5)
 block(cream,23.58,23.70,13.42,16.32,-73,-65.5)
 block(cream,23.58,26.06,13.42,16.32,-73.12,-73)
 block(cream,25.48,26.06,13.42,16.32,-65.62,-65.5)
 // Sheet 09 places a single door on the axis of the seats. Set the
 // partition back over the reading ceiling to clear the rear chair backs.
 // Warm lift at the two opals, cooler light wrapping the stair corner.
 const partition=shadedBlock(obj,cream,(_x,y,z,nx)=>{
  const wash=Math.exp(-18*((y-.81)**2+(z-.34)**2))
  const bounce=.83+.24*wash+.26*z**5
  const shade=1-.49*(1-y)**22-.27*y**14
  return (nx<0?bounce:.92)*shade
 },[1,24,12])
 for(const [lo,hi] of [[-73,-70.58],[-69.42,-65.5]])
  partition(25.4-41,14.87-8.4,(lo+hi)/2+73,.16,2.9,hi-lo)
 block(cream,25.32,25.48,15.65,16.32,-70.58,-69.42)
 for(const [lo,hi] of [[-73,-72.27],[-67.73,-65.5]])
  block(cream,26.06,26.27,13.225,16.44,lo,hi)
 for(const z of [-72.32,-67.68])block(cream,25.48,26.06,13.42,16.32,z-.05,z+.05)
 // Two shallow full-width drops into the box. The red side stairs start
 // beyond this cross aisle, so either row can be reached from either end.
 block(0x791e29,26.058,26.39,13.225,13.27,-72.27,-67.73)
 block(walnut,26.04,26.06,13.27,13.37,-72.27,-67.73)
 block(walnut,26.21,26.39,13.12,13.225,-72.27,-67.73)
 for(const [x,y] of [[26.02,13.42],[26.35,13.27]])
  block(brass,x,x+.016,y,y+.002,-72.27,-67.73)
 for(const x of [23.86,23.91])block(0xc29457,x,x+.014,13.42,13.422,-72.8,-65.5)
 const opal=new T.MeshBasicMaterial({color:0xfff2d5})
 for(const z of [-71.87,-68.13]){
  cyl(cream,-16.2,7.90,z+73,.37,.04)
  cyl(brass,-16.2,7.83,z+73,.16,.10,.08)
  cyl(opal,-16.2,7.72,z+73,.11,.12,.17)
  cyl(brass,-16.2,7.65,z+73,.055,.02)
 }
 landingTrim(block,finish)
 centreLeaf(block,finish)
}

function landingTrim(block,{white,cream,walnut}){
 for(const [y,h,d,m] of [[13.42,.14,.038,walnut],[14.27,.065,.044,white],[16.19,.13,.087,white]]){
  block(m,23.7,23.7+d,y,y+h,-73,-65.5)
  block(m,23.7+d,25.32,y,y+h,-73,-73+d)
 }
 for(let i=0;i<6;i++){
  const z=-72.35+i*1.24
  block(0xc8c0af,23.70,23.715,14.54,16.01,z-.506,z+.506)
  block(white,23.715,23.73,14.56,15.99,z-.49,z+.49)
  block(cream,23.73,23.735,14.60,15.95,z-.45,z+.45)
 }
}

// The panelled leaf folds back against the wall of the anteroom.
function centreLeaf(block,{white,cream,brass}){
 for(const s of [-1,1]){
  const x=s<0?25.32:25.48
  const trim=(z0,z1,b,t)=>block(white,Math.min(x,x+s*.055),Math.max(x,x+s*.055),b,t,z0,z1)
  trim(-70.69,-70.58,13.42,15.65)
  trim(-69.42,-69.31,13.42,15.65)
  trim(-70.72,-69.28,15.65,15.77)
 }
 block(cream,25.19,25.25,13.44,15.64,-71.73,-70.59)
 for(const [lo,hi] of [[13.58,14.23],[14.39,15.48]]){
  block(white,25.17,25.19,lo,hi,-71.61,-70.71)
  block(cream,25.16,25.17,lo+.045,hi-.045,-71.565,-70.755)
 }
 for(const y of [13.66,15.4])block(brass,25.21,25.32,y,y+.085,-70.61,-70.58)
 block(brass,25.16,25.19,14.31,14.51,-71.68,-71.63)
 block(brass,25.11,25.16,14.42,14.448,-71.68,-71.63)
 block(brass,25.08,25.11,14.42,14.448,-71.68,-71.5)
}

// BoxGeometry's top is read from the far end toward the stair. Leave the
// opening to the cross aisle unshaded, including both ends of the jamb.
function landingRunner(paint){
 const map=paint(256,512,c=>{
  c.scale(256/2.48,512/7.62)
  c.fillStyle='#832632';c.fillRect(0,0,2.48,7.62)
  for(const [x,dir,z,h] of [[.158,1,0,7.62],[1.74,-1,.12,2.42],[1.74,-1,3.7,3.92]]){
   const g=c.createLinearGradient(x,0,x+dir*.14,0)
   g.addColorStop(0,'#1c070ac7')
   g.addColorStop(.24,'#290d114d')
   g.addColorStop(1,'#290d1100')
   c.fillStyle=g;c.fillRect(x-dir*.012,z,dir*.152,h)
  }
 })
 map.anisotropy=4
 return new T.MeshStandardMaterial({map})
}
