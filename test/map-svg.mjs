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

function portalRegistration(svg){
  const place=map.walkPlans.grounds.placeAt
  for(const [x,z,id] of [
    [-78.31,-66,19],[78.78,-66.335,19],[-59.61,-66,27],[61.4,-66,8],
    [-78.31,-74,6],[78.78,-74,6],[-77.65,-22.39,27],[80,-17.36,8],
    [-112.7,-82,'Christiansborg Slotskirke'],[-34.7,-23.84,'Dronningeporten'],
    [57.6,-17.36,9],[100,-53.36,'Proviantpassagen'],[100,-3.765,'Rigsarkivet'],
    [61.9,32,8],[92.3,36.5,8],[92.1,38,'Tøjhusgade'],[77.16,132.54,34]
  ])assert.equal(place(x,z),id,`grounds alias at ${x},${z}`)
  const body=svg.match(/<polygon fill="#b77870"[^>]+points="([^"]+)"/)[1]
    .split(' ').map(pair=>pair.split(',').map(Number))
  // Independent controls from OSM 381945167: both bows, wall ends and inner court.
  for(const [x,z] of [[-43.23,-80.76],[43.86,-80.46],[-57.94,42.85],[57.68,42.6],
    [-34.54,-51.46],[34.11,-51.36]])
    check(body.some(([a,b])=>Math.hypot(x-a,z-b)<.25),'palace '+x+','+z)
  // The mapped axes must also span both wall faces in the actual drawing.
  const paths=[...svg.matchAll(/M(-?[\d.]+) (-?[\d.]+)V(-?[\d.]+)/g)]
  for(const [x,front,rear] of [[-78.31,-72.83,-59.64],[-59.61,-72.83,-59.64],
    [78.78,-72.87,-59.8],[61.4,-72.87,-59.8],[61.9,27.75,36.55]])
    check(paths.some(([,u,a,b])=>+u===x&&a<=front&&b>=rear),'portal '+x)
}

function exterior(){
  const svg=drawing('grounds')
  const world=coordinate(svg)
  const [lines,markers]=svg.split('<g fill="#665649">')
  const anchors=[[-112.7,-47.45],[-15,-100],[0,-60],[-77.65,-22.39],[0,25],[0,119],[0,211],[80,-17.36],[57.6,-17.36]]
  const pins=[...markers.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)]
  assert.equal(pins.length,anchors.length)
  portalRegistration(lines)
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
const ground=inside('ground',10)
check(Math.hypot(ground.Indgang[0]-57.6,ground.Indgang[1]+17.36)<.01,'foyer entry')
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
