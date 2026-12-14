import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const turn=(rows,n=16)=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)

// P-09: continuous granite drum. Keep off the bevel in the ashlar map
// and space the grain by height rather than profile row.
function drum(foot,top){
  const stone=turn([[.275,foot-.004],[.275,foot+.049],[.269,foot+.061],
    [.253,foot+.068],[.247,foot+.082],[.222,top-.154],[.219,top-.102],
    [.208,top-.058],[.19,top-.024],[.16,top],[0,top]],24)
  const {uv,position}=stone.attributes
  for(let i=0;i<uv.count;i++){
    const height=(position.getY(i)-foot)/(top-foot)
    uv.setXY(i,.05+.9*uv.getX(i),.06+.88*height)
  }
  return stone
}

// Opposed scalloped leaves grow towards the central ring. Each has
// a folded ridge and tapers back into the spindle at either end.
function leaves(){
  const pos=[],index=[]
  for(const sign of [-1,1]){
    for(const [h,r,w] of [[.235,.041,.006],[.201,.055,.024],[.145,.069,.018],
      [.126,.074,.035],[.082,.084,.026],[.061,.088,.038],[.033,.079,.031],[.014,.05,.009]]){
      const i=pos.length/3,y=2.078+sign*h
      pos.push(-w*sign,y,r-.019,0,y,r+.009,w*sign,y,r-.019,0,y,.026)
      if(h===.235)continue
      for(let j=0;j<4;j++){
        const a=i+j,b=i+(j+1)%4
        index.push(a-4,a,b-4,b-4,a,b)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

function scroll(points){
  const path=new T.CatmullRomCurve3(points.map(([r,y])=>new T.Vector3(0,y,r)))
  return new T.TubeGeometry(path,12,.013,5)
}

function casting(top,radius){
  const spindle=turn([[0,top-.006],[.148,top-.006],[.154,top+.014],[.141,top+.03],
    [.091,top+.041],[.056,1.743],[.043,1.788],[.065,1.8],[.065,1.82],
    [.045,1.83],[.04,1.89],[.064,2.022],[.044,2.056],[.075,2.065],
    [.078,2.083],[.046,2.099],[.063,2.135],[.039,2.26],[.041,2.325],
    [.065,2.331],[.065,2.35],[.04,2.365],[.046,2.451],[.104,2.468],
    [radius+.012,2.49],[radius+.017,2.512],[radius+.017,2.534],
    [.068,2.534],[.055,2.558],[.027,2.566],[.027,2.62],[0,2.62]])
  const rim=turn([[0,2.946],[.205,2.946],[.212,2.929],[.244,2.929],
    [.246,2.967],[.266,2.979],[.266,2.994],[0,2.994]],24)
  const base=scroll([[.044,1.786],[.085,1.742],[.143,top+.088],[.159,top+.037],
    [.116,top+.027],[.107,top+.064],[.13,top+.064]])
  const stay=scroll([[.038,2.368],[.077,2.398],[.151,2.412],[.183,2.459],
    [.147,2.488],[.117,2.462],[.141,2.442]])
  const bar=new T.BoxGeometry(.012,.426,.014).translate(0,2.738,radius)
  const relief=leaves()
  // Hinge barrels and a catch on the two stiles of the service panel.
  const pieces=[spindle,rim]
  for(const y of [2.593,2.875])
    pieces.push(new T.CylinderGeometry(.012,.012,.061,8).translate(0,y,radius+.008))
  pieces.push(new T.BoxGeometry(.038,.024,.021).translate(0,2.731,radius+.01).rotateY(Math.PI/3))
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3
    for(const piece of [base,relief,stay,bar])pieces.push(piece.clone().rotateY(a))
  }
  return mergeGeometries(pieces)
}

// Folded copper drip, domed shoulder, slotted vent and rain hat.
function bonnet(height){
  const hood=turn([[0,2.991],[.281,2.991],[.282,3.012],[.269,3.018],
    [.26,3.049],[.235,3.092],[.193,3.131],[.124,3.163],[.103,3.169],
    [.103,3.184],[0,3.184]],24)
  const hat=turn([[0,3.244],[.14,3.244],[.137,3.26],[.102,3.275],
    [.081,3.315],[.05,3.337],[.031,3.341],[.043,3.362],[.037,height-.024],[0,height]])
  const parts=[hood,hat]
  for(let j=0;j<16;j++)
    parts.push(new T.BoxGeometry(.016,.064,.014).translate(0,3.214,.088).rotateY(j*Math.PI/8))
  return mergeGeometries(parts)
}

// P-07/09/10 and F-rig18: same openwork and clear cylinder on both
// courts. Keep the lower kerb-series foot, broader sill and darker copper.
export function pedestalLamp({box,obj,orb,sky,shadow,batch},{ashMaps},block,kerb=false){
  const width=kerb?.68:.74,foot=kerb?.29:.3,top=kerb?1.59:1.63,r=kerb?.216:.205
  const stone=new T.MeshStandardMaterial({map:ashMaps[1],color:kerb?0x756e64:0x857e74,roughness:.92})
  const metal=new T.MeshStandardMaterial({color:0x353942,roughness:.34,metalness:.44,envMap:sky,envMapIntensity:.7})
  const copper=new T.MeshStandardMaterial({color:kerb?0x487963:0x639e89,roughness:.62,metalness:.16})
  const glass=new T.MeshStandardMaterial({color:0xdae4df,envMap:sky,envMapIntensity:.94,
    roughness:.125,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
  glass.envMapRotation.copy(batch.scene.backgroundRotation)
  metal.envMapRotation.copy(batch.scene.backgroundRotation)
  const shaft=drum(foot,top),iron=casting(top,r),cover=bonnet(kerb?3.46:3.476)
  const panes=new T.CylinderGeometry(r,r,.425,24,1,true)
  return (x,z,y=0,grade=y+.045)=>{
    block(x,z,width,width)
    shadow(x,z,width*2.35,width*2.35,grade)
    box(stone,x,y+(foot-.016)/2,z,width,foot-.016,width)
    box(stone,x,y+foot-.008,z,width-.024,.016,width-.024)
    obj(shaft,stone,x,y,z,1,1,1)
    obj(iron,metal,x,y,z,1,1,1)
    obj(cover,copper,x,y,z,1,1,1)
    obj(panes,glass,x,y+2.738,z,1,1,1)
    orb(0xf0ebd9,x,y+2.663,z,.043,.066,.043)
  }
}
