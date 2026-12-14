import * as T from 'three'

const P=Math.PI

// Only the front is exposed. Each mitre has its own normals, but all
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
  // Q-vandre-58055: a thin dark rebate and a narrow catching edge
  // separate the flat panel from its wider bevel. Keep the original depth.
  const contour=(w,h,drop,tone)=>corners.map(([x,y])=>[w*x,h*y,.5-drop*fall,tone])
  let inner=contour(.462,.444,0,1)
  face(...inner)
  for(const outer of [contour(.482,.475,.73,.77),contour(.489,.484,.43,1.04),contour(.5,.5,1,.54)]){
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face(outer[i],outer[j],inner[j],inner[i])
    }
    inner=outer
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// One periodic cut shared by painted millwork, rails and broad fields.
// A coordinate hash keeps the pores independent of the scene random stream.
function fibre(i){
 const h=Math.imul(i^0x57ad123,0x45d9f3b)
 return (Math.imul(h^(h>>>16),0x45d9f3b)>>>0)/4294967296
}

// Uneven growth bands, broken earlywood pores and short pale oak rays.
// Wrap the small features too, so no edge shows up at the next board cut.
function oakFigure(){
 const field=new Float32Array(512*512)
 for(let i=0;i<4600;i++){
  const ray=i<580,x=fibre(4*i)*512,y=fibre(4*i+1)*512
  const w=ray?2+fibre(4*i+2)*8:.92,h=ray?1.24:2+fibre(4*i+2)*9
  const gain=(ray?19:-26)*(.4+fibre(4*i+3))
  for(let v=Math.ceil(y-h);v<=y+h;v++)for(let u=Math.ceil(x-w);u<=x+w;u++){
   const r=((u-x)/w)**2+((v-y)/h)**2
   if(r<1)field[(v&511)*512+(u&511)]+=gain*(1-r)
  }
 }
 return field
}

function oakGrain(c){
 const image=c.createImageData(512,512),pixels=image.data
 const field=oakFigure()
 for(let y=0;y<512;y++){
  const v=y*P/256
  for(let x=0;x<512;x++){
   const u=x*P/256
   const drift=Math.sin(v+2*u)
   const cut=u+.04*drift+.009*Math.sin(3*v-7*u)
   const phase=39*cut+1.65*Math.sin(9*cut)+.3*Math.sin(4*v)
   const ring=Math.max(0,Math.sin(phase))
   const figure=6*Math.sin(5*cut+1.9*drift)+4*Math.cos(17*cut+v)+3*Math.sin(31*cut+.8*drift)
   const p=y*512+x
   const pore=field[p]*(.65+.65*ring)
   const tone=figure+3-17*ring**6+pore+6*(fibre(p)-.5)
   const i=4*p
   pixels[i]=232+tone;pixels[i+1]=226+tone;pixels[i+2]=220+tone;pixels[i+3]=255
  }
 }
 c.putImageData(image,0,0)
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
 const grain=paint(512,512,oakGrain)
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

// Periodic pebble grain for both member-chair pads. Use the same
// relief for dull hollows and smoother high spots, preserving hide colour.
export function memberHide(leather,paint){
 const grain=paint(256,256,c=>{
  const image=c.createImageData(256,256)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const p=y*256+x
   const height=hideHeight(x*48/256,y*48/256)
   image.data[4*p]=64+148*height+42*fibre(p)
   image.data[4*p+1]=247-86*height
   image.data[4*p+3]=255
  }
  c.putImageData(image,0,0)
 })
 grain.colorSpace=T.NoColorSpace
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.repeat.set(2,2)
 const m=leather.clone()
 m.vertexColors=true
 m.roughness=.61
 m.roughnessMap=m.bumpMap=grain
 m.bumpScale=.00042
 return m
}

// Distance to the seam between the nearest two irregular cells.
function hideHeight(x,y){
 let first=4,next=4
 const u=Math.floor(x),v=Math.floor(y)
 for(let j=v-1;j<=v+1;j++)for(let i=u-1;i<=u+1;i++){
  const id=((j+48)%48)*48+(i+48)%48
  const d=(x-i-.12-.76*fibre(2*id))**2+(y-j-.12-.76*fibre(2*id+1))**2
  next=Math.min(next,Math.max(first,d))
  first=Math.min(first,d)
 }
 return Math.min(1,2.4*(next-first))
}
