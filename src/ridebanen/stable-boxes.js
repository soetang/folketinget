import {stableDaylight} from './stable-daylight.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const P=Math.PI, floor=.18, pitch=4.16
const rows=[
  {front:68.9,side:-1,depth:3.9,open:2},
  {front:75,side:1,depth:3.6,open:3}
]
const centre=i=>130-pitch*(i+.5)

// +Z points along the horse. Let the horses in the broad boxes stand
// obliquely; in the divided working bays they stand square to the aisle.
function place(row,i,depth,offset,yaw,variant,feeding=false){
  const {front,side}=rows[row]
  return {x:front+side*depth,z:centre(i)+offset,yaw,variant,feeding}
}
export const stallPositions=[
  place(0,0,1.62,-1.03,P/2,0),
  place(1,0,1.56,1.05,P/2,1,true),
  place(1,2,1.56,-1.06,P/2,2,true),
  place(0,2,1.62,-.13,.77,3),
  place(0,3,1.65,.18,P-.82,4),
  place(1,3,1.48,-.17,-.69,5),
  place(1,4,1.5,.15,-P+.72,6),
  place(0,5,1.56,.11,.73,7),
  place(1,6,1.48,.08,-.68,8),
  place(0,6,1.61,-.12,P-.74,9)
]

function turned(profile,segments=12){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments)
}

function wire(points,r=.012,n=10){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return new T.TubeGeometry(path,n,r,5)
}

// Quarter-round ribs splay from a narrow foot to the bowed wall hoop.
function basket(){
  const parts=[],rim=[]
  for(let i=0;i<=10;i++){
    const a=P*i/10,x=.39*Math.sin(a),z=.53*Math.cos(a)
    rim.push([x,0,z])
    parts.push(wire([[0,-.52,z*.56],[x*.65,-.405,z*.78],[x*.94,-.21,z*.95],[x,0,z]],.009,6))
  }
  parts.push(wire(rim,.018,14),wire([[0,-.52,-.31],[0,-.52,.31]],.015,1))
  return mergeGeometries(parts)
}

function bracket(){
  return mergeGeometries([
    wire([[0,0,0],[.57,0,0],[.615,.035,0],[.59,.07,0],[.565,.045,0]],.02),
    wire([[0,-.5,0],[.08,-.34,0],[.3,-.17,0],[.34,-.065,0],[.25,0,0],
      [.16,-.065,0],[.19,-.145,0],[.25,-.115,0]],.015,18),
    wire([[.32,-.13,0],[.425,-.02,0],[.51,-.08,0],[.46,-.15,0],[.425,-.1,0]])
  ])
}

// Curved clearance at the aisle end of a working divider, below the
// polished rail. The foot of the cutout sits on the third full plank.
function shoulderPieces(){
  const profile=new T.Shape()
  profile.moveTo(0,.82)
  profile.bezierCurveTo(.36,.86,.27,1.43,.46,1.43)
  profile.lineTo(.46,.82)
  profile.closePath()
  const edge=new T.ExtrudeGeometry(profile,{depth:.087,bevelEnabled:false}).translate(0,0,-.0435)
  // Extruded faces start with XY coordinates; run the grain along X.
  const uv=edge.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)/.2,uv.getX(i)/3)
  const rail=new T.TubeGeometry(new T.CubicBezierCurve3(
    new T.Vector3(0,.83,0),new T.Vector3(.36,.87,0),
    new T.Vector3(.27,1.44,0),new T.Vector3(.46,1.44,0)),10,.052,8)
  return {edge,rail}
}

// Stagger two courses around the turned core. Each section gives height,
// half-width and the radii of the buried margins and raised midrib.
function foliage(sections){
  const vertices=[],indices=[],uv=[]
  for(const [y,w,r,crest] of sections){
    const i=vertices.length/3
    vertices.push(-w,y,r,0,y,crest,w,y,r)
    uv.push(-w*3,y*3,0,y*3,w*3,y*3)
    if(i)for(const j of [i-3,i-2])indices.push(j,j+1,j+3,j+1,j+4,j+3)
  }
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  leaf.setIndex(indices)
  leaf.computeVertexNormals()
  leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  return leaf
}

function finial(){
  const core=turned([[.105,2.32],[.11,2.36],[.066,2.4],[.056,2.45],
    [.079,2.463],[.079,2.48],[.12,2.508],[.151,2.56],[.162,2.63],
    [.153,2.7],[.12,2.752],[.072,2.783],[.058,2.8],[.065,2.826],
    [.078,2.833],[.078,2.849],[.058,2.858],[.061,2.875],[.036,2.905],
    [.018,2.949],[.009,3.006],[.015,3.021],[.011,3.034],[0,3.04]],24)
  const lower=foliage([[2.48,.012,.066,.081],[2.54,.053,.12,.161],
    [2.598,.068,.14,.186],[2.64,.046,.15,.182],[2.69,.003,.149,.158]])
  const upper=foliage([[2.593,.008,.15,.16],[2.647,.055,.145,.186],
    [2.695,.061,.137,.178],[2.737,.039,.12,.147],[2.78,.003,.067,.078]])
  const parts=[core]
  for(let j=0;j<8;j++){
    const a=j*P/4
    parts.push(lower.clone().rotateY(a),upper.clone().rotateY(a+P/8))
  }
  return mergeGeometries(parts)
}

