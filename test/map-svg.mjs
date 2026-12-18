import assert from 'node:assert/strict'
import {frederikVII,squareMapTrees} from '../src/city/square-plan.js'
import {borsgade,vindebrogade} from '../src/city/waterfront-plan.js'
import {createWalkMap} from '../src/navigation/map.js'
import {arrivalOpen} from '../src/royal/arrival.js'
import {vestibuleOpen} from '../src/royal/vestibule.js'
import {boxOpen} from '../src/navigation/box-route.js'
import {royalRooms} from '../src/royal/plan.js'

const plan={style:{},setAttribute(){}}
const chart={dataset:{},insertBefore(){},querySelector:()=>plan}
const map=createWalkMap({}, {yaw:0},{$:id=>id==='chart'?chart:{style:{}},windowPlaces:[]})
const problems=[]
function check(ok,name){
  if(!ok)problems.push(name)
}
function drawing(layer){
  map.drawWalkMap(0,0,layer)
  return plan.innerHTML
}
function coordinate(svg){
  const [a,b,c,d,e,f]=svg.match(/matrix\(([^)]+)\)/)[1].split(' ').map(Number)
  return (u,v)=>[(d*(u-e)-c*(v-f))/(a*d-b*c),(a*(v-f)-b*(u-e))/(a*d-b*c)]
}
function squareRegistration(lines,pin,world){
  // Independent OSM control in the same frame as the walk, node 2529850222.
  const [,x,z]=lines.match(/<circle cx="([^"]+)" cy="([^"]+)" r="4.5"/)
  assert.deepEqual([+x,+z],frederikVII)
  check(Math.hypot(+x+.892672,+z+119.640074)<.001,'Frederik VII')
  const [u,v]=world(pin[1],pin[2])
  check(Math.hypot(u-x,v-z)>12,'Slotspladsen covers statue')
  const planting=lines.split('<g fill="#9eb38d"')[1].split('<g fill="#cca88d"')[0]
  const trees=[...planting.matchAll(/<circle cx="([^"]+)" cy="(-[^"]+)" r="[^"]+"/g)]
    .map(([,a,b])=>[+a,+b]).filter(([,b])=>b<-100)
  assert.deepEqual(trees,squareMapTrees)
  check(trees.length===12&&trees.every(([,b],i)=>!i||b<trees[i-1][1]),'Børsgade planting')
}

function bridgeRegistration(lines){
  // The road must connect to the through street and reach the far bank,
  // even where the exterior viewBox cuts off the rest of the bridge.
  const roads=lines.split('stroke-width="10">')[1].split('</g>')[0]
  const west=roads.split('M').find(path=>path.startsWith(borsgade[0]+' L'+vindebrogade.at(-1)))
  assert.deepEqual(west.split('L')[1].split(' '),vindebrogade.slice().reverse().map(String))
  for(const [index,x,z] of [[0,-150.1,-116.85],[8,29.45,-196.26],[13,158.12,-271.86]]){
    const paths=roads.split('M').filter(path=>path.startsWith(borsgade[index]+' '))
    check(paths.some(path=>path.includes('L'+x+' '+z)),'bridge '+index)
  }
}

function exterior(){
  const svg=drawing('grounds')
  const world=coordinate(svg)
  const [lines,markers]=svg.split('<g fill="#665649">')
  const anchors=[[-106,-48],[-15,-100],[0,-60],[-73,-18.5],[0,25],[0,119],[0,211],[73,-18.5],[54.5,-18.5]]
  const pins=[...markers.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
  assert.equal(pins.length,anchors.length)
  squareRegistration(lines,pins[1],world)
  bridgeRegistration(lines)
  pins.forEach(([,u,v],i)=>{
    const [x,z]=world(u,v),[a,b]=anchors[i]
    check(Math.hypot(x-a,z-b)<1.5,'grounds '+i)
    check(lines.includes(u+' '+v)||lines.includes('M258 '+v+'H'+u),'grounds leader '+i)
  })
  console.log('grounds',pins.length)
}
function clearKey(layer,y,x,b,w,cy,label){
  if(layer!=='ground'&&layer!=='red')return
  check(x-w/2>=82||b<y||b-3.5>y+8.5,'key hides '+label)
  check(cy<y||cy>y+8.5,'key hides pin '+label)
}
function clearText(boxes,x,b,w,label){
  for(const [a,d,width,name] of boxes)
    check(Math.abs(b-d)>=3.9||Math.abs(x-a)>=(Number(w)+width)/2,'overlap '+name+' '+label)
}
function inside(layer,n){
  const svg=drawing(layer),world=coordinate(svg)
  const matches=[...svg.matchAll(/L([\d.]+) ([\d.]+)" stroke="#766550"[^>]+>\s*<circle cx="([^"]+)" cy="([^"]+)"[^>]+>\s*<text x="([^"]+)" y="([^"]+)" textLength="([^"]+)"[^>]*>([^<]+)/g)]
  assert.equal(matches.length,n)
  const key=svg.match(/translate\(0 ([\d.]+)\)">\s*<rect width="/)
  const y=Number(key?.[1]??0)
  const boxes=[]
  const points={}
  for(const [,u,v,cx,cy,tx,ty,w,label] of matches){
    const x=Number(tx),b=Number(ty)
    check(u===cx&&v===cy,'leader '+label)
    check(cx>0&&cx<108&&cy>0&&cy<56,'pin '+label)
    clearKey(layer,y,x,b,w,cy,label)
    clearText(boxes,x,b,w,label)
    boxes.push([x,b,Number(w),label])
    points[label]=world(cx,cy)
  }
  console.log(layer,matches.length,JSON.stringify(points,(_,v)=>typeof v==='number'?+v.toFixed(2):v))
  return points
}
// Sample the path actually drawn on the SVG against walkable strips.
function trace(path,valid){
  const [start,...runs]=path.match(/[MHV][-\d. ]+/g)
  let [x,z]=start.slice(1).split(' ').map(Number)
  let blocked=0,total=0
  for(const segment of runs){
    const tx=segment[0]==='H'?Number(segment.slice(1)):x
    const tz=segment[0]==='V'?Number(segment.slice(1)):z
    const n=Math.ceil(Math.hypot(tx-x,tz-z)*20)
    for(let i=1;i<=n;i++){
      if(!valid(x+(tx-x)*i/n,z+(tz-z)*i/n))blocked++
      total++
    }
    x=tx;z=tz
  }
  console.log(start,blocked,'blocked of',total)
  check(!blocked,start+' blocked')
}
exterior()
inside('ground',10)
inside('upper',13)
inside('red',3)
const visitor=inside('visitor',5)
const [doorX,doorZ]=visitor['Den Røde Gang']
check(Math.abs(doorX-42.58)<.02&&Math.abs(doorZ+28)<.02,'red turn')
const [stairX,stairZ]=visitor['Trappe til logen']
check(stairX>=47&&stairX<=53&&stairZ>=-29.8&&stairZ<=-25.9,'visitor stair')
inside('arrival',8)
const royal=inside('royal',8)
for(const room of royalRooms){
  if(!royal[room.name])continue
  const [x,z]=royal[room.name]
  check(x>=room.x0-.01&&x<=room.x1+.01&&z>=room.z0-.01&&z<=room.z1+.01,room.name)
}
const arrival=drawing('arrival')
trace(arrival.match(/M-42\.5 -24\.5V7[^"]+/)[0],arrivalOpen)
trace(arrival.match(/M-42\.5 -24\.5V-[^"]+/)[0],arrivalOpen)
trace(arrival.match(/M-2\.23 -59H[^"]+/)[0],(x,z)=>x>=-5.61||vestibuleOpen(x,z)||arrivalOpen(x,z))
const box=drawing('box')
trace(box.match(/M23\.3 -60\.4V[^M"]+/)[0],boxOpen)
assert.equal([...box.matchAll(/<rect /g)].length,8)
assert.deepEqual(problems,[])
