import * as T from 'three'
import {storm,prinsens,stormSides,prinsensSides,eastRoad,westQuay,westQuayZ,eastQuay,islandQuay,edgeAt} from './southern-spans.js'

const reverse=path=>path.slice().reverse()
const shift=(path,d)=>path.map(([x,z])=>[x+d,z])
const kerb=0xb6aea1

export function buildSouthernSpans(geometry,{lay,course,asphalt,paving,left,right,nybrogade}){
  const {obj,surface}=geometry
  const stone=surface('granite_wall',.26,.36,0x948a7c)
  const eastLeft=shift(eastRoad,-3.78),eastRight=shift(eastRoad,3.78)
  lay(asphalt,[[...eastLeft,...reverse(eastRight)]],.014)
  const mouth=nybrogade.slice(0,-1),mouthX=edgeAt(nybrogade,nybrogade.at(-1)[1]-3.2)
  for(const d of [-3.9,3.9]){
    const x=mouthX+d
    course([[...shift(mouth,d),[x,westQuayZ(x)-3.2]]],.13,-.04,.105,kerb)
  }
  course([nybrogade],3.8,-.025,.012,asphalt)
  junction(westQuay,left,right,241.66)
  junction(eastQuay,eastLeft,eastRight,239.945)
  // Leave the island-side T junction open towards the harbour.
  const spur=islandQuay.slice()
  spur[0]=[95.3,196.3]
  across(spur)
  const near=196.3-3.2,far=196.3+3.2
  course([[[edgeAt(eastRight,near),near],[161.028,191.79],[175,191.511]],
    [[edgeAt(eastRight,far),far],[161.028,198.19],[175,197.911]]],.12,-.04,.105,kerb)
  bridge(storm,stormSides,left,right)
  bridge(prinsens,prinsensSides,eastLeft,eastRight)
  // Prinsens Bro ends flush with each quay. Carry the slab on seats
  // straddling the cut; do not extend the wearing surface into the bank.
  for(const end of [prinsens.slice(1,4),[prinsens[0],prinsens[5],prinsens[4]]]){
    const seat=d=>end.map(([x,z])=>[x,z+d])
    solid([...seat(-.34),...reverse(seat(.34))],stone,-2.14,-.86)
  }

  function across(path){
    const row=d=>path.map(([x,z])=>[x,z+d])
    lay(asphalt,[[...row(-3.2),...reverse(row(3.2))]],.008)
  }

  function junction(path,west,east,z){
    across(path)
    const paths=[]
    for(const lane of [west,east]){
      const a=z-3.2,b=z+3.2
      const top=[...lane.filter(p=>p[1]<a),[edgeAt(lane,a),a]]
      if(lane===eastRight){
        paths.push([top[0],[edgeAt(lane,193.1),193.1]])
        paths.push([[edgeAt(lane,199.5),199.5],...top.filter(p=>p[1]>199.5)])
      }else paths.push(top)
      paths.push([[edgeAt(lane,b),b],...lane.filter(p=>p[1]>b)])
    }
    const ends=[path[0],path.at(-1)]
    for(const d of [-3.2,3.2]){
      const v=z+d
      if(path===westQuay)quayKerbs(paths,d,edgeAt(west,v))
      else paths.push([[ends[0][0],ends[0][1]+d],[edgeAt(west,v),v]])
      paths.push([[edgeAt(east,v),v],[ends[1][0],ends[1][1]+d]])
    }
    course(paths,.12,-.04,.105,kerb)
  }

  // Follow the bends on both sides. Leave the mouths at Magstræde
  // and Nybrogade open on the north side only.
  function quayKerbs(paths,d,end){
    const ranges=d<0?[[-177.9,mouthX-3.9],[mouthX+3.9,end]]:[[-191.4,end]]
    const at=x=>[x,westQuayZ(x)+d]
    for(const [a,b] of ranges){
      const middle=westQuay.filter(([x])=>x>a&&x<b).map(([x])=>at(x))
      paths.push([at(a),...middle,at(b)])
    }
  }

  function solid(points,m,bottom,top){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    const g=new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false})
    obj(g,m,0,bottom,0,1,1,1,0,-Math.PI/2)
  }

  function bridge(deck,sides,west,east){
    const isStorm=deck===storm
    solid(deck,stone,isStorm?-.19:-.9,-.005)
    if(isStorm)arches(obj,stone)
    else for(const z of [212,222]){
      const a=edgeAt(sides[0],z),b=edgeAt(sides[1],z)
      geometry.box(0x484742,(a+b)/2,-1.46,z,b-a-.16,1.34,1.7)
    }
    for(const [i,side] of sides.entries()){
      const lane=i?east:west
      const a=side[0][1],b=side.at(-1)[1]
      const inside=[[edgeAt(lane,a),a],...lane.filter(([,z])=>z>a&&z<b),[edgeAt(lane,b),b]]
      solid([...side,...reverse(inside)],paving,-.005,.046)
      parapet(geometry,course,shift(side,i?-.23:.23),isStorm)
    }
  }
}

// Sweep the arch profile in transverse slices. Split the masonry at both
// turns of the east parapet so no face triangulates across the flare.
function arches(obj,stone){
  const pitch=8.3933,points=[],uv=[]
  const cuts=stormSides[1].slice(1,-1).map(p=>p[1])
  function face(a,b,c,d){
    for(const p of [a,b,d,b,c,d]){
      points.push(...p)
      uv.push(p[0]+p[2],p[1]+p[0])
    }
  }
  function slice(z,h){
    const [x,u]=stormSides.map(side=>edgeAt(side,z))
    return [[x,-.16,z],[u,-.16,z],[u,h,z],[x,h,z]]
  }
  let prev=slice(208.002,-2.13)
  function span(z,h){
    const next=slice(z,h)
    for(let i=0;i<4;i++){
      if(i!==2&&Math.abs(z-prev[0][2])<1e-6)continue
      const j=(i+1)%4
      face(prev[i],next[i],next[j],prev[j])
    }
    prev=next
  }
  for(const centre of [220.925-pitch,220.925,220.925+pitch]){
    const a=centre-3.61,b=centre+3.61
    span(a,-2.13)
    const stations=Array.from({length:25},(_,i)=>centre-3.61*Math.cos(Math.PI*i/24))
    stations.push(...cuts.filter(z=>z>a&&z<b))
    for(const z of stations.sort((x,y)=>x-y)){
      const rise=Math.sqrt(Math.max(0,1-((z-centre)/3.61)**2))
      span(z,-1.48+1.14*rise)
    }
    span(b,-2.13)
  }
  span(233.918,-2.13)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  obj(g,stone,0,0,0,1,1,1)
}

function parapet({box,iron},course,path,wide){
  course([path],.219,-.03,.15,0x756d62)
  course([path],.041,.97,1.05,iron)
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[u,v]=path[j],dx=u-a,dz=v-b
    const l=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.ceil(l/1.5)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      box(0xa59c90,a+dx*t,.105,b+dz*t,.45,.13,l/n-.012,yaw)
    }
    const posts=Math.ceil(l/(wide?.5:1))
    for(let i=j===1?0:1;i<=posts;i++){
      const x=a+dx*i/posts,z=b+dz*i/posts
      box(iron,x,.58,z,.065,.87,.065,yaw)
      box(iron,x,.186,z,.116,.036,.116,yaw)
    }
  }
}
