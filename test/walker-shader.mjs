import assert from 'node:assert/strict'

// Use the real cloth and Three shader templates. Both stages must agree
// on coverage; leave the texture coordinates and their derivatives alone.
export function checkWalkerShader({T,ground,speaker}){
 const body=speaker.children.find(o=>o.isSkinnedMesh)
 const shader={...T.ShaderLib.standard}
 let count=0
 ground.traverse(o=>{
  if(!o.isSkinnedMesh)return
  assert.equal(o.material,body.material)
  count++
 })
 assert.equal(count,4)
 body.material.onBeforeCompile(shader)
 for(const stage of ['vertexShader','fragmentShader']){
  for(const key of ['vColor','vNormal']){
   assert(shader[stage].includes('centroid varying vec3 '+key+';'),stage+' '+key)
  }
  assert(!shader[stage].includes('centroid centroid'))
 }
}
