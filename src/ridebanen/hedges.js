import * as T from 'three'

// The two clipped runs leave an eleven-metre view to the tower. Keep a
// formal outline but let the leaves break the line of the shears.
const length=9.2,height=1.53,depth=1.7
const half=new T.Vector3(length/2,height/2,depth/2)

// Use position, not vertex index, so the two UVs along a corner move together.
function clippedPoint(p){
  // Ease the upper shoulders more than the skirt above the planting bed.
  const radius=.182+.079*p.y
  const inset=half.clone().subScalar(radius)
  const inner=p.clone().clamp(inset.clone().negate(),inset)
  const n=p.clone().sub(inner).normalize()
  const {x,y,z}=p
  const fold=Math.sin(9*x+7*y+4*z)*Math.cos(14*z-5*y-2*x)
  const tip=Math.sin(37*x-17*y+21*z)
  const light=(.77+.34*y+.19*fold+.12*tip)*(.91+.14*Math.sin(x*2+z*4))
  const swell=Math.sin(3.1*x+1.3*y+4*z)*Math.cos(1.7*x-2*y+2.7*z)
  const point=inner.addScaledVector(n,radius-.006+.032*fold+.025*tip+.04*swell)
  point.y+=Math.max(0,y-.4)*(.081*Math.sin(5.2*x+1.6*z)+.039*Math.cos(13.7*x-2*z))
  const skirt=Math.max(0,-y-.5)
  point.x*=1-.05*skirt
  point.z*=1-.21*skirt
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
    uv.setXY(i,u*.72+.031*fold,v*.72+.038*Math.cos(u*5+v))
    position.setXYZ(i,point.x,point.y,point.z)
    normal.setXYZ(i,n.x,n.y,n.z)
    colors.push(light*1.14,light,light*.77)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}

// Fold two little leaves out of the same bud. Pick roots on the finished
// triangles: even the shoots at the shoulder meet the mass beneath them.
function hedgeLeaves(core){
  let seed=391
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const positions=[],normals=[],colors=[],indices=[]
  const {position,normal,color}=core.attributes
  const n=new T.Vector3(),root=new T.Vector3(),p=new T.Vector3()
  function leaf(across,along,size,light){
    const start=positions.length/3
    function vertex(a,b,fold,tone){
      p.copy(root).addScaledVector(across,a*size).addScaledVector(along,b*size).addScaledVector(n,fold*size)
      positions.push(p.x,p.y,p.z)
      normals.push(n.x,n.y,n.z)
      colors.push(light*tone*.58,light*tone,light*tone*.15)
    }
    vertex(0,0,0,.38)
    vertex(.26,.39,-.07,1.15)
    vertex(.18,.84,-.09,1.26)
    vertex(0,1,0,1.08)
    vertex(-.31,.59,-.13,.61)
    indices.push(start,start+1,start+3,start+1,start+2,start+3,start,start+3,start+4)
  }
  function bud(i,j,k){
    root.fromBufferAttribute(position,i).lerp(p.fromBufferAttribute(position,j),rnd())
    root.lerp(p.fromBufferAttribute(position,k),1-Math.sqrt(rnd()))
    n.fromBufferAttribute(normal,i)
    const across=Math.abs(n.y)>.9?new T.Vector3(1,-n.x/n.y,0):new T.Vector3(n.z,0,-n.x)
    across.normalize().applyAxisAngle(n,Math.PI*2*rnd())
    for(let l=0;l<2;l++){
      const along=new T.Vector3().crossVectors(n,across).addScaledVector(n,.42+.86*rnd()).normalize()
      leaf(across,along,.053+.047*rnd(),color.getY(i)*(.13+.14*rnd()))
      across.applyAxisAngle(n,1.1+1.6*rnd())
    }
  }
  // Concentrate the new growth on the crown and exposed ends.
  const index=core.index.array
  for(let i=0;i<index.length;i+=3){
    const y=position.getY(index[i])
    const endBoost=Math.abs(position.getX(index[i]))>half.x-.2 ? .27 : 0
    if(y>-.6&&rnd()<.12+.19*y+endBoost)bud(index[i],index[i+1],index[i+2])
  }
  const g=new T.BufferGeometry()
  for(const [attr,data] of Object.entries({position:positions,normal:normals,color:colors}))
    g.setAttribute(attr,new T.Float32BufferAttribute(data,3))
  g.setIndex(indices)
  return g
}

// Four overlapping cuts across the front, then one back along the paddock.
// Turn alternating cuts around to vary the silhouette without another mesh.
export function buildHedges({obj,box,shadow},block,{dense}){
  const core=clippedFoliage(),fringe=hedgeLeaves(core)
  const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const soil=0x392d20
  function plant(x,z,angle,y){
    obj(core,dense,x,y,z,1,1,1,angle)
    obj(fringe,leaves,x,y,z,1,1,1,angle)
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
