// node test/turns.mjs [stop index] [portrait|desktop] [steps per revolution]
// Raw, synchronized WebGL samples. Readback flushes the pipeline: elapsed
// includes that synchronization and is not an estimate of the display FPS.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {setup} from './review-page.mjs'

const hook=`
const gl=R.getContext()
R.info.autoReset=false
let events={}
for(const name of ['compileShader','linkProgram','texImage2D','texSubImage2D','bufferData','bufferSubData']){
 const submit=gl[name].bind(gl)
 gl[name]=(...args)=>{
  events[name]=(events[name]||0)+1
  return submit(...args)
 }
}
const pixel=new Uint8Array(4)
function sample(pass,angle){
 events={}
 R.info.reset()
 yaw=angle
 const start=performance.now()
 tick(last+1000/60)
 const submission=performance.now()-start
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 const elapsed=performance.now()-start
 const {x,z}=C.position
 if(!valid(x,z)||gl.isContextLost()||gl.getError())throw Error('Invalid turn at '+x+','+z)
 const {calls,triangles}=R.info.render
 return {pass,angle,x,z,submission,elapsed,calls,triangles,events}
}
globalThis.turns=({stop,steps})=>{
 if(!stops[stop])throw Error('Unknown destination')
 visit(stop)
 const start=yaw,rows=[sample('start',start)]
 for(const pass of ['first','repeat','reverse','still','opposite']){
  for(let i=0;i<steps;i++){
   let step=pass==='reverse'?steps-1-i:i
   if(pass==='still')step=0
   if(pass==='opposite')step=steps/2
   rows.push(sample(pass,start+step*2*Math.PI/steps))
  }
 }
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 return {stop,steps,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',
  size:[canvas.width,canvas.height],hdr:!!contactPass,rows}
}`

const [index='5',layout='portrait',count='72']=process.argv.slice(2)
const stop=Number(index),steps=Number(count)
assert(Number.isInteger(stop)&&stop>=0)
assert(['portrait','desktop'].includes(layout))
assert(Number.isInteger(steps)&&steps>=4&&steps<=360&&steps%2===0)
const viewport=layout==='portrait'?{width:390,height:844}:{width:896,height:560}
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(240000)
 await setup(page,hook)
 const result=await page.evaluate(opts=>globalThis.turns(opts),{stop,steps})
 assert.deepEqual(errors,[])
 const [home]=result.rows
 assert(result.rows.every(r=>r.x===home.x&&r.z===home.z),'Camera moved during turn')
 console.log(JSON.stringify(result))
}finally{
 await browser.close()
}