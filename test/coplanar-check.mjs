import assert from 'node:assert/strict'
import {Box3, Vector3, Matrix4, Scene, Mesh, InstancedMesh, PlaneGeometry, MeshBasicMaterial} from 'three'
import {scan} from './coplanar.mjs'

const region=new Box3(new Vector3(-3,-3,-1),new Vector3(3,3,1))
const scene=new Scene()
const mat=new MeshBasicMaterial()
const plane=new PlaneGeometry(2,2)
const pair=new InstancedMesh(plane,mat,2)
scene.add(pair)
pair.setMatrixAt(0,new Matrix4())
function area(x,z){
  pair.setMatrixAt(1,new Matrix4().makeTranslation(x,0,z))
  return scan(scene,region).hits.reduce((s,h)=>s+h.area,0)
}
assert.equal(area(2,0),0,'touching is not overlap')
assert.equal(area(1,0),2)
assert.equal(area(1,.001),0)
assert.equal(area(1,.00001),2)
scene.remove(pair)
const a=new Mesh(plane,mat),b=new Mesh(plane.toNonIndexed(),mat)
scene.add(a,b)
b.rotation.z=Math.PI/4
const crossed=scan(scene,region).hits.reduce((s,h)=>s+h.area,0)
assert(Math.abs(crossed-8*(Math.SQRT2-1))<1e-6,'rotated clipping')
b.rotation.y=Math.PI
assert.equal(scan(scene,region).hits.length,0,'opposite faces')
