// Bundled only by the headless review tool. No readbacks per frame.
export function monitor({R,C,visit,advance,face,valid,layers,mode}){
  const gl=R.getContext(),counts={}
  for(const key of ['compileShader','linkProgram','texImage2D','texSubImage2D','bufferData','bufferSubData']){
    const submit=gl[key].bind(gl)
    gl[key]=(...args)=>{counts[key]=(counts[key]||0)+1;return submit(...args)}
  }
  R.info.autoReset=false
  const render=R.render.bind(R)
  let draws=[]
  R.render=(scene,camera)=>{
    const {calls,triangles}=R.info.render
    render(scene,camera)
    draws.push([layers.get(scene)||'other',R.info.render.calls-calls,R.info.render.triangles-triangles])
  }
  async function frame(ms){
    for(const k in counts)counts[k]=0
    draws=[]
    R.info.reset()
    const before=performance.now()
    await new Promise(resolve=>globalThis.requestAnimationFrame(resolve))
    const start=performance.now()
    advance(ms)
    const cpu=performance.now()-start
    const {x,y,z}=C.position
    if(!valid(x,z))throw Error(`Invalid walk at ${x},${z}`)
    return {x,y,z,yaw:C.rotation.y,valid:true,mode:mode(),wait:start-before,cpu,draws,...counts}
  }
  async function walk(points,rows){
    const p=C.position
    for(const [x,z] of points){
      face(Math.atan2(p.x-x,p.z-z))
      globalThis.dispatchEvent(new globalThis.KeyboardEvent('keydown',{code:'KeyW',key:'w'}))
      for(let i=0;Math.hypot(p.x-x,p.z-z)>=.05;i++){
        if(i>=1000)throw Error(`Blocked near ${p.x},${p.z}`)
        rows.push(await frame(Math.min(65,Math.hypot(p.x-x,p.z-z)*170)))
      }
      globalThis.dispatchEvent(new globalThis.KeyboardEvent('keyup',{code:'KeyW',key:'w'}))
    }
  }
  return async ([start,...points])=>{
    const anchored=!Number.isInteger(start)
    visit(anchored?start.stop:start)
    await frame(16)
    if(anchored)await walk(start.via,[])
    const p=C.position,home=[p.x,p.z],rows=[]
    if(anchored){
      const [x,y,z]=start.xyz
      if(Math.hypot(p.x-x,p.z-z)>=.05||Math.abs(p.y-y)>=.2)throw Error('Missed starting point')
    }
    await walk([...points,...points.slice(0,-1).reverse(),home],rows)
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    if(gl.isContextLost()||gl.getError())throw Error('WebGL walk failed')
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',rows}
  }
}
