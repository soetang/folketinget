// One matched row per metre, eye-height band, 45-degree heading and mode.
// Frame interval is wall time, NOT GPU execution time. WebGL events count
// requests, not cache misses. Candidate layers require an image comparison.
import assert from 'node:assert/strict'

function percentile(values,q){
  const sorted=values.slice().sort((a,b)=>a-b)
  return sorted[Math.ceil(sorted.length*q)-1]
}

function location({x,y,z,yaw,mode}){
  return [Math.floor(x),Math.floor(y),Math.floor(z),(Math.round(yaw*4/Math.PI)+8)%8,mode].join('/')
}

function group(frames){
  const cells=new Map()
  let prev
  for(const f of frames){
    assert(f.valid&&[f.x,f.y,f.z,f.yaw].every(Number.isFinite),'Invalid walk sample')
    const key=location(f)
    if(!cells.has(key))cells.set(key,[])
    const calls=f.draws.reduce((n,d)=>n+d[1],0)
    const triangles=f.draws.reduce((n,d)=>n+d[2],0)
    const jump=prev?[calls-prev.calls,triangles-prev.triangles]:[0,0]
    prev={calls,triangles}
    cells.get(key).push({...f,calls,triangles,jump})
  }
  return cells
}

function layerCost(rows){
  const totals=new Map()
  for(const {draws} of rows)for(const [name,count,triangles] of draws){
    const t=totals.get(name)??{name,calls:0,triangles:0}
    t.calls+=count
    t.triangles+=triangles
    totals.set(name,t)
  }
  return [...totals.values()].sort((a,b)=>b.calls-a.calls)
}

function summary(rows){
  const max=fn=>Math.max(...rows.map(fn))
  const sum=key=>rows.reduce((n,r)=>n+(r[key]??0),0)
  const result={samples:rows.length,calls:max(r=>r.calls),triangles:max(r=>r.triangles),
    addedCalls:max(r=>r.jump[0]),addedTriangles:max(r=>r.jump[1]),layers:layerCost(rows)}
  if(rows[0].cpu===undefined)return {...result,geometry:sum('geometry'),materials:sum('materials'),textures:sum('textures')}
  const intervals=rows.map(r=>r.cpu+r.wait)
  return {...result,links:sum('linkProgram'),compiles:sum('compileShader'),
    buffers:sum('bufferData')+sum('bufferSubData'),images:sum('texImage2D')+sum('texSubImage2D'),
    p50:percentile(intervals,.5),p95:percentile(intervals,.95),peakCPU:max(r=>r.cpu)}
}

function firstUse(tags,a,b){
  if(a.links>b.links||a.compiles>b.compiles)tags.push('first-pass shaders')
  if(a.buffers>b.buffers+20||a.images>b.images+5)tags.push('first-pass uploads')
  if(a.geometry>b.geometry+25||a.textures>b.textures+8)tags.push('new resources')
}

function flags(a,b,budget){
  const tags=[]
  firstUse(tags,a,b)
  if(a.addedCalls>=100||a.addedTriangles>=250000)tags.push('jump')
  if(a.layers.length>1&&a.layers[0].calls>=500*a.samples)tags.push('review '+a.layers[0].name)
  if(a.samples>=3&&Math.min(a.p50,b.p50)>budget)tags.push('persistent')
  if(a.p95>2*budget&&b.p95<=budget)tags.push('first-pass hitch')
  return tags
}

export function matrix(first,repeat,budget=1000/30){
  assert(first.length&&first.length===repeat.length,'Unequal walk lengths')
  const a=group(first),b=group(repeat),rows=[]
  for(const [key,frames] of a){
    assert.equal(b.get(key)?.length,frames.length,'Unmatched samples at '+key)
    const cold=summary(frames),warm=summary(b.get(key))
    rows.push({key,flags:flags(cold,warm,budget),first:cold,repeat:warm})
  }
  return rows
}
