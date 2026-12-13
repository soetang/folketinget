import * as T from 'three'

// The two clipped runs leave an eleven-metre view to the tower. Keep a
// formal outline but let the leaves break the line of the shears.
const length=9.2,height=1.53,depth=1.7
const half=new T.Vector3(length/2,height/2,depth/2)
const inset=half.clone().subScalar(.085),low=inset.clone().negate()

// Use position, not vertex index, so the two UVs along a corner move together.
function clippedPoint(p){
  const inner=p.clone().clamp(low,inset)
  const n=p.clone().sub(inner).normalize()
  const {x,y,z}=p
  const fold=Math.sin(9*x+7*y+4*z)*Math.cos(14*z-5*y-2*x)
  const tip=Math.sin(37*x-17*y+21*z)
  const light=(.77+.34*y+.19*fold+.12*tip)*(.91+.14*Math.sin(x*2+z*4))
  const point=inner.addScaledVector(n,.084+.03*fold+.016*tip)
  n.x+=.18*tip
  n.y+=.24*fold
  return {point,n:n.normalize(),light,fold}
}

function clippedFoliage(){
  const g=new T.BoxGeometry(length,height,depth,32,6,6)
  const {position,normal,uv}=g.attributes,colors=[]
  const p=new T.Vector3()
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i)
    const {point,n,light,fold}=clippedPoint(p)
    const u=normal.getX(i)?p.z:p.x,v=normal.getY(i)?p.z:p.y
    uv.setXY(i,u*.64+.031*fold,v*.64+.038*Math.cos(u*5+v))
    position.setXYZ(i,point.x,point.y,point.z)
    normal.setXYZ(i,n.x,n.y,n.z)
    colors.push(light*1.14,light,light*.77)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}

// Short angled sprays give the sides parallax and catch light above the
// shaded core. Use the same alpha-tested leaves as the surrounding trees.
function hedgeSprays(){
  let seed=391
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const positions=[],normals=[],colors=[],uv=[],indices=[]
  function sprig(x,y,z){
    const {point,n,light}=clippedPoint(new T.Vector3(x,y,z))
    const across=Math.abs(n.y)>.9?new T.Vector3(1,-n.x/n.y,0):new T.Vector3(n.z,0,-n.x)
    across.normalize()
    across.applyAxisAngle(n,Math.PI*2*rnd())
    const along=new T.Vector3().crossVectors(n,across)
    along.addScaledVector(n,.28+.52*rnd()).normalize()
    const size=.105+.101*rnd(),start=positions.length/3
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const p=point.clone().addScaledVector(across,a*size).addScaledVector(along,(b+.16)*size)
      const tone=light*(1.22+.33*b)
      positions.push(p.x,p.y,p.z)
      normals.push(n.x,n.y,n.z)
      colors.push(tone*1.17,tone,tone*.78)
      uv.push((1+a)/2,(1+b)/2)
    }
    indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  for(const s of [-1,1]){
    for(let i=0;i<198;i++)sprig((rnd()-.5)*length,(rnd()-.5)*height,s*half.z)
    for(let i=0;i<46;i++)sprig(s*half.x,(rnd()-.5)*height,(rnd()-.5)*depth)
    for(let i=0;i<75;i++)sprig((rnd()-.5)*length,half.y,s*rnd()*half.z)
  }
  const g=new T.BufferGeometry()
  for(const [attr,data] of Object.entries({position:positions,normal:normals,color:colors,uv}))
    g.setAttribute(attr,new T.Float32BufferAttribute(data,attr==='uv'?2:3))
  g.setIndex(indices)
  return g
}

// Four overlapping cuts across the front, then one back along the paddock.
// Turn alternating cuts around to vary the silhouette without another mesh.
export function buildHedges({obj,box,shadow},block,{dense,shoots}){
  const core=clippedFoliage(),fringe=hedgeSprays()
  const soil=0x392d20
  function plant(x,z,angle,y){
    obj(core,dense,x,y,z,1,1,1,angle)
    obj(fringe,shoots,x,y,z,1,1,1,angle)
    const dx=Math.cos(angle),dz=-Math.sin(angle)
    for(let i=-4;i<=4;i+=2)shadow(x+i*dx,z+i*dz,3.8,3.8,.019)
    for(let i=0;i<24;i++){
      const u=(i-11.5)*.37+.08*Math.sin(i*12.7+x)
      const v=.57*Math.cos(i*3.48)
      box(soil,x+dx*u-dz*v,.126,z+dz*u+dx*v,.063,.24,.057,angle,0,.32*Math.sin(i))
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)plant(s*(10.1+i*9),69,(i+(s+1)/2)*Math.PI,.881+.009*i)
    plant(40.85*s,74.18,s*Math.PI/2,.87)
    // Keep the beds and clearances continuous across the mitre.
    box(soil,23.6*s,.014,69,36.2,.032,1.58)
    box(soil,40.85*s,.014,74.3,1.58,.032,9)
    block(23.6*s,69,36.2,depth)
    block(40.85*s,74.3,depth,9)
  }
}
