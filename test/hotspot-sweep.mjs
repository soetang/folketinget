// Seeded coverage search. valid() proposes legs; the real controller must
// accept them, reverse them, and reproduce the walk before they count.
import {matrix} from './hotspot-matrix.mjs'
import assert from 'node:assert/strict'

function random(seed){
  let state=seed>>>0
  return ()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
}

function cell({x,y,z,mode}){
  return [mode,Math.floor(x),Math.floor(y),Math.floor(z)].join('/')
}

function proposal(app,start,angle,length,seen){
  const dx=-Math.sin(angle),dz=-Math.cos(angle)
  let score=0,point,last
  for(let i=1;i<=length;i++){
    const x=start.x+dx*i*.1,z=start.z+dz*i*.1
    if(!app.valid(x,z,start))break
    const key=cell({...start,x,z})
    if(key!==last)score+=seen.has(key)?-.25:1
    last=key
    score+=.01
    if(i>=5)point=[x,z]
  }
  return {point,score}
}

function choose(app,rng,seen){
  const start=app.state(),offset=rng()*Math.PI*2
  const length=start.mode==='outside'?140:65
  let best=-Infinity,target
  for(let i=0;i<20;i++){
    const angle=offset+i*Math.PI/10
    const {point,score}=proposal(app,start,angle,Math.floor(length*(.4+.6*rng())),seen)
    const value=score+rng()*2
    if(point&&value>best){best=value;target=point}
  }
  return target
}

function plan(probe,stop,rng,covered,travel,legs){
  const {app}=probe
  const home=approach(probe,stop,travel),seen=new Set(covered),points=[],rows=[]
  for(let i=0;i<legs;i++){
    const target=choose(app,rng,seen)
    if(!target)break
    const samples=[]
    travel(probe,[target],samples)
    points.push(target)
    rows.push(...samples)
    for(const s of samples)seen.add(cell(s))
  }
  assert(points.length,'No open path')
  travel(probe,[...points.slice(0,-1).reverse(),[home.x,home.z]],rows)
  const end=app.state()
  assert(end.mode===home.mode&&Math.abs(end.y-home.y)<.2,'Wrong return floor')
  return {path:[stop,...points],rows}
}

function walkStop(probe,stop,rng,covered,travel,replay){
  const failures=[]
  for(let attempt=0;attempt<5;attempt++){
    try{
      probe.reset()
      const {path,rows}=plan(probe,stop,rng,covered,travel,Math.max(2,6-attempt))
      const repeat=replay(probe,path)
      const cells=matrix(rows,repeat)
      const before=covered.size
      for(const row of rows)covered.add(cell(row))
      return {path,failures,samples:rows.length,added:covered.size-before,cells}
    }catch(error){
      if(error.code!=='ERR_ASSERTION')throw error
      failures.push(error.message)
      probe.app.key('keyup','KeyW')
    }
  }
  return {failures,uncovered:true}
}

export function sweep(probe,travel,replay,seed,rounds){
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff,'Expected unsigned 32-bit seed')
  assert(Number.isInteger(rounds)&&rounds>=1&&rounds<=20,'Expected 1–20 rounds')
  const rng=random(seed),covered=new Set(),routes=[]
  for(let round=0;round<rounds;round++){
    for(const [stop,[name]] of probe.app.stops.entries()){
      const result=walkStop(probe,stop,rng,covered,travel,replay)
      routes.push({stop,name,round,...result})
      console.error(round,name,result.samples||'uncovered',result.added??result.failures)
    }
  }
  return {seed,rounds,stops:probe.app.stops.length,uniqueCells:covered.size,routes}
}

export function approach(probe,start,travel){
  const {app,frame}=probe
  if(Number.isInteger(start)){
    app.visit(start)
    return frame(16)
  }
  app.visit(start.stop)
  frame(16)
  travel(probe,start.via,[])
  const home=app.state()
  const [x,y,z]=start.xyz
  assert(Math.hypot(home.x-x,home.z-z)<.05&&Math.abs(home.y-y)<.2,'Wrong starting point or level')
  return home
}

export function explore(probe,travel,replay,seed,starts,limit){
  assert(Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff)
  assert(Number.isInteger(limit)&&limit>0)
  const rng=random(seed),covered=new Set(),routes=[],rejected=[],accepted=new Set()
  for(const {name,stop,via,xyz,inside} of starts){
    const key=xyz.map(Math.floor).join('/')
    if(accepted.has(key))continue
    const result=walkStop(probe,{stop,via,xyz},rng,covered,travel,replay)
    if(result.uncovered){
      rejected.push({name,xyz,failures:result.failures})
      continue
    }
    accepted.add(key)
    routes.push({name,stop,inside,xyz,...result})
    console.error(routes.length,name,xyz,result.samples,result.added)
    if(routes.length===limit)break
  }
  return {seed,requested:limit,uniqueCells:covered.size,routes,rejected}
}
