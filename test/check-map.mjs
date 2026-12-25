import assert from 'node:assert/strict'
import {Box3,BoxGeometry,Group,InstancedMesh,Matrix4,MeshStandardMaterial,PerspectiveCamera,Scene,Vector3} from 'three'
import {sightlines} from '../src/render/sightlines.js'

export function checkSightlineMap(){
 const scene=new Scene(),cube=new BoxGeometry()
 const stone=new MeshStandardMaterial()
 const glass=new MeshStandardMaterial({transparent:true,opacity:.5})
 function panel(material,x,y,z,w,h,d){
  const mesh=new InstancedMesh(cube,material,1)
  mesh.userData.tower=false
  mesh.setMatrixAt(0,new Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  scene.add(mesh)
  return mesh
 }
 // A door in a translated wall. Only the jambs and floor are solid.
 panel(stone,-3,2,0,4,4,.2)
 panel(stone,3,2,0,4,4,.2)
 panel(glass,0,2,0,2,4,.2)
 panel(new MeshStandardMaterial({alphaToCoverage:true}),0,2,0,2,4,.2)
 panel(stone,0,0,0,12,.2,12)
 const moving=panel(stone,0,2,1,2,4,.2)
 delete moving.userData.tower
 scene.position.set(-16,3,16)
 const camera=new PerspectiveCamera(60,1,.095,460)
 const {aisle,lining}=addAisle(scene,panel,stone)
 const map=sightlines(scene,cube)
 function hidden(x,y,z,r=.1){
  const p=new Vector3(x,y,z).add(scene.position)
  const box=new Box3().setFromCenterAndSize(p,new Vector3(2*r,2*r,2*r))
  return map.update(camera)(box)
 }
 checkWall(camera,hidden)
 checkAisle(camera,hidden,aisle,lining)
}

function addAisle(scene,panel,stone){
 const aisle=new Group(),lining=new Group()
 aisle.position.x=100
 aisle.userData.fixedShell=lining.userData.fixedShell=true
 scene.add(aisle)
 aisle.add(lining)
 lining.add(panel(stone,0,2,0,14,5,.2))
 scene.updateMatrixWorld()
 return {aisle,lining}
}

function checkWall(camera,hidden){
 camera.position.set(-16,5,20)
 assert(hidden(6,2,-4),'behind one jamb')
 assert(!hidden(0,2,-4),'through the door')
 assert(!hidden(0,2,-4,6),'do not bridge the opening')
 assert(!hidden(6,8,-4),'above the wall')
 assert(hidden(0,-2,2),'below the floor')
 assert(!hidden(6,2,1),'same side')
 camera.position.set(-16,5,12)
 assert(hidden(-6,2,4),'reverse approach')
 assert(!hidden(0,2,4),'reverse through opening')
 camera.aspect=100
 camera.updateProjectionMatrix()
 assert(!hidden(-6,2,4),'stationary resize changes clearance')
 camera.aspect=1
 camera.updateProjectionMatrix()
 assert(hidden(-6,2,4),'return from wide aspect')
 camera.near=4
 assert(!hidden(-6,2,4),'raised near plane')
 camera.near=.095
 camera.position.set(-16,5,15.8)
 assert(!hidden(-6,2,4),'inside clearance margin')
 camera.position.set(100,5,100)
 assert(!hidden(-6,2,4),'leave spatial cell')
}

function checkAisle(camera,hidden,aisle,lining){
 camera.position.set(84,5,76)
 assert(hidden(100,2,-30),'translated end wall across a long aisle')
 assert(!hidden(115,2,-30),'beside the end wall')
 lining.visible=false
 camera.position.z++
 assert(!hidden(100,2,-30),'hidden lining cannot block a view')
 lining.visible=true
 aisle.visible=false
 camera.position.z++
 assert(!hidden(100,2,-30),'hidden parent cannot block a view')
}

// These layers share a depth target. A transparent depth writer could
// retain exterior colour even after a later opaque wall is drawn.
export function checkLayerDepth({out,arrival,ground}){
 for(const scene of [out,arrival,ground]){
  scene.traverse(node=>{
   if(!node.isMesh)return
   for(const material of [node.material].flat()){
    assert(!material.transmission,'check cross-layer transmission')
    assert(!(material.transparent&&material.depthWrite),'check transparent depth writer')
   }
  })
 }
}
