import * as T from 'three'

// Local +Z points into the room. Keep the exposed nose of the box so
// the same profile also works on the splayed jambs.
export function windowCheek({obj,shapes},color,x,y,z,w,h,d,r=0){
  const lining=shapes.readingCheek??=cheekProfile()
  const finish=shapes['readingLime'+color]??=new T.MeshStandardMaterial({
    color,vertexColors:true,roughness:.88
  })
  obj(lining,finish,x,y,z,w,h,d,r)
}

function cheekProfile(){
  const cheek=new T.BoxGeometry(1,1,1,1,8,12)
  const p=cheek.attributes.position,rgb=[]
  for(let i=0;i<p.count;i++){
    const depth=p.getZ(i)+.5,height=p.getY(i)
    const daylight=Math.exp(-9*(depth-.29)**2)*(1+height*.48)
    const edge=.86-.32*(2*height)**6-.2*(1-depth)**10
    rgb.push(edge+.32*daylight,edge+.51*daylight,edge+.83*daylight)
  }
  cheek.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return cheek
}

// Reuse the contact falloff as a soft mask on each receiving surface.
export function lightPool({face,shade,shapes},x,y,z,w,h,r=0,pitch=Math.PI/2){
  const floor=pitch<0,key=floor?'sashPool':'lampPool'
  const wash=shapes[key]??=new T.MeshBasicMaterial({
    color:floor?0xb3d9ff:0xffc880,map:shade.map,transparent:true,
    opacity:floor?.36:.28,blending:T.AdditiveBlending,depthWrite:false
  })
  face(wash,x,y,z,w,h,r,pitch)
}

// The plaster soffit shares the original extrusion and spring line.
// Read the depth along the extrusion even on the rotated door return.
export function archFinish(arch,color,depth,windowSide=false){
  const {normal,position}=arch.attributes,rgb=[]
  for(let i=0;i<normal.count;i++){
    const under=Math.max(0,-normal.getY(i))
    const sky=windowSide?1-position.getZ(i)/depth:Math.max(0,-normal.getX(i))
    const shadow=1-under*(windowSide?.31:.38)
    const light=sky*under
    rgb.push(shadow+.11*light,shadow+.22*light,shadow+.37*light)
  }
  arch.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return new T.MeshStandardMaterial({color,vertexColors:true})
}
