import * as T from 'three'

// UV seams and sharp corners need separate vertices. Index other edges to
// share their normals, with an optional colour wash over the texture.
export function texturedTriangles(positions,uv,indices,colors){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(indices)g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
