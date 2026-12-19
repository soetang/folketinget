import assert from 'node:assert/strict'
import {Matrix4,Box3,Vector3} from 'three'
import {backings,palaceCover} from '../src/render/palace-cover.js'

// Check the assembled world, not just the input numbers. A new passage
// or a thinner wall invalidates its occlusion volume.
function opaque(material){
 return material.visible&&material.depthWrite&&!material.transparent&&!material.alphaTest
}

function masonry(scene){
 const walls=[],m=new Matrix4()
 scene.traverseVisible(mesh=>{
  if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')return
  if(!opaque(mesh.material))return
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m)
   m.premultiply(mesh.matrixWorld)
   if(m.elements.slice(0,12).filter(n=>Math.abs(n)>1e-8).length!==3)continue
   const box=mesh.geometry.boundingBox.clone().applyMatrix4(m)
   if(box.max.y-box.min.y>8)walls.push(box)
  }
 })
 return walls
}

export function checkPalaceCover(scene){
 const walls=masonry(scene)
 for(const [a,b,c,d,e,f] of backings){
  const inset=new Box3(new Vector3(a,e,c),new Vector3(b,f,d)).expandByScalar(-.01)
  assert(walls.some(box=>box.containsBox(inset)),JSON.stringify(inset))
 }
 const cover=palaceCover(),p=new Vector3(0,1.67,-100)
 cover.update(p)
 function hidden(x,y,z){
  return cover.hides(new Box3(new Vector3(x,y,z),new Vector3(x+1,y+1,z+1)))
 }
 assert(hidden(36,5,-58),'Behind the stone backing')
 assert(!hidden(0,3,-49),'Through the tower passage')
 assert(!hidden(36,5,-86),'In front of the palace')
 assert(!hidden(36,55,-58),'Over the roof')
 cover.update(p,48)
 assert(!hidden(36,5,-58),'Raised near plane must bypass wall tests')
 // Change direction on the same cover, crossing wall depths and the gate.
 cover.update(p.set(80,2,-40))
 assert(hidden(40,1,-40)&&!hidden(60,1,-40),'East backing separates the two sides')
 cover.update(p.set(80,2,-18))
 assert(!hidden(40,1,-18),'Old wall cannot linger across the entrance')
 cover.update(p.set(20,2,-40))
 assert(hidden(60,1,-40)&&!hidden(40,1,-40),'Reverse approach to east backing')
 cover.update(p.set(40,2,70))
 assert(hidden(40,1,0)&&!hidden(40,1,45),'Court range from the south')
}

export function checkPalaceClearance(test,app){
 test('Slotspladsen / shoulders clear the stonework around both corners',()=>{
   app.visit(6)
   // Probe the brackets at eye height, then the low sills on the bows and gate.
   for(const [x,y] of [[-55.99,1.67],[54.18,1.67],[-36.47,2.04],[36.985,2.04],[-5.42,2.04],[5.42,2.04]]){
     const hit=app.linkHit([x,y,-83],[0,0,1],5)
     assert(hit,`missing front stone at ${x}`)
     assert(!app.valid(x,hit[2]-.29),`walked against front stone at ${x}`)
     assert(app.valid(x,hit[2]-.6),`lost square approach at ${x}`)
   }
   for(const [side,y] of [[-1,2.04],[1,.61]]){
     const hit=app.linkHit([side*60,y,-76.5],[-side,0,0],3)
     assert(hit && !app.valid(hit[0]+side*.29,-76.5),`open return at ${side}`)
   }
 })
 test('Kongeporten and courtyard / solid columns and projecting sill bars',()=>{
   app.visit(0)
   for(const side of [-1,1]){
     for(const x of [3.05,3.98])assert(!app.valid(side*x,-80.12))
     assert(!app.valid(side*7.04,-79.06))
     assert(!app.valid(side*16.7,-50.83))
   }
   assert(!app.valid(33.63,-33.67))
   assert(app.valid(0,-80.12))
 })
}
