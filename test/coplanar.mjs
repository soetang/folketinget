// CPU-only broad phase: instance bounds, then a tree of world-space triangles.
// Include inactive rooms: this is a construction audit, not a visibility test.
import {Box3, Matrix4, Vector3, DoubleSide, BackSide} from 'three'

const epsilon=.00005 // 0.05 mm, including float32 placement noise
const vec=()=>new Vector3()

function triangles(mesh,matrix,id,region,faces){
  const {geometry:g,material:m}=mesh
  const p=g.attributes.position,vertices=[]
  const end=Math.min((g.index||p).count,g.drawRange.start+g.drawRange.count)
  const reverse=(matrix.determinant()<0)!==(m.side===BackSide)
  const owner={id,type:g.type,color:m.color?.getHexString(),material:m.id}
  function point(i){
    const j=g.index?g.index.getX(i):i
    return vertices[j]??=vec().fromBufferAttribute(p,j).applyMatrix4(matrix)
  }
  for(let i=g.drawRange.start;i+2<end;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2)
    const box=new Box3().setFromPoints([a,b,c])
    if(!box.intersectsBox(region))continue
    const n=vec().subVectors(b,a).cross(vec().subVectors(c,a))
    if(n.lengthSq()<1e-12)continue
    n.normalize()
    if(reverse)n.negate()
    faces.push({a,b,c,n,box,owner,double:m.side===DoubleSide,index:faces.length})
  }
}

function staticSurface(mesh){
  const m=mesh.material
  return mesh.isMesh&&!mesh.isSkinnedMesh&&m.visible&&!m.transparent&&m.depthWrite&&!m.polygonOffset
}

function collect(scene,region,faces){
  const matrix=new Matrix4(),box=new Box3()
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
    if(!staticSurface(mesh))return
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
      }else matrix.copy(mesh.matrixWorld)
      if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(region))continue
      triangles(mesh,matrix,`${mesh.id}:${i}`,region,faces)
    }
  })
}

function tree(faces){
  const box=new Box3()
  for(const f of faces)box.union(f.box)
  if(faces.length<=12)return {box,faces}
  const {x,y,z}=box.getSize(vec()),axis=x>=y&&x>=z?'x':y>=z?'y':'z'
  const center=f=>f.box.min[axis]+f.box.max[axis]
  faces.sort((a,b)=>center(a)-center(b))
  const mid=faces.length>>1
  return {box,left:tree(faces.slice(0,mid)),right:tree(faces.slice(mid))}
}

// Clip against half-spaces in 3D. Coincident edges alone have zero area.
function clip(points,distance){
  const result=[]
  let prev=points.at(-1),d=distance(prev)
  for(const p of points){
    const h=distance(p)
    if((d<0)!==(h<0))result.push(prev.clone().lerp(p,d/(d-h)))
    if(h>=0)result.push(p)
    prev=p;d=h
  }
  return result
}

function overlap(f,g,region){
  let poly=[f.a,f.b,f.c]
  for(const [a,b,c] of [[g.a,g.b,g.c],[g.b,g.c,g.a],[g.c,g.a,g.b]]){
    const inward=vec().subVectors(b,a).cross(g.n)
    if(inward.dot(vec().subVectors(c,a))<0)inward.negate()
    const offset=inward.dot(a)
    poly=clip(poly,p=>inward.dot(p)-offset)
    if(poly.length<3)return
  }
  for(const axis of ['x','y','z']){
    poly=clip(poly,p=>p[axis]-region.min[axis])
    if(!poly.length)return
    poly=clip(poly,p=>region.max[axis]-p[axis])
    if(!poly.length)return
  }
  return poly
}

function aligned(f,g){
  if(g.index<=f.index||g.owner===f.owner)return
  const dot=f.n.dot(g.n)
  if(dot<0&&!f.double&&!g.double)return
  if(Math.abs(dot)<1-1e-9)return
  const d=f.n.dot(f.a)
  if([g.a,g.b,g.c].some(p=>Math.abs(f.n.dot(p)-d)>epsilon))return
  return true
}

function compare(f,g,region,hits){
  if(!aligned(f,g))return
  const poly=overlap(f,g,region)
  if(!poly)return
  const sum=vec()
  for(let i=2;i<poly.length;i++)
    sum.add(vec().subVectors(poly[i-1],poly[0]).cross(vec().subVectors(poly[i],poly[0])))
  const area=sum.length()/2
  if(area<1e-8)return
  hits.push({area,normal:f.n.toArray(),pair:[f.owner,g.owner],polygon:poly.map(p=>p.toArray())})
}

function query(node,box,visit){
  if(!box.intersectsBox(node.box))return
  if(node.faces){
    for(const g of node.faces)if(box.intersectsBox(g.box))visit(g)
  }else{
    query(node.left,box,visit)
    query(node.right,box,visit)
  }
}

export function scan(scene,region){
  const faces=[],hits=[]
  for(const layer of Array.isArray(scene)?scene:[scene])collect(layer,region,faces)
  const root=tree(faces)
  for(const f of faces){
    const box=f.box.clone().expandByScalar(epsilon)
    query(root,box,g=>compare(f,g,region,hits))
  }
  hits.sort((a,b)=>b.area-a.area)
  return {triangles:faces.length,hits}
}
