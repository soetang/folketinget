import {FrontSide,LessEqualDepth,NormalBlending,Matrix4,Vector3} from 'three'

// A source is a real flush() cube, never an enclosing box of a room or
// a union across adjoining panels. Only use its two widest dimensions.
function panel(matrix){
 const m=matrix.elements
 const lengths=[]
 let axes=0
 for(let i=0;i<3;i++){
  // Each world axis must come from a single local axis.
  const a=Math.abs(m[i]),b=Math.abs(m[i+4]),c=Math.abs(m[i+8])
  const width=Math.max(a,b,c)
  if(width<.08||a+b+c-width>1e-8)return
  axes|=width===a?1:width===b?2:4
  lengths.push(width)
 }
 if(axes!==7||!(matrix.determinant()>0))return
 return bounds(m,lengths)
}

function bounds(m,lengths){
 const i=lengths.indexOf(Math.min(...lengths)),j=(i+1)%3,k=(i+2)%3
 if(lengths[j]<1||lengths[k]<1)return
 const axis='xyz'[i],u='xyz'[j],v='xyz'[k]
 const half=lengths[i]/2,w=lengths[j]/2-.06,h=lengths[k]/2-.06
 const x=m[12+i],y=m[12+j],z=m[12+k]
 return {axis,u,v,x,half,l:y-w,r:y+w,b:z-h,t:z+h,area:w*h}
}

// Source faces must be intact even at the near-plane corners. The sign
// points away from the eye. Each face spans only the original solid.
function makeCone(face,eye,clearance){
 const {axis,u,v,x,half,l,r,b,t}=face
 const sign=eye[axis]<x?1:-1
 const depth=sign*(x-eye[axis])-half
 if(!(depth>clearance&&depth<72))return false
 const a=eye[u],c=eye[v]
 const du=Math.max(0,l-a,a-r),dv=Math.max(0,b-c,c-t)
 const distance=depth*depth+du*du+dv*dv
 if(distance>face.range)return false
 face.score=face.area/distance
 face.sign=sign
 // Perspective depth precision falls quadratically with distance.
 face.depth=depth+Math.max(.16,depth*depth*.0001)
 face.left=(l-a)/depth
 face.right=(r-a)/depth
 face.bottom=(b-c)/depth
 face.top=(t-c)/depth
 return true
}

function inside(low,high,left,right,near,far){
 return low>left*(left>0?far:near)&&high<right*(right<0?far:near)
}

// Linear half-spaces: take the worst depth independently for each edge.
// Never infer that the interior is hidden from corners in different cones.
function behindFace(face,min,max,eye){
 const {axis,u,v,sign}=face
 const near=sign*((sign>0?min:max)[axis]-eye[axis])
 if(!(near>face.depth))return false
 const far=sign*((sign>0?max:min)[axis]-eye[axis])
 return inside(min[u]-eye[u],max[u]-eye[u],face.left,face.right,near,far)&&
   inside(min[v]-eye[v],max[v]-eye[v],face.bottom,face.top,near,far)
}

function ordinary(m){
 return (m.isMeshStandardMaterial||m.isMeshBasicMaterial)&&m.depthTest&&m.depthWrite&&
   m.colorWrite&&!m.transparent&&!m.transmission&&unmodified(m)
}

function unmodified(m){
 return !m.wireframe&&!m.displacementMap&&!m.polygonOffset&&!m.stencilWrite&&!Object.hasOwn(m,'onBeforeCompile')
}

// Index actual opaque faces in world metres. Cells only select nearby
// candidates; the sightline test retains the entire vertical dimension.
const cell=x=>Math.floor(x/16)
// End walls remain useful across the full length of a covered aisle.
// Restrict the larger neighbourhood to substantial fixed shell surfaces.
function longWall(face){
 return face.owner&&face.area>6
}

function register(grid,face){
 const {axis,u,v,x,half,l,r,b,t}=face
 const low={[axis]:x-half,[u]:l,[v]:b}
 const high={[axis]:x+half,[u]:r,[v]:t}
 const reach=longWall(face)?72:Math.min(32,Math.max(4,Math.sqrt(face.area)*4))
 face.range=reach*reach
 for(let i=cell(low.x-reach);i<=cell(high.x+reach);i++){
  let column=grid.get(i)
  if(!column)grid.set(i,column=new Map())
  for(let j=cell(low.z-reach);j<=cell(high.z+reach);j++){
   let list=column.get(j)
   if(!list)column.set(j,list=[])
   list.push(face)
  }
 }
}

function eligible(mesh,cube){
 if(!mesh.isInstancedMesh||mesh.geometry!==cube||mesh.userData.tower!==false)return false
 if(mesh.layers.mask!==1||!mesh.visible||mesh.instanceColor||mesh.morphTexture)return false
 const m=mesh.material
 return accepts(m)&&solid(m)
}

function solid(m){
 return m.visible&&m.side===FrontSide&&!m.alphaMap&&!m.alphaTest&&!m.alphaHash&&
  !m.alphaToCoverage&&!m.clippingPlanes&&m.opacity===1
}

function accepts(m){
 return ordinary(m)&&m.depthFunc===LessEqualDepth&&m.blending===NormalBlending
}

// Only opt in fixed groups whose visibility depends solely on the eye.
// Actors, lift cabins and other children never contribute their bounds.
function indexScene(scene,cube,grid=new Map()){
 const matrix=new Matrix4()
 for(const mesh of scene.children){
  if(mesh.userData.fixedShell)indexScene(mesh,cube,grid)
  if(!eligible(mesh,cube))continue
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   const face=panel(matrix.premultiply(mesh.matrixWorld))
   if(!face)continue
   if(scene.userData.fixedShell)face.owner=scene
   register(grid,face)
  }
 }
 return grid
}

function available(group){
 for(let g=group;g;g=g.parent)if(!g.visible)return false
 return true
}

function selectFaces(active){
 active.sort((a,b)=>b.score-a.score)
 let n=Math.min(8,active.length)
 for(let i=n;i<active.length;i++){
  if(longWall(active[i]))active[n++]=active[i]
 }
 active.length=n
}

// Only uncut source layers may occlude. A target must lie entirely
// behind a single inset face. Never join panels across a door or stair.
export function sightlines(scene,cube){
 const grid=indexScene(scene,cube),active=[],eye=new Vector3()
 let clearance,insideShell=false
 function update(camera){
  const e=camera.projectionMatrix.elements
  const margin=Math.max(.55,camera.near*Math.hypot(1,1/e[0],1/e[5])+.2)
  if(clearance===margin&&eye.equals(camera.position))return hides
  clearance=margin
  eye.copy(camera.position)
  active.length=0
  insideShell=false
  const list=grid.get(cell(eye.x))?.get(cell(eye.z))
  if(list)collect(list)
  selectFaces(active)
  return hides
 }
 function collect(list){
  for(const face of list){
   if(!available(face.owner)||!makeCone(face,eye,clearance))continue
   if(longWall(face))insideShell=true
   active.push(face)
  }
 }
 function hides({min,max}){
  for(const face of active)if(behindFace(face,min,max,eye))return true
  return false
 }
 hides.accepts=accepts
 // The extra per-page projections pay for themselves inside enclosed
 // aisles. On open streets the coarse batch test is enough.
 function detailed(){return insideShell}
 return {update,hides,detailed}
}

export function mapLayers(cube,scenes,contactPass){
 const maps=new Map()
 // Fallback framebuffers do not guarantee the depth precision of our HDR target.
 if(!contactPass)return maps
 for(const s of scenes)maps.set(s,sightlines(s,cube))
 return maps
}
