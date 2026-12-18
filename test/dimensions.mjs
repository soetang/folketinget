// Run node test/dimensions.mjs [output.json] on each revision. Report
// measurements separately from the private reference photos and annotations.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {boot} from './host.mjs'

const app=boot()
app.finish()
const {T,hall,out}=app.doors
const sections={}

function measure(key,read){
  try{
    const values=read()
    assert(Object.values(values).every(Number.isFinite),'invalid measurement')
    sections[key]={values}
  }catch(error){
    sections[key]={unmeasured:error.message}
    process.exitCode=1
  }
}

// The endpoints bracket a transition on a specified cross-section.
// Missing lining, off-axis geometry and unbracketed edges are not passes.
function edge(a,b,inside){
  assert(inside(a)&&!inside(b),'unbracketed edge: '+[a,b])
  for(let i=0;i<14;i++){
    const m=(a+b)/2
    if(inside(m))a=m
    else b=m
  }
  return (a+b)/2
}

function distance(scene,x,y,z,dx,dz,objects,far){
  const origin=scene.localToWorld(new T.Vector3(x,y,z))
  const direction=new T.Vector3(dx,0,dz).transformDirection(scene.matrixWorld)
  return new T.Raycaster(origin,direction,0,far).intersectObjects(objects,false)[0]?.distance
}

function opaque(o){
  return o.isMesh&&!o.material.transparent
}

function press(){
  const solid=hall.children.filter(opaque)
  function gap(x,y){
    const d=distance(hall,11.45,y,3+x,1,0,solid,4)
    assert(d,'no press lining')
    return d>1.75
  }
  const span=y=>edge(0,1.6,x=>gap(x,y))-edge(0,-1.6,x=>gap(x,y))
  const width=span(3.35)
  assert(Math.abs(span(3.15)-width)<.02,'inconsistent jambs')
  const top=edge(3.35,4.23,y=>gap(.07,y))
  const sill=edge(3.35,2.4,y=>gap(.07,y))
  return {width,height:top-sill,top,sill}
}

function counter(side){
  const oak=hall.children.filter(o=>opaque(o)&&o.material.map===app.furniture.oak)
  const hit=x=>distance(hall,side*x,1.3,-2.35,0,-1,oak,1.37)
  const mid=hit(4.7)
  assert(mid,'no oak face')
  // Include the quarter-round returns, but not the rear ledge.
  const inside=x=>Math.abs(hit(x)-mid)<.19
  const outer=edge(4.7,6.6,inside),inner=edge(4.7,3.16,inside)
  return {width:outer-inner,inner,outer,front:-2.35-mid}
}

function screens(){
  const bounds=[]
  for(const board of hall.children.filter(opaque)){
    const image=board.material.map?.image
    if(image?.width!==960||image.height!==540)continue
    board.geometry.computeBoundingBox()
    for(let i=0;i<board.count;i++){
      const m=new T.Matrix4()
      board.getMatrixAt(i,m)
      bounds.push(board.geometry.boundingBox.clone().applyMatrix4(m.premultiply(board.matrix)))
    }
  }
  assert.equal(bounds.length,2,'expected two agenda screens')
  const [a,b]=bounds.map(box=>box.getCenter(new T.Vector3()))
  const [l,r]=bounds.map(box=>box.getSize(new T.Vector3()))
  return {spacing:Math.abs(a.x-b.x),width:(l.x+r.x)/2,height:(l.y+r.y)/2,offset:Math.abs(a.y-b.y)}
}

// Look for the outer boxes, not the circular face or the shutter insert.
// The passage wall is 340 mm thick; both cases sit on its surface.
function clockCases(){
  const m=new T.Matrix4(),parts=[]
  const inverse=out.matrixWorld.clone().invert()
  out.traverse(o=>{
    if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry')return
    const parent=inverse.clone().multiply(o.matrixWorld)
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      m.premultiply(parent)
      const [width,,,,,height,,,,,,,x,y,z]=m.elements
      if(Math.abs(x-77.16)<.01&&Math.abs(z-100.88)<.3&&Math.abs(y-4.1)<.6&&width>.5)
        parts.push({width,height,z})
    }
  })
  const clock=parts.filter(p=>p.z>100.88)
  const shutter=parts.filter(p=>p.z<100.88-.16).sort((a,b)=>b.width-a.width)
  assert.equal(clock.length,1,'expected a single clock case')
  assert.equal(shutter.length,2,'expected shutter frame and insert')
  return {clock:clock[0].width,shutter:shutter[0].width,shutterH:shutter[0].height}
}

