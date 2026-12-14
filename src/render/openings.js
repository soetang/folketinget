import * as T from 'three'
import {redDoorX,redInnerX,redFloor,redDoorZ} from '../navigation/red-route.js'

// The two spaces keep their own lighting and share the depth buffer.
// Include the full thickness of the reveal, even while crossing it.
const redDoor=new T.Box3(
 new T.Vector3(redInnerX-.01,redFloor,redDoorZ-1),
 new T.Vector3(redDoorX+.15,redFloor+2.85,redDoorZ+1)
)
// Rigsdagsgården: the first indoor draw links dozens of new programs.
// Keep the full face of the entrance bay in the test, not just the door:
// the outer capitals project through the wall at both ends of the terrace.
const entranceBay=new T.Box3(new T.Vector3(53.8,2,-26),new T.Vector3(55.5,8.6,-11))
const entryOpening=new T.Box3(new T.Vector3(54.25,2.1,-20.3),new T.Vector3(54.75,7,-16.7))
const upperFront=new T.Box3(new T.Vector3(53.8,8,-62),new T.Vector3(55.6,15.2,16))

// The gate-side run of courtRange(+1) is solid from z=-78.5 to
// -25.5, ground to cornice. If the rest of that plane is out of
// frame, only upper window returns can project beyond the backing.
const southFace=new T.Box3(new T.Vector3(54.45,0,-25.6),new T.Vector3(54.51,25,44))
export function behindGateWing({min,max}){
 return max.x<54.45&&min.z> -78.4&&max.z<43&&min.y>.1&&max.y<24.9
}

// Only test openings on routes that can actually see the adjoining rooms.
// A turn, a resize and a step can all change the frustum on the same frame.
export function createOpenings(camera){
 const view=new T.Frustum(),projection=new T.Matrix4()
 function lens(){
  camera.updateMatrixWorld()
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  return view.setFromProjectionMatrix(projection)
 }
 function upperView(x,z){
  const y=camera.position.y
  if(x>=57&&x<=85&&z<=-26&&y>1&&y<3&&!view.intersectsBox(southFace))return 'wing'
  return 'upper'
 }
 function eastRooms(x,z,clipped){
  if(x<=53.8||Math.abs(z+18.5)>=24)return
  if(x<=55.8||lens().intersectsBox(entryOpening))return 'foyer'
  // From a grazing angle only the ground-floor capitals are visible.
  if(view.intersectsBox(entranceBay))return clipped?'trim':'facade'
  // Only the upper returns can project beyond the stone without westClip.
  if(!clipped&&view.intersectsBox(upperFront))return upperView(x,z)
 }
 return {eastRooms,seesRedDoor:()=>lens().intersectsBox(redDoor)}
}
