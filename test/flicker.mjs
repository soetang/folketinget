// node test/flicker.mjs stables | node test/flicker.mjs out xmin ymin zmin xmax ymax zmax
// Keep the host's build fingerprint off the JSON stream.
const log=console.log
console.log=console.error
const {boot}=await import('./host.mjs')
console.log=log
import {scan} from './coplanar.mjs'

const [name='stables',...args]=process.argv.slice(2)
const stable=name==='stables'
const bounds=stable?[49,0,129.8,79,6,135.3]:args.map(Number)
if(bounds.length!==6 || !bounds.every(Number.isFinite) || bounds.slice(0,3).some((v,i)=>v>=bounds[i+3]))
  throw Error('Expected scene name and increasing world bounds: xmin ymin zmin xmax ymax zmax')
const app=boot()
app.finish()
app.visit(stable?34:0)
app.step()
const {T}=app.doors, scene=app.doors[stable?'out':name]
if(!scene?.isObject3D)throw Error('Unknown scene. Use out, hall, ground, visitor or redHall.')
const box=new T.Box3(new T.Vector3(...bounds),new T.Vector3(...bounds.slice(3)))
const start=performance.now()
const result=scan(scene,box)
console.error(`${result.triangles} triangles; ${result.hits.length} overlap fragments; ${(performance.now()-start).toFixed(1)} ms excluding scene construction`)
console.log(JSON.stringify(result))
