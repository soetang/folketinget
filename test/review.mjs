import assert from 'node:assert/strict'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setup} from './review-page.mjs'
import {chromium} from 'playwright'
import {families} from './review-views.mjs'

const hook=`
globalThis.reviewView=([stop,x,z,heading,tilt])=>{
 visit(stop)
 C.position.set(x,1.67+height({x,z}),z)
 yaw=heading*Math.PI/180
 pitch=tilt*Math.PI/180
 for(let i=0;i<3;i++)tick(last+1000/60)
 const gl=R.getContext()
 return {image:canvas.toDataURL(),valid:valid(x,z),position:C.position.toArray(),
  error:gl.getError(),lost:gl.isContextLost()}
}`

const repeatHook=`
globalThis.reviewView=([stop,x,z,heading,tilt])=>{
 visit(stop)
 C.position.set(x,1.67+height({x,z}),z)
 yaw=heading*Math.PI/180
 pitch=tilt*Math.PI/180
 const gl=R.getContext()
 function sample(){
  tick(last)
  const pixels=new Uint8Array(canvas.width*canvas.height*4)
  gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  return pixels
 }
 // Hold wind and water at the same instant, as well as actor time.
 // Warm the camera before invalidating the static shadow map.
 const clock=performance.now()
 performance.now=()=>clock
 try{
  tick(last+1000/60)
  sun.shadow.needsUpdate=true
  const baked=sample(),repeat=sample()
  let changed=0,peak=0
  for(let i=0;i<baked.length;i+=4){
   const delta=Math.max(Math.abs(baked[i]-repeat[i]),Math.abs(baked[i+1]-repeat[i+1]),
    Math.abs(baked[i+2]-repeat[i+2]))
   if(delta>8)changed++
   peak=Math.max(peak,delta)
  }
  return {image:canvas.toDataURL(),valid:valid(x,z),position:C.position.toArray(),
   changed,peak,baked:!sun.shadow.needsUpdate,error:gl.getError(),lost:gl.isContextLost()}
 }finally{
  delete performance.now
 }
}`

async function capture(page,dir,views){
  const results=[]
  for(const [name,pose] of Object.entries(views)){
    const {image,...state}=await page.evaluate(v=>globalThis.reviewView(v),pose)
    assert(!state.lost&&!state.error&&image.startsWith('data:image/png;base64,'),name)
    await writeFile(join(dir,name+'.png'),Buffer.from(image.split(',')[1],'base64'))
    results.push({name,pose,...state})
  }
  return results
}

async function report(dir,results){
  const cards=results.map(({name,valid})=>`<figure><img src="${name}.png" alt="${name}">
    <figcaption>${name}${valid?'':' — BLOCKED'}</figcaption></figure>`).join('\n')
  await writeFile(join(dir,'views.json'),JSON.stringify(results,null,2))
  await writeFile(join(dir,'index.html'),`<!doctype html><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>Object review</title>
    <style>body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));
    background:#18202a;color:white;font:18px system-ui}figure{margin:8px}img{width:100%}</style>${cards}`)
  console.log(join(dir,'index.html'))
  for(const r of results)assert(r.valid,'Blocked camera: '+r.name)
}

function checkRepeat(results){
  for(const r of results){
    console.log(r.name,r.changed,'pixels changed by >8; peak',r.peak)
    assert(r.baked&&r.changed===0,'Check shadow update: '+r.name)
  }
}

async function main(){
  for(const views of Object.values(families)){
    for(const name of Object.keys(views))assert.match(name,/^[a-z0-9-]+$/i)
  }
  const family=process.argv[2]
  if(!family)return console.log('Available review sets:',Object.keys(families).join(', '))
  assert(Object.hasOwn(families,family),'Unknown review set: '+family)
  const repeat=process.argv.includes('--rebake')
  if(repeat)assert.equal(family,'exterior-rebake','Use exterior-rebake for the static shadow comparison')
  const dir=await mkdtemp(join(tmpdir(),'review-'+family+'-'))
  const browser=await chromium.launch()
  try{
    const page=await browser.newPage({viewport:repeat?{width:608,height:380}:{width:896,height:560}})
    page.setDefaultTimeout(240000)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await setup(page,repeat?repeatHook:hook)
    await page.waitForFunction(()=>typeof globalThis.reviewView==='function')
    const results=await capture(page,dir,families[family])
    await report(dir,results)
    if(repeat)checkRepeat(results)
    assert.deepEqual(errors,[])
  }finally{
    await browser.close()
  }
}

await main()
