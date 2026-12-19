import * as T from 'three'

// Join two parallel thresholds with a skew, level landing. The two
// end cuts are parallel to the jambs (a rotated box leaves a wedge).
export function thresholdLink({obj},tie,wall,axis,floor,head,half,stone,lining,liningTop=head+.32){
  const mid=(wall+tie.x)/2,z=(axis+tie.z)/2,length=Math.abs(wall-tie.x)
  const slope=(axis-tie.z)/(wall-tie.x)
  function span(m,offset,bottom,top,width){
    const g=new T.BoxGeometry(length,top-bottom,width)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+slope*p.getX(i))
    g.computeVertexNormals()
    obj(g,m,mid,(bottom+top)/2,z+offset,1,1,1)
  }
  span(stone,0,floor-.2,floor,2*half)
  span(lining,0,head,liningTop,2*half)
  for(const s of [-1,1]){
    span(lining,s*(half+.15),floor-.2,liningTop,.3)
    span(stone,s*(half-.025),floor,floor+.36,.05)
  }
}