function clockDoor(side){
  const wall=[]
  out.traverse(o=>{if(opaque(o))wall.push(o)})
  const clear=(x,y)=>distance(out,77.16+x,y,100.88+side*.65,0,-side,wall,1.3)===undefined
  const span=y=>edge(0,2.57,x=>clear(x,y))-edge(0,-2.57,x=>clear(x,y))
  const width=span(1.6)
  assert(Math.abs(width-span(.85))<.02,'inconsistent clock jambs')
  const top=edge(1.6,3.17,y=>clear(0,y))
  // Measure down to the built paving rather than assuming a floor level.
  const origin=out.localToWorld(new T.Vector3(77.16,1,100.88+side*.42))
  const floor=new T.Raycaster(origin,new T.Vector3(0,-1,0),0,1.1).intersectObjects(wall,false)[0]
  assert(floor,'no stable floor')
  return {width,height:top-1+floor.distance}
}

function deskLips(){
  const meshes=hall.children.filter(o=>o.isInstancedMesh)
  const joinery=meshes.filter(o=>o.material.color?.getHex()===0xb17440&&o.material.map===app.furniture.oak)
  assert.equal(joinery.length,1)
  const desk=joinery[0],M=new T.Matrix4(),v=new T.Vector3()
  desk.getMatrixAt(0,M)
  function lip(x,r,base){
    const pos=desk.geometry.attributes.position
    const box=new T.Box3()
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(M)
      if(Math.abs(v.x-x)<r && v.y>base+.001)box.expandByPoint(v)
    }
    assert(!box.isEmpty())
    const w=box.max.x-box.min.x,h=box.max.y-base
    return {w,h}
  }
  const speaker=lip(1.74,.65,1.89),chair=lip(0,.70,2.12)
  return {width:speaker.w,height:speaker.h,chairW:chair.w,chairH:chair.h}
}

function isSpindle(x,y,z){
  return Math.abs(z-3)<1.31&&Math.abs(x)>11.8&&Math.abs(y-4.62)<.05
}

function isRail(x,y,b){
  return x < -11.8&&x > -12.7&&y>4.9&&y<5.4&&b.min.z<2&&b.max.z>4
}

function isCup(o){
  return o.geometry.type==='LatheGeometry'&&o.material.map?.image?.height===384
}

function clockParts(){
  const meshes=hall.children.filter(o=>o.isInstancedMesh)
  const M=new T.Matrix4(),v=new T.Vector3()
  let cupHeight
  const cups=[[],[]],rails=[]
  for(const o of meshes){
    const cup=isCup(o)
    if(!cup&&o.geometry.type!=='BoxGeometry')continue
    o.geometry.computeBoundingBox()
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,M)
      const b=o.geometry.boundingBox.clone().applyMatrix4(M)
      const {x,y,z}=b.getCenter(v)
      if(cup&&isSpindle(x,y,z)){cups[+(x>0)].push(z);cupHeight=b.max.y-b.min.y}
      if(isRail(x,y,b))rails.push([x,y,b.max.y,b.max.z-b.min.z])
    }
  }
  return {cups,rails,cupHeight}
}

function clockBanks(){
  const {cups,rails,cupHeight}=clockParts()
  const brass=rails.filter(r=>r[3]>4&&r[3]<5)
  assert.equal(brass.length,1)
  const cap=Math.max(...rails.filter(r=>r[3]>15).map(r=>r[2]))
  const result={lift:brass[0][1]-cap,cupHeight}
  for(const [i,zs] of cups.entries()){
    zs.sort((a,b)=>a-b)
    const n=zs.length
    assert(n>=4&&n%2===0&&zs.filter(z=>z<3).length===n/2,'unpaired clock spindles')
    const name=i?'press':'royal'
    result[name+'Count']=n/2
    result[name+'Span']=zs.at(-1)-zs[0]
    result[name+'Pitch']=(zs.at(-1)-zs[n/2]+zs[n/2-1]-zs[0])/(n-2)
  }
  return result
}

function royalPair(suite,kind,index) {
  const meshes=suite.children.filter(o=>o.isInstancedMesh)
  function unique(test){
    const found=meshes.filter(test)
    assert.equal(found.length,1,'expected one matching royal mesh')
    return found[0]
  }
  function bounds(o,index,keep=()=>true){
    const m=new T.Matrix4(),v=new T.Vector3(),box=new T.Box3()
    o.getMatrixAt(index,m)
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m)
      if(keep(v))box.expandByPoint(v)
    }
    assert(!box.isEmpty(),'missing royal landmark')
    return {center:box.getCenter(new T.Vector3()),size:box.getSize(new T.Vector3())}
  }

  const pair=kind==='cloth'?endCloths():chandeliers()
  pair.sort((a,b)=>a.center.x-b.center.x)
  const [left,right]=pair
  const pitch=right.center.x-left.center.x
  assert(pitch>0&&Math.abs(left.center.z-right.center.z)<.1,'not a transverse pair')
  return {pitch,width:left.size.x,height:left.size.y,rightWidth:right.size.x,rightHeight:right.size.y}

  function endCloths(){
    const cloth=unique(o=>o.material.map?.image?.width===1536&&o.material.map.image.height===1152)
    const z=index===0?-25.4:-65.4
    return [-1,1].map(s=>bounds(cloth,0,v=>Math.abs(v.z-z)<.45&&s*(v.x+38.6)>0))
  }
  function chandeliers(){
    const glass=unique(o=>o.count===6&&o.material.roughness===.14&&!o.material.transparent)
    const lamps=Array.from({length:6},(_,i)=>bounds(glass,i)).sort((a,b)=>a.center.z-b.center.z)
    return lamps.slice(2*index,2*index+2)
  }
}

