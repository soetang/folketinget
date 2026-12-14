import * as T from 'three'

export function bracketRod(points,r){
 const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)))
 return new T.TubeGeometry(curve,points.length*3,r,6,false)
}
