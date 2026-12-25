import {keepCasters} from '../src/render/bake-exterior.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {exteriorPages} from '../src/render/exterior-pages.js'
import {cullRoom,revealForBake} from '../src/visibility.js'

export function checkIndoorOrder(){
  const scene=new T.Scene()
  const geometry=new T.SphereGeometry(.5,24,16)
  const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial(),60)
  batch.userData.tower=false
  const transform=new T.Matrix4()
  for(let i=0;i<60;i++)batch.setMatrixAt(i,transform.makeTranslation(0,0,(i%2?-1:1)*(i+1)))
  const original=batch.instanceMatrix.array.slice()
  scene.add(batch)
  scene.updateMatrixWorld()
  const eye=new T.PerspectiveCamera(54,1,.095,150)
  function check(heading,parity){
    eye.rotation.y=heading
    cullRoom(eye,scene)
    assert(batch.visible)
    assert.equal(batch.count,30)
    for(let i=0;i<30;i++){
      batch.getMatrixAt(i,transform)
      assert.equal(transform.elements[14],original[16*(2*i+parity)+14])
    }
    const version=batch.instanceMatrix.version
    cullRoom(eye,scene)
    assert.equal(batch.instanceMatrix.version,version)
  }
  check(0,1)
  check(Math.PI,0)
  revealForBake(scene)
  assert.equal(batch.count,60)
  assert.deepEqual(batch.instanceMatrix.array,original)
  check(Math.PI,0)
}

export function checkExteriorOrder(){
  const mesh=new T.InstancedMesh(new T.SphereGeometry(.25,16,12),new T.MeshStandardMaterial(),48)
  const m=new T.Matrix4()
  for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,m.makeTranslation(i%2?-10:10,i*.01,0))
  const original=mesh.instanceMatrix
  const pages=exteriorPages(mesh)
  for(const sign of [-1,1,-1]){
    assert(pages.select(({box})=>sign*box.min.x>0))
    assert(pages.apply())
    assert.equal(mesh.count,24)
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      assert.equal(m.elements[12],sign*10)
      assert(Math.abs(m.elements[13]-(2*i+Number(sign<0))*.01)<1e-6,'changed order')
    }
    pages.restore()
    assert.equal(mesh.count,48)
    assert.equal(mesh.instanceMatrix,original)
  }
  assert(pages.select(()=>true))
  assert(!pages.apply())
  assert(!pages.select(()=>false))
}

export function checkCasterFrame(){
  const renderer={info:{render:{frame:10}}}
  const sun={needsUpdate:true},hall={needsUpdate:false}
  assert(keepCasters(renderer,sun))
  sun.needsUpdate=false
  renderer.info.render.frame++
  assert(keepCasters(renderer,sun))
  assert(!keepCasters(renderer,hall))
  renderer.info.render.frame++
  assert(!keepCasters(renderer,sun))
  hall.needsUpdate=true
  assert(keepCasters(renderer,hall))
  hall.needsUpdate=false
  renderer.info.render.frame+=3
  assert(!keepCasters(renderer,hall))
}
