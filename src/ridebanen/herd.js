import * as T from 'three'

const P=Math.PI

// Weld duplicate vertices and smooth the entire morph sequence using one topology.
function morphTopology(source){
 const bind=source.attributes.position,remap=[],unique=[],byKey=new Map()
 for(let i=0;i<bind.count;i++){
  const key=[bind.getX(i),bind.getY(i),bind.getZ(i)].map(n=>n.toFixed(2)).join()
  if(!byKey.has(key)){byKey.set(key,unique.length);unique.push(i)}
  remap.push(byKey.get(key))
 }
 const index=Array.from(source.index.array,i=>remap[i])
 const neighbors=unique.map(()=>new Set()),vertices=[...unique].map((_,i)=>[[i,1]]),edges=new Map()
 function edge(a,b,c){
  const key=Math.min(a,b)*8192+Math.max(a,b)
  if(!edges.has(key)){
   neighbors[a].add(b);neighbors[b].add(a)
   edges.set(key,vertices.length);vertices.push([[a,.375],[b,.375]])
  }
  const n=edges.get(key)
  vertices[n].push([c,.125])
  return n
 }
 const faces=[]
 for(let i=0;i<index.length;i+=3){
  const [a,b,c]=index.slice(i,i+3),d=edge(a,b,c),e=edge(b,c,a),f=edge(c,a,b)
  faces.push(a,d,f,d,b,e,f,e,c,d,e,f)
 }
 neighbors.forEach((v,i)=>{if(v.size>1)vertices[i]=[[i,.69],...Array.from(v,k=>[k,.31/v.size])]})
 function interpolate(attr){
  const values=new Float32Array(vertices.length*3)
  vertices.forEach((parts,i)=>{
   let sum=0
   for(const [n,w] of parts){
    sum+=w
    for(let k=0;k<3;k++)values[i*3+k]+=attr.array[unique[n]*3+k]*w
   }
   for(let k=0;k<3;k++)values[i*3+k]/=sum
  })
  return values
 }
 return {faces,base:interpolate(bind),interpolate}
}

