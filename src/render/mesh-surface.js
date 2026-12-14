import * as T from 'three'

// UV seams and sharp corners need separate vertices. Index other edges to
// share their normals. Colours are linear RGB, independent of the material.
function meshSurface(positions,indices,uv,colors){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(indices)g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function texturedTriangles(positions,uv,indices,colors){
  return meshSurface(positions,indices,uv,colors)
}

export function tintedSurface(positions,colors,indices){
  return meshSurface(positions,indices,null,colors)
}

// Keep the warmed stone and neutral joinery tints in the same linear space.
// Profiles share vertex data but own their triangulation and UV seams.
export function texturedRelief(green=1,blue=1){
  const positions=[],uv=[],colors=[],indices=[]
  function vertex(x,y,z,u,v,light){
    positions.push(x,y,z)
    uv.push(u,v)
    colors.push(light,light*green,light*blue)
  }
  return {
    vertex,indices,
    get count(){return positions.length/3},
    finish:()=>texturedTriangles(positions,uv,indices,colors)
  }
}
