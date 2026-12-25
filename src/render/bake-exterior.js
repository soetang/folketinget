// Three r174 updates camera attributes, advances the frame, then uploads
// shadow casters. A consecutive draw may reuse those uploads until the
// next frame increment, particularly without the HDR post-processing pass.
const casterFrames=new WeakMap()
export function keepCasters(renderer,shadow){
 const frame=renderer.info?.render.frame
 if(shadow.needsUpdate||shadow.autoUpdate){
  if(frame!==undefined)casterFrames.set(shadow,frame+1)
  return true
 }
 return frame!==undefined&&casterFrames.get(shadow)===frame
}

// Three r174 collects the camera's geometry before rendering the shadow map.
// Use the original casters during that pass only, including after context
// restoration. Otherwise a rebake puts full relief in the colour buffer for
// a single frame, even when the camera is stationary across the courtyard.
export function bakeExterior(renderer,scene,camera,levels){
 const shadow=renderer.shadowMap,render=shadow.render
 shadow.render=function(...args){
  const swaps=[]
  for(const {mesh,full} of levels){
   if(mesh.geometry===full)continue
   swaps.push([mesh,mesh.geometry])
   mesh.geometry=full
  }
  try{
   return render.apply(this,args)
  }finally{
   for(const [mesh,geometry] of swaps)mesh.geometry=geometry
  }
 }
 try{
  renderer.render(scene,camera)
 }finally{
  shadow.render=render
 }
}
