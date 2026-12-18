// CPU estimates by default. --browser records WebGL requests and wall time.
// node test/hotspots.mjs --sweep 751 1 > sweep.json   (seed, rounds)
// python3 test/browser.py --timeout 420 -- node test/hotspots.mjs --browser kongeporten
// Replay a saved routes[i].path as JSON [stop,[x,z],...] instead of the name.
import assert from 'node:assert/strict'
import {approach,explore} from './hotspot-sweep.mjs'
import {matrix} from './hotspot-matrix.mjs'
import {readFileSync} from 'node:fs'

let boot
const routes={
  kongeporten:[16, [0,-59],[10.7,-59],[15.1,-59],[17.01,-59],[17.01,-63.1],
    [20.1,-63.1],[23.28,-63.1],[23.28,-54],[24.82,-54],[24.82,-60.45]],
  stables:[34,[61,132.54],[51,132.54],[77.16,132.54],[77.16,73]]
}
function counter(){
  const geometries=new Set(),materials=new Set(),textures=new Set()
  let row
  function first(set,item){
    if(set.has(item))return 0
    set.add(item)
    return 1
  }
  function count(mesh){
    const g=mesh.geometry,m=mesh.material
    row.draws++
    const indices=Math.min((g.index||g.attributes.position).count-g.drawRange.start,g.drawRange.count)
    row.triangles+=Math.floor(indices/3)*(mesh.isInstancedMesh?mesh.count:1)
    row.geometry+=first(geometries,g)
    if(first(materials,m)){
      row.materials++
      for(const value of Object.values(m))if(value?.isTexture)row.textures+=first(textures,value)
    }
  }
  function draw(scene,camera){
    camera.updateMatrixWorld()
    const {T}=app.doors
    const frustum=new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const before=row.draws,triangles=row.triangles
    scene.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.material.visible||!mesh.layers.test(camera.layers))return
      if(!mesh.frustumCulled||frustum.intersectsObject(mesh))count(mesh)
    })
    row.layers.push([Object.keys(app.doors).find(k=>app.doors[k]===scene)||'royal',row.draws-before,row.triangles-triangles])
  }
  const app=boot('',{cull:true,onDraw:draw})
  app.finish()
  function frame(ms){
    row={draws:0,triangles:0,geometry:0,materials:0,textures:0,layers:[]}
    const {x,y,z,mode}=app.step(ms)
    assert(app.valid(x,z),'Blocked camera')
    return {draws:row.layers,geometry:row.geometry,materials:row.materials,textures:row.textures,
      x,y,z,mode,yaw:app.doors.camera.rotation.y,valid:true}
  }
  function reset(){
    geometries.clear()
    materials.clear()
    textures.clear()
  }
  return {app,frame,reset}
}

function travel({app,frame},points,rows){
  for(const [x,z] of points){
    const a=app.state()
    app.face(Math.atan2(a.x-x,a.z-z))
    app.key('keydown','KeyW')
    for(let i=0;i<1000;i++){
      const s=app.state(),distance=Math.hypot(s.x-x,s.z-z)
      if(distance<.05)break
      const next=frame(Math.min(65,distance*170))
      assert(Math.hypot(next.x-s.x,next.z-s.z)>.0001,`Stalled going to ${x},${z}`)
      rows.push(next)
    }
    app.key('keyup','KeyW')
    const s=app.state()
    assert(Math.hypot(s.x-x,s.z-z)<.05,`Missed ${x},${z}`)
  }
}

function replay(probe,[stop,...points]){
  const initial=approach(probe,stop,travel),rows=[]
  travel(probe,[...points,...points.slice(0,-1).reverse(),[initial.x,initial.z]],rows)
  return rows
}
function preflight(name){
  const probe=counter()
  return [0,1].map(()=>replay(probe,route(name)))
}
function route(name){
  return Object.hasOwn(routes,name)?routes[name]:JSON.parse(readFileSync(name,'utf8'))
}

async function hardware(path){
  const {setup}=await import('./review-page.mjs')
  const {withBrowser}=await import('./browser.mjs')
  return withBrowser(async browser=>{
    const page=await browser.newPage({viewport:{width:896,height:560}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(240000)
    await setup(page,`
import {monitor} from '../test/hotspot-browser.mjs'
const layers=new Map([[out,'out'],[ground,'ground'],[hall,'hall'],[rooms.interior,'interior'],
 [visitor,'visitor'],[redHall,'red'],[royal.arrival,'arrival'],[royal.suite,'suite']])
globalThis.profileWalk=monitor({R,C,visit,valid,layers,mode:()=>mode,
 advance:ms=>tick(last+ms),face:a=>{yaw=a;pitch=0}})
`)
    await page.waitForFunction(()=>typeof globalThis.profileWalk==='function')
    const walk=()=>page.evaluate(v=>globalThis.profileWalk(v),path)
    const first=await walk(),repeat=await walk()
    assert.deepEqual(errors,[])
    console.error(first.renderer)
    return [first.rows,repeat.rows]
  })
}

// --explore starts.json [seed] [count]: each entry is {name,stop,via,xyz}.
// Walk via [[x,z],...] to the requested eye position before sampling a
// new round trip. Save routes[i].path for CPU or --browser replay.
function fromStarts([file,seed=850,count]){
  const starts=JSON.parse(readFileSync(file,'utf8'))
  return explore(counter(),travel,replay,Number(seed),starts,Number(count??starts.length))
}

async function run([name='kongeporten',...files]){
  if(name==='--traces')return files.map(f=>JSON.parse(readFileSync(f,'utf8')))
  if(name==='--browser')return hardware(route(files[0]||'kongeporten'))
  const log=console.log
  console.log=console.error
  ;({boot}=await import('./host.mjs'))
  console.log=log
  if(name==='--explore')return fromStarts(files)
  if(name==='--sweep'){
    const {sweep}=await import('./hotspot-sweep.mjs')
    return sweep(counter(),travel,replay,Number(files[0]??750),Number(files[1]??1))
  }
  return preflight(name)
}
const result=await run(process.argv.slice(2))
if(Array.isArray(result)){
  const [a,b]=result
  console.log(JSON.stringify({samples:a.length,rows:matrix(a,b)}))
}else console.log(JSON.stringify(result))