export function populateHerd(source,geometry,actors,walkState,{C,out,movingObstacles}){
 const {paint,shade}=geometry
 const {walkers,movingRoots}=actors

 const herd=[[8.1,79.64,0,1,true],[-8.1,82.36,P,.96,true],[0,0,0,1.03,false],[0,0,0,.94,false],[0,0,0,1,false],[0,0,0,1.04,false]]
 const paths=[[21,86,9,7],[-21,86,9,7],[20,129,12,21],[-20,129,12,21]].map(
  ([x,z,rx,rz])=>new T.EllipseCurve(x,z,rx,rz,0,2*P,x<0))
 const {faces,base,interpolate}=morphTopology(source)
 const smooth=T.MathUtils.smoothstep
 // All landmarks below refer to welded vertices of the existing horse.
 // Follow the same sole, heel and coronet loops even when a leg folds back.
 const feet=[
  [[231,232,180,181,179,486,484,485],[253,254,260,258,259,257,256,255]],
  [[456,489,487,488,415,416,414,457],[474,477,476,478,480,479,481,475]],
  [[244,252,250,251,249,248,246,245],[160,152,153,154,161,162,167,159]],
  [[469,472,471,473,418,417,419,470],[394,412,402,404,396,390,387,388]]
 ]
 const horn=[],details=[],hair=new T.Color(),ink=new T.Color()

 function eyesAndNostrils(v,rings){
  // In the local plane of each cheek, roll a rim in towards the pupil
  // or nostril. Positive depth faces outwards on both sides.
  const up=v(79).sub(v(100)).normalize(),across=v(491).sub(v(455)).normalize()
  const front=across.clone().cross(up).normalize()
  for(const side of [-1,1]){
   const eye=side>0?v(490).lerp(v(491),.54).lerp(v(230),.18):v(454).lerp(v(455),.61).lerp(v(453),.31)
   const nose=side>0?v(94).lerp(v(102),.48).lerp(v(96),.29):v(345).lerp(v(350),.47).lerp(v(344),.44)
   function oval(origin,turn,tilt,offset,profile){
    const normal=across.clone().multiplyScalar(side).addScaledVector(front,turn).normalize()
    const tangent=normal.clone().cross(up).normalize()
    const vertical=tangent.clone().cross(normal)
    rings(12,profile.length,(r,j,a)=>{
     const [w,h,d,color]=profile[r],x=w*Math.sin(a),y=h*Math.cos(a)
     const q=origin.clone().addScaledVector(normal,d+offset)
      .addScaledVector(tangent,x+side*y*tilt).addScaledVector(vertical,y-side*x*tilt)
     return [q,color]
    })
   }
   oval(eye,.36,.15,-.23,[[3.65,2.4,-1.05,0x6a5246],[3.1,1.85,.29,0x392c27],
    [2.78,1.55,.59,0x191516],[2.46,1.31,.53,0x523523],[1.79,1.16,.91,0x311e13],
    [1.54,.81,1.03,0x100d0d],[.01,.01,1.21,0x090c11]])
   const glint=eye.clone().addScaledVector(up,.48).addScaledVector(front,.37)
   oval(glint,.36,0,-.23,[[.54,.33,.93,0x6f808d],[.32,.19,1.24,0xf2f9ff],[.01,.01,1.31,0xffffff]])
   oval(nose,.76,.35,.24,[[2.45,3.54,-1.28,0x51433e],[2.07,2.92,.46,0x675951],
    [1.62,2.45,.76,0x352a27],[1.24,2.03,.78,0x1e1717],[.01,.01,.74,0x100e10]])
  }
 }

 function maneAndTail(v,rings){
  // Swept, tapered locks. A dark core between them prevents daylight
  // through the crest; the tail follows its original animated switch.
  function lock(line,width,light,axis){
   rings(5,line.length,(r,j,a)=>{
    const along=line[Math.min(r+1,line.length-1)].clone().sub(line[Math.max(0,r-1)]).normalize()
    const b=along.clone().cross(axis).normalize(),u=b.clone().cross(along)
    const q=line[r].clone().addScaledVector(u,width[r]*Math.cos(a)).addScaledVector(b,width[r]*.68*Math.sin(a))
    return [q,'hair',light*(.88+.23*Math.sin(a)+.11*r)]
   })
  }
  const X=new T.Vector3(1,0,0)
  const crest=new T.CatmullRomCurve3([265,264,77,78,79].map(v))
  // Continuous, slightly off-centre parting, then shorter strands swept
  // back over the neck. Size the fall in the local slope of the crest.
  const section=[[0,-5,1],[9,-11,.54],[8,-6,.92],[7,-3,.72],[6,0,1.12],[4,2,.81],
                 [2,3,1.16],[-1,3.4,.93],[-3,2.6,.69],[-5,1,1],[-6,-2,.84],[-7,-6,.56]]
  rings(section.length,24,(r,j)=>{
   const h=r/23,[x,y,tone]=section[j],w=.1+.9*smooth(h,0,.23)*(1-smooth(h,.86,1))
   const t=Math.max(0,h-.08*w*Math.abs(x)/9),root=crest.getPoint(t)
   const rise=crest.getTangent(t).cross(X).normalize()
   root.x+=w*x*(1+.07*Math.sin(r*1.3+j*.3))
   root.addScaledVector(rise,w*(y+.65*Math.sin(r*1.38+j*.4))-(1-w)*2)
   return [root,'hair',tone]
  })
  for(let j=0;j<12;j++){
   const h=.29+.06*j,s=j%3===0?-1:1,wind=2*Math.sin(j*4)
   const tuft=(t,x,y)=>crest.getPoint(t).add(new T.Vector3(s*x,y,0))
   lock([tuft(h,2,1),tuft(h-.047,5,1.2+wind*.28),tuft(h-.101,8,-2),
         tuft(h-.165,10,-6+wind),tuft(h-.19,11,-11+wind)],
        [1.5,2.5,2,1.35,.04],.81+.24*Math.sin(j*2.7),X)
  }
  for(let j=-2;j<=2;j++){
   const fall=v(90).lerp(v(80),.18+.13*Math.cos(j*3))
   lock([v(79),v(80).add(new T.Vector3(j*1.3,1.35,-.3)),fall.add(new T.Vector3(j*1.8-1,0,1.15))],
        [2,2,.08],.8+.13*j,X)
  }
  for(let j=0;j<12;j++){
   const a=j*2*P/12,dx=Math.sin(a),dy=Math.cos(a),wave=Math.sin(j*4.2)
   const part=(high,low,r)=>v(high).lerp(v(low),.5).add(new T.Vector3(dx*r,dy*r,0))
   const tip=v(191).add(new T.Vector3(7*dx+wave*3,dy*7-5+wave*5,-3-5*Math.sin(j*5)))
   const line=new T.CatmullRomCurve3([part(216,217,3.3),part(215,218,6),
    part(221,222,7.5+wave),part(192,191,6.6).add(new T.Vector3(0,2*wave,0)),tip])
   lock(line.getPoints(6),[2,2.6,3,3,3.2,2.2,.06],.73+.26*Math.cos(4*j),X)
  }
 }

 // Build the extra surface once per key, with identical indexing. The
 // existing morph interpolation and drinking bend then move it as one.
 function dress(frame,first){
  const v=i=>new T.Vector3().fromArray(frame,3*i)
  const extra=[]
  function rings(count,rows,point){
   for(let r=0;r<rows;r++){
    const start=(frame.length+extra.length)/3
    for(let j=0;j<count;j++){
     const [q,color,light=1]=point(r,j,2*P*j/count)
     extra.push(q.x,q.y,q.z)
     if(!first)continue
     details.push([color,light])
     if(!r)continue
     const a=start+j,b=start+(j+1)%count
     faces.push(a-count,b-count,a,b-count,b,a)
    }
   }
  }
  // Flared keratin wall, fine sole rim and a paler band under the hair.
  for(const [sole,cuff] of feet){
   const centre=loop=>loop.reduce((p,i)=>p.add(v(i)),new T.Vector3()).multiplyScalar(1/8)
   const bottom=centre(sole),top=centre(cuff)
   if(first)horn.push((frame.length+extra.length)/3)
   const profile=[[0,.91,0x292321],[.04,1.22,0x362f2b],[.17,1.22,0x584c41],
                  [.83,1.13,0x675a4f],[.91,1.14,0x867767],[1.02,.92,0x413731]]
   rings(8,profile.length,(r,j)=>{
    const [h,width,color]=profile[r]
    const q=v(sole[j]).lerp(v(cuff[j]),h)
    return [q.lerp(bottom.clone().lerp(top,h),1-width),color,1+.07*Math.cos(j*11)]
   })
  }
  eyesAndNostrils(v,rings)
  maneAndTail(v,rings)
  const result=new Float32Array(frame.length+extra.length)
  result.set(frame);result.set(extra,frame.length)
  return result
 }
 const frames=source.morphAttributes.position.map((attr,key)=>{
  const raw=interpolate(attr)
  for(let i=0;i<raw.length;i++)raw[i]+=base[i]
  const frame=dress(raw,key===0)
  // Correct small floor errors at stance, but don't pull the entire
  // body down to the sand during the airborne part of the stride.
  let low=4
  for(let i=1;i<frame.length;i+=3)low=Math.min(low,frame[i])
  for(let i=1;i<frame.length;i+=3)frame[i]-=low
  return frame
 })
 // Stable coat coordinates: no swimming over shoulders as the stride opens.
 const uv=new T.BufferAttribute(new Float32Array(frames[0].length/3*2),2)
 for(let i=0;i<uv.count;i++){
  const j=i*3,[x,y,z]=frames[0].subarray(j,j+3)
  uv.setXY(i,(z+.32*x)/86,(y+.35*Math.abs(x))/86)
 }
 const nap=paint(256,256,c=>{
  let seed=217
  const roll=()=>(seed=seed*16807%2147483647)/2147483647
  c.fillStyle='#eeeeee';c.fillRect(0,0,256,256)
  for(let j=0;j<260;j++){
   const x=roll()*256,y=roll()*256,r=4+roll()*13
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,j%3?'#ffffffab':'#88796c42');g.addColorStop(1,'#eeeeee00')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let j=0;j<6800;j++){
   c.fillStyle=j%2?'#ffffff99':'#46362c14'
   c.fillRect(roll()*256,roll()*256,1+roll()*5,.85)
  }
 })
 nap.wrapS=nap.wrapT=T.RepeatWrapping
 const coat=new T.MeshStandardMaterial({map:nap,vertexColors:true,roughness:.65})
 const colours=[
  [0xeee9df,0xa69b8a,0x756d66],[0xb6b8b9,0x494647,0x504b48],[0x985032,0x251e1c,0x342219],
  [0xe5ddd1,0x938776,0x645d56],[0xd0ceca,0x655f59,0x514b47],[0x7d3b23,0x211c1c,0x342021]
 ]
 function markings(index){
  const [body,mane,point]=colours[index],bay=index%3===2
  const attr=new T.BufferAttribute(new Float32Array(frames[0].length),3)
  const dark=new T.Color(point),white=new T.Color(0xf8f2e7),skin=new T.Color(0x61534e)
  const pointStrength=bay?.97:.66
  hair.setHex(mane)

  function shadeLeg(y,z){
   const fore=z>0,near=fore?z>80:z> -150
   const ankle=fore?(near?38:10):(near?13:44)
   ink.lerp(dark,(1-smooth(y,ankle+7,85))*pointStrength)
   if(bay&&(index===2?fore!==near:!near))ink.lerp(white,1-smooth(y,ankle+12,ankle+20))
   if(y<ankle+2)ink.lerp(dark,1-smooth(y,ankle-2,ankle+2))
  }
  function shadeFace(x,y,z){
   const stripe=1-smooth(Math.abs(x-(159-y)*.06),1.6,4.5)
   if(bay&&z>113&&y>132)ink.lerp(white,stripe)
   ink.lerp(skin,1-smooth(y,127,142))
   if(z>111){
    if(y>169)ink.lerp(dark,.53)
    if(y>171&&Math.abs(x)<9)ink.lerp(skin,.57)
   }
   const socket=Math.hypot((y-156)/5,(z-111)/6)
   if(Math.abs(x)>6)ink.lerp(dark,.83*(1-smooth(socket,.2,1.45)))
  }
  function shadeHair(x,y,z){
   const crest=1-smooth(Math.abs(x),2,7)
   if(y>139&&z>13&&z<111)ink.lerp(hair,crest*smooth(y,136,149))
   if(y>116&&z< -92)ink.lerp(hair,smooth(-z,92,102))
  }

  for(let j=0;j<base.length;j+=3){
   const x=base[j],y=base[j+1],z=base[j+2]
   const lift=smooth(y,67,140),rump=smooth(-z,16,63)
   ink.setHex(body).multiplyScalar(.59+.44*lift+.06*Math.sin(z*.12+y*.07)+.055*rump)
   if(y<90)shadeLeg(y,z)
   if(z>89&&y>104)shadeFace(x,y,z)
   shadeHair(x,y,z)
   attr.setXYZ(j/3,ink.r,ink.g,ink.b)
  }
  details.forEach(([color,light],i)=>{
   if(color==='hair')ink.copy(hair);else ink.setHex(color)
   attr.setXYZ(base.length/3+i,ink.r*light,ink.g*light,ink.b*light)
  })
  return attr
 }
 const triangles=new T.BufferAttribute(new Uint16Array(faces),1)
 // The two drinking horses bend between keys. Their attributes are
 // packed xyz triples. Match Three's indexed normals exactly: accumulate
 // (C-B) × (A-B) in face order, rounding to float32 at each corner.
 function drinkingNormals(position,normal){
  const index=triangles.array
  normal.fill(0)
  for(let i=0;i<index.length;i+=3){
   const a=3*index[i],b=3*index[i+1],c=3*index[i+2]
   const x=position[c]-position[b],y=position[c+1]-position[b+1],z=position[c+2]-position[b+2]
   const u=position[a]-position[b],v=position[a+1]-position[b+1],w=position[a+2]-position[b+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   normal[a]+=nx;normal[a+1]+=ny;normal[a+2]+=nz
   normal[b]+=nx;normal[b+1]+=ny;normal[b+2]+=nz
   normal[c]+=nx;normal[c+1]+=ny;normal[c+2]+=nz
  }
  for(let i=0;i<normal.length;i+=3){
   const x=normal[i],y=normal[i+1],z=normal[i+2]
   const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
   normal[i]=x*scale;normal[i+1]=y*scale;normal[i+2]=z*scale
  }
 }
 // Reuse key normals for the runners. Only the two bending necks need
 // to recompute their normals each tick.
 const normals=frames.map(frame=>{
  const g=new T.BufferGeometry()
  g.setIndex(triangles);g.setAttribute('position',new T.BufferAttribute(frame,3))
  g.computeVertexNormals();return g.attributes.normal.array
 })
 const shadowMat=shade.clone();shadowMat.vertexColors=true
 herd.forEach(([x,z,a,k,drink],i)=>{
  const geom=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(frames[0].length),3)
  const normal=new T.BufferAttribute(new Float32Array(p.array.length),3)
  geom.setIndex(triangles);geom.setAttribute('position',p);geom.setAttribute('normal',normal)
  geom.setAttribute('color',markings(i));geom.setAttribute('uv',uv)
  geom.boundingSphere=new T.Sphere(new T.Vector3(0,97,-15),222)
  const horse=new T.Mesh(geom,coat)
  horse.scale.setScalar(.0104*k);horse.receiveShadow=true;out.add(horse)
  // Body shade and four pressure spots share the original single draw.
  const patches=new T.BufferGeometry(),texcoords=[],quads=[]
  const corners=new T.BufferAttribute(new Float32Array(60),3)
  const fade=new T.BufferAttribute(new Float32Array(80),4)
  for(let j=0;j<20;j+=4){
   quads.push(j,j+1,j+2,j,j+2,j+3);texcoords.push(0,0,0,1,1,1,1,0)
  }
  patches.setIndex(quads);patches.setAttribute('position',corners)
  patches.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));patches.setAttribute('color',fade)
  patches.boundingSphere=new T.Sphere(new T.Vector3(),2.9)
  const contact=new T.Mesh(patches,shadowMat);out.add(contact)
  movingRoots.get(out).push(horse,contact)
  function spot(id,x,z,w,d,opacity){
   for(let j=0;j<4;j++){
    corners.setXYZ(id*4+j,x+(j<2?-w:w),0,z+(j===0||j===3?-d:d))
    fade.setXYZW(id*4+j,1,1,1,opacity)
   }
  }
  let obstruction=[0,0,.8,1.3];movingObstacles.push(obstruction)

  function poseVertices(t,m,n,f){
   for(let j=0;j<m.length;j+=3){
    let u=m[j]+(n[j]-m[j])*f,y=m[j+1]+(n[j+1]-m[j+1])*f,b=m[j+2]+(n[j+2]-m[j+2])*f
    if(drink){
     if(b>22&&y>82){
      const angle=(.66+.31*Math.cos(t*1.13+i*3))*T.MathUtils.smoothstep(b+.46*(y-124),22,84)*T.MathUtils.smoothstep(y,82,104)
      const h=y-124,d=b-38
      y=124+h*Math.cos(angle)-d*Math.sin(angle)
      b=38+d*Math.cos(angle)+h*Math.sin(angle)
     }
     if(y<75&&b<0)b+=29*(1-y/75)
     if(b< -115)u+=12*Math.sin(t*2.7)*(Math.abs(b)-115)/70
    }
    p.setXYZ(j/3,u,y,b)
   }
   p.needsUpdate=true
  }

  function updateContact(){
   let lowest=100
   for(let foot=0;foot<horn.length;foot++){
    let u=0,v=0,h=100
    for(let j=horn[foot];j<horn[foot]+8;j++){
     u+=p.getX(j);v+=p.getZ(j);h=Math.min(h,p.getY(j))
    }
    lowest=Math.min(lowest,h)
    const scale=horse.scale.x,spread=(16+Math.min(h,36)*.47)*scale
    spot(foot+1,u*scale/8,v*scale/8,spread,spread*1.28,1-smooth(h,0,36))
   }
   spot(0,0,-.17,1.02*k,1.86*k,.93-.34*smooth(lowest,0,36))
   corners.needsUpdate=fade.needsUpdate=true
  }

  function update(t){
   const phase=(t*1.14+i*.38)%1*frames.length,idx=Math.floor(phase),f=phase-idx
   if(!drink){
    // Arc length keeps the gait steady through the tight ends.
    const route=paths[i-2],u=(t*5.35/route.getLength()+i*.23)%1
    const point=route.getPointAt(u),tangent=route.getTangentAt(u)
    x=point.x;z=point.y;a=Math.atan2(tangent.x,tangent.y)
   }
   horse.position.set(x,.018,z);horse.rotation.y=a
   contact.position.set(x,.028,z);contact.rotation.y=a
   obstruction[0]=x;obstruction[1]=z;obstruction[2]=.66+.89*Math.abs(Math.sin(a));obstruction[3]=.66+.89*Math.abs(Math.cos(a))
   const m=drink?frames[0]:frames[idx],n=drink?m:frames[(idx+1)%frames.length]
   poseVertices(t,m,n,f)
   if(drink)drinkingNormals(p.array,normal.array)
   else{
    const a=normals[idx],b=normals[(idx+1)%frames.length]
    for(let j=0;j<a.length;j++)normal.array[j]=a[j]+(b[j]-a[j])*f
   }
   normal.needsUpdate=true
   updateContact()
  }
  update(0);walkers.push(t=>{if(C.position.z>12&&walkState.mode==='outside')update(t)})
 })
}
