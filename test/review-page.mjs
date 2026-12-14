import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {build} from 'esbuild'

// Instrument an in-memory copy only. Exercise the normal camera, floor,
// collision and layer selection. Never expose a camera API in docs/.
async function instrument(hook){
  const source=await readFile('src/world.js','utf8')
  const loop='requestAnimationFrame(tick)'
  assert.equal(source.split(loop).length,3,'Check review hook after frame-loop changes')
  const contents=source.replaceAll(loop,'0')+'\n'+hook
  const result=await build({stdin:{contents,resolveDir:join(process.cwd(),'src')},bundle:true,write:false})
  return Buffer.from(result.outputFiles[0].contents)
}

export async function setup(page,hook){
  const files=new Map([['/bundle.js',await instrument(hook)]])
  for(const name of ['index.html','load-error.js','assets/horse.glb']){
    files.set('/'+name,await readFile('docs/'+name))
  }
  await page.route('**/*',route=>{
    const url=new URL(route.request().url()),body=files.get(url.pathname)
    if(url.origin!=='http://review.local'||!body)return route.abort()
    const contentType=url.pathname.endsWith('.js')?'text/javascript':
      url.pathname.endsWith('.html')?'text/html':'model/gltf-binary'
    return route.fulfill({body,contentType})
  })
  await page.goto('http://review.local/index.html')
}
