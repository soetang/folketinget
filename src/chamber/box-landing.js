import * as T from 'three'

// Dimension the junction with the reading suite and stair in world metres.
export function buildBoxLanding({box,cyl},finish){
 const {cream,white,walnut,brass}=finish
 function block(m,x0,x1,y0,y1,z0,z1){
  box(m,(x0+x1)/2-41,(y0+y1)/2-8.4,(z0+z1)/2+73,x1-x0,y1-y0,z1-z0)
 }
 // Reading ceiling ends at X=26.05, top 13.364.
 block(0x832632,23.58,26.06,13.37,13.42,-73.12,-65.5)
 block(white,23.58,26.06,16.32,16.44,-73.12,-65.5)
 block(cream,23.58,23.70,13.42,16.32,-73,-65.5)
 block(cream,23.58,26.06,13.42,16.32,-73.12,-73)
 block(cream,26.02,26.06,13.42,16.32,-65.62,-65.5)
 for(const [lo,hi] of [[-73.12,-72.27],[-71.47,-68.53],[-67.73,-65.5]]){
  block(cream,26.06,26.27,13.225,16.44,lo,hi)
  for(const x of [25.69,25.74])block(0xc29457,x,x+.014,13.42,13.422,Math.max(-72.8,lo),hi)
 }
 for(const x of [23.86,23.91])block(0xc29457,x,x+.014,13.42,13.422,-72.8,-65.5)
 const opal=new T.MeshBasicMaterial({color:0xfff2d5})
 for(const z of [-71.87,-68.13]){
  block(cream,26.06,26.27,15.65,16.44,z-.4,z+.4)
  block(0x791e29,26.06,26.39,13.225,13.27,z-.4,z+.4)
  block(walnut,26.04,26.06,13.27,13.37,z-.4,z+.4)
  block(walnut,26.21,26.39,13.12,13.225,z-.4,z+.4)
  block(brass,26.02,26.036,13.42,13.422,z-.4,z+.4)
  block(brass,26.35,26.366,13.27,13.272,z-.4,z+.4)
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
  block(m,23.7+d,26.06,y,y+h,-73,-73+d)
 }
 for(let i=0;i<6;i++){
  const z=-72.35+i*1.24
  block(0xc8c0af,23.70,23.715,14.54,16.01,z-.506,z+.506)
  block(white,23.715,23.73,14.56,15.99,z-.49,z+.49)
  block(cream,23.73,23.735,14.60,15.95,z-.45,z+.45)
 }
 for(const [z,w] of [[-71.87,.8],[-70,1.16],[-68.13,.8]]){
  for(const s of [-1,1]){
   const u=z+s*(w/2+.055)
   block(white,26.005,26.06,13.42,15.65,u-.055,u+.055)
   block(cream,25.99,26.005,13.42,15.65,u-.016,u+.016)
  }
  block(white,25.98,26.06,15.65,15.77,z-w/2-.14,z+w/2+.14)
 }
}

// Echo the axial door on sheet 09. The rear seat backs now block passage.
function centreLeaf(block,{white,cream,brass}){
 block(0x827969,26.048,26.06,13.42,15.65,-70.58,-69.42)
 block(cream,26.026,26.048,13.43,15.64,-70.57,-69.43)
 for(const [lo,hi] of [[13.58,14.23],[14.39,15.48]]){
  block(white,26.005,26.026,lo,hi,-70.45,-69.55)
  block(cream,25.996,26.005,lo+.045,hi-.045,-70.405,-69.595)
 }
 block(brass,25.997,26.026,14.31,14.51,-69.52,-69.47)
 block(brass,25.948,25.997,14.42,14.448,-69.52,-69.47)
 block(brass,25.92,25.948,14.42,14.448,-69.65,-69.47)
}
