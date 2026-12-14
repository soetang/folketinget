import * as T from 'three'
import {redX,redInnerZ,redFloor,redDoorZ} from '../navigation/red-route.js'

// The two spaces keep their own lighting and share the depth buffer.
// Include the full thickness of the reveal, even while crossing it.
const redDoor=new T.Box3(
 new T.Vector3(redX-1,redFloor,redDoorZ-.15),
 new T.Vector3(redX+1,redFloor+2.85,redInnerZ+.01)
)
// Rigsdagsgården: the first indoor draw links dozens of new programs.
// Keep the full face of the entrance bay in the test, not just the door:
// the outer capitals project through the wall at both ends of the terrace.
const entranceBay=new T.Box3(new T.Vector3(53.8,2,-26),new T.Vector3(55.5,8.6,-11))
const upperFront=new T.Box3(new T.Vector3(53.8,8,-62),new T.Vector3(55.6,15.2,16))

// Only test openings on routes that can actually see the adjoining rooms.
// A turn, a resize and a step can all change the frustum on the same frame.
export function createOpenings(camera){
 const view=new T.Frustum(),projection=new T.Matrix4()
 function lens(){
  camera.updateMatrixWorld()
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  return view.setFromProjectionMatrix(projection)
 }
 function seesEastRooms(x,z,clipped){
  if(x<=53.8||Math.abs(z+18.5)>=24)return false
  if(x<=55.8)return true
  if(lens().intersectsBox(entranceBay))return true
  // The upper returns can project beyond the stone only without westClip.
  return !clipped&&view.intersectsBox(upperFront)
 }
 return {seesEastRooms,seesRedDoor:()=>lens().intersectsBox(redDoor)}
}
