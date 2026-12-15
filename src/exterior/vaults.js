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

// Contact under projecting stone fades into two fine runoff marks.
// Keep the wash on the wall plane, behind the brackets and window bars.
export function sillWash({paint,face}){
  const map=paint(128,96,c=>{
    const band=c.createLinearGradient(0,0,0,96)
    for(const [t,a] of [[0,.5],[.09,.27],[.33,.07],[1,0]])
      band.addColorStop(t,`rgba(51,39,26,${a})`)
    c.fillStyle=band
    c.fillRect(0,0,128,96)
    for(const x of [13,112]){
      const drip=c.createRadialGradient(x,0,0,x,0,10)
      drip.addColorStop(0,'#58442a28');drip.addColorStop(1,'#58442a00')
      c.save();c.scale(1,x===13?8:6)
      c.fillStyle=drip;c.fillRect(x-10,0,20,10);c.restore()
    }
    const edge=c.createLinearGradient(0,0,128,0)
    for(const [t,a] of [[0,0],[.09,1],[.91,1],[1,0]])edge.addColorStop(t,`rgba(0,0,0,${a})`)
    c.globalCompositeOperation='destination-in'
    c.fillStyle=edge;c.fillRect(0,0,128,96)
  })
  const wash=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  return (x,y,z,w,h,angle)=>face(wash,x,y-h/2,z,w,h,angle)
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
  function linkMasonry(depth,radius,lamp=0){
    const light=z=>passageLight(z,depth,radius)+lamp/(1+((z-depth/2)/radius)**2)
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
      const g=course(side)
      obj(g,passageFinish(material),...args)
      return g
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
      return g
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
