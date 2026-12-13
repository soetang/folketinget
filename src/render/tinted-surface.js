import * as T from 'three'

// Shared vertices smooth a cast surface; separate vertices keep a sharp
// crease. Colours are linear RGB, independent of the instance material.
export function tintedSurface(positions,colors,indices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
