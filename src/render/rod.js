import * as T from 'three'

// Reuse one cylinder for a run of bars with different endpoints and radii.
export function rodBuilder(obj,sides){
  const cylinder=new T.CylinderGeometry(1,1,1,sides)
  const up=new T.Vector3(0,1,0),axis=new T.Vector3()
  const rotation=new T.Quaternion(),angles=new T.Euler()
  return function rod(material,a,b,radius){
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=axis.length()
    angles.setFromQuaternion(rotation.setFromUnitVectors(up,axis.normalize()),'YXZ')
    obj(cylinder,material,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
      radius,length,radius,angles.y,angles.x,angles.z)
  }
}
