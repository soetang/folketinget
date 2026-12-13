import * as T from 'three'

const P=Math.PI

// Paint in local coordinates before bending or placing the mesh. The
// finish may unwrap UVs and smooth normals on the curved faces only.
export function finishSurface(g,tint){
  const {position:p,normal:n,uv}=g.attributes,colors=[]
  for(let i=0;i<p.count;i++){
    const c=tint(p.getX(i),p.getY(i),p.getZ(i),n,uv,i)
    colors.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g
}

// Light from both mouths falls away over roughly one opening radius.
// Bake only the inside faces; keep the outer elevations in daylight.
export function passageLight(z,depth,radius){
  const sky=d=>1/(1+(d/radius)**2)
  return .09+.54*(sky(z)+sky(depth-z))
}

export function vaultFinishes({tex,mat,obj},dressedSheet,dressedBox){
  // F-rig23 / F-view6: the narrow gaps in the nine courses expose mortar,
  // not the cream render of the outer elevations. Tint the reveal face only.
  const linkAshlar=dressedSheet(10,6,.56,'link')
  const linkBed=dressedBox(linkAshlar,0xaaa59c)
  const linkBand=dressedBox(linkAshlar,0xb4afa6)
  linkBed.vertexColors=linkBand.vertexColors=true

  const limewashMap=tex('limewash',.75,.75)
  function limewash(color,roughness,vertexColors=false){
    return new T.MeshStandardMaterial({map:limewashMap,color,roughness,vertexColors})
  }
  // Clone only the plain finishes: the dressed boxes need their projection shader.
  function passageFinish(material){
    const m=mat(material).clone()
    m.vertexColors=true
    return m
  }
  function linkMasonry(depth,radius){
    const light=z=>passageLight(z,depth,radius)
    function course(side){
      const g=new T.BoxGeometry(1,1,1,1,1,8)
      return finishSurface(g,(x,y,z,n,uv,i)=>{
        const f=light((z+.5)*depth)
        if(!side)return new T.Color(f,f,f)
        const mortar=n.getX(i)===side ? .27*f : 1
        return new T.Color(mortar,mortar,mortar)
      })
    }
    function backing(material,side,...args){
      obj(course(side),passageFinish(material),...args)
    }
    // One solid for the barrel and attic; only the curve faces down.
    function vault(material,cx,cz,spring,top){
      const profile=new T.Shape()
      profile.moveTo(-radius,spring)
      profile.absarc(0,spring,radius,P,0,true)
      profile.lineTo(radius,top);profile.lineTo(-radius,top);profile.closePath()
      const g=new T.ExtrudeGeometry(profile,{depth,steps:8,bevelEnabled:false,curveSegments:24})
      finishSurface(g,(x,y,z,n,uv,i)=>{
        const f=n.getY(i)<0?light(z):1
        return new T.Color(f,f,f)
      })
      obj(g,passageFinish(material),cx,0,cz-depth/2,1,1,1)
    }
    function innerRib(material){
      const m=mat(material).clone()
      m.color.multiplyScalar(light(depth/2))
      return m
    }
    return {bed:course(),backing,vault,innerRib}
  }
  return {limewash,linkBed,linkBand,linkMasonry}
}
