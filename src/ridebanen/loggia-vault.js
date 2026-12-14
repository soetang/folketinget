import * as T from 'three'
import {finishSurface} from '../exterior/vaults.js'

const P=Math.PI,rise=1.78,half=1.39,steps=8

export function loggiaVault({tintedVaultGeometry},limewash,pitch,radius,turnX){
  // Match the mouth and web at the groins. At each depth the lower barrel
  // cuts the semicircle at y=rise*sin(t); carry the same knots onto the rim.
  const angles=[]
  for(let i=0;i<=steps;i++)angles.push(Math.asin(rise*Math.sin(i*P/(2*steps))/radius))
  for(let i=1;i<12;i++)angles.push(angles[steps]+(P-2*angles[steps])*i/12)
  angles.push(...angles.slice(0,steps+1).reverse().map(t=>P-t))
  const mouthProfile=r=>angles.map(t=>new T.Vector2(-r*Math.cos(t),r*Math.sin(t)))
  const extrude=(path,depth)=>new T.ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:8})
  const span=new T.Shape([new T.Vector2(-pitch/2,0),...mouthProfile(radius),new T.Vector2(pitch/2,0),
    new T.Vector2(pitch/2,3.38),new T.Vector2(-pitch/2,3.38)])
  const arch=extrude(span,1.22)
  const rim=extrude(new T.Shape([...mouthProfile(radius),...mouthProfile(radius+.34).reverse()]),.105)
  // Face coordinates are planar metres. On the reveal unwrap the cylinder
  // into signed arc length and passage depth, continuing into the web.
  function mapArchSurface(g,x,y,z,n,uv,i){
    const r=Math.hypot(x,y),face=n.getZ(i),dot=x*n.getX(i)+y*n.getY(i)
    if(!face&&Math.abs(dot)>.99*r&&r<radius+.35){
      const sign=Math.sign(dot)
      n.setXYZ(i,sign*x/r,sign*y/r,0)
      uv.setXY(i,r*Math.atan2(x,y),g===rim?-z:1.22-z)
    }else if(!face)uv.setXY(i,Math.abs(n.getX(i))>.99?y:x,z)
  }
  for(const g of [arch,rim])finishSurface(g,(x,y,z,n,uv,i)=>{
    mapArchSurface(g,x,y,z,n,uv,i)
    if(g===rim)return new T.Color(0xf4e6cc)
    const k=n.getZ(i)?.52+.48*z/1.22-.08*Math.max(0,y-2.42):.42+.39*z/1.22
    return new T.Color(0xeee2cb).multiplyScalar(k)
  })
  function band(r,w,d,angle=0){
    const s=new T.Shape()
    s.absarc(0,0,r,angle,P-angle,false)
    s.absarc(0,0,r+w,P-angle,angle,true)
    return extrude(s,d)
  }
  const rib=finishSurface(band(1.31,.19,.38),(x,y,z,n,uv,i)=>{
    if(!n.getZ(i))uv.setXY(i,Math.hypot(x,y)*Math.atan2(x,y),z)
    return new T.Color(0x92755a).multiplyScalar(.62+.26*y)
  }).translate(0,0,-.19).rotateY(P/2)
  const hood=band(1.92,.17,.34,.77).translate(0,-1.34,0)
  const web=groinWeb(tintedVaultGeometry,pitch,radius,angles)
  const parts=[[arch,limewash,1.22],[rim,limewash,0],[web,limewash,0]]
  // Both turns share one set of deformed meshes. Map pitch to arc length
  // at each depth, so the web meets the rear wall even on the outside bend.
  const curved=parts.map(([src,m,u])=>{
    const g=src.clone(),p=g.attributes.position,n=g.attributes.normal,R=55-turnX
    const v=new T.Vector3(),axis=new T.Vector3(0,1,0)
    for(let i=0;i<p.count;i++){
      const t=p.getX(i)*P/(10*pitch),r=R+u-p.getZ(i)
      p.setXYZ(i,r*Math.sin(t),p.getY(i),R-r*Math.cos(t))
      // Inverse transpose of the local stretch and turn preserves the groin normals.
      v.fromBufferAttribute(n,i)
      v.x*=10*pitch/(P*r)
      v.normalize().applyAxisAngle(axis,-t)
      n.setXYZ(i,v.x,v.y,v.z)
    }
    return [g,m,0]
  })
  return {angles,parts,curved,rib,hood}
}

// Each strip ends exactly on the intersection. Split normals and UVs at
// the four groins; the transverse vault unwraps along its elliptical arc.
function groinWeb(tintedVaultGeometry,pitch,radius,angles){
  const pos=[],normal=[],uv=[],color=[],idx=[]
  function addWebVertex(x,y,d,nx,ny,nz,u,v){
    pos.push(x,y,-d)
    normal.push(...new T.Vector3(nx,ny,nz).normalize().toArray())
    uv.push(u,v)
    const t=(d-1.22)/(2*half),k=(.42-.16*t)*(1-.24*Math.max(0,Math.abs(x)-radius))
    color.push(...new T.Color(0xeee2cb).lerp(new T.Color(0xf8d9ae),t).multiplyScalar(k).toArray())
  }
  function joinWebStrip(i,flip,first=false,last=false){
    if(!i)return
    const a=pos.length/3-4,b=a+1,c=a+2,d=a+3
    if(!first)idx.push(...(flip?[a,c,b]:[a,b,c]))
    if(!last)idx.push(...(flip?[b,c,d]:[b,d,c]))
  }
  for(const s of [-1,1]){
    for(let i=0;i<angles.length;i++){
      const t=angles[i],x=-radius*Math.cos(t),y=radius*Math.sin(t)
      const reach=y>=rise-1e-8?0:half*Math.sqrt(1-(y/rise)**2)
      for(const d of [2.61+s*half,2.61+s*reach])
        addWebVertex(x,y,d,-x,-y,0,radius*(t-P/2),d)
      joinWebStrip(i,s>0,i===1,i===angles.length-1)
    }
    let arc=0,h=0,z=1.22
    for(let i=0;i<=2*steps;i++){
      const t=P*i/(2*steps),y=rise*Math.sin(t),d=2.61-half*Math.cos(t)
      arc+=Math.hypot(y-h,d-z);h=y;z=d
      for(const x of [s*Math.sqrt(radius*radius-y*y),s*pitch/2])
        addWebVertex(x,y,d,0,-half*Math.sin(t),-rise*Math.cos(t),x,arc)
      joinWebStrip(i,s>0)
    }
  }
  const web=tintedVaultGeometry(pos,normal,color,idx)
  web.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  return web
}
