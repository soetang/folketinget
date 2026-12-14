// node test/flicker.mjs stables | jamb | node test/flicker.mjs out xmin ymin zmin xmax ymax zmax
// Keep the host's build fingerprint off the JSON stream.
const log=console.log
console.log=console.error
const {boot}=await import('./host.mjs')
console.log=log
import {inspect} from './flicker-regions.mjs'

const [name='stables',...args]=process.argv.slice(2)
const app=boot()
app.finish()
app.visit(name==='stables'?34:31)
app.step()
const start=performance.now()
const result=inspect(app.doors,name,args.map(Number))
console.error(`${result.triangles} triangles; ${result.hits.length} overlap fragments; ${(performance.now()-start).toFixed(1)} ms excluding scene construction`)
console.log(JSON.stringify(result))
