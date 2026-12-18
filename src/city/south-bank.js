import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Frederiksholms Kanal. Palace metres from © OpenStreetMap contributors
// (ODbL), ways 540040453 and 540040451. Split both edges at every
// change of direction, keeping the Marmorbroen landing cuts at ±14.
// Each section is x, island Z, city Z.
export const canalSections=[
  [-109.057,208.335,233.515],[-107.64,208.281,233.541],[-105.615,208.367,233.578],
  [-100.168,208.774,233.678],[-95.901,208.877,233.756],[-93.317,208.77,233.803],
  [-92.335,208.729,233.757],[-82.936,208.167,233.317],[-80.788,208.098,233.216],
  [-80.0,208.073,233.192],[-74.341,207.891,233.018],[-16.099,206.015,231.258],
  [-14,205.95,230.91],[-11.533,205.868,230.91],[-9,205.88,230.91],
  [9,205.88,230.91],[11.376,205.683,230.91],[14,205.61,230.91],
  [80.0,203.755,230.495],[84.771,203.621,230.473],[85.08,203.617,230.472],
  [91.367,203.531,230.38],[91.669,203.527,230.376],[97.206,203.446,230.301],
  [97.515,203.439,230.296],[102.243,203.324,230.157],[180.0,201.435,227.428]
]

export function shoreZ(x,side){
  const k=side<0?1:2
  for(let i=1;i<canalSections.length;i++){
    const a=canalSections[i-1],b=canalSections[i]
    if(x<=b[0])return a[k]+(x-a[0])*(b[k]-a[k])/(b[0]-a[0])
  }
  return canalSections.at(-1)[k]
}

// Share vertices along each transverse cut. The shader receives the
// interpolated shore pair even on the tapers into the adjoining spans.
export function strip(rows,uv=(x,z)=>[x,-z]){
  const pos=[],index=[],tex=[],limits=[]
  for(const [x,a,b] of rows){
    const j=pos.length/3
    if(j&&pos[3*j-4]!==pos[3*j-1])index.push(j-2,j-1,j)
    if(j&&a!==b)index.push(j,j-1,j+1)
    for(const z of [a,b]){
      pos.push(x,0,z)
      tex.push(...uv(x,z,z===a))
      limits.push(a,b)
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setAttribute('shores',new T.Float32BufferAttribute(limits,2))
  g.computeVertexNormals()
  return g
}

// Shear across the cut, keeping vertical joints on the same station.
// Retain the original stone repeat in metres on every reach.
export function buildCourses(obj){
  const courses=new Map()
  function beam(m,x,u,a,b,y,h,d,repeat=0){
    const g=quayBlock(x,u,a,b,h,d,repeat)
    g.translate((x+u)/2,y,(a+b)/2)
    if(!courses.has(m))courses.set(m,[])
    courses.get(m).push(g)
  }
  function finish(){
    for(const [m,parts] of courses)obj(mergeGeometries(parts),m,0,0,0,1,1,1)
  }
  return {beam,finish}
}

function quayBlock(x,u,a,b,h,d,repeat){
  const g=new T.BoxGeometry(u-x,h,d)
  const {position,uv,normal}=g.attributes
  for(let i=0;i<position.count;i++){
    const dx=position.getX(i)
    position.setZ(i,position.getZ(i)+dx*(b-a)/(u-x))
    if(repeat&&Math.abs(normal.getX(i))<.5)uv.setX(i,(dx+(x+u)/2+112)/repeat)
  }
  g.computeVertexNormals()
  return g
}

// Continue the same two coastlines around the outer waterfront cut.
const [end,north,south]=canalSections.at(-1)
export const outerIsland=[[end,north],[267,199.322]]
export const outerCity=[
  [end,south],[272.637,224.178],[276.773,224.031],[294.619,223.026],
  [294.895,223.01],[314.862,221.285],[316.54,221.005],[332.567,217.584],[335,216.991]
]
