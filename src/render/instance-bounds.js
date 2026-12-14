// The matrices written by flush() are affine. Each coordinate is a sum
// of three independent terms, so pick the extreme corner per axis. Keep
// Three's add order, including for mirrored and sheared stair instances.
function cornerCoordinate({min,max},m,i,upper){
 const x=m[i],y=m[i+4],z=m[i+8]
 return x*((x<0)===upper?min.x:max.x)+
   y*((y<0)===upper?min.y:max.y)+
   z*((z<0)===upper?min.z:max.z)+m[i+12]
}

// Pause even within a large batch. Keep its partial bounds private while
// a map jump, turn or shadow bake can interrupt the approach.
export function includeInstances(box,mesh,begin,end){
 const {geometry,instanceMatrix:{array:matrices}}=mesh
 if(!geometry.boundingBox)geometry.computeBoundingBox()
 const shape=geometry.boundingBox
 if(shape.isEmpty())return
 for(let i=16*begin;i<16*end;i+=16){
  box.min.x=Math.min(box.min.x,cornerCoordinate(shape,matrices,i,false))
  box.min.y=Math.min(box.min.y,cornerCoordinate(shape,matrices,i+1,false))
  box.min.z=Math.min(box.min.z,cornerCoordinate(shape,matrices,i+2,false))
  box.max.x=Math.max(box.max.x,cornerCoordinate(shape,matrices,i,true))
  box.max.y=Math.max(box.max.y,cornerCoordinate(shape,matrices,i+1,true))
  box.max.z=Math.max(box.max.z,cornerCoordinate(shape,matrices,i+2,true))
 }
}
