import * as T from 'three'

const P=Math.PI

// Only the front is exposed. Each mitre has its own normals, but all five
// faces share the same cut of oak. The outer lip sinks into the backing.
function raisedFieldProfile(fall){
  const pos=[],uv=[],rgb=[],indices=[]
  function face(a,b,c,d){
    const i=pos.length/3
    for(const [x,y,z,tone] of [a,b,c,d]){
      pos.push(x,y,z)
      uv.push(x+.5,y+.5)
      rgb.push(tone,tone,tone)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const centre=corners.map(([x,y])=>[.462*x,.444*y,.5,1])
  const lip=corners.map(([x,y])=>[.5*x,.5*y,.5-fall,.63])
  face(...centre)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(lip[i],lip[j],centre[j],centre[i])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function createTimberFinishes(geometry,{hall}){
const {batch,paint}=geometry

const glow=new T.MeshBasicMaterial({color:0xfff6d5})
batch.scene=hall
const edge=0x875334,walnut=0x54321f,cream=0xede3d2,white=0xfffaf0,leather=0x245349,brass=0xb89053
// Cut each board in metres. Shift across the grain on both X and Z runs,
// including wall returns where varying just the length repeats the banding.
const boardCut=`
 vec2 board=uv*span;
 vec3 origin=instanceMatrix[3].xyz;
 vec2 offset=fract(origin.xz*.371+origin.zx*vec2(.619,-.287)+origin.y*.217);
 vMapUv=(span.x>span.y ? board.yx : board)*vec2(1.05,.48)+offset;
`
const boardUV=`
 vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec2 span=mix(extent.xy,extent.zz,abs(normal.xy));
 ${boardCut}
`
const chamberFinish=(()=>{
 const finish=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 // R-dais0: softly figured oak, a lighter lip to the rails and dark reveals.
 // Periodic across both seams. The grain never draws from the seating RNG.
 const grain=paint(512,512,c=>{
  const image=c.createImageData(512,512),pixels=image.data
  for(let y=0;y<512;y++){
   const v=y*P/256
   for(let x=0;x<512;x++){
    const u=x*P/256
    const drift=Math.sin(v+2*u)
    const cut=u+.04*drift+.009*Math.sin(3*v-7*u)
    const ring=Math.sin(47*cut+1.6*Math.sin(9*cut)+.3*Math.sin(4*v))
    const pore=Math.sin(183*cut+.8*Math.sin(21*v+11*u))
    const figure=3.5*Math.sin(7*cut+1.9*drift)+3*Math.cos(17*cut+v)+4*Math.sin(31*cut+.8*drift)
    const tone=figure+1-19.4*Math.max(0,ring)**6+5*pore
    const i=4*(y*512+x)
    pixels[i]=232+tone;pixels[i+1]=226+tone;pixels[i+2]=220+tone;pixels[i+3]=255
   }
  }
  c.putImageData(image,0,0)
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.anisotropy=4
 function timber(color,roughness){
  const m=finish(color,roughness)
  m.map=grain
  m.onBeforeCompile=shader=>{
   const varyings='varying vec4 oakField;\nvarying vec3 oakPos;\n'
   shader.vertexShader=varyings+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    oakField=vec4(.5,.5,1.,1.);
    oakPos=position;
    #ifdef USE_INSTANCING
     oakPos=(instanceMatrix*vec4(position,1.)).xyz;
     // Unit boxes have eight corners at radius sqrt(.75). Leave the UVs
     // of turned posts and carvings alone; run rails along their long axis.
     if(abs(dot(position,position)-.75)<.00001){
      ${boardUV}
      if(min(span.x,span.y)>.32) oakField=vec4(board,span);
     }
    #endif
   `)
   shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    // The recess falls off over a few centimetres, independent of panel size.
    vec2 inset=min(oakField.xy,oakField.zw-oakField.xy);
    float rim=smoothstep(0.,.085,min(inset.x,inset.y));
    // R-dais0: cool spill fades across the reveals. The high centre
    // sill leaves the oak behind the president in warmer reflected light.
    float foot=smoothstep(.04,.52,oakPos.y);
    float bayX=abs(oakPos.x);
    float bayDist=min(bayX,abs(bayX-7.));
    float spill=(1.-smoothstep(1.35,3.6,bayDist))*(1.-smoothstep(-5.,3.8,oakPos.z));
    spill*=smoothstep(bayX<3.5 ? 1.65 : .1, bayX<3.5 ? 4.65 : 1.4, oakPos.y);
    diffuseColor.rgb*=(.74+.26*rim)*(.78+.22*foot)*(1.+vec3(.69,.94,1.31)*spill);
   `)
  }
  return m
 }
 const oakPanel=timber(0x966545,.42)
 return {
  oak:oakPanel,wood:oakPanel,top:timber(0xb78351,.33),
  edge:timber(0xb17b4d,.35),walnut:timber(0x70472e,.46),
  cream:finish(0xe4e0d9,.95),white:finish(0xf8f5ef,.92),
  leather:finish(0x24554a,.51),brass:finish(0xd2a568,.36,.56)
 }
})()
// Q-vandre-58055 / Q-faelles-hall2: fine figure between much stronger
// mouldings. Share the sheet and box UVs, without the chamber's window wash.
function panelFinish(color,roughness){
 const m=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color,roughness})
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   #ifdef USE_INSTANCING
    // Keep authored UVs on the bowed counter.
    if(all(equal(abs(position),vec3(.5)))){
     ${boardUV}
    }
   #endif
  `)
 }
 return m
}
// The slope is a fraction of the board thickness so the instance origin
// (and thus the grain phase) stays at the original board centre.
function raisedField(source,fall){
 const profile=raisedFieldProfile(fall)
 const finish=source.clone()
 finish.vertexColors=true
 finish.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   #ifdef USE_INSTANCING
    vec2 span=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
    ${boardCut}
   #endif
  `)
 }
 return (...args)=>geometry.obj(profile,finish,...args)
}
const oak=panelFinish(0x71442d,.54)
return {glow,edge,walnut,cream,white,leather,brass,chamberFinish,panelFinish,raisedField,oak}
}
