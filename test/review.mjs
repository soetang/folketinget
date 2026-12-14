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

async function main(){
  for(const views of Object.values(families)){
    for(const name of Object.keys(views))assert.match(name,/^[a-z0-9-]+$/i)
  }
  const family=process.argv[2]
  if(!family)return console.log('Available review sets:',Object.keys(families).join(', '))
  assert(Object.hasOwn(families,family),'Unknown review set: '+family)
  const dir=await mkdtemp(join(tmpdir(),'review-'+family+'-'))
  const browser=await chromium.launch()
  try{
    const page=await browser.newPage({viewport:{width:896,height:560}})
    page.setDefaultTimeout(240000)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await setup(page,hook)
    await page.waitForFunction(()=>typeof globalThis.reviewView==='function')
    await report(dir,await capture(page,dir,families[family]))
    assert.deepEqual(errors,[])
  }finally{
    await browser.close()
  }
}

await main()