// A loose handful of straw laid across the heap. Stagger the ends and
// pitch individual stems so the outer tips separate in silhouette.
function bundle(){
  let seed=127
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const stems=[]
  for(let i=0;i<48;i++){
    const length=.28+rnd()*.23
    const stem=new T.CylinderGeometry(.004,.012,length,4)
    stem.rotateZ(P/2+rnd()*.32-.16).rotateY(rnd()*.8-.4)
    stem.translate(rnd()*.1-.05,rnd()*.1-.05,rnd()*.25-.125)
    stems.push(stem)
  }
  return mergeGeometries(stems)
}

function fittings({tex,paint}){
  let seed=381
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  // Soften the broad growth rings only on stall timber. Keep the fine
  // pores registered with the normal map on both lengths of stock.
  const source=tex('wood_tablediff').image
  const grain=paint(source.width,source.height,c=>{
    c.drawImage(source,0,0)
    c.fillStyle='rgba(134,82,47,.58)'
    c.fillRect(0,0,source.width,source.height)
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.anisotropy=8
  const timber=[0xffffff,0xe5d6c9,0xf6e6ce].map(color=>{
    const offset=rnd()
    function board(u,v){
      const map=grain.clone(),normalMap=tex('wood_tablenor_gl',u,v)
      map.repeat.set(u,v)
      map.offset.set(offset,offset*.73)
      normalMap.offset.copy(map.offset)
      const m=new T.MeshStandardMaterial({map,normalMap,color,roughness:.79})
      m.normalScale.setScalar(.28)
      return stableDaylight(m)
    }
    return {short:board(.55,.83),long:board(.92,2.42)}
  })
  const stone=new T.MeshStandardMaterial({map:tex('bridge_marble'),color:0xbab7b2})
  const metal=new T.MeshStandardMaterial({color:0x575958,roughness:.48,metalness:.27})
  const brass=new T.MeshStandardMaterial({color:0xc39a55,metalness:.38,roughness:.39})
  const post=turned([[.139,.55],[.139,.59],[.11,.61],[.105,.66],[.099,2.01],
    [.12,2.03],[.122,2.08],[.16,2.12],[.16,2.16],[.14,2.18]])
  const urn=finial()
  return {...shoulderPieces(),stone,metal,brass,timber,rnd,post,urn,rack:basket(),scroll:bracket(),
    ring:new T.TorusGeometry(.056,.009,5,12),arch:new T.TorusGeometry(.12,.009,5,9,P),
    tuft:bundle(),bowl:turned([[0,0],[.1,.02],[.14,.12],[.146,.16],
      [.122,.16],[.1,.08],[0,.055]])}
}

function tack({obj,box,shadow},{metal,ring,brass},front,side,z){
  const x=front-side*.46
  obj(ring,metal,x,2.06,z,1,1,1,P/2)
  for(const s of [-1,1]){
    box(0x39251d,x,1.7,z+s*.059,.044,.66,.017)
    obj(ring,brass,x,1.54,z+s*.059,.48,.7,.5,P/2)
  }
  obj(ring,0x39251d,x,1.37,z,1.08,1.8,1.8,P/2)
  obj(ring,metal,x,1.23,z,.78,1,.85,P/2)
  shadow(x,z,.45,.5,floor+.003)
}

function standard(g,k,{front,side},z,harness){
  const {obj,box,shadow}=g
  const {stone,post,urn,ring,scroll,metal}=k
  box(stone,front,.46,z,.306,.56,.306)
  obj(post,stone,front,floor,z,1,1,1)
  box(stone,front,2.42,z,.296,.18,.296)
  obj(urn,stone,front,floor,z,1,1,1)
  obj(scroll,metal,front-side*.09,2.13,z,1,1,1,side>0?P:0)
  obj(ring,metal,front-side*.14,1.88,z,1,1,1)
  if(harness)tack(g,k,front,side,z)
  shadow(front,z,.84,.86,floor+.003)
}

function leaf({box,obj,shadow},k,x,z,s){
  const {timber,rnd,metal,brass,arch}=k
  const at=d=>z+s*d
  // Two leaves meet the middle post. Inset the bottom corners between
  // the wider stone bases and span the gaps above with hinge straps.
  const mid=at(.9)
  for(let j=0;j<12;j++){
    box(timber[Math.floor(rnd()*3)].short,x,.795,at(.24+j*.12),.048,1.04,.119)
  }
  for(const u of [.18,1.62])box(metal,x,1.267,at(u),.078,2.025,.052)
  for(const y of [.275,1.31,2.14])box(metal,x,y,mid,.076,.055,1.45)
  for(let j=1;j<18;j++)box(metal,x,1.73,at(.18+j*.08),.018,.82,.018)
  for(let j=0;j<10;j++)obj(arch,metal,x+(j%2?-.01:.01),2.14,at(.3+j*2/15),1,1,1,P/2)
  for(const y of [.48,1.23]){
    box(metal,x,y,at(.179),.091,.055,.176)
    box(metal,x,y,at(.172),.1,.124,.05)
    if(y>1)box(metal,x,y,at(1.71),.092,.057,.322)
  }
  box(brass,x,1.17,at(1.512),.077,.084,.127)
  box(metal,x,1.173,at(1.544),.101,.022,.126)
  box(metal,x,1.173,at(1.72),.037,.028,.27)
  shadow(x,mid,.45,2.2,floor+.003)
}

function partition({obj,box,shadow},k,row,z,grille,centrePost){
  const {side,depth,front}=row
  const start=centrePost ? .09 : .44,end=depth-.34
  const x=d=>front+side*d
  const mid=(end+start)/2
  // The upper three boards finish at the shaped shoulder.
  const shoulder=centrePost||grille?0:.46
  for(let j=0;j<6;j++){
    const a=start+(j<3?0:shoulder)
    box(k.timber[Math.floor(k.rnd()*3)].long,x((a+end)/2),.316+j*.202,z,.2,end-a,.087,0,0,P/2)
  }
  const cap=0x9c6a45
  box(cap,x(mid+shoulder/2),1.44,z,end-start-shoulder,.05,.11)
  if(shoulder){
    const yaw=(1-side)*P/2
    obj(k.edge,k.timber[0].long,x(start),0,z,1,1,1,yaw)
    obj(k.rail,cap,x(start),0,z,1,1,1,yaw)
  }
  if(grille){
    box(k.metal,x(mid-.1),2.18,z,end-start+.2,.043,.051)
    for(let d=start+.055;d<end;d+=.104)box(k.metal,x(d),1.81,z,.019,.73,.019)
  }
  shadow(x(mid),z,end-start+.54,.47,floor+.003)
}

function crib({box,obj,shadow},k,row,z,racked){
  const {side,depth,front}=row
  const x=d=>front+side*(depth-d)
  const {stone,metal,bowl,ring,rack}=k
  box(stone,x(.365),.95,z,.46,.115,1.995)
  box(stone,x(.575),1.07,z,.115,.23,1.995)
  box(0x493d32,x(.345),1.012,z,.33,.011,1.91)
  box(stone,x(.142),1.07,z,.104,.23,1.995)
  box(stone,x(.39),.603,z+.83,.38,.846,.22)
  box(stone,x(.38),1.07,z+.88,.45,.215,.108)
  obj(bowl,0x282625,x(.727),.791,z+.77,1,1,1)
  box(metal,x(.592),.79,z+.77,.34,.054,.096)
  box(metal,x(.648),1.11,z-.41,.067,.039,.037)
  obj(ring,metal,x(.67),1.054,z-.41,1,1,1,P/2)
  for(const dz of [-.51,.51])box(metal,x(.106),2.35,z+dz,.18,.046,.078)
  if(racked){
    obj(rack,metal,x(.16),2.35,z,1,1,1,side>0?P:0)
    box(metal,x(.105),1.83,z,.18,.046,.12)
  }
  shadow(x(.42),z,1.56,2.65,floor+.003)
}

function hay({box,obj,shadow},k,row,z,feeding){
  const {side,front,depth}=row
  const x=front+side*(depth-.86),r=k.rnd
  if(feeding){
    for(let j=0;j<8;j++){
      // Three draws per layer keep the loose straw and later bays stable.
      const dx=r()*.17-.085,dz=r()*.36-.18,yaw=r()*P
      obj(k.tuft,j%2?0xa28744:0xc3a55a,x+dx,floor+.075+j*.039,z+dz,1,1,1,yaw)
    }
    shadow(x,z,1,1.48,floor+.003)
  }
  for(let j=0;j<26;j++){
    const a=r()*P
    box(j%2?0xa28744:0xc3a55a,x-side*r()*.45,floor+.007,z+r()*1.34-.67,.09+r()*.22,.009,.014,a)
  }
}

function bay(g,k,row,i){
  const z=centre(i),gated=i>=row.open
  standard(g,k,row,z,i===0||i===row.open-1)
  if(!gated)partition(g,k,row,z,false,true)
  if(i===0)partition(g,k,row,z+1.94,false,false)
  if(i<6)partition(g,k,row,z-pitch/2,i>=row.open-1,false)
  for(const s of [-1,1]){
    const station=z+s*pitch/4
    if(gated)leaf(g,k,row.front,z,s)
    crib(g,k,row,station,i!==1)
    const feeding=stallPositions.some(h=>h.feeding&&Math.abs(h.z-station)<.2&&Math.abs(h.x-row.front)<2)
    if(feeding||k.rnd()<.42)hay(g,k,row,station,feeding)
  }
}

// Hall owns wall slabs, columns and paving. The parent blocks the rows
// and adds horse instances and their separate ground contact patches.
export function buildStableBoxes(geometry){
  const kit=fittings(geometry)
  for(const row of rows)for(let i=0;i<7;i++)bay(geometry,kit,row,i)
}