// The two outer jambs end at the spring of the semicircular head.
// Use their inner edges so the projecting surround is excluded.
function museumLight(axis){
  const inv=out.matrixWorld.clone().invert(),m=new T.Matrix4(),jambs=[]
  out.traverse(o=>{
    if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry')return
    const parent=inv.clone().multiply(o.matrixWorld)
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      m.premultiply(parent)
      const [,,,,,h,,,,,d,,x,y,z]=m.elements
      if(Math.abs(x-91.8)<.3&&Math.abs(z-axis)<2&&Math.abs(d-.16)<.001&&h>2&&y<3)
        jambs.push({sill:y-h/2,spring:y+h/2,edge:Math.abs(z-axis)-d/2,side:Math.sign(z-axis)})
    }
  })
  assert.equal(jambs.length,2,'expected two outer museum jambs')
  const [a,b]=jambs
  assert(a.side*b.side<0&&Math.abs(a.edge-b.edge)<.001)
  assert(Math.abs(a.sill-b.sill)<.001&&Math.abs(a.spring-b.spring)<.001)
  return {sill:a.sill,height:a.spring+a.edge-a.sill}
}

function pavilion(center){
  out.updateMatrixWorld(true)
  const inv=out.matrixWorld.clone().invert(), m=new T.Matrix4(), pieces=[]
  out.traverse(o=>{
    if(!o.isInstancedMesh)return
    const parent=inv.clone().multiply(o.matrixWorld)
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      m.premultiply(parent)
      const [w,,,,,h,,,,,d,,x,y,z]=m.elements
      if(Math.abs(z-41.19)<.005&&y>8&&y<24)pieces.push({w,h,d,x,y})
    }
  })

  const local=pieces.filter(p=>Math.abs(p.x-center)<12)
  const bars=local.filter(p=>Math.abs(p.d-.096)<.001&&p.w>1&&p.h<.11)
  const axes=[...new Set(bars.filter(p=>p.y>18).map(p=>p.x))].sort((a,b)=>a-b)
  assert.equal(axes.length,5,'expected five upper window axes')
  const row=bars.filter(p=>p.x===axes[2]).sort((a,b)=>a.y-b.y)
  const fan=row.filter(p=>p.y<16), upper=row.filter(p=>p.y>18)
  assert(fan.length>=2&&upper.length>=2)
  const rings=local.filter(p=>p.x===axes[2]&&Math.abs(p.y-fan.at(-1).y)<.01&&Math.abs(p.d-1.3)<.001)
  assert.equal(rings.length,1,'expected outer fanlight ring')
  const pitch=(axes[3]-axes[1])/2
  const fanH=fan.at(-1).y+rings[0].h-fan[0].y, upperH=upper.at(-1).y-upper[0].y

  const outer=(axes[1]-axes[0]+axes[4]-axes[3])/2
  return {pitch,outer,fanW:fan[0].w,upperW:upper[0].w,fanH,upperH}
}

for(let i=0;i<2;i++)measure('cloth'+i,()=>royalPair(app.doors.suite,'cloth',i))
for(let i=0;i<3;i++)measure('glass'+i,()=>royalPair(app.doors.suite,'glass',i))
app.visit(17)
measure('west',()=>pavilion(-40.5))
measure('east',()=>pavilion(40.5))
app.visit(5)
hall.updateMatrixWorld(true)
measure('lip',deskLips)
measure('clock',clockBanks)
measure('press',press)
measure('left',()=>counter(-1))
measure('right',()=>counter(1))
measure('screens',screens)
app.visit(34)
out.updateMatrixWorld(true)
measure('museumNorth',()=>museumLight(61.31))
measure('museumSouth',()=>museumLight(71.19))
measure('cases',clockCases)
measure('horse',()=>clockDoor(1))
measure('coach',()=>clockDoor(-1))
const result=JSON.stringify({unit:'m',counts:'*Count',sections},null,2)+'\n'
if(process.argv[2])writeFileSync(process.argv[2],result)
else console.log(result)
