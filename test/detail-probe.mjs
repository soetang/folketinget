// node test/detail-probe.mjs [viewport height] [vertical FOV in degrees]
// Review prompts for known subjects, not a quality score or visibility test.
// Distance is a representative approach. A map can still be blank or blurry.
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,Matrix4,PlaneGeometry,Vector3} from 'three'
import {boot} from './host.mjs'

const height=Number(process.argv[2]??560),fov=Number(process.argv[3]??68)
assert(Number.isFinite(height)&&height>0&&fov>0&&fov<180)
const focal=height/(2*Math.tan(fov*Math.PI/360))

// Measure depth perpendicular to the actual fabric, not its world AABB.
// Even a rotated, densely subdivided plane has no folds. A slab's thickness
// alone is not evidence of drape.
function folded(geometry){
  if(geometry.type==='BoxGeometry')return false
  const p=geometry.attributes.position
  const point=i=>new Vector3().fromBufferAttribute(p,i)
  const origin=point(0)
  let far=origin,normal=new Vector3()
  for(let i=1;i<p.count;i++){
    const v=point(i)
    if(v.distanceToSquared(origin)>far.distanceToSquared(origin))far=v
  }
  const axis=far.clone().sub(origin)
  for(let i=1;i<p.count;i++){
    const cross=point(i).sub(origin).cross(axis)
    if(cross.lengthSq()>normal.lengthSq())normal=cross
  }
  normal.normalize()
  for(let i=1;i<p.count;i++){
    if(Math.abs(point(i).sub(origin).dot(normal))>.005*axis.length())return true
  }
  return false
}

function marked(geometry,material){
  return material.map||(material.vertexColors&&geometry.attributes.color)
}

function prompts({geometry,material},kind,pixels){
  const review=[]
  if(pixels<120)return review
  if(kind==='flag'&&!folded(geometry))review.push('Check drape and hanging silhouette')
  if(!marked(geometry,material))review.push('Check markings and surface detail')
  if(kind==='artwork'&&material.map?.image?.width<pixels)review.push('Check source resolution up close')
  return review
}

function assess(mesh,box,distance,kind){
  const size=box.getSize(new Vector3())
  const pixels=Math.round(Math.max(...size.toArray())*focal/distance)
  return {pixels,review:prompts(mesh,kind,pixels)}
}

// Search only the agreed width/height range at each plan landmark.
// Report ambiguity rather than silently rating a nearby wall or pole.
function flagSize({x,y,z}){
  return x>1&&x<3&&y>2&&y<5.5&&z<.6
}
function panoramaSize({x,y,z}){
  return Math.abs(x-5.73)<.02&&Math.abs(y-4.63)<.02&&z<.01
}
function subject(scene,centre,match){
  const point=new Vector3(...centre),matrix=new Matrix4(),box=new Box3(),found=[]
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh)return
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(matrix)
      if(box.distanceToPoint(point)>.2)continue
      if(match(box.getSize(new Vector3())))found.push({mesh,box:box.clone()})
    }
  })
  assert.equal(found.length,1,`Check subject registration at ${centre}`)
  return found[0]
}

function controls(){
  const blank={geometry:new BoxGeometry(2.38,3.23,.055),material:{}}
  assert.equal(prompts(blank,'flag',670).length,2)
  assert.deepEqual(prompts(blank,'flag',35),[])
  const panel={geometry:new PlaneGeometry(2,3,80,40).rotateY(.7),material:{map:{image:{width:1024}}}}
  assert.deepEqual(prompts(panel,'flag',670),['Check drape and hanging silhouette'])
  assert.deepEqual(prompts(panel,'artwork',670),[])
  assert.equal(prompts(blank,'artwork',670).length,1)
  assert.deepEqual(prompts(panel,'artwork',1200),['Check source resolution up close'])
}

controls()
const app=boot()
app.finish()
app.step()
const {arrival,hall,out,suite}=app.doors
const report={}
function inspect(name,scene,centre,distance){
  const {mesh,box}=subject(scene,centre,flagSize)
  report[name]=assess(mesh,box,distance,'flag')
}
inspect('Kongetrappen',arrival,[-23.3,8,-56],2)
for(const side of [-1,1]){
  inspect('Chamber '+side,hall,[41+side*10.9,16.3,side===1?-70:-73],8)
}
out.traverse(mesh=>{
  if(mesh.userData.windOffset===undefined)return
  const box=new Box3().setFromObject(mesh)
  report['Rigsdagsgården '+(mesh.position.z< -18.5?'north':'south')]=assess(mesh,box,7,'flag')
})
const panorama=subject(suite,[-13.4,11.94,-65.55],panoramaSize)
report['Christian IX panorama']=assess(panorama.mesh,panorama.box,5,'artwork')
assert.equal(Object.keys(report).length,6)
console.log(JSON.stringify(report,null,2))