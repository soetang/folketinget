import {bindStick} from './stick.js'
import {landscape} from './art.js'
import {profiles as pmItems} from './profiles.js'
import {portrait as pmPortrait} from './portrait.js'
import {outsideMap} from './map.js'
import {createPortraitViewer} from './viewer.js'
import {clipped,cullRoom} from './visibility.js'
import {contactLighting} from './lighting.js'
import * as T from 'three'
import {createGeometry} from './render/geometry.js'
import {buildPaving} from './exterior/paving.js'
import {buildPalace} from './exterior/palace.js'
import {buildSlotspladsenFront} from './exterior/slotspladsen-front.js'
import {buildTower} from './exterior/tower.js'
import {buildKongeporten} from './exterior/kongeporten.js'
import {buildChristianIX} from './exterior/christian-ix.js'
import {buildCycles} from './exterior/cycles.js'
import {buildArcades} from './ridebanen/arcades.js'
import {buildPaddocks} from './ridebanen/paddocks.js'
import {populateHerd} from './ridebanen/herd.js'
import {createLimes} from './exterior/limes.js'
import {buildPavilions} from './ridebanen/pavilions.js'
import {buildSlotspladsen} from './city/slotspladsen.js'
import {buildWestCourt} from './city/west-court.js'
import {buildMarmorbroen} from './city/marmorbroen.js'
import {buildMainEntrance} from './exterior/main-entrance.js'
import {buildRigsdagsgaarden} from './exterior/rigsdagsgaarden.js'
import {buildParking} from './exterior/parking.js'

const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<768
const works=['Morgendis','Engen','Skovbrynet','Ved vandet','Kystlys'].map((title,i)=>
  ['Digitale landskaber',title,2026,'Nr. '+(i+1)])
const paintings=new Map()
function painting(i){
 if(!paintings.has(i))paintings.set(i,landscape(i))
 return paintings.get(i)
}
const R=new T.WebGLRenderer({antialias:true}),canvas=R.domElement,C=new T.PerspectiveCamera(54,1,.095,460),out=new T.Scene(),hall=new T.Scene(),P=Math.PI
document.body.append(canvas)
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.04;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
C.rotation.order='YXZ'

// A standing view across the short side of the foyer, facing the window pier.
const pmStop=[42.85,16,-P/2,.24]
const pmFrames=[],pmDirection=new T.Vector3(),pmCache=new Map()
function pmCanvas(i){
 const image=pmCache.get(i)??pmPortrait(pmItems[i])
 pmCache.delete(i)
 pmCache.set(i,image)
 if(pmCache.size>3)pmCache.delete(pmCache.keys().next().value)
 return image
}

// Intersect the actual frame planes (including the labels). A centre
// distance alone can prefer the wrong neighbour at a shallow angle.
function pmFacing(){
 const {x,y,z}=C.position
 if(z<=14||z>=24||y<9.5||y>11)return -1
 const ray=C.getWorldDirection(pmDirection)
 let best=3.8,selected=-1
 for(const f of pmFrames){
  const approach=-ray.x*f.nx-ray.z*f.nz
  if(approach<.28)continue
  const dx=x-f.x,dz=z-f.z
  const t=(dx*f.nx+dz*f.nz)/approach
  if(t<=0||t>best)continue
  const h=y+t*ray.y-8.4
  const offset=(dx+t*ray.x)*f.nz-(dz+t*ray.z)*f.nx
  if(h<1.48||h>f.top+.045||Math.abs(offset)>f.width/2+.055)continue
  best=t;selected=f.i
 }
 return selected
}

// The atlas is a single draw. Start a little before either entrance and
// paint one study per tick, prioritising the current view on a direct link.
// Full-size studies are only retained in the three-entry inspection cache.
const pmPrints=new T.MeshBasicMaterial({color:0x544235})
let pmQueue,pmAtlas
function pmPreview(){
 if(pmQueue?.length===0||mode!=='inside'||!upper)return
 const {x,z}=C.position
 if(z<4||z>32)return
 if(!pmQueue){
  const ray=C.getWorldDirection(pmDirection)
  const score=f=>((f.x-x)*ray.x+(f.z-z)*ray.z)/Math.hypot(f.x-x,f.z-z)
  pmQueue=pmFrames.slice().sort((a,b)=>score(b)-score(a))
  pmAtlas=paint(1024,1536,c=>{
   c.fillStyle='#594435';c.fillRect(0,0,1024,1536)
   c.textAlign='center'
   for(const [i,p] of pmItems.entries()){
    c.save();c.translate(i%4*256+128,(i>>2)*384+314)
    const metal=c.createLinearGradient(-115,0,115,42)
    for(const [t,col] of [[0,'#ba9057'],[.37,'#ffe7ac'],[1,'#d7ad71']])metal.addColorStop(t,col)
    c.fillStyle=metal;c.fillRect(-127,0,254,68)
    c.fillStyle='#241915'
    c.font='bold 23px Georgia, serif';c.fillText(p.name,0,28,228)
    c.font='bold 19px Arial, sans-serif';c.fillText(p.years,0,52,224)
    c.restore()
   }
  })
  pmAtlas.anisotropy=4
  pmPrints.map=pmAtlas;pmPrints.color.set(0xffffff);pmPrints.needsUpdate=true
 }
 const {i}=pmQueue.shift()
 const person=pmItems[i],study=pmCache.get(i)??pmPortrait(person)
 pmAtlas.image.getContext('2d').drawImage(study,i%4*256+8,(i>>2)*384+6,240,300)
 if(pmQueue.length===15||pmQueue.length%4===0)pmAtlas.needsUpdate=true
}

const walkState={
  get mode(){return mode}
}

const geometry=createGeometry({mobile,painting,out})
const {batch,rand,mat,surface,cube,sphere,plane,shapes,outdoorRoundLevels,obj,flush,box,orb,face,cyl,
  square,tintedVaultGeometry,paint,shade,shadow,sky,sun,iron,dark}=geometry
buildPaving(geometry,{out})
const facades=buildPalace(geometry,{out})
const {maskStone,masks,distantMasks,seamBox,palaceSeam,footway}=facades
buildSlotspladsenFront(geometry,facades,{out})
buildTower(geometry,facades,{out})
const {obstacles,movingObstacles,block,courtLeaf}=buildKongeporten(geometry,facades,{out})
buildChristianIX(geometry,facades,{out,block,addHerd})
buildCycles(geometry,{out,block})
const {turnX,turnZ}=buildArcades(geometry,facades,{block})
buildPaddocks(geometry,{mobile,block})
function addHerd(source){
  populateHerd(source,geometry,walkState,{C,out,movingObstacles,walkers,movingRoots})
}
const lime=createLimes(geometry,{block})
buildPavilions(geometry,facades,{block,turnX,turnZ})
buildSlotspladsen(geometry,{block,lime})
buildWestCourt(geometry,facades,{block})
buildMarmorbroen(geometry,facades,{C,out,block})
buildMainEntrance(geometry,facades,{out,block})
buildRigsdagsgaarden(geometry,facades,{out,block})
buildParking(geometry,{out,block})
const glow=new T.MeshBasicMaterial({color:0xfff6d5})
batch.scene=hall
const edge=0x875334,walnut=0x54321f,cream=0xede3d2,white=0xfffaf0,leather=0x245349,brass=0xb89053
// Cut each board in metres. Shift across the grain on both X and Z runs,
// including wall returns where varying just the length repeats the banding.
const boardUV=`
 vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec2 span=mix(extent.xy,extent.zz,abs(normal.xy));
 vec2 board=uv*span;
 vec3 origin=instanceMatrix[3].xyz;
 vec2 offset=fract(origin.xz*.371+origin.zx*vec2(.619,-.287)+origin.y*.217);
 vMapUv=(span.x>span.y ? board.yx : board)*vec2(1.05,.48)+offset;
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
const oak=panelFinish(0x71442d,.54)
// Cool casement light, warm reflected fill and the existing pendant banks.
hall.add(new T.HemisphereLight(0xebf3ff,0xf3e7dd,1.36))
const daylight=new T.DirectionalLight(0xe1efff,1.46)
daylight.position.set(-1.6,9.7,-4.2)
daylight.target.position.set(0,0,3.15)
// Broad window light fills in the sharp shadow of the lectern.
daylight.shadow.intensity=.32
// Start the light volume inside the room so the palace shell does not
// eclipse the furniture. Only static geometry contributes to this bake.
daylight.castShadow=true
daylight.shadow.autoUpdate=false
daylight.shadow.needsUpdate=true
daylight.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048)
Object.assign(daylight.shadow.camera,{left:-15,right:15,top:13,bottom:-11,near:4.85,far:22})
daylight.shadow.normalBias=.012
daylight.shadow.bias=-.00015
hall.add(daylight,daylight.target)
for(const x of [-9,-3,3,9])for(const z of [0,6]){
 const bulb=new T.PointLight(0xffead9,z===0?20:14,12)
 bulb.position.set(x,6.42,z)
 hall.add(bulb)
}
// R-desks1: pale biscuit pile, with very little contrast between fibres.
// Preserve all three RNG draws per tuft so the same members take their seats.
const carpet=paint(512,512,c=>{
 const pile=['#b2a292','#bdad9c','#c3b4a2','#c9baa9','#d0c0af']
 c.fillStyle=pile[2];c.fillRect(0,0,512,512)
 for(let i=0;i<130000;i++){
  c.fillStyle=pile[Math.floor(rand()*pile.length)]
  c.fillRect(Math.floor(rand()*512),Math.floor(rand()*512),2,2)
 }
})
carpet.wrapS=carpet.wrapT=T.RepeatWrapping
carpet.repeat.set(16,10);carpet.anisotropy=4
const hallPile=new T.MeshStandardMaterial({map:carpet,color:0xe9d7c1,roughness:1})
hallPile.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 roomUV=vMapUv/vec2(16.,10.);
  vec2 wall=(.5-abs(roomUV-.5))*vec2(26.,16.);
  float wash=smoothstep(.32,1.,roomUV.y);
  diffuseColor.rgb*=(.88+.12*smoothstep(0.,1.15,min(wall.x,wall.y)))*(1.+vec3(.09,.16,.28)*wash);
 `)
}
face(hallPile,0,0,3,26,16,0,-P/2)
box(chamberFinish.cream,0,13,3,27,.3,17)
for(let i=-6;i<=6;i++)box(chamberFinish.white,i*2,12.77,3,.18,.2,16)
for(let z=-5;z<=11;z+=2)box(chamberFinish.white,0,12.77,z,26,.2,.17)
for(let side=0;side<4;side++){
let a=side*P/2,w=side%2?16:26,d=side%2?13:8
function panel(m,u,y,v,l,h,b){
// Trim only the centre of the left lining, behind the existing oak rail.
// The sides, soffit, floor and back of the recess are closed below.
if(side===1&&Math.abs(u)<2.5+l/2&&y+h/2>4.3&&y-h/2<8.2){
 const left=u-l/2,right=u+l/2,low=y-h/2,high=y+h/2
 const strip=(x0,x1,y0,y1)=>{
  if(x1>x0&&y1>y0)box(m,v-13,(y0+y1)/2,3-(x0+x1)/2,x1-x0,y1-y0,b,a)
 }
 strip(left,right,low,4.3)
 strip(left,right,8.2,high)
 const bottom=Math.max(low,4.3),top=Math.min(high,8.2)
 strip(left,-2.5,bottom,top)
 strip(2.5,right,bottom,top)
 return
}
if(side===3&&v>=0){
 if(y<4.2)return
 // The old four-metre posts continue up behind the balustrade.
 if(y===4.55){y=5.095;h=1.91}
}
// The front joinery follows the three actual sash openings below.
if(side===0&&y<=6.18)return
if(side===2){
 // Stop the rear panelling at the baluster bed. The three recessed
 // boxes have their own lining between this rail and the upper deck.
 const bottom=y-h/2
 if(bottom>=4.29)return
 h=Math.min(h,4.29-bottom)
 y=bottom+h/2
}
if(side===2&&y<4.2){
 if(Math.abs(u)<2){
  if(l>6)for(let sign of [-1,1])box(m,sign*(l/4+1),y,11-v,l/2-2,h,b,a)
  return
 }
 // Terminate the lining 4 cm behind the 1.76 m jamb face. Keep the
 // outer edge of each board and its mouldings fixed at the next stile.
 const cut=1.8-(Math.abs(u)-l/2)
 if(cut>0){
  u+=Math.sign(u)*cut/2
  l-=cut
 }
}
box(m,u*Math.cos(a)+(v-d)*Math.sin(a),y,3-u*Math.sin(a)+(v-d)*Math.cos(a),l,h,b,a)}
panel(chamberFinish.cream,0,8.5,-.21,w,9,.4)
for(let j=0;j<w/2;j++){
let x=j*2-w/2+1
panel(chamberFinish.oak,x,3,-.08,2,6,.22)
for(let y of [1.32,4]){panel(chamberFinish.walnut,x,y,.058,1.8,2.44,.08);panel(chamberFinish.oak,x,y,.1,1.68,2.31,.1)}
panel(chamberFinish.edge,x-.97,3,.1,.125,6,.2)
if(side%2===0){
panel(chamberFinish.white,x-.91,9.4,.05,.22,6.4,.18)
for(let y of [6.38,12.36])panel(chamberFinish.cream,x-.91,y,.18,.43,.33,.23)
}
if(side&&j%3===0){panel(chamberFinish.wood,x,3,.25,.48,6,.54);for(let y of [.5,5.48,5.78])panel(chamberFinish.edge,x,y,.3,.74,.22,.68)}
}
for(let y of [.16,2.62,5.5,5.84,6])panel(y===5.84?chamberFinish.walnut:chamberFinish.edge,0,y,.19,w,.14,.36)
for(let y of [6.18,11.98,12.25,12.57])panel(chamberFinish.white,0,y,.17,w,.17,.28)
if(side){
panel(chamberFinish.walnut,0,4,.34,w,2,.1)
panel(chamberFinish.oak,0,3.54,.65,w,1.3,.24)
for(let y of [2.91,4.22])panel(chamberFinish.edge,0,y,.68,w,.16,.4)
for(let x=-w/2;x<w/2;x+=.31)panel(chamberFinish.brass,x,3.55,.8,.034,1.2,.06)
for(let x=-w/2;x<w/2;x+=4)panel(chamberFinish.wood,x,4.55,.63,.54,3,.55)
}}
const glass=new T.MeshBasicMaterial({map:paint(256,512,c=>{let g=c.createLinearGradient(0,0,130,512);g.addColorStop(0,'#fffcf0');g.addColorStop(1,'#a4cded');c.fillStyle=g;c.fillRect(0,0,256,512);for(let i=0;i<90;i++){c.fillStyle='#61889b15';c.fillRect(rand()*256,rand()*512,29,100)}})})
// R-dais0 and R-desks1: pale daylight from the floor, a much bluer
// view down into the court from the public gallery. One view across all bays.
const chamberSash=(()=>{
 const bottom=1.09,rail=4.61,head=7.42
 const view=paint(1024,512,c=>{
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function band(y,h,col){rect(0,y,1024,h,col)}
  // Inferred opposite wing. Leave a break between the two runs of windows.
  band(0,512,'#e1eef4')
  band(108,96,'#adc9d5')
  band(196,220,'#a4c7da')
  for(let i=0;i<16;i++){
   const x=i*64
   rect(x+4,200,4,212,'#d0e3e9')
   rect(x+6,108,2,79,'#c7dee5')
   if(i%3===0){
    rect(x+10,87,10,35,'#c6d9df');rect(x+8,85,14,6,'#a4bfcf')
   }
   for(const y of [145,217,291,363]){
    const h=y===145?27:y===363?38:50
    rect(x+17,y-5,30,h+10,'#d0e5eb')
    rect(x+20,y,24,h,i%3?'#689db9':'#7daeca')
    rect(x+31,y,2,h,'#bedfe9');rect(x+20,y+h*.38,24,3,'#c4e7ed')
    rect(x+16,y+h+3,32,3,'#89b4c8')
   }
  }
  for(const y of [189,198,277,349,408]){
   band(y,5,'#cce2ea');band(y+5,3,'#8fb4c9')
  }
  rect(448,81,128,335,'#daebf2')
  rect(448,285,128,131,'#b3d2e1')
  for(let x=454;x<576;x+=17)rect(x,289,3,121,'#95becf')
  rect(448,342,128,57,'#a6c8d8')
  rect(448,396,128,20,'#88b2c8')
  // Bottom strip is sampled on a second plane, receding to the wing's foot.
  band(416,96,'#a8cddd')
  for(let y=416;y<512;y+=8){
   band(y,1,'#93bacd')
   for(let x=y%16;x<1024;x+=16)rect(x,y,1,8,'#94bed0')
  }
  band(437,2,'#d5e8ed');band(455,2,'#d5e8ed')
 })
 view.wrapS=T.RepeatWrapping
 const pane=new T.ShaderMaterial({
  uniforms:{outside:{value:view},skyMap:{value:sky},levels:{value:new T.Vector3(bottom,rail,head)}},
  vertexShader:`varying vec3 point,ray;
   void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    point=p.xyz;
    vec4 world=modelMatrix*p;
    ray=(world.xyz-cameraPosition)*mat3(modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`uniform sampler2D outside,skyMap;
   uniform vec3 levels;
   varying vec3 point,ray;
   void main(){
    vec2 local=vec2(point.x-7.*floor(point.x/7.+.5),point.y-levels.z);
    vec2 span=point.y<levels.y?levels.xy:levels.yz;
    vec2 cell=vec2(local.x/.49,5.*(point.y-span.x)/(span.y-span.x));
    // Slight differences in the old lights, without breaking the distant horizon.
    float tint=sin(dot(floor(cell),vec2(4.27,8.52)));
    float fan=step(0.,local.y);
    tint=mix(tint,0.,fan);
    vec2 slope=ray.xy/max(.01,-ray.z)+.002*tint+.0009*sin(13.*point.yx);
    float depth=min(27.,(point.y+8.4)/max(.001,-slope.y));
    vec2 hit=point.xy+depth*slope;
    vec2 uv=vec2(.5+hit.x/56.,(416.-15.*(hit.y+8.4)+3.5*(27.-depth))/512.);
    vec3 court=texture2D(outside,vec2(uv.x,1.-uv.y),.65).rgb;
    // Same panorama and bearing as the canal, exposed for the room.
    // R-dais0: near-white sky; R-desks1: cooler masonry below the skyline.
    vec3 dir=normalize(ray);
    vec2 weatherUV=vec2(.755+atan(dir.z,dir.x)*.159155,.5+asin(clamp(dir.y,0.,1.))*.31831);
    vec3 daylight=vec3(.57,.79,.92)+4.2*texture2D(skyMap,weatherUV,.65).rgb;
    float haze=smoothstep(-.16,.28,dir.y);
    court=court*vec3(.50,1.65,3.)+vec3(.45,.44,.36)*haze;
    vec3 col=mix(court,daylight,smoothstep(10.,15.,hit.y));
    // Recess shadow at the curved soffit and the putty edges of each light.
    float radius=length(vec2(local.x,max(0.,local.y)));
    vec2 edge=abs(fract(cell)-.5);
    float shade=.17*smoothstep(1.23,1.51,radius)
               +.075*(1.-fan)*smoothstep(.37,.5,max(edge.x,edge.y))
               +.08*(1.-smoothstep(.09,.24,abs(local.y)));
    col*=1.-shade+.028*tint;
    gl_FragColor=vec4(col,1.);
    // The HDR pass maps after resolve; direct-to-canvas maps here.
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 // Sweep the same stepped section up both jambs and over the fanlight.
 // Baked skylight in the deep rebate, a rolled outer bead and a dark quirk.
 const reveal=(()=>{
  const profile=[
   [1.50,-4.655,0x806f60],[1.50,-4.538,0xe3d8c6],[1.565,-4.538,0xc0ad98],
   [1.575,-4.55,0x8c8276],[1.585,-4.51,0xf6f1e5],[1.614,-4.49,0xe3ded3],
   [1.624,-4.495,0xa99f95],[1.64,-4.46,0xe6edf0],[1.68,-4.31,0xc7d1d6],
   [1.71,-4.25,0xafa79e],[1.715,-4.22,0xf4eee2],[1.744,-4.212,0xd2c7ba],
   [1.755,-4.245,0x776b5e],[1.77,-4.245,0x988b7e],[1.78,-4.20,0xd4cabc],
   [1.799,-4.185,0xf3efe4],[1.823,-4.19,0xe4ddcf],[1.84,-4.215,0xb7ad9e],
   [1.84,-4.67,0x766c61]
  ]
  const pos=[],rgb=[],idx=[],n=profile.length
  const tones=profile.map(([,,color])=>new T.Color(color))
  for(let j=-1;j<=65;j++){
   const a=P*Math.max(0,Math.min(64,j))/64
   const dx=Math.cos(a),dy=Math.sin(a),base=j<0||j>64?bottom-head:0
   const light=.98-.29*dy+.045*dx
   profile.forEach(([r,z],k)=>{
    const i=pos.length/3
    pos.push(r*dx,base+r*dy,z)
    const color=tones[k]
    rgb.push(color.r*light,color.g*light,color.b*light)
    if(j>=0&&k)idx.push(i-n-1,i-n,i,i-n-1,i,i-1)
   })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  return geo
 })()
 // Cool reflected light in the reveal, warm backlit rails against the sky.
 const enamel=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.16,1.23,1.29)})
 const sash=new T.MeshStandardMaterial({color:0x8c8074,emissive:0x524a46,roughness:.5})
 const bead=new T.MeshStandardMaterial({color:0xb9a894,emissive:0x645545,roughness:.42})
 const fan=new T.CircleGeometry(1,64,0,P)
 const rings=[.55,1.05].map(r=>{
  const shape=new T.Shape()
  shape.absarc(0,0,r+.021,0,P,false)
  shape.absarc(0,0,r-.021,P,0,true)
  shape.closePath()
  return new T.ExtrudeGeometry(shape,{depth:.062,bevelEnabled:false,curveSegments:26})
 })
 return x=>{
  face(pane,x,(head+bottom)/2,-4.64,3.05,head-bottom)
  obj(fan,pane,x,head,-4.64,1.525,1.525,1)
  obj(reveal,enamel,x,head,0,1,1,1)
  for(const g of rings)obj(g,sash,x,head,-4.636,1,1,1)
  for(const j of [-2,-1,1,2]){
   const a=j*P/6,u=x+.75*Math.sin(a),v=head+.75*Math.cos(a)
   box(sash,u,v,-4.597,.042,1.51,.068,0,0,-a)
   box(bead,u,v,-4.56,.017,1.5,.012,0,0,-a)
  }
  // Paired meeting stiles continue through the half-round head (F-q).
  for(const [lo,hi] of [[bottom,rail],[rail,head],[head,head+1.5]]){
   const h=hi-lo,y=(hi+lo)/2
   box(sash,x,y,-4.56,.186,h,.15)
   for(const a of [-1,1])box(bead,x+a*.044,y,-4.473,.072,h,.035)
   if(lo===head)continue
   for(const j of [-2,-1,1,2]){
    const u=x+j*.49
    box(sash,u,y,-4.592,.038,h,.074)
    box(bead,u,y,-4.552,.017,h,.019)
   }
   for(let j=1;j<5;j++){
    const v=lo+j*h/5
    box(sash,x,v,-4.598,3.01,.042,.062)
    box(bead,x,v,-4.57,3.01,.018,.02)
   }
   for(const a of [-1,1]){
    const v=y+a*.32*h
    box(0x67513a,x,v,-4.447,.086,.036,.023)
    orb(0x67513a,x+.022,v-.03,-4.425,.012,.05,.014,0,0,.24)
   }
  }
  for(const y of [bottom,rail,head]){
   const h=y===head?.28:.19
   box(sash,x,y,-4.53,3.16,h,.21)
   box(bead,x,y,-4.417,3.2,h-.078,.048)
   box(bead,x,y+h/2-.022,-4.392,3.24,.037,.086)
   box(bead,x,y-h/2+.011,-4.421,3.19,.027,.059)
  }
  box(bead,x,bottom-.1,-4.37,3.7,.092,.58)
 }
})()
for(let x of [-7,0,7]){
if(!x)box(chamberFinish.oak,0,2.35,-4.19,3.58,4.6,.23)
chamberSash(x)
for(let a of [-1,1]){cyl(chamberFinish.cream,x+2.01*a,8.82,-4.52,.23,5.51);cyl(chamberFinish.white,x+2.01*a,11.61,-4.52,.4,.32)}
}
{
 // The two plaster piers between the fanlights. Heights measured up from
 // the figures' ledge, depth out of the niche. The two poses follow F-q.
 const {cream,white}=chamberFinish
 const plaster=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const pos=[],tint=[],index=[]
 function sheet(rows,cols,point,round=false){
  const first=tint.length
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const [x,y,z,light=1]=point(i,j)
   const a=tint.length
   pos.push(x,y,z);tint.push(light)
   if(j&&(i||round)){
    const b=i?a-1:first+j*cols+cols-1
    index.push(b-cols,a-cols,a,b-cols,a,b)
   }
  }
 }
 // Bake a soft raking light into the cast: the hall has no shadow maps
 // from its windows, and the incised detail needs to read from the aisle.
 function cast(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index.slice())
  g.computeVertexNormals()
  const n=g.attributes.normal,rgb=[]
  for(let i=0;i<tint.length;i++){
   const l=tint[i]*(.61-.194*n.getX(i)+.326*n.getY(i)+.115*n.getZ(i))
   rgb.push(l,l*.937,l*.858)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  pos.length=tint.length=index.length=0
  return g
 }
 // A rounded fillet, limb or lifted hem with a varying section.
 function roll(path,light=1,n=7){
  sheet(path.length,n,(i,j)=>{
   const [x,y,z,r,d=r]=path[j],a=2*P*i/n
   const p=path[j-1]||path[j],q=path[j+1]||path[j]
   const dx=q[0]-p[0],dy=q[1]-p[1],u=r*Math.sin(a)/Math.hypot(dx,dy)
   return [x+dy*u,y-dx*u,z+d*Math.cos(a),light]
  },true)
 }
 // Vertical sections of the casting. A shifting flute phase carries the
 // long folds across the bent knee, then gathers them up under the belt.
 function form(rows,n=12,light=1){
  sheet(rows.length,n,(i,j)=>{
   const [y,x,z,w,d,phase]=rows[j],a=2*P*i/n
   const fold=phase===undefined?0:Math.cos(7*a+phase)
   return [x+w*Math.sin(a),y,z+(d+.032*fold)*Math.cos(a),light*(1+.14*fold)]
  },true)
 }
 // Repeated paired leaves on the vertical borders, with a folded midrib.
 for(const s of [-1,1])for(let k=0;k<2;k++){
  sheet(4,3,(i,j)=>{
   const t=j/3,u=i-1,w=.006+.057*Math.sin(P*t)
   return [s*(.012+.124*t)+u*w,.16*k+.22*t-.52*s*u*w,
    .015+Math.sin(P*t)*(.057-.03*Math.abs(u)),.8+.23*t]
  })
 }
 sheet(5,3,(i,j)=>{
  const w=j%2?.052:.012
  return [(i-1)*w,.081*j,.041+(i===1?w:0),.94]
 })
 const sprig=cast()
 // Stepped architrave: the same section turns through the head of the niche.
 const mould=[[.62,.018,.71],[.648,.064,1],[.675,.072,1.08],[.701,.041,.72],
  [.715,.04,.68],[.73,.088,1],[.773,.081,1],[.79,.004,.76]]
 sheet(27,mould.length,(i,j)=>{
  const [r,z,l]=mould[i],a=P*Math.max(0,Math.min(24,j-1))/24
  return [r*Math.cos(a),j===0||j===26?-.31:4.29+r*Math.sin(a),z,l]
 })
 for(const s of [-1,1]){
  // Inward-turning volutes and the pendant foliage below the crown.
  const curl=[]
  for(let i=0;i<=18;i++){
   const a=i*.39,r=.22-.0106*i
   curl.push([s*(.28+r*Math.sin(a)),4.57+r*Math.cos(a),.089,.054-.0017*i])
  }
  roll(curl,.99,6)
  roll([[s*.04,4.78,.09,.04],[s*.14,4.62,.085,.075],[s*.12,4.48,.08,.04],[0,4.33,.07,.008]])
 }
 roll([[0,4.71,.13,.01],[0,4.53,.145,.076],[0,4.27,.1,.012]])
 const arch=cast()
 for(const x of [-3.5,3.5]){
  const veiled=x<0
  box(cream,x,9.06,-4.915,2.52,5.6,.41)
  obj(arch,plaster,x,6.76,-4.68,1,1,1)
  for(const s of [-1,1]){
   box(white,x+s*1.218,9.06,-4.686,.066,5.6,.104)
   for(let i=0;i<16;i++)obj(sprig,plaster,x+s*1.002,6.46+i*.327,-4.699,1,1,1)
  }
  for(const [y,h,w,d] of [[6.31,.1,1.74,.81],[6.4,.08,1.58,.74],[6.55,.22,1.24,.68],[6.71,.1,1.28,.79]])
   box(h===.22?cream:white,x,y,-4.81+d/2,w,h,d)
  // Contact shade in the recess, widening at the elbows.
  sheet(25,15,(i,j)=>{
   const u=(i-7)*.09,v=j===24?4.29+Math.sqrt(.41-u*u):j*.18-.12
   const edge=Math.max(Math.abs(u)-(v<1.8?.29:.41),v-2.85)
   const gap=Math.min(edge,Math.hypot(u,v-3.23)-.2)
   return [u,v,0,.955-.53*Math.exp(-7*Math.max(0,gap))-.12*(u/.63)**6]
  })
  // Sandals, gathered tunic and a turned head.
  for(const s of [-1,1]){
   const u=s*.17
   form([[0,u,.35,.1,.18],[.07,u,.36,.115,.19],[.16,u,.27,.078,.115],[.32,u,.23,.09,.09]],9,.9)
  }
  const hip=veiled?.067:-.066
  form([[.095,.01,.247,.355,.177,0],[.24,0,.234,.357,.18,.2],
   [.74,hip,.235,.333,.19,1],[1.04,hip,.245,.34,.21,1.6],
   [1.52,hip,.216,.373,.21,2.8],[1.86,hip,.205,.385,.216,3.9],
   [2.12,hip*.6,.21,.286,.185,4.6],[2.25,0,.21,.286,.182,5.1],
   [2.58,-hip*.4,.216,.365,.235,5.6],[2.76,-hip*.42,.2,.39,.188,6],
   [2.86,-hip*.42,.2,.244,.16],[2.9,0,.2,.111,.105]],28)
  form([[2.8,0,.21,.14,.12],[3.08,0,.21,.106,.12]])
  const h=veiled?.035:-.035
  form([[2.969,h,.32,.044,.061],[3.02,h,.28,.112,.129],[3.144,h,.263,.169,.16],
   [3.207,h,.258,.174,.148],[3.27,h,.262,.18,.169],[3.397,h,.24,.155,.145],[3.45,h,.23,.062,.08]],16)
  form([[3.09,h,.425,.014,.014],[3.115,h,.43,.042,.044],[3.236,h,.402,.026,.027]],8)
  roll([[h-.062,3.073,.404,.003],[h,3.064,.418,.016],[h+.062,3.073,.404,.003]],.84,5)
  for(const s of [-1,1]){
   roll([[h+s*.025,3.176,.415,.006],[h+s*.067,3.182,.406,.014],[h+s*.109,3.177,.38,.006]],.69,5)
   roll([[h+s*.014,3.219,.413,.009],[h+s*.072,3.229,.401,.024],[h+s*.132,3.204,.36,.008]],.99,5)
   roll([[h,3.32,.391,.053],[h+s*.135,3.354,.326,.072],[h+s*.18,3.27,.25,.063],
    [h+s*.181,3.125,.19,.052],[h+s*.125,3.04,.126,.024]],.86)
  }
  form([[3.04,h,.17,.114,.095],[3.246,h,.178,.204,.174],[3.4,h,.219,.172,.143],[3.471,h,.211,.085,.089],[3.483,h,.2,.006,.007]],12,.91)
  // Lifted edges of the mantle over the skirt. The left figure gathers
  // the cloth at her waist; the other raises one hand across the breast.
  for(let k=0;k<3;k++){
   const drop=.155*k,s=veiled?1:-1
   roll([[-s*.29,2.17-drop,.299,.025],[-s*.22,1.966-drop,.41,.068],[-s*.112,1.824-drop,.454,.085],
    [s*.12,1.63-drop,.466,.079],[s*.267,1.45-drop,.4,.06],[s*.332,1.2-drop,.344,.039],[s*.335,.74-drop,.272,.009]])
  }
  if(veiled){
   for(const s of [-1,1])roll([[h,3.464,.23,.054],[h+s*.166,3.393,.216,.081],[h+s*.214,3.216,.164,.094],
    [s*.271,2.977,.128,.097],[s*.404,2.719,.135,.135],[s*.44,2.35,.124,.095],[s*.363,1.69,.13,.016]],.94)
   roll([[-.44,2.3,.277,.037],[-.256,2.127,.412,.066],[.062,2.027,.466,.054],[.348,2.1,.401,.021]])
   for(let i=0;i<2;i++)roll([[-.29,2.776,.283,.026],[-.21,2.642-i*.081,.42,.048],
    [.023,2.507-i*.114,.461,.043],[.253,2.422-i*.128,.375,.026],[.323,2.405-i*.137,.266,.012]])
  }else{
   roll([[.295,2.779,.255,.027],[.249,2.603,.41,.054],[.116,2.455,.451,.069],
    [-.102,2.343,.41,.062],[-.29,2.274,.321,.016]])
   roll([[.39,2.302,.302,.053],[.407,2.034,.346,.12],[.364,1.514,.31,.096],[.274,.533,.254,.029]],.95)
  }
  const hand=veiled?2.185:2.552
  roll([[-.264,2.796,.19,.073],[-.368,2.692,.212,.133],[-.427,2.459,.254,.116],
   [-.457,2.321,.306,.102],[-.411,2.264,.39,.11],[-.32,2.272,.466,.112],
   [-.156,hand,.526,.072],[-.044,hand+.039,.534,.088,.054],[.064,hand+.083,.514,.022]],1,10)
  roll([[.27,2.795,.175,.064],[.379,2.694,.205,.138],[.438,2.484,.224,.114],[.463,2.34,.265,.112],
   [.441,2.225,.339,.092],[.379,2.138,.402,.074],[.286,2.083,.46,.091,.069],[.186,2.094,.469,.023]],1,10)
  obj(cast(),plaster,x,6.76,-4.68,1,1,1)
 }
}
for(let x of [-7,0,7]){
orb(chamberFinish.cream,x,9.56,-4.54,.48,.6,.23)
for(let a of [-1,1])for(let i=0;i<8;i++)orb(chamberFinish.white,x+a*(.35+.117*i),9.33-.061*i,-4.47,.095,.16,.12,0,0,-a*.5)
}
{
 // Dark glazed vessels on the deep outer window sills.
 const vessel=new T.LatheGeometry([
  [0,0],[.122,0],[.132,.026],[.105,.075],[.14,.161],[.216,.38],
  [.225,.52],[.196,.609],[.125,.675],[.103,.711],[.118,.75],[.095,.75],[.09,.67],[0,.64]
 ].map(v=>new T.Vector2(...v)),24)
 const glaze=new T.MeshStandardMaterial({color:0x284747,roughness:.24,metalness:.18})
 for(const x of [-7,7]){
  obj(vessel,glaze,x,1.094,-4.213,1,1,1)
  for(const [y,r] of [[1.121,.134],[1.75,.154],[1.84,.12]])
   cyl(chamberFinish.brass,x,y,-4.213,r,.012)
  shadow(x,-4.213,.56,.47,1.095)
 }
}
{
 // Both boards carry the same agenda, with the speaker at the foot (R-dais0).
 // Enlarge the type for the aisle view; use an example rather than a dated sitting.
 const agenda=paint(960,540,c=>{
  const field=c.createLinearGradient(0,540,960,0)
  field.addColorStop(0,'#104d50')
  field.addColorStop(1,'#19666b')
  c.fillStyle=field
  c.fillRect(0,0,960,540)
  c.fillStyle='#f8ffff'
  function line(y,size,text){
   c.font='bold '+size+'px Arial, sans-serif'
   c.fillText(text,28,y)
  }
  line(84,74,'Eksempel på et møde')
  line(182,66,'Dagsorden pkt. 1')
  line(258,62,'1. behandling')
  line(418,58,'Forhandling')
  line(501,66,'Taler: Ordføreren')
 })
 agenda.anisotropy=4
 const screen=new T.MeshBasicMaterial({map:agenda,toneMapped:false})
 // Keep a little more of each glyph at aisle distance while retaining
 // mipmaps for oblique views from the gallery.
 screen.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor *= texture2D(map, vMapUv, -0.5);')
 }
 for(const x of [-3.5,3.5]){
  // Recessed mounting rails, exposed side return and a narrow lip around the glass.
  for(const y of [4.5,5.26])box(iron,x,y,-4.62,1.84,.092,.7)
  box(0x687074,x,4.88,-4.228,3.198,1.812,.118)
  box(iron,x,4.88,-4.156,3.21,1.824,.036)
  face(screen,x,4.88,-4.13,3.168,1.782)
 }
}
{
 const {oak,top,walnut,cream,edge}=chamberFinish
 const field=oak.clone()
 field.color.setHex(0xa66c39)
 // Three recessed fields on the president's oak backboard (R-desks1).
 // The existing backing ends at z=-4.075; keep the cornice below its top.
 box(walnut,0,2.77,-4.067,3.56,3.52,.022)
 for(const [x,w] of [[-1.228,.852],[0,1.424],[1.228,.852]]){
  box(field,x,2.79,-4.052,w,3.22,.026)
  for(const s of [-1,1])
   box(edge,x+s*(w/2+.009),2.79,-4.043,.018,3.22,.028)
 }
 for(const s of [-1,1]){
  for(const x of [.757,1.72])box(field,s*x,2.78,-4.036,.058,3.34,.075)
  box(oak,s*1.768,2.78,-4.038,.04,3.34,.072)
  // Low capped returns across the back of the two lower landings.
  box(oak,s*1.79,1.33,-3.965,1.70,1.06,.11)
  box(walnut,s*1.79,1.81,-3.9,1.70,.052,.045)
  box(top,s*1.79,1.87,-3.958,1.71,.064,.186)
 }
 box(field,0,4.466,-4.033,3.56,.116,.08)
 box(walnut,0,4.542,-4.032,3.56,.036,.086)
 box(top,0,4.576,-4.021,3.58,.032,.106)
 box(edge,0,4.602,-4.028,3.57,.02,.092)
 box(top,0,4.631,-4.017,3.58,.038,.116)

 box(oak,0,.39,-3.3,6.68,.78,1.52)
 box(cream,0,.79,-3.3,6.68,.02,1.52)
 box(oak,0,.945,-3.3,1.88,.29,1.52)
 box(cream,0,1.1,-3.3,1.88,.02,1.52)
 for(const s of [-1,1]){
  box(oak,s*1.06,.8775,-3.3,.24,.155,1.52)
  box(cream,s*1.06,.965,-3.3,.24,.02,1.52)
  box(walnut,s*3.233,.802,-3.25,.065,.005,1.04)
  // Dark underside, fine bright bead and pale tread on all four nosings.
  for(let i=0;i<4;i++){
   const x=s*2.99,z=-2.54+.27*i,h=.8-.2*i
   if(i){
    box(field,x,(h-.022)/2,z-.135,.70,h-.022,.27)
    box(cream,x,h-.011,z-.125,.71,.022,.29)
    box(edge,x,h-.168,z+.003,.70,.022,.01)
   }else box(cream,x,h-.011,z+.01,.71,.022,.02)
   box(walnut,x,h-.0385,z+.004,.71,.033,.032)
   box(top,x,h-.061,z+.004,.71,.012,.032)
  }
 }
}
for(let a of [-1,1]){
 box(chamberFinish.wood,a*1.94,2,10.84,.36,4,.65)
 box(chamberFinish.brass,a*1.77,2,10.57,.05,4,.06)
 // Oak end boards close the cut frieze against the jambs below the law tablet.
 box(chamberFinish.oak,a*1.98,3.56,10.31,.04,1.46,.5)
}
box(chamberFinish.oak,0,4.52,10.92,4.32,1.09,.4)
const memberBounds=[]
let seats=[]
// Shared bevelled profiles for the members' chairs.
function seatProfile(shape,depth,bevel){
 const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5})
 return g.translate(0,0,-depth/2)
}
// Salsoversigten, April 2025: six paired arcs, two detached rear
// fragments and short straight returns. Viewed from the public gallery,
// the minister section is on the right. Dimensions fitted to R-desks1.
const memberScale=.86
{
 // Each run owns its joins and end caps. Pitch zero is a straight desk.
 // Walk the places in increasing local tangent order on both sides.
 let buildingSeed
 function run(a,n,width,r,start,x0,z0){
  const pitch=r?width/r:0
  const w=(r?2*r*Math.tan(pitch/2):width)/memberScale
  for(let j=0;j<n;j++){
   const k=(a>0?j:n-1-j)+.5
   const t=a*(start+k*pitch),sin=Math.sin(t),cos=Math.cos(t)
   const x=r?r*sin:a*x0,z=r?z0+r*cos:z0-k*width
   shadow(x,z,1.6*memberScale,1.4*memberScale)
   const X=x+.66*memberScale*sin,Z=z+.66*memberScale*cos
   const half=memberScale*(w/2+Math.max(.034,.305*Math.tan(pitch/2)))
   memberBounds.push({x,z,s:sin,c:cos,half})
   const occupied=rand()<.39
   seats.push([X,Z,t,occupied,w,pitch,j,n])
   if(occupied)seated(X,Z,t)
   // Continue the original random stream for the rest of the building.
   if(seats.length===179)buildingSeed=batch.seed
  }
 }
 for(const a of [-1,1]){
  // Counts and tangential widths, from the front to the rear corners.
  const arcs=a<0?[[3,.59],[6,.56],[9,.55],[12,.585],[15,.575],[14,.66],[8,.64]]:
                 [[4,.60],[6,.64],[9,.618],[13,.613],[17,.567],[14,.66],[6,.64]]
  for(const [i,[n,width]] of arcs.entries()){
   // Wider cross passage after the third arc; the rear pair starts
   // well out to the sides to clear the entrance and back passage.
   const r=3.46+1.13*i+(i>=3?.55:0)
   const start=i===6?(a<0?.65:.61):Math.asin((.67+.02*i)/r)
   run(a,n,width,r,start,0,-1.30)
  }
  // Start the left returns beyond the lower clerks' counter. The
  // staggered inner ends follow the two diagonal passages.
  const returns=a<0?[[4,.65,-2.05],[5,.60,-2.05],[6,.56,-2.05],
                     [6,.66,-2.45],[6,.68,-2.26],[2,.66,-2.35]]:
                    [[3,.69,-2.15],[5,.61,-2.84],[6,.60,-3.18],
                     [5,.64,-2.62],[4,.66,-2.16],[2,.66,-2.35]]
  for(const [i,[n,width,z]] of returns.entries())
   run(a,n,width,0,P/2,[4.02,5.34,6.8,8,9.2,10.4][i],z+n*width)
 }
 batch.seed=buildingSeed
}

function seated(x,z,t,y=0,duty='lap'){
  const {sin,cos,hypot,atan2}=Math
  // Only these four draws belong to the chamber's seating sequence.
  let state=(rand()*4294967296)>>>0||1
  rand();rand();rand()
  function r(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
  const pick=a=>a[Math.floor(r()*a.length)]
  const coat=pick([0x26354d,0x41444d,0x536279,0x262633,0x736668,0x31535a,0x953e4d,0xc0ad96,0x34446a,0x282933])
  const shirt=pick([0xf2eee3,0xd3e0ee,0xeee9e6,0xaec4d9,0x30313a])
  const pants=r()<.55?coat:pick([0x282a31,0x343a44,0x24232a])
  const skin=pick([0xe5b394,0xd09976,0xf0c6aa,0xb67d5b,0x87563f,0xe5b394,0xe8b99c])
  const hair=pick([0x372820,0x79523a,0x251e1a,0x967555,0xc3a470,0x564236,0xaaa49a,0xd3cec4])
  const ink=0x26232a,style=pick(['crop','long','bun','bob','crop','part','thin'])
  const glasses=r()<.37,tie=r()<.42?pick([0x882c40,0x365985,0x443765]):0
  const pose=y?duty:pick(['desk','lap','read','chin','clasp','desk'])
  const desk=pose==='desk'||pose==='read',w=.92+.14*r(),h=.95+.13*r()
  const lean=(desk?.12:pose==='chin'?.096:.025)+r()*.072

  // Shared sections. Vertex tones describe folds, roots and recesses; the
  // per-instance colour supplies the palette without splitting draw calls.
  function geometry(points,indices){
    const g=new T.BufferGeometry(),pos=[],colors=[]
    for(const [a,b,d,v=1] of points){
      pos.push(a,b,d)
      colors.push(v,v,v)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices);g.computeVertexNormals()
    return g
  }
  function loft(n,rows,shape){
    const points=[],indices=[]
    let prev
    rows.forEach(([b,u,v=u,d=0,tone=1],k)=>{
      const ring=[]
      for(let j=0;j<n;j++){
        const a=j*2*P/n,p=[u*sin(a),b,d+v*cos(a),tone]
        if(shape)shape(p,k,a)
        if(u||!j)points.push(p)
        ring.push(points.length-1)
      }
      if(prev)for(let j=0;j<n;j++){
        const q=(j+1)%n
        if(prev[j]!==prev[q])indices.push(prev[j],prev[q],ring[j])
        if(ring[j]!==ring[q])indices.push(ring[j],prev[q],ring[q])
      }
      prev=ring
    })
    return geometry(points,indices)
  }
  // Front panels: a narrow ribbon over the curved chest. Each row gives
  // height, inner and outer edges, and their respective depths.
  function panel(rows,both=false){
    const points=[],indices=[]
    for(const a of both?[-1,1]:[1])rows.forEach(([b,l,u,d,e=d,v=1],k)=>{
      const i=points.length
      points.push([a*l,b,d,v],[a*u,b,e,v*.91])
      if(k)indices.push(...(a>0?[i-2,i,i-1,i-1,i,i+1]:[i-2,i-1,i,i-1,i+1,i]))
    })
    return geometry(points,indices)
  }
  const geo=seated.geo??={
    pages:new Map(),part:new T.Object3D(),tint:new T.Color(),
    material:new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),
    ball:loft(6,[[-1,0],[-.45,.95],[.45,.95],[1,0]]),
    fine:loft(5,[[-1,0],[0,1],[1,0]]),
    body:loft(10,[[0,0],[.018,.17,.126,0,.7],[.115,.17,.12],[.206,.15,.111,0,.78],
      [.235,.156,.118],[.385,.18,.13],[.478,.194,.113],[.52,.17,.098],[.558,.081,.075,0,.8],[.56,0]]),
    bib:panel([[.31,-.004,.004,-.128],[.39,-.038,.038,-.135],[.48,-.063,.063,-.117],[.556,-.051,.051,-.079]]),
    lapels:panel([[.287,.001,.012,-.127,-.127,.75],[.389,.023,.081,-.14,-.121,1.23],
      [.469,.048,.118,-.124,-.094,1.15],[.486,.053,.088,-.12,-.108,.73],
      [.499,.054,.107,-.116,-.094,1.19],[.555,.048,.07,-.083,-.067,1.1]],true),
    tie:panel([[.329,-.003,.003,-.137],[.385,-.019,.019,-.145],[.485,-.01,.01,-.125],
      [.502,-.017,.017,-.12],[.518,-.014,.014,-.111]]),
    sleeve:loft(6,[[-1,0],[-.96,.79,.79,0,.79],[-.57,.96],[-.46,.86,.86,0,.74],[.52,1.04],[.82,.81],[1,0]]),
    leg:loft(6,[[-1,0],[-.92,.79],[.5,1],[.82,.94],[1,0]]),
    face:loft(16,[[-.117,0,0,-.061,.64],[-.107,.039,.049,-.04,.89],[-.074,.065,.078,-.017],
      [-.046,.075,.09,-.006],[-.026,.08,.096,-.001],[-.008,.08,.093,0,.84],
      [.009,.081,.098],[.049,.082,.095,.003],[.091,.066,.074,.008],[.115,.035,.043,.01],[.123,0,0,.01]],
      (p,k,a)=>{
        const front=Math.max(0,-cos(a))
        if(k===1||k===2)p[1]+=.019*(1-front)
        if(k===5)p[3]=1-.29*front**4
        if(k===4)p[2]-=.005*sin(2*a)**2*front
      }),
    nose:loft(6,[[-.046,0,0,-.096,.62],[-.037,.016,.013,-.102,.83],[-.029,.012,.014,-.106], [.008,0,0,-.094]]),
    // A swept hairline rising from nape to temples, with a shallow side part.
    cap:loft(16,[[0,0],[-.079,.07,.084,.012,.57],[-.044,.089,.103,.007,.78],
      [.035,.094,.111,.005],[.091,.081,.096,.003],[.125,.048,.061,.003],[.14,0,0,.005]],
      (p,k,a)=>{
        const front=(1-cos(a))/2
        if(k<4)p[1]+=[0,.145,.122,.054][k]*front**2.5
        if(k===1)p[1]+=.02*sin(a)**2
        if(k>=4)p[0]+=.009
        p[3]*=.93+.1*cos(7*a)+.08*sin(a)
      }),
    fall:loft(14,[[-.94,0,0,.52],[-1,.83,.49,.52,.65],[-.87,.97,.62,.48],[-.18,1,.71,.37],[.54,.95,.77,.25],[.94,.72,.69,.19],[1,0,0,.19]],
      (p,k,a)=>{
        p[0]*=1+.035*cos(6*a)
        p[3]*=.93+.15*cos(6*a)
        if(k===1||k===2)p[1]+=.09*sin(3*a)
      }),
    rim:(()=>{
      const g=new T.RingGeometry(.87,1,12)
      g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
      return g
    })()
  }
  // Collect static instances in small pages; every page, including a partial
  // one, is attached to the hall and visible from either camera level.
  function put(parent,g,m,a,b,d,u=1,v=1,l=1,ry=0,rx=0,rz=0){
    let mesh=geo.pages.get(g)
    if(!mesh||mesh.count===mesh.instanceMatrix.count){
      const size=(g===geo.fine||g===geo.ball)?1536:(g===geo.sleeve||g===geo.leg)?384:96
      mesh=new T.InstancedMesh(g,geo.material,size)
      mesh.count=0;mesh.castShadow=mesh.receiveShadow=true
      geo.pages.set(g,mesh);batch.scene.add(mesh)
    }
    const {part,tint}=geo
    part.position.set(a,b,d);part.rotation.set(rx,ry,rz,'YXZ');part.scale.set(u,v,l)
    part.updateMatrix()
    mesh.setMatrixAt(mesh.count,part.matrix.premultiply(parent))
    mesh.setColorAt(mesh.count,tint.setHex(m))
    mesh.count++
  }
  const base=new T.Matrix4().makeRotationY(t).setPosition(x,y,z)
  if(!y)base.scale(new T.Vector3().setScalar(memberScale))
  function frame(a,b,d,ry,rx,rz){
    return new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(a,b,d)
  }
  function limb(g,m,[a,b,d],[e,f,j],width,depth=width,extra=.5){
    const dx=e-a,dy=f-b,dz=j-d
    put(base,g,m,(a+e)/2,(b+f)/2,(d+j)/2,width,hypot(dx,dy,dz)/2+width*extra,depth,atan2(dx,dz),atan2(hypot(dx,dz),dy))
  }
  const pitch=pose==='read'?-.49:pose==='chin'?-.18:-.04-r()*.18
  const turn=(r()-.5)*(pose==='chin'?.22:desk?.46:1.04)
  const twist=turn*.36+(r()-.5)*.16,roll=(r()-.5)*.1
  const tilt=-atan2(lean,.51*h),length=h/cos(tilt)
  const torso=frame(0,.615,.046,twist,tilt,roll)
  const jacket=base.clone().multiply(torso)
  const joint=(a,b,d)=>new T.Vector3(a*w,b*length,d*w).applyMatrix4(torso).toArray()
  put(jacket,geo.body,coat,0,0,0,w,length,w)
  put(jacket,geo.bib,shirt,0,0,0,w,length,w)
  put(jacket,geo.lapels,coat,0,0,0,w,length,w)
  if(tie)put(jacket,geo.tie,tie,0,0,0,w,length,w)
  put(jacket,geo.ball,shirt,0,.554*length,-.008,.078,.038,.079)
  put(base,geo.ball,pants,0,.657,.014,.177*w,.094,.154)
  const [hx,hy,hz]=joint(0,.51,0)
  const headY=hy+.182,headZ=hz-.048-lean*.17
  limb(geo.ball,skin,joint(0,.52,0),[hx,headY-.044,headZ+.023],.054,.057,.69)
  const head=base.clone().multiply(frame(hx,headY,headZ,turn,pitch,roll+(r()-.5)*.12))
  head.scale(new T.Vector3(.95+r()*.11,.97+r()*.08,1))
  put(head,geo.face,skin,0,0,0)
  put(head,geo.nose,skin,0,0,0)
  put(head,geo.fine,0x8b5049,0,-.063,-.094,.023,.0036,.004)
  if(style==='thin')put(head,geo.cap,hair,0,-.012,.018,.96,.8,.93)
  else put(head,geo.cap,hair,0,0,0,1,style==='crop'?.96:1,1)
  if(style==='part')put(head,geo.ball,hair,.015,.087,-.064,.074,.033,.047,0,0,-.28)
  if(style==='bun')put(head,geo.ball,hair,0,.079,.102,.057,.058,.056)
  if(style==='long'||style==='bob'){
    const drop=style==='long'?.187:.121
    put(head,geo.fall,hair,0,.086-drop,.017+pitch*drop*.38,.103,drop,.099,0,-pitch*.46)
  }
  if(glasses)put(head,geo.fine,ink,0,-.005,-.106,.02,.003,.003)
  for(const a of [-1,1]){
    put(head,geo.ball,skin,a*.078,-.023,.002,.013,.028,.017,0,.21)
    put(head,geo.fine,ink,a*.031,-.009,-.087,.014,.004,.004,-a*.45)
    put(head,geo.fine,0x564035,a*.033,.008,-.09,.02,.004,.004,-a*.45,0,-a*.1)
    if(glasses){
      put(head,geo.rim,ink,a*.035,-.01,-.104,.026,.018,1,P-a*.13)
      put(head,geo.fine,ink,a*.071,-.004,-.05,.0035,.0035,.061,a*.19,-.09)
    }
    const knee=[a*.105,.659,-.329],ankle=[a*.112,.104,-.282+a*.028]
    limb(geo.leg,pants,knee,[a*.085,.661,.066],.089,.083)
    limb(geo.leg,pants,ankle,knee,.066,.071)
    put(base,geo.ball,ink,a*.112,.061,ankle[2]-.057,.065,.061,.123,-a*.09)
    const raised=pose==='chin'&&a===1,joined=pose==='clasp'
    const elbow=[a*.21*w+hx*.35,raised?.927:desk?.986:.862,desk?-.204+a*.024:raised?-.175:-.067]
    const wrist=raised?[hx+.066,headY-.164,headZ-.096]:desk?[a*.126,1.069,-.393+a*.022]:[a*(joined?.064:.11),.801,-.236]
    const palm=raised?[hx+.041,headY-.132,headZ-.084]:desk?[a*.101,1.047,-.46+a*.022]:[a*(joined?.026:.091),.777+(joined?a*.012:0),-.292]
    limb(geo.sleeve,coat,elbow,joint(a*.164,.49,0),.074*w,.078,.86)
    limb(geo.sleeve,coat,wrist,elbow,.056*w,.052,.23)
    put(base,geo.ball,coat,...elbow,.056,.056,.056)
    const cuff=wrist.map((v,k)=>v+(elbow[k]-v)*.11)
    limb(geo.ball,shirt,wrist,cuff,.044,.042)
    const [px,py,pz]=palm
    limb(geo.ball,skin,wrist,palm,.036,.024)
    put(base,geo.ball,skin,px,py,pz,.036,raised?.036:.021,raised?.021:.038)
    for(let k=-1;k<=2;k++){
      const ux=px+a*(k-.5)*.014
      limb(geo.fine,skin,[ux,py,pz-.009],[ux-a*.015,py+(raised?.056:-.015),pz-(raised?.018:.072-.006*Math.abs(k))],.01,.01)
    }
    limb(geo.fine,skin,[px-a*.017,py+.009,pz],[px-a*.045,py+.012,pz-.032],.014,.013)
  }
}

{
 // R-dais0: broad green upholstered backs on three levels.
 // Use the members' bevel profile for the two pads of each tall chair.
 const {walnut,edge,leather,brass}=chamberFinish
 const pad=seatProfile(new T.Shape()
  .moveTo(-.23,-.29).lineTo(.23,-.29).quadraticCurveTo(.26,-.29,.26,-.26)
  .lineTo(.26,.26).quadraticCurveTo(.26,.29,.23,.29)
  .lineTo(-.23,.29).quadraticCurveTo(-.26,.29,-.26,.26)
  .lineTo(-.26,-.26).quadraticCurveTo(-.26,-.29,-.23,-.29),.076,.022)
 function officer(x,z,floor,lift,rise,style,duty){
  const y=floor+lift,rest=lift+rise
  // R-dais0: show the lapels above the rail. Thicken the cushion from
  // its wooden base and raise the shoe rest equally, keeping knees low.
  shadow(x,z,.93,.97,floor+.002)
  box(walnut,x,floor+(rest-.026)/2,z+.35,.49,rest-.026,.326)
  box(edge,x,floor+rest-.013,z+.35,.51,.026,.338)
  box(walnut,x,y+.424,z,.592,.056,.506)
  obj(pad,leather,x,y+.512+rise/2,z,1,.81,1+rise/.12,0,-P/2)
  obj(pad,leather,x,y+.892,z-.288,1.06,1.07,1,0,-.055)
  for(const a of [-1,1]){
   const u=x+a*.311
   for(const v of [-.26,.203]){
    const h=lift+(v<0?1.115:.803)
    box(walnut,u,floor+h/2,z+v,.053,h,.058)
   }
   box(edge,u,y+.805,z,.059,.046,.483)
   box(leather,u,y+.847,z+.017,.066,.038,.434)
   for(const h of [.65,1.09])orb(brass,u,y+h,z-.229,.011,.011,.006)
  }
  batch.seed=style
  seated(x,z,P,floor+rest,duty)
 }
 // Retain the original four draws. The two places beyond the left
 // stairs share a lower writing surface (R-desks1, R-dais0).
 for(let i=0;i<4;i++)rand()
 const resume=batch.seed
 officer(0,-3.07,1.11,.224,.038,27180,'clasp')
 officer(-1.58,-3.07,.8,.262,.05,17562,'lap')
 officer(-5.38,-3.56,.48,.12,.03,7721,'read')
 officer(-4.18,-3.56,.48,.12,.03,12340,'lap')
 batch.seed=resume
}

// The lower galleries and upper screen share the same oak carving.
// Square balusters, a running acanthus moulding and blank oval cartouches.
const balconyCarving=(()=>{
 const relief=(w,h,draw)=>{
  const map=paint(w,h,c=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [t,col] of [[0,'#4e2918'],[.11,'#aa7449'],[.45,'#90603b'],[.88,'#774529'],[1,'#482516']])g.addColorStop(t,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.lineCap=c.lineJoin='round'
   // The dark cut, rounded shoulder and thin lip are baked into the
   // colour so the little leaves survive minification from the floor.
   const cut=(d,r)=>{
    const p=new Path2D(d)
    for(const [dy,width,col] of [[.23,1.3,'#402213'],[0,1,'#85502f'],[-.17,.63,'#af794e'],[-.29,.21,'#d7a674']]){
     c.save();c.translate(0,r*dy);c.strokeStyle=col;c.lineWidth=r*width;c.stroke(p);c.restore()
    }
   }
   // A tapered blade with a hollow on one side of the midrib.
   const leaf=(x,y,a,l,b)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,b/30)
    const shape=new Path2D('M0 0 Q38 -33 65 -22 Q82 -14 100 -13 C66 -10 67 22 0 0')
    const tint=c.createLinearGradient(0,-24,0,9)
    for(const [t,col] of [[0,'#e1b580'],[.36,'#a67144'],[.58,'#6a391e'],[.65,'#c58a56'],[1,'#694127']])tint.addColorStop(t,col)
    c.strokeStyle='#4b2714';c.lineWidth=4;c.stroke(shape)
    c.fillStyle=tint;c.fill(shape);c.restore()
   }
   draw(c,cut,leaf)
   for(let j=0;j<h;j++){
    c.fillStyle=j%3?'#3d1c0c0f':'#ffdfaa0e'
    c.fillRect(0,j,w,.35+.6*Math.sin(j*13)**2)
   }
  })
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.48})
 }
 const scroll=relief(384,96,(c,cut,leaf)=>{
  for(let i=-1;i<=2;i++){
   c.save();c.translate(192*i,0)
   cut('M-16 60 C22 60 26 19 75 19 C122 19 121 72 176 60',14)
   cut('M2 63 C53 65 34 31 76 37 C107 43 82 71 72 55',12)
   leaf(16,77,-.32,54,18)
   cut('M88 13 C122 12 128 48 160 43 C185 39 166 11 157 27',12)
   leaf(112,12,.54,36,16)
   leaf(104,46,.57,67,22)
   leaf(85,62,.45,48,16)
   for(let j=0;j<10;j++){
    const t=j/9
    cut(`M${7+58*t} ${51-40*Math.sin(t*P/2)**1.55}h.1`,5)
   }
   c.restore()
  }
  cut('M0 85 H384',5)
 })
 const oval=relief(320,192,(c,cut,leaf)=>{
  cut('M7 7 H313 V185 H7 Z',5)
  cut('M101 39 H219 A57 57 0 0 1 219 153 H101 A57 57 0 0 1 101 39Z',30)
  c.translate(160,96)
  for(let i=0;i<2;i++){
   cut('M-120 6 C-145 -34 -92 -80 -39 -57 Q-9 -44 18 -59 C48 -77 54 -38 33 -44',16)
   leaf(-107,-17,-.16,81,18)
   leaf(-94,-48,-.24,75,22)
   cut('M-110 27 C-132 10 -110 -16 -101 1',12)
   leaf(47,-69,.48,63,18)
   leaf(52,-49,.53,54,18)
   c.rotate(P)
  }
 })
 // Four flat faces, each with a leaf cup between the collars.
 const cup=relief(128,384,(c,cut,leaf)=>{
  for(const y of [29,40,82,96,125,254,265,299,342,355])cut(`M0 ${y}H128`,8)
  c.translate(64,0)
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   cut('M8 239 C11 199 8 155 43 145 C60 139 59 164 49 160',11)
   leaf(16,233,-.84,70,21)
   leaf(32,233,-.71,37,18)
   c.restore()
  }
  cut('M0 226 V146',10)
 })
 cup.flatShading=true
 cup.map.wrapS=T.RepeatWrapping;cup.map.repeat.x=4
 const profile=[[.44,0],[.44,.08],[.34,.12],[.24,.19],[.24,.22],[.36,.24],
  [.36,.28],[.29,.31],[.43,.35],[.5,.43],[.5,.64],[.38,.67],[.29,.71],
  [.29,.74],[.35,.76],[.35,.79],[.23,.81],[.23,.85],[.44,.9],[.44,1]]
 const spindle=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*Math.SQRT2,y)),4,P/4)
 const {uv}=spindle.attributes
 for(let i=0;i<uv.count;i++)uv.setY(i,profile[i%profile.length][1])
 return {scroll,oval,cup,spindle}
})()

{
// The public galleries: turned balusters over a carved oak apron.
// R-audience1/2 and X31-plaster-public: a single projecting white box
// opposite the tall, partially shaded lights in F-e62 and F-e3a.
const sideGallery=(()=>{
 const {white,cream}=chamberFinish
 // Paint only the deep returns and small relief; projecting mouldings
 // give the bays parallax even at grazing angles from the public gallery.
 function finish(w,h,draw,lit=false){
  const map=paint(w,h,draw)
  map.anisotropy=4
  return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.95})
 }
 const door=finish(160,320,c=>{
  const g=c.createLinearGradient(0,0,0,320)
  for(const [t,col] of [[0,'#534f49'],[.11,'#89857f'],[.28,'#bdb9b2'],[1,'#d7d2ca']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,160,320)
  for(const s of [-1,1]){
   c.save();c.translate(s<0?160:0,0);c.scale(s,1)
   c.fillStyle=s<0?'#aaa59e':'#797671'
   c.beginPath();c.moveTo(0,0);c.lineTo(17,21);c.lineTo(17,320);c.lineTo(0,320);c.fill()
   c.restore()
  }
  for(const [d,col] of [[0,'#655f57'],[3,'#ede7dd'],[6,'#a8a39c']]){
   c.strokeStyle=col;c.lineWidth=3
   c.strokeRect(17+d,21+d,126-2*d,310)
  }
  c.fillStyle='#594933';c.fillRect(32,171,5,21);c.fillRect(33,174,16,5)
 })
 const light=finish(256,512,c=>{
  const g=c.createLinearGradient(0,0,86,512)
  for(const [t,col] of [[0,'#b5c8d6'],[.16,'#e7f2ff'],[.52,'#fffef9'],[1,'#dbeaf3']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,256,512)
  for(const x of [0,64,128,192,256]){
   c.fillStyle='#958d804d';c.fillRect(x-3,0,6,512)
   c.fillStyle='#fffcf4';c.fillRect(x-2,0,4,512)
  }
  for(const y of [66,135,205,272,424]){
   c.fillStyle='#b7b3a9';c.fillRect(0,y,256,5)
   c.fillStyle='#f8f6ee';c.fillRect(0,y+1,256,3)
  }
  const shade=c.createLinearGradient(0,0,256,0)
  for(const [t,col] of [[0,'#706e6b'],[.04,'#b4b1a9'],[.18,'#d9d5cd'],[.87,'#d5d3cf'],[1,'#93918e']])shade.addColorStop(t,col)
  c.fillStyle=shade;c.fillRect(0,254,256,121)
  for(const [y,col] of [[254,'#aaa8a1'],[261,'#e7e5df'],[357,'#f8f5ee'],[364,'#989894'],[372,'#ccc9c2']]){
   c.fillStyle=col;c.fillRect(0,y,256,7)
  }
 },true)
 // Alternating leaf sprays and rosettes in the narrow plaster strips.
 const relief=finish(64,1024,c=>{
  c.fillStyle='#e3ded6';c.fillRect(0,0,64,1024)
  function leaf(x,y,r,h,a){
   for(const [off,col] of [[5,'#a49d92'],[2,'#c7c0b6'],[0,'#fffaf3']]){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y+off,r,h,a,0,2*P);c.fill()
   }
  }
  for(let y=32;y<1024;y+=64){
   for(const s of [-1,1])leaf(32+s*13,y+27,7,21,-s*.64)
   for(let j=0;j<6;j++){
    const a=j*P/3
    leaf(32+14*Math.sin(a),y-14*Math.cos(a),7,12,a)
   }
   leaf(32,y,9,9,0)
  }
 })
 return (side,rail,loc,a)=>{
  const inset=(m,u,y,v,w,h)=>face(m,...loc(u,y,v),w,h,a)
  const frame=(u,b,t,w)=>{
   for(const s of [-1,1]){
    rail(cream,u+s*(w/2+.058),(b+t)/2,.069,.118,t-b,.164)
    rail(white,u+s*(w/2+.112),(b+t)/2,.16,.054,t-b,.063)
   }
   rail(white,u,t+.06,.085,w+.28,.12,.207)
   rail(cream,u,b-.046,.114,w+.32,.092,.252)
  }
  const pier=u=>{
   rail(cream,u,9.06,.048,.96,5.57,.108)
   for(const s of [-1,1]){
    rail(white,u+s*.259,9.06,.117,.052,5.47,.064)
    inset(relief,u+s*.381,9.08,.111,.18,5.18)
   }
   for(const y of [6.39,11.75])rail(white,u,y,.11,1.04,.21,.23)
  }
  if(side===3){
   for(const u of [-5.4,-1.8,1.8,5.4]){
    inset(light,u,9.22,.002,2.18,4.96)
    frame(u,6.74,11.7,2.18)
    for(const [b,t] of [[6.74,8.02],[9.24,11.7]])rail(cream,u,(b+t)/2,.033,.066,t-b,.061)
    rail(white,u,10.38,.038,2.18,.081,.074)
    rail(white,u,6.65,.177,2.61,.062,.293)
   }
   for(const u of [-7.2,-3.6,0,3.6,7.2])pier(u)
   return
  }
  // The royal seats occupy the wood gallery, below the high white balcony.
  // Local v runs into the hall. Return the lining around both red steps.
  const {edge,walnut,brass}=chamberFinish
  const runner=0x791e29
  rail(cream,0,6.25,-1.69,5.24,4.14,.18)
  rail(cream,0,8.252,-.81,5.24,.104,1.86)
  rail(walnut,0,4.285,-.58,5.24,.15,2.38)
  rail(runner,0,4.54,-1.02,3.2,.36,1.22)
  for(const s of [-1,1]){
   rail(cream,s*2.56,6.25,-.78,.16,3.96,1.86)
   rail(white,s*2.548,6.25,.148,.177,3.94,.054)
   rail(white,s*1.58,6.46,-1.568,.085,3.41,.074)
   rail(white,s*1.925,5.183,-1.558,.63,.055,.092)
   rail(runner,s*2.035,4.45,-.985,.87,.18,1.27)
   rail(runner,s*2.035,4.63,-1.185,.87,.18,.87)
   // Brass stanchions and a continuous sloping oak handrail.
   for(const [v,h] of [[.25,.84],[-.55,1.10],[-1.35,1.18]]){
    const y=5.20+(.25-v)*.325
    cyl(brass,...loc(s*2.19,y-h/2,v),.023,h)
   }
   box(edge,...loc(s*2.19,5.46,-.55),.072,.066,1.78,a,Math.atan(.325))
   rail(brass,s*2.19,5.181,.552,.022,.132,.022)
  }
  rail(brass,0,5.247,.552,4.395,.018,.018)
  for(const u of [-7.37,-3.58,3.58,7.37])pier(u)
  for(const [u,b,t,w] of [[-5.64,6.37,8.15,1.25],[5.64,6.37,8.15,1.25],[0,8.99,11.54,1.16]]){
   inset(door,u,(b+t)/2,.002,w,t-b)
   frame(u,b,t,w)
  }
  for(const s of [-1,1]){
   rail(white,s*3,9.27,.047,.061,4.93,.114)
   rail(white,s*1.92,11.72,.047,2.21,.061,.114)
  }
  // Four stepped corbels and three groups of turned plaster balusters.
  for(const u of [-1.76,-.71,.71,1.76]){
   for(const [y,w,h,d] of [[8.39,.214,.16,.286],[8.53,.252,.14,.426],[8.67,.285,.15,.592]])
    rail(cream,u,y,d/2,w,h,d)
   rail(white,u,9.445,.647,.214,.818,.192)
  }
  for(const [y,w,h,d] of [[8.78,3.81,.12,.731],[8.91,3.96,.14,.803],[9.02,4.02,.08,.834]])
   rail(y===8.91?cream:white,0,y,d/2,w,h,d)
  rail(white,0,9.866,.65,3.92,.109,.274)
  for(const s of [-1,1]){
   rail(white,s*1.76,9.866,.257,.211,.109,.514)
   for(const v of [.128,.365])obj(balconyCarving.spindle,white,...loc(s*1.76,9.051,v),.165,.765,.165,a)
  }
  for(const [center,n] of [[-1.235,3],[0,5],[1.235,3]])
   for(let i=0;i<n;i++)obj(balconyCarving.spindle,white,...loc(center+(i-(n-1)/2)*.24,9.051,.647),.165,.765,.165,a)
 }
})()
for(let side=0;side<4;side++){
 const a=side*P/2,d=side%2?13:8,w=side%2?16:26
 const loc=(u,y,v)=>[u*Math.cos(a)+(v-d)*Math.sin(a),y,3-u*Math.sin(a)+(v-d)*Math.cos(a)]
 const rail=(m,u,y,v,l,h,b)=>box(m,...loc(u,y,v),l,h,b,a)
 if(side){
  const {wood,edge,walnut,top}=chamberFinish
  // Lay the frieze continuously across the pier faces. Leave the rear
  // door and law tablet clear; the clock carries its own balusters.
  for(const [lo,hi] of side===2?[[-13,-2],[2,13]]:[[-8,8]]){
   const u=(lo+hi)/2,l=hi-lo
   if(side===3){
    rail(wood,u,3.951,.433,l,.397,.794)
   }else{
    rail(wood,u,3.56,.799,l,1.16,.098)
    rail(edge,u,3.04,.843,l,.075,.137)
   }
   rail(walnut,u,3.76,.86,l,.064,.136)
   rail(edge,u,3.935,.84,l,.288,.15)
   for(let p=lo;p<hi;p++)face(balconyCarving.scroll,...loc(p+.5,3.935,.92),1,.25,a)
   rail(top,u,4.087,.86,l,.047,.13)
   rail(walnut,u,4.313,.711,l,.032,.347)
   rail(0x302018,u,4.617,.447,l,.64,.04)
   rail(walnut,u,4.99,.64,l,.105,.48)
   rail(edge,u,5.08,.64,l,.085,.54)
  }
  // Allow for the wider rear boxes. Divide each clear span
  // independently so that a cup never straddles a pier or clock jamb.
  const posts=side===2?[-13,-9.6,-3.2,3.2,9.6]:[-8,-4,-1.76,1.76,4]
  let start=posts[0]+.45
  for(const x of [...posts.slice(1),w/2]){
   const end=x===w/2?x:x-.45
   const count=Math.round((end-start)/.315)
   for(let i=0;i<count;i++){
    const p=start+(i+.5)*(end-start)/count
    if((side===2&&Math.abs(p)<2.36)||(side!==2&&Math.abs(p)<1.31))continue
    obj(balconyCarving.spindle,balconyCarving.cup,...loc(p,4.321,.746),.214,.623,.2,a)
   }
   start=x+.45
   if(Math.abs(x)===w/2)continue
   rail(wood,x,4.619,.825,.9,.637,.186)
   face(balconyCarving.oval,...loc(x,4.619,.922),.84,.565,a)
  }
 }
 if(side%2)sideGallery(side,rail,loc,a)
 if(side===3){
  // F-e62 and R-dais1: five carved fields, two under the clock, then
  // five more. The two tiers fit between the oak backing and the frieze.
  const {oak,edge,walnut,top}=chamberFinish
  const bays=[[-7,-2.21,5],[-1.31,1.31,2],[2.21,7,5]]
  // Only the distant joinery and borrowed light are painted. Coordinates
  // are metres along the wall, measured down from the gallery soffit.
  const deep=paint(1024,256,c=>{
   c.scale(64,256/3.76);c.translate(8,0)
   function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function fade(x,y,w,h,from,to,horizontal=false){
    const g=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
    g.addColorStop(0,from);g.addColorStop(1,to)
    fill(g,x,y,w,h)
   }
   fill('#231917',-8,0,16,4)
   for(const [lo,hi,n] of bays){
    const w=hi-lo
    fade(lo,0,w,.78,'#38312d','#70645a')
    fade(lo,.49,w,.76,'#4e3023','#231a18')
    fade(lo,1.8,w,1.96,'#231b19','#6a4431')
    for(let i=0;i<n;i++){
     const x=lo+w*i/n,d=w/n
     fill('#332320',x,.04,.055,.48)
     fill('#281c19',x,.5,d,.054)
     fill('#946344',x,.56,d,.017)
     for(const [y,h] of [[.63,.43],[2.08,1.49]]){
      fill('#211616',x+.047,y,d-.094,h)
      fill('#845438',x+.079,y+.033,d-.158,h-.05)
      fill(y<1?'#432921':'#553224',x+.084,y+.045,d-.189,h-.092)
     }
    }
    // The opening nearest the dais catches daylight in the adjoining
    // room in both photographs. Its true depth is outside this model.
    if(lo===-7){
     fade(-6.62,1.8,3.05,1.96,'#c59865','#765136',true)
     fade(-6.62,1.8,1.19,1.39,'#fffef8','#e5ece6')
     fill('#c4ac92',-6.02,1.8,.044,1.39)
     fill('#a38e74',-6.62,2.51,1.19,.049)
     for(const x of [-5.34,-4.47]){
      fill('#603f2a',x,1.96,.79,1.31)
      fill('#d7af7e',x+.04,2,.7,1.23)
      fade(x+.08,2.04,.62,1.14,'#91603b','#c79e70')
     }
     fade(-6.62,3.17,3.05,.59,'#90afae','#394946')
    }
    for(const [y,h] of [[0,1.19],[1.8,1.96]]){
     fade(lo,y,w,.51,'#0e0b0ae6','#100e0c00')
     fade(lo,y,.5,h,'#120d0bc9','#120d0b00',true)
     fade(hi-.5,y,.5,h,'#120d0b00','#120d0bc9',true)
     fade(lo,y+h-.23,w,.23,'#150c0800','#150c08bb')
    }
   }
  })
  deep.anisotropy=4
  face(new T.MeshBasicMaterial({map:deep}),...loc(0,1.88,.045),16,3.76,a)
  // Recessed desk fronts and the lower carved gallery rail. The flanking
  // posts below it stand farther back, in shadow behind the leading edge.
  for(const [lo,hi,n] of bays){
   const u=(lo+hi)/2,w=hi-lo
   rail(walnut,u,2.272,.42,w,.666,.742)
   rail(oak,u,2.272,.778,w,.493,.094)
   for(const y of [2.002,2.553])rail(edge,u,y,.796,w,.068,.134)
   rail(top,u,2.616,.764,w,.045,.243)
   for(let j=0;j<n;j++){
    const p=lo+(j+.5)*w/n
    face(balconyCarving.oval,...loc(p,2.273,.833),w/n-.104,.437,a)
   }
   rail(walnut,u,2.715,.241,w,.257,.324)
   rail(edge,u,2.849,.241,w,.034,.369)
   if(n===5){
    rail(walnut,u,1.013,.351,.246,1.856,.236)
    rail(oak,u,1.013,.477,.144,1.856,.033)
   }
  }
  for(const u of [-7.5,-1.76,1.76,7.5]){
   const w=Math.abs(u)>7?1:.9
   rail(walnut,u,1.885,.393,w,3.77,.712)
   rail(oak,u,1.885,.746,w,3.77,.066)
   for(const [y,h] of [[.559,.768],[1.487,.884],[2.29,.544],[3.131,.983]]){
    rail(walnut,u,y,.782,w-.159,h,.024)
    rail(oak,u,y,.796,w-.219,h-.063,.026)
   }
   for(const y of [.089,1,1.974,2.602,3.668])
    rail(edge,u,y,.751,w,.069,.132)
  }
  rail(edge,0,.052,.426,16,.104,.752)
 }
 for(let u=1-w/2;u<w/2;u+=2){
 if(side===2&&Math.abs(u)<3)continue
 if(side){
 if(side!==3){
 // Stop the raised panel stiles between the two 50 mm rails.
 for(let s of [-1,1])rail(chamberFinish.edge,u+s*.77,1.37,.17,.047,2.03,.045)
 for(let y of [.33,2.41])rail(chamberFinish.edge,u,y,.17,1.58,.05,.045)
 }
 }
 if(!side)continue
 if(side===2)continue
 for(let j=-3;j<=3;j++)rail(chamberFinish.white,u+j*.26,12.1,.29,.135,.099,.125)
 }
}
// Gilded fillets, keystones and deep stone sills.
for(let x of [-7,0,7]){
 box(chamberFinish.cream,x,.98,-4.22,3.84,.13,.41)
 box(chamberFinish.white,x,1.06,-4.19,3.91,.067,.47)
 for(let s of [-1,1]){
 for(let y of [6.3,6.46,11.32])cyl(chamberFinish.cream,x+s*2.01,y,-4.52,.305,.092)
 }
 orb(chamberFinish.white,x,9.58,-4.325,.317,.432,.075)
 for(let i=0;i<12;i++)orb(chamberFinish.cream,x+.345*Math.sin(i*P/6),9.58+.46*Math.cos(i*P/6),-4.307,.057,.083,.045,0,0,-i*P/6)
}
{
 // R-desks1: the rails run into the white jambs, with a deep return
 // out to each broad end pier. The centre field is wider than its pair.
 const {oak,edge,walnut,top,brass}=chamberFinish
 box(oak,0,.46,-4.7,3.68,.92,.6)
 for(const sign of [-1,1]){
  box(oak,sign*7,.46,-4.7,3.68,.92,.6)
  box(edge,sign*7,.828,-4.382,3.68,.104,.158)
  // z is the face of the frame. Positive relief is towards the seats.
  function run(lo,hi,z,widths){
   const w=hi-lo,x=(lo+hi)/2
   const wood=(m,u,y,v,l,h,b,tilt=0)=>box(m,sign*u,y,z+v,l,h,b,0,tilt)
   const rail=(m,y,h,lip)=>wood(m,x,y,lip/2,w,h,lip)
   box(oak,sign*x,3.12,(z-5.12)/2,w,6.24,z+5.12)
   for(const u of [lo+.044,hi-.044]){
    wood(edge,u,3.22,.034,.088,4.76,.068)
    wood(walnut,u,3.22,.07,.036,4.76,.01)
   }
   let left=lo+.089
   for(const fraction of widths){
    const span=(w-.178)*fraction,u=left+span/2
    left+=span
    for(const [a,b] of [[.96,2.48],[2.53,3.98],[4.03,5.53]]){
     const y=(a+b)/2,h=b-a-.12,l=span-.1
     wood(walnut,u,y,.009,l,h,.022)
     wood(oak,u,y,.021,l-.106,h-.108,.024)
     // Stepped quirk, with a pitched foot catching the window light.
     for(const s of [-1,1]){
      wood(edge,u+s*(l/2-.022),y,.038,.033,h-.038,.044)
      wood(s<0?top:walnut,u,y+s*(h/2-.027),.038,l-.026,.055,.049,s*.48)
     }
    }
   }
   rail(walnut,.137,.274,.087)
   rail(edge,.293,.059,.11)
   rail(walnut,.83,.114,.092)
   rail(top,.905,.055,.138)
   rail(edge,5.58,.075,.08)
   rail(walnut,5.841,.057,.118)
   rail(edge,5.89,.043,.144)
   rail(walnut,6.033,.25,.165)
   rail(top,6.179,.053,.212)
   rail(oak,6.228,.048,.193)
   const count=Math.max(1,Math.round(w))
   for(let j=0;j<count;j++)
    face(balconyCarving.scroll,sign*(lo+(j+.5)*w/count),6.032,z+.167,w/count,.247)
  }
  run(1.84,5.16,-4.635,[.29,.42,.29])
  run(8.84,9.85,-4.635,[1])
  run(9.85,11.52,-4.406,[1])
  run(11.52,13,-4.635,[1])
  // Carry the moulding round both exposed cheeks, including the soffit.
  for(const [u,s] of [[9.85,-1],[11.52,1]]){
   const yaw=sign*s*P/2
   box(edge,sign*u,3.24,-4.531,.069,4.67,.262)
   for(const y of [.91,2.51,4.005,5.58])
    box(edge,sign*u,y,-4.48,.105,.068,.297)
   box(walnut,sign*u,6.032,-4.348,.045,.253,.227)
   face(balconyCarving.scroll,sign*(u+s*.024),6.032,-4.35,.233,.247,yaw)
   for(const y of [5.884,6.179])box(edge,sign*u,y,-4.318,.086,.055,.25)
  }
 }

 // R-desks0: the standard leans out and left. Two socket straps and a
 // short shoe set the staff off the panelling, above the walking line.
 const pole=new T.CylinderGeometry(1,1,1,12)
 const base=2.12,height=3.23,lean=.145,rake=.103
 const at=t=>[-10.08-lean*t,base+t,-4.147+rake*t]
 const staff=(m,t,h,r)=>obj(pole,m,...at(t),r,h*Math.hypot(1,lean,rake),r,
  0,Math.atan(rake),Math.atan(lean/Math.hypot(1,rake)))
 box(walnut,-10.08,2.257,-4.321,.167,.456,.173)
 for(const t of [.014,.296]){
  const [x,y,z]=at(t)
  box(brass,x,y,(z-4.26)/2,.089,.056,z+4.26)
  staff(brass,t,.077,.055)
 }
 staff(walnut,height/2,height,.027)
 for(const t of [1.71,1.997,3.21])staff(brass,t,.058,.035)
 staff(brass,1.854,.235,.029)
 orb(brass,...at(3.265),.038,.052,.038)
 obj(new T.TorusGeometry(1,.15,5,12),brass,...at(3.36),.035,.082,.046,0,0,.15)

 // The pinned edge ends partway down the staff. Gather the fly into
 // uneven pleats, turning the white arm under as the free hem opens.
 const silk=new T.MeshStandardMaterial({roughness:.86,side:T.DoubleSide,vertexColors:true,
  map:paint(128,256,c=>{
   c.fillStyle='#c40828';c.fillRect(0,0,128,256)
   c.fillStyle='#fff9eb';c.fillRect(16,64,24,192);c.fillRect(0,64,128,26)
  })})
 const cloth=new T.PlaneGeometry(1,1,32,28),{position,uv}=cloth.attributes
 const tints=[]
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i)
  const phase=5.5*P*u+.69*Math.sin(6*v+4*u)+.56*v
  const fold=Math.sin(phase)+.29*Math.sin(2*phase-.6)
  const spread=v*(1.55-.55*v),loose=spread*(1-u)
  const drop=v*(2.68-.34*u-.917*u**6)+.072*loose*fold
  const x=lean*drop*u-.302*loose+.051*loose*Math.cos(phase)
  const z=-rake*drop*u+spread*(.024+.071*fold*Math.sin(P*u))
  position.setXYZ(i,x,-drop,z)
  const turn=T.MathUtils.smoothstep(v,.49,.73)
  const tuck=T.MathUtils.smoothstep(.37,.79,u)*T.MathUtils.smoothstep(.73,.995,v)
  uv.setXY(i,u+.38*turn-.94*tuck,1-drop/2.68+.046*u)
  const light=.84+.165*fold-.17*Math.pow(Math.cos(phase),4)
  tints.push(light,light,light)
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 cloth.computeVertexNormals()
 obj(cloth,silk,...at(height-.055),1,1,1)
}
{
 // Sweep the moulding around each bow, including the rounded posts.
 // Vertex tints give the deep rebates and undercuts a contact shadow even
 // in diffuse light. All four desks and both book stops share one mesh.
 const centre=2.12,wing=1.89
 const positions=[],uv=[],colors=[],indices=[]
 function vertex(x,y,z,u,v,tint){
  positions.push(x,y,z)
  uv.push(u,v)
  colors.push(tint,tint,tint)
 }
 // Plan runs left to right across the front, then returns along the back.
 // Each station is [x,z,shade,side projection,front projection].
 function sweep(plan,profile){
  let run=0
  for(let i=0;i<plan.length;i++){
   const a=plan[i],b=plan[(i+1)%plan.length]
   const end=run+Math.hypot(b[0]-a[0],b[1]-a[1])
   for(let j=0;j<profile.length;j++){
    const [y,lip,shade]=profile[j]
    const n=positions.length/3
    for(const point of [a,b]){
     const [x,z,tint,dx=0,dz=1]=point
     vertex(x+dx*lip,y,z+dz*lip,point===a?run:end,y,tint*shade)
    }
    if(j)indices.push(n-2,n-1,n,n,n-1,n+1)
   }
   run=end
  }
  const [y,lip]=profile.at(-1),start=positions.length/3
  const cap=plan.map(([x,z,,dx=0,dz=1])=>new T.Vector2(x+dx*lip,z+dz*lip))
  for(const p of cap)vertex(p.x,y,p.y,p.x,p.y,1.29)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(cap,[]))
   indices.push(start+c,start+b,start+a)
 }
 // Height, projection and relative brightness. A stepped skirting, two
 // bevels at the waist, then a cove and the rolled edge of the desktop.
 const profile=h=>[
  [0,.026,.29],[.054,.026,.65],[.145,.026,.79],[.16,.038,1.16],
  [.173,.038,1.45],[.186,.016,.68],[.214,.016,.84],[.535,.016,.93],
  [.551,.03,1.19],[.565,.03,1.42],[.584,.009,.73],[.714,.009,.88],
  [.736,.022,1.24],[.751,.022,1.47],[.77,0,.78],[.836,0,1],
  [h-.32,0,1],[h-.215,0,.74],[h-.19,0,.4],[h-.174,.029,1.38],
  [h-.156,.029,1.47],[h-.14,.012,.51],[h-.109,.021,.78],
  [h-.081,.043,1.13],[h-.068,.043,.47],[h-.056,.036,.34],
  [h-.044,.058,.91],[h-.014,.058,1.33],[h,.048,1.49]
 ]
 const mirror=path=>path.slice().reverse().map(([x,z,k,dx=0,dz=1])=>[-x,z,k,-dx,dz])
 function post(path,x,z,r,flare,back){
  for(let i=0;i<=10;i++){
   const a=P*i/10
   path.push([x-r*Math.cos(a),z+.083*Math.sin(a),
    .55+.71*Math.sin(a)**.58,flare*i/10])
  }
  path.push([x+r,back,.87,flare,0])
 }
 const middle=[]
 for(let i=0;i<=8;i++){
  const t=i/8
  middle.push([.64*t,-1.36-.144*t*t,1.08-.57*t**5])
 }
 middle.push([.64,-1.65,.29])
 post(middle,.83,-1.65,.17,.42,-2.54)
 sweep([...mirror(middle.slice(1)),...middle],profile(centre))
 const side=[[.945,-2.539,.75,0,0],[.945,-1.802,.32],[1.12,-1.802,.51]]
 for(let i=-7;i<=7;i++){
  const t=i/7
  side.push([1.71+.59*t,-1.57-.158*t*t,1-.59*t**6])
 }
 side.push([2.30,-1.84,.28])
 post(side,2.476,-1.84,.151,.20,-2.539)
 for(const path of [side,mirror(side)])sweep(path,profile(wing))

 // The shared counter stands outside the left landing. Round both
 // corners into the side returns. A hollow apron leaves space under
 // the desktop for knees, shoes and the raised rests.
 const counter=1.628
 function returnPath(inset,back){
  const points=[],radius=.18-inset
  for(const s of [-1,1]){
   const x=s<0?-6.14:-3.555
   const end=[x+s*radius,back,.8,s,0]
   if(s<0)points.push(end)
   for(let i=0;i<=6;i++){
    const a=P*(i+(s<0?-6:0))/12,dx=Math.sin(a),dz=Math.cos(a)
    points.push([x+radius*dx,-2.99+radius*dz,.81+.28*dz,dx,dz])
   }
   if(s>0)points.push(end)
  }
  return points
 }
 const outer=returnPath(0,-3.94),inner=returnPath(.055,-3.94)
 sweep(outer,[[0,0,.37],[.075,0,.79],[.09,.012,1.22],[.108,0,.88],
  [.458,0,.86],[.48,0,1.07]])
 sweep([...outer,...inner.reverse().map(([x,z])=>[x,z,.71,0,0])],[
  [.48,0,.85],[counter-.128,0,.92],[counter-.108,.015,1.23],
  [counter-.09,0,.66],[counter+.111,0,.99],[counter+.127,.012,1.24],
  [counter+.148,.012,1.43]])
 sweep(returnPath(.055,-3.205),[[counter-.053,0,.54],[counter-.012,0,.94],[counter,0,1.21]])

 // Curved lips in front of the president and the inclined speaking desk.
 for(const [x,y,z,w,h] of [[0,centre,-1.622,1.18,.091],[1.74,wing,-1.91,.86,.228]]){
  const lip=[]
  for(let i=-6;i<=6;i++){
   const t=i/6
   lip.push([x+t*w/2,z+.076*(1-t*t),.8-.23*t*t])
  }
  lip.push([x+w/2,z-.02,.72,0,0],[x-w/2,z-.02,.72,0,0])
  sweep(lip,[[y,0,.48],[y+.021,0,.87],[y+h-.012,0,1],[y+h,-.005,1.65]])
 }
 const joinery=new T.BufferGeometry()
 for(const [name,data,size] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
  joinery.setAttribute(name,new T.Float32BufferAttribute(data,size))
 joinery.setIndex(indices)
 joinery.computeVertexNormals()
 const timber=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color:0xb17440,
  vertexColors:true,roughness:.4})
 obj(joinery,timber,0,0,0,1,1,1)

 for(const s of [-1,1]){
  // The brass rail is fixed to the side return, above the four nosings.
  for(const z of [-2.49,-1.94])
   box(chamberFinish.walnut,s*2.629,1.22,z,.012,.924,.019)
  box(chamberFinish.brass,s*2.71,1.22,-2.17,.036,.036,.94,0,Math.atan(.2/.27))
  for(const a of [-1,1]){
   const y=1.22-a*.23,z=-2.17+a*.31
   box(chamberFinish.brass,s*2.668,y,z,.094,.035,.035)
   orb(chamberFinish.brass,s*2.638,y,z,.018,.046,.046)
  }
 }
 // One terminal per seated place. On the shallow counter the papers
 // lie to the right of the writing hand, behind the raised oak lip.
 for(const [x,y,z] of [[-1.74,wing,-2.05],[-.38,centre,-2.05],
                        [-5.67,counter,-2.98],[-4.46,counter,-2.98]]){
  box(iron,x,y+.015,z,.26,.03,.19)
  box(iron,x,y+.092,z,.065,.16,.05)
  box(iron,x,y+.223,z,.43,.265,.044,0,.17)
  if(y===counter){
   box(chamberFinish.white,x+.59,y+.009,-3.035,.224,.018,.292,-.05)
   box(iron,x+.305,y+.009,-3.054,.31,.018,.122)
   for(let i=0;i<4;i++)box(0x687074,x+.305,y+.021,-3.096+i*.028,.287,.006,.02)
  }else box(chamberFinish.white,x+.42,y+.009,-2.23,.25,.018,.32,.11)
 }
 // R-dais0: ebonised foot, bright bell shoulder and long dark stem.
 // Paint the warm desk reflection and narrow window streaks into the
 // turned profiles. Radius, height, colour and coverage per ring.
 function turnedFitting(rings,segments,glass=false){
  const g=new T.LatheGeometry(rings.map(([r,y])=>new T.Vector2(r,y)),segments)
  const tint=[]
  for(let i=0;i<=segments;i++){
   const a=2*P*i/segments
   const streak=Math.max(0,Math.cos(5*a+1.35))**6
   for(const [,,color,alpha=1] of rings){
    const c=new T.Color(color).multiplyScalar(.69+.26*Math.cos(2*a)+1.85*streak)
    tint.push(c.r,c.g,c.b)
    if(glass)tint.push(Math.min(1,alpha+.39*streak))
   }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,glass?4:3))
  return g
 }
 const deskBell=turnedFitting([
  [.109,0,0x151313],[.116,.012,0x282324],[.116,.044,0x312c29],
  [.108,.056,0x635951],[.092,.061,0x171516],[.091,.068,0x524840],
  [.094,.075,0xffefd8],[.082,.084,0x7b6250],[.074,.108,0x967559],
  [.069,.154,0xd4c3a9],[.061,.177,0xfaf7ef],[.043,.196,0xbac7d2],
  [.023,.203,0xfff9ec],[.027,.212,0x53463d],[.026,.221,0xffefd8],
  [.013,.235,0xb9b4ab],[.011,.244,0x27201f],[.012,.345,0x3e3330],
  [.019,.353,0x88776c],[.019,.365,0xffefd8],[.013,.391,0xd3cfc5],
  [0,.397,0xffffff]
 ],24)
 obj(deskBell,new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.24}),
  .76,centre,-1.83,1,1,1)

 // Heavy glass feet, a water line and a thin rolled rim. A single
 // transparent batch, with no background sampling or extra passes.
 const tumbler=turnedFitting([
  [.041,0,0x574633,.72],[.045,.006,0xffffff,.91],[.045,.016,0xeaf5ff,.58],
  [.045,.022,0x705543,.26],[.046,.077,0xc0d8e6,.16],[.046,.081,0xffffff,.8],
  [.046,.085,0x5b5048,.32],[.047,.118,0xf6fbff,.1],[.047,.122,0xffffff,.94],
  [.043,.122,0xffffff,.86],[.043,.081,0xe1ecf5,.11],[0,.081,0xdbeaff,.18]
 ],16,true)
 const crystal=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
 for(const [x,y,z] of [[-.74,centre,-1.81],[1.19,wing,-1.875],[2.27,wing,-1.875]])
  obj(tumbler,crystal,x,y,z,1,1,1)

 // Sloping cheeks return from the curved front to the low paper stop.
 const cheek=new T.BoxGeometry(.024,1,.45)
 const corners=cheek.attributes.position
 for(let i=0;i<corners.count;i++)
  corners.setY(i,corners.getY(i)>0?.151+corners.getZ(i)*Math.tan(.32):0)
 cheek.computeVertexNormals()
 for(const s of [-1,1])obj(cheek,chamberFinish.edge,1.74+s*.417,wing,-2.154,1,1,1)
 box(chamberFinish.oak,1.74,wing+.112,-2.15,.813,.052,.47,0,-.32)
 box(chamberFinish.leather,1.74,wing+.139,-2.159,.785,.005,.432,0,-.32)
 box(chamberFinish.white,1.74,wing+.144,-2.161,.45,.006,.292,0,-.32)
 box(chamberFinish.edge,1.74,wing+.044,-2.38,.84,.088,.03)
 box(chamberFinish.white,2.447,wing+.004,-2.112,.224,.008,.31,-.13)
 box(iron,1.74,wing+.236,-1.989,.165,.105,.023,0,.41)

 // Tall paired mics on the president's rail; smaller ones on the slope.
 // Rotate the bend inwards while keeping the bases clear of the notes.
 const socket=new T.LatheGeometry([[.034,0],[.034,.012],[.017,.017],[.012,.044],[0,.044]]
  .map(([r,h])=>new T.Vector2(r,h)),12)
 const neck=new T.TubeGeometry(new T.CubicBezierCurve3(
  new T.Vector3(),new T.Vector3(0,.6,0),
  new T.Vector3(0,.62,-.016),new T.Vector3(0,.708,-.191)),10,.008,6,false)
 for(const s of [-1,1]){
  for(const [x,y,z,k] of [[s*.318,centre+.091,-1.607,1],[1.74+s*.212,wing+.184,-1.975,.52]]){
   const yaw=s*.27
   obj(socket,iron,x,y,z,1,1,1)
   obj(neck,iron,x,y,z,1,k,k,yaw)
   orb(iron,x-.191*k*Math.sin(yaw),y+.708*k,z-.191*k*Math.cos(yaw),
    .026*k,.026*k,.05*k,yaw,.46)
  }
 }
 shadow(0,-1.58,6.2,1.26)
}
// Sweep one continuous section through the desk runs in a single batch.
// Each point gives height, distance towards the member, and stain value.
// Darken the writing surface in the shadow of the rail and terminals.
const deskRun=(()=>{
 const section=[
  [0,.16,.28],[.074,.16,.42],[.088,.14,.56],[.088,.115,.22],
  [.76,.115,.23],[.82,.115,.11],[.82,.272,.24],[.835,.288,.51],
  [.934,.288,.48],[.94,.298,.69],[.955,.298,.49],[.958,.289,.31],
  [.974,.289,.37],[.98,.305,.68],[1.009,.305,.78],[1.018,.295,1.31],
  [1.018,.21,1.19],[1.018,-.064,1.12],[1.018,-.167,.78],[1.018,-.268,.3],
  [1.157,-.268,.42],[1.16,-.26,.66],[1.178,-.26,.7],[1.188,-.269,1.1],
  [1.188,-.297,1.03],[1.18,-.306,.72],[1.16,-.306,.45],[1.155,-.299,.32],
  [.956,-.299,.47],[.95,-.311,.78],[.928,-.311,.58],[.919,-.297,.32],
  [.919,-.225,.21],[.84,-.225,.39],[.818,-.211,.71],[.165,-.211,.48],
  [.144,-.231,.72],[.122,-.231,.35],[.116,-.244,.56],[.032,-.244,.38],[0,-.238,.22]
 ]
 const pos=[],uv=[],color=[],index=[]
 function add(at,i,w,slope,left,right){
  const half=w/2
  const shade=.96+.083*Math.sin(i*37.77),offset=i*.311
  let v=offset
  function pair([h,d,value]){
   const u=half+d*slope,b=shade*value
   for(const x of [left?-half:-u,right?half:u]){
    pos.push(...at(x,h,d-.66))
    uv.push(x+offset,v)
    color.push(b,b,b)
   }
  }
  for(let n=1;n<section.length;n++){
   const [y,z]=section[n-1],[Y,Z]=section[n],a=pos.length/3
   pair(section[n-1])
   v+=Math.hypot(Y-y,Z-z)
   pair(section[n])
   index.push(a,a+1,a+2,a+2,a+1,a+3)
  }
 }
 function submit(){
  const g=new T.BufferGeometry(),m=chamberFinish.top.clone()
  for(const [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index);g.computeVertexNormals()
  pos.length=uv.length=color.length=index.length=0
  m.vertexColors=true
  obj(g,m,0,0,0,1,1,1)
 }
 return {add,submit}
})()

// Generated print and screen faces shared across all stations.
const deskPaper=[false,true].map(notes=>new T.MeshStandardMaterial({roughness:.88,map:paint(256,362,c=>{
 c.fillStyle=notes?'#f7f3e7':'#fffefa';c.fillRect(0,0,256,362)
 c.fillStyle='#44454a';c.font='bold 11px Georgia, serif'
 c.fillText(notes?'Notater':'Folketinget',22,28)
 c.fillRect(22,35,212,1)
 if(notes){
  c.fillStyle='#bcc1c8'
  for(let y=56;y<336;y+=17)c.fillRect(22,y,212,1)
  return
 }
 c.font='bold 15px Georgia, serif';c.fillText('Dagsorden',22,63)
 for(let j=0;j<5;j++){
  const y=86+j*47
  c.font='bold 9px Arial';c.fillText((j+1)+'.',22,y)
  c.fillRect(40,y-5,94+j%3*23,4)
  c.fillStyle='#828184'
  for(let n=0;n<3;n++)c.fillRect(40,y+6+n*7,n===2?85+j*16:188-(j*n)%4*5,2)
  c.fillStyle='#44454a'
 }
 c.fillRect(22,332,212,1)
})}))
{
 // R-desks1: spread the files either side of the clerk's terminal and
 // side by side at centre. Reuse the members' printed agenda and notes.
 const {white,leather,brass}=chamberFinish
 for(const [x,y,turn] of [[-2.17,1.89,-.075],[.35,2.12,-.04]]){
  const z=-2.22
  box(leather,x,y+.005,z,.265,.01,.351,turn)
  box(white,x,y+.019,z,.228,.018,.315,turn)
  face(deskPaper[1],x,y+.029,z,.219,.306,P+turn,-P/2)
  const u=x+(x<0?-.184:.184)
  box(0x243e61,u,y+.005,z,.01,.01,.144)
  box(brass,u,y+.005,z-.078,.012,.01,.012)
 }
 for(const [x,y] of [[-1.32,1.89],[.04,2.12]])
  face(deskPaper[0],x,y+.019,-2.23,.222,.303,P+.11,-P/2)
}
const deskLCD=paint(384,240,c=>{
 const bg=c.createLinearGradient(0,0,240,240)
 bg.addColorStop(0,'#79abc7');bg.addColorStop(1,'#a1d5e4')
 c.fillStyle=bg;c.fillRect(0,0,384,240)
 c.fillStyle='#174866';c.fillRect(0,0,384,40);c.fillRect(0,198,384,42)
 c.fillStyle='#ecfaff';c.font='bold 19px Arial, sans-serif';c.fillText('Folketinget',14,27)
 c.font='bold 17px Arial, sans-serif'
 c.fillText('Dagsorden',16,225);c.fillText('Talerliste',151,225);c.fillText('Ordet',302,225)
 c.fillStyle='#d2f3ff';c.fillRect(0,198,124,3)
 for(let n=0;n<4;n++){
  c.fillRect(18,64+n*35,7,7);c.fillRect(39,64+n*35,220-n*29,5)
  c.fillRect(39,75+n*35,95+n*9,2)
 }
})
// The pale blue LCDs darken towards the sides of each arc. Evaluate
// incidence at the screen centre so the whole panel changes together.
const deskDisplay=[0xffffff,0x92a6bd].map(color=>{
 const m=new T.MeshBasicMaterial({map:deskLCD,color,toneMapped:false})
 m.onBeforeCompile=shader=>{
  const varying='varying float lcdFacing;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   #ifdef USE_INSTANCING
    vec3 lcdNormal=normalize(mat3(modelViewMatrix)*instanceMatrix[2].xyz);
    vec3 lcdEye=normalize(-(modelViewMatrix*instanceMatrix[3]).xyz);
    lcdFacing=smoothstep(.48,.98,dot(lcdNormal,lcdEye));
   #else
    lcdFacing=1.;
   #endif
  `)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   diffuseColor.rgb*=mix(vec3(.045,.065,.14),vec3(1.),lcdFacing*lcdFacing);
  `)
 }
 return m
})
const deskStem=new T.TubeGeometry(new T.CubicBezierCurve3(
 new T.Vector3(),new T.Vector3(0,.195,0),
 new T.Vector3(-.022,.222,.035),new T.Vector3(-.044,.252,.117)),6,.004,4,false)
const deskMic=new T.LatheGeometry([[.004,-.028],[.011,-.014],[.011,.016],[.007,.026],[0,.028]]
 .map(p=>new T.Vector2(...p)),6)
const crest=seatProfile(new T.Shape()
 .moveTo(-.29,1.116).lineTo(-.29,1.192)
 .bezierCurveTo(-.24,1.154,-.183,1.174,-.11,1.248)
 .quadraticCurveTo(-.055,1.303,0,1.285)
 .quadraticCurveTo(.055,1.303,.11,1.248)
 .bezierCurveTo(.183,1.174,.24,1.154,.29,1.192)
 .lineTo(.29,1.116).quadraticCurveTo(.19,1.106,.084,1.156)
 .quadraticCurveTo(0,1.193,-.084,1.156).quadraticCurveTo(-.19,1.106,-.29,1.116),.078,.008)
const back=seatProfile(new T.Shape()
 .moveTo(-.25,.55).lineTo(-.237,1.125)
 .quadraticCurveTo(0,1.235,.237,1.125).lineTo(.25,.55).closePath(),.064,.018)
const cushion=seatProfile(new T.Shape()
 .moveTo(-.226,-.221).lineTo(.226,-.221).quadraticCurveTo(.266,-.221,.266,-.181)
 .lineTo(.266,.181).quadraticCurveTo(.266,.221,.226,.221)
 .lineTo(-.226,.221).quadraticCurveTo(-.266,.221,-.266,.181)
 .lineTo(-.266,-.181).quadraticCurveTo(-.266,-.221,-.226,-.221),.092,.024)
// Side profile: the negative end curls down over the front leg.
const arm=seatProfile(new T.Shape()
 .moveTo(-.28,.722).quadraticCurveTo(-.304,.81,-.19,.802)
 .bezierCurveTo(-.06,.79,.105,.777,.24,.848).lineTo(.24,.784)
 .quadraticCurveTo(.08,.727,-.178,.753).quadraticCurveTo(-.22,.75,-.229,.708)
 .closePath(),.047,.009)
// Kongelogen: two ranks of four between the handrails. These face +X,
// independently of the floor stations, occupants and visitor seat controls.
{
 const {edge,walnut,leather}=chamberFinish
 const royalPad=seatProfile(new T.Shape()
  .moveTo(-.25,-.22).lineTo(.25,-.22).lineTo(.23,.22).lineTo(-.23,.22)
  .closePath(),.085,.025)
 for(let row=0;row<2;row++)for(let i=0;i<4;i++){
  const x=-13.04-row*.91,y=4.36+row*.36,z=3+(i-1.5)*.76
  obj(royalPad,leather,x,y+.51,z,1,1,1,-P/2,-P/2)
  obj(back,leather,x-.235,y,z,1,1,1,-P/2)
  obj(crest,edge,x-.235,y,z,1,1,1,-P/2)
  box(walnut,x,y+.419,z,.502,.051,.594)
  box(edge,x-.244,y+.561,z,.078,.063,.572)
  for(const s of [-1,1]){
   box(edge,x-.237,y+.588,z+s*.274,.062,1.176,.046)
   box(edge,x+.212,y+.378,z+s*.277,.051,.756,.047)
   obj(arm,edge,x,y,z+s*.277,1,1,1,-P)
  }
  shadow(x,z,.80,.76,y+.003)
 }
}
for(let [i,[x,z,t,occupied]] of seats.entries()){
 const sin=Math.sin(t),cos=Math.cos(t),k=memberScale
 const at=(u,y,v)=>[x+k*(u*cos+v*sin),k*y,z+k*(v*cos-u*sin)]
 const part=(m,u,y,v,w,h,d,rx=0)=>box(m,...at(u,y,v),k*w,k*h,k*d,t,rx)
 obj(cushion,chamberFinish.leather,...at(0,.51,0),k,k,k,t,-P/2)
 obj(back,chamberFinish.leather,...at(0,0,.235),k,k,k,t)
 obj(crest,chamberFinish.edge,...at(0,0,.235),k,k,k,t)
 part(chamberFinish.walnut,0,.419,0,.594,.051,.502)
 part(chamberFinish.edge,0,.561,.244,.572,.063,.078)
 for(let s of [-1,1]){
  part(chamberFinish.edge,s*.274,.588,.237,.046,1.176,.062)
  part(chamberFinish.edge,s*.277,.378,-.212,.047,.756,.051)
  obj(arm,chamberFinish.edge,...at(s*.277,0,0),k,k,k,t-P/2)
 }
 shadow(x,z,1.6*k,1.45*k)
 const [,,,,w,pitch,j,n]=seats[i],slope=Math.tan(pitch/2)
 const end=s=>j+s<0||j+s>=n
 deskRun.add(at,i,w,slope,end(-1),end(1))
 const {oak,edge,walnut,brass}=chamberFinish
 // Raised fields below the front rail; the moulded returns close the sweep
 // at each aisle, including the shortened last row.
 const field=w-.44*slope-.093
 part(walnut,0,.49,-.875,field,.60,.014)
 part(oak,0,.49,-.884,field-.031,.566,.017)
 for(const s of [-1,1])if(end(s)){
  const u=s*w/2
  part(oak,u,.544,-.66,.044,.98,.628)
  part(walnut,u,.052,-.66,.066,.104,.649)
  part(edge,u,.116,-.66,.059,.024,.641)
  part(walnut,u+s*.023,.551,-.66,.012,.732,.534)
  part(oak,u+s*.028,.551,-.66,.011,.694,.496)
  part(walnut,u,.975,-.66,.058,.032,.64)
  part(edge,u,1.035,-.66,.068,.04,.649)
  part(oak,u,1.115,-.943,.043,.144,.048)
 }
 // Align the seam and the brass fitting with the ray between stations.
 if(!end(1)){
  const joint=(v,y,m,b,h,d)=>box(m,...at(w/2+v*slope,y,v-.66),k*b,k*h,k*d,t+pitch/2)
  joint(.019,1.02,walnut,.011,.007,.55)
  joint(-.055,1.027,brass,.045,.009,.087)
  joint(-.055,1.033,walnut,.026,.004,.046)
  joint(-.055,1.037,brass,.052,.009,.013)
 }
 // Recessed monitor, heel and socket. Slightly vary the bend of the neck.
 const tilt=.60,u=w*.35,bend=.76+.24*Math.cos(i*13.9)
 part(walnut,0,1.081,-.867,.292,.184,.042,-tilt)
 part(iron,0,1.101,-.837,.269,.18,.032,-tilt)
 // Leave a few places ready beside each group, never across an aisle.
 const beside=step=>!end(step)&&seats[i+step][3]
 const ready=occupied||beside(-1)||beside(1)
 const lcd=deskDisplay[occupied||(ready&&Math.sin(i*4.9)>.36)?0:1]
 face(lcd,...at(0,1.101+.017*Math.sin(tilt),-.837+.017*Math.cos(tilt)),.225*k,.141*k,t,-tilt)
 part(iron,0,1.026,-.781,.249,.016,.047)
 // Low, bright voting lamp in its brass bezel below the LCD.
 part(brass,0,1.026,-.755,.036,.007,.009)
 part(chamberFinish.white,0,1.031,-.755,.024,.004,.006)
 part(iron,u,1.028,-.858,.056,.02,.061)
 part(brass,u,1.042,-.858,.031,.009,.032)
 obj(deskStem,iron,...at(u,1.045,-.858),k,k*bend,k,t)
 obj(deskMic,iron,...at(u-.044,1.045+.252*bend,-.741),k,k,k,t-.23,P/2-.35*bend)

 // A single, squared-up agenda may be waiting at a vacant desk.
 // Only members in place have opened files, pads and loose pens.
 if(!occupied){
  if(ready||Math.cos(i*1.41)>.8)
   face(deskPaper[0],...at(.014*Math.sin(i),1.02,-.56),.197*k,.28*k,t,-P/2)
  continue
 }
 const pad=Math.sin(i*4.16)>.69,spread=!pad&&Math.cos(i*7.9)>.48
 const dx=(pad?.044:spread?.072:0)+.032*Math.sin(i*2.7)
 const angle=t+.164*Math.sin(i*3.7)
 if(spread)face(deskPaper[1],...at(-.079,1.02,-.554),.178*k,.249*k,t-.081,-P/2)
 if(!pad||Math.cos(i)>.1)
  face(deskPaper[0],...at(dx,1.022,-.552),.21*k,.297*k,angle,-P/2)
 if(pad){
  const a=-.178
  part(chamberFinish.leather,a,1.024,-.578,.127,.012,.19)
  face(deskPaper[1],...at(a,1.031,-.576),.111*k,.174*k,t,-P/2)
 }
 if(pad||Math.cos(i*8.15)>.47){
  const a=.219+.009*Math.sin(i),turn=.21*Math.sin(i*4.67)
  box(0x243e61,...at(a,1.023,-.566),.009*k,.009*k,.148*k,t+turn)
  box(brass,...at(a-.071*Math.sin(turn),1.023,-.566-.071*Math.cos(turn)),.01*k,.01*k,.014*k,t+turn)
 }
}
deskRun.submit()
// Ceiling roses, pendant finials and pools of warm light.
const bloom=new T.SpriteMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,blending:T.AdditiveBlending,map:paint(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffdea465');g.addColorStop(.5,'#ffcc7c14');g.addColorStop(1,'#ffbd6800')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})})
// F-aa6a, F-e3a: five turned stays, scalloped bronze drum and a warm
// opal bowl. The two banks leave the centre line open to the public gallery.
{
const lathe=(n,rows)=>new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n)
const bowl=lathe(40,[[0,-.415],[.078,-.41],[.155,-.395],[.228,-.371],
 [.295,-.337],[.356,-.296],[.409,-.246],[.452,-.19],[.484,-.129],
 [.504,-.064],[.51,-.015],[.51,.01]])
// Lathe v follows the meridian, from the button to the shadow of the lip.
// The fine joins fan out from the button and fork partway up the glass.
const opal=new T.MeshBasicMaterial({toneMapped:false,map:paint(640,128,c=>{
 const g=c.createLinearGradient(0,128,0,0)
 for(const [v,color] of [[0,'#dd9842'],[.11,'#ffd583'],[.34,'#ffe7a7'],
  [.62,'#fff4cb'],[.81,'#fffceb'],[.88,'#fff1c1'],[.94,'#e49339'],[1,'#b36327']]){
  g.addColorStop(v,color)
 }
 c.fillStyle=g;c.fillRect(0,0,640,128)
 c.strokeStyle='#ad661f47';c.lineWidth=.85;c.beginPath()
 for(let i=0;i<5;i++){
  const u=64+128*i
  c.moveTo(u,128);c.lineTo(u,66)
  c.lineTo(u-64,28);c.lineTo(u-64,0)
  c.moveTo(u,66);c.lineTo(u+64,28)
  c.moveTo(u+64,128);c.lineTo(u+64,28)
 }
 c.stroke()
})})
// Radius, height, finish. Use one instanced draw per turning, including
// the dark reveals and polished fillets between successive mouldings.
function turned(n,rows){
 const g=lathe(n,rows),colors=[]
 const palette=rows.map(([,,color])=>new T.Color(color))
 for(let i=0;i<=n;i++)for(const c of palette)colors.push(c.r,c.g,c.b)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}
const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.29})
const dark=0x39251b,aged=0x6d482b,bright=0xbc8949,gilt=0xe6bf7b
const drum=turned(60,[[.491,-.024,bright],[.518,-.029,bright],[.538,-.019,dark],
 [.55,.002,aged],[.55,.026,bright],[.542,.033,dark],[.553,.059,aged],
 [.584,.092,dark],[.599,.153,aged],[.596,.165,dark],[.609,.183,bright],
 [.607,.204,aged],[.594,.222,aged],[.588,.232,dark],[.59,.269,aged],
 [.581,.277,bright],[.564,.266,dark],[.552,.218,dark],[0,.218,dark]])
const rim=drum.attributes.position
for(let i=0;i<rim.count;i++){
 if(rim.getY(i)>.24){
  const a=2*P*drum.attributes.uv.getX(i)
  rim.setY(i,rim.getY(i)+.026*Math.cos(10*a))
 }
}
drum.computeVertexNormals()
const button=turned(14,[[0,-.537,dark],[.027,-.528,aged],[.045,-.501,dark],
 [.047,-.478,aged],[.035,-.46,dark],[.055,-.45,bright],[.061,-.426,aged],
 [.084,-.42,dark],[.085,-.406,bright],[.068,-.398,dark]])
// Hub and segmented drop pipe, measured in chamber heights.
const drop=turned(14,[[0,9.029,bright],[.025,9.049,gilt],[.021,9.081,aged],
 [.053,9.113,bright],[.063,9.165,gilt],[.05,9.189,aged],[.073,9.2,bright],
 [.078,9.218,dark],[.118,9.226,gilt],[.134,9.256,bright],[.13,9.313,aged],
 [.101,9.351,bright],[.073,9.364,dark],[.076,9.413,bright],[.055,9.451,aged],
 [.023,9.464,bright],[.023,10.72,bright],[.041,10.735,aged],[.046,10.78,gilt],
 [.068,10.819,bright],[.069,10.86,aged],[.05,10.895,bright],[.023,10.914,aged],
 [.023,12.27,bright],[.044,12.289,aged],[.046,12.342,bright]])
const collar=turned(8,[[.022,-.025,aged],[.032,-.017,bright],[.032,.013,gilt],[.022,.025,aged]])
// Local +Y runs from the seat on the drum to the underside of the hub.
const rise=9.25-7.7,inset=.54-.091,length=Math.hypot(rise,inset)
const stay=turned(8,[[.032,0,aged],[.034,.05,bright],[.013,.09,aged],
 [.013,.29,bright],[.024,.31,gilt],[.013,.335,aged],[.013,.65,bright],
 [.025,.664,gilt],[.028,.699,aged],[.052,.73,gilt],[.056,.765,bright],
 [.041,.792,gilt],[.022,.813,aged],[.013,.843,bright],[.013,1.207,bright],
 [.023,1.23,gilt],[.013,1.253,aged],[.013,length-.063,bright],
 [.026,length-.041,gilt],[.027,length,aged]])
// Recessed plaster behind the surrounding wreath; the rib ends tuck under
// alternate leaves. The back of the rose meets the inset coffer panel.
const plaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.93})
const ivory=0xf8f5ef,shade=0xb6aea1,cream=0xe4ded3
const rose=turned(32,[[0,12.313,shade],[.067,12.313,cream],[.097,12.34,ivory],
 [.096,12.37,shade],[.154,12.382,cream],[.17,12.407,ivory],[.16,12.431,shade],
 [.205,12.446,cream],[.272,12.533,shade],[.405,12.579,shade],[.64,12.613,cream],
 [.673,12.587,ivory],[.752,12.591,cream],[.803,12.605,ivory],[.818,12.643,cream],
 [.855,12.653,shade],[.868,12.677,ivory],[.77,12.713,cream],[.749,12.79,shade]])
const rib=turned(6,[[.03,0,shade],[.045,.04,ivory],[.034,.062,cream],
 [.052,.099,ivory],[.042,.125,shade],[.062,.168,ivory],[.05,.198,cream],
 [.073,.248,ivory],[.068,.278,cream],[.032,.308,shade]])
const relief=new T.SphereGeometry(1,5,4)
const patina=new T.MeshStandardMaterial({color:0x805733,metalness:.45,roughness:.33})
for(const x of [-9,-3,3,9])for(const z of [0,6]){
 const y=7.49
 obj(rose,plaster,x,0,z,1,1,1)
 for(let i=0;i<8;i++){
  const a=i*P/4
  obj(rib,plaster,x+.127*Math.sin(a),12.395,z+.127*Math.cos(a),1,1,1,a,1.14)
 }
 obj(drop,bronze,x,0,z,1,1,1)
 for(const h of [9.78,10.13,10.47,11.38,11.79,12.16])obj(collar,bronze,x,h,z,1,1,1)
 obj(bowl,opal,x,y,z,1,1,1)
 obj(button,bronze,x,y,z,1,1,1)
 obj(drum,bronze,x,y,z,1,1,1)
 for(let i=0;i<10;i++){
  const a=i*P/5
  if(i%2===0){
   obj(stay,bronze,x+.54*Math.sin(a),7.7,z+.54*Math.cos(a),1,1,1,a,-Math.atan2(inset,rise))
   obj(relief,patina,x+.502*Math.sin(a),y-.029,z+.502*Math.cos(a),.037,.041,.03,a)
  }
  // Raised catches and small festoons on the belly of the bronze band.
  obj(relief,patina,x+.576*Math.sin(a),y+.138,z+.576*Math.cos(a),.022,.079,.029,a,.21)
  for(let j=1;j<=7;j++){
   const b=a+j*P/40,t=(j-4)/3,r=.58+.011*t*t
   obj(relief,patina,x+r*Math.sin(b),y+.091+.05*t*t,z+r*Math.cos(b),.025,.018,.019,b,0,.59*t)
  }
 }
 const halo=new T.Sprite(bloom)
 halo.position.set(x,y-.18,z);halo.scale.set(2.7,2.1,1);hall.add(halo)
}
}
}

{
// R-audience3, F-aac9: stepped chestnut benches between four pale
// piers. The recess stops short of the lobby wall behind the lintel.
const {cream,white,oak,walnut,edge}=chamberFinish
const lining=0x625a53
box(lining,0,5.55,11.77,26,2.58,.12)
box(walnut,0,4.282,10.98,26,.056,1.58)
box(lining,0,6.78,10.91,26,.12,1.76)
for(const s of [-1,1]){
 box(cream,s*11.3,5.94,10.98,3.4,1.68,1.65)
 box(walnut,s*11.3,4.7,11.14,3.4,.8,1.28)
}
// The short upholstered backs have a rounded crown, with a dark reveal
// under each row. Omit end places where the pale stair rises alongside.
const pad=new T.Shape()
pad.moveTo(-.25,0);pad.lineTo(-.25,.36)
pad.quadraticCurveTo(-.25,.423,-.17,.423)
pad.quadraticCurveTo(0,.448,.17,.423)
pad.quadraticCurveTo(.25,.423,.25,.36)
pad.lineTo(.25,0);pad.closePath()
const back=new T.ExtrudeGeometry(pad,{depth:.081,bevelEnabled:false,curveSegments:2})
for(const x of [-6.4,0,6.4]){
 for(let row=0;row<3;row++){
  const y=5.04+row*.49,z=10.57+row*.49,n=10-row,w=n*.534
  box(walnut,x,y-.311,z+.009,w,.615,.374)
  box(oak,x,y-.021,z-.187,w,.068,.073)
  box(edge,x,y+.015,z-.198,w,.018,.092)
  for(let i=0;i<n;i++)
   obj(back,0x855339,x+(i-(n-1)/2)*.534,y,z,1,1,1,0,.136)
  for(const s of [-1,1])for(let k=0;k<2;k++){
   const h=y-.31+k*.245-4.31
   box(0xa6a198,x+s*(w/4+1.35),4.31+h/2,z-.085+k*.245,2.7-w/2,h,.245)
  }
 }
}
// Solid recessed jambs below the deck, then a shallow outward-facing
// plaster relief at the guard. Keep the public view through the back
// of the upper shafts clear from every row.
for(const x of [-9.6,-3.2,3.2,9.6]){
 box(oak,x,4.75,10.94,1.03,.91,1.57)
 box(edge,x,5.096,10.16,1.15,.106,.56)
 box(cream,x,5.957,10.76,1,1.616,1.94)
 box(white,x,5.226,10.02,1.11,.15,.56)
 face(cream,x,9.145,9.774,1,4.89,P)
 for(const s of [-1,1]){
  face(white,x+s*.409,8.429,9.761,.063,6.35,P)
  face(white,x+s*.345,8.429,9.758,.031,6.35,P)
  for(let k=0;k<3;k++){
   const d=.082+k*.065
   box(white,x+s*(.49+d/2),6.476+.1*k,10.203,d,.103,.42)
  }
 }
 for(const [y,w,h,d] of [[11.54,1.065,.115,.56],[11.718,1.18,.25,.665],[11.906,1.39,.128,.85]])
  box(y===11.718?cream:white,x,y,10.014,w,h,d)
 for(let j=-3;j<=3;j++)box(white,x+.155*j,11.738,9.662,.086,.173,.077)
}
box(cream,0,12.112,10.208,26,.29,.954)
box(white,0,11.988,10.107,26,.08,.936)
}

{
// Rear gallery: the law tablet, with three laurel swags over the lintel.
box(chamberFinish.walnut,0,4.62,10.06,4.32,.82,.16)
for(let y of [4.22,5.02])box(chamberFinish.edge,0,y,9.96,4.48,.085,.23)
const law=paint(1536,256,c=>{
 c.fillStyle='#eee4cc';c.fillRect(0,0,1536,256)
 c.strokeStyle='#a88852';c.lineWidth=5;c.strokeRect(10,10,1516,236)
 for(let x=48;x<1500;x+=480){
 if(x<1488)for(let i=0;i<48;i++){
 let t=i/48;c.save();c.translate(x+480*t,34+155*t*(1-t));c.rotate(Math.atan(.323*(1-2*t))+(i%2?.56:-.56))
 c.fillStyle=i%2?'#859682':'#65796b';c.beginPath();c.ellipse(0,0,19,6,0,0,2*P);c.fill();c.restore()}
 c.fillStyle='#bd9555';c.beginPath();c.arc(x,35,17,0,2*P);c.fill()
 }
 c.textAlign='center';c.font='90px Georgia, serif';c.fillStyle='#46362b'
 c.fillText('MED LOV SKAL MAN LAND BYGGE',768,191,1430)
})
face(new T.MeshStandardMaterial({map:law}),0,4.62,9.973,4.16,.693,P)

// Two island landscapes. Lay in interlocking planes of colour, then drag
// broken strokes through each wet shape, clipped to its silhouette.
for(let season of [-1,1]){
 const snow=season<0,x=6*season
 const painting=paint(1152,736,c=>{
 let state=snow?871:1821
 const r=()=> (state=state*16807%2147483647)/2147483647
 const patch=(color,path,n=60,angle=0)=>{
 let p=new Path2D(path)
 c.fillStyle=color;c.fill(p);c.save();c.clip(p)
 for(let i=0;i<n;i++){
 let X=r()*1152,Y=r()*736
 c.strokeStyle=r()<.5?'#fff3c526':'#2920381c';c.lineWidth=2+12*r()
 c.beginPath();c.moveTo(X,Y);c.lineTo(X+16+r()*89,Y+angle*57+r()*14-7);c.stroke()
 }
 c.restore()
 }
 const stroke=(color,w,...v)=>{
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1])
 for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.stroke()
 }
 patch(snow?'#8595b0':'#609cc3','M0 0H1152V736H0Z',1800)
 patch(snow?'#c3c4cf':'#92c4d2','M0 114L281 137 500 93 785 164 1152 83V365H0Z',700)
 patch(snow?'#e6c6ab':'#e5e0bb','M0 236L250 189 584 252 780 224 1152 231V356H0Z',420)
 patch('#f2e7cb','M309 136Q360 90 425 105Q469 24 572 82L611 113 672 114 753 147 539 138 464 160Z',260)
 patch('#b9bac3','M329 139L524 113 712 149 480 165Z')
 patch('#596982','M0 326L175 280 269 294 510 262 691 300 852 278 1152 295V429H0Z',380)
 patch(snow?'#9caec2':'#50869f','M0 319L406 298 755 326 1152 301V460H0Z',810)
 for(let i=0;i<98;i++){let u=r()*1152,v=322+r()*79;stroke('#f3e7d48a',1+r()*4,u,v,u+65*r(),v-2)}
 patch(snow?'#606684':'#41685a','M0 302L208 335 418 400 688 362 927 319 1152 326V736H0Z',690)
 patch(snow?'#eee8d8':'#a2b857','M0 324L246 378 416 417 748 374 984 331 1152 346V736H0Z',2000,.25)
 patch(snow?'#b4b8cb':'#758f44','M0 388L291 420 608 512 979 390 1152 391V736H0Z',1200,-.52)
 patch(snow?'#e3dfd8':'#bfc863','M0 461L313 477 636 571 861 488 1152 466V736H0Z',1300,.3)
 patch(snow?'#727fa4':'#3e7054','M0 527L387 596 218 608 519 654 0 713ZM1152 501L1152 736H575L878 621 661 606Z',880)
 patch(snow?'#95868b':'#c49266','M541 736L757 575 589 475 681 394 634 363 719 390 665 466 961 577 818 736Z',580,.8)
 patch(snow?'#f5eedb':'#dfc480','M603 736L824 577 616 473 688 399 644 476 880 579 692 736Z',340)
 // Limewashed farm and tiled roofs.
 for(let [u,v,w] of [[711,381,172],[880,360,107],[490,407,112]]){
 c.save();c.translate(u,v);c.scale(w/150,w/150)
 patch('#f7e7b9','M0 0V-38L119-46 149-27V-4Z',0)
 patch('#907778','M119-45L150-27V-4L116-1Z',0)
 patch('#994c39','M-12-34L17-68 139-72 114-39Z',0)
 patch(snow?'#ede7dd':'#c76640','M-5-42L19-69 133-73 115-51Z',0)
 for(let j=12;j<107;j+=24){c.fillStyle='#39485a';c.fillRect(j,-28,11,j===60?28:15)}
 c.restore()
 }
 // Pollarded trunks and forked orchard boughs.
 function tree(u,v,h,dir){
 const branch=(a,b,len,t,w,k)=>{
 let f=a+len*Math.sin(t),g=b-len*Math.cos(t),m=(a+f)/2+w*(r()-.5),n=(b+g)/2
 stroke(snow?'#423e50':'#423939',w,a,b,m,n,f,g)
 stroke(snow?'#918187':'#896446',w*.29,a-w*.24,b,m-w*.24,n,f,g)
 if(k){
 branch(f,g,len*(.63+r()*.23),t+.17+r()*.55,w*.55,k-1)
 branch(f,g,len*(.54+r()*.27),t-.24-r()*.56,w*.59,k-1)
 }else if(!snow){
 for(let j=0;j<39;j++){
 c.fillStyle=['#e3bdb3','#f9efd6','#ebdfd3','#aac158','#76904b'][j%5]
 c.beginPath();c.ellipse(f+(r()-.5)*h*.19,g+(r()-.5)*h*.14,h*(.005+r()*.018),h*.008,r()*P,0,2*P);c.fill()
 }}
 }
 stroke('#45426588',h*.035,u,v,u+h*.42,v+h*.072,u+h*.62,v+h*.075)
 branch(u,v,h*.36,dir,h*.082,5)
 branch(u,v,h*.27,-dir*.7,h*.051,5)
 }
 tree(1042,382,204,.16);tree(397,433,143,-.28)
 tree(945,508,347,.21);tree(189,594,558,-.26)
 tree(36,680,351,.19)
 for(let i=0;i<380;i++){
 let a=r()*1152,b=556+r()*180
 if(a>430&&a<960)continue
 stroke(snow?['#55465a','#b28b68','#faf4e5'][i%3]:['#e1ce58','#375d45','#93ab4d'][i%3],2+5*r(),a,b,a-11+r()*20,b-24*r())
 }
 // Canvas tooth.
 for(let i=0;i<44000;i++){c.fillStyle=i%2?'#faf2e419':'#251a3517';c.fillRect(r()*1152,r()*736,1+r()*6,1+r()*2)}
 })
 painting.anisotropy=8
 box(chamberFinish.walnut,x,1.51,10.47,3.83,2.54,.18)
 face(new T.MeshStandardMaterial({map:painting,roughness:.92}),x,1.51,10.37,3.55,2.27,P)
 // Butt the stiles between full-width rails. The raised middle bead
 // laps the edges of the brass liner and the outer wood by 8 and 10 mm.
 for(const s of [-1,1])for(const [d,w,m] of [[.023,.053,chamberFinish.brass],[.085,.087,chamberFinish.edge],[.14,.043,chamberFinish.wood]]){
  const lip=m===chamberFinish.edge?.012:0
  box(m,x+s*(1.775+d),1.51,10.35-lip/2,w,2.27+2*d-w,.099+lip)
  box(m,x,1.51+s*(1.135+d),10.35-lip/2,3.55+2*d+w,w,.099+lip)
 }
}

// Modelled plaster soffit: stepped coffers, laurel wreaths, corner
// palmettes and the deeper pendant roses at the eight suspension points.
const rope=new T.TorusGeometry(1,.052,6,36),leaf=new T.SphereGeometry(1,6,4)
for(let x=-11;x<=11;x+=2)for(let z=-4;z<=10;z+=2){
 const pendant=[3,9].includes(Math.abs(x))&&(z===0||z===6)
 box(chamberFinish.cream,x,12.832,z,1.61,.101,1.61)
 for(let s of [-1,1]){
 box(chamberFinish.white,x+.819*s,12.795,z,.058,.146,1.42)
 box(chamberFinish.white,x,12.795,z+.819*s,1.42,.146,.058)
 for(let t of [-1,1]){
 box(chamberFinish.white,x+.764*s,12.795,z+.764*t,.19,.146,.059,-s*t*P/4)
 for(let i=-1;i<=1;i++){
 let a=s*t*P/4+i*.49
 obj(leaf,chamberFinish.white,x+s*.511+t*.106*Math.sin(a),12.752,z+t*.511+t*.106*Math.cos(a),.046,.072,.143,a)
 }
 }}
 if(pendant)continue
 for(let r of [.49,.642])obj(rope,chamberFinish.white,x,12.75,z,r,r,1.75,0,P/2)
 for(let j=0;j<20;j++){
 let a=j*P/10
 obj(leaf,chamberFinish.white,x+.565*Math.sin(a),12.755,z+.565*Math.cos(a),.057,.096,.112,a+(j%2?1.12:2.02))
 }
 for(let j=0;j<8;j++){
 let a=j*P/4
 obj(leaf,chamberFinish.white,x+.183*Math.sin(a),12.782,z+.183*Math.cos(a),.081,.11,.182,a)
 }
 orb(chamberFinish.white,x,12.742,z,.11,.116,.11)
}
for(const x of [-9,-3,3,9])for(const z of [0,6]){
 obj(rope,chamberFinish.white,x,12.58,z,.725,.725,1.6,0,P/2)
 for(let i=0;i<16;i++){
 let a=i*P/8
 obj(leaf,chamberFinish.white,x+.489*Math.sin(a),12.526,z+.489*Math.cos(a),.094,.109,.225,a,.21)
 }
}
}

{
// The clocks above the press and in front of the royal seats face each
// other. Share the dial and case geometry, turning the whole assembly.
const mount=(geo,m,u,v,d,w,h,b,rx=0,rz=0)=>{
 for(const side of [-1,1])obj(geo,m,side*(12.09-d),4.62+v,3+side*u,w,h,b,-side*P/2,rx,rz)
}
const block=(...args)=>mount(cube,...args)
const bead=(m,u,v,d,w,h,b,r=0)=>mount(sphere,m,u,v,d,w,h,b,0,r)
const black=0x1d1714
block(0x514842,0,0,-.077,2.52,.68,.054)
for(let s of [-1,1]){
 block(chamberFinish.wood,0,s*.369,-.032,2.6,.084,.207)
 block(chamberFinish.edge,0,s*.333,.043,2.6,.022,.071)
 block(chamberFinish.walnut,0,s*.403,.026,2.6,.015,.096)
 // The six cups framing the case have the gallery's carved leaf pattern.
 for(let j=0;j<3;j++)
  mount(balconyCarving.spindle,balconyCarving.cup,s*(.516+j*.303),-.327,.012,.222,.654,.208)
}
// Mortised frame: run the oak across the rails and up the two stiles.
block(chamberFinish.walnut,0,0,-.006,.657,.658,.146)
for(const s of [-1,1]){
 block(chamberFinish.oak,s*.287,0,.074,.081,.648,.012)
 block(chamberFinish.wood,0,s*.261,.073,.49,.136,.012)
}
// The door's scooped corners return into a narrow, stepped quirk.
const panel=new T.Shape()
panel.moveTo(-.18,.245);panel.lineTo(.18,.245)
panel.absarc(.245,.245,.065,P,1.5*P,false);panel.lineTo(.245,-.18)
panel.absarc(.245,-.245,.065,P/2,P,false);panel.lineTo(-.18,-.245)
panel.absarc(-.245,-.245,.065,0,P/2,false);panel.lineTo(-.245,.18)
panel.absarc(-.245,.245,.065,-P/2,0,false)
const lid=new T.ExtrudeGeometry(panel,{depth:.009,curveSegments:5,bevelSegments:2,bevelThickness:.003,bevelSize:.003})
for(const [m,size,d] of [[chamberFinish.walnut,1.03,.076],[chamberFinish.edge,1.012,.084],[chamberFinish.wood,.99,.092]])
 mount(lid,m,0,0,d,size,size,1)
for(const s of [-1,1]){
 for(const side of [-1,1])cyl(black,side*11.998,4.62+s*.119,3-side*.255,.005,.081)
 for(const k of [-1,1])bead(black,-.255,s*.119+k*.039,.092,.006,.005,.006)
}
bead(black,.241,0,.111,.009,.009,.014)

// One continuous turned section, outer rebate to inner brass sight edge.
// The oak grain runs across the moulding, independent of the lathe seam.
const profile=[
 [.234,.102,0x56331e],[.232,.108,0x694129],[.229,.109,0xae7951],
 [.226,.108,0x774627],[.223,.116,0x94613c],[.218,.124,0xac774e],
 [.212,.128,0xb78056],[.205,.127,0xab7247],[.200,.123,0x895637],
 [.198,.119,0x623819],[.196,.120,0xc2955a],[.194,.118,0x593816],
 [.192,.119,0x986c32],[.190,.120,0xffdb8b],[.188,.119,0xba873f],
 [.187,.115,0x62471e],[.187,.110,0x322216]
]
const bezel=new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),80)
const {position,uv}=bezel.attributes,colors=profile.map(([,,color])=>new T.Color(color))
const tint=new T.BufferAttribute(new Float32Array(position.count*3),3)
for(let i=0;i<position.count;i++){
 const color=colors[i%profile.length]
 tint.setXYZ(i,color.r,color.g,color.b)
 uv.setXY(i,.5+position.getX(i),.5+position.getZ(i))
}
bezel.setAttribute('color',tint)
mount(bezel,new T.MeshStandardMaterial({map:chamberFinish.wood.map,vertexColors:true,roughness:.36}),0,0,0,1,1,1,P/2)

const dial=paint(768,768,c=>{
 c.translate(384,384);c.scale(.75,.75)
 const enamel=c.createRadialGradient(-32,-42,90,0,0,505)
 for(const [t,col] of [[0,'#fffefa'],[.76,'#eff0ec'],[.93,'#e1e3df'],[.98,'#bbb9ad'],[1,'#716656']])
  enamel.addColorStop(t,col)
 c.fillStyle=enamel;c.fillRect(-512,-512,1024,1024)
 const ink='#14151b'
 c.fillStyle=c.strokeStyle=ink
 for(let i=0;i<60;i++){
  c.fillRect(-6,-487,12,13);c.rotate(P/30)
 }
 // Condensed upright strokes, clockmaker's IIII and square minute punches.
 const advance=ch=>ch==='I'?20:43
 for(const num of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
  let x=0
  for(const ch of num)x-=advance(ch)/2
  for(const ch of num){
   if(ch==='I')c.fillRect(x+5,-458,10,148)
   else{
    c.beginPath();c.moveTo(x+5,-458);c.lineTo(x+(ch==='X'?38:22),-310)
    c.moveTo(x+38,-458);c.lineTo(x+(ch==='X'?5:22),-310)
    c.lineWidth=9;c.stroke()
   }
   x+=advance(ch)
  }
  c.rotate(P/6)
 }
 // Pierced steel hands, fixed at 11:20. Bake the stand-off shadow into
 // the enamel, with the longer hand crossing the four o'clock batons.
 const hand=(angle,path,y,w,h)=>{
  c.save();c.rotate(angle)
  c.fill(new Path2D(path))
  c.beginPath();c.ellipse(0,y,w,h,0,0,2*P);c.lineWidth=15;c.stroke()
  c.restore()
 }
 for(const shadow of [true,false]){
  c.save()
  if(shadow){c.translate(4,9);c.fillStyle=c.strokeStyle='#30222a36'}
  hand(-P/9,'M-27 0L-10 -69L-8 -187H8L10 -69L27 0Z M-8 -256L-5 -385L0 -400L5 -385L8 -256Z',-222,61,40)
  hand(2*P/3,'M-25 0L-9 -51L-6 -127H6L9 -51L25 0Z M-9 -180L-6 -444L0 -463L6 -444L9 -180Z',-154,28,28)
  c.beginPath();c.arc(0,0,36,0,2*P);c.fill()
  c.restore()
 }
 // Bent window reflections in the glass; no transparent second surface.
 for(const [x,y,a,w,h] of [[-278,-246,-.13,27,45],[-389,-175,-.06,22,32],[-100,-323,-.09,21,30],[282,-127,.1,17,58]]){
  c.save();c.translate(x,y);c.rotate(a)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   c.fillStyle=j===1?'#f7fcff88':'#f7fcff47'
   c.fillRect(i*w-j*j*1.5,j*h,w-3,h-4)
  }
  c.restore()
 }
})
dial.anisotropy=4
mount(new T.CircleGeometry(.19,80),new T.MeshStandardMaterial({map:dial,roughness:.27}),0,0,.113,1,1,1)
bead(black,0,0,.115,.008,.008,.005)
}

{
batch.scene=hall
// Ceremonial Dannebrog: hoist along the staff, split fly falling vertically.
const silk=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.83,map:paint(448,896,c=>{
 c.fillStyle='#be092e';c.fillRect(0,0,448,896)
 c.fillStyle='#fff9ee';c.fillRect(192,0,64,896);c.fillRect(0,192,448,64)
})})
const cloth=new T.PlaneGeometry(1,1,56,36),{position,uv}=cloth.attributes
const angle=.59,dx=Math.cos(angle),dy=Math.sin(angle)
for(let i=0;i<position.count;i++){
 const u=uv.getX(i),v=1-uv.getY(i)
 const along=1.48+2*u,drop=4*v-1.28*Math.max(0,2*v-1)*(1-Math.abs(2*u-1))
 const gather=1-Math.exp(-1.35*drop),phase=7*P*u+.55*Math.sin(6*u+drop)
 const fold=Math.sin(phase)+.32*Math.sin(1.84*phase+.3)
 position.setXYZ(i,dx*along+gather*(.42-.93*u+.045*Math.cos(phase)),
  dy*along-drop-.03-gather*(.18*Math.sin(P*u)+.045*fold),
  gather*(.145*fold+.09*Math.sin(5*u+drop)))
 uv.setY(i,1-drop/4)
}
cloth.computeVertexNormals()
const staff=new T.CylinderGeometry(.032,.046,3.7,16)
for(const s of [-1,1]){
 const at=t=>[s*(12.96-dx*t),8.25+dy*t,0]
 box(chamberFinish.walnut,s*12.88,8.25,0,.24,.68,.37)
 box(chamberFinish.brass,s*12.74,8.25,0,.055,.54,.27)
 obj(staff,chamberFinish.walnut,...at(1.85),1,1,1,0,0,s*(P/2-angle))
 for(const t of [.32,1.48,3.48,3.64])orb(chamberFinish.brass,...at(t),.063,.063,.063)
 orb(chamberFinish.brass,...at(3.74),.098,.098,.098)
 obj(cloth,silk,...at(0),1,1,1,s===1?P:0)
}
}

// The upper gallery occupies the same volume as the main hall's approach.
flush()
const publicGallery=new T.Group()
hall.add(publicGallery)
batch.scene=publicGallery
{
// Rear public gallery. Each bank has a full riser; the three aisles split it in two.
const bronze=0x392d26,tread=0xd4cabc,trim=0xb38252
const cloth=new T.MeshStandardMaterial({color:0x9c9081,roughness:1})
// House the deck and carpet in the back of the painted fascia at 10.01.
box(walnut,0,6.96,12.255,24,.24,4.49)
box(cloth,0,7.09,12.255,24,.02,4.49)
for(let i=0;i<2;i++){
 const y=7.1+i*.34,z=11.42+i*1.25
 for(const [x,w,aisle] of [[-10.8,2.4,true],[-5.25,8.7,false],[0,1.8,true],[5.25,8.7,false],[10.8,2.4,true]]){
  if(aisle){
   box(tread,x,y+.085,z+.16,w,.17,.32)
   box(trim,x,y+.166,z+.018,w,.01,.036)
  }
  const front=z+(aisle?.32:0),depth=14.5-front
  box(aisle?tread:walnut,x,y+.16,front+depth/2,w,.32,depth)
  box(cloth,x,y+.33,front+depth/2,w,.02,depth)
  box(aisle?trim:edge,x,y+.335,front+.02,w,.012,.04)
 }
}
// F-aac9: pale turned upper rail over the oak lower gallery.
box(cream,0,6.94,9.96,24,.32,.115)
for(const [y,h,d,m] of [[6.8,.075,.12,white],[6.88,.055,.12,cream],[7.075,.07,.12,white],[7.113,.03,.118,cream],[7.488,.058,.113,cream],[7.536,.043,.15,white],[7.564,.016,.144,cream]])
 box(m,0,y,9.96,24,h,d)
// R-audience2/3: short uprights on the aisle side of the oak cap.
// The brass crest stands .95 m above the front tread.
const guardZ=10.02
box(brass,0,8.04,guardZ,24,.024,.024)
box(white,0,6.973,9.886,24,.068,.047)
for(let i=0;i<=12;i++){
 const x=-12+i*2
 box(cream,x+(i===0?.05:i===12?-.05:0),7.29,9.96,i===0||i===12?.1:.2,.358,.11)
 if(i>0&&i<12)cyl(bronze,x,7.8,guardZ,.012,.48)
 if(i===12)break
 for(let j=0;j<8;j++){
  const u=x+.23+j*.22
  obj(balconyCarving.spindle,white,u,7.123,9.96,.104,.342,.102)
 }
}
// R-audience1/3: open backs, a pierced vase splat and a padded seat.
// One cut-out profile includes both stiles, the shaped crest and lower rail.
const frame=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color:0xc48850,roughness:.39})
const points=path=>path.map(([x,y])=>new T.Vector2(x,y))
function symmetric(half){
 return points([...half,...half.slice().reverse().map(([x,y])=>[-x,y])])
}
const outline=new T.Shape(symmetric([
 [.25,.377],[.25,.486],[.233,.673],[.239,.829],[.253,.917],
 [.27,.941],[.27,.974],[.213,.965],[.149,.972],[.068,1.016],[.028,1.025]
]))
for(const side of [-1,1]){
 const opening=[[.082,.521],[.207,.521],[.191,.685],[.199,.825],[.214,.919],
  [.152,.927],[.102,.948],[.067,.872],[.069,.845],[.119,.759],
  [.11,.725],[.061,.638],[.06,.582]]
 outline.holes.push(new T.Path(points(opening.map(([x,y])=>[side*x,y]))))
}
for(const [y,w,h] of [[.756,.066,.082],[.91,.034,.049]]){
 outline.holes.push(new T.Path(points([[0,y-h],[w,y],[0,y+h],[-w,y]])))
}
const back=new T.ExtrudeGeometry(outline,{depth:.032,bevelSize:.003,bevelThickness:.003,bevelSegments:1})
// Rake the back inside the old shell and cup it towards the sitter.
const pos=back.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i)
 pos.setZ(i,pos.getZ(i)+.201+.084*(y-.4)-.21*x*x)
}
back.computeVertexNormals()
// One swept knee and tapered ankle, turned out to the front and rear.
const leg=new T.ExtrudeGeometry(new T.Shape(points([
 [.009,.003],[.034,.003],[.012,.154],[.019,.257],[.037,.331],
 [.035,.389],[-.021,.389],[-.018,.296],[-.015,.15]
])),{depth:.037,bevelSize:.003,bevelThickness:.003,bevelSegments:1}).translate(0,0,-.0185)

// Rounded seat sections: darker roll under the seam, softly crowned top.
const cushion=new T.BufferGeometry(),vertices=[],colors=[],faces=[]
const rings=[
 [.398,.239,.214,.051,.37],[.422,.26,.24,.062,.68],
 [.43,.262,.241,.062,.46],[.437,.263,.244,.064,.85],
 [.473,.255,.237,.068,1],[.493,.224,.205,.07,1],[.5,.143,.126,.06,1]
]
for(const [k,[h,w,d,r,shade]] of rings.entries()){
 for(let j=0;j<16;j++){
  const corner=Math.floor(j/4),a=corner*P/2+j%4*P/6
  const x=(corner===0||corner===3?1:-1)*(w-r)+r*Math.cos(a)
  const z=(corner<2?1:-1)*(d-r)+r*Math.sin(a)
  vertices.push(x,h,z);colors.push(shade,shade,shade)
  const i=k*16+j,next=k*16+(j+1)%16
  if(k)faces.push(i-16,i,next-16,next-16,i,next)
  if(j>0&&j<15){
   if(!k)faces.push(0,i,next)
   if(k===rings.length-1)faces.push(k*16,next,i)
  }
 }
}
cushion.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
cushion.setAttribute('color',new T.Float32BufferAttribute(colors,3))
cushion.setIndex(faces);cushion.computeVertexNormals()
const clothSeats=[0x205753,0x29615d,0x245b57].map(color=>
 new T.MeshStandardMaterial({color,vertexColors:true,roughness:.84}))
for(let row=0;row<3;row++)for(const side of [-1,1]){
 const z=11.02+1.25*row,y=7.1+.34*row
 for(let i=0;i<15;i++){
  const x=side*(1.19+i*.58),m=clothSeats[(i*7+row+(side+1))%3]
  shadow(x,z,.88,.77,y+.003)
  box(chamberFinish.edge,x,y+.378,z-.02,.51,.054,.46)
  obj(cushion,m,x,y,z-.022,1,1,1)
  obj(back,frame,x,y,z,1,1,1)
  for(const s of [-1,1]){
   const u=x+s*.226
   obj(leg,chamberFinish.edge,u,y,z-.208,1,1,1,P/2)
   obj(leg,chamberFinish.edge,u,y,z+.183,1,1,1,-P/2)
  }
 }
}
}

// Spectator route, inferred from sheets 94618609/10. The narrow public
// switchback is distinct from the grand stair shown in landing1/landing2.
let visitorTile
const visitorArch=new T.CircleGeometry(1,36,0,P)
const visitorRings=[.87,.95,.98].map(r=>new T.RingGeometry(r,1,36,1,0,P))
const visitorStone=0xcab798
// A shallow fanlight and divided sash, or a blind plaster arch. Local +Z
// is into the room; sash relief stays within 75 mm of the backing face.
function visitorBay(x,y,z,a,r,h,blind=false){
 const c=Math.cos(a),s=Math.sin(a)
 const B=(m,u,v,d,w,b,t,roll=0)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a,0,roll)
 const arc=(g,m,k,d)=>obj(g,m,x+d*s,y+h,z+d*c,k,k,1,a)
 const fill=blind?0xdccbb3:glass
 B(fill,0,h/2,.006,2*r,h,.009)
 arc(visitorArch,fill,r,.011)
 for(const [j,m,k] of [[0,visitorStone,1.13],[1,white,1.145],[2,white,1.021]])
  arc(visitorRings[j],m,k*r,.024+j*.006)
 for(const sign of [-1,1]){
  B(visitorStone,sign*1.06*r,h/2,.019,.125*r,h,.036)
  B(white,sign*1.124*r,h/2,.034,.045*r,h,.025)
  B(white,sign*1.066*r,h,.04,.235*r,.088,.062)
 }
 B(white,0,-.045,.035,2.32*r,.094,.069)
 B(visitorStone,0,h+1.062*r,.045,.15*r,.22*r,.06)
 if(blind){
  // Opal wall lamp on a dark bronze backplate.
  orb(walnut,x+.06*s,y+.91,z+.06*c,.115,.214,.053,a)
  B(brass,0,.85,.132,.047,.052,.23)
  cyl(brass,x+.24*s,y+.906,z+.24*c,.063,.12,.128)
  orb(glow,x+.24*s,y+1.098,z+.24*c,.119,.162,.119)
  cyl(brass,x+.24*s,y+1.246,z+.24*c,.063,.049,.032)
  return
 }
 B(white,0,h,.024,2*r,.084,.025)
 for(let i=-2;i<=2;i++)
  B(white,i*r/3,h/2,.023,i?.034:.073,h,.021)
 const rows=Math.max(2,Math.round(h/.38))
 for(let i=1;i<rows;i++)B(white,0,h*i/rows,.028,2*r,.039,.022)
 arc(visitorRings[0],white,.29*r,.035)
 for(let i=1;i<8;i++){
  const t=i*P/8
  B(white,.63*r*Math.cos(t),h+.63*r*Math.sin(t),.033,.74*r,.032,.024,t)
 }
}
function visitorPaving(x,y,z,w,d){
 const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/24,uv.getY(i)*d/4)
 obj(g,visitorTile,x,y+.002,z,1,1,1,0,-P/2)
}
flush()
const galleryApproach=new T.Group()
galleryApproach.position.z=18
publicGallery.add(galleryApproach)
batch.scene=galleryApproach
{
// Upper visitors' foyer. Palette and details from Christiansborg photos:
const base=7.81, top=12.8
const mosaic=new T.MeshStandardMaterial({map:paint(512,512,c=>{
 c.fillStyle='#938274';c.fillRect(0,0,512,512)
 const tones=['#cebcaa','#e5d7c6','#bba896','#d7cbbb','#eee1d0']
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  c.fillStyle=tones[(i*13+j*23+i*j*17)%31%5]
  c.fillRect(i*8,j*8,7.6,7.6)
 }
})})
mosaic.map.wrapS=T.RepeatWrapping
mosaic.map.repeat.x=6
visitorTile=mosaic
box(oak,0,base-.132,16.5,24,.26,4)
face(mosaic,0,base,16.5,24,4,0,-P/2)
box(cream,0,top+.08,16.5,24,.16,4)
for(let [z,x,w] of [[14.94,-6.55,10.9],[14.94,6.55,10.9],[18.06,11.38,.36],[18.06,-1.38,20.36]])
 box(0x743c32,x,base+.002,z,w,.003,.085)
for(let s of [-1,1])box(0x743c32,s*11.56,base+.002,16.5,.085,.003,3.2)

// Wall runs measured along the inside face, local depth pointing into the room.
function run(x,z,w,a,n=Math.max(1,Math.round(w/1.24))){
 const strip=(m,u,y,v,l,h,d)=>box(m,x+u*Math.cos(a)+v*Math.sin(a),base+y,z-u*Math.sin(a)+v*Math.cos(a),l,h,d,a)
 strip(cream,0,2.495,0,w,4.99,.1)
 strip(walnut,0,.61,.07,w,1.22,.05)
 for(let [y,h,v,m] of [[.09,.18,.1,walnut],[.21,.06,.11,edge],[1.18,.11,.11,edge],[1.27,.065,.13,walnut],[1.33,.036,.105,edge],[4.62,.05,.07,white],[4.78,.16,.09,cream],[4.92,.14,.15,white]])
  strip(m,0,y,v,w,h,v)
 const step=w/n
 for(let i=0;i<n;i++){
  const u=(i+.5)*step-w/2
  strip(chamberFinish.oak,u,.68,.098,step-.2,.73,.027)
  for(let s of [-1,1]){
   strip(edge,u+s*(step/2-.078),.68,.105,.044,.736,.035)
   strip(edge,u,.68+s*.39,.105,step-.112,.044,.035)
  }
 }
}
// A 40 mm rebate around each 2.20 × 3 m opening. Stop the entire
// wall section (plaster, dado and rails) behind the walnut lining.
const clearHead=base+3,roughHead=clearHead+.04,roughHalf=1.1+.04
const wing=(12+roughHalf)/2,span=12-roughHalf
function galleryInfill(m,z,h){
 box(m,0,(roughHead+h)/2,z,2*roughHalf,h-roughHead,.1)
}
for(let s of [-1,1]){
 run(s*wing,14.55,span,0)
 run(s*11.95,16.5,3.8,-s*P/2)
}
run(11.6,18.45,.8,P)
run(-1.6,18.45,20.8,P)
box(cream,10,11.9,18.45,2.4,1.8,.1)
// Cased stair portal, continued through the reveal in the visitor scene.
for(const s of [-1,1]){
 const u=10+s*1.275
 box(walnut,u,9.4,18.34,.19,3.2,.23)
 box(oak,u,9.4,18.21,.135,3.2,.055)
 box(edge,u,10.935,18.21,.262,.13,.114)
 // Opposite end lights line up with the long axis of the foyer.
 visitorBay(s*11.9,9.29,16.5,-s*P/2,1.19,1.72)
}
for(const [m,y,h,w] of [[walnut,11.078,.17,2.84],[oak,11.2555,.185,2.74],[edge,11.39,.084,2.98]])
 box(m,10,y,18.322,w,h,.28)
// Stepped imposts echo the lower foyer. The lamp wash and recess shadow
// share one painted arch, independent of the scene lights.
const recess=new T.MeshStandardMaterial({roughness:1,alphaTest:.5,map:paint(384,480,c=>{
 c.beginPath()
 c.arc(192,192,192,P,2*P)
 c.lineTo(384,480);c.lineTo(0,480);c.closePath();c.clip()
 const wash=c.createRadialGradient(192,288,6,192,288,282)
 wash.addColorStop(0,'#fff9d6');wash.addColorStop(.31,'#f9e8c9')
 wash.addColorStop(.7,'#e3d4bd');wash.addColorStop(1,'#cabbab')
 c.fillStyle=wash;c.fillRect(0,0,384,480)
 for(const [w,tint] of [[58,'#6b4c3010'],[32,'#64452d19'],[15,'#54372232']]){
  c.lineWidth=w;c.strokeStyle=tint;c.stroke()
 }
})})
function plasterBay(x,z,a,r,h){
 const s=Math.sin(a),c=Math.cos(a),y=9.29
 visitorBay(x,y,z,a,r,h,true)
 if(r<.9)return
 face(recess,x+.015*s,y+(h+r)/2,z+.015*c,2*r,h+r,a)
 const B=(m,u,v,d,w,b,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a)
 obj(visitorRings[1],cream,x+.053*s,y+h,z+.053*c,1.08*r,1.08*r,1,a)
 for(const side of [-1,1]){
  const u=side*1.053*r
  B(cream,u,h/2,.045,.054*r,h,.02)
  B(visitorStone,u,h-.098,.052,.21,.11,.08)
  B(white,u,h-.163,.061,.24,.028,.096)
  B(cream,u,h+.057,.062,.293,.034,.105)
 }
 B(cream,0,h+1.062*r,.068,.108*r,.233*r,.041)
 B(white,0,h+1.16*r,.082,.201*r,.038,.071)
}
// Dark enamel, double gilt rules and high-contrast serif capitals. Both turns
// are to the viewer's left: towards the gallery on entry, the stairs on exit.
const plates=new Map()
function waymark(label,x,y,z,w,a=0,turn=false){
 const key=label+turn
 if(!plates.has(key)){
  const map=paint(1024,152,c=>{
   const enamel=c.createLinearGradient(0,0,0,152)
   enamel.addColorStop(0,'#473930');enamel.addColorStop(1,'#201915')
   c.fillStyle=enamel;c.fillRect(0,0,1024,152)
   c.strokeStyle='#d5ad72'
   for(const [inset,t] of [[6,6],[15,2]]){
    c.lineWidth=t;c.strokeRect(inset,inset,1024-inset*2,152-inset*2)
   }
   c.fillStyle='#ffedc1'
   if(turn){
    c.beginPath();c.moveTo(52,76);c.lineTo(112,43);c.lineTo(97,70)
    c.lineTo(191,70);c.lineTo(191,82);c.lineTo(97,82);c.lineTo(112,109)
    c.closePath();c.fill()
   }
   c.font='bold 92px Georgia, serif';c.textAlign='center'
   c.fillText(label,turn?598:512,106,turn?732:896)
   for(const u of [30,994]){
    c.fillStyle='#cfa772';c.beginPath();c.arc(u,76,6,0,2*P);c.fill()
    c.fillStyle='#604126';c.fillRect(u-4,75,8,2)
   }
  })
  map.anisotropy=4
  plates.set(key,new T.MeshBasicMaterial({map}))
 }
 const d=Math.cos(a),h=w*152/1024
 box(walnut,x,y,z+d*.014,w+.023,h+.022,.028)
 face(plates.get(key),x,y,z+d*.03,w,h,a)
}
waymark('LOGETRAPPEN',10,11.238,18.181,1.54,P)
for(const s of [-1,1])for(const x of [4,7.15,10.3])
 plasterBay(s*x,14.6,0,1.18,1.7)
for(const x of [-10.25,-7.12,-4,-.87,2.26,5.39,8.12])
 plasterBay(x,18.4,P,x>8?.57:1.15,1.7)
waymark('TILHØRERLOGEN',10.3,9.655,14.616,1.79,0,true)
waymark('LOGETRAPPEN',-.87,9.655,18.384,1.67,P,true)
// Five ceiling fields with stepped transverse ribs and circular bosses.
for(const u of [-7.5,-2.5,2.5,7.5]){
 box(cream,u,12.72,16.5,.29,.16,3.8)
 box(white,u,12.635,16.5,.17,.05,3.75)
 for(const sign of [-1,1]){
  box(visitorStone,u,12.535,16.5+sign*1.714,.33,.15,.29)
  box(white,u,12.45,16.5+sign*1.714,.39,.054,.36)
 }
}
for(const u of [-10,-5,0,5,10]){
 cyl(visitorStone,u,12.79,16.5,.588,.028,.59,48)
 cyl(white,u,12.761,16.5,.509,.047,.54,48)
}
for(const z of [15.03,17.97]){
 const split=z<16?0:10
 for(const sign of [-1,1]){
  const end=sign*11.48,start=split+sign*1.18
  box(0x743c32,(end+start)/2,base+.002,z,Math.abs(end-start),.003,.018)
 }
}

// The two gallery openings share a stopped, reeded oak architrave.
// Lay the trim on the jamb faces, outside the 2.20 m clear reveal.
const joinery=chamberFinish
function casing(z,head,reverse=false){
 const dir=reverse?-1:1
 const B=(m,x,y,w,h,d)=>box(m,x,y,z+dir*d/2,w,h,d)
 for(const s of [-1,1]){
  const x=s*1.23
  B(joinery.oak,x,(base+head)/2,.183,head-base,.012)
  for(const dx of [-.102,-.062,.062,.102])
   B(edge,x+s*dx,(base+head)/2,.023,head-base,.025)
  B(joinery.walnut,x,base+.145,.24,.29,.035)
  B(edge,x,base+.31,.251,.04,.046)
  B(joinery.oak,x,head-.085,.24,.17,.036)
  B(edge,x,head-.179,.251,.024,.05)
 }
 // Fascia, end blocks with a carved lozenge, frieze and dentil cornice.
 B(joinery.walnut,0,head+.11,2.72,.22,.036)
 B(edge,0,head+.035,2.71,.036,.052)
 B(joinery.oak,0,head+.128,2.22,.095,.048)
 for(const s of [-1,1]){
  B(edge,s*1.23,head+.11,.207,.19,.055)
  box(walnut,s*1.23,head+.11,z+dir*.064,.103,.103,.021,0,0,P/4)
  orb(brass,s*1.23,head+.11,z+dir*.075,.032,.032,.014)
 }
 B(edge,0,head+.25,2.87,.06,.082)
 B(walnut,0,head+.662,2.85,.044,.035)
 for(let i=-11;i<=11;i++)B(edge,i*.12,head+.708,.07,.049,.062)
 B(joinery.walnut,0,head+.757,3,.05,.092)
 B(edge,0,head+.797,3.12,.03,.119)
 waymark(reverse?'UDGANG':'TILHØRERLOGEN',0,head+.46,z,reverse?1.64:2.16,reverse?P:0)
}
// Open double doors folded back onto the foyer wall.
galleryInfill(cream,14.55,top)
box(joinery.walnut,0,10.95,14.59,2.72,.28,.32)
box(joinery.oak,0,11.27,14.59,2.74,.36,.32)
box(walnut,0,11.535,14.59,2.83,.17,.32)
casing(14.75,clearHead)
casing(14.43,clearHead,true)
for(const s of [-1,1]){
 box(joinery.walnut,s*1.23,9.31,14.59,.26,3,.32)
 const x=s*1.915
 box(joinery.walnut,x,9.32,14.8,1.1,2.96,.085)
 for(const [y,h] of [[8.39,.74],[9.79,1.67]]){
  // Raised field, dark quirk, and a narrow bead inside the planted moulding.
  box(walnut,x,y,14.846,.84,h+.02,.014)
  box(joinery.oak,x,y,14.854,.716,h-.108,.022)
  for(const k of [-1,1]){
   box(edge,x+k*.425,y,14.86,.046,h+.08,.042)
   box(edge,x,y+k*(h/2+.02),14.86,.804,.046,.042)
   box(joinery.oak,x+k*.388,y,14.859,.02,h-.03,.021)
   box(joinery.oak,x,y+k*(h/2-.022),14.859,.756,.02,.021)
  }
 }
 for(const y of [8.14,9.43,10.43]){
  cyl(brass,s*1.364,y,14.847,.023,.155)
  for(const k of [-1,1])orb(brass,s*1.364,y+k*.083,14.847,.025,.02,.025)
 }
 const lock=x+s*.48
 box(brass,lock,8.87,14.85,.075,.29,.035)
 for(const k of [-1,1])orb(brass,lock,8.87+k*.145,14.854,.037,.036,.014)
 orb(walnut,lock,8.795,14.869,.013,.014,.005)
 box(walnut,lock,8.777,14.87,.012,.026,.008)
 orb(brass,lock,8.91,14.92,.057,.057,.064)
}

function lantern(x,z){
 cyl(white,x,12.765,z,.32,.07,.39,32)
 cyl(brass,x,12.67,z,.05,.15,.15)
 cyl(dark,x,12.28,z,.018,.68)
 cyl(brass,x,11.88,z,.34,.18,.055,6)
 cyl(glow,x,11.51,z,.26,.56,.31,6)
 cyl(brass,x,11.2,z,.26,.06,.28,6)
 for(let j=0;j<6;j++){
  const a=j*P/3
  box(dark,x+.29*Math.sin(a),11.51,z+.29*Math.cos(a),.024,.59,.024,a,.09)
 }
}
for(const x of [-10,-5,0,5,10])lantern(x,16.5)
// Inferred upper passage over the approach to the chamber. Local z
// -3.5..14.5 joins the last gallery riser to the double doors.
box(oak,0,base-.132,5.5,3.4,.26,18)
box(cream,0,top+.08,5.5,3.4,.16,18)
const tiles=mosaic.clone()
tiles.map=mosaic.map.clone()
tiles.map.wrapT=T.RepeatWrapping
// End the mosaic at the flush oak sill, keeping the tile pitch from the foyer.
const tileStart=-3.41,tileLength=14.5-tileStart
tiles.map.repeat.set(3.4/4,tileLength/4)
tiles.map.needsUpdate=true
face(tiles,0,base,tileStart+tileLength/2,3.4,tileLength,0,-P/2)
for(const side of [-1,1]){
 // Butt the passage walls against the gallery partition at z=-3.40.
 run(side*1.65,5.55,17.9,-side*P/2,15)
 box(0x743c32,side*1.19,base+.002,5.5,.085,.003,18)
 // Returned brass brackets and the continuous oak grip.
 box(walnut,side*1.34,base+.96,5.5,.077,.072,17.74)
 for(let i=0;i<=12;i++){
  const z=5.55+(i-6)*17.5/12 // End brackets 20 cm from the partitions.
  box(brass,side*1.44,base+.89,z,.23,.04,.04)
  cyl(brass,side*1.34,base+.925,z,.028,.072)
 }
 // Back wall closes the full width of the gallery on either side.
 box(0xa6a198,side*wing,10.26,-3.45,span,5.12,.1)
 // Recessed plaster fields and a shadow line beneath the high soffit.
 for(const x of [3.2,9.6]){
  box(cream,side*x,10.37,-3.517,.34,2.56,.034)
  box(white,side*x,11.67,-3.52,.46,.075,.04)
 }
 box(0x625a53,side*wing,11.7365,-3.521,span,.063,.043)
 box(cream,side*wing,11.849,-3.53,span,.162,.062)
 box(oak,side*wing,8.38,-3.52,span,1.22,.04)
 box(edge,side*wing,9.02,-3.53,span,.095,.07)
 // Stop the walnut strips under the chair rail.
 const stripHeight=9.02-.095/2-7.77
 for(let i=1;i<=9;i++)box(walnut,side*(1.1+1.18*i),7.77+stripHeight/2,-3.55,.055,stripHeight,.03)
 // Return past the gallery chair rail to the passage-side face trim.
 box(walnut,side*1.205,9.295,-3.42,.21,3.03,.3)
 box(edge,side*1.225,9.31,-3.24,.25,3,.06)
}
galleryInfill(0xa6a198,-3.45,12.82)
// One continuous soffit from the gallery face through to the casing.
box(walnut,0,10.9175,-3.39,2.65,.215,.36)
box(edge,0,11.0625,-3.38,2.82,.075,.34)
box(joinery.oak,0,11.28,-3.305,2.74,.36,.19)
box(walnut,0,11.545,-3.305,2.83,.17,.19)
casing(-3.21,clearHead)
box(oak,0,base-.024,-3.47,2.2,.048,.12)
for(let i=0;i<6;i++){
 const z=-2+i*3
 for(const side of [-1,1])plasterBay(side*1.6,z,-side*P/2,1.09,1.72)
 if(i===5)continue
 if(i%2===0){lantern(0,z+1.5);continue}
 box(cream,0,12.72,z+1.5,3.22,.16,.29)
 box(white,0,12.635,z+1.5,3.22,.05,.17)
}

}

flush()
batch.scene=publicGallery

// Public gallery, local measurements in metres; the caller batches these into hall.
function galleryVisitor(x,y,z,t,i){
  const {sin,cos,hypot,atan2}=Math
  let state=(Math.imul(i+1,2654435761)>>>0)||1
  function r(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
  const pick=a=>a[Math.floor(r()*a.length)]
  const coat=pick([0x323640,0x24314a,0x52555a,0x789ead,0x413d40,0x8c8987,0xd4cbb9,0x38483f,0x653c45,0x22252c])
  const cloth=pick([0xe5dfcf,0x9caeb7,0x343640]),pants=pick([0x262731,0x364459,0x242323])
  const skin=pick([0xe5b394,0xd09976,0xf0c6aa,0xb67d5b,0x87563f,0xe5b394])
  const hair=pick([0x372820,0x79523a,0x251e1a,0x967555,0xc3a470,0x564236,0xaaa49a])
  const ink=0x29262a,style=pick(['crop','long','bun','bob','crop','part','thin'])
  const glasses=r()<.32,jacket=r()<.48,pose=pick(['lap','paper','lap','chin','clasp'])
  const w=.9+.15*r(),h=.91+.15*r(),lean=.015+.12*r(),turn=(r()-.5)*.8
  const shoulder=.49+.51*h,neck=shoulder+.056,back=.085-lean
  const c=cos(t),s=sin(t)
  function put(g,m,a,b,d,u,v,l,ry=0,rx=0,rz=0){
    obj(g,m,x+c*a+s*d,y+b,z-s*a+c*d,u,v,l,t+ry,rx,rz)
  }
  const oval=(...args)=>put(sphere,...args),block=(...args)=>put(cube,...args)
  function limb(m,[a,b,d],[e,f,g],width,depth=width){
    const dx=e-a,dy=f-b,dz=g-d
    oval(m,(a+e)/2,(b+f)/2,(d+g)/2,width,hypot(dx,dy,dz)/2+width*.48,depth,atan2(dx,dz),atan2(hypot(dx,dz),dy))
  }
  // Stitched cross sections keep the collar, waist and jacket hem distinct.
  function profile(rows){
    const vertices=[],faces=[]
    rows.forEach(([b,u,v,d],k)=>{
      for(let j=0;j<16;j++){
        const a=j*P/8,n=k*16+j,q=k*16+(j+1)%16
        vertices.push(sin(a)*u,b,d+cos(a)*v)
        if(k)faces.push(n-16,q-16,n,n,q-16,q)
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(faces);g.computeVertexNormals()
    return g
  }
  const geo=galleryVisitor.geo??={
    body:profile([[0,.01,.01,0],[.025,.17,.126,0],[.105,.171,.128,0],[.21,.15,.111,0],[.395,.176,.129,0],[.485,.19,.107,0],[.525,.155,.09,0],[.565,.065,.065,0],[.57,.01,.01,0]]),
    face:profile([[-.116,.016,.018,-.042],[-.103,.044,.05,-.029],[-.067,.066,.079,-.012],[-.02,.079,.095,0],[.035,.08,.096,.003],[.084,.066,.079,.008],[.113,.036,.047,.01],[.119,.002,.003,.01]]),
    rim:new T.TorusGeometry(1,.078,4,14)
  }
  const tilt=-atan2(lean,.51*h)
  put(geo.body,coat,0,.49,.085,w,h/cos(tilt),w,0,tilt)
  oval(pants,0,.523,.036,.178*w,.087,.148)
  oval(skin,0,neck,back-.019,.054,.093,.055)
  oval(jacket?cloth:coat,0,neck-.018,back-.01,.082,.038,.079)
  if(jacket){
    oval(cloth,0,shoulder-.071,back-.106*w,.066,.146*h,.025,0,tilt)
    for(const a of [-1,1])block(coat,a*.061,shoulder-.072,back-.124*w,.046,.215*h,.016,0,tilt,-a*.36)
    for(let k=0;k<3;k++)oval(ink,0,shoulder-.214-k*.062,back-.118*w+lean*(.42+.12*k),.007,.007,.005)
  }else if(i%3===0){
    oval(coat,0,shoulder-.025,back+.081,.143,.082,.075)
    for(const a of [-1,1])limb(cloth,[a*.049,shoulder+.015,back-.088],[a*.055,shoulder-.14,back-.13*w+lean*.27],.0035)
  }
  if(pose==='paper'){
    block(0xe5e1d5,0,.716,-.257,.18,.228,.003,0,-.52)
    for(let j=0;j<6;j++)block(0x858580,0,.774-j*.016,-.288+j*.0092,.123,j?.002:.008,.002,0,-.52)
  }
  const pitch=pose==='paper'?-.44:-.1-r()*.18
  const headY=neck+.112,headZ=back-.052
  function head(g,m,a,b,d,u,v,l,roll=0){
    const f=d*cos(pitch)+b*sin(pitch)
    put(g,m,a*cos(turn)+f*sin(turn),headY+b*cos(pitch)-d*sin(pitch),headZ+f*cos(turn)-a*sin(turn),u,v,l,turn,pitch,roll)
  }
  const detail=(...args)=>head(sphere,...args)
  head(geo.face,skin,0,0,0,1,1,1)
  detail(skin,0,-.023,-.094,.012,.026,.014)
  detail(0x965f53,0,-.062,-.091,.021,.003,.0025)
  detail(hair,0,.034,.044,.085,.092,.068)
  if(style!=='thin'){
    detail(hair,0,.083,.001,.087,.053,.104)
    if(style!=='crop')detail(hair,.025,.076,-.06,.062,.032,.048,-.31)
  }
  if(style==='bun')detail(hair,0,.093,.104,.053,.051,.056)
  if(style==='long'||style==='bob')detail(hair,0,style==='long'?-.091:-.034,.079,.102,style==='long'?.22:.139,.054)
  if(glasses)head(cube,ink,0,-.006,-.104,.022,.003,.003)
  for(const a of [-1,1]){
    detail(skin,a*.077,-.019,.001,.014,.025,.016)
    detail(hair,a*.071,.036,.008,.016,.049,.058)
    if(style==='long'||style==='bob')detail(hair,a*.081,-.042,.002,.023,style==='long'?.167:.093,.054,a*.063)
    detail(ink,a*.032,-.009,-.088,.011,.0036,.003)
    detail(0x594338,a*.034,.007,-.087,.018,.0036,.003,-a*.1)
    if(glasses){
      head(geo.rim,ink,a*.034,-.01,-.104,.025,.018,.022)
      head(cube,ink,a*.059,-.005,-.05,.004,.004,.11)
    }
    // Seat-height thighs and forearms, with the wrists turned towards the lap.
    limb(pants,[a*.085,.519,.056],[a*.096,.507,-.333],.084,.078)
    const raised=pose==='chin'&&a===1,paper=pose==='paper',joined=pose==='clasp'
    const elbow=[a*.198*w,raised?.764:.699,raised?-.089:back-.019]
    const wrist=raised?[.066,headY-.138,headZ-.076]:[a*(paper?.119:joined?.067:.109),paper?.69:.63,paper?-.228:-.206]
    const palm=raised?[.042,headY-.116,headZ-.094]:[a*(paper?.088:joined?.022:.092),paper?.696:.62+(joined?a*.012:0),paper?-.25:-.255]
    oval(coat,a*.155*w,shoulder-.035,back,.067*w,.064,.082)
    limb(coat,[a*.154*w,shoulder-.004,back],elbow,.064*w)
    limb(coat,elbow,wrist,.054*w,.048)
    oval(coat,...elbow,.055,.055,.055)
    limb(skin,wrist,palm,.031,.023)
    oval(skin,...palm,.036,.022,.036)
    const [px,py,pz]=palm
    for(let k=-1;k<=2;k++){
      const dx=a*k*.012
      limb(skin,[px+dx,py,pz-.012],[px+dx-a*.015,py+(raised?.049:-.009),pz-(raised?.016:.061-.005*Math.abs(k))],.0068)
    }
    limb(skin,[px-a*.017,py+.009,pz],[px-a*.041,py+.015,pz-.027],.01)
  }
}

for(let a of [-1,1])for(let row=0;row<3;row++)for(let i=2;i<15;i++){
 if((row*19+i*7+a*3)%11<4)galleryVisitor(a*(1.19+i*.58),7.1+row*.34,11.02+row*1.25,0,11+row*83+i*3+a)
}
box(cream,0,12.97,13,26,.32,3)
box(cream,0,12.41,10.87,26,.96,.46)
box(white,0,11.95,10.69,26,.19,.57)
for(let a of [-1,1]){
box(cream,a*12.23,9.78,12.54,.46,6.32,4.96)
box(cream,a*12.51,9.71,10.97,1.04,6.53,.61)
}
for(let x of [-9,-3,3,9]){cyl(brass,x,12.39,12.24,.024,.91);orb(new T.MeshBasicMaterial({color:0xfff0cc}),x,11.83,12.24,.22,.21,.22)}
flush()

// Hall-local distance from the entrance axis to each cross-guard pier.
const guardPier=7.58,hearthPier=3
// The chamber portal uses hall-local X; the walk and labels use world Z.
const chamberPortal=-33.5,portalZ=chamberPortal-18.5
const interior=new T.Scene()
batch.scene=interior
interior.add(new T.HemisphereLight(0xfffaf0,0xffdbbb,1.67))
const warm=new T.DirectionalLight(0xffe6c6,1.35);warm.position.set(-5,7,3);batch.scene.add(warm,warm.target)
const marble=surface('marble_01',1,1,0xe4ddca),blackMarble=surface('marble_01',1,1,0x444144),parquet=surface('herringbone_parquet',5,5)
function plaque(label,x,y,z,w,r=0){
let m=new T.MeshBasicMaterial({map:paint(1024,144,c=>{c.fillStyle='#322821';c.fillRect(0,0,1024,144);c.strokeStyle='#c89c64';c.lineWidth=5;c.strokeRect(7,7,1010,130);c.fillStyle='#ffe2a8';c.font='61px Georgia';c.textAlign='center';c.fillText(label,512,94)})})
face(m,x,y,z,w,w*.141,r)}
function chandelier(x,z,y,H){
cyl(dark,x,(H+y)/2,z,.024,H-y)
cyl(brass,x,y,z,.17,1.4,.085)
orb(brass,x,y-.7,z,.24,.31,.24)
for(let j=0;j<10;j++){let t=j*P/5,u=Math.sin(t),v=Math.cos(t)
box(brass,x+u*.44,y-.33,z+v*.44,.054,.044,.88,t)
box(brass,x+u*.44,y+.59,z+v*.44,.023,1.63,.023,t,-.54)
cyl(brass,x+u*.87,y-.2,z+v*.87,.04,.32,.115)
orb(glow,x+u*.87,y+.02,z+v*.87,.096,.156,.096)}
let bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,y-.8,z);batch.scene.add(bulb)}
function wall(x,z,w,h,side=false){
let t=side?P/2:0
box(cream,x,h/2,z,w,h,.28,t)
box(oak,x,.84,z,w,1.68,.37,t)
for(let y of [.14,1.63,1.75,h-.33,h-.15])box(y<2?edge:white,x,y,z,w,.135,.5,t)
for(let j=-w/2+.24;j<w/2;j+=1.3)box(edge,x+(side?0:j),.84,z+(side?j:0),.09,1.59,.43,t)}
// Leave 40 mm behind the finished 3.40 × 4 m reveals. The wall,
// dado and cap stop inside the jambs; only the lintel forms the soffit.
const roughHalf=1.74,roughHead=4.04
function portalWall(x,span,h){
  for(const a of [-1,1])wall(x,a*(span+roughHalf)/2,span-roughHalf,h,true)
  box(cream,x,(roughHead+h)/2,0,.28,h-roughHead,2*roughHalf)
}
// The end bays stop half a metre short of the regular grid. Share
// their actual centres and half spans with the furniture clearances.
// The lift consumes the first bay of the Folketing flight.
const windowPlaces=[[-23.75,2.75],[-18,3],[12,3],[18,3],[23.75,2.75]]
const windowResponds=[[-26.265,.47],[-21,.94],[-15,.94],[9,.94],[15,.94],[21,.94],[26.265,.47]]
const revealFront=4.72
{
// Vandrehallen. The nave runs along local X. Each flight has a clear
// four-metre throat and both its landings are open.
// Fine aggregate terrazzo, independent of the scene's layout seed.
const grit=paint(768,768,c=>{
  c.fillStyle='#b8ad9e';c.fillRect(0,0,768,768)
  let seed=341
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<96000;i++){
    c.fillStyle=i%3?'#fff9e64d':'#473e3652'
    c.fillRect(next()*768,next()*768,next()*3,1+next()*2)
  }
})
grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.anisotropy=8;grit.repeat.set(2,2)
const paving=new T.MeshStandardMaterial({map:grit,roughness:.36})
// The window arcade is on +Z. One low-frequency field spans all the
// terrazzo slabs, including the narrow walk behind the lift at x=-12.
const navePaving=paving.clone()
{
  const w=256,h=72,data=new Uint8ClampedArray(w*h*4)
  const bell=t=>Math.exp(-t*t)
  for(let i=0;i<w;i++){
    const x=53*((i+.5)/w-.5),u=Math.abs(x)
    const bay=Math.round(x/6)*6
    const light=bay===-12?0:.5+.5*Math.cos((x-bay)*P/3)
    const end=T.MathUtils.smoothstep(u,24.5,26.4)
    for(let j=0;j<h;j++){
      const z=15.2*((j+.5)/h-.5),v=Math.abs(z)
      // Occlusion at the two long rails and the closed end of each well.
      // Let the light carry across the open threshold at the stair head.
      const rail=Math.min(Math.max(8.34-u,u-22.34,Math.abs(v-2.02)),
                          Math.max(Math.abs(u-8.34),v-2.02))
      const shade=(1-.48*bell(rail/.41))*(1-.56*bell((v-6.64)/.81))
      const base=.38+.1*bell(z/3.3)+.09*light
      const sky=(.38+.86*light)*bell((z-3.65)/3.46)
      const k=4*(j*w+i)
      data[k]=100*((base+.84*sky)*shade*(1-end)+end)
      data[k+1]=100*((base+1.12*sky)*shade*(1-end)+end)
      data[k+2]=100*((base+1.57*sky)*shade*(1-end)+end)
      data[k+3]=255
    }
  }
  const spill=new T.DataTexture(new Uint8Array(data.buffer),w,h)
  spill.magFilter=spill.minFilter=T.LinearFilter
  spill.needsUpdate=true
  navePaving.onBeforeCompile=shader=>{
    shader.uniforms.naveSpill={value:spill}
    shader.fragmentShader='uniform sampler2D naveSpill;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // The nave is turned -90 degrees about Y. Reflect the eye ray in
      // the stone, in hall metres; the grit UVs span the slab joints.
      vec2 stone=vMapUv*vec2(2.,-2.);
      vec3 eye=vViewPosition*mat3(viewMatrix);
      vec3 ray=normalize(vec3(-eye.z,eye.y,eye.x));
      vec3 spill=2.55*texture2D(naveSpill,.5+stone/vec2(53.,15.2)).rgb;
      float finish=1.-smoothstep(24.5,26.4,abs(stone.x));
      float grain=clamp(.65+.9*diffuseColor.g,.8,1.18);
      diffuseColor.rgb*=spill*mix(vec3(1.),vec3(.75,.79,.84),finish);

      // Soft image of the casements on +Z, except at the lift. Blur
      // across mullions at oblique angles rather than striping the floor.
      float reach=(6.724-stone.y)/max(ray.z,.06);
      vec2 glass=vec2(stone.x,.03)+reach*ray.xy;
      float dx=abs(mod(glass.x+3.,6.)-3.);
      float pane=1.-smoothstep(1.05,3.,dx);
      float sky=mix(.52,pane,smoothstep(.15,.55,ray.z));
      sky*=smoothstep(2.,4.,abs(glass.x+12.))*(1.-smoothstep(25.,27.,abs(glass.x)));
      sky*=smoothstep(.06,.32,ray.z)*(1.-smoothstep(.36,2.38,abs(glass.y-3.305)));
      sky*=1.-smoothstep(13.,29.,reach);

      // Intersect both opal heights. Fold the outer octagon onto the
      // nearest axial or diagonal bulb, with a wider glow for the centre.
      vec2 slope=ray.xz/max(ray.y,.08);
      vec2 high=stone+5.9*slope,low=stone+4.2*slope;
      high.x-=6.*clamp(floor(high.x/6.+.5),-2.,3.);
      low.x=min(abs(low.x+19.5),abs(abs(low.x)-24.));
      vec2 u=abs(vec2(high.x,low.x)),v=abs(vec2(high.y,low.y));
      vec2 r2=u*u+v*v;
      vec2 bulb2=r2+.81-1.8*max(max(u,v),.707107*(u+v));
      float lights=.26*exp2(-17.*min(bulb2.x,bulb2.y))+.09*exp2(-1.3*min(r2.x,r2.y));
      lights*=smoothstep(.14,.46,ray.y);
      totalEmissiveRadiance+=finish*grain*(
        vec3(.34,.39,.45)*sky+vec3(1.,.62,.26)*lights);
    `)
  }
}
function slab(a,b,c,d){
  const x=(a+b)/2,z=(c+d)/2,w=b-a,l=d-c
  box(marble,x,-.095,z,w,.24,l)
  const g=new T.PlaneGeometry(w,l),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(a+w*uv.getX(i))/4,(l*uv.getY(i)-d)/4)
  obj(g,a>=-26.5&&b<=26.5?navePaving:paving,x,.03,z,1,1,1,0,-P/2)
}
slab(-26.5,26.5,-7,-2)
slab(-26.5,-12.9,2,7)
slab(-12.9,-11,2,3.2)
slab(-11,26.5,2,7)
slab(-8.5,8.5,-2,2)
for(const a of [-1,1]){
  slab(a<0?-26.5:22.5,a<0?-22.5:26.5,-2,2)

}
// Burgundy floor bands and the narrow chequered tesserae just outside.
const borderMap=paint(512,64,c=>{
  c.fillStyle='#6a3431';c.fillRect(0,0,512,64)
  for(let j=0;j<4;j++)for(let i=0;i<128;i++){
    c.fillStyle=(i+j)%2?'#eadfc3':'#392827'
    c.fillRect(i*4,j*4+(j<2?0:48),4,4)
  }
})
borderMap.wrapS=T.RepeatWrapping;borderMap.repeat.x=14;borderMap.anisotropy=8
const mosaic=new T.MeshStandardMaterial({map:borderMap,roughness:.42})
{
  const strips=new T.BufferGeometry(),points=[],uv=[],faces=[]
  function inlay(x,z,w,t=0){
    const c=Math.cos(t),s=Math.sin(t),n=points.length/3
    for(const v of [-1,1])for(const u of [-1,1]){
      points.push(x+c*u*w/2+s*v*.086,t?.036:.035,z-s*u*w/2+c*v*.086)
      uv.push(u<0?0:Math.round(w/.0215)/64/14,v<0?1:0)
    }
    faces.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  for(const z of [-5.28,5.28]){
    for(const [a,b] of z<0?[[-26.5,26.5]]:[[-26.5,-13.18],[-10.99,26.5]])
      inlay((a+b)/2,z,b-a)
  }
  for(const x of [-8,8,25.7])inlay(x,0,10.39,P/2)
  strips.setAttribute('position',new T.Float32BufferAttribute(points,3))
  strips.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  strips.setIndex(faces);strips.computeVertexNormals()
  obj(strips,mosaic,0,0,0,1,1,1)
}
// The gallery wall stands inside the shell. At the top post the dado is
// 1.93 m clear; the step gap is 3.33 m (R-landing2 and F-vand).
// Return both ends and recess the bust rather than blocking the passage.
wall(-10.45,-7,14.9,10)
wall(-18.56,-4.35,15.88,6.65)
wall(-8.29,-4.35,.58,6.65)
wall(-9.6,-4.98,2.04,6.65)
for(const u of [-10.62,-8.58])wall(u,-4.665,.63,6.65,true)
box(cream,-9.6,5.32,-4.35,2.04,2.66,.28)
for(const u of [-26.37,-8.13])wall(u,-5.61,2.78,6.65,true)
// Terminate the exposed ends of the dado and rails inside oak stiles.
for(const u of [-26.37,-10.62])box(oak,u,.93,-4.35,.52,1.82,.52)
box(oak,-8.355,.93,-4.35,.97,1.82,.52)
face(mosaic,-17.25,.04,-4.02,18.48,.172,0,-P/2)
wall(14.75,-7,23.5,10)
box(cream,0,5,-7,6,10,.28)
for(const y of [9.67,9.85])box(white,0,y,-7,6,.135,.5)
// Leave the west-wall recess open to the two paternoster cabins.
wall(-15.4,7,5,10)
for(const side of [-1,1])wall(-22.2,side*7,8.6,7.1)
wall(8.35,7,36.3,10)
slab(-11,-9.8,7,7.58)
box(cream,-10.4,1.87,7.62,1.2,3.8,.18)
box(cream,-9.86,1.87,7.24,.15,3.8,.76)
box(cream,-10.4,6.87,7,1.2,6.26,.28)
box(cream,-10.4,3.754,7.28,1.2,.15,.86)
box(oak,-10.4,.84,7.51,1.2,1.68,.09)
box(oak,-9.955,.84,7.2,.073,1.68,.59)
for(const y of [.14,1.63,1.75]){
  box(edge,-10.4,y,7.45,1.2,.105,.069)
  box(edge,-10,y,7.12,.071,.105,.72)
}
// Box the projecting paternoster into the west wall. Hall-local X points
// along the nave; the two cabin openings face +X at -11. The front lintel
// in the ground scene reaches y=5.88 here, below the moving cars' return.
box(cream,-11.11,7.92,5.5,.22,4.16,4.2)
wall(-11.96,3.44,1.92,10)
// End the exposed oak courses against a single upright beside the lift.
box(oak,-10.984,.92,3.44,.032,1.84,.5)
box(cream,-11.96,5,7.46,1.92,10,.16)
box(cream,-11.12,1.46,7.335,.2,2.92,.33)
// The white lift head in ground already lines the front 174 mm.
box(cream,-11.197,4.4,7.25,.046,2.96,.5)
box(cream,-11.96,10.1,7.25,1.92,.2,.6)
for(const [y,h] of [[5.84,.17],[9.67,.135],[9.85,.135]])
  box(white,-10.98,y,5.28,.32,h,4.17)
// Thin rear cladding keeps the mouldings inside the landing footprint.
box(cream,-12.92,5,5.46,.08,10,4.14)
box(oak,-12.92,.84,5.46,.11,1.68,4.14)
for(const y of [.14,1.63,1.75,9.67,9.85])
  box(y<2?edge:white,-12.92,y,5.46,.16,.135,4.14)
// Fill the narrow strip between the shaft cheek and the marble floor.
slab(-12.9,-11,3.2,3.6)

const lime=0xf2eee6, ashlar=0xaba395, fillet=0x827a6e
// Return the high plaster ceiling behind the transverse colonnade.
box(fillet,4.3,10.1,0,44.4,.2,14)
box(ashlar,-17.84,8.31,0,.12,3.38,14)
for(const a of [-1,1]){
  const x=a<0?chamberPortal:32.5
  portalWall(x,7,a<0?6.53:10)
  for(const b of [-1,1]){
    box(walnut,x,2,b*1.82,.57,4,.24)
    box(oak,x-a*.29,2,b*1.83,.08,4,.18)
    box(brass,x-a*.34,2,b*1.76,.03,4,.028)
  }
  // At the chamber end the lobby lintel meets this one on the wall axis.
  const depth=a<0?.31:.62
  box(walnut,x+.31-depth/2,4.08,0,depth,.16,4.04)
  for(const [y,w,d] of [[4.19,4.18,.69],[4.99,4.38,.66],[5.12,4.54,.8]])
    box(marble,x+(a<0?d/4:0),y,0,a<0?d/2:d,.12,w)
}
// Back the inscription and name board on the hall side of the lintel.
box(cream,chamberPortal+.24,4.59,0,.22,.69,3.34)
box(walnut,chamberPortal+.24,5.62,0,.22,.51,3.48)
plaque('LANDSTINGSSALEN',32.14,4.59,0,3.45,-P/2)
plaque('FOLKETINGSSALEN',chamberPortal+.36,5.62,0,3.45,P/2)

// Groined plaster vaults over both side aisles. The longitudinal and
// transverse half-ellipses share an arris running out to each impost.
const imposts=[-26.5,-21,-15,-9,-3,3,9,15,21,26.5,32.5]
const vault=new T.BufferGeometry(),vertices=[],indices=[],groinUV=[]
for(let side=0;side<4;side++){
  const start=vertices.length/3, a=side*P/2
  // Each sector opens at its outer edge. At the two diagonals the
  // neighboring barrel takes over; only the four corners spring low.
  for(let j=0;j<=32;j++){
    const v=Math.sin((j-16)*P/32),h=Math.cos((j-16)*P/32)
    for(let i=0;i<=4;i++){
      const u=Math.abs(v)+(1-Math.abs(v))*i/4
      // Distance from the arris, then angle along it. Adjacent sectors
      // meet at U=0, each carrying one half of the plaster leaf.
      groinUV.push(u-Math.abs(v),(16-Math.abs(j-16))*17/16)
      vertices.push(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a))
      if(i&&j){
        const k=start+j*5+i
        if(j>1)indices.push(k-6,k-5,k)
        if(j<32)indices.push(k-6,k,k-1)
      }
    }
  }
}
vault.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
vault.setAttribute('uv',new T.Float32BufferAttribute(groinUV,2))
vault.setIndex(indices);vault.computeVertexNormals()
// Along each well the groins rise from the wall corbels to a straight
// gallery edge. Split at the crown (v=0 is a row of vertices).
const halfVault=vault.clone(),halfFaces=[]
for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2]
  if(vertices[3*a+2]+vertices[3*b+2]+vertices[3*c+2]>0)halfFaces.push(a,b,c)
}
halfVault.setIndex(halfFaces)
const vaultPlaster=new T.MeshStandardMaterial({color:lime,side:T.DoubleSide})
// A single smooth archivolt instead of individually tiled stone wedges.
function head(r,rise,shoulder,depth,top,curveSegments=20){
  const s=new T.Shape()
  s.moveTo(-r-shoulder,top);s.lineTo(r+shoulder,top)
  s.lineTo(r+shoulder,0);s.lineTo(r,0)
  s.absellipse(0,0,r,rise,0,P,false,0)
  s.lineTo(-r-shoulder,0);s.closePath()
  return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments})
}
// Low white leaf relief follows the actual folds of the groins.
const rib=paint(512,64,c=>{
  c.fillStyle='#f9f7f3';c.fillRect(0,0,512,64)
  const g=c.createLinearGradient(0,0,42,0)
  for(const [p,col] of [[0,'#ddd7cc'],[.18,'#fffefa'],[.4,'#e1dbd2'],[1,'#f9f7f3']])
    g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,42,64)
  for(let i=-1;i<2;i++)for(const [dx,dy,col] of [[3,4,'#c6bdb0'],[0,0,'#fffefa']]){
    c.save();c.translate(dx,dy+64*i);c.beginPath()
    c.moveTo(0,52);c.bezierCurveTo(13,52,21,24,18,0)
    c.bezierCurveTo(12,21,1,18,0,45);c.fillStyle=col;c.fill();c.restore()
  }
})
rib.wrapT=T.RepeatWrapping;rib.anisotropy=8
const groins=new T.MeshStandardMaterial({map:rib,side:T.DoubleSide})

// Upright grey and umber veins, changing direction at the drum joint.
const drumMap=paint(512,768,c=>{
  c.fillStyle='#beb8ae';c.fillRect(0,0,512,768)
  let seed=3151
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  for(const [top,bottom] of [[0,455],[455,768]]){
    c.save();c.beginPath();c.rect(0,top,512,bottom-top);c.clip()
    for(let i=0;i<60;i++){
      const x=next()*512,y=top+next()*(bottom-top),r=15+next()*65
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%3?'#56443e36':'#fff8dd66');g.addColorStop(1,'#afa89c00')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<140;i++){
      let x=next()*512,slope=(next()-.5)*.37
      c.beginPath();c.moveTo(x,top)
      for(let y=top;y<bottom;y+=4){
        slope=slope*.85+(next()-.5)*.27
        x+=slope*5+(next()-.5)*3
        c.lineTo(x,y+4)
      }
      for(const [w,col] of [[12,'#8e623107'],[4,'#5e51440c'],[1.2,i%3?'#4942372d':'#fffdf550']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke()
      }
    }
    c.restore()
  }
  c.fillStyle='#6b6257';c.fillRect(0,454,512,1.4)
  c.fillStyle='#eee8db';c.fillRect(0,456,512,1)
})
drumMap.anisotropy=8
const shaft=new T.MeshStandardMaterial({map:drumMap,color:0xeff4ff,roughness:.31})
const carved=surface('marble_01',1,.6)
carved.color.setRGB(1.03,1.18,1.59);carved.normalScale.setScalar(.08)
// The marble drums rotate independently. Use the hall-local window
// direction for the reflected light, rather than baking it into the veins.
const bayPlaster=new T.MeshStandardMaterial({color:lime})
for(const m of [shaft,carved,groins,bayPlaster])m.onBeforeCompile=shader=>{
  const varying='varying vec3 naveWash;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    vec3 bayPoint=(instanceMatrix*vec4(position,1.)).xyz;
    float facing=(mat3(instanceMatrix)*normal).z;
    float opening=smoothstep(.6,3.8,abs(bayPoint.x+12.));
    float side=smoothstep(-5.,6.5,bayPoint.z);
    float crown=smoothstep(4.7,6.6,bayPoint.y);
    float sky=(.32+.68*opening)*(.26+.74*side);
    float falloff=.44+.16*crown;
    if(bayPoint.y<4.7){
      sky*=smoothstep(-.85,.9,facing);
      falloff=.41;
    }else{
      sky*=.28+.58*crown;
    }
    naveWash=vec3(falloff)+vec3(.69,.90,1.26)*sky;
    if(instanceMatrix[3].x>26.5)naveWash=vec3(1.);
  `)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb*=naveWash;
  `)
}
function moulding(profile){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
}
const foot=moulding([[.329,.238],[.353,.253],[.367,.266],[.364,.282],[.342,.301],
  [.336,.33],[.36,.342],[.369,.371],[.361,.401],[.335,.414],[.326,.467]])
const capital=moulding([[.278,4.154],[.316,4.168],[.318,4.198],[.296,4.215],
  [.306,4.254],[.355,4.328],[.382,4.453],[.419,4.503],[.417,4.57]])
// Continuous oak fields under the painted frieze, including its projecting
// sill. Keep a clean return beside the paternoster at the missing bay.
const panelOak=panelFinish(0x8e5736,.4)
for(const [a,b,side] of [[-26.49,-13.02,1],[-9.8,26.49,1],[-10.8,-3,-1],[3,10.8,-1]]){
  const front=side>0?6.48:6.744, w=b-a, count=Math.round(w/1.26)
  if(side>0)box(cream,(a+b)/2,1.97,6.67,w,.35,.39)
  for(const [y,h,off,m] of [[.135,.19,.015,walnut],[.269,.066,.03,edge],
    [1.587,.075,.015,edge],[1.68,.092,.032,panelOak],[1.777,.051,.035,edge],
    [2.148,.028,.013,white]])
    box(m,(a+b)/2,y,side*(front-off+.026),w,h,.072)
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*w/count, d=w/count
    box(panelOak,x,.922,side*(front+.172),d,1.32,.306)
    // Recessed line, raised field and the glint on the lower bevel.
    box(walnut,x,.922,side*(front+.006),d-.146,1.11,.039)
    box(edge,x,.922,side*front,d-.174,1.079,.034)
    box(panelOak,x,.922,side*front,d-.222,1.028,.044)
    box(edge,x,.386,side*(front-.02),d-.188,.022,.014)
  }
}
{
  // End the barrel at the shoulder on both axes. Across each pier a
  // short transverse arch joins the shaft to the matching wall corbel.
  const inside=2.99,outside=6.385,mid=(inside+outside)/2
  const cross=head((outside-inside)/2,1.88,.27,.62,1.9,16)
  const returnArch=head(2.41,1.88,.31,.54,1.9,16)
  const bays=new Map()
  const petal=new T.SphereGeometry(1,7,4)
  for(let i=1;i<imposts.length;i++){
    const left=imposts[i-1],right=imposts[i],r=(right-left)/2,x=left+r
    const open=right<=26.5
    if(!bays.has(r))bays.set(r,head(r-.31,1.88,.31,.54,1.9,16))
    const arch=bays.get(r)
    for(const a of [-1,1]){
      // Stop the groin at the mouth, then turn the arch all the
      // way back to the window. No shafts in the walk beside the well.
      const recess=a>0&&windowPlaces.some(([u])=>u===x)
      const art=a<0&&right<=-9
      const jamb=art?3.92:recess?revealFront:outside
      if(open){
        obj(halfVault,groins,x,4.73,a*2.72,r,1.88,jamb-2.72,a>0?0:P)
      }else{
        obj(vault,groins,x,4.73,a*mid,r-.31,1.88,(outside-inside)/2)
        obj(arch,bayPlaster,x,4.73,a*2.72-.27,1,1,1)
        for(const u of [left,right])obj(cross,bayPlaster,u-.31,4.73,a*mid,1,1,1,P/2)
      }
      // Return the arch to the wall; its crown meets the vault rather
      // than leaving a horizontal strip of sky behind the springers.
      const front=recess?jamb-.015:6.37
      obj(arch,bayPlaster,x,4.73,art?-4.21:a>0?front:-6.86,1,1,(art?.31:a>0?6.86-front:.475)/.54)
    }
  }
  function pier(x,z,raised=false){
    // Raised square dies at the hearth and high landing. Keep both
    // abaci at the same spring line as the guard piers.
    const lift=raised?.62:0
    if(raised){
      const die=surface('marble_01',1,1,x<0?0x5d5148:0x8e7168)
      box(die,x,.453,z,.788,.746,.788)
      box(fillet,x,.062,z,.82,.078,.82)
      box(carved,x,.832,z,.816,.072,.816)
    }else{
      box(fillet,x,.126,z,.67,.21,.67)
      box(carved,x,.234,z,.676,.048,.676)
    }
    obj(foot,carved,x,lift,z,1,1,1)
    cyl(shaft,x,2.31+lift/2,z,.327,3.8-lift,.278,24,x*(z<0?-1:1)*.43)
    obj(capital,carved,x,0,z,1,1,1)
    for(let j=0;j<8;j++){
      const t=j*P/4
      obj(petal,carved,x+.346*Math.sin(t),4.392,z+.346*Math.cos(t),.082,.141,.058,t,.31)
    }
    for(const [y,h,w,m] of [[4.59,.08,.865,carved],[4.651,.045,.921,fillet],
      [4.71,.078,.974,ashlar],[4.762,.03,1,lime]])box(m,x,y,z,w,h,w)
    shadow(x,z,1.49,1.49,.052)
  }
  // The colonnade above the lattice does not continue through the
  // walks. Keep the end pairs and fork each guard pier to the gallery.
  const fork=new T.Shape()
  fork.moveTo(-2.87,1.96);fork.lineTo(-2.87,1.88)
  fork.absellipse(-2.72,0,2.41,1.88,P/2,0,true)
  fork.lineTo(.31,0)
  fork.absellipse(2.72,0,2.41,1.88,P,P/2,true)
  fork.lineTo(2.87,1.88);fork.lineTo(2.87,1.96);fork.closePath()
  const springer=new T.ExtrudeGeometry(fork,{depth:.62,bevelEnabled:false,curveSegments:20})
  for(const x of [-guardPier,guardPier]){
    pier(x,0)
    obj(springer,bayPlaster,x-.31,4.73,0,1,1,1,P/2)
    box(ashlar,x,6.76,0,.68,.17,5.74)
    box(lime,x,6.86,0,.75,.06,5.74)
  }
  // One centreline shaft at the Landsting edge of Rigets midte.
  // The next fork towards the chamber is the far stair guard. Carry
  // both haunches all the way to the wall corbels: the outer quadrants
  // follow the half-vaults from the gallery edge to the springing line.
  pier(hearthPier,0,true)
  const span=new T.Shape()
  span.moveTo(-outside,1.96)
  span.lineTo(-outside,0)
  span.absellipse(-2.72,0,outside-2.72,1.88,P,P/2,true)
  span.absellipse(-2.72,0,2.41,1.88,P/2,0,true)
  span.lineTo(.31,0)
  span.absellipse(2.72,0,2.41,1.88,P,P/2,true)
  span.absellipse(2.72,0,outside-2.72,1.88,P/2,0,true)
  span.lineTo(outside,1.96);span.closePath()
  const transverse=new T.ExtrudeGeometry(span,{depth:.62,bevelEnabled:false,curveSegments:16})
  obj(transverse,bayPlaster,hearthPier-.31,4.73,0,1,1,1,P/2)
  box(ashlar,hearthPier,6.76,0,.68,.17,5.74)
  box(lime,hearthPier,6.86,0,.75,.06,5.74)
  // R-landing2, Q-pict-stair-oblique: a raised die and twin arches on
  // the transverse floor band, separate from the far guard support.
  pier(-26.5,0,true)
  for(const a of [-1,1]){
    const reach=a<0?4.21:6.86
    obj(head(reach/2-.31,1.64,.31,.62,2),bayPlaster,-26.81,4.73,a*reach/2,1,1,1,P/2)
    for(const [h,w,d,y,m] of [[.08,.82,.39,4.38,fillet],[.24,.88,.47,4.54,ashlar],[.11,1,.62,4.71,carved]])
      box(m,-26.5,y,a*(reach-.12),w,h,d)
  }
  obj(returnArch,bayPlaster,26.5-.27,4.73,0,1,1,1,P/2)
  for(const x of imposts.slice(1,-1)){
    for(const a of [-1,1]){
      if(x===26.5)pier(x,2.72*a)
      if(a>0&&windowResponds.some(([u])=>u===x))continue
      for(const [y,h,w,d,m] of [[4.32,.052,.79,.43,fillet],[4.381,.07,.87,.55,ashlar],
        [4.54,.254,.87,.5,carved],[4.55,.21,.71,.575,ashlar],[4.691,.058,.94,.58,fillet],
        [4.748,.068,1,.64,carved]])box(m,x,y,a<0&&x<=-9?-4.16:a*6.71,w,h,d)
    }
  }
}
{
  // Rigets midte. The clock chimney faces the window arcade between
  // the two flights. Dimensions estimated from the oblique hall view.
  const stone=surface('marble_01',1,1)
  stone.color.setRGB(.69,.96,1.31)
  stone.normalScale.setScalar(.13);stone.roughness=.32
  const joint=0x5c5b51,soot=0x171719
  const oakLight=panelFinish(0xa87248,.41)
  const bronze=new T.MeshStandardMaterial({color:0x393631,metalness:.39,roughness:.43})
  const back=-6.86
  // Depth is measured from the plaster, with the opening left hollow.
  function course(m,x,w,y,top,depth,start=0){
    box(m,x,(y+top)/2,back+(start+depth)/2,w,top-y,depth-start)
  }
  for(const a of [-1,1]){
    const x=2.24*a
    course(oakLight,x,1.52,.03,1.167,.091)
    for(const [y,h,d,m] of [[.03,.115,.145,oak],[.145,.048,.155,edge],
      [1.124,.043,.144,oak],[1.167,.053,.17,oakLight],[1.55,.032,.066,lime]])
      course(m,x,1.52,y,y+h,d,y<1.17?.091:0)
    for(const u of [x-.374,x+.374]){
      course(oak,u,.651,.248,1.073,.108,.091)
      course(edge,u,.619,.264,1.057,.128,.108)
      course(oakLight,u,.56,.294,1.027,.136,.128)
    }
    // Stop the taller adjoining oak against a returned stile.
    course(oakLight,a*2.96,.08,.03,1.814,.183,.091)
    course(oakLight,a*2.96,.08,1.22,1.814,.091)
  }

  // Recessed iron back, dark inner cheeks and a stone threshold.
  course(blackMarble,0,2.96,.03,.146,1.13)
  course(soot,0,1.54,.146,1.36,.043)
  for(const a of [-1,1]){
    course(soot,a*.793,.046,.146,1.36,.592)
    course(stone,a*1.148,.664,.146,1.54,.592)
    course(stone,a*.856,.15,.146,1.36,.666,.592)
    course(joint,a*.855,.085,.146,1.36,.68,.666)
    course(stone,a*.848,.046,.146,1.36,.699,.68)
    course(stone,a*1.427,.106,.146,1.54,.646,.592)
  }
  course(soot,0,1.632,1.36,1.54,.592)
  course(stone,0,1.862,1.36,1.54,.666,.592)
  course(joint,0,1.795,1.36,1.44,.68,.666)
  course(stone,0,1.742,1.37,1.416,.699,.68)
  const jamb=moulding([[.215,.146],[.215,.19],[.19,.203],[.213,.226],
    [.214,.248],[.182,.272],[.178,.308],[.166,1.389],[.185,1.406],
    [.18,1.425],[.197,1.473],[.224,1.50],[.224,1.54]])
  for(const a of [-1,1])obj(jamb,stone,a*1.159,0,-6.064,1,1,1)

  // Sweep a stepped plan up the entablature, breaking the cornice
  // forward over each column. Cut the shadow lines into the profile.
  const p=[],uv=[],colors=[],idx=[]
  function close(row,upper){
    const n=p.length/3,outline=[]
    for(const [x,y,z] of row){
      p.push(x,y,z);uv.push(x*.56,z*.44);colors.push(1,1,1)
      outline.push(new T.Vector2(x,z))
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))
      idx.push(n+a,n+(upper?c:b),n+(upper?b:c))
  }
  let last
  for(const [y,d,k] of [[1.54,.064,.56],[1.582,.064,.86],[1.59,0,.49],
    [1.63,.022,.78],[1.648,0,.57],[1.692,0,1],[1.7,-.018,.69],
    [2.089,-.018,.98],[2.107,0,.6],[2.137,0,.93],[2.15,.048,.51],
    [2.19,.048,.88],[2.21,.029,.55],[2.234,.063,.76],[2.303,.143,.94],
    [2.322,.143,.58],[2.34,.194,.62],[2.387,.194,1.13]]){
    const l=1.56+d,r=.909-d*.34,z=-6.1+d
    const row=[[-l,y,back],[-l,y,z],[-1.408-d*.47,y,z],[-1.408-d*.47,y,z+.158],
      [-r,y,z+.158],[-r,y,z],[r,y,z],[r,y,z+.158],[1.408+d*.47,y,z+.158],
      [1.408+d*.47,y,z],[l,y,z],[l,y,back]]
    if(!last)close(row,false)
    else for(let i=1;i<row.length;i++){
      const n=p.length/3
      for(const [x,h,v] of [last[i-1],last[i],row[i],row[i-1]]){
        p.push(x,h,v);uv.push(x*.56+v*.28,h*.83+v*.44)
        colors.push(k,k,k)
      }
      idx.push(n,n+1,n+2,n,n+2,n+3)
    }
    last=row
  }
  close(last,true)
  const cap=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])
    cap.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  cap.setIndex(idx);cap.computeVertexNormals()
  const dressed=stone.clone();dressed.vertexColors=true
  obj(cap,dressed,0,0,0,1,1,1)

  // Arched clock housing, with a square pendulum aperture and dentils.
  for(const [y,h,w,d] of [[2.387,.102,2.78,.74],[2.489,.083,1.97,.691],
    [2.572,.083,1.61,.632],[2.655,.076,1.39,.578],[2.731,.857,1.24,.441],
    [3.588,.064,1.31,.542],[3.652,.052,1.43,.596]])
    course(stone,0,w,y,y+h,d)
  for(const a of [-1,1]){
    course(joint,a*.47,.185,2.731,3.588,.47,.441)
    course(stone,a*.47,.14,2.731,3.588,.538,.47)
    for(const j of [-1,1])course(ashlar,a*.47+j*.046,.016,2.754,3.561,.551,.538)
  }
  for(let i=-6;i<=6;i++)course(stone,i*.104,.061,3.561,3.588,.571,.51)
  const crown=new T.Shape()
  crown.moveTo(-.681,0);crown.bezierCurveTo(-.555,.47,.555,.47,.681,0);crown.closePath()
  obj(new T.ExtrudeGeometry(crown,{depth:.53,bevelEnabled:false,curveSegments:18}),
    stone,0,3.704,back,1,1,1)
  course(joint,0,.34,2.731,2.942,.454,.441)
  course(brass,0,.023,2.801,2.942,.48,.454)
  orb(brass,0,2.801,-6.39,.057,.057,.024)
  const dial=paint(320,320,c=>{
    c.translate(160,160)
    for(const [r,m] of [[160,'#39362d'],[154,'#b19e71'],[148,'#625947'],[143,'#eee8cf']]){
      c.fillStyle=m;c.beginPath();c.arc(0,0,r,0,2*P);c.fill()
    }
    c.fillStyle='#39362d';c.font='bold 32px Georgia, serif';c.textAlign='center'
    for(const t of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
      c.fillText(t,0,-96)
      for(let j=0;j<5;j++){c.fillRect(-1,-137,2,j?6:11);c.rotate(P/30)}
    }
    for(const [t,h] of [[-P/3,76],[P/3,115]]){
      c.save();c.rotate(t);c.fillRect(-4,-h,8,h+20);c.restore()
    }
    c.beginPath();c.arc(0,0,10,0,2*P);c.fill()
  })
  obj(new T.CircleGeometry(.291,40),new T.MeshStandardMaterial({map:dial}),0,3.237,-6.414,1,1,1)

  // Scrolled plaster cartouches. Indicate the rows of incised lettering
  // as strokes: the inscriptions are not legible in the wide view.
  const tablet=new T.MeshStandardMaterial({alphaTest:.5,map:paint(384,384,c=>{
    c.translate(192,192)
    for(const [r,col] of [[1,'#a49a85'],[.98,'#f8f2e5'],[.94,'#b5a78f'],[.926,'#ebe3d5']]){
      c.beginPath()
      for(let i=0;i<128;i++){
        const a=i*P/64,d=r*(160+9*Math.cos(a*4)+13*Math.cos(a*8))
        c.lineTo(d*Math.cos(a),d*Math.sin(a))
      }
      c.closePath();c.fillStyle=col;c.fill()
    }
    c.fillStyle='#998c76'
    for(const [i,n] of [8,17,22,20,19,16,8].entries())for(let j=0;j<n;j++){
      if(j%6===5)continue
      const x=(j-n/2)*11,y=(i-3)*22
      c.fillRect(x,y-7,2,13);c.fillRect(x+6,y-7,2,13)
      c.fillRect(x,y-7+(i*3+j*5)%12,7,2)
    }
    for(const a of [-1,1])for(let i=-1;i<=1;i++){
      c.beginPath();c.arc(i*14,a*107,5-Math.abs(i)*2,0,2*P);c.fill()
    }
  })})
  for(const a of [-1,1]){
    const x=2.12*a,z=-6.395
    face(tablet,a*2.254,2.922,-6.848,1.152,1.142)
    for(const [y,h,w,m] of [[.03,.177,.54,stone],[.207,.045,.505,ashlar],
      [.252,1.139,.457,stone],[1.391,.044,.48,stone],[1.435,.064,.311,bronze]])
      box(m,x,y+h/2,z,w,h,w)
    // Dark portrait silhouettes turned slightly into the bay. One
    // broader, one with the high swept hair and a closer collar.
    const turn=-a*.37
    function model(u,y,v,w,h,d,pitch=0,roll=0){
      orb(bronze,x+Math.cos(turn)*u+Math.sin(turn)*v,y,z+Math.cos(turn)*v-Math.sin(turn)*u,
        w,h,d,turn,pitch,roll)
    }
    model(0,1.558,0,.153,.102,.105)
    model(0,1.599,-.01,a<0?.247:.221,.097,.129,0,.034*a)
    model(0,1.677,-.007,.102,.146,.094,-.17)
    model(0,1.819,.018,.114,.152,.118,.074)
    model(0,1.755,.075,.08,.083,.073)
    model(0,1.821,.137,.025,.048,.033,-.31)
    model(0,1.895,-.012,.12,.099,.125,-.19)
    for(const b of [-1,1]){
      model(.111*b,1.815,.013,.024,.044,.031)
      model(.048*b,1.859,.121,.046,.014,.017,0,.12*b)
      model(.074*b,1.632,.099,.031,.088,.022,0,-.63*b)
    }
    if(a>0)model(0,1.955,.038,.113,.055,.084,.2,-.18)
    else model(0,1.723,.112,.084,.062,.047,.16)
  }
}
{
// Rigets midte: four separate chairs on a graphic wool rug. The end
// chairs are pulled slightly out of line, leaving a view of the low table.
const z0=-3.6, pile=.052
const chairs=[[1,.62,-P/2-.23],[-1,-.43,P/2-.19],[-.13,1.08,P-.11],[.13,-1.08,-.11]]
const wool=paint(880,740,c=>{
  c.fillStyle='#14141b';c.fillRect(0,0,880,740)
  c.strokeStyle='#4b4140';c.lineWidth=3;c.strokeRect(5,5,870,730)
  c.save();c.translate(440,370);c.scale(200,200)
  const ivory='#f3e8d1'
  function bar(x,z,w,d,a=0,color=ivory){
    c.save();c.translate(x,z);c.rotate(a)
    c.fillStyle=color;c.fillRect(-w/2,-d/2,w,d);c.restore()
  }
  // Broken combs around an asymmetric pinwheel of short weft blocks.
  for(const s of [-1,1]){
    for(let i=-6;i<=6;i++)
      bar(2*s,i*.253,i%3?.29:.328,.126)
    for(let i=-6;i<=6;i++)
      bar(i*.268,1.685*s,.147,i%4?.23:.275)
    for(let i=0;i<10;i++){
      const a=i*.314+.055*s
      bar(s*1.52*Math.cos(a),s*1.22*Math.sin(a),i%3?.374:.52,.171,a+.32)
    }
    for(let i=0;i<6;i++){
      const a=i*P/6+.19
      bar(s*.894*Math.cos(a),s*.706*Math.sin(a),.34,.154,a-.42,i===3&&s<0?'#c73c34':ivory)
    }
  }
  bar(.038,.03,.62,.48,-.17,'#b8242a')
  // Imprint the feet and soft shadows directly into the weave. Canvas
  // down is hall +Z on the horizontal plane.
  function shade(x,z,w,d){
    c.save();c.translate(x,z);c.scale(w,d)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'#090406bb');g.addColorStop(.52,'#09040662');g.addColorStop(1,'#09040600')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  shade(0,0,.68,.94)
  for(const s of [-1,1])for(const t of [-1,1])shade(.302*s,.51*t,.107,.107)
  for(const [x,z,r] of chairs){
    c.save();c.translate(x,z);c.rotate(-r);shade(0,0,.61,.58)
    for(const s of [-1,1]){
      shade(.31*s,.292,.092,.092);shade(.264*s,-.257,.092,.092)
    }
    c.restore()
  }
  c.restore()
  for(let i=0;i<740;i+=2){
    c.fillStyle=i%6?'#00000012':'#ebd7b613';c.fillRect(0,i,880,1)
  }
})
wool.anisotropy=8
box(0x201c1b,0,.04,z0,4.4,.02,3.7)
face(new T.MeshStandardMaterial({map:wool,roughness:1}),0,pile,z0,4.4,3.7,0,-P/2)

// Pale oak slab, recessed apron and four square legs.
const ash=panelFinish(0xe4c090,.45)
box(ash,0,pile+.493,z0,.74,.046,1.16)
for(const s of [-1,1]){
  box(ash,.302*s,pile+.438,z0,.03,.068,1.014)
  box(ash,0,pile+.438,z0+.51*s,.604,.068,.03)
  for(const t of [-1,1])box(ash,.302*s,pile+.235,z0+.51*t,.052,.47,.052)
}

// One instanced chair. Loft closed sections through the seat, rolled
// upholstered shell and bent oak rails; tint the seams in vertex colours.
const chair=new T.BufferGeometry(),pos=[],rgb=[],idx=[]
function loft(n,sections,at){
  const start=pos.length/3
  for(const [j,section] of sections.entries())for(let i=0;i<n;i++){
    const [x,y,z,tone]=at(section,i,2*P*i/n)
    pos.push(x,y,z);rgb.push(...new T.Color(tone).toArray())
    if(j){
      const a=start+(j-1)*n+i,b=start+(j-1)*n+(i+1)%n
      idx.push(a,b,b+n,a,b+n,a+n)
    }
  }
  const end=start+n*(sections.length-1)
  for(let i=1;i<n-1;i++)
    idx.push(start,start+i+1,start+i,end,end+i,end+i+1)
}
const wood=0xc99763,light=0xe3b983,ink=0x141b29
const soft=v=>Math.sign(v)*Math.abs(v)**.72
loft(16,[
  [.261,.944,0x96673f],[.302,.97,wood],[.306,.94,0x0b1019],
  [.325,.996,ink],[.404,1,0x202838],[.428,.946,ink],[.439,.765,0x1d2534]
],([y,r,m],i,t)=>[.31*r*soft(Math.sin(t)),y,.026+.304*r*soft(Math.cos(t)),m])
const roll=[
  [.287,0,ink],[.33,.06,0x101421],[.368,.85,0x1f2737],[.37,.933,0x131926],
  [.36,.985,0x283345],[.335,1,0x242d3e],[.299,.981,ink],[.283,.928,0x101520],
  [.269,.835,0x212b3c],[.236,.13,0x0e121f]
]
loft(roll.length,Array.from({length:17},(_,i)=>(i-8)*.215),(a,i)=>{
  const [r,h,m]=roll[i],u=Math.cos(a)
  return [r*Math.sin(a),.307+h*(.337+.158*u),-.912*r*u-.014*h,m]
})
// Transverse rails carry the cushion out to the legs at its rounded corners.
for(const [z,w] of [[.254,.306],[-.191,.247]])
  loft(8,[-w,w],(x,i,t)=>[x,.277-.024*soft(Math.sin(t)),z+.022*soft(Math.cos(t)),wood])
for(const s of [-1,1]){
  // Front leg curves into the armpiece; the rear stile joins the shell.
  const rail=([x,y,z,r,b,m],i,t)=>[
    s*x+r*Math.sin(t),y+r*Math.cos(t)*Math.sin(b),z+r*Math.cos(t)*Math.cos(b),m
  ]
  loft(8,[
    [.31,0,.292,.017,0,0x95623d],[.297,.291,.253,.026,0,wood],
    [.322,.546,.246,.021,.12,wood],[.325,.585,.241,.024,.49,wood],
    [.328,.605,.221,.026,1.12,light],[.328,.612,.194,.026,P/2,light],
    [.329,.622,.092,.024,P/2,wood],[.321,.632,.006,.023,P/2,wood]
  ],rail)
  loft(8,[
    [.264,0,-.257,.017,0,0x95623d],[.238,.28,-.189,.026,0,wood],
    [.244,.336,-.188,.024,0,light]
  ],rail)
}
chair.setAttribute('position',new T.Float32BufferAttribute(pos,3))
chair.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
chair.setIndex(idx);chair.computeVertexNormals()
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
for(const [x,z,r] of chairs)obj(chair,finish,x,pile,z0+z,1,1,1,r)
}
// The upper galleries have a solid floor returning across each end.
for(const a of [-1,1]){
  box(ashlar,0,6.795,a*4.89,53,.28,4.15)
  box(fillet,0,6.951,a*4.89,53,.04,4.15)
  const X=a<0?-17.5:22.2
  // Continuous soffit under the foyer, flush with the aisle vault crowns.
  const end=a*26.5
  box(ashlar,(end+X)/2,6.77,0,Math.abs(end-X),.31,5.7)
  for(const [y,h,w,m] of [[6.66,.15,.57,lime],[6.81,.12,.72,ashlar],[6.93,.11,.77,fillet],
    [7.985,.14,.67,ashlar],[8.11,.105,.79,0x514435],[9.8,.21,.58,ashlar]])
    box(m,X,y,0,w,h,5.52)
  box(ashlar,X,7.46,0,.62,1,.68)
  cyl(ashlar,X,8.94,0,.18,1.58,.143)
  for(const y of [8.26,9.61])box(ashlar,X,y,0,.49,.18,.49)
  for(const b of [-1,1]){
    box(0x454239,X,7.45,b*1.52,.23,.96,2.35)
    for(let j=-5;j<=5;j++)box(cream,X-a*.185,7.45,b*1.52+j*.229,.16,.96,.059)
    for(let j=-2;j<=2;j++)box(cream,X-a*.185,7.45+j*.226,b*1.52,.16,.063,2.36)
  }
}
// The carved diaper in the lunettes is low white relief, not glazing.
const lattice=paint(768,384,c=>{
  c.fillStyle='#eeeae4';c.fillRect(0,0,768,384)
  for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
    c.save();c.translate(i*96+(j%2)*48,j*48);c.rotate(P/4)
    for(const [k,col] of [[2,'#b5aea2'],[-1,'#fffefa']]){
      c.strokeStyle=col;c.lineWidth=4;c.strokeRect(k-32,-32,64,64)
      for(let n=0;n<4;n++){
        c.rotate(P/2);c.beginPath();c.ellipse(k,14,6,12,0,0,2*P);c.stroke()
      }
    }
    c.restore()
  }
})
lattice.anisotropy=8
const relief=new T.MeshStandardMaterial({map:lattice})
const fanPlaster=new T.MeshStandardMaterial({map:lattice,emissiveMap:lattice,emissive:0xb8b8b2})
const daylight=new T.MeshBasicMaterial({color:0xf5f9ff,toneMapped:false})
const windowLight=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,128,c=>{
  const g=c.createRadialGradient(131,43,16,128,60,150)
  for(const [p,col] of [[0,'#ffffff'],[.7,'#f7faff'],[1,'#d7dce1']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,256,128)
})})
const fan=new T.CircleGeometry(1,40,0,P)
const shell=head(2.16,1.85,.32,.38,2.04)
const teal=0x19526a, piping=0x39687a, honey=0xa16a3d
for(const x of [-38,-30,-24,-18,-6,0,6,12,18,24,29.5]){
  obj(shell,lime,x,4.43,6.385,1,1,1)
  obj(fan,x< -26.5?relief:fanPlaster,x,4.43,6.719,2.16,1.85,1,P)
  if(x>=-26.5){
    // Close the recess above the lunette and carry the impost down
    // both cheeks. The plaster returns stop short of the oak cap.
    box(lime,x,6.54,6.656,4.96,.21,.36)
    for(const a of [-1,1]){
      const u=x+a*2.32
      for(const [y,h,d] of [[4.22,.056,.38],[4.36,.205,.35],[4.492,.048,.395]])
        box(white,u,y,6.578,.34,h,d)
    }
  }
  face(x< -26.5?daylight:windowLight,x,3.305,6.724,4.33,2.33,P)
  for(const a of [-1,1]){
    const u=x+a*2.32
    box(lime,u,3.09,6.605,.32,2.72,.34)
    box(white,x+a*2.135,3.28,6.64,.081,2.39,.22)
    box(cream,x+a*.721,3.28,6.656,.055,2.35,.094)
    box(panelOak,u,.89,6.66,.35,1.72,.42)
    for(const y of [.12,1.63,1.74])box(edge,u,y,6.646,.43,.095,.428)
  }
  for(const [y,w,h,d] of [[2.153,4.41,.055,.26],[3.77,4.36,.051,.14],[4.36,4.42,.19,.29],
    [4.222,4.47,.062,.36],[4.492,4.51,.055,.34]])
    box(white,x,y,6.64,w,h,d)
  if(x< -26.5||windowPlaces.some(([u])=>Math.abs(u-x)<.3))continue
  // Paired back pads, single seat, scrolled wooden arms. The existing
  // furniture exclusion covers the complete bench including both arms.
  box(panelOak,x,.42,5.88,3.19,.25,.89)
  box(honey,x,.538,5.87,3.23,.055,.92)
  box(teal,x,.652,5.84,2.95,.187,.846)
  box(piping,x,.694,5.413,2.935,.016,.017)
  for(const a of [-1,1]){
    const u=x+1.53*a
    box(teal,x+a*.738,1.055,6.17,1.459,.74,.223,0,.116)
    orb(teal,x+a*.738,1.39,6.199,.725,.099,.108,0,.116)
    box(honey,u,.69,5.89,.154,.72,.92)
    box(panelOak,u,.99,5.89,.19,.102,.946)
    box(panelOak,u,1.119,6.05,.18,.11,.616,0,-.405)
    obj(shapes.vandreArm??=new T.CylinderGeometry(.077,.077,.216,16),honey,u,1.018,5.46,1,1,1,0,0,P/2)
    for(const b of [-1,1]){
      box(edge,u,.207,5.89+b*.353,.138,.35,.15)
      box(honey,u,.099,5.89+b*.353,.177,.09,.19)
    }
  }
  shadow(x,5.8,4.8,2,.048)
}
// Q-pict-stair-oblique / Q-pict-stair-head. The stone courses and
// panelled dado turn back into each window seat under the springing.
for(const [x,w] of windowResponds){
  const z=(revealFront+6.53)/2,d=6.53-revealFront
  box(bayPlaster,x,3.226,z,w,2.216,d)
  box(cream,x,1.964,z,w,.36,d)
  box(panelOak,x,.935,z,w,1.38,d)
  for(const [m,y,h,t] of [
    [fillet,.099,.141,.057],[carved,.192,.056,.063],[ashlar,.243,.047,.034],
    [walnut,.296,.071,.016],[edge,.346,.033,.031],[edge,1.569,.059,.022],
    [panelOak,1.65,.105,.044],[honey,1.726,.05,.058],[edge,1.776,.05,.04],
    [white,2.153,.035,.027],[fillet,4.321,.052,.027],[ashlar,4.386,.08,.063],
    [carved,4.54,.236,.045],[fillet,4.679,.055,.062],[ashlar,4.746,.085,.091]
  ])box(m,x,y,z,w+2*t,h,d+2*t)
  // Recessed fields on the face and both deep cheeks.
  for(const [m,h,t,b] of [[walnut,1.042,.016,0],[edge,1,.024,.044],[panelOak,.931,.031,.104]]){
    box(m,x,.938,revealFront,w-.19-b,h,2*t)
    for(const a of [-1,1])box(m,x+a*w/2,.938,z,2*t,h,d-.26-b)
  }
  box(fillet,x,4.54,revealFront-.05,w-.09,.206,.025)
  box(ashlar,x,4.54,revealFront-.068,w-.161,.158,.024)
  shadow(x,5.41,w+1.04,3.27,.048)
}
{
  // End boards run out into a rolled hand rest. One profile serves
  // both hands; rotate about Y for the opposite side of the table.
  const s=new T.Shape()
  s.moveTo(.04,.31);s.lineTo(.9,.31);s.lineTo(.9,1.33)
  s.bezierCurveTo(.79,1.35,.76,1.09,.437,1.076)
  s.lineTo(.04,1.076);s.lineTo(.04,.31)
  const arm=new T.ExtrudeGeometry(s,{depth:.106,bevelSegments:2,bevelSize:.014,bevelThickness:.014})
  const roll=new T.CylinderGeometry(1,1,1,16)
  for(const [x,r] of windowPlaces){
    if(x===18)continue // Five reading places share the wider desk below.
    for(const a of [-1,1]){
      const u=x+a*(r-1.465),z=5.604
      box(panelOak,u+a*.456,.396,z,.854,.204,1.573)
      box(honey,u+a*.456,.51,z,.889,.049,1.578)
      box(teal,u+a*.399,.611,z,.773,.169,1.31)
      box(piping,u+.009*a,.652,z,.018,.02,1.31)
      for(const b of [-1,1]){
        const v=z+b*.333,end=z+b*.731
        box(teal,u+a*.745,1.052,v,.281,.824,.65,0,0,-a*.111)
        orb(teal,u+a*.789,1.432,v,.141,.099,.324)
        box(piping,u+a*.643,1.381,v,.016,.018,.635)
        obj(arm,panelOak,u,0,end-a*.053,1,1,1,a>0?0:P)
        // The blue cloth returns inside the raised oak frame. Keep
        // the scroll and top rail proud of the upholstered panel.
        box(edge,u+a*.479,.789,end,.674,.472,.143)
        box(teal,u+a*.479,.789,end,.621,.424,.151)
        box(honey,u+a*.237,1.071,end,.444,.052,.161)
        obj(roll,honey,u+a*.051,1.01,end,.084,.162,.084,0,P/2)
        obj(roll,edge,u+a*.051,1.01,end,.047,.17,.047,0,P/2)
        for(const t of [.128,.812]){
          box(edge,u+a*t,.193,end,.127,.326,.128)
          box(honey,u+a*t,.093,end,.161,.072,.162)
        }
      }
      shadow(u+.456*a,z,1.668,2.49,.051)
    }
    const z=5.52
    box(panelOak,x,.809,z,.88,.056,.88)
    box(honey,x,.776,z,.895,.019,.895)
    box(edge,x,.722,z,.78,.098,.78)
    box(panelOak,x,.25,z,.727,.036,.727)
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*.355,v=z+b*.355
      box(honey,u,.356,v,.06,.65,.06)
      box(edge,u,.286,v,.075,.05,.075)
      box(walnut,u,.074,v,.069,.086,.069)
    }
    shadow(x,z,1.61,1.61,.05)
  }
}
// Recessed portrait surrounds and the pale two-leaf joinery seen behind
// Grundloven. All trim stays within the wall zone behind the exhibits.
const niche=head(1.02,1.01,.22,.21,1.38)
{
// R-plan-94618610: a last hall bay to z=-52, then a separate square
// ceiling field before the chamber. The shared doorway axis and finishes
// are inferred from R-landing2, F-vand and R-audience3.
const start=-26.5, cross=chamberPortal, end=-42.5
slab(end,start,-7,7)
for(const a of [-1,1]){
  wall(-34.5,a*7,16,6.53)
  for(const [x,w] of [[-30,7],[-38,9]])face(mosaic,x,.035,a*5.28,w,.172,0,-P/2)
}
portalWall(end,7,6.53)
face(mosaic,-41.72,.036,0,10.39,.172,P/2,-P/2)
box(cream,-34.5,6.59,0,16,.16,14)

// The last vaulted bay belongs to the hall. The portal is one bay
// behind the shaft, leaving four metres of level floor to the stair.
obj(vault,vaultPlaster,-30,4.76,0,3.5,1.71,7)
// Grey transverse band and dark checked borders at the high landing.
box(0x696759,-26.5,.034,0,1.1,.004,7.8)
for(const u of [-27.05,-25.95])face(mosaic,u,.038,0,7.95,.172,P/2,-P/2)

// Stepped coving, framed plaster panels and a pendant rose.
for(const a of [-1,1]){
  for(const [y,h,t,m] of [[5.86,.08,.08,ashlar],[5.98,.17,.13,white],
    [6.12,.11,.23,cream],[6.26,.17,.34,lime],[6.42,.15,.46,white]]){
    box(m,-38,y,a*(6.85-t/2),8.65,h,t)
    box(m,-38+a*(4.28-t/2),y,0,t,h,13.7)
  }
  for(const [r,h,w,m] of [[3.41,6.45,.09,ashlar],[3.32,6.42,.105,white],
    [3.14,6.47,.05,lime]]){
    box(m,-38+a*r,h,0,w,.14,2*r+w)
    box(m,-38,h,a*r,2*r-w,.14,w)
  }
}
for(const [r,y,m] of [[.91,6.48,white],[.74,6.44,ashlar],[.68,6.4,cream],[.32,6.36,white]])
  cyl(m,-38,y,0,r,.067,r,48)
for(let i=0;i<16;i++){
  const t=i*P/8
  orb(white,-38+.47*Math.sin(t),6.36,.47*Math.cos(t),.063,.055,.15,t)
}
basket(-38,0,4.58,6.33)
basket(-30,0,4.58,6.47)

// Interpret the hall's pale mouldings and dark joinery at both thresholds.
// Turn a half-round plaster bead with a recessed step around each lunette.
// Radius runs from the opening to the shoulder; negative Y faces the lobby.
const lobbyHood=new T.LatheGeometry([
  [1.021,-.352],[1.021,-.383],[1.039,-.398],[1.062,-.397],
  [1.081,-.374],[1.138,-.374],[1.154,-.389],[1.19,-.389],[1.208,-.352]
].map(([r,y])=>new T.Vector2(r,y)),32,-P/2,P)

// Inset borders follow the floor and the existing slope into the chamber.
// Keep below the height of the adjacent terrazzo bands / sill caps.
for(const [x,y,pitch] of [[cross-.29,.03,0],[-43,.016,.03]]){
  for(const a of [-1,1]){
    const dx=a*.15, h=y+dx*Math.tan(pitch)
    box(blackMarble,x+dx,h,0,.059,.006,3.24,0,0,pitch)
    box(brass,x+dx,h+.002,0,.012,.004,3.21,0,0,pitch)
    box(blackMarble,x,y,a*1.6,.24,.006,.04,0,0,pitch)
  }
}

// Matching pairs of folded-back oak leaves, brass pulls and raised panels.
for(const [x,inward] of [[cross,-1],[end,1]]){
  const u=x+inward*1.14
  for(const a of [-1,1]){
    // Carry the return to the deep oak lining at the chamber end.
    box(walnut,x+inward*.2,2,a*1.85,.4,4,.32)
    box(edge,x+inward*.41,2,a*1.85,.065,4,.23)
    box(brass,x+inward*.45,2,a*1.765,.023,4,.026)
    // Stop the flutes at a stepped foot and a diamond-cut corner block.
    // The casing stays behind the existing brass bead on the jamb.
    const stile=a*1.898
    for(const [y,h,w,d,m] of [[.107,.154,.221,.46,walnut],[.32,.272,.19,.451,oak],
      [.475,.052,.22,.46,edge],[3.668,.064,.21,.458,edge],
      [3.845,.29,.219,.451,oak],[3.983,.034,.222,.46,walnut]])
      box(m,x+inward*(d-.032),y,stile,.064,h,w)
    for(const offset of [-.055,0,.055])
      box(walnut,x+inward*.444,2.067,stile+offset,.008,3.116,.021)
    box(walnut,x+inward*.453,3.841,stile,.01,.132,.132,0,P/4)
    box(edge,x+inward*.457,3.841,stile,.008,.095,.095,0,P/4)
    box(oak,u,1.995,a*1.64,1.61,3.88,.113)
    for(const [y,h] of [[.63,.88],[1.56,.68],[2.98,1.86]]){
      box(edge,u,y,a*1.575,1.33,h,.055)
      box(walnut,u,y,a*1.541,1.23,h-.095,.029)
      box(oak,u,y,a*1.521,1.17,h-.165,.028)
    }
    // Blackened straps seat on the flat rails between the raised panels.
    const hinge=u-inward*.795
    for(const y of [1.145,1.975]){
      box(iron,hinge+inward*.213,y,a*1.575,.426,.053,.022)
      box(iron,hinge+inward*.432,y,a*1.574,.086,.086,.024,0,0,P/4)
      cyl(brass,hinge,y,a*1.57,.026,.13)
      for(const d of [.094,.432])
        box(brass,hinge+inward*d,y,a*1.56,.024,.024,.012,0,0,P/4)
    }
    const pull=u+inward*.71
    box(iron,pull,1.19,a*1.571,.109,.409,.032)
    for(const y of [.987,1.393])
      box(iron,pull,y,a*1.57,.078,.078,.03,0,0,P/4)
    box(brass,pull,1.19,a*1.554,.086,.36,.058)
    cyl(brass,pull,1.19,a*1.41,.026,.26)
    for(const y of [1.06,1.32])box(brass,pull,y,a*1.47,.042,.044,.16)
    shadow(u,a*1.64,2.62,.75,.044)
    // Carved lunettes either side of the door, with paired wall lights.
    const z=a*4.24
    obj(niche,lime,x+inward*.15,3.56,z,1,1,1,inward*P/2)
    obj(fan,relief,x+inward*.22,3.56,z,1.02,1.01,1,inward*P/2)
    face(relief,x+inward*.22,2.7,z,2.04,1.72,inward*P/2)
    obj(lobbyHood,white,x,3.56,z,1,1,1,inward*P/2,-P/2)
    box(ashlar,x+inward*.305,1.839,z,.186,.059,2.52)
    box(white,x+inward*.314,1.886,z,.201,.06,2.57)
    for(const b of [-1,1]){
      const cheek=z+b*1.13
      for(const offset of [-.079,.041])
        box(white,x+inward*.371,2.714,cheek+b*offset,.04,1.604,.035)
      box(ashlar,x+inward*.312,3.486,cheek,.174,.046,.258)
      box(white,x+inward*.317,3.54,cheek,.203,.068,.302)
    }
    for(const b of [-1,1]){
      box(lime,x+inward*.255,2.7,z+b*1.13,.21,1.72,.22)
      box(brass,x+inward*.48,2.58,z+b*.14,.055,.047,.34)
      cyl(brass,x+inward*.48,2.68,z+b*.28,.076,.19,.107)
      orb(glow,x+inward*.48,2.89,z+b*.28,.119,.205,.119)
    }
    orb(brass,x+inward*.33,2.58,z,.17,.255,.16)
  }
  for(const [y,h,w,d,m] of [[4.08,.16,4.12,.48,walnut],[4.2,.09,4.27,.53,edge],
    [4.54,.59,4.04,.34,oak],[4.88,.11,4.24,.46,walnut],[5,.13,4.44,.55,marble]])
    box(m,x+inward*d/2,y,0,d,h,w)
}
plaque('FOLKETINGSSALEN',end+.35,4.54,0,3.36,P/2)
plaque('VANDREHALLEN',cross-.35,4.54,0,3.36,-P/2)

// The chamber's rear lining is at z=-62. Finish the deep reveal to its
// carpet with a gently falling sill, clear of the chamber's own jambs.
for(const a of [-1,1]){
  box(oak,-43,2,a*1.85,1,4,.32)
  for(const x of [-42.68,-43.27])box(edge,x,2,a*1.68,.055,4,.048)
}
box(oak,-43,4.12,0,1,.24,3.69)
box(walnut,-43,-.11,0,1,.21,3.5)
box(marble,-43,.001,0,1,.03,3.41,0,0,.03)
for(const x of [-43.46,-42.54])box(brass,x,.018+.03*(x+43),0,.05,.005,3.39)
box(walnut,-44,-.06,0,1,.1,3.5)
}
for(const x of [-38,-30,-9.6,9.6,-6,29.5]){
  const dz=x===-9.6?2.02:0 // back of the recessed gallery niche
  const portrait=Math.abs(x)===9.6
  obj(niche,lime,x,2.7,-6.84+dz,1,1,1)
  for(const a of [-1,1])box(lime,x+a*1.13,1.36,-6.735+dz,.22,2.69,.21)
  if(portrait){
    face(relief,x,1.95,-6.74+dz,2.06,1.5)
    obj(fan,relief,x,2.7,-6.74+dz,1.026,1.026,1)
    continue
  }
  box(walnut,x,1.484,-6.755,2.08,2.91,.145)
  for(const a of [-1,1]){
    const u=x+a*.496
    box(0xe4ddca,u,1.46,-6.657,.979,2.836,.052)
    for(const [y,h] of [[.57,.79],[1.38,.63],[2.25,.91]]){
      box(0xafa998,u,y,-6.621,.774,h,.024)
      box(cream,u,y,-6.601,.737,h-.041,.022)
      box(y>2?0x524940:0xd9d3c5,u,y,-6.584,.657,h-.129,.016)
    }
    box(brass,x+a*.09,1.165,-6.573,.066,.213,.061)
    orb(brass,x+a*.09,1.188,-6.509,.048,.048,.063)
  }
  box(cream,x,2.921,-6.66,2.08,.121,.154)
}
for(let j=-2;j<=2;j++){
  const x=-17.5+j*2.52
  box(brass,x,3.34,-4.05,2.29,2.69,.2)
  face('art'+(j+2),x,3.34,-3.93,2.09,2.48)
}
plaque('GALLERI',-17.5,5.85,-4.05,2.73)
// Læsesalen is an interpretation within the existing hall bays. Narrow
// cases of matched bindings, with the oak and blue seats of the hall.
const readingPaper=(()=>{
const newsprint=paint(600,800,c=>{
  const ink='#222933',red='#8a2330'
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(text,x,y,size,width,color=ink){
    c.fillStyle=color;c.font=`bold ${size}px Georgia,serif`
    c.textAlign='center';c.fillText(text,x,y,width)
  }
  rect('#f6f1df',0,0,600,800)
  line('K Ø B E N H A V N     •     S L O T S H O L M E N',300,29,14,546,red)
  line('Borgbladet',300,112,102,550)
  rect(ink,23,127,554,5)
  rect(ink,23,136,554,1)
  line('Tinget åbner igen',300,198,66,562)
  line('Den første tirsdag i oktober begynder et nyt folketingsår',300,230,21,555,red)
  // Two-colour cut of the tower, roofline and canal.
  rect('#adc1c1',25,248,550,220)
  rect('#759594',25,468,550,51)
  for(const a of [-1,1]){
    c.save();c.translate(300,468);c.scale(a,1)
    rect('#657579',30,-88,245,88)
    rect(ink,30,-90,245,23)
    for(let i=0;i<13;i++)for(let j=0;j<3;j++)
      rect('#f7ecd5',49+i*18,-58+j*20,7,12)
    rect(ink,0,-116,45,116)
    rect(ink,0,-135,29,20)
    rect(ink,0,-169,13,35)
    for(let i=0;i<6;i++)rect(ink,0,-182+i*10,3+i*5,10)
    rect('#eadbbc',10,-103,10,26)
    rect('#eadbbc',27,-103,10,26)
    for(let i=0;i<17;i++)rect(i%2?ink:'#e9e4ce',(i*43)%206,5+i*2.35,20+(i*17)%47,2)
    c.restore()
  }
  rect(ink,298,266,4,43)
  c.fillStyle='#b8c2b9';c.beginPath();c.arc(300,452,21,P,2*P);c.fill()
  rect('#b8c2b9',279,452,42,16)
  const copy=[
    ['Åbningsdagen','Når bladene skifter farve, begynder et nyt år på Christiansborg. I salen tager medlemmerne plads for at høre statsministerens tale.'],
    ['Fra talerstolen','I sin åbningstale fortæller statsministeren om rigets tilstand og om de opgaver, regeringen vil tage fat på i det kommende år.'],
    ['På tryk','Efter mødet kan man læse hele talen i Folketingstidende. Her finder man også de taler, som medlemmerne holder under åbningsdebatten.']
  ]
  for(let i=0;i<3;i++){
    const [title,text]=copy[i],x=26+i*187
    line(title,x+86,557,24,172)
    c.font='17px Georgia,serif';c.textAlign='left'
    let row='',y=583
    for(const word of text.split(' ')){
      if(c.measureText(row+word).width>173){c.fillText(row,x,y);row='';y+=20}
      row+=word+' '
    }
    c.fillText(row,x,y)
  }
  rect(red,24,778,552,3)
  const fold=c.createLinearGradient(0,387,0,418)
  fold.addColorStop(0,'#0000');fold.addColorStop(.4,'#27130234')
  fold.addColorStop(.45,'#fff6');fold.addColorStop(1,'#fff0')
  rect(fold,0,387,600,31)
})
newsprint.anisotropy=8
const paper=new T.MeshStandardMaterial({map:newsprint,roughness:1})

// One indexed mesh and one sheet of bindings for all five cases. A
// gathering of five shares the tooling, but each volume has its own
// shoulders, depth and head.
const bindings=paint(1024,1024,c=>{
  const cloth=['#6c2e26','#294448','#926044','#493838','#303a50','#584c30','#76383a','#3e5040']
  c.textAlign='center'
  for(let i=0;i<16;i++)for(let n=0;n<5;n++){
    c.save();c.translate(i%4*256+n*51,Math.floor(i/4)*256)
    c.fillStyle=cloth[i%8];c.fillRect(0,0,51,256)
    c.fillStyle=i%3?'#301e1a':'#521724';c.fillRect(2,42,47,63)
    c.fillStyle='#edca82';c.font='bold 9px Georgia,serif'
    c.fillText(i<8?'RIGSDAGS':'FOLKETINGS',26,62,43)
    c.fillText('TIDENDE',26,74,43)
    c.font='bold 13px Georgia,serif'
    c.fillText((i<8?1900:1955)+i*4,26,94)
    c.fillText(['I','II','III','IV','V'][n],26,141)
    for(const y of [12,38,103,166,224,242]){
      c.fillStyle='#22130692';c.fillRect(0,y,51,5)
      c.fillStyle='#e3ba70';c.fillRect(0,y,51,2)
    }
    const roll=c.createLinearGradient(0,0,51,0)
    for(const [p,col] of [[0,'#000b'],[.19,'#fff2'],[.46,'#fff0'],[.88,'#0003'],[1,'#000e']])roll.addColorStop(p,col)
    c.fillStyle=roll;c.fillRect(0,0,51,256);c.restore()
  }
  c.fillStyle='#c9ac78';c.fillRect(0,253,16,6)
})
const pos=[],uv=[],idx=[]
function row(x,y,k,r,start){
  const h=.318+.103*r[start]
  for(let n=0;n<5;n++){
    const left=x+(n-2.5)*.073,right=left+.072
    const top=y+h+.012*r[start+n+1],front=-5.69+.043*r[start+n+2],back=front-.26
    const u=(k%4*256+n*51+1)/1024,v=1-(Math.floor(k/4)*256+2)/1024
    function quad(a,b,c,d,s,t,w=0,l=0){
      const o=pos.length/3
      pos.push(...a,...b,...c,...d);idx.push(o,o+1,o+2,o,o+2,o+3)
      uv.push(s,t-l,s+w,t-l,s+w,t,s,t)
    }
    quad([left,y,front],[right,y,front],[right,top,front],[left,top,front],u,v,49/1024,252/1024)
    quad([left,top,front],[right,top,front],[right,top,back],[left,top,back],.008,.75)
    for(const side of [-1,1]){
      const a=side<0?back:front,b=side<0?front:back,X=side<0?left:right
      quad([X,y,a],[X,y,b],[X,top,b],[X,top,a],u+.036,v-.69)
    }
  }
}
for(let j=-2;j<=2;j++){
  const x=17.5+j*2.52
  box(walnut,x,2.41,-6.43,2.52,4.8,.72)
  box(panelOak,x,.43,-5.89,2.49,.78,.46)
  for(const a of [-1,0,1]){
    const u=x+a*.8
    box(walnut,u,.436,-5.652,.718,.581,.042)
    box(panelOak,u,.436,-5.626,.665,.521,.042)
    box(brass,u,.584,-5.596,.118,.043,.027)
    box(walnut,u,.584,-5.578,.076,.022,.015)
  }
  for(const y of [.119,.822,4.73])box(panelOak,x,y,-6,2.52,.125,.9)
  for(const a of [-1,1]){
    box(panelOak,x+a*1.216,2.774,-5.846,.088,3.83,.568)
    box(honey,x+a*1.216,2.774,-5.557,.046,3.82,.014)
    box(edge,x+a*.4,2.774,-5.86,.049,3.83,.564)
  }
  for(let k=0;k<7;k++){
    const y=.8845+.54*k
    if(k){
      if(j===0&&k===2){
        for(const a of [-1,1])box(edge,x+a*.8,y-.03,-5.86,.78,.06,.592)
      }else box(edge,x,y-.03,-5.86,2.43,.06,.592)
    }
    // Preserve 8 x 14 x 2 samples per case, including the news bay.
    const r=Array.from({length:32},()=>rand())
    for(let a=0;a<6;a++){
      if(j===0&&(k===1||k===2)&&(a===2||a===3))continue
      const u=x+.8*(Math.floor(a/2)-1)+(a%2?.1825:-.1825)
      row(u,y,(k*5+(j+2)*7+a)%16,r,5*a)
    }
  }
}
const books=new T.BufferGeometry()
books.setAttribute('position',new T.Float32BufferAttribute(pos,3))
books.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
books.setIndex(idx);books.computeVertexNormals()
obj(books,new T.MeshStandardMaterial({map:bindings}),0,0,0,1,1,1)

// The stop looks east at the middle bay. Face the current issue out
// on a raked board, above its retaining ledge and below the name rail.
const tilt=-.29
box(panelOak,17.5,2.333,-5.83,.75,.22,.38)
plaque('LÆSESALEN',17.5,2.333,-5.637,.727)
box(walnut,17.5,1.836,-5.84,.687,.792,.084,0,tilt)
box(honey,17.5,1.848,-5.795,.633,.748,.016,0,tilt)
box(cream,17.5,1.851,-5.777,.522,.696,.018,0,tilt)
face(paper,17.5,1.854,-5.766,.522,.696,0,tilt)
box(edge,17.5,1.475,-5.757,.742,.101,.334)
box(brass,17.5,1.539,-5.62,.686,.034,.021)
return paper
})()
// Plan 10 locates the end of the hall at +14 m. Carry the groined
// aisles, cross gallery and terrazzo one more bay beyond the landing.
slab(26.5,32.5,-7,7)
box(cream,29.5,10.1,0,6,.2,14)
box(lime,29.5,6.77,0,6,.31,5.5)
for(const a of [-1,1]){
  wall(29.5,7*a,6,10)
  box(ashlar,29.5,6.795,a*4.89,6,.28,4.15)
  box(fillet,29.5,6.951,a*4.89,6,.04,4.15)
  face(mosaic,29.5,.035,5.28*a,6,.172,0,-P/2)
}
face(mosaic,31.7,.036,0,10.39,.172,P/2,-P/2)

// The anteroom is an interpretation, borrowing the hall's carved
// lunettes and upholstered benches and the chamber's pale joinery.
{
 const mid=37.5,plaster=0xe6e1d7
 slab(32.5,42.5,-4.8,4.8)
 portalWall(42.49,4.8,6.48)
 box(plaster,mid,6.6,0,10,.24,9.6)
 for(const a of [-1,1]){
  wall(mid,a*4.8,10,6.48)
  box(walnut,42.49,2,a*1.825,.54,4,.25)
  box(oak,42.18,2,a*1.83,.1,4,.22)
  box(brass,42.115,2,a*1.76,.033,4,.026)
  // Recessed plaster ceiling with a stepped cornice and gilt bead.
  for(const [y,h,r,m] of [[5.84,.09,.31,ashlar],[5.97,.14,.4,lime],
   [6.07,.05,.46,brass],[6.19,.2,.53,plaster],[6.35,.15,.7,lime]]){
   box(m,mid,y,a*(4.8-r/2),10,h,r)
   box(m,mid+a*(5-r/2),y,0,r,h,9.6)
  }
  box(lime,mid+a*1.55,6.41,0,.19,.18,8.52)
  box(lime,mid,6.41,a*1.44,8.95,.18,.19)
  for(const j of [-1,1])box(ashlar,mid+a*1.55,6.306,j*1.44,.36,.06,.36,P/4)
  face(mosaic,mid,.036,a*3.23,7.19,.172,0,-P/2)
  face(mosaic,mid+a*3.51,.037,0,6.3,.172,P/2,-P/2)
  // Fanlight over paired oak leaves, three raised panels on each.
  const r=a>0?P:0
  obj(shell,lime,mid,3.45,a*4.32,.66,.84,.76,r+P)
  obj(fan,relief,mid,3.45,a*4.602,1.43,1.56,1,r)
  box(walnut,mid,1.74,a*4.49,2.89,3.42,.22)
  for(const b of [-1,1]){
   const u=mid+b*.665
   box(oak,u,1.72,a*4.353,1.305,3.32,.07)
   for(const [y,h] of [[.62,.86],[1.49,.62],[2.55,1.24]]){
    box(edge,u,y,a*4.31,1.087,h,.048)
    box(honey,u,y,a*4.28,.986,h-.11,.04)
    box(oak,u,y,a*4.254,.911,h-.19,.031)
   }
   box(brass,mid+b*.125,1.17,a*4.224,.073,.27,.055)
   orb(brass,mid+b*.125,1.205,a*4.15,.064,.067,.067)
   box(plaster,mid+b*1.51,1.76,a*4.465,.235,3.52,.38)
   if(a===b)continue
   // Settle, turned legs and brass studs.
   const x=mid+3*b
   box(walnut,x,.405,a*4.03,2.38,.22,.835)
   box(teal,x,.586,a*4.01,2.29,.185,.816)
   box(piping,x,.61,a*3.597,2.28,.018,.024)
   box(teal,x,1.037,a*4.32,2.23,.84,.205,0,a*.12)
   for(let j=-4;j<=4;j++)orb(brass,x+j*.229,.41,a*3.605,.021,.021,.013)
   for(const k of [-1,1]){
    box(honey,x+k*1.127,.701,a*4,.118,.63,.74)
    box(oak,x+k*1.127,1.018,a*4,.164,.085,.82)
    for(const z of [3.725,4.312]){
     cyl(walnut,x+k*1.063,.177,a*z,.049,.299,.082)
     cyl(brass,x+k*1.063,.09,a*z,.065,.067)
    }
   }
   shadow(x,a*4,3.36,1.91)
  }
  box(lime,mid,3.46,a*4.383,3.32,.133,.485)
 }
 box(walnut,42.44,4.09,0,.56,.18,4.12)
 for(const y of [4.23,4.99,5.12])box(marble,42.35,y,0,.62,.125,4.4)
 plaque('LANDSTINGSSALEN',42.12,4.61,0,3.45,-P/2)
 plaque('VANDREHALLEN',32.86,4.61,0,3.45,P/2)
 for(const x of [32.5,42.5])box(brass,x,.035,0,.088,.012,3.4)
 // Inlaid compass rose under the bronze basket, drawn as one floor tile.
 const rose=paint(512,512,c=>{
  c.translate(256,256)
  for(const [r,m] of [[256,'#c3b9ab'],[246,'#713931'],[229,'#eadfc3'],[220,'#375451'],[208,'#d7cdb5']]){
   c.fillStyle=m;c.beginPath();c.arc(0,0,r,0,2*P);c.fill()
  }
  for(let i=0;i<16;i++){
   for(const k of [-1,1]){
    c.fillStyle=k<0?'#713931':'#b68352';c.beginPath()
    c.moveTo(0,0);c.lineTo(17*k,-85);c.lineTo(0,i%2?-139:-204);c.fill()
   }
   c.rotate(P/8)
  }
 })
 obj(new T.CircleGeometry(1,64),new T.MeshStandardMaterial({map:rose}),mid,.038,0,1.22,1.22,1,0,-P/2)
 basket(mid,0,4.65,6.48)
 {
  // Folketinget, Statsministerportrætter: these sixteen were shown outside
  // Landstingssalen. This fit to the inferred foyer is interpretive. The
  // side leaves and both open thresholds remain on the original axes.
  const wash=paint(512,896,c=>{
   const g=c.createLinearGradient(0,0,0,896)
   g.addColorStop(0,'#c7beb0');g.addColorStop(.21,'#eeeae1')
   g.addColorStop(.73,'#fffdf7');g.addColorStop(1,'#e1d8ca')
   c.fillStyle=g;c.fillRect(0,0,512,896)
   // Painted brick through limewash; a rose and sage tendril above the oak.
   for(let j=0;j<52;j++)for(let i=-1;i<13;i++){
    const x=i*42+(j%2)*21,y=j*16
    c.fillStyle='#86766410';c.fillRect(x,y,41,1.3);c.fillRect(x,y,1,16)
    c.fillStyle='#ffffff38';c.fillRect(x,y+1.3,40,1)
   }
   c.fillStyle='#e4d7bf';c.fillRect(0,834,512,62)
   c.strokeStyle='#756454';c.lineWidth=1.3
   for(let j=0;j<8;j++){
    c.save();c.translate(j*64+32,864)
    for(let k=0;k<2;k++){
     c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(32,-46,47,18,19,12)
     c.bezierCurveTo(11,10,14,-4,22,1);c.stroke()
     for(const [x,y,a] of [[7,-22,-.7],[19,-13,.8],[5,11,-.85]]){
      c.beginPath();c.ellipse(x,y,8,2.4,a,0,2*P);c.fillStyle='#89917c';c.fill();c.stroke()
     }
     c.rotate(P)
    }
    for(let k=0;k<6;k++){
     c.rotate(P/3);c.beginPath();c.ellipse(6,0,5,3.8,0,0,2*P)
     c.fillStyle='#bb8478';c.fill();c.stroke()
    }
    c.restore()
   }
  })
  wash.anisotropy=4
  const plasterwork=new T.MeshStandardMaterial({map:wash})
  // Coat only the room face of each wing. All depths below are offsets
  // from its centre line towards the viewer.
  function field(u,v,r,w){
   const s=Math.sin(r),c=Math.cos(r)
   box(lime,u+s*.2,3.496,v+c*.2,w,4.608,.14,r)
   face(plasterwork,u+s*.272,3.496,v+c*.272,w,4.608,r)
   for(const [m,y,h,d] of [[panelOak,1.166,.074,.309],[edge,1.218,.026,.325],
    [lime,1.512,.035,.311],[ashlar,1.538,.016,.29]]){
    // Stop the applied courses 10 mm inside each plaster return.
    box(m,u+s*(d-.065),y,v+c*(d-.065),w-.02,h,.13,r)
   }
  }
  for(const a of [-1,1]){
   field(32.5,a*3.24,P/2,2.57)
   field(42.49,a*3.24,-P/2,2.57)
   for(const b of [-1,1]){
    const x=mid+b*3.18
    field(x,a*4.8,a>0?P:0,3.1)
    if(a<0&&b<0)continue
    box(brass,x,3.85,a*4.48,.142,.42,.12)
    box(brass,x,3.75,a*4.31,.052,.054,.35)
    cyl(brass,x,3.86,a*4.15,.058,.24,.036)
    cyl(brass,x,4,a*4.15,.07,.094,.132)
    orb(glow,x,4.165,a*4.15,.135,.178,.135)
   }
  }

  // Two shallow small-pane light panels suggest the photographed window
  // recesses around Thorning-Schmidt, without cutting the existing wall.
  const proverb=paint(512,96,c=>{
   c.fillStyle='#e6d9bf';c.fillRect(0,0,512,96)
   c.strokeStyle='#967860';c.lineWidth=3;c.strokeRect(4,4,504,88)
   c.textAlign='center';c.font='28px Georgia, serif';c.fillStyle='#594634'
   c.fillText('GERNING VIL HAVE TID, MEN',256,40)
   c.fillText('TID VIL OGSAA HAVE GERNING',256,73)
  })
  face(new T.MeshStandardMaterial({map:proverb}),34.5,1.36,-4.515,1.18,.228)
  box(panelOak,34.5,.63,-4.562,1.52,1.02,.16)
  box(walnut,34.5,.635,-4.477,1.33,.8,.034)
  box(panelOak,34.5,.635,-4.445,1.26,.738,.058)
  for(const a of [-1,1]){
   const u=34.5+1.038*a,v=-4.225
   box(panelOak,u,2.805,-4.48,.621,3.29,.109)
   face(windowLight,u,2.86,-4.416,.556,3.075)
   for(const j of [-1,0,1])box(white,u+j*.274,2.86,-4.385,.029,3.12,.06)
   for(let j=0;j<=9;j++)box(white,u,1.32+j*.342,-4.382,.57,j===6?.056:.023,.052)
   box(panelOak,u,1.276,-4.392,.654,.07,.205)
   // White busts on tall veined plinths, within the old settle footprint.
   for(const [y,h,w] of [[.132,.204,.407],[.26,.052,.37],[.883,1.194,.335],[1.505,.05,.36]])
    box(marble,u,y,v,w,h,w)
   cyl(white,u,1.552,v,.105,.05,.093)
   cyl(white,u,1.628,v,.072,.126,.118)
   orb(white,u,1.755,v,.222,.125,.129,-a*.21,0,a*.134)
   orb(white,u,1.865,v,.084,.144,.084)
   orb(white,u,2.008,v,.104,.15,.113)
   orb(white,u-a*.025,1.996,v+.11,.021,.039,.028,-a*.2,.2)
   orb(white,u,2.081,v-.022,.115,.098,.116)
   for(let j=-2;j<=2;j++)orb(white,u+.041*j,2.122-.012*j*j,v+.041,.04,.05,.05)
   if(a>0)for(let j=0;j<3;j++)orb(white,u,1.69+.043*j,v,.153+j*.021,.081,.132,0,0,-.34)
   shadow(u,v,.85,.66)
  }

  // The grey curved counter turns towards the Buhl / Stauning corner.
  // Its two bands stay inside the opposite former bench exclusion.
  for(let j=0;j<10;j++){
   const r=.07+.085*j
   for(const [y,h,d,m] of [[.127,.18,0,fillet],[.679,.93,0,ashlar],
    [.505,.059,.009,fillet],[.875,.059,.009,fillet],[1.155,.044,.023,fillet]]){
    const radius=2.28+d
    box(m,39.96+radius*Math.sin(r),y,6.08-radius*Math.cos(r),.221,h,.388,-r)
   }
  }

  // Two static meshes: mitred rails with a dark rebate, sloping gilded
  // face and raised sight edge; and one set of UVs for art and labels.
  const rails=[],colours=[],prints=[],coords=[]
  const gold=0xe6b767,silver=0xe1dacf,champagne=0xe3caa3
  function hang(order,u,v,r,w,h,trim=.056,finish=gold){
   const i=order-1,s=Math.sin(r),c=Math.cos(r),base=1.755
   const point=(x,y,d)=>[u+c*x+s*d,y,v-s*x+c*d]
   const rect=(width,height,y,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(
    ([a,b])=>point(a*width/2,y+b*height/2,d))
   const [U,,V]=point(0,0,.316)
   pmFrames.push({i,x:41-V,z:U-18.5,nx:-c,nz:s,width:w,top:base+h})
   const colour=new T.Color(finish)
   // Profiles run from wall, across the mitre, down to the canvas.
   const profile=trim?[[0,.273],[0,.345,.36],[.12,.353,1.3],[.21,.34,.64],
    [.3,.34,.29],[.72,.317,.99],[.85,.327,1.37],[1,.324,.74],[1,.31,.22]]:
    [[0,.273],[0,.316,.48]]
   let prev
   for(const [inset,d,k] of profile){
    const edge=rect(w-2*inset*trim,h-2*inset*trim,base+h/2,d)
    if(prev)for(let a=0;a<4;a++){
     const b=(a+1)%4
     for(const p of [prev[a],prev[b],edge[b],prev[a],edge[b],edge[a]]){
      rails.push(...p);colours.push(colour.r*k,colour.g*k,colour.b*k)
     }
    }
    prev=edge
   }
   function print(points,x,y,width,height){
    for(const k of [0,1,2,0,2,3]){
     prints.push(...points[k])
     coords.push((i%4*256+x+(k===1||k===2?width:0))/1024,
      1-((i>>2)*384+y+(k<2?height:0))/1536)
    }
   }
   print(rect(w-2*trim,h-2*trim,base+h/2,.316),9,7,238,298)
   const label=Math.min(.836,w-.026)
   box(walnut,u+s*.287,1.643,v+c*.287,label,.171,.035,r)
   print(rect(label-.014,.156,1.643,.306),5,319,246,57)
  }

  // Catalogue numbers are Folketinget's caption order, not a floor plan.
  // The 2018 installation has a single unframed canvas on the pier,
  // Fogh to the left of the side passage and Nyrup by the long nave.
  hang(1,34.5,-4.8,0,1.06,1.26,0,0x89796a)
  hang(2,40.5,4.8,P,1.056,1.306,.068)
  hang(3,34.5,4.8,P,1.059,1.334,.082,champagne)
  // Schlüter through Baunsgaard share a photographed baseline and order.
  // Here the existing Vandrehallen portal splits their row. Kampmann
  // returns into the corner beside the first bust.
  hang(4,32.5,4.04,P/2,.711,1.008,.048)
  hang(5,32.5,3.235,P/2,.643,.786,.024,0x9b6242)
  hang(6,32.5,2.445,P/2,.686,.829,.047)
  hang(7,32.5,-2.445,P/2,.671,.745,.037,champagne)
  hang(8,32.5,-3.24,P/2,.731,.897,.039,silver)
  hang(9,32.5,-4.045,P/2,.69,.848,.043,champagne)
  // The positions of these five older works are conjectural.
  hang(10,39.75,-4.8,0,.779,.971,.052)
  hang(11,40.68,-4.8,0,.782,.958,.041,champagne)
  hang(13,41.61,-4.8,0,.766,.969)
  hang(12,42.49,-3.82,-P/2,.97,1.181,.065)
  hang(15,42.49,-2.66,-P/2,.947,1.178,.058)
  // Right of the Landstingssalen door, turning the corner to Fogh.
  hang(14,42.49,2.66,-P/2,.936,1.207)
  hang(16,42.49,3.82,-P/2,.975,1.176,.075,0xbe8d47)
  function batch(positions,attribute,values,size,material){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute(attribute,new T.Float32BufferAttribute(values,size))
   geo.computeVertexNormals()
   obj(geo,material,0,0,0,1,1,1)
  }
  batch(rails,'color',colours,3,new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.43}))
  batch(prints,'uv',coords,2,pmPrints)
 }

}

// Five window places on the existing desk footprint. The newspaper
// faces the seated reader (+v); the aisle sees the upholstered backs.
{
box(panelOak,18,.791,5.88,4.96,.078,1.25)
box(walnut,18,.732,5.88,4.91,.051,1.19)
for(const a of [-1,1]){
  const x=18+2.32*a
  for(const b of [-1,1]){
    const z=5.88+b*.46
    box(edge,x,.39,z,.14,.71,.14)
    box(walnut,x,.113,z,.166,.137,.166)
    box(honey,x,.638,z,.171,.051,.171)
  }
  box(panelOak,x,.21,5.88,.113,.108,.97)
  box(edge,18,.705,5.88+a*.556,4.77,.048,.048)
  const u=18+1.605*a
  cyl(brass,u,.858,6.226,.112,.053,.078)
  cyl(brass,u,1.061,6.226,.016,.372)
  orb(brass,u,1.235,6.226,.068,.059,.068)
  orb(teal,u,1.26,6.226,.239,.108,.187)
  orb(glow,u,1.218,6.226,.214,.075,.17)
  orb(brass,u,1.364,6.226,.032,.039,.032)
}
for(let j=-2;j<=2;j++){
  const x=18+j*1.01,z=j===1?4.827:4.936
  shadow(x,z,1.33,1.36,.051)
  box(walnut,x,.425,z,.571,.091,.532)
  box(teal,x,.497,z,.553,.096,.512)
  box(teal,x,.825,z-.243,.505,.425,.106,0,-.076)
  orb(teal,x,1.015,z-.26,.282,.088,.07)
  box(piping,x,.646,z-.287,.487,.014,.022)
  for(const a of [-1,1]){
    const u=x+a*.267
    box(edge,u,.537,z-.236,.052,.995,.058,0,-.063)
    box(edge,u,.366,z+.207,.051,.655,.053)
    box(honey,u,.698,z,.064,.046,.528)
    box(brass,u,.963,z-.296,.026,.026,.016)
    box(edge,u,.222,z,.033,.036,.444)
  }
  box(brass,x,.832,5.723,.848,.004,.801)
  box(leather,x,.835,5.723,.835,.005,.789)
  const t=P+(rand()-.5)*.116
  if(j===0||j===-2){
    box(cream,x,.844,5.72,.522,.012,.696,t)
    face(readingPaper,x,.851,5.72,.522,.696,t,-P/2)
  }else{
    for(let k=0;k<(j===2?3:1);k++){
      const y=.838+.052*k,u=x-.104+k*.01,a=t+.117*k
      box(k%2?walnut:teal,u,y+.025,5.76,.286,.05,.38,a)
      box(cream,u,y+.025,5.76,.29,.04,.366,a)
      box(brass,u,y+.051,5.76,.17,.003,.027,a)
    }
    box(cream,x+.208,.841,5.602,.199,.006,.278,t)
    box(honey,x+.247,.85,5.593,.009,.011,.182,-.287)
  }
}
shadow(18,5.62,7.8,2.69,.052)
}
}

function basket(x,z,y,H){
// The brass reflects bright windows above and the warm opals below.
// Share two small reflection maps across both heights of the hall.
function finishes(){
 function fill(c,g,stops){
  for(const [u,color] of stops)g.addColorStop(u,color)
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }
 const brass=paint(128,128,c=>{
  fill(c,c.createLinearGradient(51,0,77,128),[
   [0,'#61452c'],[.18,'#c39658'],[.24,'#fff2c1'],[.28,'#a47134'],
   [.39,'#463023'],[.45,'#78502a'],[.48,'#d59742'],[.51,'#462c1a'],
   [.59,'#754421'],[.72,'#e89b38'],[.77,'#fff3b9'],[.82,'#c27a2d'],[1,'#563721']
  ])
  fill(c,c.createLinearGradient(0,73,128,55),[
   [0,'#ffe9b100'],[.14,'#ffe9b100'],[.19,'#fff9deec'],[.24,'#ffecb100'],
   [.37,'#321a0f6b'],[.55,'#301a1000'],[.77,'#fff3bc00'],[.81,'#fff7d1cd'],[.88,'#fff3bc00']
  ])
 })
 const metal=color=>new T.MeshMatcapMaterial({matcap:brass,color,toneMapped:false})
 const opal=new T.MeshMatcapMaterial({vertexColors:true,toneMapped:false,matcap:paint(128,128,c=>{
  fill(c,c.createRadialGradient(64,68,0,64,64,64),[
   [0,'#ffffff'],[.62,'#fffef3'],[.84,'#fff5cd'],[.95,'#ffdf9e'],[1,'#edbb77']
  ])
  fill(c,c.createLinearGradient(0,58,128,70),[
   [0,'#fff0'],[.13,'#fff0'],[.18,'#fffd'],[.22,'#fff0'],[.84,'#fff0'],[.88,'#fffb'],[.9,'#fff0']
  ])
 })})
 return {bronze:metal(0xcab9ab),patina:metal(0x877967),gilt:metal(0xffffff),opal}
}
const {bronze,patina,gilt,opal}=basket.finish??=finishes()
// All profiles are in metres, relative to the main hoop.
function turned(key,m,profile,n=16){
 if(!shapes[key]){
  const g=shapes[key]=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  if(m.vertexColors){
   const colors=[]
   for(let i=0;i<=n;i++)for(const [,,c=0xffffff] of profile)new T.Color(c).toArray(colors,colors.length)
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
 }
 return (r=0,h=0,t=0,s=1)=>obj(shapes[key],m,x+r*Math.sin(t),y+h,z+r*Math.cos(t),s,s,s,t)
}
function curl(key,m,width,points,steps){
 const g=shapes[key]??=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([r,h,a=0])=>new T.Vector3(a,h,r))),steps,width,5)
 return (t,h=0,s=1)=>obj(g,m,x,y+h,z,s,s,s,t)
}
function hoop(r,h,w,m){
 const g=shapes['basketHoop'+w]??=new T.TorusGeometry(1,w,6,40)
 obj(g,m,x,y+h,z,r,r,r,0,P/2)
}
// Bellied opal, rolled lower lip and amber shadow under the socket.
const shade=turned('basketOpal',opal,[
 [0,-.235],[.055,-.232,0xfff6d5],[.068,-.226,0xffdda1],[.069,-.216],
 [.062,-.197],[.066,-.151],[.098,-.076],[.101,-.048],[.092,-.025,0xfff9df],
 [.073,-.009,0xf1ba71],[0,-.009,0xe7a953]
],16)
const cap=turned('basketCap',gilt,[
 [0,-.016],[.087,-.016],[.091,-.006],[.085,.003],[.066,.009],
 [.045,.034],[.048,.043],[.024,.052],[.012,.077],[0,.077]
],12)
function lamp(r,h,t,s){
 cap(r,h,t,s);shade(r,h,t,s)
}
// Keep the spindle between the crown and rose even in the low bays.
const drop=H-y,spindle=(drop+1.12)/2,scale=Math.min(1,(drop-1.44)/.48)
cyl(patina,x,y+(drop+1.04)/2,z,.019,drop-1.04)
turned('basketRose',bronze,[[0,-.19],[.04,-.18],[.056,-.12],[.043,-.09],[.13,-.045],[.16,-.036],[.16,0]])(0,drop)
const cage=curl('basketCage',bronze,.011,[[.016,-.24],[.085,-.125],[.14,-.045],[.11,0],[.14,.045],[.085,.125],[.016,.24]],12)
for(let i=0;i<6;i++)cage(i*P/3,spindle,scale)
for(const h of [spindle-.24*scale,spindle+.24*scale,1.28])orb(gilt,x,y+h,z,.042,.063,.042)
turned('basketCrown',bronze,[[0,1.01],[.074,1.04],[.088,1.09],[.15,1.14],[.145,1.19],[.07,1.23],[.025,1.3],[0,1.3]])()
hoop(.146,1.16,.085,gilt)
// The cast ribs flare into leaves at the rim, with light between them.
// Widen only across the bowl; the sweep lies entirely in the YZ plane.
function leaf(){
 const path=new T.CatmullRomCurve3([[.14,-.364],[.36,-.342],[.58,-.263],[.72,-.16],[.78,-.056]].map(([r,h])=>new T.Vector3(0,h,r)))
 const widths=[.021,.031,.023,.019,.027,.039,.034,.023,.045,.066,.049]
 const g=new T.TubeGeometry(path,widths.length-1,.017,6)
 const {position,normal}=g.attributes,v=new T.Vector3()
 for(let i=0;i<position.count;i++){
  const factor=widths[Math.floor(i/7)]/.017
  position.setX(i,position.getX(i)*factor)
  v.fromBufferAttribute(normal,i);v.x/=factor;v.normalize().toArray(normal.array,i*3)
 }
 return g
}
const rib=shapes.basketLeaf??=leaf()
hoop(.78,.089,.024,bronze);hoop(.78,-.056,.024,bronze)
hoop(.773,-.086,.014,gilt);hoop(.58,-.263,.024,gilt)
// Opposed scrolls run around the rim, meeting at the lower rail.
const volute=[[.78,.02,.036],[.774,.09,.11],[.76,.062,.18],[.76,-.008,.178],
 [.77,-.04,.125],[.78,-.005,.08],[.777,.04,.108],[.773,.019,.142]]
const scroll=curl('basketScroll',bronze,.011,[
 ...volute.map(([r,h,a])=>[r,h,-a]).reverse(),[.78,-.056],...volute
],28)
const stay=curl('basketStay',patina,.012,[[.082,1.1],[.39,.6],[.78,.09],[.884,.056],[.9,-.027],[.9,-.236]],10)
const crest=curl('basketCrest',bronze,.011,[
 [.78,.09],[.837,.16],[.901,.145],[.913,.078],[.85,.064],[.849,.113],[.88,.113]
],12)
for(let i=0;i<24;i++){
 const t=i*P/12
 obj(rib,gilt,x,y,z,1,1,1,t)
 if(i%2===0)scroll(t)
 if(i%3===0){
  stay(t);crest(t)
  orb(gilt,x+.39*Math.sin(t),y+.6,z+.39*Math.cos(t),.027,.049,.027)
  lamp(.9,-.3,t,1)
 }
}
// A second, smaller open basket hangs below the stepped waist.
turned('basketWaist',gilt,[
 [0,-.533],[.103,-.525],[.164,-.495],[.171,-.471],[.154,-.45],[.159,-.412],
 [.222,-.383],[.24,-.353],[.218,-.32],[.081,-.285],[.03,-.176],[0,-.176]
],24)()
hoop(.226,-.354,.05,bronze);hoop(.16,-.444,.085,bronze)
const bow=curl('basketBow',bronze,.012,[
 [.12,-.498],[.154,-.56],[.226,-.606],[.3,-.614],[.302,-.663,.033],[.291,-.7,.078]
],10)
hoop(.3,-.614,.05,gilt);hoop(.3,-.7,.05,gilt)
for(let i=0;i<12;i++){
 const t=i*P/6
 bow(t)
 obj(rib,gilt,x,y-.66,z,.385,.72,.385,t)
}
turned('basketFinial',gilt,[
 [0,-1.147],[.034,-1.118],[.032,-1.088],[.063,-1.054],[.053,-1.025],
 [.071,-.992],[.073,-.946],[.092,-.911],[.074,-.89],[.028,-.828],[.017,-.49],[0,-.49]
])()
const hook=curl('basketHook',gilt,.009,[[.3,-.694],[.312,-.738],[.312,-.792]],4)
for(let i=0;i<4;i++){
 const t=P/4+i*P/2
 hook(t);lamp(.312,-.839,t,.77)
}
let bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,y-.8,z);batch.scene.add(bulb)
}

for(let x of [-24,-18,-12,-6,0,6,12,18,24]){
  const low=x<=-18||x===24
  basket(x===-18?-19.5:x,0,low?4.65:6.35,low?6.615:10)
}

// Static daylight in the two end rooms. Use the floor plane's frame
// after rotation about X. Broaden the pool with distance from the glass,
// retaining a soft valley in the shadow of each pier.
function windowFloor(g,centres,glassZ,halfWidth,reach,shade){
 const p=g.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=-p.getY(i),d=Math.abs(z-glassZ)
  let pool=0
  for(const u of centres){
   const t=(x-u)/(halfWidth+.05*d)
   pool+=Math.exp(-t*t*(.55+.45*t*t))
  }
  rgb.push(...shade(x,z,d,pool*Math.exp(-d/reach)))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
// Keep the wall face shaded. Only the return turns towards the sky;
// the two rooms have opposite depth axes, and the barrel is rotated.
const wellPlaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
function windowReturn(g,front,back,lip,sky,flatUnderside=false){
 const {position:p,normal:n}=g.attributes,rgb=[]
 for(let i=0;i<p.count;i++){
  // At eye level the sill can be subpixel thin. Match the lip across
  // its underside so MSAA cannot extrapolate the gradient past black.
  const flat=flatUnderside&&n.getY(i)<-.99
  const t=flat?0:(p.getZ(i)-front)/(back-front)
  const k=flat||Math.abs(n.getZ(i))>.99?lip:lip+.44+(sky-lip-.44)*t
  rgb.push(k,k*(1.04+.08*t),k*(1.09+.21*t))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}

{
// Landstingssalen uses its own frame: z=-11 meets the lobby at hall x=42.5.
flush()
const landsting=new T.Group()
landsting.position.set(53.5,0,0)
landsting.rotation.y=P/2
interior.add(landsting)
batch.scene=landsting
const chalk=0xfaf9f4, pearl=0xe6e5df, recess=0xc6c5bd
face(parquet,0,.03,-3,15,16,0,-P/2)
let grainSeed=537
const noise=()=>((grainSeed=grainSeed*16807%2147483647)/2147483647)
const weave=paint(256,256,c=>{
 c.fillStyle='#876954';c.fillRect(0,0,256,256)
 for(let i=0;i<27000;i++){
  c.fillStyle=noise()<.5?'#402e232d':'#ebc49830'
  c.fillRect(noise()*256,noise()*256,1,2)
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  let x=16+i*64+(j%2)*32,y=32+j*64
  c.fillStyle='#624534';c.fillRect(x-4,y-2,8,5)
  c.fillStyle='#dfb985';c.fillRect(x-2,y-3,4,6);c.fillRect(x-3,y-1,6,2)
 }
})
weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(14,15);weave.anisotropy=8
// R-landsting1: the carpet is centred at z=-3; glass at z=5.8.
// Feather the whole banquet group into the existing leg shadows.
const arches=[-4.7,0,4.7]
const carpet=windowFloor(new T.PlaneGeometry(13.44,14.4,48,52),arches,8.8,1.43,5.6,(x,z,d,pool)=>{
 const row=T.MathUtils.clamp(Math.round((z+4.2)/2.78),0,3)
 const dx=(Math.abs(x)-3.96)/1.8,dz=(z+4.2-row*2.78)/1.32
 const open=1-.61*Math.exp(-(dx**4+dz**4))
 const fill=.23+.5*Math.exp(-d/7)
 return [open*(fill+.66*pool),open*(fill*1.1+1.05*pool),open*(fill*1.28+1.74*pool)]
})
obj(carpet,new T.MeshStandardMaterial({map:weave,roughness:1,vertexColors:true}),0,.038,-3,1,1,1,0,-P/2)
// Faceted still life after the wall hanging in the window-end photograph.
const floral=new T.MeshStandardMaterial({map:paint(864,1024,c=>{
 function shape(color,...pts){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fill()
 }
 function oval(color,x,y,w,h,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*P);c.fill()
 }
 const ivory='#f3dfb2',ink='#30334a',leaf='#336452',rose='#cb5045'
 for(let [i,color] of ['#dc9860','#ceb3aa','#857989','#a4522b','#dd8933','#c38171','#996c7d','#896581'].entries()){
  c.fillStyle=color;c.fillRect(i*108,0,108,1024)
 }
 shape('#516f8d',0,320,350,97,320,372,0,607)
 shape('#e8b99a',0,279,351,62,351,105,0,353)
 shape('#ae7463',0,638,864,592,864,1024,0,1024)
 shape('#353d67',0,638,864,571,864,612,0,653)
 shape('#e9b46b',632,642,864,614,864,689,632,682)
 oval('#704755',460,840,352,56,.14)
 oval('#c6bac3',383,787,298,54)
 oval(ink,383,784,263,38)
 for(let i=0;i<22;i++){
  let x=715+noise()*142,y=555-noise()*110
  oval([ink,'#eead34','#642e45','#ab4940'][i%4],x,y,25,23)
  oval(ivory,x-6,y-9,6,3,-.6)
 }
 for(let [x,y,a] of [[253,289,-.9],[531,233,.54],[493,313,.9],[313,393,-.65],[456,124,.2]]){
  oval(leaf,x,y,36,101,a);oval('#97a272',x+13,y,12,88,a)
 }
 shape('#b0bfc399',245,343,507,310,466,774,279,788)
 shape(leaf,295,270,331,262,453,779,423,781)
 shape('#8db477',468,192,486,188,336,770,309,776)
 shape('#de7673',270,366,293,360,337,783,301,778)
 for(let i=0;i<17;i++){
  let a=i*2.4,r=126-i*6
  oval([rose,'#ee8661','#cd594b','#f4ac69','#a73f38'][i%5],326+r*Math.cos(a),186+.66*r*Math.sin(a),54,81,a*.7)
 }
 shape('#eca65c',220,201,323,223,451,155,396,270,298,291)
 oval(ink,360,341,130,13,-.11)
 oval(ivory,360,335,126,5,-.11)
 shape(ivory,247,340,265,366,284,737)
 shape(ivory,480,338,497,325,459,755)
 oval('#dbbf98',625,790,84,12)
 shape(ivory,616,789,625,535,634,789)
 shape('#dfc7a380',562,236,686,218,663,512,624,562,583,503)
 shape(ivory,562,236,579,252,595,492)
 shape(ivory,663,227,685,218,651,450)
 oval('#945b36',624,495,39,14);oval(ivory,612,488,20,6)
 for(let i=0;i<46000;i++){
  c.fillStyle=noise()<.5?'#fff5d71a':'#36243719'
  c.fillRect(noise()*864,noise()*1024,2,4)
 }
}),roughness:1})

// The square end of R-plan-94618609-wide has three divisions on each
// elevation. Keep the existing 15 x 16 footprint and the Vandrehallen axis.
// R-landsting1 looks along +Z: gallery on +X, tapestry (R-landsting2) on -X.
box(pearl,0,9.7,-3,15,.2,16)
const relief=0xddd8ce, undercut=0xbcb6ac, clothPanel=0x3c393b
// The gallery photograph shows another hanging in the adjoining bay.
// A garden table against a window, composed in strips of flat colour.
const galleryArt=new T.MeshStandardMaterial({roughness:1,map:paint(768,768,c=>{
 const ink='#332c44',paper='#f2eada'
 for(const [i,tone] of ['#bf8156','#d7a35f','#7d7190','#553f62','#d0b38b','#e2c888'].entries()){
  c.fillStyle=tone;c.fillRect(i*128,0,128,768)
 }
 function polygon(tone,...points){
  c.fillStyle=tone;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
 }
 c.fillStyle=paper;c.fillRect(0,0,340,520)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=i*84,y=[0,68,337][j],h=[58,257,172][j]
  c.fillStyle=[ink,'#efca78','#806769','#60858a','#415054'][(i+2*j)%5]
  c.fillRect(x,y,74,h)
  if(j===1)polygon('#f0d7b4',x,y,x+74,y,x+74,y+78+i*25,x,y+34+i*25)
 }
 polygon(ink,0,561,619,393,768,506,768,768,0,768)
 polygon('#a05343',0,609,672,431,768,501,768,705,550,768,0,703)
 polygon('#cb8862',0,639,416,502,567,768,0,768)
 polygon('#e6ad82',617,60,768,35,768,477,657,411)
 polygon(ink,283,343,514,319,489,620,322,647)
 polygon('#719da2',301,355,490,332,464,597,344,624)
 polygon(paper,312,359,341,384,346,580)
 for(let i=0;i<5;i++){
  const x=185+i*102,y=[199,250,101,215,156][i]
  polygon('#334b37',x,y,x+9,y,444-i*19,598,430-i*19,575)
  polygon('#657142',x,y+41,x-43,y+8,x-65,y+21,x-11,y+68)
  polygon(i%2?'#b95948':paper,x-50,y-63,x-6,y-38,x+28,y-69,x+44,y-26,x+8,y+18,x-34,y+8)
 }
 polygon('#d3b6ad40',128,0,256,0,256,768,128,768)
})})
// Long ink studies hang between the fluted capitals over the end bays.
function wallStudy(glass){
 return new T.MeshStandardMaterial({roughness:1,map:paint(768,320,c=>{
  c.fillStyle='#f6f1e7';c.fillRect(0,0,768,320)
  c.strokeStyle='#393336'
  for(let i=0;i<3;i++){
   c.lineWidth=i?1.6:3;c.beginPath()
   c.moveTo(20,183+i*6);c.lineTo(360,169+i*9);c.lineTo(373+i*10,320)
   c.moveTo(456+i*15,320);c.bezierCurveTo(487,64+i*17,467,29+i*24,746,37+i*30)
   c.stroke()
  }
  c.translate(185,0)
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.beginPath()
   c.moveTo(0,277);c.lineTo(56,290);c.lineTo(0,290)
   c.moveTo(0,277);c.bezierCurveTo(4,187,-4,182,21,151)
   c.bezierCurveTo(glass?50:121,119,glass?42:81,73,glass?41:128,12)
   c.moveTo(0,181);c.quadraticCurveTo(56,138,glass?33:101,63)
   c.stroke();c.restore()
  }
 })})
}
// A raised scroll and its undercut in a single painted pass per moulding.
function scrollwork(c){
 for(const side of [-1,1])for(const [dy,color,width] of [[5,'#ada598',8],[0,'#fffdf7',7],[-4,'#d4cfc2',2]]){
  c.save();c.translate(80,48+dy);c.scale(side,1)
  c.lineWidth=width;c.strokeStyle=color;c.lineCap='round';c.beginPath()
  c.moveTo(0,27);c.bezierCurveTo(21,22,32,-40,63,-22)
  c.bezierCurveTo(87,-9,59,25,48,3);c.quadraticCurveTo(47,-10,59,-6)
  c.moveTo(0,18);c.bezierCurveTo(24,-7,7,-24,0,-31)
  c.moveTo(28,4);c.quadraticCurveTo(37,34,73,23)
  c.stroke();c.restore()
 }
}
const plasterScroll=new T.MeshStandardMaterial({map:paint(640,96,c=>{
 c.fillStyle='#ddd8ce';c.fillRect(0,0,640,96)
 for(let i=0;i<4;i++){scrollwork(c);c.translate(160,0)}
})})
plasterScroll.map.anisotropy=4
const galleryDoor=new T.MeshStandardMaterial({map:paint(256,640,c=>{
 c.fillStyle='#ebe8e0';c.fillRect(0,0,256,640)
 for(let i=0;i<4;i++){
  c.save();c.translate(128,320);c.rotate(i*P/2)
  c.translate(-80,i%2?-125:-307);scrollwork(c);c.restore()
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
  c.save();c.translate(128,320);c.scale(sx,sy)
  for(const tone of ['#bcb6ac','#fffdf7']){
   c.lineWidth=5;c.strokeStyle=tone;c.beginPath()
   c.moveTo(0,303);c.bezierCurveTo(208,308,22,141,108,58)
   c.quadraticCurveTo(120,50,123,0);c.stroke();c.translate(-4,-3)
  }
  c.restore()
 }
})})
const arc=new T.TorusGeometry(1,.027,6,36,P),hub=new T.CircleGeometry(.15,20,0,P)
const clock=new T.MeshBasicMaterial({map:paint(256,256,c=>{
 c.fillStyle='#48433e';c.fillRect(0,0,256,256)
 c.translate(128,128)
 c.fillStyle='#e2dbce';c.beginPath();c.arc(0,0,116,0,2*P);c.fill()
 c.fillStyle='#342e2b'
 for(let i=0;i<60;i++){
  c.rotate(P/30);c.fillRect(-1.5,-110,3,i%5?7:15)
 }
 c.rotate(.28);c.fillRect(-3,-93,6,103)
 c.rotate(2.16);c.fillRect(-4,-69,8,79)
})})
// Deep plaster barrels terminate at a second, smaller arch round the sash.
function head(width,rise,top,depth){
 const s=new T.Shape()
 s.moveTo(-2.5,0);s.lineTo(-width,0)
 s.absellipse(0,0,width,rise,P,0,true,0)
 s.lineTo(2.5,0);s.lineTo(2.5,top);s.lineTo(-2.5,top);s.closePath()
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:18})
}
const barrel=windowReturn(head(1.49/.94,2.1,4.59,.78),.78,0,.24,2.23)
const jamb=windowReturn(new T.BoxGeometry(),-.5,.5,.24,2.23)
const reveal=head(1.05/.94,1.05,4.59,.11),sash=0xa7a6a1
const archTrim=0x95928a,archField=0x817e77
const daylight=new T.MeshBasicMaterial({color:new T.Color().setScalar(1.65),map:paint(1536,768,c=>{
 const sky=c.createLinearGradient(0,0,0,768)
 sky.addColorStop(0,'#e1efff');sky.addColorStop(.71,'#fffefa');sky.addColorStop(1,'#e4f0ff')
 c.fillStyle=sky;c.fillRect(0,0,1536,768)
 // Suggest the distant blue roof and masonry visible below the transom in R1.
 for(let i=0;i<9;i++){
  const y=[544,507,494,561,607,601,609,583,552][i],x=i*172
  c.fillStyle='#bed0de';c.fillRect(x,y,172,80)
  c.fillStyle='#e2e8eb';c.fillRect(x,y+47,172,230)
  for(let k=0;k<6;k++){
   c.fillStyle='#d3e2ec';c.fillRect(x+5+k*28,y+23,15,20)
   c.fillStyle='#afc4d5';c.fillRect(x+7+k*28,y+25,11,16)
   for(let j=0;j<4;j++)c.fillRect(x+6+k*28,y+56+39*j,13,28)
  }
 }
})})
// Box the lightwell on all sides for oblique views from the perimeter aisle.
box(0xe2ecf4,0,4.75,7.36,20,9.7,.1)
face(daylight,0,4.75,7.29,20,9.7,P)
for(const s of [-1,1])box(0xe2ecf4,s*9.95,4.75,6.1,.12,9.7,2.55)
for(const y of [-.04,9.65])box(pearl,0,y,6.15,20,.1,2.55)
for(const x of arches){
 for(const [geo,z,m] of [[barrel,5.78,wellPlaster],[reveal,5.89,pearl]])
  obj(geo,m,x,5.01,z,.94,1,1,P)
 box(pearl,x,.53,5.445,4.7,1.06,.89)
 box(chalk,x,1.075,5.29,3.21,.084,1.16)
 for(const s of [-1,1]){
  obj(jamb,wellPlaster,x+s*1.92,3.035,5.39,.86,3.95,.78)
  box(pearl,x+s*1.7,3.035,5.835,1.3,3.95,.11)
  for(const [offset,w,d] of [[1.14,.11,.11],[1.24,.047,.18],[1.31,.06,.12]])
   box(relief,x+s*offset,3.04,5.755,w,3.96,d)
  box(chalk,x+s*1.52,3.02,5.35,.067,3.82,.8)
  for(const y of [1.32,4.86,5.01])
   box(chalk,x+s*1.53,y,5.33,.16,.09,.91)
  // Low shutter panels across the window apron.
  box(archTrim,x+s*.691,.568,4.969,1.32,.81,.079)
  box(archField,x+s*.691,.568,4.919,1.204,.693,.036)
 }
 for(const r of [1.14,1.24,1.31])obj(arc,relief,x,5.01,5.722,r,r,1)
 for(const r of [.38,.74])obj(arc,sash,x,5.01,5.82,r,r,.7)
 for(let j=1;j<8;j++){
  const a=j*P/8
  box(sash,x+.56*Math.cos(a),5.01+.56*Math.sin(a),5.829,1.12,.023,.04,0,0,a)
 }
 obj(hub,sash,x,5.01,5.8,1,1,1,P)
 for(let j=-1;j<=1;j++)box(sash,x+j*.56,3.055,5.801,j?.034:.114,3.91,.094)
 for(let j=0;j<=10;j++)
  box(sash,x,1.1+.391*j,5.782,2.265,j%5?.033:.107,.084)
 // Floral bosses fill the shoulders between the arch and entablature.
 for(const s of [-1,1])for(const [dx,y,r] of [[1.47,6.89,.144],[1.18,7.16,.12],[.82,7.32,.095],[1.58,6.43,.094]]){
  for(let j=0;j<6;j++){
   let a=j*P/3
   obj(sphere,archTrim,x+s*dx+r*Math.cos(a),y+r*Math.sin(a),4.97,r*.78,r*.33,.052,0,0,a)
  }
  orb(archTrim,x+s*dx,y,4.941,r*.47,r*.47,.055)
 }
}
for(const s of [-1,1])box(pearl,s*7.275,4.8,5.45,.45,9.6,.9)

// The axial piers face away from the sky, including their relief.
const pierTones=[relief,chalk,pearl],pierScroll=plasterScroll.clone()
pierScroll.color.setScalar(.29)
// Elevation frames: u is horizontal, v projects into the room.
for(const [x,z,r,L] of [[0,5,P,15],[0,-10.73,0,15],[-7.5,-3,P/2,16],[7.5,-3,-P/2,16]]){
 const door=r===0,windows=r===P,side=!windows&&!door
 const [relief,chalk,pearl]=windows?[archField,archTrim,archField]:pierTones
 const co=Math.cos(r),si=Math.sin(r)
 function b(m,u,y,v,w,h,d,a=0){
  box(m,x+u*co+v*si,y,z-u*si+v*co,w,h,d,r,0,a)
 }
 function panel(u,y,w,h,m=pearl,v=.035){
  b(undercut,u,y,v,w,h,.043)
  b(chalk,u,y,v+.021,w-.05,h-.05,.05)
  b(m,u,y,v+.051,w-.15,h-.15,.019)
 }
 function pier(u,w){
  b(relief,u,2.58,.077,w,5.16,.143)
  b(chalk,u,2.56,.151,w-.104,4.28,.071)
  b(pearl,u,2.56,.191,w-.28,4.04,.028)
  // Narrow vertical returns of the same scroll moulding around each shaft.
  if(!door)for(const edge of [u-w/2+.094,u+w/2-.094])
   for(let j=-2;j<=2;j++)
    obj(plane,windows?pierScroll:plasterScroll,x+edge*co+.19*si,2.56+j*.826,z-edge*si+.19*co,.826,.076,1,r,0,P/2)
  for(const s of [-1,1])b(chalk,u+s*(w/2-.157),2.56,.213,.036,4,.034)
  for(const [y,h,d] of [[.165,.33,.278],[.37,.085,.228],[4.735,.118,.24],[4.87,.128,.296],[5.01,.082,.318],[5.64,.129,.312],[5.78,.094,.28],[8.045,.159,.3],[8.18,.128,.314]])
   b(chalk,u,y,d/2,w+.096,h,d)
  b(relief,u,5.316,.108,w,.59,.22)
  b(chalk,u,5.333,.222,w-.136,.391,.046)
  b(pearl,u,6.89,.084,w-.065,2.14,.19)
  for(let i=-3;i<=3;i++)b(chalk,u+i*(w-.24)/6,6.86,.188,.052,1.94,.075)
  for(let i=-2;i<=2;i++)
   obj(sphere,chalk,x+(u+i*.125)*co+.222*si,7.928-.107*Math.cos(i*.77),z-(u+i*.125)*si+.222*co,.073,.193,.085,r,0,i*.32)
 }
 if(door){
  for(const s of [-1,1]){
   // The lobby walnut ends at hall x=42.76 (jamb) and 42.72 (head).
   // Butt the pale returns to it, measured from this wall at x=42.77.
   b(pearl,s*(7.5+roughHalf)/2,4.8,-.091,7.5-roughHalf,9.6,.2)
   b(chalk,s*1.87,2,.145,.34,4,.31)
   b(recess,s*1.9,2,.305,.145,3.92,.025)
   b(chalk,s*1.9,2,.32,.115,3.88,.025)
   for(const u of [3.15,5.93]){
    panel(s*u,2.59,2.11,4.23)
    panel(s*u,6.95,2.11,1.91)
   }
  }
  b(pearl,0,(9.6+roughHead)/2,-.093,2*roughHalf,9.6-roughHead,.205)
  b(chalk,0,4.18,.135,3.8,.36,.37)
  b(chalk,0,4.4,.15,4.1,.12,.57)
  b(chalk,0,4.924,.106,4.65,.564,.265)
  b(relief,0,5.206,.135,4.8,.109,.325)
  panel(0,6.621,3.92,2.59)
  for(const u of [-4.55,4.55])pier(u,.738)
 }
 if(windows)for(const u of [-7.05,-2.35,2.35,7.05])pier(u,Math.abs(u)>5?.69:1.28)
 if(side){
  const sign=Math.sign(x),end=sign*5.25
  // Real recess behind the left balustrade; the opposite bay has paired doors.
  if(x>0){
   b(pearl,-2.425,4.8,-.112,11.15,9.6,.224)
   b(pearl,7.675,4.8,-.112,.65,9.6,.224)
   b(pearl,end,1.22,-.112,4.2,2.44,.224)
   b(pearl,end,7.12,-.112,4.2,4.96,.224)
   b(0x484441,end,3.54,-1.69,4.34,2.3,.13)
   for(const s of [-1,1]){
    b(relief,end+s*2.15,3.54,-.84,.1,2.22,1.68)
    b(recess,end,3.54+s*1.14,-.84,4.2,.08,1.68)
   }
   for(let i=0;i<4;i++){
    const u=end+(i-1.5)*.995
    panel(u,1.24,.974,2.27)
    panel(u,1.27,.803,1.71,chalk,.102)
    face(galleryDoor,x-.167,1.27,z+u,.651,1.558,r)
    b(pearl,u,2.411,.145,.975,.19,.114)
    face(plasterScroll,x-.206,2.411,z+u,.947,.178,r)
    // Only the two outer leaves have handles; the middle two are blind.
    if(i===0||i===3){
     const hand=i===0?1:-1
     b(brass,u+hand*.379,1.154,.18,.044,.127,.066)
     b(brass,u+hand*.335,1.185,.222,.134,.027,.039)
    }
   }
   for(const h of [2.28,2.42,3.24,3.35])b(chalk,end,h,.076,4.23,.092,.244)
   for(let j=-16;j<=16;j++){
    const u=end+j*.127
    b(pearl,u,2.83,.078,j%8?.045:.123,.8,.101)
    if(j%8)for(const h of [2.61,2.91,3.08])
     orb(chalk,x-.078,h,z+u,.063,.078,.051)
   }
   // Stepped gallery front behind the turned railing, with six reading shades.
   b(undercut,end,3.112,-.73,4.14,1.336,.168)
   b(pearl,end,3.342,-.34,4.14,.051,.66)
   b(pearl,end,3.78,-.684,4.14,.074,.306)
   for(let j=0;j<6;j++){
    const u=end+(j-2.5)*.623
    b(relief,u,3.577,-.619,.548,.304,.062)
    b(brass,u,3.498,-.297,.021,.274,.021)
    orb(brass,x+.297,3.634,z+u,.083,.073,.092)
    b(0x484441,u,3.613,-.297,.201,.027,.153)
   }
  }else{
   b(pearl,0,4.8,-.112,16,9.6,.224)
   for(const s of [-1,1]){
    b(relief,end+s*1.102,2.48,.027,2.19,4.48,.05)
    panel(end+s*.409,1.214,.812,2.418)
    panel(end+s*.409,1.298,.593,1.888,chalk,.106)
    b(brass,end+s*.091,1.11,.187,.055,.134,.072)
   }
   b(chalk,end,2.434,.085,1.83,.094,.163)
  }
  for(const u of [-7.58,-2.65,2.65,7.58])pier(u,.746)
  const studyU=sign*5.115
  b(undercut,studyU,6.97,.039,3.76,1.743,.086)
  face(wallStudy(x>0),x-sign*.088,6.99,z+sign*studyU,3.734,1.718,r)
  for(const u of [-5.115,0,5.115]){
   const span=u===0?4.416:4.047
   for(let k=-2;k<=2;k++)
    face(plasterScroll,x-sign*.104,4.946,z+sign*(u+k*span/5),span/5,.168,r)
  }
  for(const u of [0,-5.15*sign]){
   const w=u===0?4.37:3.98
   panel(u,2.583,w,4.432,clothPanel)
   if(u===0)face(x>0?galleryArt:floral,x-sign*.107,2.583,z,w-.165,4.265,r)
   else b(0x504d4d,u,2.583,.106,.019,4.22,.027)
   if(x<0&&u===0){
    b(pearl,0,4.804,.195,w,.145,.145)
    obj(new T.CircleGeometry(.27,40),clock,x+.193,5.477,z,1,1,1,r)
   }
  }
  for(const [y,h,d] of [[4.83,.071,.192],[4.955,.126,.148],[5.089,.079,.221],[5.793,.115,.186],[5.897,.084,.257]])
   b(chalk,0,y,.024,L,h,d)
  for(let i=-7;i<=7;i++){
   if(x<0&&i===0)continue
   panel(i*1.036,5.444,.961,.52)
   for(const s of [-1,1])b(relief,i*1.036+s*.27,5.444,.113,.139,.139,.052,P/4)
  }
 }
 if(!windows)for(const [y,h,d] of [[.106,.196,.24],[.278,.095,.189],[.358,.058,.143]]){
  if(door)for(const s of [-1,1])b(chalk,s*4.68,y,.051,5.64,h,d)
  else b(chalk,0,y,.043,L,h,d)
 }
 for(const [y,h,d] of [[8.18,.107,.194],[8.29,.109,.33],[8.44,.158,.487],[8.65,.21,.682],[8.85,.137,.812],[8.986,.118,.95],[9.18,.272,1.094],[9.407,.186,1.255],[9.555,.102,1.357]])
  b(chalk,0,y,d/2,L,h,d)
}
// Plaster beams spring from the pier heads, bounding nine stepped coffers.
for(const s of [-1,1]){
 for(const [h,w] of [[.14,.892],[.265,.705],[.422,.595],[.459,.461]]){
  box(chalk,s*2.35,9.6-h/2,-3,w,h,14.58)
  box(chalk,0,9.6-h/2,-3+s*2.65,14.3,h,.86*w)
 }
}
for(const x of [-4.62,0,4.62])for(const z of [-8,-3,2]){
 const w=x===0?3.29:3.05,d=z===-3?3.89:3.37
 for(const s of [-1,1]){
  box(relief,x+s*w/2,9.534,z,.081,.132,d)
  box(relief,x,9.534,z+s*d/2,w+.073,.132,.081)
 }
}
// Four opaline bowls on long bronze drops in R-landsting1.
for(const x of [-2.47,2.47])for(const z of [-4.21,.01]){
 const bronze=0x73502d
 cyl(chalk,x,9.55,z,.38,.1,.414,32)
 cyl(bronze,x,7.99,z,.021,3.02)
 for(const y of [6.52,6.68,6.81])cyl(bronze,x,y,z,.089,.057,.084)
 for(let j=0;j<6;j++){
  const a=j*P/3
  box(bronze,x+.182*Math.sin(a),5.963,z+.182*Math.cos(a),.02,1.209,.02,a,-.305)
  orb(bronze,x+.364*Math.sin(a),5.391,z+.364*Math.cos(a),.042,.086,.042)
 }
 orb(glow,x,5.281,z,.372,.322,.372)
 cyl(bronze,x,5.343,z,.407,.132,.344,32)
 cyl(bronze,x,5.295,z,.43,.042,.43,32)
 orb(bronze,x,4.974,z,.071,.056,.071)
}
const bounce=new T.PointLight(0xfff5e6,48,14)
bounce.position.set(0,5,-2);batch.scene.add(bounce)

// The tables in R-landsting1 are a temporary banquet fit-out. Use facing
// groups rather than parliamentary rows, leaving the full centre walk free.
{
const beech=0xb88a5a,top=.81
const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
// Closed sections, bottom to top. Share each profile across the entire room.
function sections(n,rows,point,caps='both'){
 const alpha=caps==='glass'
 const positions=[],colors=[],index=[],color=new T.Color()
 rows.forEach((row,j)=>{
  for(let i=0;i<n;i++){
   const [x,y,z,tone,shade=1,opacity=1]=point(row,i,2*P*i/n)
   positions.push(x,y,z)
   color.setHex(tone).multiplyScalar(shade)
   colors.push(color.r,color.g,color.b)
   if(alpha)colors.push(opacity)
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    index.push(a,b,a+n,b,b+n,a+n)
   }
  }
 })
 const last=n*(rows.length-1)
 if(caps==='cloth'){
  // Flat cap, open hem. A centre fan keeps the top normals even.
  positions.push(0,top,0);colors.push(...colors.slice(last*3,last*3+3))
  for(let i=0;i<n;i++)index.push(last+n,last+i,last+(i+1)%n)
 }else if(!alpha)for(let i=1;i<n-1;i++){
  if(caps==='both')index.push(0,i+1,i)
  index.push(last,last+i,last+i+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,alpha?4:3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
// A continuous drop bends over the tabletop. The surplus at each corner
// falls lower, opening into a pleat below the radius of the edge.
const edge=[]
for(let q=0;q<4;q++){
 const sx=q<2?1:-1,sz=q===0||q===3?1:-1
 for(let j=0;j<=6;j++){
  const a=q*P/2+j*P/12
  edge.push([sx*1.214,sz*.654,Math.sin(a),Math.cos(a),Math.sin(j*P/6)])
 }
 const n=q%2?26:14
 for(let j=1;j<n;j++){
  const k=1-2*j/n
  edge.push(q%2?[sx*1.214*k,sz*.654,0,sz,0]:[sx*1.214,sz*.654*k,sx,0,0])
 }
}
const cloth=sections(edge.length,[
 [.454,1,.04,.69],[.467,.97,.04,.84],[.65,.43,.037,.92],
 [.786,.05,.031,.96],[.805,0,.026,1],[top,0,.012,1]
],([y,t,r,light],i)=>{
 const [x,z,nx,nz,corner]=edge[i]
 const ripple=Math.sin(i*1.4+t*.6)+.52*Math.cos(i*.72-t)
 const pleat=corner*(.061+.027*Math.cos(corner*2*P))
 const d=r+t*(.011*ripple+pleat)
 return [x+nx*d,y+t*(.008*ripple-.123*corner),z+nz*d,0xe5e2de,light*(1+t*.13*ripple)]
},'cloth')
// Rounded, blue-grey upholstered pads; the back cups the sitter.
function cushion(rows,back){
 return sections(back?10:8,rows,([y,w,d,r,light],i)=>{
  // Fan the caps from the hollow of the curved back.
  if(back)i=(i+9)%10
  const side=i<(back?5:4)?1:-1,j=i%(back?5:4)
  const x=side*[w-r,w,w,w-r,0][j],z=side*[d,d-r,r-d,-d,-d][j]
  return [x,y,z+(back?-.221-.12*(y-.76)+.54*x*x:0),0x52606c,light]
 })
}
const pad=cushion([[.434,.209,.182,.02,.58],[.45,.228,.208,.034,.84],
 [.49,.228,.21,.036,.94],[.509,.208,.19,.026,1.08]],false)
const backrest=cushion([[.598,.195,.024,.016,.65],[.623,.224,.036,.026,.87],
 [.891,.229,.036,.021,1],[.919,.193,.022,.015,1.14]],true)
// The front stile turns into the arm rail in a single bend.
const arm=sections(4,[[.039,.204,-.06],[.578,.171,0],[.626,.151,.785],[.646,.103,P/2],[.646,-.193,P/2]],([y,z,a],i)=>{
 const v=i===0||i===3 ? .017 : -.017
 return [i<2?.017:-.017,y+v*Math.sin(a),z+v*Math.cos(a),beech,i===0||i===3?1.12:.84]
})
const china=new T.MeshStandardMaterial({vertexColors:true,roughness:.32})
const silver=new T.MeshStandardMaterial({color:0xb6b8b7,roughness:.26,metalness:.45})
function lathe(n,rows,caps){
 return sections(n,rows,([y,r,c],i,a)=>[r*Math.sin(a),y,r*Math.cos(a),c],caps)
}
const plate=lathe(16,[[0,.084,0x948979],[.018,.133,0xfffcf4],
 [.019,.12,0xfffdfb],[.009,.084,0xe9e6df]],'top')
const roll=lathe(8,[[-.091,.011,0x988878],[-.098,.023,0xf7f1e9],
 [.098,.023,0xfdf9f1],[.091,.011,0x988878]])
// Transparent bowls, with the tall windows picked up as narrow highlights.
// Keep the stems, rims and feet in the same instanced pass as the glass.
const crystal=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
function glass(rows){
 return sections(8,rows,([y,r,opacity],i,a)=>{
  const bright=i===1||i===5
  return [r*Math.sin(a),y,r*Math.cos(a),bright?0xfffdf6:0x546470,
   bright?1.6:1,Math.min(1,opacity*(bright?1.7:1))]
 },'glass')
}
const goblet=glass([[0,.035,.68],[.009,.004,.86],[.085,.004,.83],
 [.101,.034,.39],[.136,.045,.12],[.197,.038,.16],[.2,.037,.75],[.2,.034,.48]])
const tumbler=glass([[0,.032,.72],[.011,.033,.32],[.101,.037,.17],[.101,.034,.86]])
function place(x,z,a,offset){
 const sn=Math.sin(a),cs=Math.cos(a)
 function part(m,u,y,v,w,h,d,pitch=0){
  box(m,x+u*cs+v*sn,y,z-u*sn+v*cs,w,h,d,a,pitch)
 }
 shadow(x,z,1.14,1.03,.044)
 obj(pad,fabric,x,0,z,1,1,1,a)
 obj(backrest,fabric,x,0,z,1,1,1,a)
 for(const s of [-1,1]){
  const u=s*.246
  obj(arm,fabric,x+u*cs,0,z-u*sn,1,1,1,a)
  part(beech,u,.351,-.188,.034,.625,.038,.066)
  part(beech,u,.416,0,.035,.052,.39)
  part(beech,s*.223,.645,-.167,.04,.03,.03)
  part(0x513e2e,u+s*.018,.645,-.167,.004,.014,.014)
 }
 part(beech,0,.42,0,.49,.038,.372)
 const px=x+.49*sn,pz=z+.49*cs
 shadow(px,pz,.37,.37,top+.001)
 obj(plate,china,px,top,pz,1,1,1,a)
 obj(roll,fabric,px,top+.034,pz,1,1,1,a+.12*Math.sin(13*x+z),0,-P/2)
 // +u is the diner's left.
 for(const s of [-1,1])part(silver,s*.156,.814,.442,.014,.008,.123)
 part(silver,-.154,.816,.555,.019,.004,.106)
 part(silver,.156,.815,.514,.023,.005,.027)
 for(let j=-1;j<=1;j++)part(silver,.156+j*.009,.816,.55,.004,.004,.048)
 // Turn the glass groups inwards at the corners to clear the end settings.
 for(const [g,u,v,scale] of [[goblet,0,.746,1],[goblet,-.098,.683,.86],[tumbler,.098,.691,1]]){
  const gx=x+(offset+u)*cs+v*sn,gz=z-(offset+u)*sn+v*cs
  shadow(gx,gz,.128,.128,top+.001)
  obj(g,crystal,gx,top,gz,scale,scale,scale,a)
 }
}
// One small atlas for the folded number cards seen alongside the flowers.
const numbers=paint(1024,128,c=>{
 c.fillStyle='#eeeae1';c.fillRect(0,0,1024,128)
 c.fillStyle='#3d3a38';c.font='82px Georgia';c.textAlign='center'
 for(const [i,n] of [34,35,36,37,25,26,27,28].entries())c.fillText(String(n),64+i*128,93)
})
const corners=[],uv=[],faces=[]
function card(x,z,id){
 for(const sign of [-1,1]){
  const start=corners.length/3
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   corners.push(x+sign*(u-.5)*.136,top+.142*v,z+sign*(1-v)*.048)
   uv.push((id+.04+.92*u)/8,v)
  }
  faces.push(start,start+1,start+2,start,start+2,start+3)
 }
}
const bud=new T.IcosahedronGeometry(1,0)
for(const s of [-1,1])for(let row=0;row<4;row++){
 const x=s*3.96,z=-7.2+row*2.78
 shadow(x,z,4.84,2.77,.042)
 obj(cloth,fabric,x,0,z,1,1,1,row%2?P:0)
 box(beech,x,.782,z,2.44,.05,1.32)
 for(const a of [-1,1]){
  for(const k of [-1,1]){
   box(beech,x+a*1.121,.414,z+k*.56,.065,.75,.065)
   place(x+a*1.541,z+k*.336,-a*P/2,-a*k*.146)
  }
  for(const k of [-1,0,1])place(x+k*.745,z+a*.983,a<0?0:P,k?a*k*.137:-.124)
 }
 card(x-s*.291,z,row+(s>0?4:0))
 shadow(x,z,.225,.225,top+.001)
 obj(tumbler,crystal,x,top,z,1.55,1.85,1.55)
 for(let j=0;j<9;j++){
  const t=j*2.4+row,r=.012*j,h=1.135-.75*r
  const dx=Math.sin(t),dz=Math.cos(t),bx=x+r*dx,bz=z+r*dz
  box(0x506447,x+r*.5*dx,(h+.82)/2,z+r*.5*dz,.006,Math.hypot(h-.82,r),.006,t,Math.atan2(r,h-.82))
  obj(bud,0x52654d,bx,h-.05,bz,.021,.065,.012,t,.84)
  const flower=j%3===0?0x9d424e:0xf5ebce
  obj(bud,flower,bx,h,bz,.036,.031,.036,t)
  obj(bud,flower,bx+.017*dx,h+.018,bz+.017*dz,.023,.022,.024,t)
 }
}
const cards=new T.BufferGeometry()
cards.setAttribute('position',new T.Float32BufferAttribute(corners,3))
cards.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
cards.setIndex(faces);cards.computeVertexNormals()
obj(cards,new T.MeshStandardMaterial({map:numbers}),0,0,0,1,1,1)
}
flush()
batch.scene=interior
}

{
const parts={},cast=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.48})
for(const X of [-9.6,9.6]){
const Z=X<0?-4.15:-5.72,elder=X<0
shadow(X,Z,1.58,1.58,.034)
shadow(X,Z,1.13,1.13,.036)
box(blackMarble,X,.065,Z,.72,.07,.72)
square(marble,X,.128,Z,.71,.056,.61)
box(blackMarble,X,.167,Z,.593,.022,.593)
box(marble,X,.416,Z,.55,.476,.55)
square(marble,X,.68,Z,.57,.052,.68)
box(blackMarble,X,.728,Z,.69,.044,.69)
shadow(X,Z,.68,.68,.752)

// Centimetres above the cap. Build one indexed casting per portrait.
const pos=[],colors=[],indices=[],bronze=0x926744,wear=0xb28658,deep=0x4c4031,hair=0x655039
function vertex(x,y,z,tone){
let n=Math.sin(13*x+7*y+19*z),patch=Math.sin(x*.71+y*.42)*Math.cos(z*.8-y*.59)
let c=new T.Color(tone).lerp(new T.Color(0x44796c),Math.max(0,patch-.42)*.63).multiplyScalar(.96+.075*n+.045*patch)
pos.push(x,y,z);colors.push(c.r,c.g,c.b)
}
function stitch(start,n,rows){
for(let j=1;j<rows;j++)for(let i=0;i<n;i++){
let a=start+(j-1)*n+i,b=a-i+(i+1)%n
indices.push(a,b,a+n,b,b+n,a+n)
}}
function loft(tone,rows,model,n=48){
let start=pos.length/3
for(let [y,w,front,back] of rows)for(let i=0;i<n;i++){
let t=i*2*P/n,u=Math.sin(t),v=Math.cos(t),x=w*u,z=(front+back+(front-back)*v)/2
if(model&&v>0)z+=model(Math.abs(x),y)*v
vertex(x,y,z,tone)
}
stitch(start,n,rows.length)
}
// Tapered ridges for chisel strokes and recessed folds.
function stroke(tone,r,points){
let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),k=points.length*3,f=curve.computeFrenetFrames(k,false),start=pos.length/3
for(let j=0;j<=k;j++){
let p=curve.getPointAt(j/k),s=r*Math.pow(Math.sin(P*j/k),.48)
for(let i=0;i<7;i++){
let t=2*P*i/7,q=p.clone().addScaledVector(f.normals[j],s*Math.cos(t)).addScaledVector(f.binormals[j],s*Math.sin(t))
vertex(q.x,q.y,q.z,tone)
}}
stitch(start,7,k+1)
}
loft(deep,[[0,24,20,-20],[2,24,20,-20],[3,22,18,-18],[4,21,17,-17],[7,17,14,-14],[10,18,14,-14],[11,0,0,0]])
loft(bronze,[[8,16,13,-13],[11,23,17,-16],[18,33,19,-18],[24,40,18,-18],[28,41,17,-17],[32,39,16,-16],[36,34,15,-16],[40,24,14,-15],[45,16,12,-14],[48,14,10,-13],[49,0,0,0]])
loft(bronze,[[39,13,11,-14],[49,11,10,-13],[56,10,10,-12],[65,11,11,-13],[69,0,0,0]])
for(let s of [-1,1]){
const line=(c,r,...pts)=>stroke(c,r,pts.map(([x,y,z])=>[s*x,y,z]))
line(deep,1.2,[1,14,18],[13,28,16],[22,36,11],[16,39,12],[13,46,6])
line(wear,.68,[1,14,18.6],[12,28,16.9],[21,36,12],[15,39,13],[12,46,7])
line(bronze,2,[0,18,18],[7,32,17],[12,43,12],[12,49,6],[9,49,-7])
line(deep,.52,[2,23,18],[6,33,17],[10,44,12])
line(wear,.52,[19,39,10],[30,35,9],[38,29,6],[39,24,3])
line(bronze,1.15,[2,42,12],[6,47,9],[9,55,5],[11,64,1])
line(hair,elder?2.7:1.55,[0,38,15],[5,39,15],[8,41,14],[9,37,14],[1,38,15])
}
stroke(deep,2.1,[[0,39,15],[0,35,16],[0,29,18],[0,20,19]])
// Jaw, cheek planes, orbital hollows and brow.
const width=elder?1.05:.96
const head=[[53,0,11,11],[54,5,16,4],[56,8,17,-2],[59,10,17,-6],[62,11,17.4,-9],[65,12,17,-12],[68,13,16.6,-14],[70,13.6,16.3,-15],[72,14,16,-16],[74,14,15.9,-16.5],[76,14,16.1,-17],[78,14.2,16.3,-17],[81,14.5,15.8,-17],[85,14.2,14.6,-16],[89,13,12,-14],[92,10,9,-11],[94,6,5,-7],[95,0,-1,-1]]
loft(bronze,head.map(([y,w,f,b])=>[y,w*width,f,b]),(x,y)=>{
let bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2))
return 2*bump(8,68,4,3)-1.65*bump(6,73,3.8,2)+1.4*bump(5,76,5,1.8)+.8*bump(4,63,3,3)-.7*bump(7,61,1.7,4)
},72)
loft(bronze,[[65,0,18,18],[66,2.7,20,14],[67,3,22,13],[68,2.6,22.5,13],[70,2,21,13],[74,1.65,18.8,13],[78,1.9,16,13],[79,0,15,15]],null,24)
for(let s of [-1,1]){
const line=(c,r,...pts)=>stroke(c,r,pts.map(([x,y,z])=>[s*x,y,z]))
const oval=(c,x,y,z,w,h,d,tilt=0)=>orb(castPart(c),X+s*x*.01,.75+y*.01,Z+z*.01,w*.01,h*.01,d*.01,0,0,s*tilt)
function castPart(c){return parts[c]??=new T.MeshStandardMaterial({color:c,metalness:.43,roughness:.48})}
oval(bronze,14*width,69,0,2.15,4.75,2.65,-.13)
line(wear,.62,[14*width,66,2],[15*width,70,2],[15*width,73,1],[16*width,72,-1],[15*width,66,-1])
line(deep,.74,[15*width,67,1],[15.6*width,70,1],[15*width,71,1])
oval(bronze,2.45,67.1,18,1.58,1.23,1.93)
oval(deep,2.14,66.45,19.35,.93,.42,.55,.22)
line(wear,.34,[1,65.9,17.7],[1,64,18],[1.5,63,17.9])
line(deep,.24,[3,66,17.6],[5,64,17],[6.3,61,15.6],[6.5,59,14])
oval(bronze,5.85,72.8,13.42,3,1.22,1.25)
oval(hair,5.65,72.85,14.65,.82,.83,.21)
oval(deep,5.65,72.9,14.84,.39,.43,.12)
line(bronze,.65,[2.4,72.5,15.8],[5.3,73.85,14.8],[7.2,73.7,14],[9.1,72.8,12])
line(wear,.36,[2.4,72.5,15.6],[5.5,71.95,14.7],[7,72,14],[9.1,72.8,12])
line(deep,.3,[2,73.6,16],[5,74.55,15],[8,74.3,13.5],[10,73,11])
line(hair,elder?.94:.68,[1.5,75.6,17],[4,76.4,16.9],[7,76.8,15],[10.6,75.5,11])
line(bronze,.48,[3,71,16],[6,70.45,15.2],[9,71,13])
line(bronze,.68,[0,62.15,17.7],[1.6,62.45,17.8],[4.9,61.4,16.2])
line(wear,.59,[0,60.9,17.6],[2,61,17.5],[5,61.4,16.1])
line(deep,.25,[0,61.65,18.22],[2,61.6,18],[5,61.4,16.3])
for(let i=0;i<6;i++)line(hair,1.23,[12,elder?80:85,8-i],[14,79,4-i*2],[14,75,-3-i*1.6],[10,64,-10])
if(elder){
for(let i=0;i<6;i++)line(hair,.66,[.25,65-i*.35,18.2],[3,64-i*.4,18.5],[6,62-i*.45,16.1],[7,59-i*.25,14])
for(let i=0;i<11;i++){
let u=i/11
line(i%3?hair:bronze,1.15,[12*u,60+7*u,16.5-8*u*u],[11*u,55+5*u,17-7*u*u],[8*u,48+6*u,16-4*u*u],[5*u,44+5*u,14])
}
}
}
if(!elder){
for(let i=0;i<17;i++){
let a=i*.83
stroke(i%4?hair:bronze,1.6,[[9,84,10-a*.5],[5,88+a*.45,13-a],[-4,89+a*.45,13-a],[-11,85+a*.35,9-a],[-14,78,3-a*.75]])
}
}else for(let y of [80,82,84])stroke(bronze,.22,[[-8,y,12],[-4,y+.35,15-(y-80)*.28],[0,y,16-(y-80)*.28],[6,y+.3,14-(y-80)*.28],[9,y,11]])
const g=new T.BufferGeometry()
g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
g.setIndex(indices);g.computeVertexNormals()
obj(g,cast,X,.75,Z,.01,.01,.01)
}
}

const updateGrundlov=(()=>{
// Grundloven: open at §§ 23–39, as in the photograph of the full case.
const X=-6,Z=-5.55
const B=(m,x,y,z,...a)=>box(m,X+x,y,Z+z,...a)
// Small chased details share one lower-poly silver bead.
const bead=new T.SphereGeometry(1,10,6)
const O=(m,x,y,z,...a)=>obj(bead,m,X+x,y,Z+z,...a)
const flat=(m,x,y,z,w,d)=>face(m,X+x,y,Z+z,w,d,0,-P/2)
const print=(w,h,draw)=>{
 const map=paint(w,h,draw)
 map.anisotropy=8
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
const timber=panelFinish(0x49291e,.46)
const gunmetal=0x323937
// Slate lining, shaded at the rebate and under the card and key.
const slate=print(1024,368,c=>{
 const wash=c.createLinearGradient(0,0,85,368)
 wash.addColorStop(0,'#444648');wash.addColorStop(.64,'#666971');wash.addColorStop(1,'#595c61')
 c.fillStyle=wash;c.fillRect(0,0,1024,368)
 c.strokeStyle='#20262a';c.lineWidth=5;c.shadowBlur=15;c.shadowColor='#141418'
 c.strokeRect(2,2,1020,364)
 c.translate(512,184);c.scale(1024/2.97,368/1.07)
 c.fillStyle='#242123';c.fillRect(-.776,-.499,1.552,.998)
 c.shadowBlur=5;c.shadowOffsetY=2
 c.fillRect(.846,-.165,.366,.228)
 c.beginPath();c.arc(1.029,.11,.025,0,2*P);c.fill()
 c.fillRect(1.025,.13,.008,.15);c.fillRect(1.03,.256,.018,.02)
})
shadow(X,Z,4.7,2.1,.043)
B(blackMarble,0,.07,0,2.71,.14,.86)
B(timber,0,.481,0,2.65,.682,.81)
B(gunmetal,0,.834,0,2.9,.024,1.04)
B(timber,0,.866,0,3,.04,1.1)
B(slate,0,.89,0,2.97,.008,1.07)
// A virtual bank of lights above the hood. Project the eye ray in room
// space so the reflected glazing bars slide over the page as one walks.
const lights=paint(384,192,c=>{
 c.fillStyle='#000';c.fillRect(0,0,384,192)
 const glow=c.createLinearGradient(0,0,0,192)
 glow.addColorStop(0,'#909090');glow.addColorStop(.48,'white');glow.addColorStop(1,'#e1e1e1')
 c.fillStyle=glow;c.shadowBlur=6;c.shadowColor='#fff9'
 for(let i=0;i<4;i++)c.fillRect(7+94*i,7,86,178)
 c.shadowBlur=0;c.fillStyle='#232323aa'
 for(let i=1;i<8;i++)c.fillRect(6,5+22*i,372,i===4?5:2)
})
const lid=new T.ShaderMaterial({
 transparent:true,depthWrite:false,toneMapped:false,clipping:true,
 uniforms:{lightsMap:{value:lights}},
 vertexShader:`
  #include <clipping_planes_pars_vertex>
  varying vec2 pane;
  varying vec3 eye;
  void main(){
   vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
   vec4 mvPosition=viewMatrix*world;
   eye=(cameraPosition-world.xyz)*mat3(modelMatrix);
   pane=position.xz*vec2(3.,1.1);
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
  }`,
 fragmentShader:`
  #include <clipping_planes_pars_fragment>
  varying vec2 pane;
  varying vec3 eye;
  uniform sampler2D lightsMap;
  void main(){
   #include <clipping_planes_fragment>
   vec2 hit=pane-1.5*eye.xz/max(.06,eye.y);
   vec2 at=.5+(hit+vec2(2.56,1.05))/vec2(2.32,1.06);
   float light=texture2D(lightsMap,at,.55).r;
   float grazing=1.-abs(normalize(eye).y);
   float veil=.026+.16*grazing*grazing;
   gl_FragColor=vec4(mix(vec3(.32,.54,.52),vec3(.86,.95,1.),light),veil+.41*light);
   #include <colorspace_fragment>
  }`
})
const glass=new T.MeshBasicMaterial({color:0xbce4e1,transparent:true,opacity:.08,depthWrite:false})
const jade=0x185244,glint=0x85c7b5
B(lid,0,1.125,0,3,.008,1.1)
for(const a of [-1,1]){
 B(glass,0,1.007,a*.547,3,.226,.006)
 B(glass,a*1.497,1.007,0,.006,.226,1.09)
 B(jade,0,1.125,a*.55,3,.008,.005)
 B(jade,a*1.5,1.125,0,.005,.008,1.1)
 B(glint,0,1.129,a*.55,3,.001,.005)
 B(glint,a*1.5,1.129,0,.005,.001,1.1)
 for(const b of [-1,1])B(jade,a*1.496,1.007,b*.547,.006,.226,.006)
}
// Cool daylight and warmer reflected wood across the fluted silver.
const silver=new T.MeshMatcapMaterial({matcap:paint(256,256,c=>{
 const g=c.createLinearGradient(88,0,168,256)
 for(const [p,t] of [[0,'#363838'],[.14,'#a1937e'],[.22,'#fff6dd'],[.27,'#49474b'],[.34,'#c7d1dc'],[.44,'#fff'],[.49,'#545356'],[.56,'#28292c'],[.65,'#928674'],[.76,'#ebeef0'],[.8,'#fff'],[.89,'#626568'],[1,'#dcd3c4']])g.addColorStop(p,t)
 c.fillStyle=g;c.fillRect(0,0,256,256)
 c.fillStyle='#f8fdffdb';c.shadowColor='#fff';c.shadowBlur=7
 c.translate(42,8);c.rotate(.21)
 for(let i=0;i<4;i++)c.fillRect(i*32,0,26,63)
}),toneMapped:false})
const ridge=new T.CylinderGeometry(1,1,1,10)
const rod=(x,y,z,r,length,alongX)=>obj(ridge,silver,X+x,y,Z+z,r,length,r,0,alongX?0:P/2,alongX?P/2:0)
shadow(X,Z,1.92,1.07,.895)
B(gunmetal,0,.912,0,1.556,.036,1)
B(0x372827,0,.931,0,1.48,.008,.92)
for(const side of [-1,1])for(const horiz of [true,false]){
 const radius=horiz?.475:.752,span=horiz?1.55:.91
 const point=(u,y,v)=>horiz?[u,y,side*(radius+v)]:[side*(radius+v),y,u]
 B(gunmetal,...point(0,.957,0),horiz?span:.05,.055,horiz?.05:span)
 for(const k of [-2,-1,0,1,2])rod(...point(0,.985,k*.0105),k===0?.008:.0055,span,horiz)
 for(const y of [.939,.97,.98])rod(...point(0,y,.024),.004,span,horiz)
 const count=horiz?9:5
 for(let j=0;j<count;j++){
  const u=span*((j+.5)/count-.5)
  O(silver,...point(u,.994,0),.014,.009,.014)
  for(const a of [-1,1])for(const b of [-1,1])
   O(silver,...point(u+a*.023,.992,b*.009),.021,.005,.006,(horiz?0:P/2)+a*b*.43)
  O(silver,...point(u,.955,.025),.012,.011,.012)
 }
}
// Two curved gatherings: the printed faces and exposed page edges use
// exactly the same profile at the gutter and the fore-edge.
const text="§ 23. I særdeles påtrængende tilfælde kan kongen, når folketinget ikke kan samles, udstede foreløbige love, der dog ikke må stride mod grundloven og altid straks efter folketingets sammentræden skal forelægges dette til godkendelse eller forkastelse.\n§ 24. Kongen kan benåde og give amnesti. Ministrene kan han kun med folketingets samtykke benåde for de dem af rigsretten idømte straffe.\n§ 25. Kongen meddeler dels umiddelbart, dels gennem vedkommende regeringsmyndigheder sådanne bevillinger og undtagelser fra lovene, som enten ifølge de før 5. juni 1849 gældende regler er i brug, eller hvortil hjemmel indeholdes i en siden den tid udgiven lov.\n§ 26. Kongen har ret til at lade slå mønt i henhold til loven.\n§ 27. Regler om ansættelse af tjenestemænd fastsættes ved lov. Ingen kan ansættes som tjenestemand uden at have indfødsret. Tjenestemænd, som udnævnes af kongen, afgiver en højtidelig forsikring om at ville holde grundloven.\nStk. 2. Om afskedigelse, forflyttelse og pensionering af tjenestemænd fastsættes regler ved lov, jfr. dog herved § 64.\nStk. 3. Uden deres samtykke kan de af kongen udnævnte tjenestemænd kun forflyttes, når de ikke derved lider tab i de med tjenestemandsstillingen forbundne indtægter, og der gives dem valget mellem sådan forflyttelse og afsked med pension efter de almindelige regler.\nIV\n§ 28. Folketinget udgør een forsamling bestående af højst 179 medlemmer, hvoraf 2 medlemmer vælges på Færøerne og 2 i Grønland.\n§ 29. Valgret til folketinget har enhver, som har dansk indfødsret, fast bopæl i riget og har nået den i stk. 2 omhandlede valgretsalder, medmindre vedkommende er umyndiggjort. Det bestemmes ved lov, i hvilket omfang straf og understøttelse, der i lovgivningen betragtes som fattighjælp, medfører tab af valgret.\nStk. 2. Valgretsalderen er den, som har opnået flertal ved folkeafstemning i overensstemmelse med lov af 25. marts 1953. Ændring af den til enhver tid gældende valgretsalder kan ske ved lov. Et af folketinget vedtaget forslag til en sådan lov kan først stadfæstes af kongen, når bestemmelsen om ændring af valgretsalderen i overensstemmelse med § 42, stk. 5, har været undergivet en folkeafstemning, der ikke har medført bestemmelsens bortfald.\n§ 30. Valgbar til folketinget er enhver, som har valgret til dette, medmindre vedkommende er straffet for en handling, der i almindeligt omdømme gør ham uværdig til at være medlem af folketinget.\nStk. 2. Tjenestemænd, som vælges til medlemmer af folketinget, behøver ikke regeringens tilladelse til at modtage valget.\n§ 31. Folketingets medlemmer vælges ved almindelige, direkte og hemmelige valg.\nStk. 2. De nærmere regler for valgrettens udøvelse gives ved valgloven, der til sikring af en ligelig repræsentation af de forskellige anskuelser blandt vælgerne fastsætter valgmåden, herunder hvorvidt forholdstalsvalgmåden skal føres igennem i eller uden forbindelse med valg i enkeltmandskredse.\nStk. 3. Ved den stedlige mandatfordeling skal der tages hensyn til indbyggertal, vælgertal og befolkningstæthed.\nStk. 4. Ved valgloven gives nærmere regler vedrørende valg af stedfortrædere og disses indtræden i folketinget samt angående fremgangsmåden i tilfælde, hvor omvalg måtte blive nødvendigt.\nStk. 5. Særlige regler om Grønlands repræsentation i folketinget kan gives ved lov.\n§ 32. Folketingets medlemmer vælges for fire år.\nStk. 2. Kongen kan til enhver tid udskrive nyvalg med den virkning, at de bestående folketingsmandater bortfalder, når nyvalg har fundet sted. Efter udnævnelse af et nyt ministerium kan valg dog ikke udskrives, forinden statsministeren har fremstillet sig for folketinget.\nStk. 3. Det påhviler statsministeren at foranledige, at nyvalg afholdes inden valgperiodens udløb.\nStk. 4. Mandaterne bortfalder i intet tilfælde, før nyvalg har fundet sted.\nStk. 5. Der kan ved lov gives særlige regler om færøske og grønlandske folketingsmandaters ikrafttræden og ophør.\nStk. 6. Mister et medlem af folketinget sin valgbarhed, bortfalder hans mandat.\nStk. 7. Ethvert nyt medlem afgiver, når hans valg er godkendt, en højtidelig forsikring om at ville holde grundloven.\n§ 33. Folketinget afgør selv gyldigheden af sine medlemmers valg samt spørgsmål om, hvorvidt et medlem har mistet sin valgbarhed.\n§ 34. Folketinget er ukrænkeligt. Enhver, der antaster dets sikkerhed eller frihed, enhver, der udsteder eller adlyder nogen dertil sigtende befaling, gør sig skyldig i højforræderi.\nV\n§ 35. Nyvalgt folketing træder sammen kl. 12 den tolvte søgnedag efter valgdagen, dersom kongen ikke har indkaldt det til møde forinden.\nStk. 2. Straks efter prøvelsen af mandaterne sættes folketinget ved valg af formand og næstformænd.\n§ 36. Folketingsåret begynder den første tirsdag i oktober og varer til samme tirsdag det følgende år.\nStk. 2. På folketingsårets første dag kl. 12 sammentræder medlemmerne til møde, hvor folketinget sættes påny.\n§ 37. Folketinget træder sammen på det sted, hvor regeringen har sit sæde. I overordentlige tilfælde kan folketinget dog samles andetsteds i riget.\n§ 38. På det første møde i folketingsåret afgiver statsministeren en redegørelse for rigets almindelige stilling og de af regeringen påtænkte foranstaltninger.\nStk. 2. På grundlag af redegørelsen finder en almindelig forhandling sted.\n§ 39. Folketingets formand indkalder folketinget til møde med angivelse af dagsorden. Det påhviler formanden at indkalde til møde, når mindst to femtedele af folketingets medlemmer eller statsministeren skriftligt fremsætter begæring herom med angivelse af dagsorden."
const rows=[]
for(const p of text.split('\n')){
 let line=''
 for(const word of p.split(' ')){
  if(line.length+word.length>35){rows.push(line);line=''}
  line+=line?' '+word:word
 }
 rows.push(line)
}
const columns=[0,1,2,3].map(i=>rows.slice(i*rows.length/4,(i+1)*rows.length/4))
function illuminate(c,side){
 const g=c.createLinearGradient(0,0,1440,0)
 for(const [s,k] of [[0,'#836c5b'],[.008,'#bea992'],[.05,'#e0d0bb'],[.16,'#f3eadc'],[.55,'#faf4e9'],[.88,'#f2eadd'],[.994,'#e4d7c6'],[1,'#bea990']])
  g.addColorStop(side>0?s:1-s,k)
 c.fillStyle=g;c.fillRect(0,0,1440,1780)
 const shade=c.createLinearGradient(0,0,0,1780)
 shade.addColorStop(0,'#4e322229');shade.addColorStop(.19,'#4e322200')
 shade.addColorStop(.91,'#4e322200');shade.addColorStop(1,'#4e32221e')
 c.fillStyle=shade;c.fillRect(0,0,1440,1780)
 // Two interlacing stems. Each arch holds a three-petalled flower.
 const green='#1f5043',red='#a6383c'
 function petal(x,y,a,w,h,color){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,-h*.5,-w,-h,0,-h)
  c.bezierCurveTo(w,-h,w,-h*.5,0,0)
  c.fillStyle=color;c.fill();c.restore()
 }
 function vine(x,y,length,angle,width){
  c.save();c.translate(x,y);c.rotate(angle)
  const n=Math.round(length/(width*1.06)),step=length/n
  c.scale(step/100,width/100)
  c.lineCap='round'
  for(let i=0;i<n;i++){
   c.save();c.translate(100*i,0);if(i%2)c.scale(1,-1)
   c.strokeStyle=green
   for(const a of [-1,1]){
    c.lineWidth=a<0?5.8:3.5
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(28,a*61,72,a*61,100,0);c.stroke()
   }
   for(const a of [-1,1]){
    petal(50,22,a*.88,9,33,red)
    petal(50,31,a*1.42,6,24,green)
    petal(50+a*38,-18,-a*.52,6,25,green)
   }
   petal(50,21,0,12,44,red);petal(50,17,0,4,30,'#e3a58b')
   petal(0,10,0,9,20,green)
   c.restore()
  }
  c.restore()
 }
 const l=side<0?113:138,r=side<0?1302:1327
 vine(l,111,1382,P/2,side<0?91:44)
 vine(r,111,1382,P/2,side>0?91:44)
 vine(720,111,1382,P/2,37)
 vine(l,111,r-l,0,57);vine(l,1493,r-l,0,86)
 for(const x of [l,720,r])for(const y of [111,1493]){
  const size=x===720?18:31
  c.fillStyle='#f4ecde';c.beginPath();c.arc(x,y,size,0,2*P);c.fill()
  for(let k=0;k<8;k++)petal(x,y,k*P/4,size*.36,size,k%2?green:red)
  c.fillStyle=red;c.beginPath();c.arc(x,y,size*.24,0,2*P);c.fill()
 }
 c.strokeStyle='#914440';c.lineWidth=1.6
 for(let j=0;j<2;j++){
  const left=174+j*578,lines=columns[(side>0?2:0)+j]
  c.strokeRect(left-9,143,534,1304)
  for(let i=0;i<lines.length;i++){
   const line=lines[i],y=169+1265*i/(lines.length-1)
   if(line==='IV'||line==='V'){
    c.fillStyle='#1d1b19';c.font='bold 30px Georgia,serif';c.textAlign='center'
    c.fillText(line,left+258,y);c.textAlign='left'
    c.save();c.strokeStyle='#363332'
    for(let k=0;k<32;k++){
     c.beginPath();c.arc(left+8+k*14+(k>=16?66:0),y-9,6,0,2*P);c.stroke()
    }
    c.restore()
    continue
   }
   const mark=line.match(/^§ \d+\./)?.[0]||''
   c.font='bold 34px Georgia,serif';c.fillStyle='#a31e28'
   if(mark)c.fillText(mark,left,y)
   const start=mark?c.measureText(mark).width+7:0
   c.fillStyle='#1e1918';c.font='31px Georgia,serif'
   // Retain the same words and line breaks in all four columns.
   const body=line.slice(mark.length).trim(),width=516-start
   const words=body.split(' '),natural=c.measureText(body).width
   if(natural<width&&natural>.78*width&&words.length>1&&i+1<lines.length&&!/^(§|Stk\.|IV$|V$)/.test(lines[i+1])){
    const space=c.measureText(' ').width+(width-natural)/(words.length-1)
    let x=left+start
    for(const word of words){
     c.fillText(word,x,y);x+=c.measureText(word).width+space
    }
   }else c.fillText(body,left+start,y,width)
  }
 }
}
// Red covering boards, narrow turned-in edges and a recessed spine.
const leather=0x811e32
B(leather,0,.94,0,1.376,.01,.858)
B(0x492129,0,.942,0,.027,.014,.865)
const edges=print(64,128,c=>{
 c.fillStyle='#d8c6a9';c.fillRect(0,0,64,128)
 for(let i=0;i<25;i++){
  c.fillStyle=i%6?'#9b79577a':'#845f46'
  c.fillRect(0,i*5,64,i%6?1:2)
  c.fillStyle='#fff4db';c.fillRect(0,i*5+2,64,2)
 }
})
const pageHeight=x=>{
 const u=Math.abs(x)/.66
 return .973+.026*Math.sin(P*u)-.024*Math.exp(-u*35)
}
for(const side of [-1,1]){
 const leaf=print(1440,1780,c=>illuminate(c,side))
 const x=side*.33
 B(leather,side*.676,.946,0,.021,.005,.853)
 for(const top of [false,true]){
  const geo=top?new T.PlaneGeometry(.659,.814,48,1).rotateX(-P/2):new T.BoxGeometry(.659,.026,.814,48,1,1)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const y=pageHeight(x+pos.getX(i))
   pos.setY(i,top?y:pos.getY(i)>0?y-.0005:.945)
  }
  geo.computeVertexNormals()
  obj(geo,top?leaf:edges,X+x,0,Z,1,1,1)
 }
}
// Silk laid over the margin, carried under the seal and turned down over
// the edge. Bridge the gutter rather than pulling the cord into the fold.
const wine=0x7d1b30,ivory=0xffeed9
for(const side of [-1,1]){
 const thread=[]
 for(let i=0;i<=224;i++){
  const t=i/224,a=t*56*P,x=-.602+.907*t
  const y=pageHeight(Math.max(.12,Math.abs(x)))+.009-.072*t**34
  thread.push(new T.Vector3(x,y+side*.0038*Math.cos(a),.326+.05*Math.sin(t*P)+.112*t**5+side*.004*Math.sin(a)))
 }
 obj(new T.TubeGeometry(new T.CatmullRomCurve3(thread),224,.0048,5),side<0?wine:ivory,X,0,Z,1,1,1)
}
for(let i=-12;i<=12;i++){
 const x=-.602+i*.0029
 B((i+12)%5<2?ivory:wine,x,pageHeight(x)+.005,.292,.003,.005,.074+.006*Math.cos(i*4),-i*.044)
}
for(const z of [.32,.328])B(wine,-.602,pageHeight(.602)+.009,z,.041,.013,.008)
const sx=-.165,sz=.365
shadow(X+sx,Z+sz,.243,.21,1.009)
cyl(silver,X+sx,1.021,Z+sz,.087,.021,.086,48)
const ring=new T.TorusGeometry(1,.052,6,48)
// Chased silver around a crowned escutcheon. Recess the field in shadow so
// the small relief reads at the standing stop as well as close to the glass.
cyl(0x443b39,X+sx,1.032,Z+sz,.079,.001,.079,48)
for(const r of [.082,.062])obj(ring,silver,X+sx,1.034,Z+sz,r,r,r,0,P/2)
for(let i=0;i<36;i++){
 const a=i*P/18
 O(silver,sx+.072*Math.cos(a),1.033,sz+.072*Math.sin(a),.005,.004,.005)
 for(const side of [-1,1]){
  const t=a+P/36,r=.072+side*.003
  O(silver,sx+r*Math.cos(t),1.033,sz+r*Math.sin(t),.006,.003,.002,-t+side*.64)
 }
}
for(const side of [-1,1]){
 for(let j=0;j<4;j++){
  const t=(.23+j*.17)*P
  O(silver,sx+side*.047*Math.sin(t),1.035,sz+.049*Math.cos(t),.014,.004,.005,side*t)
  O(silver,sx+side*.039*Math.sin(t),1.035,sz+.043*Math.cos(t),.005,.005,.005)
 }
 O(silver,sx+side*.012,1.037,sz-.034,.012,.006,.008,side*.4)
}
O(silver,sx,1.037,sz-.043,.005,.006,.009)
B(silver,sx,1.039,sz-.025,.042,.006,.004)
const shield=new T.Shape()
shield.moveTo(-.025,.018);shield.lineTo(.025,.018)
shield.bezierCurveTo(.025,-.015,.025,-.023,0,-.036)
shield.bezierCurveTo(-.025,-.023,-.025,-.015,-.025,.018)
obj(new T.ExtrudeGeometry(shield,{depth:.004,bevelThickness:.002,bevelSize:.002,bevelSegments:2}),
 silver,X+sx,1.034,Z+sz,1,1,1,0,-P/2)
B(silver,sx,1.041,sz,.052,.004,.006)
B(silver,sx,1.041,sz+.006,.006,.005,.048)
for(const side of [-1,1])for(const z of [-.01,.01,.018])
 O(silver,sx+side*.013,1.041,sz+z,.006,.003,.002,side*.21)
O(silver,sx,1.043,sz,.007,.004,.008)
// Caption and the little silver key on the right, bit facing the visitor.
B(0xebe4da,1.029,.896,-.051,.37,.004,.232)
flat(print(740,464,c=>{
 c.fillStyle='#f6f2e9';c.fillRect(0,0,740,464)
 c.fillStyle='#231f20';c.textAlign='center'
 c.font='bold 53px Georgia,serif';c.fillText('Danmarks Riges Grundlov',370,109,680)
 c.font='44px Georgia,serif';c.fillText('5. juni 1953',370,182)
 c.fillRect(75,222,590,2)
 c.font='37px Georgia,serif';c.fillText('Underskrevet på Christiansborg',370,301)
 c.fillText('af Frederik 9.',370,359)
}),1.029,.8985,-.051,.37,.232)
// Pierced bow with a boss, collars on the shank and a stepped bit.
const keyX=1.029
rod(keyX,.9,.207,.005,.151,false)
obj(ring,silver,X+keyX,.899,Z+.11,.029,.028,.084,0,P/2)
for(let i=0;i<6;i++){
 const a=i*P/3
 O(silver,keyX+.018*Math.sin(a),.9,.11+.018*Math.cos(a),.006,.005,.012,a)
}
O(silver,keyX,.902,.11,.011,.007,.011)
for(const z of [.14,.15,.247,.279])O(silver,keyX,.9,z,.008,.006,.003)
B(silver,keyX+.01,.9,.265,.018,.008,.022)
for(const z of [.256,.273])B(silver,keyX+.021,.9,z,.011,.008,.006)
// The opening is densely set even at arm's length. Reflow the very same
// paragraphs at reading size on small displays and for keyboard users.
document.body.insertAdjacentHTML('beforeend',`
 <style>
 #lawPrompt{position:fixed;z-index:3;left:50%;transform:translateX(-50%);bottom:95px;height:44px;background:#17232de6;border:1px solid #fff5;box-shadow:0 3px 14px #0003;white-space:nowrap}
 #lawPrompt:hover{background:#942032}
 body.hide #lawPrompt{display:none}
 #lawBook{width:min(94vw,740px);height:90dvh;padding:0;border:1px solid #fff7;border-radius:12px;background:#f9f2e5;color:#262324;user-select:text}
 #lawBook::backdrop{background:#080e15dc}
 #lawBook div{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;background:#19262d;color:#fffaf0;padding:12px 18px;font:18px Georgia,serif}
 #lawBook button{border:1px solid #fff4;flex:none}
 #lawBook article{padding:0 6% 20px;font:19px/1.53 Georgia,serif}
 #lawBook strong{color:#99162a}
 #lawBook h3{text-align:center;color:#265143}
 @media(max-width:600px){#lawPrompt{bottom:128px}#lawBook div{font-size:16px}}
 </style>
 <button hidden id="lawPrompt" aria-haspopup="dialog" aria-keyshortcuts="F">Læs grundloven <kbd>F</kbd></button>
 <dialog id="lawBook" aria-labelledby="lawTitle">
  <div><span id="lawTitle" lang="da">Danmarks Riges Grundlov · 5. juni 1953</span><button autofocus>Luk <kbd>Esc</kbd></button></div>
  <article lang="da"></article>
 </dialog>`)
const prompt=document.getElementById('lawPrompt'),book=document.getElementById('lawBook')
const article=book.querySelector('article')
for(const line of text.split('\n')){
 const p=document.createElement(line==='IV'||line==='V'?'h3':'p')
 const mark=line.match(/^§ \d+\./)?.[0]
 if(mark){
  const n=document.createElement('strong')
  n.textContent=mark;p.append(n,line.slice(mark.length))
 }else p.textContent=line
 article.append(p)
}
prompt.onclick=()=>{
 if(!prompt.hidden&&!book.open&&$('atlas').hidden){
  clearControls()
  prompt.hidden=true;book.showModal();book.scrollTop=0
 }
}
book.querySelector('button').onclick=()=>book.close()
book.onclose=()=>focusView()
addEventListener('keydown',e=>{
 if(book.open){e.stopImmediatePropagation();return}
 if(!prompt.hidden&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='f'){
  e.preventDefault();e.stopImmediatePropagation();prompt.click()
 }
},true)
const direction=new T.Vector3(),toBook=new T.Vector3()
return function(){
 let near=upper&&mode==='inside'&&!stair&&!riding&&!book.open&&$('atlas').hidden
 if(near){
  toBook.set(46.55,9.39,-24.5).sub(C.position)
  near=toBook.lengthSq()<5.3&&C.getWorldDirection(direction).dot(toBook.normalize())>.88
 }
 if(prompt.hidden===near)prompt.hidden=!near
}
})()

{
// Painted plaster: the scrolling stems meet at both edges of each repeat.
const sage='#77836a',ink='#625c47',rose='#b46f58',gold='#c29d60',lime='#ede3d2'
function fresco(w,h,draw){
 const map=paint(w,h,c=>{
  c.fillStyle=lime;c.fillRect(0,0,w,h)
  c.lineCap=c.lineJoin='round'
  function oval(x,y,a,b,t,color){
   c.beginPath();c.ellipse(x,y,a,b,t,0,2*P);c.fillStyle=color;c.fill()
  }
  function leaf(x,y,t,k,color){
   c.save();c.translate(x,y);c.rotate(t);c.scale(k,k)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(8,-18,28,-7,44,-14)
   c.bezierCurveTo(33,2,15,12,0,0);c.fillStyle=color;c.fill()
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(19,-1,35,-9)
   c.lineWidth=1.6;c.strokeStyle=lime;c.stroke();c.restore()
  }
  function flower(x,y,k,color){
   c.save();c.translate(x,y);c.scale(k,k)
   for(let i=0;i<8;i++){
    c.rotate(P/4);oval(0,-14,5.8,11,0,color);oval(0,-11,1.3,7,0,lime)
   }
   oval(0,0,8,8,0,ink);oval(0,0,5,5,0,gold);c.restore()
  }
  draw(c,oval,leaf,flower)
  // Local seed keeps the plaster grain independent of the scene layout.
  let grain=457
  const next=()=> (grain=grain*16807%2147483647)/2147483647
  for(let i=0;i<w*h/6;i++){
   c.fillStyle=i%2?'#7048230e':'#fffced25'
   c.fillRect(next()*w,next()*h,1+next()*3,2)
  }
 })
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:1})
}
// The acanthus turns the corners of the window piers. Twin scrolls,
// faded tulips and the dark bead-and-reel border above the oak rail.
{
 const scroll=fresco(768,256,(c,oval,leaf,flower)=>{
  const umber='#7e7063',red='#b77668',green='#83917c'
  c.lineWidth=2.8;c.strokeStyle=umber
  for(let i=0;i<24;i++){
   oval(4+i*32,238,3.8,4,0,umber)
   c.fillStyle=umber;c.fillRect(11+i*32,234,18,8)
  }
  c.fillRect(0,221,768,2)
  for(let i=0;i<2;i++){
   c.save();c.translate(192+384*i,116)
   for(const a of [-1,1]){
    c.save();c.scale(a,1)
    c.beginPath();c.moveTo(0,78)
    c.bezierCurveTo(89,80,25,-105,142,-92)
    c.bezierCurveTo(191,-87,160,-3,192,1)
    c.moveTo(59,-1);c.bezierCurveTo(72,-84,163,-67,160,-1)
    c.bezierCurveTo(157,65,84,59,86,9)
    c.bezierCurveTo(88,-20,130,-23,126,6)
    c.bezierCurveTo(125,17,112,19,111,8)
    c.moveTo(31,67);c.bezierCurveTo(82,59,102,102,155,73)
    c.bezierCurveTo(173,63,180,13,192,12);c.stroke()
    for(const [x,y,t,k,col] of [[15,75,-1.83,.8,green],[45,48,-1.49,.97,red],
      [56,9,-1.9,.85,green],[77,-54,-2,.75,green],[96,-79,.43,.83,green],
      [122,-53,1.18,.74,red],[157,-30,-1.6,.68,green],[159,13,2,.75,green],
      [60,61,.96,.87,green],[96,74,-.13,1.07,red],[149,75,-.56,.81,green]]){
      leaf(x,y,t,k,col)
    }
    oval(111,5,7,9,-.35,red)
    c.beginPath();c.moveTo(0,48);c.bezierCurveTo(8,3,44,-4,30,-64)
    c.bezierCurveTo(24,-87,11,-89,8,-70);c.stroke()
    oval(16,-47,7,22,.35,i?green:red)
    c.restore()
   }
   if(i)flower(0,-29,1.02,red)
   else oval(0,-54,8,27,0,red)
   flower(0,16,.68,i?green:red)
   c.restore()
  }
 })
 scroll.map.wrapS=T.RepeatWrapping
 const xyz=[],uv=[],tri=[]
 function run(x,z,u,v,phase,base=1.815){
   const n=xyz.length/3,end=phase+Math.hypot(u-x,v-z)/.99
   xyz.push(x,base,z,u,base,v,x,base+.33,z,u,base+.33,v)
   uv.push(phase,0,end,0,phase,1,end,1)
   tri.push(n,n+1,n+2,n+2,n+1,n+3)
   return end
 }
 run(-10.5,-6.83,-3,-6.83,0)
 run(3,-6.83,10.5,-6.83,0)
 // The same tendril over the lower wainscot flanking the chimney.
 run(-2.92,-6.84,-1.48,-6.84,0,1.22)
 run(1.48,-6.84,2.92,-6.84,0,1.22)
 for(const [left,right,windows] of [[-26.5,-12.9,[-18,-24]],[-9.8,26.5,[24,18,12,6,0,-6]]]){
   let x=right,p=0
   for(const center of windows)for(const u of [center+2.32,center-2.32]){
     box(cream,u,1.98,6.525,.32,.33,.17)
     p=run(x,6.465,u+.161,6.465,p)
     p=run(u+.161,6.465,u+.161,6.438,p)
     p=run(u+.161,6.438,u-.161,6.438,p)
     p=run(u-.161,6.438,u-.161,6.465,p)
     x=u-.161
   }
   run(x,6.465,left,6.465,p)
 }
 // Continue the painted bordure around each new return.
 for(const [x,w] of windowResponds){
   const l=x-w/2-.006,r=x+w/2+.006,f=revealFront-.006
   const p=run(r,6.465,r,f,0)
   run(l,f,l,6.465,run(r,f,l,f,p))
 }
 const strip=new T.BufferGeometry()
 strip.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 strip.setIndex(tri);strip.computeVertexNormals()
 obj(strip,scroll,0,0,0,1,1,1)
}
const overdoor=fresco(1536,320,(c,oval,leaf,flower)=>{
 c.strokeStyle=sage;c.lineWidth=3;c.strokeRect(5,5,1526,310)
 for(let x of [32,1504]){
  for(let y=53;y<290;y+=29){
   leaf(x,y,1.37,.64,sage);oval(x-10,y,4,5,0,rose)
  }
 }
 for(let x=32;x<1504;x+=1472/3){
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(x,29);c.quadraticCurveTo(x+736/3,120+j*32,x+1472/3,29)
   c.strokeStyle=j===1?'#a1a78c':sage;c.lineWidth=4;c.stroke()
  }
  for(let i=1;i<32;i++){
   let t=i/32,u=x+t*1472/3,v=29+246*t*(1-t)
   leaf(u,v,(.5-t)*.94+(i%2?.69:-.23),.67,i%2?sage:'#acaa80')
  }
 }
 for(let i=0;i<=3;i++){
  let x=32+i*1472/3
  flower(x,29,1,rose);flower(x,291,.79,sage)
  if(i===1||i===2){oval(x,66,7,16,0,sage);oval(x,91,5,6,0,gold)}
 }
 for(let x=76;x<1480;x+=24){
  let y=274+8*Math.cos((x-76)*P/72)
  leaf(x,y,.23,.55,sage);oval(x,y-6,3,3,0,rose)
 }
 c.fillStyle='#534d40';c.font='90px Georgia, serif';c.textAlign='center'
 c.fillText('MED LOV SKAL MAN LAND BYGGE',768,214,1400)
})
face(overdoor,chamberPortal+.36,4.59,0,3.3,.6875,P/2)
}

{
  const halo=new T.SpriteMaterial({
    map:paint(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      g.addColorStop(0,'#fff6d8')
      g.addColorStop(.24,'#ffdb9566')
      g.addColorStop(1,'#ffcf8500')
      c.fillStyle=g
      c.fillRect(0,0,128,128)
    }),blending:T.AdditiveBlending,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  box(iron,-17.5,5.25,-3.74,11.3,.062,.07)
  for(const [i,[artist,title,year,id]] of works.entries()){
    const x=-17.5+(i-2)*2.52
    const map=paint(1024,256,c=>{
      const g=c.createLinearGradient(0,0,1024,180)
      for(const [p,color] of [[0,'#a97b40'],[.23,'#edd193'],[.56,'#cda363'],[.83,'#e7c786'],[1,'#b68a4d']])g.addColorStop(p,color)
      c.fillStyle=g
      c.fillRect(0,0,1024,256)
      for(let y=0;y<256;y++){
        c.fillStyle=`rgba(73,39,9,${.04+.033*Math.sin(y*71)})`
        c.fillRect(0,y,1024,1)
      }
      for(const [d,color] of [[3,'#ffeaaf'],[10,'#694423'],[15,'#976c39']]){
        c.lineWidth=d===3?5:2
        c.strokeStyle=color
        c.strokeRect(d,d,1024-2*d,256-2*d)
      }
      for(const u of [37,987]){
        c.fillStyle='#ffdf9a'
        c.beginPath();c.arc(u,129,10,0,2*P);c.fill()
        c.fillStyle='#79542b'
        c.beginPath();c.arc(u,127,9,0,2*P);c.fill()
        c.fillStyle='#382512'
        c.fillRect(u-7,126,14,2)
      }
      c.fillStyle='#281a0e'
      c.shadowColor='#ffe6ac'
      c.shadowOffsetY=1.5
      c.font='bold 47px Georgia, serif'
      c.fillText(artist,70,75)
      c.textAlign='right'
      c.fillText(year,954,75)
      c.fillRect(70,92,884,2)
      c.textAlign='left'
      c.font='italic 52px Georgia, serif'
      c.fillText(title,70,158,884)
      c.font='26px Georgia, serif'
      c.fillText('CHRISTIANSBORG · VIRTUELT GALLERI',70,218)
      c.textAlign='right'
      c.fillText(id,954,218)
    })
    map.anisotropy=8
    box(dark,x,1.81,-3.99,1.29,.336,.21)
    box(brass,x,1.81,-3.885,1.27,.326,.022)
    face(new T.MeshBasicMaterial({map}),x,1.81,-3.87,1.25,.3125)

    box(iron,x,5.25,-3.96,.064,.06,.49)
    box(iron,x,5.18,-3.63,.045,.16,.25)
    box(iron,x,5.04,-3.54,.25,.23,.17,0,.49)
    box(brass,x,4.94,-3.594,.256,.025,.174,0,.49)
    box(glow,x,4.924,-3.602,.218,.014,.14,0,.49)
    const light=new T.Sprite(halo)
    light.position.set(x,4.90,-3.5)
    light.scale.set(.74,.49,1)
    batch.scene.add(light)
  }
}

{
// Vandrehallen's analogue calendar — Commons: Analogue calendar in Folketinget, Christiansborg Palace, Denmark 02
const X=6,Y=3.45,Z=-6.62
const B=(m,x,y,z,...a)=>box(m,X+x,Y+y,Z+z,...a)
const bronze=new T.MeshStandardMaterial({color:0x735635,metalness:.48,roughness:.43})
const lip=new T.MeshStandardMaterial({color:0xc19653,metalness:.39,roughness:.36})
const print=(w,h,draw,metalness=0)=>{
 const map=paint(w,h,draw);map.anisotropy=8
 return new T.MeshStandardMaterial({map,metalness,roughness:.58})
}
let seed=1928
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const patina=print(1536,1152,c=>{
 const g=c.createLinearGradient(0,0,1490,390)
 ;['#372b23','#795937','#3b312a','#65503a','#47504a','#59402a'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,1536,1152)
 for(let i=0;i<3200;i++){
  const x=rnd()*1536,y=rnd()*1152,r=3+rnd()**4*104
  const p=c.createRadialGradient(x,y,0,x,y,r)
  p.addColorStop(0,['#d8a05944','#17121766','#79988e44','#291d1866'][i%4]);p.addColorStop(1,'#0000')
  c.fillStyle=p;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<25000;i++){
  c.fillStyle=i%2?'#ffebc313':'#12090618'
  c.fillRect(rnd()*1536,rnd()*1152,rnd()*17,1)
 }
 for(let j=0;j<12;j++){
  const y=96+j*88
  c.fillStyle='#100b09aa';c.fillRect(0,y,1536,5)
  c.fillStyle='#ffdc932b';c.fillRect(0,y+5,1536,2)
 }
},.32)
B(walnut,0,0,-.134,3.18,2.38,.22)
B(bronze,0,0,-.012,3.2,2.4,.03)
face(patina,X,Y,Z+.005,3.18,2.38)
const step=2.2/12
for(let d=0;d<4;d++){
 const x=(d-1.5)*.77
 B(bronze,x,-.1,.022,.018,2.18,.032)
 for(let j=0;j<12;j++){
  let y=1-j*step
  B(bronze,x,y,.033,.704,.019,.054)
  B(lip,x,y+.007,.061,.699,.004,.004)
 }
 const date=print(768,180,c=>{
  c.fillStyle='#372719';c.fillRect(0,0,768,180)
  c.textAlign='center';c.textBaseline='middle'
  for(let [left,w,t] of [[4,270,['Tirsdag','Onsdag','Torsdag','Fredag'][d]],[287,194,[29,30,31,1][d]],[494,270,d===3?'November':'Oktober']]){
   const g=c.createLinearGradient(0,0,0,180)
   g.addColorStop(0,'#d7c299');g.addColorStop(.14,'#fffbea');g.addColorStop(1,'#f3e4bf')
   c.fillStyle=g;c.fillRect(left,4,w,172)
   c.fillStyle='#291e17';c.font=w===194?'124px Georgia, serif':'51px Georgia, serif'
   c.fillText(t,left+w/2,96,w-18)
  }
 })
 B(bronze,x,1.1,.028,.707,.182,.047)
 face(date,X+x,Y+1.1,Z+.054,.696,.169)
}
for(let [d,s,r,time,room,title] of [
 [0,1,4,'15.00','2-133','FINANSUDVALGET'],
 [1,0,2,'10.00','1-133','RETSUDVALGET'],
 [2,0,3,'10.30','2-080','MILJØUDVALGET'],
 [2,0,4,'13.00','2-080','SKATTEUDVALGET'],
 [2,0,5,'14.30','1-133','KULTURUDVALGET'],
 [3,0,1,'09.00','2-133','EUROPAUDVALGET']
]){
 const x=(d-1.5)*.77+(s?1:-1)*.177,y=1-(r+.5)*step
 const paper=print(480,224,c=>{
  c.fillStyle=r%2?'#ece4d9':'#faf4e5';c.fillRect(0,0,480,224)
  c.strokeStyle='#8c8173';c.lineWidth=2;c.strokeRect(7,7,466,210)
  c.fillStyle='#2c2826';c.font='bold 34px Georgia, serif';c.fillText('Kl. '+time,18,49)
  c.textAlign='right';c.font='26px Georgia, serif';c.fillText('Vær. '+room,462,48)
  c.fillRect(18,64,444,2);c.textAlign='center';c.font='bold 31px Georgia, serif'
  c.fillText(title,240,143,446)
 })
 B(0xe4d6be,x,y,.027,.331,.156,.013)
 face(paper,X+x,Y+y,Z+.035,.331,.156)
}
// Projecting picture light and its three stays
for(let x of [-1.46,0,1.46])B(bronze,x,1.154,-.027,.026,.032,.416)
B(bronze,0,1.158,.187,3.2,.084,.085)
B(glow,0,1.115,.177,3.14,.005,.051)
}

{
  // Vandrehallen: recessed square screens and panelled piers, viewed from the nave.
  const recess=0x393631, reveal=0x877b69, stone=0xbaafa0, rail=0x42362c
  for(const z of [-2.72,2.72]){
    const inward=z<0?1:-1
    const trim=(m,x,y,offset,w,h,d)=>box(m,x,y,z+inward*offset,w,h,d)
    // Projecting lower mouldings, handrail and upper cornice.
    for(const [m,y,h,d] of [
      [stone,6.65,.10,.67],[cream,6.74,.08,.78],[reveal,6.805,.05,.79],
      [white,6.86,.06,.88],[rail,6.925,.07,.81],[stone,6.99,.06,.76],
      [cream,8.005,.09,.79],[reveal,8.07,.04,.82],[rail,8.13,.08,.88],
      [stone,9.76,.10,.58],[reveal,9.83,.04,.66],[cream,9.905,.11,.76]
    ])trim(m,4.5,y,0,44,h,d)

    for(let i=3;i<18;i++){
      const x=(i-8.5)*53/18
      trim(recess,x,7.49,.065,2.22,.96,.46)
      for(let j=-5;j<=5;j++)trim(cream,x+j*.22,7.49,.304,.053,.972,.126)
      for(let j=-2;j<=2;j++)trim(cream,x,7.49+j*.23,.302,2.22,.052,.126)
    }
    for(let i=3;i<=18;i++){
      const end=i===18
      const x=i===3?-17.5:(i-9)*(end?26.29/9:53/18), w=end?.42:.74
      trim(stone,x,7.49,0,w,.95,.72)
      trim(reveal,x,7.49,.366,w-.09,.84,.026)
      trim(stone,x,7.49,.38,w-.16,.77,.024)
      // Alternate round columns with square pilasters over the solid panels.
      const round=i%2===1
      for(const [y,h,b] of [[8.23,.12,.49],[8.34,.10,.41],[8.425,.07,.36],
        [8.98,1.04,.305],[9.53,.06,.36],[9.61,.10,.41],[9.685,.05,.49]]){
        if(round&&b<.49)cyl(stone,x,y,z,b*.5,h,b===.305?.133:b*.5)
        else trim(stone,x,y,0,b,h,b)
      }
    }
  }
}

flush()

const ground=new T.Scene()
batch.scene=ground
ground.position.y=2.4
ground.add(new T.HemisphereLight(0xfffaf2,0xf6d8b8,1.4))
let foyerKey=new T.DirectionalLight(0xffecda,1.42);foyerKey.position.set(45,5,-18);foyerKey.target.position.set(29,0,-23);ground.add(foyerKey,foyerKey.target)
// Light tessellated field and narrow oxblood edging (R-landing1, R-landing2).
const stoneFloor=(()=>{
 let state=704
 const noise=()=>((state=state*16807%2147483647)/2147483647)
 const map=paint(512,512,c=>{
  c.fillStyle='#ab9985';c.fillRect(0,0,512,512)
  for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
   c.fillStyle=`hsl(${31+noise()*9} 32% ${74+noise()*12}%)`
   c.fillRect(x,y,7.6,7.6)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(10.25,7);map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.48})
})()
{
// Ground-local heights. Stuen opens straight through to the two stair wells.
const field=panelFinish(0x804d30,.43),stave=field
const umber=0x472818,bevel=0xaa693b,fillet=0xe0b879,limestone=0xceba9d
const border=surface('marble_01',2,.18,0x514b44)
const stone=(a,b,c,d)=>{
 const w=b-a,h=d-c
 face(w===20.5?stoneFloor:surface('marble_01',w/1.6,h/3.5,0xffeee0),(a+b)/2,.03,(c+d)/2,w,h,0,-P/2)
}
stone(34,54.5,-25.5,-11.5)
stone(31,34,-25.5,-21.5)
stone(31,43.28,-27,-25.5)
stone(31,38.72,-29.47,-27)
stone(37.66,38.72,-29.62,-29.47)
stone(31,33.35,-31.5,-29.47)
stone(31,34.6,-41,-31.5)
stone(31,45,-45,-41)
stone(38.72,43.28,-11.5,-10)
stone(38.72,43.28,-41,-27)
stone(38.72,43.28,-10,4)
// Polished border in the adjoining passage.
function band(x,z,w,d){
 box(border,x,.032,z,w,.004,d)
 for(const a of [-1,1]){
  const h=w>d
  box(0x877363,x+(h?0:a*.141),.032,z+(h?a*.141:0),h?w:.023,.004,h?.023:d)
 }
}
for(const a of [-1,1]){
 band(32.8+a*1.27,-37.15,.143,11.58)
}
// Edge the perimeter rather than laying a compass across the walking axis.
function edging(x,z,w,d){
 box(0x6a3431,x,.032,z,w,.004,d)
 const horizontal=w>d
 for(const a of [-1,1])
  box(0xefe1bf,x+(horizontal?0:a*.083),.032,z+(horizontal?a*.083:0),horizontal?w:.019,.004,horizontal?.019:d)
}
for(const a of [-1,1]){
 edging(41+1.93*a,-18.5,.117,17)
 edging(49.5,-18.5+6.32*a,8.48,.117)
 edging(53.74,-18.5+4.08*a,.117,4.59)
 edging(36.53,-18.5+6.32*a,4.98,.117)
}
const sill=surface('marble_01',.45,1.3,0xbcbeb3)
for(const z of [-22.8,-18.5,-14.2]){
 box(sill,44.65,.032,z,1.24,.004,3.22)
 for(const a of [-1,1])box(0xa7885d,44.65+a*.535,.035,z,.021,.002,3.22)
}

// The local +depth axis points into the room. Quarter-sawn fields,
// double sunk mouldings and a continuous cap rail return into each reveal.
function run(x,z,r,w){
 const B=(m,u,y,v,b,h,d)=>box(m,x+u*Math.cos(r)+v*Math.sin(r),y,z-u*Math.sin(r)+v*Math.cos(r),b,h,d,r)
 B(cream,0,2.92,0,w,5.84,.22)
 B(umber,0,.9,.122,w,1.78,.057)
 const n=Math.max(1,Math.round(w/1.14)),b=w/n
 for(let i=0;i<n;i++){
  const u=(i+.5)*b-w/2
  B(stave,u,.91,.157,b-.019,1.44,.029)
  if(b<.41)continue
  for(const [y,h] of [[.658,.806],[1.344,.451]]){
   for(const [m,inset,v] of [[umber,.127,.175],[bevel,.154,.181],[walnut,.208,.188],[stave,.242,.195]])
    B(m,u,y,v,b-inset,h-inset+.126,.011)
  }
 }
 for(const [m,y,h,v,d] of [[umber,.117,.18,.179,.091],[bevel,.224,.042,.183,.076],
   [bevel,1.601,.052,.18,.072],[field,1.683,.114,.193,.095],[umber,1.756,.035,.206,.111],
   [bevel,1.807,.067,.219,.119],[fillet,1.831,.011,.282,.008],
   [limestone,4.17,.052,.146,.11],[cream,4.31,.225,.142,.125],[white,4.459,.085,.181,.172]])
  B(m,0,y,v,w,h,d)
}
const north=(a,b,z)=>run((a+b)/2,z,0,b-a)
const south=(a,b,z)=>run((a+b)/2,z,P,b-a)
const west=(x,a,b)=>run(x,(a+b)/2,P/2,b-a)
const east=(x,a,b)=>run(x,(a+b)/2,-P/2,b-a)
west(34,-21.5,-11.5)
// Court-side opening is offset on sheet 94618610. Multi-light oak doors
// above kick panels, like those beyond the information desk in R-landing2.
{
 const z=-19.38
 const glass=new T.MeshStandardMaterial({color:0xc2d0d2,roughness:.31,emissive:0x57595b})
 const B=(m,u,y,w,h,t,v)=>box(m,34+v,y,z+u,t,h,w)
 B(umber,0,1.58,2.77,3.12,.13,.243)
 for(const a of [-1,1]){
  const u=a*.592
  B(field,a*1.302,1.62,.222,3.18,.167,.309)
  B(bevel,a*1.302,1.62,.127,3.18,.025,.397)
  B(stave,u,1.548,1.16,3.025,.075,.333)
  B(umber,u,.574,.95,.872,.027,.378)
  B(bevel,u,.574,.866,.794,.024,.401)
  B(field,u,.574,.794,.719,.023,.416)
  B(glass,u,2.047,.913,1.755,.016,.379)
  for(let i=-1;i<=1;i++)B(walnut,u+i*.228,2.047,.034,1.78,.036,.399)
  for(let i=-2;i<=2;i++)B(walnut,u,2.047+i*.291,.934,.032,.032,.399)
  B(brass,a*.098,1.166,.066,.329,.024,.389)
  orb(brass,34.438,1.17,z+a*.098,.055,.05,.05)
 }
 for(const [m,w,h,y] of [[field,2.92,.133,3.123],[umber,2.97,.046,3.2125],[bevel,3.03,.071,3.271]])
  B(m,0,y,w,h,.256,.298)
}

const eastHalf=1.6+.04
east(54.5,-25.5,-18.5-eastHalf);east(54.5,-18.5+eastHalf,-11.5)
// Cut the plaster and all dado courses 40 mm back from each finished
// jamb. The plaster over the lintel fills the same rough opening.
const gateHalf=1.4+.04
for(const [wall,z] of [[north,-25.5],[south,-11.5]]){
 wall(43,48-gateHalf,z);wall(48+gateHalf,54.5,z)
}
south(34,39,-11.5)
south(31,34,-21.5)
west(31,-45,-41)
west(31,-31.5,-21.5)
north(31,37,-45)
east(45,-45,-41)
south(34.6,45,-41)
// The arcade behind the stair replaces the east lining of this passage.
north(31,36.16,-5.5)
south(31,38.72,4)
south(33.35,34.6,-31.5)
east(33.35,-31.5,-29.47)
north(37.66,39,-29.62)
// Close the cut ends of the landing walls, including the projecting rails.
box(cream,33.255,2.92,-29.454,.404,5.84,.032)
box(cream,37.644,2.92,-29.532,.032,5.84,.416)
function tablet(label,x,y,z,w,r=0){
 const B=(m,d,b,h,t)=>box(m,x+d*Math.sin(r),y,z+d*Math.cos(r),b,h,t,r)
 B(walnut,0,w+.135,.458,.106);B(bevel,.05,w+.085,.402,.036);B(brass,.078,w+.032,.351,.024)
 const map=paint(1608,180,c=>{
  c.fillStyle='#f6edd6';c.fillRect(0,0,1608,180)
  c.fillStyle='#34251b';c.font='117px "Times New Roman",serif';c.textAlign='center'
  if('letterSpacing' in c)c.letterSpacing='8px'
  c.fillText(label,804,130,1455)
 })
 face(new T.MeshStandardMaterial({map,roughness:.72}),x+.092*Math.sin(r),y,z+.092*Math.cos(r),w,.32,r)
 for(let a of [-1,1])orb(brass,x+.1*Math.sin(r)+a*(w/2-.055)*Math.cos(r),y,z+.1*Math.cos(r)-a*(w/2-.055)*Math.sin(r),.014,.014,.014)
}
function gate(x,z,r,w,label,rough=w+.01){
 const B=(m,u,y,v,b,h,t)=>box(m,x+u*Math.cos(r)+v*Math.sin(r),y,z-u*Math.sin(r)+v*Math.cos(r),b,h,t,r)
 B(cream,0,4.665,0,rough,2.35,.22)
 for(let a of [-1,1]){
  const u=a*(w/2+.134)
  B(stave,u,1.79,0,.265,3.54,.59)
  B(bevel,u,1.85,.3,.202,3.25,.04)
  B(stave,u,1.85,.324,.144,3.15,.023)
  B(walnut,u,.203,0,.268,.354,.68)
  for(const [y,b] of [[3.31,.312],[3.4,.375],[3.48,.442]])B(field,u,y,0,b,.082,.68)
 }
 for(const [y,h,b,m] of [[3.55,.137,.77,field],[3.662,.074,.83,bevel],[3.94,.5,.68,stave],[4.224,.068,.8,umber],[4.294,.076,.93,field]])
  B(m,0,y,0,w+b,h,b*.89)
 tablet(label,x+.35*Math.sin(r),3.939,z+.35*Math.cos(r),w-.09,r)
}
gate(54.5,-18.5,-P/2,3.2,'RIGSDAGSGÅRDEN',2*eastHalf)
gate(48,-25.5,0,2.8,'TILHØRERLOGEN',2*gateHalf)
gate(48,-11.5,P,2.8,'SIDEGANG',2*gateHalf)
gate(41,-61,0,2.8,'FÆLLESSALEN',2*gateHalf)
tablet('FÆLLESSALEN  →',31.22,2.64,-23.48,2.78,P/2)
tablet('FÆLLESSALEN  →',32.94,2.74,-44.8,2.76)
tablet('P A T E R N O S T E R',35.5,3.89,-29.29,3.12)
// A four-metre clear arch under each cross-guard. The stepped stone
// courses turn through the reveal and read from both flights and foyer.
const springLine=2.98
const stairHead=new T.Shape()
stairHead.moveTo(-2.5,2.85);stairHead.lineTo(-2.5,0)
stairHead.absellipse(0,0,2.23,1.78,P,0,true)
stairHead.lineTo(2.5,0);stairHead.lineTo(2.5,2.85);stairHead.closePath()
function archCourse(inner,outer,lo=0,hi=P){
 const profile=new T.Shape()
 profile.absellipse(0,0,2+inner,1.55+inner,lo,hi,false)
 profile.absellipse(0,0,2+outer,1.55+outer,hi,lo,true)
 profile.closePath()
 return profile
}
const voussoir=0x93806a,keyStone=0x695343
const courses=[
 [stairHead,cream,.38],
 [archCourse(0,.35),limestone,.48],
 [archCourse(.037,.081),white,.528],
 [archCourse(.259,.316),cream,.514],
 [[archCourse(-.014,.38,.67,.82),archCourse(-.014,.38,P-.82,P-.67),
   archCourse(-.022,.385,P/2-.186,P/2+.186)],voussoir,.57,4],
 [archCourse(-.063,.44,P/2-.106,P/2+.106),keyStone,.625,4]
].map(([shape,m,depth,curveSegments=20])=>[
 new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments}).translate(0,0,-depth/2),m
])
for(let a of [-1,1]){
 const z=-18.5+8.5*a
 // Returns are outside the 4m stair aperture; the open west cheek on
 // the north flight gives the lift its full landing.
 if(a>0)west(38.72,-11.5,-10)
 east(43.28,a<0?-27:-11.5,a<0?-25.5:-10)
 for(let x of [38.72,43.28]){
  const z0=a<0&&x<41?-27:-18.5+7*a
  box(stave,x,1.03,z0,.54,2.02,.37)
  for(let [y,w,h,m] of [[.17,.58,.28,walnut],[1.88,.56,.11,umber],[1.99,.62,.129,field],[2.09,.55,.073,bevel]])
   box(m,x,y,z0,w,h,w*.79)
  box(marble,x,3.29,z0,.45,2.34,.42)
  for(let [y,b,h] of [[4.13,.53,.08],[4.27,.62,.2],[4.42,.74,.1],[4.54,.89,.14]])
   box(limestone,x,y,z0,b,h,b*.86)
 }
 const axis=z-a*.13
 for(const [g,m] of courses)obj(g,m,41,springLine,axis,1,1,1)
 for(const side of [-1,1]){
  const x=41+side*2.175
  box(limestone,x,1.5,axis,.35,springLine,.48)
  for(const [u,w,d,m] of [[.059,.044,.528,white],[.2875,.057,.514,cream]])
   box(m,41+side*(2+u),1.5,axis,w,springLine,d)
  for(const y of [1.86,springLine-.09])box(voussoir,x+side*.025,y,axis,.40,.207,.57)
  box(voussoir,x+side*.03,.19,axis,.41,.35,.55)
 }
 // Taller key on the stair face; the direction tablet sits on the reverse.
 box(keyStone,41,5.076,axis+a*.24,.51,.28,.16)
 box(keyStone,41,5.313,axis+a*.221,.423,.203,.13)
 box(white,41,5.632,axis+a*.21,4.57,.196,.24)
 tablet('↑   VANDREHALLEN   ·   1. SAL',41,5.212,axis-a*.239,3.62,a<0?0:P)
}
south(38.72,43.28,4)
// Groin vaults over the clear span, then smaller matching bays through
// the turn to Fællessalen. The stair apertures have no ceiling or floor.
const plaster=new T.MeshStandardMaterial({color:0xfff6e5,vertexColors:true,roughness:.92})
const positions=[],normals=[],colors=[],indices=[]
// Each web spans from its diagonal seams to an arched opening.
// Rotate the web in plan before stretching the unit bay to its actual span.
for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
  for(const fascia of [false,true]){
    let start=positions.length/3
    for(let i=0;i<=32;i++){
      const angle=(i-16)*P/32,x=Math.sin(angle),h=Math.cos(angle)
      for(let j=0;j<2;j++){
        const z=fascia?1:(j?1:Math.abs(x))
        positions.push(u*x-v*z,fascia&&j?5.725:4.54+1.01*h,v*x+u*z)
        if(fascia)normals.push(-v,0,u)
        else normals.push(-u*x,-h/1.01,-v*x)
        const light=fascia?.93:.74+.26*h
        colors.push(light,light,light)
      }
      if(i){
        const k=start+i*2
        if(i!==1||fascia)indices.push(k-2,k,k-1)
        if(i!==32||fascia)indices.push(k-1,k,k+1)
      }
    }
  }
}
const bay=tintedVaultGeometry(positions,normals,colors,indices)
function vault(a,b,c,d){
 const x=(a+b)/2,z=(c+d)/2
 obj(bay,plaster,x,0,z,(b-a)/2,1,(d-c)/2)
 box(cream,x,5.776,z,b-a,.138,d-c)
}
// 94618610: two substantial piers and two wall responds, three passages
// on 4.3 m centres. The two sides of the arcade meet separate vaults.
for(const [a,b] of [[34,38.72],[38.72,44.65],[44.65,50],[50,54.5]])vault(a,b,-25.5,-11.5)
{
 const x=44.65,spring=3.22,r=1.61
 const edgingStone=surface('marble_01',.52,1.2,0xdfd5c2)
 for(const offset of [-6.45,-2.15,2.15,6.45]){
  const z=-18.5+offset
  shadow(x,z,3.8,2.55,.041)
  box(cream,x,spring/2,z,1.57,spring,1.08)
  // Wainscot returns around the plinth. Recessed fields on each face.
  box(umber,x,.774,z,1.614,1.496,1.125)
  for(const a of [-1,1]){
   for(const [m,p,inset] of [[field,.812,.04],[umber,.826,.178],[bevel,.84,.231],[stave,.85,.285]]){
    box(m,x+a*p,.777,z,.019,1.24-inset,1.115-inset)
    box(m,x,.777,z+a*(p-.245),1.6-inset,1.24-inset,.019)
   }
  }
  for(const [y,h,extra,m] of [[.147,.224,.16,walnut],[.279,.044,.123,bevel],[1.365,.04,.143,umber],
      [1.435,.105,.17,field],[1.513,.051,.23,bevel],[1.572,.065,.14,edgingStone],
      [2.927,.072,.097,limestone],[3.055,.186,.139,edgingStone],[3.173,.05,.215,limestone],
      [3.225,.057,.27,edgingStone]])
   box(m,x,y,z,1.57+extra,h,1.08+(Math.abs(offset)>6?Math.min(extra,.22):extra))
 }
 // A continuous curved intrados instead of a ring of intersecting blocks.
 const arch=new T.Shape()
 arch.moveTo(-7,0)
 for(const u of [-4.3,0,4.3]){
  arch.lineTo(u-r,0)
  arch.absellipse(u,0,r,1.54,P,0,true)
 }
 arch.lineTo(7,0);arch.lineTo(7,2.48);arch.lineTo(-7,2.48);arch.closePath()
 const web=new T.ExtrudeGeometry(arch,{depth:1.57,bevelEnabled:false,curveSegments:26})
 const trim=new T.Shape()
 trim.absellipse(0,0,r+.01,1.55,0,P,false)
 trim.absellipse(0,0,r+.098,1.638,P,0,true)
 trim.closePath()
 const rim=new T.ExtrudeGeometry(trim,{depth:.044,bevelEnabled:false,curveSegments:26})
 obj(web,cream,x-.785,spring,-18.5,1,1,1,P/2)
 for(const z of [-22.8,-18.5,-14.2]){
  for(const a of [-1,1])obj(rim,0xe5d6be,x+a*.8-.022,spring,z,1,1,1,P/2)
 }
}
for(const z of [-25.5,-11.5])for(const x of [34,38.72,44.65,50,54.5]){
 for(const [y,b,h] of [[4.18,.59,.082],[4.325,.67,.212],[4.466,.83,.089],[4.556,.97,.094]])
  box(limestone,x,y,z+(z<-18?.19:-.19),b,h,b*.55)
}
vault(31,34,-25.5,-21.5)
vault(31,33.35,-29.47,-25.5)
vault(33.35,39,-29.47,-25.5)
vault(39,43.28,-27,-25.5)
vault(38.72,43.28,-11.5,-10)
vault(31,33.35,-31.5,-29.47)
// Carry the existing passage rhythm around the court-side stair returns.
// North: stop the first bay at the rear of the lift (z=-31.5).
for(let j=0;j<2;j++){
 for(const z of [-41+j*4.75,-5.5+j*4.75]){
  vault(31,34.6,z,z+4.75)
 }
}
box(marble,37.44,.007,-7.75,2.56,.046,4.5)
for(const z of [-36.25,-.75]){
 box(marble,36.66,.007,z,4.12,.046,9.5)
 edging(35.39,z,.107,9.47)
}
box(marble,32.8,.007,-.75,3.6,.046,9.5)
edging(31.53,-.75,.107,9.47)
for(const [a,b] of [[31,34.6],[34.6,39.5],[39.5,42.5],[42.5,45]])vault(a,b,-45,-41)
// 94618610, rounded end: the last groin vault opens through a narrow
// central doorway into a separate lobby. Keep the existing x=41 aisle;
// the drawing places the two thresholds near z=-52 and -61.
{
 stone(37,45,-61,-45)
 west(37,-61,-45);east(45,-61,-45)
 north(30,41-gateHalf,-61);north(41+gateHalf,52,-61)
 vault(37,45,-52.25,-45)
 for(const a of [-1,1]){
  const x=41+a*1.5
  box(marble,x,2.34,-45,.62,4.62,.76)
  for(const [m,y,h,w] of [[limestone,.17,.28,.81],[white,.38,.14,.73],
      [limestone,4.17,.1,.7],[cream,4.31,.2,.79],[white,4.46,.1,.93]])
   box(m,x,y,-45,w,h,w+.12)
 }
 // The two cap rails reach .13+.286 m from the partition centre.
 // Return the lining past both, keeping the 1.80 m clear width.
 const half=.9+.04
 for(const [a,b] of [[37,41-half],[41+half,45]]){
  north(a,b,-52.12);south(a,b,-52.38)
 }
 box(cream,41,4.55,-52.25,2*half,2.58,.48)
 for(const a of [-1,1]){
  box(stave,41+a*.96,1.66,-52.25,.12,3.28,.85)
  box(limestone,41+a*1.07,1.69,-52.25,.17,3.33,.68)
  box(white,41+a*1.07,.18,-52.25,.22,.31,.76)
 }
 for(const [m,y,h,w,t] of [[field,3.27,.13,2.14,.85],[limestone,3.4,.15,2.33,.68],
    [white,3.522,.1,2.48,.78],[cream,3.618,.1,2.59,.88]])
  box(m,41,y,-52.25,w,h,t)
 tablet('UDGANG',41,3.94,-52.52,1.63,P)
 tablet('UDGANG  →',41,2.74,-41.24,2.24,P)
 box(cream,41,5.776,-56.625,8,.138,8.75)
 for(const a of [-1,1]){
  for(const [y,h,d] of [[4.83,.72,.16],[5.23,.1,.23],[5.35,.15,.32],
     [5.47,.09,.43],[5.59,.16,.58],[5.68,.06,.75]]){
   box(white,41+a*(4-d/2),y,-56.625,d,h,8.75)
   box(white,41,y,-56.625+a*(4.375-d/2),8-2*d,h,d)
  }
  for(const [z,len] of [[-48.625,6.1],[-56.625,7.15]]){
   edging(41+3.28*a,z,.108,len)
   edging(41,z+a*len/2,6.56,.108)
  }
  // Opposed side doors near the inner end of the lobby.
  const x=41+a*4,z=-53.61
  box(umber,x-a*.288,1.58,z,.09,3.12,1.39)
  box(stave,x-a*.34,1.56,z,.055,3.04,1.14)
  for(const [y,h] of [[.72,.97],[2.12,1.48]]){
   box(umber,x-a*.377,y,z,.03,h,.91)
   box(bevel,x-a*.396,y,z,.02,h-.064,.845)
   box(field,x-a*.411,y,z,.02,h-.146,.763)
  }
  box(brass,x-a*.44,1.22,z+.45,.062,.27,.078)
  orb(brass,x-a*.495,1.21,z+.45,.068,.064,.064)
  box(field,x-a*.325,3.18,z,.154,.14,1.54)
 }
}

// R-landing2: suspended metal basket, open ribs and downturned opal shades.
{
 const bronze=new T.MeshStandardMaterial({color:0x493122,metalness:.55,roughness:.36})
 const hoop=new T.TorusGeometry(1,.026,7,48)
 for(const x of [41,47.55]){
  const z=-18.5
  cyl(bronze,x,5.52,z,.127,.067,.276,32)
  cyl(bronze,x,5.258,z,.019,.524)
  for(const [h,r] of [[5.043,.099],[4.961,.133],[4.037,.753],[3.923,.704],[3.798,.446],[3.616,.159]])
   obj(hoop,bronze,x,h,z,r,r,.79,0,P/2)
  cyl(bronze,x,3.98,z,.705,.102,.755,48)
  cyl(bronze,x,3.719,z,.159,.171,.46,32)
  orb(brass,x,3.545,z,.131,.17,.131)
  orb(bronze,x,3.365,z,.055,.091,.055)
  for(let i=0;i<12;i++){
   const a=i*P/6,dx=Math.sin(a),dz=Math.cos(a)
   const strut=(y,r,h,s,t)=>{
    const k=(r+s)/2
    box(bronze,x+dx*k,(y+h)/2,z+dz*k,t,Math.hypot(y-h,r-s),t,a,Math.atan2(r-s,y-h))
   }
   strut(4.99,.093,4.035,.74,.018)
   strut(3.932,.703,3.798,.436,.034)
   strut(3.997,.706,3.898,.887,.031)
   const u=x+dx*.887,v=z+dz*.887
   cyl(bronze,u,3.824,v,.104,.159,.032)
   cyl(brass,u,3.747,v,.106,.017)
   cyl(glow,u,3.659,v,.084,.162,.102)
   orb(glow,u,3.587,v,.084,.049,.084)
   orb(brass,x+dx*.732,3.985,z+dz*.732,.034,.034,.034)
  }
  const bulb=new T.PointLight(0xffdaa4,26,10);bulb.position.set(x,4.08-.8,z);batch.scene.add(bulb)
 }
}
for(const [x,z] of [[36.36,-18.5],[52.25,-18.5],[32.5,-23.5],[32.8,-33.875],[32.8,-38.625],[32.8,-43],[41,-43],[41,-48.625],[41,-56.625]]){
 cyl(white,x,5.48,z,.39,.135,.51,32)
 cyl(brass,x,4.88,z,.025,1.17)
 cyl(brass,x,4.31,z,.287,.123,.089,28)
 orb(glow,x,4.067,z,.345,.318,.345)
 cyl(brass,x,4.032,z,.354,.041,.354,28)
 orb(brass,x,3.747,z,.077,.081,.077)
}
}

{
// Grand entrance stairs. Ground-local: 9 risers, a 2m landing, then 27 risers.
// R-landing1 / R-stair2. Bake the small occlusion gradients into the
// mouldings and stone profiles: the foyer lights don't cast stair shadows.
function relief(){
 const pos=[],uv=[],rgb=[],index=[]
 function quad(...corners){
  const n=pos.length/3
  for(const [x,y,z,u,v,l] of corners){
   pos.push(x,y,z);uv.push(u,v);rgb.push(l,l,l)
  }
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 return {quad,finish}
}
const carving=relief(),steps=relief()
// Local sequence keeps grain and mineral flecks independent of the scene seed.
let state=3071
const noise=()=>((state=state*16807%2147483647)/2147483647)
const stoneMap=paint(256,256,c=>{
 c.fillStyle='#625f58';c.fillRect(0,0,256,256)
 for(let i=0;i<27000;i++){
  c.fillStyle=i%3?'#1e1b172d':'#fff9e833'
  c.fillRect(noise()*256,noise()*256,.5+noise()*1.7,.45+noise())
 }
})
stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.anisotropy=8
const graphite=new T.MeshStandardMaterial({map:stoneMap,vertexColors:true,roughness:.43})
const border=new T.MeshStandardMaterial({map:stoneMap,color:0x817e78,roughness:.37})
const strip=new T.MeshStandardMaterial({color:0xe9cd94,emissive:0x463418,roughness:.27,metalness:.34})
// The face of each board runs with the member; small medullary rays cross it.
const grain=paint(512,256,c=>{
 c.fillStyle='#ffe9cb';c.fillRect(0,0,512,256)
 for(let i=0;i<410;i++){
  c.strokeStyle=i%3?'#70351327':'#fff9dc88'
  c.lineWidth=.25+noise()*1.5
  c.beginPath()
  for(let x=0;x<=512;x+=8)c.lineTo(x,i*.63+3*Math.sin(P*x/256+i*.034)+.61*Math.cos(P*x/64+i*.18))
  c.stroke()
 }
 for(let i=0;i<620;i++){
  c.fillStyle=i%3?'#fff5ce62':'#6f351a36'
  c.fillRect(noise()*512,noise()*256,1+noise()*5,.5+noise()*1.4)
 }
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=8
const honey=new T.MeshStandardMaterial({map:grain,color:0x9e7350,roughness:.35})
const quarter=honey.clone()
quarter.map=grain.clone();quarter.map.rotation=P/2
quarter.color.setHex(0x805939)
const oak=honey.clone();oak.vertexColors=true
const shadowLine=0x492c1b,bead=0xa77851

// Mitred frame, quirk, hollow and a bevel into the recessed floating field.
// Local +z faces out. The short closed cheek at the foot follows the rake.
function panel(x,y,z,yaw,w,h,slope=0){
 const a=Math.sin(yaw),b=Math.cos(yaw),scale=Math.min(1,w/.38,h/.44)
 const point=(u,v,d,l)=>[x+b*u+a*d,y+v+slope*u,z-a*u+b*d,v+z,u+x,l]
 const ring=(inset,d,l)=>{
  const u=w/2-inset*scale,v=h/2-inset*scale
  return [[-u,-v],[u,-v],[u,v],[-u,v]].map(([r,t])=>point(r,t,d*scale,l))
 }
 let rim=ring(0,0,.47)
 for(const profile of [[.009,.012,1.05],[.022,.013,1.1],[.026,.018,1.36],
  [.032,.018,1.17],[.038,.009,.64],[.041,.003,.29],[.047,.003,.44],
  [.064,.011,.97],[.069,.011,.84]]){
  const next=ring(...profile)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   carving.quad(rim[i],rim[j],next[j],next[i])
  }
  rim=next
 }
 carving.quad(...rim)
}
function newel(x,y,z,w=.25,d=w){
 const foot=w===.319,sill=foot?.423:.266
 box(quarter,x,y+.55,z,w,1.09,d)
 box(honey,x,y+sill/2,z,w+.023,sill,d+.023)
 for(const [h,b,t,m] of [
  [.063,.043,.126,honey],[.136,.037,.021,bead],
  [sill-.045,.033,.014,shadowLine],[sill-.022,.049,.029,honey],[sill,.04,.016,bead],
  [.937,.022,.025,bead],[.958,.04,.017,shadowLine],[.98,.054,.03,honey],
  [1.01,.071,.029,bead],[1.058,.081,.068,honey],[1.105,.046,.026,bead]
 ])box(m,x,y+h,z,w+b,t,d+b)
 for(let i=0;i<4;i++){
  const t=i*P/2,a=i%2?d:w,b=i%2?w:d
  panel(x+b/2*Math.sin(t),y+(sill+.934)/2,z+b/2*Math.cos(t),t,a-.018,.909-sill)
 }
}
const spindle=new T.LatheGeometry([
 [.052,0],[.052,.085],[.056,.098],[.056,.125],[.041,.154],
 [.029,.218],[.028,.29],[.046,.38],[.062,.45],[.064,.51],
 [.058,.56],[.039,.61],[.031,.622],[.031,.64],[.047,.656],[.047,.684],
 [.029,.7],[.022,.765],[.027,.834],[.042,.896],[.052,.91],[.052,1]
].map(([r,h])=>new T.Vector2(r,h)),10)
const tint=[]
for(let i=0;i<spindle.attributes.position.count;i++){
 const h=spindle.attributes.position.getY(i)
 const l=h<.12||h>.9?.36:h>.61&&h<.656?.29:.68
 tint.push(l,l,l)
}
spindle.setAttribute('color',new T.Float32BufferAttribute(tint,3))

// Sweep level sections along each incline: the ends are plumb at the
// posts, and the spindle feet and necks seat inside both rebated rails.
function rail(x,y,z,X,Y,Z,closed=false){
 const run=Math.hypot(X-x,Z-z),dx=(X-x)/run,dz=(Z-z)/run,k=(Y-y)/run
 // Window light catches the polished crown above the darker moulding.
 const point=(t,[v,h,l])=>{
  const crown=Math.max(0,(h-.99)/.083)
  const light=l*(.91+.64*crown)
  return [x+dx*t-dz*v,y+k*t+h,z+dz*t+dx*v,t,h+v,light]
 }
 function sweep(profile,from=.078,to=run-.095){
  const outline=[...profile,...profile.slice().reverse().map(([v,h,l])=>[-v,h,l])]
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   carving.quad(point(from,a),point(from,b),point(to,b),point(to,a))
  }
 }
 sweep([[-.101,k?-.19:-.011,.56],[-.101,.153,.86],[-.095,.169,.48],
  [-.095,.18,.35],[-.113,.193,1.04],[-.113,.216,1.18],[-.096,.227,.79],[-.096,.242,1.14]])
 sweep([[-.079,.858,.43],[-.079,.881,.69],[-.092,.894,1.19],[-.092,.918,1.08],
  [-.082,.93,.53],[-.082,.944,.39],[-.105,.959,.93],[-.115,.99,1.1],
  [-.115,1.032,1.21],[-.106,1.055,1.3],[-.079,1.073,1.26]])
 const n=Math.round((run-.32)/.186),spacing=(run-.32)/n
 if(closed){
  const end=.16+2*spacing,mid=(.16+end)/2
  sweep([[-.081,.235,.71],[-.081,.865,.71]],.16,end)
  box(quarter,x+dx*end,y+k*end+.55,z+dz*end,.198,.629,.044)
  for(const side of [-1,1])
   panel(x+side*.081,y+k*mid+.55,z+dz*mid,side*P/2,end-.2,.59,-side*dz*k)
 }
 for(let i=closed?2:0;i<n;i++){
  const t=.16+(i+.5)*spacing
  obj(spindle,oak,x+dx*t,y+k*t+.204,z+dz*t,.88,.696,.88)
 }
}
// R-landing1: glazed court return opposite the low iron lunettes.
const alabaster=0xf6efdf,sandstone=0xc6b399,frame=0xe6d7b9,ironwork=0x342f28
const opal=new T.MeshStandardMaterial({color:0xbac8cb,emissive:0xabbcda,roughness:.34})
const amber=new T.MeshStandardMaterial({color:0xffe6af,emissive:0xc2985f})
// A straight jamb and true curved soffit with a recessed fanlight.
function reveal(r,h){
 const shape=new T.Shape()
 shape.moveTo(-1.75,1.58);shape.lineTo(-r,1.58);shape.lineTo(-r,h)
 shape.absarc(0,h,r,P,0,true)
 shape.lineTo(r,1.58);shape.lineTo(1.75,1.58)
 shape.lineTo(1.75,5.8);shape.lineTo(-1.75,5.8);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.235,bevelEnabled:false,curveSegments:20})
 return shadeReveal(g,.235)
}
// Cooler and deeper at the back of the plaster reveal and under the vault.
const plaster=new T.MeshStandardMaterial({color:alabaster,vertexColors:true,roughness:.89})
function shadeReveal(g,depth){
 const {position,normal}=g.attributes,colors=[]
 for(let i=0;i<position.count;i++){
  const t=position.getZ(i)/depth
  const l=normal.getZ(i)>.9?1:.59+.33*t
  colors.push(l,l,l+.025*(1-t))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}
const arch=reveal(1.34,3.54),lunette=reveal(.87,1.95)
// Continuous plaster soffits between the springing blocks, below the lip.
const web=new T.Shape()
web.absellipse(0,4.125,1.75,1.42,P,0,true,0)
web.lineTo(1.75,5.64);web.lineTo(-1.75,5.64);web.closePath()
const cove=shadeReveal(new T.ExtrudeGeometry(web,{depth:.265,bevelEnabled:false,curveSegments:26}),.265)
// R-landing1: pool the light against the plaster without adding per-bay lights.
const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffdea2');g.addColorStop(.33,'#ffbf6b80');g.addColorStop(1,'#ffbb5000')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
// Small repeating relief below the rail: shaded egg, rolled rim and dart.
// Instance one run along all four lips. Its local +Z faces the stair.
const ovolo=relief()
for(let i=0;i<80;i++){
 const u=(i+.5)*.175-7
 const pt=(x,y,d,l)=>[u+x,y,d,0,0,l]
 for(const k of [-1,1]){
  const lower=pt(0,-.061,.012,.51),upper=pt(0,.061,.017,1.11)
  const belly=pt(0,.009,.047,1.02),edge=pt(k*.057,.011,.006,.6)
  const a=pt(k*.047,-.044,.009,.52),b=pt(k*.056,.054,.013,1.12)
  const facet=(...p)=>ovolo.quad(...(k<0?p.reverse():p))
  facet(lower,a,edge,belly);facet(belly,edge,b,upper)
  facet(pt(k*.085,-.06,.025,.64),pt(k*.087,.063,.029,1.23),b,edge)
 }
}
const eggCourse=ovolo.finish()
// The first frosted screen backs onto the landing. Beyond it two rows
// of openings have different pitches: 3.5 m at the well, 4.75 m along
// the outer passage. Keep a solid return where the north lift intervenes.
const arcadeShape=new T.Shape()
arcadeShape.moveTo(-1.75,0)
arcadeShape.absellipse(0,0,1.39,1.58,P,0,true)
arcadeShape.lineTo(1.75,0);arcadeShape.lineTo(1.75,2.14)
arcadeShape.lineTo(-1.75,2.14);arcadeShape.closePath()
const arcadeDepth=.86
const arcadeWeb=shadeReveal(new T.ExtrudeGeometry(arcadeShape,
 {depth:arcadeDepth,bevelEnabled:false,curveSegments:18}),arcadeDepth)
// The two arcades have different pitches. Half groins spring at each
// row and meet on a straight crown; the last crown dies into the straight
// underside of the guard cornice. Local x=0 at crown, x=1 at arch.
const halfGroin=relief()
for(const sign of [-1,1]){
 const face=(...p)=>halfGroin.quad(...(sign<0?p.reverse():p))
 const ring=i=>{
  const angle=i*P/48,a=Math.sin(angle),h=Math.cos(angle)
  const pt=(x,z)=>[x,4.18+1.3185*h,sign*z,x,z,.68+.28*h]
  return [pt(a,a),pt(1,a),pt(a,1)]
 }
 for(let i=0;i<24;i++){
  const [a,b,c]=ring(i),[d,e,f]=ring(i+1)
  face(a,b,e,d);face(a,d,f,c)
 }
}
const returnVault=halfGroin.finish()
function courtReturn(dir,Z){
 const brick=0x6a3431
 // Close the narrow strip between the first respond and the lift shaft.
 const startBay=dir<0?4.5:3.5
 if(dir<0){
  box(alabaster,38.09,2.9,Z(3.47),.62,5.8,.08)
  box(alabaster,37.83,2.9,Z(4),.13,5.8,1.02)
  box(marble,38.24,.006,Z(4),.96,.046,1)
  box(alabaster,38.24,5.73,Z(4),.96,.15,1)
  box(alabaster,36.2,2.9,Z(4.44),3.35,5.8,.12)
 }else{
  box(alabaster,37.3,2.91,Z(.05),2.28,5.81,.1)
  box(alabaster,36.22,2.91,Z(4),.12,5.81,1.12)
 }
 for(const s of dir<0?[4.5,14]:[14]){
  const z=Z(s===14?13.872:4.628)
  box(quarter,36.65,.754,z,4.15,1.46,.096)
  box(honey,36.65,1.498,z,4.15,.095,.15)
  box(brick,36.65,.136,z,4.15,.204,.18)
 }
 // Abaci, recessed stone necks and broad square shafts. The second row
 // frames the existing ground passage without reducing its clear width.
 for(const [x,pitch,start,n] of [[36.81,(14-startBay)/3,startBay,3],[34.93,4.75,4.5,2]]){
  const k=pitch/3.5
  for(let i=0;i<=n;i++){
   const end=i===0||i===n
   const z=Z(start+pitch*i+(i===0?1:i===n?-1:0)*.18*k)
   const w=(end?.36:.72)*k
   box(alabaster,x,1.87,z,.84,3.74,w)
   for(const [y,h,d,m] of [[.135,.207,.975,brick],[.276,.076,.941,sandstone],
     [3.226,.074,.902,sandstone],[3.432,.338,.965,sandstone],
     [3.422,.24,.983,frame],[3.641,.095,1.046,sandstone],[3.714,.054,1.09,frame]])
    box(m,x,y,z,d,h,w+d-.84)
   if(i<n)obj(arcadeWeb,plaster,x-arcadeDepth/2,3.73,Z(start+pitch*(i+.5)),k,1,1,P/2)
  }
 }
 // Tuck the springing into the arch faces. On the south, continue the
 // same rhythm over the recessed first screen alongside the flight.
 const span=(14-startBay)/3
 for(let i=0;i<2;i++)
  obj(returnVault,plaster,35.87,0,Z(6.875+4.75*i),.52,1,2.375,P)
 for(let i=dir<0?0:-1;i<3;i++){
  const z=Z(startBay+(i+.5)*span)
  if(i>=0)obj(returnVault,plaster,35.87,0,z,.52,1,span/2)
  obj(returnVault,plaster,38.72,0,z,1.91,1,span/2,P)
 }
 // Low oak rail on the passage side, below the cross-stair sightline.
 box(quarter,34.92,.454,Z(9.25),.34,.86,9.5)
 box(honey,34.92,.906,Z(9.25),.44,.085,9.5)
 box(brick,34.92,.145,Z(9.25),.41,.226,9.5)
 // Three-light sashes at the far court wall, set behind deep plaster
 // cheeks. Carry the masonry through the adjoining wall and vault.
 box(alabaster,31.03,2.915,Z(9.25),.16,5.83,9.5)
 for(const s of [6.875,11.625]){
  const z=Z(s)
  box(opal,31.14,2.78,z,.042,3.85,2.86)
  for(const a of [-1,1]){
   box(alabaster,31.195,2.89,z+a*1.8925,.227,5.78,.965)
   box(frame,31.25,2.78,z+a*1.413,.155,3.86,.078)
  }
  for(let i=1;i<12;i++)box(frame,31.195,2.78,z+(i-6)*.234,.071,3.85,i%4?.028:.073)
  for(let i=1;i<12;i++)box(frame,31.192,.86+i*.32,z,.059,i===8?.086:.028,2.79)
  box(alabaster,31.19,5.236,z,.225,1.09,2.86)
  box(honey,31.19,.442,z,.221,.827,2.86)
  box(marble,31.208,.854,z,.254,.093,3.02)
  box(brick,31.21,.138,z,.229,.214,4.75)
  // Keep the drop on the stair side of the capitals.
  const x=37.91
  cyl(brass,x,4.816,z,.023,1.53)
  cyl(brass,x,4.066,z,.22,.11,.08)
  orb(glow,x,3.84,z,.238,.256,.238)
  orb(brass,x,3.582,z,.061,.052,.061)
  shadow(x,z,2.41,1.85,.042)
 }
}
function wells(dir,Z){
 courtReturn(dir,Z)
 for(const side of [-1,1]){
  // The south screen can sit behind the responds. The north screen
  // is pulled up to the lift casing instead.
  const x=side<0&&dir>0?36.4:41+side*2.59,yaw=-side*P/2
  const glazed=side<0
  const bays=glazed?1:4,length=bays*3.5
  box(alabaster,x+side*.07,2.911,Z(length/2),.135,5.81,length)
  box(marble,41+side*2.35,.002,Z(7),.73,.046,14)
  for(const s of [.05,13.95])box(alabaster,41+side*2.32,2.91,Z(s),.7,5.81,.1)
  for(let j=0;j<bays;j++){
   const z=Z(1.75+3.5*j)
   // u is parallel to the run; v increases into the well.
   const B=(m,u,y,v,w,h,d,angle=0)=>box(m,x-side*v,y,z+side*u,w,h,d,yaw,0,angle)
   const small=!glazed&&j<2
   if(glazed||small){
    const r=small?.87:1.34,h=small?1.95:3.54
    obj(small?lunette:arch,plaster,x,0,z,1,1,1,yaw)
    B(small?amber:opal,0,(1.59+h+r)/2,.016,2*r+.02,h+r-1.59,.025)
    if(small){
     // Diamond leadwork and a central oval in the low round-headed grille.
     for(const a of [-1,1])for(let i=-5;i<=5;i++)
      B(ironwork,i*.305,2.39,.046,.017,1.56,.024,a*.64)
     B(ironwork,0,1.937,.077,1.78,.06,.09)
     orb(ironwork,x-side*.096,2.403,z,.015,.282,.197)
     orb(amber,x-side*.106,2.403,z,.015,.256,.17)
     for(const k of [-1,1]){
      const u=k*1.41
      face(wash,x-side*.241,2.235,z+side*u,.935,1.32,yaw)
      B(brass,u,2.328,.258,.049,.245,.056)
      B(brass,u,2.344,.337,.036,.034,.185)
      orb(brass,x-side*.421,2.321,z+side*u,.057,.048,.057)
      orb(glow,x-side*.421,2.224,z+side*u,.077,.094,.077)
     }
    }else{
     for(let i=1;i<12;i++)B(frame,(i-6)*.223,3.62,.068,i%4?.024:.071,2.56,.06)
     for(let i=0;i<=9;i++)B(frame,0,2.53+i*.25,.068,2.71,i===4?.071:.024,.066)
     for(const k of [-1,1]){
      const u=k*.623
      B(shadowLine,u,1.232,.105,1.24,2.43,.148)
      for(const [y,h] of [[.454,.678],[1.596,1.458]]){
       panel(x-side*.179,y,z+side*u,yaw,1.116,h)
      }
      B(quarter,k*1.282,1.238,.247,.155,2.462,.148)
      orb(brass,x-side*.295,1.13,z+k*.111,.057,.044,.044)
     }
     for(const [y,h,v,m] of [[2.391,.1,.264,honey],[2.482,.108,.248,shadowLine],[2.56,.058,.285,bead]])
      B(m,0,y,v,2.8,h,.148)
     // Stylised folded leaves in the narrow carved band below the fanlight.
     for(let i=-10;i<=10;i++){
      const u=i*.126
      for(const k of [-1,1]){
       const p=(a,b,d,l)=>[x-side*d,2.482+b,z+side*(u+k*a),a,b,l]
       const root=p(0,-.021,.32,.56),tip=p(.06,.029,.32,.82)
       const ridge=p(.027,.009,.35,1.4)
       const leaf=[root,p(.044,-.021,.329,.65),tip,p(.008,.028,.33,1.09)]
       if(k<0)leaf.reverse()
       carving.quad(leaf[0],leaf[1],ridge,leaf[3])
       carving.quad(leaf[2],leaf[3],ridge,leaf[1])
      }
     }
    }
   }else B(alabaster,0,3.69,.122,3.5,4.22,.226)
   if(!glazed){
    B(shadowLine,0,.833,.14,3.5,1.652,.192)
    for(let i=-1;i<=1;i++){
     B(quarter,1.16*i,.859,.249,1.123,1.41,.03)
     panel(x-side*.264,.859,z+side*1.16*i,yaw,1.073,1.327)
    }
    for(const [y,h,m] of [[.108,.163,honey],[1.557,.051,bead],[1.632,.099,honey],[1.715,.057,bead],[1.782,.075,honey]])
     B(m,0,y,.27,3.5,h,.178)
   }else for(const k of [-1,1])B(quarter,k*1.55,.873,.143,.4,1.707,.239)
   if(!glazed&&j<3){
    // Paired clerestory lights, divided by a miniature stone pier.
    B(sandstone,0,4.03,.244,1.49,.89,.053)
    for(const k of [-1,1]){
     B(amber,k*.335,4.033,.273,.611,.706,.021)
     B(sandstone,0,4.03+k*.402,.31,1.602,.097,.141)
     B(frame,0,4.03+k*.302,.323,.187,.117,.146)
    }
    B(frame,0,4.03,.315,.094,.544,.12)
   }
   obj(cove,plaster,x-side*.22,0,z,1,1,1,yaw)
   for(const k of [-1,1]){
    for(const [y,h,w,v] of [[3.71,.074,.21,.304],[3.91,.336,.302,.341],[4.12,.091,.337,.4]])
     B(sandstone,k*(1.75-w/2),y,v,w,h,.19)
   }
  }
  // Pale projecting fascia and a shadow line below the oak guard.
  obj(eggCourse,plaster,41+side*2.049,5.647,Z(7),1,1,1,yaw)
  for(const [y,h,w,m] of [[5.536,.075,.504,sandstone],[5.647,.151,.60,frame],[5.765,.093,.69,alabaster],[5.894,.139,.715,frame],[5.988,.051,.747,alabaster]]){
   // Cut back the buried side of the lowest course to meet the crown.
   const inset=glazed&&y===5.536?.37:0
   box(m,41+side*(2.65-w/2)+inset/2,y,Z(7),w-inset,h,14)
  }
 }
}
// One shared stone flight mesh. Run increases along local +z. Above the
// black margins the darkening tightens against the skirt, not across the walk.
function course(s,top,depth,step){
 const h=step?1/6:.24
 const profile=step?[
  [0,-h,.34],[.017,-h+.011,.52],[.017,-h+.037,.82],
  [.017,-.071,.77],[.017,-.055,.33],[.003,-.047,.47],
  [.001,-.043,.97],[.001,-.006,.98],[.006,0,1.25],
  [.027,0,1.02],[depth-.075,0,.93],[depth-.016,0,.66],[depth,0,.38]
 ]:[[0,0,s===3?.79:.54],[.026,0,.99],[depth-.075,0,1],[depth,0,s===3?.54:.38]]
 const pt=([x,weight],[t,v,l])=>[x,top+v,s+t,x*1.25,(s+t+v)*1.25,l*weight]
 function band(cols){
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   for(let i=1;i<cols.length;i++){
    const u=cols[i-1],v=cols[i]
    steps.quad(pt(u,a),pt(u,b),pt(v,b),pt(v,a))
   }
  }
 }
 band([[-2,.11],[-1.69,.13],[-1.57,.21],[-1.47,.24]])
 band([[-1.47,.81],[-1.24,1],[-.494,1],[-.49,.57],[-.486,.98],
  [.486,.98],[.49,.57],[.494,1],[1.24,1],[1.47,.81]])
 band([[1.47,.24],[1.57,.21],[1.69,.13],[2,.11]])
}
for(const [start,base,count] of [[0,.03,9],[5,1.53,27]])
 for(let i=0;i<count;i++)course(start+i/3,base+(i+1)/6,1/3,true)
// One folded soffit through both flights and the intermediate landing.
// The pale plaster finish and moulded string are inferred. Keep the
// 24 cm section and the original stair line beneath the dark stone steps.
const lining=relief()
const profile=[
 [0,-.24,1],[1.73,-.24,.92],[1.89,-.24,.72],[1.935,-.24,.56],
 [1.948,-.256,.88],[1.998,-.256,.85],[2.012,-.24,1],
 [2.012,-.212,.93],[2.004,-.204,.64],[2.004,-.066,.96],
 [2.017,-.061,.61],[2.017,-.032,1],[1.997,-.032,.94],
 [1.997,-.003,.86],[0,-.003,.86]
]
const folds=[[0,.03],[3,1.53],[5,1.53],[14,6.03]]
for(let i=1;i<folds.length;i++){
 const [s,y]=folds[i-1],[t,h]=folds[i]
 for(const sign of [-1,1]){
  const pt=(a,b,[x,v,l])=>[sign*x,b+v,a,x,a,l]
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   const quad=[pt(s,y,a),pt(s,y,b),pt(t,h,b),pt(t,h,a)]
   lining.quad(...(sign<0?quad.reverse():quad))
  }
 }
}
const soffit=lining.finish()
for(const s of [3,4])course(s,1.53,1,false)
const flight=steps.finish()
for(const dir of [-1,1]){
 const Z=s=>-18.5+dir*(8.5+s)
 obj(flight,graphite,41,0,Z(0),1,1,1,dir===1?0:P)
 for(const [start,base,count] of [[0,.03,9],[5,1.53,27]]){
  for(let i=0;i<count;i++){
   const s=start+i/3,top=base+(i+1)/6
   box(border,41,top-1/12-.003,Z(s+(1/3+.018)/2),4,1/6-.006,1/3-.018)
   box(strip,41,top-.0025,Z(s+.009),2.94,.008,.017)
  }
 }
 obj(soffit,plaster,41,0,Z(0),1,1,1,dir===1?0:P)
 shadow(41,Z(0),4.56,.51,.035)

 wells(dir,Z)
 // F-vand: red mosaic turns across the threshold. Leave the first
 // riser fully exposed and seat the broad square newels on the second.
 const mosaic=0x6a3431
 for(const s of [-.375,14.18])box(mosaic,41,6.034,Z(s),4.58,.005,.14)
 for(const side of [-1,1]){
  const x=41+side*1.801,lip=41+side*2.023
  box(mosaic,41+side*2.22,6.034,Z(6.9),.14,.005,14.42)
  newel(x,.03+2/6,Z(.558),.319,.345)
  shadow(41+side*1.72,Z(.5),.55,.32,.033+2/6)
  const posts=[[.558,.03+2/6],[3,1.53],[5,1.53],[8,3.03],[11,4.53],[13.84,6.03]]
  for(let i=1;i<posts.length;i++){
   const [s,y]=posts[i],[u,h]=posts[i-1]
   if(i<posts.length-1)newel(x,y,Z(s))
   rail(x,h,Z(u),x,y,Z(s),i===1)
  }
  newel(41+side*1.916,6.03,Z(13.84),.462,.342)
  for(let i=0;i<4;i++){
   const s=3.5*i-.16
   newel(lip,6.03,Z(s),.272)
   rail(lip,6.03,Z(s),lip,6.03,Z(s+3.5))
  }
  rail(41,6.03,Z(-.16),lip,6.03,Z(-.16))
 }
 newel(41,6.03,Z(-.16),.272)
}
obj(carving.finish(),oak,0,0,0,1,1,1)
}

const lifts=[]
const liftX=35.5,liftFront=-29.5
let upper=false,stair=false,riding=null,liftAction=null
{
const x=liftX
// Reflect broad ivory reveals, dark cars and ceiling lights in the pulls.
// One small studio panorama for every fitting, including the moving ones.
const reflections=paint(512,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#fff4de'],[.28,'#b09f8b'],[.54,'#3c2b21'],[.66,'#1b1512'],[1,'#856955']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,512,256)
  for(const u of [0,256]){
    c.fillStyle='#281e18';c.fillRect(u+9,43,91,134)
    c.fillStyle='#fffaf1';c.fillRect(u+23,52,10,104);c.fillRect(u+99,58,43,109)
    c.fillStyle='#8c4931';c.fillRect(u+143,59,48,100)
    c.fillStyle='#fff';c.fillRect(u+53,38,64,14);c.fillRect(u+198,71,13,108)
  }
})
reflections.mapping=T.EquirectangularReflectionMapping
const brass=new T.MeshStandardMaterial({color:0xf2cc87,metalness:.94,roughness:.155,envMap:reflections,envMapIntensity:2.35})
const brush=(panel=false)=>new T.MeshStandardMaterial({
metalness:panel ? .71 : .66,roughness:panel ? .24 : .36,envMap:reflections,envMapIntensity:1.55,
map:paint(256,512,c=>{
  const g=c.createLinearGradient(0,0,256,panel?-64:14)
  for(const [u,v] of [[0,'#9b7951'],[.14,'#f1d59a'],[.23,'#b59a72'],[.31,'#dfc593'],[.6,'#ad8f63'],[.83,'#ffecbb'],[1,'#bc9d67']])g.addColorStop(u,v)
  c.fillStyle=g;c.fillRect(0,0,256,512)
  for(let i=0;i<1900;i++){
    c.fillStyle=i%2?'#fff9e414':'#23191114'
    c.fillRect((i*73%361)-105,i*137%512,35+i%121,1)
  }
  c.fillStyle='#fff7e6ac';c.fillRect(0,0,256,panel?3:12)
  c.fillStyle='#36270e8c';c.fillRect(0,panel?509:496,256,16)
  if(!panel)return
  c.fillStyle='#fff4c4';c.fillRect(0,0,3,510)
  c.fillStyle='#5e492c';c.fillRect(253,2,3,510)
  c.fillStyle='#231c16';c.textAlign='center'
  c.font='bold 21px serif'
  ;['Elevatoren må','kun anvendes','af medlemmer','og ansatte'].forEach((v,i)=>c.fillText(v,128,59+i*23))
  c.font='bold 52px serif';c.fillText('2',128,204)
  c.font='bold 16px sans-serif'
  ;['PERSONER','GODSTRANSPORT','FORBUDT'].forEach((v,i)=>c.fillText(v,128,227+i*23))
  c.fillText('NØDSTOP',128,333)
  for(const u of [16,240])for(const v of [17,495]){
    const head=c.createRadialGradient(u-2,v-2,0,u,v,6)
    head.addColorStop(0,'#ffffe8');head.addColorStop(.58,'#d7ad66');head.addColorStop(1,'#47331c')
    c.fillStyle=head;c.beginPath();c.arc(u,v,6,0,2*P);c.fill()
    c.fillStyle='#644c32';c.fillRect(u-4,v-1,8,1.5)
  }
})})
const satin=brush(),plate=brush(true),ruby=new T.MeshStandardMaterial({color:0xa71408,roughness:.24,envMap:sky,envMapIntensity:.35})
satin.color.set(0xf8e8cc)
const grip=new T.TubeGeometry(new T.CatmullRomCurve3([
[0,-.214],[.05,-.214],[.084,-.205],[.105,-.18],[.111,-.145],
[.111,.145],[.105,.18],[.084,.205],[.05,.214],[0,.214]
].map(([u,v])=>new T.Vector3(u,v,0))),44,.014,12,false)
// Turned rose with a rolled edge and a short neck behind the tube.
const foot=new T.LatheGeometry([[.031,-.009],[.031,-.005],[.029,-.003],[.019,.001],[.018,.008],[.014,.009]]
  .map(([r,y])=>new T.Vector2(r,y)),20)
const rim=new T.TorusGeometry(.042,.008,10,32)
function fittings(put,half,y,z){
for(let k of [-1,1]){
put(grip,brass,k*half,y,z,1,1,1,k>0?P:0)
for(let j of [-1,1])put(foot,brass,k*(half-.009),y+j*.214,z,1,1,1,0,0,k*P/2)
}}
function controls(put,y,z,s){
put(cube,0x382f25,0,y,z+.006*s,.188*s,.337*s,.016*s)
put(cube,plate,0,y,z+.016*s,.18*s,.33*s,.01*s)
put(rim,brass,0,y-.095*s,z+.029*s,.79*s,.79*s,s)
put(rim,satin,0,y-.095*s,z+.032*s,.61*s,.61*s,.69*s)
put(sphere,ruby,0,y-.095*s,z+.029*s,.019*s,.019*s,.012*s)
}
for(let level of [0,6]){
for(let a of [-1,1])fittings((g,m,u,...args)=>obj(g,m,x+.925*a+u,...args),.72,level+1.12,liftFront-.092)
controls((g,m,u,...args)=>obj(g,m,x+u,...args),level+1.172,liftFront,1)
}
// F-press4: slip-matched oak leaves. The crown lines die out into long
// straight fibres at the edges; the lighter apron is a separate cut.
function veneer(h,apron){
  return paint(768,h,c=>{
    c.fillStyle=apron?'#c79350':'#a37540';c.fillRect(0,0,768,h)
    for(let i=0;i<6;i++){
      const u=i*128
      c.save();c.beginPath();c.rect(u,0,128,h);c.clip()
      c.fillStyle=['#673a1212','#ffe5ae0a','#fff2c616'][i%3];c.fillRect(u,0,128,h)
      for(let j=0;j<39;j++){
        const y=(apron?-980:42)+j*31+52*Math.sin(i*.8)+6*Math.cos(j*.8+i)
        const x=u+64+6*Math.sin(j*.27+i)
        const w=30+5*Math.sin(j*.31)
        c.beginPath()
        c.moveTo(x-72,y+850)
        c.bezierCurveTo(x-64,y+570,x-59,y+273,x-48,y+161)
        c.bezierCurveTo(x-w,y+26,x-5,y,x,y)
        c.bezierCurveTo(x+7,y,x+w,y+39,x+46,y+151)
        c.bezierCurveTo(x+61,y+278,x+52,y+512,x+73,y+850)
        c.lineWidth=3.1+j%4*.7;c.strokeStyle=apron?'#582c0920':'#532b0b44';c.stroke()
        c.lineWidth=1;c.strokeStyle='#ffdd9c55';c.stroke()
      }
      c.restore()
    }
    // Long vessels and small broken flecks, without drawing from the scene RNG.
    for(let i=0;i<768;i++){
      const y=(i*173)%h
      c.fillStyle=i%3?'#54250817':'#ffedbc29'
      c.fillRect(i,y-160,1,238+i%93)
      c.fillStyle='#47230d36'
      for(let j=0;j<h/112;j++)c.fillRect(i,(y+109*j+17*Math.sin(j+i))%h,1,2+(i*j)%12)
    }
    if(!apron){
      // Preserve six shared random draws per fibre.
      for(let i=0;i<1800;i++){
        const u=rand()*768,v=rand()*h
        c.strokeStyle=rand()<.52?'#54250817':'#ffedbc20'
        c.lineWidth=.25+rand()*1.7;c.beginPath();c.moveTo(u,v-225)
        c.bezierCurveTo(u+rand()*7,v-94,u-5,v+90,u+rand()*4,v+222);c.stroke()
      }
    }else{
      // Faint curved scuffs below the nosing, visible in Q-pict-paternoster.
      c.strokeStyle='#57341030';c.lineWidth=1.6
      c.beginPath();c.moveTo(41,103);c.quadraticCurveTo(297,258,668,133);c.stroke()
      c.beginPath();c.moveTo(117,251);c.quadraticCurveTo(304,338,497,289);c.stroke()
    }
    for(const [w,v] of [[768,0],[0,h]]){
      const g=c.createLinearGradient(0,0,w,v)
      g.addColorStop(0,v?'#311704b0':'#31170469');g.addColorStop(apron ? .055 : .16,'#31170400')
      g.addColorStop(.91,'#31170400');g.addColorStop(1,'#31170466')
      c.fillStyle=g;c.fillRect(0,0,768,h)
    }
  })
}
const panelWood=new T.MeshStandardMaterial({map:veneer(1280,false),roughness:.44,envMap:sky,envMapIntensity:.22})
const apronWood=panelWood.clone()
apronWood.map=veneer(332,true)
// Chamfer just the lower corners of the apron. The black guides show through there.
const apron=new T.BoxGeometry(1,1,1,1,3,1)
const ap=apron.attributes.position
for(let i=0;i<ap.count;i++)if(ap.getY(i)<-.49){
  ap.setX(i,ap.getX(i)*.76)
  // Cut the veneer with the corner instead of bending the grain to follow it.
  if(apron.attributes.normal.getZ(i)>.9)apron.attributes.uv.setX(i,ap.getX(i)+.5)
}
apron.computeVertexNormals()
// Build once; moving cars share the trim geometry and materials.
const trimKit=new T.Group()
{
const groups=new Map(),tmp=new T.Object3D()
function put(g,m,u,v,w,s,h,d,ry=0,rx=0,rz=0){
m=mat(m)
let key=g.uuid+m.uuid
if(!groups.has(key))groups.set(key,{g,m,list:[]})
tmp.position.set(u,v,w);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(s,h,d);tmp.updateMatrix()
groups.get(key).list.push(tmp.matrix.clone())
}
// Three-metre car pitch. The apron belongs to the car above the shallow canopy.
put(cube,panelWood,0,1.16,-.72,1.36,2.32,.06)
put(cube,panelWood,0,2.343,0,1.404,.06,1.425)
put(cube,glow,0,2.31,0,.68,.027,.41)
for(const k of [-1,1]){
  put(cube,panelWood,.691*k,1.16,0,.042,2.32,1.44)
  put(cube,satin,k*.662,.066,.015,.018,.126,1.39)
}
put(cube,0x523c2a,0,-.021,0,1.386,.052,1.45)
put(cube,iron,0,-.335,.66,1.397,.575,.053)
put(apron,apronWood,0,-.328,.706,1.337,.576,.035)
put(cube,satin,0,.066,-.68,1.34,.126,.024)
put(cube,satin,0,-.016,.724,1.38,.043,.018)
put(cube,brass,0,.006,.704,1.38,.006,.048)
put(cube,brass,0,.006,.08,1.31,.003,.012)
// F-press4: one sparse row in the nosing, two finer rows in the kick
// plates. Shallow domes share one instance batch around all four edges.
const stud=new T.SphereGeometry(1,4,9,0,P)
for(let i=-3;i<=3;i++)put(stud,brass,i*.197,-.016,.733,.004,.004,.002)
for(let i=-4;i<=4;i++)for(const y of [.019,.117]){
  put(stud,brass,i*.151,y,-.668,.0034,.0034,.0015)
  for(const k of [-1,1])put(stud,brass,k*.653,y,.015+i*.158,.0034,.0034,.0015,-k*P/2)
}
fittings(put,.67,1.08,.59)
controls(put,1.32,-.69,.55)
for(let {g,m,list} of groups.values()){
let mesh=new T.InstancedMesh(g,m,list.length)
list.forEach((v,i)=>mesh.setMatrixAt(i,v))
trimKit.add(mesh)
}
}
function cabinTrim(cabin){cabin.add(trimKit.clone())}

const darkOak=0x392b24
// Close the pit under the first threshold and the joint at the upper sill.
// The rear and sides of the iron shaft already descend to y=-3.5.
box(iron,x,-3.49,-30.45,4,.12,1.9)
box(iron,x,-1.75,-29.57,4,3.5,.14)
box(iron,x,5.94,-29.57,4,.16,.14)

box(iron,x,6,liftFront-1.83,4,19,.14)
for(const a of [-1,1])box(iron,x+1.86*a,6,liftFront-.96,.11,19,1.69)
const lettering=paint(600,280,c=>{
  c.font='bold 54px Georgia, serif';c.fillStyle='#49392d';c.textAlign='center'
  ;['KUN FOR','MEDLEMMER','OG ANSATTE'].forEach((v,i)=>c.fillText(v,300,85+i*65))
})
const letters=new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false})
// Inferred flush lining: the joints are visible as the rider turns toward the landing.
const lining=new T.MeshStandardMaterial({roughness:.58,map:paint(512,1024,c=>{
  const g=c.createLinearGradient(0,0,512,0)
  for(const [u,v] of [[0,'#4d3e2e'],[.15,'#866d51'],[.68,'#a58c6d'],[1,'#594837']])g.addColorStop(u,v)
  c.fillStyle=g;c.fillRect(0,0,512,1024)
  for(let i=0;i<512;i++){
    c.fillStyle=i%3?'#3e2b190a':'#ffe6c619'
    c.fillRect(i,0,1,1024)
  }
  for(const y of [0,205,410,615,820,1023]){
    c.fillStyle='#382a20';c.fillRect(0,y-1,512,3)
    c.fillStyle='#d3b88f';c.fillRect(0,y+2,512,1)
    for(const u of [18,494])for(const v of [-10,10]){
      c.beginPath();c.arc(u,y+v,2.4,0,2*P);c.fillStyle='#423522';c.fill()
      c.fillStyle='#d8bb88';c.fillRect(u-1,y+v-2,2,1)
    }
  }
})})
for(const a of [-1,1])face(lining,x+.925*a,4.4,liftFront-.176,1.44,2.96,P)
// Dark landing mat with a fine transverse joint at each threshold.
const matting=new T.MeshStandardMaterial({roughness:.91,map:paint(1024,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#35281f'],[.21,'#544237'],[.87,'#645043'],[1,'#524133']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,1024,256)
  for(let i=0;i<1024;i+=2){
    c.fillStyle=i%6?'#301d151c':'#ad88631a';c.fillRect(i,0,1,256)
  }
  for(const u of [54,569]){
    c.fillStyle='#261f1b';c.fillRect(u,77,401,3)
    c.fillStyle='#b2956b';c.fillRect(u,78,401,1.5)
  }
  c.strokeStyle='#39281d';c.lineWidth=7;c.strokeRect(0,0,1024,256)
})})
// Q-pict-paternoster / F-press1: vermilion field, stepped ivory returns,
// and two flush opal drums. Keep the rear edge clear of the moving nose.
const vermilion=0xb34b34,drum=new T.CylinderGeometry(1,1,1,36)
for(const level of [0,6]){
  for(const a of [-1,1]){
    box(white,x+1.91*a,level+1.46,liftFront-.32,.53,2.92,.64)
    box(cream,x+1.748*a,level+1.46,liftFront+.018,.2,2.92,.036)
    box(white,x+1.757*a,level+1.46,liftFront+.123,.179,2.92,.174)
    box(white,x+1.842*a,level+1.46,liftFront+.133,.024,2.92,.178)
    box(vermilion,x+2.007*a,level+1.46,liftFront+.1,.306,2.92,.2)
    box(white,x+1.906*a,level+.106,liftFront+.211,.508,.16,.042)
    box(cream,x+1.906*a,level+.2,liftFront+.208,.508,.028,.042)
    const u=x+.925*a
    obj(drum,satin,u,level+2.908,liftFront+.019,.171,.025,.171)
    obj(drum,iron,u,level+2.876,liftFront+.019,.18,.042,.18)
    obj(drum,glow,u,level+2.849,liftFront+.019,.171,.016,.171)
  }
  box(white,x,level+1.46,liftFront-.087,.41,2.92,.174)
  box(iron,x,level+1.46,liftFront-.835,.38,2.92,1.32)
  box(white,x,level+4.4,liftFront-.087,4.32,2.96,.174)
  box(vermilion,x,level+4.44,liftFront+.024,4.32,2.88,.048)
  box(cream,x,level+2.957,liftFront+.105,4.32,.074,.21)
  box(white,x,level+2.997,liftFront+.111,4.32,.012,.222)
  box(darkOak,x,level+.015,liftFront+.24,3.68,.041,.816)
  box(matting,x,level+.036,liftFront+.24,3.67,.005,.81)
  box(satin,x,level+.037,liftFront+.646,3.68,.004,.013)
  face(letters,x,level+1.467,liftFront+.003,.367,.17)
  for(const a of [-1,1])plaque(a>0?'↑   1. SAL':'↓   STUEN',x+a*.91,level+3.16,liftFront+.06,1.45)
}
const gl=new T.PointLight(0xffedc4,5,4);gl.position.set(x,2.97,liftFront+.76);ground.add(gl)
const gl2=gl.clone();gl2.position.y+=6;ground.add(gl2)
for(let a of [-1,1])for(let i=0;i<6;i++){
let cabin=new T.Group();ground.add(cabin)
let car={x:x+a*.91,cabin,height:0,dir:a,idx:i}
lifts.push(car)
cabinTrim(cabin)
}
}
function useLift(){const action=liftAction;liftAction=null;if(action)action()}
let rideTime=0,waiting=null,entryX=0,entryZ=0,entryYaw=0,rideHeight=0
function updateLifts(dt,towards){
const p=C.position,btn=$('enter')
let label=''
liftAction=null
for(let car of lifts){
let {x,cabin,idx,dir}=car
car.height=((tm*.83+idx*3+1.5)%18-4.5)*dir+(dir===1?0:6)
cabin.position.set(x,car.height,liftFront-.92)
}
if(waiting){
let diff=((upper?6:0)-waiting.height)*waiting.dir
// Stay on the landing until boarding: the down car sits beyond the west mouldings.
const nextX=T.MathUtils.damp(p.x,waiting.x,5,dt)
if(!upper||!hallFurniture(nextX,p.z))p.x=nextX
label='Venter på elevatoren…'
if(diff<.45&&diff>-.1){
// A held stick can still back out until the car arrives.
clearControls()
riding=waiting;waiting=null;rideTime=tm;entryX=p.x;entryZ=p.z;entryYaw=yaw
}}
if(riding){
let t=T.MathUtils.smoothstep(tm-rideTime,0,.91)
p.x=T.MathUtils.lerp(entryX,riding.x,t);p.z=T.MathUtils.lerp(entryZ,liftFront-.92,t)
let target=riding.dir===1?6:0
let rem=(target-riding.height)*riding.dir
let leave=T.MathUtils.smoothstep(.86-rem,0,.86)
p.x=T.MathUtils.lerp(p.x,liftX,leave);p.z=T.MathUtils.lerp(p.z,liftFront+1.56,leave)
rideHeight=T.MathUtils.lerp(T.MathUtils.lerp(6-target,riding.height,t),target,leave)
if(tm-rideTime<2.1)yaw=entryYaw+T.MathUtils.euclideanModulo(P-entryYaw+P,2*P)*T.MathUtils.smoothstep(tm-rideTime,.42,2.1)-P*T.MathUtils.smoothstep(tm-rideTime,.42,2.1)
if(rem<=0){upper=target>0;riding=null;p.x=liftX;p.z=liftFront+1.56;clearControls()}
else label=riding.dir>0?'På vej op · 1. sal':'På vej ned · Stuen'
}else if(!waiting&&!stair&&mode==='inside'&&Math.abs(p.x-liftX)<2.1&&p.z<liftFront+(upper?3.14:3.45)&&p.z> liftFront-.5){
let dir=upper?-1:1,level=upper?6:0
label=upper?'Gå frem eller tryk E · Ned til stuen':'Gå frem eller tryk E · Op til Vandrehallen'
liftAction=()=>{
const lateral=Math.abs(p.x-(liftX+dir*.91))
const lead=lateral<.26 ? .1 : .45+.83*Math.log(lateral/.26)/5
waiting=lifts.filter(c=>c.dir===dir&&(level-c.height)*dir>lead).sort((a,b)=>(b.height-a.height)*dir)[0]
}
if(towards&&p.z< liftFront+1.35&&Math.abs(p.x-liftX)<1.86)liftAction()
}else if(visitorLayer==='return'&&p.z> -29.52){
 // An explicit scene change at the public landing, not a physical corridor.
 label='E · Virtuelt hop til Den Røde Gang · 2. sal'
 liftAction=()=>visit(15)
}else if(mode==='red'&&p.z>33){
 label='E · Virtuelt hop til Logetrappen'
 liftAction=()=>visit(21,true)
}
btn.hidden=!label;btn.textContent=label
}

{
// R-plan-94618610 shows a transverse stair and partitions in this strip.
// Represent the interruption with one short, illustrative side landing.
// Keep the offset foyer gate at x48; the side doors are private returns.
// The joinery borrows from F-aa1d. No public stair connection is implied.
flush()
const wing=new T.Group()
wing.rotation.y=-P/2
wing.position.set(49,0,-11.5)
ground.add(wing);batch.scene=wing
const length=4.5,mid=length/2
// A single mat between the threshold and the panelled screen.
const runner=3.68,run=length-1.76
const carpet=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,map:paint(512,512,c=>{
 c.fillStyle='#9c9081';c.fillRect(0,0,512,512)
 for(let row=-1;row<=32;row++)for(let col=-1;col<=16;col++){
  const x=32*col+16*(row%2),y=16*row
  c.beginPath();c.moveTo(x-16,y);c.lineTo(x,y-16);c.lineTo(x+16,y)
  c.lineTo(x,y+16);c.closePath()
  c.strokeStyle='#6b5c53';c.lineWidth=2.1;c.stroke()
  c.strokeStyle='#baa991';c.lineWidth=.85;c.stroke()
  c.fillStyle='#d5c6ab';c.fillRect(x-1,y-1,2,2)
 }
 for(const x of [0,504]){
  c.fillStyle='#6a554a';c.fillRect(x,0,8,512)
  c.fillStyle='#bba488';c.fillRect(x+3,0,2,512)
 }
 // Retain the shared stream's original three samples per tuft.
 for(let i=0;i<38000;i++){
  c.fillStyle=rand()<.5?'#38251f36':'#fff3d534';c.fillRect(rand()*512,rand()*512,1.3,1.8)
 }
})})
carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.y=run/runner;carpet.map.anisotropy=8

const umber=0x6a3b20,bead=0xbd8147,shadowLine=0x47281b
const brass=new T.MeshStandardMaterial({color:0xd9a764,metalness:.71,roughness:.28,envMap:sky,envMapIntensity:.82})
const plaster=new T.MeshStandardMaterial({color:0xeee7db,roughness:.97,emissive:0x68636a})
const cream=new T.MeshStandardMaterial({color:0xf6ede1,emissive:0x706966})
const white=new T.MeshStandardMaterial({color:0xfff9ef,emissive:0x89817b})
// One pendant and a little reflected light from the open foyer.
function field(w,h,n,m,sample){
 const g=new T.PlaneGeometry(w,h,n,m),p=g.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++)rgb.push(...sample(p.getX(i),p.getY(i),p,i))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
const bell=t=>Math.exp(-t*t)
const spill=x=>.17*Math.exp(-x/1.8)
// Fine, quartered grain running along the stock. Cut different sections
// from a single sheet to avoid a knot repeating on every raised panel.
const oakSheet=paint(768,512,c=>{
 c.fillStyle='#f6eadb';c.fillRect(0,0,768,512)
 for(let i=-16;i<528;i++){
  const drift=4*Math.sin(i*.18),t=i*13.47
  c.strokeStyle=i%5===0?'#57281536':i%3?'#7b492322':'#fffde9b0'
  c.lineWidth=.6+1.6*Math.sin(t)**2
  c.beginPath()
  for(let j=0;j<=768;j+=12)
   c.lineTo(j,i+drift*Math.sin(j*.009+i*.013)+1.2*Math.sin(j*.021+t))
  c.stroke()
  for(let k=0;k<6;k++){
   c.fillStyle=k%2?'#fff5cf3b':'#51240220'
   c.fillRect(384+384*Math.sin(t*7+k*33),i,2+8*Math.cos(t+k)**2,.9)
  }
 }
})
const boards=[0xad6936,0xb2733f,0xb67339,0xa35e2e,0xb47843,0xac6733].map((color,i)=>{
 const map=oakSheet.clone()
 map.repeat.set(.78,.43);map.offset.set(.03*i,.11*i);map.anisotropy=8
 return new T.MeshStandardMaterial({map,color,roughness:.38,envMap:sky,envMapIntensity:.33})
})
// The carpet is axial, cut short at both thresholds. Border strips return
// around the herringbone at the ends; a single saddle meets the foyer stone.
const parquet=surface('herringbone_parquet',1.44,3.2)
parquet.vertexColors=true;parquet.normalScale.setScalar(.32);parquet.roughness=.38
function floorLight(u,v){
 const x=u+mid,z=Math.abs(v),edge=Math.max(0,4.52-z)
 const pool=bell(u/1.93)*bell(z/3.3)
 const ao=(1-.74*Math.exp(-edge*3.1))*(1-.59*bell((mid-Math.abs(u))/.51))
 const base=ao*(1.17+.59*pool)
 const light=spill(x)*ao*(.44+2.7*bell(z/2.63))
 return [base+.79*light,.97*base+1.24*light,.94*base+1.94*light]
}
obj(field(length,10,20,36,floorLight),parquet,mid,.03,0,1,1,1,0,-P/2)
const rug=field(runner,run,8,10,(v,u)=>{
 const [r,g,b]=floorLight(-u,v)
 return [r*.86,g*.86,b*.86]
})
obj(rug,carpet,mid,.043,0,1,1,1,P/2,-P/2)
for(const a of [-1,1]){
 for(const [d,b,m] of [[.85,.165,umber],[1.004,.026,bead]]){
  box(m,mid,.033,a*(5-d),length-2*d,.006,b)
  box(m,mid+a*(mid-d),.033,0,b,.006,10-2*d+b)
 }
 box(umber,mid+a*(mid-.89),.041,0,.035,.01,runner)
}
box(boards[1],.072,.035,1,.144,.012,2.8)
box(brass,.14,.042,1,.016,.005,2.8)

// Cross ribs spring from stone responds, rather than flat beams passing
// through the centre of flattened lamps. Profiles are in transverse section.
function vaultProfile(drop,depth){
 const q=new T.Shape()
 q.moveTo(-4.83,5.78)
 for(let i=-24;i<=24;i++)q.lineTo(4.83*i/24,5.57-1.58*(i/24)**2-drop)
 q.lineTo(4.83,5.78);q.closePath()
 return new T.ExtrudeGeometry(q,{depth,bevelEnabled:false})
}
// Leave the solid shell behind the coloured soffit to close both ends.
obj(vaultProfile(0,length),plaster,0,.02,0,1,1,1,P/2)
const soffit=field(length,9.66,24,24,(u,z,p,i)=>{
 const d=Math.hypot(u,z)
 p.setZ(i,-5.57+1.58*(z/4.83)**2)
 const pool=.91*bell((d-.84)/1.21)+.36*bell(d/2.18)
 const shade=1-.48*bell((mid-Math.abs(u))/.31)-.28*bell((Math.abs(z)-4.62)/.51)
 const cool=.46*spill(u+mid),base=.72+cool
 return [shade*(base+pool),shade*(base*.91+.81*pool+.12*cool),shade*(base*.82+.6*pool+.39*cool)]
})
obj(soffit,new T.MeshBasicMaterial({vertexColors:true}),mid,0,0,1,1,1,0,P/2)
const rib=vaultProfile(.135,.36),edge=vaultProfile(.065,.046)
for(const t of [.31,length-.31]){
 obj(rib,cream,t-.18,0,0,1,1,1,P/2)
 for(let a of [-1,1])obj(edge,white,t+.204*a-.023,0,0,1,1,1,P/2)
}
// A spun gallery, twin rails and four shallow opal uplights per fitting.
const rail=new T.TorusGeometry(.61,.016,4,32)
const pin=new T.SphereGeometry(1,8,5)
const bowl=new T.LatheGeometry([[.001,0],[.164,.036],[.246,.094],
 [.306,.183],[.306,.197],[.001,.231]].map(([x,y])=>new T.Vector2(x,y)),16)
const glass=new T.MeshBasicMaterial({vertexColors:true})
const opal=[]
for(let i=0;i<bowl.attributes.position.count;i++){
 const l=.59+1.79*bowl.attributes.position.getY(i)/.231
 opal.push(l,l*.84,l*.59)
}
bowl.setAttribute('color',new T.Float32BufferAttribute(opal,3))
{
 const x=mid
 cyl(cream,x,5.53,0,.39,.11,.48,32)
 cyl(brass,x,5.408,0,.079,.15,.23)
 cyl(brass,x,4.81,0,.019,1.08)
 cyl(brass,x,4.271,0,.113,.155,.053)
 for(const y of [4.191,4.252])obj(rail,brass,x,y,0,1,1,1,0,P/2)
 for(let k=0;k<4;k++){
  const a=k*P/2+P/4,dx=Math.sin(a),dz=Math.cos(a)
  const u=x+dx*.984,v=dz*.984
  box(brass,x+dx*.502,4.222,dz*.502,.032,.035,.984,a)
  box(brass,x+dx*.305,4.625,dz*.305,.014,.96,.014,a,-.68)
  cyl(brass,u,4.26,v,.057,.086,.084)
  obj(bowl,glass,u,4.29,v,1,1,1)
 }
 obj(pin,brass,x,4.177,0,.091,.068,.091)
}

// F-aa1d and R-constitutionG: alternating flowers on a scrolling stem.
const border=new T.MeshStandardMaterial({map:paint(768,192,c=>{
 const band=c.createLinearGradient(0,0,0,192)
 for(const [t,col] of [[0,'#ab9b88'],[.11,'#e1d5bc'],[.54,'#eee5d4'],[.91,'#ded0b7'],[1,'#b19b7c']])band.addColorStop(t,col)
 c.fillStyle=band;c.fillRect(0,0,768,192)
 for(const y of [5,14,177,186]){
  c.fillStyle='#907e63';c.fillRect(0,y,768,2)
 }
 for(let i=0;i<4;i++){
  c.save();c.translate(i*192+96,96);if(i%2)c.scale(1,-1)
  c.beginPath();c.moveTo(-96,0);c.bezierCurveTo(-40,-99,40,-99,96,0)
  c.lineWidth=4;c.strokeStyle='#87856c';c.stroke()
  for(let a of [-1,1]){
   c.save();c.scale(a,1)
   c.beginPath();c.moveTo(92,-5);c.bezierCurveTo(56,-53,18,-41,24,1)
   c.bezierCurveTo(29,33,83,18,59,-3);c.stroke()
   c.fillStyle='#859270'
   for(let [x,y,t] of [[53,-63,.7],[37,-47,-.4],[37,25,.5],[76,-8,1.2]]){
    c.beginPath();c.ellipse(x,y,15,5,t,0,2*P);c.fill()
   }
   c.restore()
  }
  for(let k=0;k<8;k++){
   c.rotate(P/4);c.fillStyle=i%2?'#af765c':'#768c86'
   c.beginPath();c.ellipse(0,12,4,8,0,0,2*P);c.fill()
  }
  c.restore()
 }
})})
border.map.anisotropy=8
// Limewash: barely legible bed joints and brush marks over brick (F-aa1d).
const lime=paint(512,512,c=>{
 c.fillStyle='#f9f8f6';c.fillRect(0,0,512,512)
 for(let row=0;row<20;row++)for(let j=-1;j<7;j++){
  const w=512/7,x=(j+(row%2)*.5)*w,y=row*25.6
  c.fillStyle='rgba(137,116,95,'+(.016+.009*Math.sin(row*17+j*31))+')'
  c.fillRect(x+1,y+1,w-2,24)
  c.fillStyle='#8264460b';c.fillRect(x+2,y,w-4,1.3)
  c.fillStyle='#ffffffac';c.fillRect(x+1,y+2,w-2,1.2)
 }
 let state=851
 const noise=()=>((state=state*16807%2147483647)/2147483647)
 for(let i=0;i<29000;i++){
  c.fillStyle=i%2?'#5937140c':'#ffffffae'
  c.fillRect(noise()*512,noise()*512,1+noise()*3,1.3)
 }
})
lime.wrapS=lime.wrapT=T.RepeatWrapping;lime.repeat.set(2.7,1.3);lime.anisotropy=8
const wash=new T.MeshBasicMaterial({map:lime,vertexColors:true})
const doorWidth=1.69
// One continuous facing per side. Tuck the lower edge into the solid
// jambs and heads so no lit plaster crosses an opening.
function facing(side,r){
 const g=field(length,2.1,48,10,(u,v,p,i)=>{
  const x=mid+side*u,t=Math.abs(u),jamb=t-doorWidth/2-.217
  const y=jamb<-.115?3.13+(v+1.05)*.55/2.1:v+2.63
  p.setY(i,y)
  const pier=mid-t-.2
  const contact=Math.hypot(Math.max(0,jamb),Math.max(0,y-3.19))
  const shade=(1-.48*bell(contact/.134))*(1-.41*bell(pier/.227))*
   (1-.32*bell((3.67-y)/.116))*(1-.2*bell((1.58-y)/.104))
  const pool=.42*bell(t/2.39)*bell((y-3.16)/1.27)
  const base=(side===1?.93:.79)+pool,cool=spill(x)*.73
  return [shade*(base+.76*cool),shade*(base*.92+cool),shade*(base*.81+1.35*cool)]
 })
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,(g.attributes.position.getY(i)-1.58)/2.1)
 obj(g,wash,mid,0,side*(.365-5),1,1,1,r)
}
// Sunk quirk, bevel and broad raised field cut from one piece of oak.
// Rotate the grain up the panel without rotating the moulded edges.
const panels=[boards[1],boards[3]].map(m=>{
 const wood=m.clone();wood.vertexColors=true;return wood
})
const raised=new T.PlaneGeometry(1,1,6,6)
{
 const xy=[-.5,-.486,-.447,0,.447,.486,.5]
 const p=raised.attributes.position,uv=raised.attributes.uv,tones=[]
 for(let i=0;i<p.count;i++){
  const j=i%7,k=Math.floor(i/7)
  const x=xy[j],y=-xy[k],step=Math.min(j,k,6-j,6-k)
  const light=[.49,.72,.94,1.1][step]
  tones.push(light,light,light)
  p.setXYZ(i,x,y,[0,.008,.027,.027][step])
  uv.setXY(i,y+.5,.5-x)
 }
 raised.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 raised.computeVertexNormals()
}
// A single painted tile per panel. Corners continue onto the return walls.
function wall(x,z,r){
 const c=Math.cos(r),s=Math.sin(r)
 const X=(u,d)=>x+c*u+s*d,Z=(u,d)=>z-s*u+c*d
 const B=(m,u,y,d,w,h,b,t=0)=>box(m,X(u,d),y,Z(u,d),w,h,b,r,0,t)
 const F=(m,u,y,d,w,h)=>face(m,X(u,d),y,Z(u,d),w,h,r)
 const panel=(m,u,y,d,w,h)=>obj(raised,m,X(u,d),y,Z(u,d),w,h,1,r)
 const post=(m,u,y,d,w,h,b)=>B(m,u,y,d,h,w,b,P/2)
 function dado(lo,hi,base=.36){
  const u=(lo+hi)/2,w=hi-lo,n=Math.max(1,Math.round(w/1.11)),b=w/n
  B(umber,u,.582,base+.022,w,1.15,.048)
  for(let j=0;j<n;j++){
   const v=lo+b*(j+.5)
   post(boards[j%6],v,.616,base+.062,b-.018,.907,.042)
   B(shadowLine,v,.62,base+.091,b-.164,.684,.021)
   B(boards[1],v,.62,base+.109,b-.196,.649,.019)
   panel(panels[j%2],v,.62,base+.118,b-.227,.619)
   F(border,v,1.407,base+.006,b,.303)
  }
  for(const [m,y,h,d] of [[umber,.103,.15,.149],[bead,.193,.032,.159],
       [bead,1.0745,.045,.138],[boards[0],1.142,.09,.156],
       [umber,1.202,.03,.174],[bead,1.236,.038,.186],[cream,1.571,.036,.042]])
   B(m,u,y,base+d/2,w,h,d)
 }
 return {B,F,post,panel,dado,X,Z}
}

// Pleated curtains behind the arched glazing. Use the same stock section
// and real-world dimensions on both sides, including the narrow fan bars.
const silk=new T.MeshStandardMaterial({map:paint(256,256,c=>{
 const g=c.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#939b9e');g.addColorStop(.34,'#e3eaee');g.addColorStop(1,'#b3baca')
 c.fillStyle=g;c.fillRect(0,0,256,256)
 for(let i=0;i<256;i++){
  c.fillStyle=`rgba(66,57,51,${.11+.085*Math.sin(i*.22)+.024*Math.sin(i*.66)})`
  c.fillRect(i,0,1,256)
 }
 // Reflection on the glass and a slight shade beneath the glazing bars.
 const glint=c.createLinearGradient(0,130,230,200)
 for(const [t,col] of [[0,'#2d211b66'],[.11,'#fffae600'],[.35,'#fefaff55'],
    [.38,'#f8f7ff11'],[.54,'#ffffff34'],[.6,'#ffffff00'],[1,'#432f2244']])glint.addColorStop(t,col)
 c.fillStyle=glint;c.fillRect(0,0,256,256)
 for(let i=1;i<=5;i++){
  c.fillStyle='#37291b38';c.fillRect(0,i*256/6,256,5)
 }
}),roughness:.2,emissive:0x5c6068,envMap:sky,envMapIntensity:.42})
const pane=new T.Shape()
pane.moveTo(-.266,0);pane.lineTo(.266,0);pane.lineTo(.266,1.334)
pane.absarc(0,1.334,.266,0,P,false);pane.closePath()
const paneGeo=new T.ShapeGeometry(pane)
const uv=paneGeo.getAttribute('uv')
for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.532,uv.getY(i)/1.6)
const rim=new T.TorusGeometry(.275,.023,6,24,P)
const fan=new T.TorusGeometry(.089,.013,6,14,P)
const privatePlate=new T.MeshBasicMaterial({map:paint(1024,256,c=>{
 const enamel=c.createLinearGradient(0,0,24,256)
 enamel.addColorStop(0,'#455852');enamel.addColorStop(.31,'#243b36');enamel.addColorStop(1,'#142d2a')
 c.fillStyle=enamel;c.fillRect(0,0,1024,256)
 for(const x of [37,987])for(const y of [38,218]){
  c.fillStyle='#cca867';c.beginPath();c.arc(x,y,7,0,2*P);c.fill()
  c.fillStyle='#5e4720';c.fillRect(x-4,y,8,2)
 }
 c.strokeStyle='#c9ac71';c.lineWidth=4;c.strokeRect(10,10,1004,236)
 c.fillStyle='#f6edd6';c.font='152px Georgia,serif';c.textAlign='center'
 if('letterSpacing' in c)c.letterSpacing='15px'
 c.fillText('PRIVAT',512,173)
})})
privatePlate.map.anisotropy=8
for(const side of [1,-1]){
 const r=side===1?0:P
 const {B,F,post,panel,dado,X,Z}=wall(mid,-5*side,r)
 facing(side,r)
 B(plaster,0,1.5,.061,length,3,.122)
 B(plaster,0,4.405,.18,length,2.85,.36)
 for(const [y,h,d,m] of [[3.688,.044,.414,cream],[3.843,.266,.395,plaster],
      [3.994,.055,.449,cream],[4.074,.108,.504,white]])
  B(m,0,y,d/2,length,h,d)
 {
  const i=side===1?0:1,w=doorWidth,u=0
  // Break the facing and dado at each opening; the leaf sits behind the
  // plaster face. The jambs and mouldings return into the resulting recess.
  const gap=w/2+.065
  for(const a of [-1,1]){
   const b=mid-gap,v=u+a*(gap+b/2),p=u+a*(w/2+.116)
   B(plaster,v,1.49,.235,b,2.98,.25)
   const returnAt=side*a<0?.152:.18
   const jamb=u+a*(w/2+.217),pier=u+a*(mid-returnAt)
   dado(Math.min(jamb,pier),Math.max(jamb,pier))
   post(boards[(i+2)%6],u+a*(w/2+.025),1.534,.277,.072,3.01,.31)
   post(boards[(i+3)%6],p,1.551,.405,.205,3.04,.132)
   for(let k of [-1,1])B(bead,p+k*.08,1.54,.478,.023,3.016,.031)
   B(umber,p,.157,.457,.25,.26,.206)
   B(bead,p,.309,.462,.235,.047,.192)
   B(boards[0],p,2.725,.482,.207,.574,.068)
   B(bead,p,2.435,.485,.22,.038,.083)
   B(boards[1],p,2.911,.525,.134,.21,.091)
   B(bead,p,2.806,.523,.15,.039,.096)
  }
  B(shadowLine,u,1.524,.147,w,2.995,.046)
  B(boards[0],u,.044,.319,w,.029,.357)
  for(const [y,h,b,d,m] of [[2.981,.079,.177,.471,umber],[3.057,.111,.459,.575,boards[0]],
        [3.137,.05,.497,.601,bead],[3.181,.041,.54,.632,umber]])
   B(m,u,y,(.122+d)/2,w+b,h,d-.122)
  for(let k=0;k<2;k++){
   const b=w/2,v=(k-.5)*b
   post(boards[i+k],v,1.494,.203,b-.018,2.875,.07)
   B(umber,v,.536,.246,b-.174,.582,.024)
   B(boards[0],v,.536,.262,b-.215,.539,.017)
   panel(panels[(i+k)%2],v,.536,.27,b-.254,.499)
   // Horizontal rails seat against the two long stiles.
   B(boards[(i+2)%6],v,.152,.24,b-.169,.174,.017)
   B(boards[1],v,.905,.24,b-.169,.116,.017)
   B(boards[(i+4)%6],v,2.858,.24,b-.169,.125,.017)
   obj(paneGeo,silk,X(v,.242),.966,Z(v,.242),1,1,1,r)
   obj(rim,bead,X(v,.262),2.3,Z(v,.262),1,1,1,r)
   obj(fan,boards[0],X(v,.266),2.3,Z(v,.266),1,1,1,r)
   orb(bead,X(v,.275),2.572,Z(v,.275),.047,.048,.023)
   for(const a of [-1,1]){
    B(bead,v+a*.275,1.63,.26,.04,1.374,.046)
    B(boards[1],v+a*.089,1.63,.263,.026,1.35,.04)
    B(boards[1],v+a*.125,2.425,.263,.184,.023,.04,a*P/4)
   }
   B(boards[1],v,2.482,.263,.026,.186,.04)
   for(let n=0;n<=5;n++)B(boards[1],v,.964+n*.267,.267,.536,.027,.039)
   const hinge=v+(k===0?-1:1)*(b/2-.022)
   for(const y of [.42,1.411,2.619]){
    cyl(brass,X(hinge,.256),y,Z(hinge,.256),.019,.153,.019,10)
    for(const a of [-1,1])B(brass,hinge,y+a*.079,.256,.039,.012,.039,P/4)
   }
  }
  post(boards[1],u,1.506,.251,.04,2.84,.045)
  const handle=-.074
  B(shadowLine,handle,1.095,.252,.077,.242,.029)
  B(brass,handle,1.095,.271,.066,.235,.026)
  for(const a of [-1,1])obj(pin,brass,X(handle,.272),1.095+a*.116,Z(handle,.272),.033,.026,.014)
  obj(pin,shadowLine,X(handle,.285),1.051,Z(handle,.285),.011,.011,.006)
  B(shadowLine,handle,1.037,.286,.012,.023,.005)
  obj(pin,brass,X(handle,.304),1.148,Z(handle,.304),.042,.042,.026)
  B(brass,handle,1.148,.348,.03,.03,.083)
  B(brass,handle-.07,1.148,.389,.166,.027,.029)
  obj(pin,brass,X(handle-.146,.389),1.148,Z(handle-.146,.389),.036,.022,.021)

  const pw=.78,px=u-side*(w/2+.373+pw/2)
  B(umber,px,1.828,.383,pw+.071,.375,.047)
  B(brass,px,1.828,.418,pw+.036,.344,.028)
  F(privatePlate,px,1.828,.435,pw,.311)
 }
}

// Continue the panelling across the bare reverse of the vestibule gate.
// Keep its offset aperture (x46.6…49.4), existing jambs and lintel.
{
 const {B,F,dado}=wall(0,0,P/2)
 // Back the vestibule responds with a continuous plaster return. Their
 // uppermost course otherwise shows through the wall beside the gate.
 for(const [lo,hi] of [[-4.65,-2.66],[.66,4.65]]){
  B(cream,(lo+hi)/2,2.25,.126,hi-lo,4.5,.052)
  dado(lo,hi,.152)
 }
 for(const a of [-1,1]){
  const u=-1+a*1.534
  B(bead,u,1.85,.3,.202,3.25,.04)
  B(boards[2],u,1.85,.324,.144,3.15,.023)
 }
 const map=paint(1440,180,c=>{
  c.fillStyle='#f6edd6';c.fillRect(0,0,1440,180)
  c.fillStyle='#34251b';c.font='111px Georgia,serif';c.textAlign='center'
  c.fillText('F O R H A L',720,130)
 })
 B(brass,-1,3.939,.358,2.44,.357,.042)
 F(new T.MeshStandardMaterial({map}),-1,3.939,.382,2.395,.317)
}
// Return the dado around the solid partition. Light falls away at the
// corners, at the picture frame and under the projecting cornice.
{
 const {B,F,dado}=wall(length,0,-P/2)
 B(plaster,0,2.91,.09,10,5.82,.18)
 dado(-4.64,4.64,.18)
 const finish=field(9.3,2.1,64,16,(u,v)=>{
  const d=Math.hypot(Math.max(0,Math.abs(u)-.75),Math.max(0,Math.abs(v)-.71))
  const ao=(1-.39*bell((4.64-Math.abs(u))/.34))*(1-.28*bell((1.05-Math.abs(v))/.15))
  const value=ao*(.86+.44*bell(u/3.1)*bell((v-.67)/1.6))*(1-.5*bell(d/.12))
  return [value,value*.94,value*.84]
 })
 const map=lime.clone()
 map.repeat.set(5.55,1.3)
 obj(finish,new T.MeshBasicMaterial({map,vertexColors:true}),length-.184,2.63,0,1,1,1,-P/2)
 for(const [y,h,d,m] of [[3.688,.044,.232,cream],[3.843,.266,.214,plaster],
      [3.994,.055,.269,cream],[4.074,.108,.324,white]])
  B(m,0,y,d/2,9.28,h,d)
 // A decorative copy of one of the model's digital landscapes.
 for(const [m,p,d,t] of [[umber,.238,.215,.07],[brass,.211,.262,.031],
      [umber,.153,.286,.031],[brass,.086,.311,.031]])
  B(m,0,2.63,d,1.258+p,1.185+p,t)
 F('art4',0,2.63,.329,1.258,1.185)
}
flush();batch.scene=ground
}

{
 // Fællessalen. R-plan-94618610 right end: paired four-column screens,
 // nine ceiling fields and three splayed lights opposite the central door.
 // Fit to the existing game footprint, not surveyed coordinates.
 const assembly=new T.Group()
 assembly.position.set(41,0,-69)
 ground.add(assembly);batch.scene=assembly
 // Cool reflected light on white stucco and silk; confined to this room.
 const white=new T.MeshStandardMaterial({color:0xfff9f1,emissive:0x9ca7b7})
 const cream=new T.MeshStandardMaterial({color:0xf2eee8,emissive:0x7f899a})
 const gilt=new T.MeshStandardMaterial({color:0xe9a94f,metalness:.59,roughness:.29,envMap:sky,envMapIntensity:.74})
 const honey=0xc58445,shadeOak=0x713919
 const sawn=panelFinish(0xb9743f,.39)
 const pearl=new T.MeshBasicMaterial({color:0xfff8e0,toneMapped:false})
 const taupe=new T.MeshStandardMaterial({map:paint(128,192,c=>{
  const g=c.createLinearGradient(0,0,0,192)
  for(const [t,col] of [[0,'#766760'],[.065,'#a99690'],[.76,'#c0b0a7'],[1,'#a09189']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,128,192)
  c.fillStyle='#6049411b'
  for(let i=0;i<5;i++)c.fillRect(3+i,0,1,192)
 }),roughness:.96,emissive:0x484755})
 // Broad broken reflections across the herringbone, baked in vertex colours.
 const lights=[-5.26,0,5.26]
 const parquet=surface('herringbone_parquet',7.4,5.4)
 parquet.vertexColors=true;parquet.roughness=.35;parquet.normalScale.setScalar(.32)
 // The linen throws a broad cool sheen across the open parquet. Break
 // it at the four seat banks (the rows below face across the room).
 const glassZ=-8.30
 const boards=windowFloor(new T.PlaneGeometry(22,16,64,40),lights,glassZ,1.36,6.6,(x,z,d,pool)=>{
  const a=Math.abs(x),b=Math.abs(z),smooth=T.MathUtils.smoothstep
  const banks=smooth(a,.56,1.32)*(1-smooth(a,5.74,6.53))*
   smooth(b,.46,1.11)*(1-smooth(b,5.28,5.97))
  const base=(.42+.22*Math.min(1,(11-a)*.6,(8-z)*.5))*(1-.38*banks)
  const sheen=pool*(1-.84*banks)*smooth(d,.8,2.35)
  return [base+2.1*sheen,base+4.3*sheen,base+10.2*sheen]
 })
 obj(boards,parquet,0,.03,0,1,1,1,0,-P/2)
 box(cream,0,5.91,0,22,.14,16)
 box(cream,0,2.93,-8.46,22,5.86,.12)
 box(cream,0,5.51,-8.17,22,.696,.52)
 for(const a of [-1,1]){
  box(cream,a*10.94,2.93,0,.12,5.86,16)
  for(const [d,b,m] of [[.85,.22,sawn],[1.01,.024,shadeOak],[1.065,.038,honey]]){
   box(m,0,.032,a*(8-d),22-2*d+b,.003,b)
   box(m,a*(11-d),.032,0,b,.003,16-2*d-b)
  }
 }
 // R-common1/2: honey raised fields, white dado cap, taut neutral
 // panels between deep white reveals. No projecting bars over the lights.
 const shadedSilk=taupe.clone()
 shadedSilk.color.setScalar(.37);shadedSilk.emissive.set(0x211e21)
 function bay(x,z,r,w,panel=taupe,field=sawn){
  const put=(m,u,y,d,b,h,t)=>box(m,x+u*Math.cos(r)+d*Math.sin(r),y,z-u*Math.sin(r)+d*Math.cos(r),b,h,t,r)
  put(cream,0,2.94,-.08,w,5.84,.16)
  put(shadeOak,0,.84,.019,w,1.62,.038)
  const n=Math.max(1,Math.round(w/1.16)),b=w/n
  for(let i=0;i<n;i++){
   const u=(i+.5)*b-w/2
   put(sawn,u,.84,.046,b-.014,1.56,.036)
   for(const [y,h] of [[.64,.86],[1.32,.37]]){
    put(shadeOak,u,y,.07,b-.14,h,.025)
    put(honey,u,y,.082,b-.18,h-.04,.019)
    put(field,u,y,.096,b-.24,h-.107,.026)
   }
  }
  for(const [m,y,h,d] of [[shadeOak,.113,.165,.14],[honey,.21025,.0295,.127],[shadeOak,1.56,.064,.13],
     [sawn,1.626,.068,.152],[white,1.687,.054,.19],[white,1.74,.052,.23]])
   put(m,0,y,d/2,w,h,d)
  if(!panel)return
  put(panel,0,3.456,.01,w-.24,3.17,.036)
  for(const a of [-1,1]){
   put(white,a*(w/2-.133),3.456,.043,.063,3.19,.052)
   put(white,0,3.456+a*1.562,.043,w-.24,.063,.052)
  }
 }
 for(const a of [-1,1]){
  bay(a*8.77,-7.34,0,4.24,shadedSilk)
  bay(a*2.63,-7.34,0,2.48,shadedSilk)
  bay(10.85,a*7.14,-P/2,1.72)
  bay(-10.85,a*4.477,P/2,6.746,false)
  bay(a*9.74,7.77,P,2.24)
  bay(a*2.52,7.77,P,1.74)
  bay(a*7.23,7.77,P,2.78)
  box(cream,a*1.54,2.58,7.79,.22,5.14,.18)
 }
 // Align the centre light with the entrance. Parquet and the passage
 // meet flush here; the stepped thresholds belong to side recesses.
 // Lowered shades glow at the centre, with a folded edge and a dim head.
 const linen=new T.MeshBasicMaterial({color:new T.Color().setScalar(1.85),map:paint(256,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#b3b8c2'],[.08,'#e6e9ef'],[.4,'#fafcff'],[.89,'#fffcf4'],[1,'#dedede']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,256,256)
  for(const a of [0,256]){
   const edge=c.createLinearGradient(a,0,a?228:28,0)
   edge.addColorStop(0,'#7d849d66');edge.addColorStop(1,'#7d849d00')
   c.fillStyle=edge;c.fillRect(0,0,256,256)
  }
  c.fillStyle='#acb0c033'
  for(let j=0;j<8;j++)c.fillRect(6+j*2,0,1,256)
 })})
 const reveal=windowReturn(new T.BoxGeometry(),.5,-.5,.87,3.8,true)
 const litOak=sawn.clone()
 litOak.onBeforeCompile=sawn.onBeforeCompile
 litOak.emissive.set(0x86552c)
 for(const x of lights){
  bay(x,glassZ-.05,0,2.96,false,litOak)
  face(linen,x,3.512,glassZ,2.91,3.495)
  obj(reveal,wellPlaster,x,1.77,-7.83,3.04,.088,1.14)
  // Turn the same profile over so the lintel keeps its graded soffit.
  obj(reveal,wellPlaster,x,5.205,-7.83,3.04,.12,1.14,0,0,P)
  for(const a of [-1,1]){
   obj(reveal,wellPlaster,x+a*1.39,3.51,-7.86,.19,3.44,1.12,a*.185)
   box(litOak,x+a*1.39,.89,-7.86,.19,1.72,1.12,a*.185)
  }
  // Q-faelles-hall0: stepped bases inside the splays. Stop the lowest
  // nosing behind the aisle and carry each tread into the side lining.
  for(let i=0;i<3;i++){
   const front=-7.15-i*.29,y=.033+i*.136
   box(sawn,x,y+.068,(front+glassZ)/2,2.82-i*.09,.136,front-glassZ)
   box(honey,x,y+.119,front,2.83-i*.09,.032,.054)
  }
 }
 // Double oak leaves with two crossed ogees in each upper light.
 const curve=new T.TubeGeometry(new T.CatmullRomCurve3([
  [-.33,-.36,0],[-.256,-.11,0],[.195,.132,0],[.33,.36,0]
 ].map(v=>new T.Vector3(...v))),16,.019,6,false)
 for(const a of [-1,1]){
  const x=a*4.615
  box(cream,x,2.945,7.85,2.45,5.79,.134)
  box(shadeOak,x,1.96,7.76,2.45,3.12,.117)
  for(const b of [-1,1]){
   const u=x+b*.536
   box(sawn,u,1.96,7.657,1.04,3.04,.127)
   box(shadeOak,u,.996,7.58,.804,.84,.048)
   box(honey,u,.996,7.552,.742,.778,.024)
   box(sawn,u,.996,7.534,.682,.711,.024)
   box(0x302b27,u,2.401,7.57,.745,1.62,.04)
   for(const y of [2.023,2.779])for(const rot of [0,P])obj(curve,gilt,u,y,7.532,1,1,1,rot)
   box(brass,x+b*.112,1.54,7.49,.045,.255,.081)
   box(sawn,x+b*1.152,1.948,7.582,.146,3.19,.235)
   const v=x+b*1.033
   for(const j of [0,1,2])box(iron,v,.53+j*.14,6.661+j*.315,.041,.991+j*.123,.041)
   box(brass,v,1.255,6.976,.057,.063,.91,0,-.585)
   box(brass,v,1.511,7.435,.057,.063,.262)
  }
  box(sawn,x,3.568,7.595,2.475,.141,.196)
  for(let j=0;j<3;j++){
   const d=1.16-j*.29
   box(sawn,x,.097+j*.141,7.768-d/2,2.2,.144,d)
   box(honey,x,.163+j*.141,7.768-d,2.23,.037,.063)
  }
 }
 // Model the deep ribs. Draw the shallower plaster relief once per pattern.
 function stucco(style){
  return new T.MeshStandardMaterial({emissive:0x858ea0,roughness:.93,map:paint(512,384,c=>{
   c.fillStyle='#eee6dd';c.fillRect(0,0,512,384)
   c.translate(256,192)
   // Broad shadow, fillet, white lip.
   function cast(w){
    for(const [offset,width,color] of [[3,w+3,'#b4a69e'],[0,w,'#fffdf9'],[-1,w*.42,'#e0d4c9']]){
     c.shadowColor='#644f4355';c.shadowOffsetY=offset;c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
   }
   function oval(x,y,u,v,r,w){
    c.beginPath();c.ellipse(x,y,u,v,r,0,2*P);cast(w)
   }
   for(const a of [-1,1])for(const b of [-1,1]){
    c.save();c.scale(a,b);c.translate(209,143)
    for(let i=0;i<5;i++){
     c.rotate(P/8)
     oval(-21,0,17,4,0,3)
    }
    oval(0,0,6,6,0,4)
    c.restore()
   }
   if(style==='lamp'){
    for(const [u,v] of [[211,142],[197,128]]){
     c.beginPath()
     for(const [x,y] of [[-u+74,-v],[u-74,-v],[u,-v+62],[u,v-62],[u-74,v],[-u+74,v],[-u,v-62],[-u,-v+62]])c.lineTo(x,y)
     c.closePath();cast(7)
    }
    oval(0,0,59,59,0,6)
    return
   }
   for(const [u,v,w] of [[206,143,12],[193,130,4],[217,154,3]])oval(0,0,u,v,0,w)
   for(let j=0;j<84;j++){
    const t=j*P/42
    oval(206*Math.cos(t),143*Math.sin(t),7,3,t,2)
   }
   if(style==='centre'){
    for(let i=0;i<8;i++){
     c.rotate(P/4)
     oval(69,0,33,12,0,6)
     oval(105,0,6,6,0,4)
    }
    oval(0,0,49,49,0,10)
    oval(0,0,28,28,0,6)
   }
  })})
 }
 const lampField=stucco('lamp'),ovalField=stucco('oval'),rosette=stucco('centre')
 // Shallow white coffers with a dentilled crown. R-plan-94618610
 // puts two cross girders over the intervening marble shafts.
 for(const a of [-1,1]){
  for(const [y,h,d] of [[5.146,.079,.08],[5.234,.09,.157],[5.35,.151,.208],
      [5.477,.084,.331],[5.579,.128,.455],[5.698,.12,.561]]){
   box(white,0,y,a*(7.38-d/2),17.68,h,d)
   box(white,a*(8.84-d/2),y,0,d,h,14.76)
  }
  box(cream,0,5.49,a*7.642,22,.716,.645)
  box(cream,a*8.859,5.492,0,.598,.723,15.46)
  for(let i=-34;i<=34;i++)box(white,i*.246,5.416,a*7.102,.128,.117,.13)
  for(let i=-28;i<=28;i++)box(white,a*8.568,5.416,i*.246,.13,.117,.128)
  box(cream,a*2.76,5.638,0,.383,.413,13.71)
  box(cream,0,5.638,a*2.233,16.56,.413,.382)
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const x=i*5.52,z=j*4.466
  for(const a of [-1,1])for(const [d,y,b] of [[.184,5.56,.116],[.278,5.64,.089],[.391,5.705,.152],[.522,5.786,.066]]){
   box(white,x,y,z+a*(2.233-d),5.52-2*d+b,.13,b)
   box(white,x+a*(2.76-d),y,z,b,.13,4.466-2*d-b)
  }
  face(i*j?lampField:i||j?ovalField:rosette,x,5.818,z,4.52,3.47,0,P/2)
 }
 function turned(profile,n=28){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
 }
 // Fluted opal shades held between spun bronze collars and a scalloped skirt.
 const opal=new T.MeshStandardMaterial({color:0xe1dfd0,emissive:0xffe6bb,emissiveIntensity:.42,roughness:.27})
 const glass=turned([[.63,3.98],[.44,4.13],[.274,4.39],[.208,4.57],[.166,4.7],[.115,4.98],[.08,5.34]])
 const bowl=turned([[0,3.26],[.043,3.27],[.067,3.35],[.236,3.42],[.34,3.56],[.356,3.7],[.41,3.75],[.405,3.79],[.37,3.81],[.37,3.855],[.683,3.87],[.736,3.924],[.723,4.014],[.625,4.01],[0,3.988]],32)
 const neck=turned([[.188,4.51],[.263,4.51],[.267,4.57],[.204,4.614],[.191,4.62]])
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,5.36,.087],[0,4.86,.147],[0,4.49,.258],[0,4.19,.426],[0,4,.656]
 ].map(v=>new T.Vector3(...v))),9,.019,5,false)
 for(const x of [-5.52,5.52])for(const z of [-4.466,4.466]){
  cyl(white,x,5.772,z,.293,.136,.469,32)
  cyl(gilt,x,5.66,z,.06,.098,.146)
  cyl(gilt,x,5.511,z,.016,.26)
  cyl(gilt,x,5.327,z,.134,.125,.095)
  obj(glass,opal,x,0,z,1,1,1)
  for(const geo of [bowl,neck])obj(geo,gilt,x,0,z,1,1,1)
  for(let j=0;j<16;j++){
   const t=j*P/8,u=Math.sin(t),v=Math.cos(t)
   if(j%2===0)obj(rib,gilt,x,0,z,1,1,1,t)
   orb(gilt,x+u*.674,4.004,z+v*.674,.133,.079,.065,t)
   cyl(brass,x+u*.597,3.829,z+v*.597,.058,.081,.085)
   orb(pearl,x+u*.597,3.727,z+v*.597,.078,.105,.078)
  }
 }
 // Original interpretation of Oscar Matthiesen's 1915 assembly.
 const picture=new T.MeshBasicMaterial({map:paint(2048,512,c=>{
  let seed=1915
  const r=()=>((seed=seed*16807%2147483647)/2147483647)
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,P*2);c.fill()
  }
  const sky=c.createLinearGradient(0,0,0,512)
  sky.addColorStop(0,'#ac9272');sky.addColorStop(.5,'#786049');sky.addColorStop(1,'#392b26')
  rect(sky,0,0,2048,512)
  // The speaker's canopy, tall curtained windows and far gallery
  // sit above a sloping crowd, not a row of equally spaced portraits.
  rect('#c6b492',0,0,2048,20)
  rect('#5b4135',0,21,2048,8)
  for(const x of [423,1010,1657]){
   rect('#873e29',x,48,263,247)
   rect('#d6ad75',x+31,72,201,204)
   for(let j=1;j<5;j++)rect('#97734d',x+31+40*j,72,6,204)
   for(let j=1;j<6;j++)rect('#916649',x+31,72+34*j,201,6)
  }
  rect('#615343',739,77,182,222)
  rect('#55372e',742,236,176,64)
  oval('#ab8557',830,197,18,14)
  rect('#60372e',0,30,276,150)
  for(let i=0;i<6;i++)oval('#914c37',22+i*40,54,33,20+i*4)
  rect('#473027',1350,81,698,96)
  for(const x of [1376,1944]){
   rect('#ba935f',x,184,39,174)
   rect('#dfb877',x,184,9,174)
   rect('#775038',x-11,164,61,23)
  }
  function portrait(x,y,s){
   c.save();c.translate(x,y);c.scale(x>1024?-s:s,s);c.rotate((r()-.5)*.24)
   const suit=['#242326','#423937','#343435','#282a30'][Math.floor(r()*4)]
   const hair=r()<.45?'#bcb09a':'#473329'
   oval(suit,0,46,29,39);oval(suit,1,77,24,43)
   rect('#e2d6b8',-7,12,16,12);rect('#251e20',-1,18,6,26)
   oval('#875538',0,0,12,17);oval('#d79968',3,-1,10,15)
   oval('#ecc08c',6,-4,6,8);oval(hair,-2,-12,11,6);oval(hair,-9,-5,4,10)
   rect('#4e3829',4,-4,4,2);rect('#eaba88',8,-1,6,4)
   if(r()<.7)oval(hair,5,6,8,2+r()*6)
   c.restore()
  }
  // Compensate for the narrower field of the full-height mural.
  function sitter(x,y,s){
   c.save();c.translate(x,y);c.scale(x>1024?-1.67:1.67,1)
   portrait(0,0,s)
   c.restore()
  }
  for(const [x,w,count] of [[0,312,6],[1350,698,16]]){
   for(let j=0;j<count;j++)sitter(x+22+j*w/count,116+r()*15,.55)
   rect('#75513b',x,148,w,52)
   for(let j=0;j<w/17;j++)rect('#a7784d',x+17*j,150,6,48)
   rect('#c79965',x,145,w,5)
   rect('#442c24',x,200,w,9)
  }
  sitter(356,202,1.08)
  rect('#673823',318,262,155,37)
  rect('#b68352',317,260,162,5)
  for(let row=0;row<5;row++){
   const n=51-row*7
   for(let i=0;i<n;i++){
    const x=(i+.5)*2048/n+(r()-.5)*24
    const aisle=row>1&&Math.abs(x-756)<row*53
    if(!aisle)sitter(x,286+row*45+(r()-.5)*31-Math.abs(x-1024)*.03,.54+row*.18)
   }
  }
  for(const x of [91,654,1003,1085,1905])sitter(x,339+r()*42,1.56)
  const glaze=c.createLinearGradient(0,0,0,512)
  glaze.addColorStop(0,'#ba9e7a38');glaze.addColorStop(.55,'#4828163b');glaze.addColorStop(1,'#29171266')
  rect(glaze,0,0,2048,512)
  for(let i=0;i<65000;i++)rect(r()<.5?'#ffde9620':'#311b1525',r()*2048,r()*512,1+r()*3,1+r()*4)
 })})
 // One unbroken painted wall behind the columns, not three pictures.
 face(picture,10.812,2.994,0,12.69,4.76,-P/2)
 box(sawn,10.805,.32,0,.11,.58,12.69)
 box(shadeOak,10.755,.579,0,.14,.078,12.69)
 // Opposite wall: a separate, brightly coloured frieze interrupted by a
 // closed oak door. An original graphic study of the bands in the far bay.
 const frieze=new T.MeshBasicMaterial({map:paint(1024,256,c=>{
  const g=c.createLinearGradient(0,0,1024,0)
  g.addColorStop(0,'#ae934c');g.addColorStop(.64,'#dfc976');g.addColorStop(1,'#ffecaf')
  c.fillStyle=g;c.fillRect(0,0,1024,256)
  function disk(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*P);c.fill()
  }
  for(const a of [-1,1]){
   c.save();c.translate(305,0);c.transform(1,0,a*.6,1,0,0)
   for(let j=-5;j<6;j++){
    c.fillStyle=j%2?'#f8eabd':'#a47446'
    c.fillRect(j*45,0,8,186)
   }
   c.restore()
  }
  for(let i=0;i<5;i++)disk(873,66,100-i*22,['#e68c43','#ffefcc','#c34b32','#f3e5d0','#566d92'][i])
  for(let i=0;i<20;i++){
   c.save();c.translate(23+40*i,41+19*Math.sin(i*3));c.rotate(.74)
   disk(0,-14,7,'#c44925')
   c.fillStyle='#c44925';c.fillRect(-6,-8,13,28);c.fillRect(-16,1,36,5);c.fillRect(-6,19,5,16);c.fillRect(5,18,5,21)
   c.restore()
  }
  for(let i=0;i<26;i++){
   const x=i*39+22,y=129+19*Math.sin(i*17),coat=['#384865','#58656e','#294043','#ece0cd','#775240'][i%5]
   disk(x,y,11,'#cc8e54');disk(x,y-7,9,'#69473c')
   c.fillStyle=coat;c.fillRect(x-16,y+11,32,63)
   c.fillRect(x-13,y+70,9,47);c.fillRect(x+5,y+70,9,47)
  }
 })})
 face(frieze,-10.821,3.124,0,12.69,2.68,P/2)
 for(const a of [-1,1]){
  const x=a*10.79,y=a<0?4.514:5.391
  box(white,x,y,0,.24,.087,12.78)
  box(cream,x,y+.139,0,.326,.195,12.81)
  box(white,x,y+.279,0,.403,.084,12.85)
 }
 box(shadeOak,-10.79,1.724,0,.151,3.39,2.31)
 for(const a of [-1,1]){
  box(sawn,-10.691,1.724,a*1.056,.13,3.39,.133)
  box(sawn,-10.686,1.652,a*.486,.083,3.23,.944)
  for(const [y,h] of [[.703,.93],[2.181,1.763]]){
   box(shadeOak,-10.639,y,a*.486,.03,h,.742)
   box(sawn,-10.622,y,a*.486,.025,h-.083,.667)
  }
  box(brass,-10.578,1.192,a*.105,.078,.199,.037)
 }
 box(sawn,-10.679,3.387,0,.188,.163,2.393)
 const marble=surface('marble_01',1,1.5)
 marble.color.setRGB(.91,1.18,1.92);marble.roughness=.38;marble.normalScale.setScalar(.29)
 // Separately turned plinths, shaft, necking and bell keep veining upright.
 const foot=turned([[.341,.281],[.39,.29],[.404,.331],[.404,.37],[.365,.401],[.356,.422],[.392,.449],[.39,.47],[.35,.49]])
 const head=turned([[.311,4.551],[.346,4.57],[.338,4.617],[.31,4.638],[.351,4.866],[.459,4.993],[.47,5.064]])
 for(const a of [-1,1])for(const z of [-6.18,-2.06,2.06,6.18]){
  const x=a*8.857
  box(sawn,x,.092,z,.804,.124,.804)
  box(marble,x,.224,z,.795,.142,.795)
  obj(foot,marble,x,0,z,1,1,1)
  obj(head,marble,x,0,z,1,1,1)
  cyl(marble,x,2.519,z,.353,4.089,.311,28,z*.9)
  for(const [y,r] of [[1.793,.341],[3.214,.327]])cyl(0x897969,x,y,z,r,.013,r,28,z*.9)
  for(let j=0;j<12;j++){
   const t=j*P/6
   orb(marble,x+.381*Math.sin(t),4.829,z+.381*Math.cos(t),.086,.16,.061,t,.31)
  }
  box(marble,x,5.103,z,.951,.083,.951)
  shadow(x,z,1.75,1.75)
 }
 // The seat helper faces local +Z; audience faces world -X.
 flush()
 const rows=new T.Group()
 rows.rotation.y=-P/2;assembly.add(rows);batch.scene=rows
 {
 // In rows coordinates the three window bays are on the -X side.
 // Bake soft projections once, including sharper contacts at floor level.
 function footprint(w,h,draw){
  const map=paint(w,h,c=>{
   // Only the blurred shadow of each off-canvas stamp enters the map.
   c.shadowOffsetX=w
   draw((x,y,b,d,blur,alpha)=>{
    c.shadowBlur=blur;c.shadowColor=`rgba(0,0,0,${alpha})`
    c.fillRect(x-w,y,b,d)
   })
  })
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }
 // 128 px/m. The projected apron falls a little beyond the feet.
 const chairCast=footprint(192,160,stamp=>{
  stamp(44,47,70,65,28,.46)
  stamp(69,53,68,58,18,.48)
  stamp(94,57,38,53,35,.23)
  for(const x of [51,109])for(const y of [52,108]){
   stamp(x-3,y-3,6,6,4,.85)
   stamp(x,y-2,16,6,7,.54)
  }
 })
 const deskCast=footprint(512,192,stamp=>{
  stamp(64,65,410,70,30,.63)
  stamp(32,63,405,66,21,.58)
  stamp(40,66,399,11,11,.66)
  for(const x of [39,431])stamp(x,67,9,57,4,.85)
 })
 const sawn=surface('wood_table',.68,.37)
 sawn.color.setRGB(2.79,2.05,1.27);sawn.normalScale.setScalar(.23);sawn.roughness=.39
 // Q-faelles-hall1 and R-common2: slim, polished, pierced frames.
 // Run the grain along the piece, deepening it beneath the seat rail.
 const beech=new T.MeshStandardMaterial({map:sawn.map,vertexColors:true,roughness:.31,envMap:sky,envMapIntensity:.12})
 beech.color.setRGB(2.04,1.73,1.36)
 function bend(points,radii,height=0){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const n=radii.length-1,sides=5,geo=new T.TubeGeometry(path,n,1,sides,false)
  const {position,normal,uv}=geo.attributes,colors=[]
  for(let i=0;i<=n;i++){
   const p=path.getPointAt(i/n)
   for(let j=0;j<=sides;j++){
    const k=(sides+1)*i+j,r=radii[i],ny=normal.getY(k)
    const y=p.y+r*ny
    position.setXYZ(k,p.x+r*normal.getX(k),y,p.z+r*normal.getZ(k))
    uv.setXY(k,.24+.025*j,i/n)
    const light=(.83+.39*ny)*(.51+.64*Math.min(1,height+y))
    colors.push(light,light,light)
   }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geo
 }
 const leg=bend([[0,.033,.22],[0,.16,.193],[0,.336,.211],[0,.41,.202]],
  [.014,.013,.015,.022,.035])
 const crown=bend([[-.234,.508,0],[-.154,.497,0],[0,.56,0],[.154,.497,0],[.234,.508,0]],
  [.019,.016,.018,.024,.033,.036,.033,.024,.018,.016,.019],.43)
 const splat=bend([[.024,.012,0],[.043,.18,0],[.09,.296,0],[.033,.38,0],[.092,.515,0],[.007,.446,0]],
  [.021,.012,.013,.015,.017,.014,.016,.012,.015,.018,.016],.43)
 const stile=bend([[0,0,0],[.012,.107,0],[-.005,.34,0],[0,.506,0]],
  [.023,.016,.014,.019],.43)
 // A rolled, softly squared cushion. Profile colours model the recessed
 // seam at the rail and the cool reflection across the window-side roll.
 const padProfile=[[.89,.44,.28],[.993,.453,.53],[1,.475,.91],[.96,.497,1.36],[.8,.51,1.08],[0,.515,.94]]
 const pad=turned(padProfile,16),nap=[]
 for(let i=0;i<=16;i++){
  const t=i*P/8,x=Math.sin(t),z=Math.cos(t)
  const scale=1/Math.pow(x**8+z**8,1/8)
  for(let j=0;j<padProfile.length;j++){
   const [r,y,v]=padProfile[j],k=i*padProfile.length+j
   const wash=Math.max(0,-x)*r*v
   pad.attributes.position.setXYZ(k,.257*x*r*scale,y,.224*z*r*scale)
   nap.push(v+.16*wash,v+.38*wash,v+.49*wash)
  }
 }
 pad.computeVertexNormals()
 pad.setAttribute('color',new T.Float32BufferAttribute(nap,3))
 const cushion=new T.MeshStandardMaterial({color:0x206466,vertexColors:true,roughness:.56})
 function seat(x,z,dir){
  box(shadeOak,x,.406,z,.511,.061,.445)
  box(sawn,x,.425,z,.522,.036,.45)
  obj(pad,cushion,x,0,z,1,1,1)
  const back=z+dir*.206
  obj(crown,beech,x,.43,back,1,1,.67,0,dir*.106)
  box(sawn,x,.704,z+dir*.235,.028,.525,.022,0,dir*.106)
  for(const a of [-1,1]){
   obj(leg,beech,x+a*.225,0,z,1,1,1)
   obj(leg,beech,x+a*.225,0,z,1,1,1,P)
   obj(splat,beech,x,.43,back,1,1,.77,a<0?P:0,a*dir*.106)
   obj(stile,beech,x+a*.224,.43,back,1,1,1,a<0?P:0,a*dir*.106)
  }
  face(chairCast,x+.125,.035,z,1.5,1.25,0,-P/2)
 }
 // R-common1: pale joined tables, dark conference controls, gooseneck
 // microphones and loose sheets. The writing surfaces face the speakers.
 const writing=sawn.clone()
 writing.map=sawn.map.clone();writing.map.rotation=P/2
 writing.normalMap=null;writing.roughness=.38
 writing.color.setRGB(3.21,3.04,2.52)
 const baize=new T.MeshStandardMaterial({color:0x173e3d,roughness:.88})
 const notes=new T.MeshStandardMaterial({map:paint(256,192,c=>{
  c.fillStyle='#f9f4e9';c.fillRect(0,0,256,192)
  c.fillStyle='#5e5651';c.fillRect(24,18,77,5)
  for(let j=0;j<14;j++)if(j!==5&&j!==10)c.fillRect(24,36+j*10,j%5===4?104:199-12*(j%3),2)
 })})
 const stem=new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,.026,0),new T.Vector3(0,.14,.012),
  new T.Vector3(0,.24,.086),new T.Vector3(0,.304,.15)
 ]),9,.006,6,false)
 function mic(x,y,z){
  shadow(x+.032,z,.31,.23,y+.002)
  box(iron,x,y+.015,z,.185,.029,.116)
  box(gilt,x+.058,y+.031,z+.023,.037,.005,.014)
  obj(stem,iron,x,y,z,1,1,1)
  orb(iron,x,y+.309,z+.155,.018,.019,.053,0,-.76)
 }
 for(const s of [-1,1]){
  // Four loose banks (R-common2), split at the doorway for passage.
  for(const half of [-1,1])for(let row=0;row<6;row++)for(let j=0;j<8;j++)
   seat(s*(1.145+j*.6),half*(1.2+row*.93),-1)
  const x=s*3.614
  face(deskCast,x+.25,.036,7.337,6.53,2.45,0,-P/2)
  // Recessed green fronts framed by the rails, as in Q-faelles-hall1/2.
  for(const a of [-1,1]){
   box(sawn,x+a*2.51,.413,7.337,.1,.76,.71)
   box(shadeOak,x+a*2.51,.067,7.337,.109,.072,.71)
  }
  for(const [y,h] of [[.157,.063],[.743,.075]])box(sawn,x,y,7.007,5.17,h,.093)
  for(let j=-2;j<=2;j++){
   const u=x+j*1.046
   const end=Math.abs(j)===2?Math.sign(j):0
   box(writing,u+end*.01575,.819,7.337,1.043+Math.abs(end)*.0315,.082,.8)
   box(baize,u-end*.047,.45,7.031,1.034-Math.abs(end)*.094,.55,.036)
   box(iron,u-end*.047,.691,7.009,1.034-Math.abs(end)*.094,.034,.009)
   if(j<2)box(sawn,u+.523,.448,7.007,.054,.54,.088)
   if(s===-1&&j===2)continue
   seat(u,8.094,1)
   face(notes,u,.862,7.427,.33,.24,.07*j,-P/2)
   mic(u-.32,.86,7.277)
  }
 }
 // The speaker's place interrupts the last bay. A curved timber lip
 // wraps the audience side, leaving the grey writing pad open behind.
 const lectern=-1.52,z=7.367
 shadow(lectern,z,1.43,1.43,.037)
 shadow(lectern+.14,z,1.55,1.31,.038)
 cyl(shadeOak,lectern,.09,z,.5,.12,.46,40)
 cyl(sawn,lectern,.613,z,.442,1.046,.461,40)
 cyl(shadeOak,lectern,1.131,z,.467,.031,.467,40)
 cyl(0x474647,lectern,1.151,z,.458,.018,.458,40)
 const lip=new T.LatheGeometry([
  [.45,.86],[.479,.874],[.49,1.196],[.486,1.213],[.475,1.218],[.456,1.213],[.452,1.201],[.452,1.15]
 ].map(([r,y])=>new T.Vector2(r,y)),36,P*.42,P*1.16)
 obj(lip,writing,lectern,0,z,1,1,1)
 for(const a of [-1,1]){
  const t=a*P*.42
  box(shadeOak,lectern+.467*Math.sin(t),1.04,z+.467*Math.cos(t),.012,.338,.036,t)
 }
 face(notes,lectern,1.162,z+.02,.32,.23,.04,-P/2)
 mic(lectern-.26,1.16,7.237)
 }
 flush();batch.scene=ground
}

{
// Local +z faces the reader. Each origin remains on its original footprint.
function furnish(x,z,r){
 flush()
 const group=new T.Group()
 group.position.set(x,0,z);group.rotation.y=r
 ground.add(group);batch.scene=group
}
const bronze=new T.MeshStandardMaterial({color:0xbd8b46,metalness:.52,roughness:.35,envMap:sky,envMapIntensity:.46})
const honey=panelFinish(0x8e5432,.45)
function print(w,h,draw){
 const map=paint(w,h,draw)
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.69})
}
// Letterpress on warm ivory, in the same family as the foyer door tablets.
function tablet(label,w,x,y,z){
 const h=w*.151
 box(walnut,x,y,z-.022,w+.058,h+.054,.045)
 box(bronze,x,y,z+.004,w+.026,h+.025,.012)
 face(print(960,144,c=>{
  c.fillStyle='#ffefd2';c.fillRect(0,0,960,144)
  c.strokeStyle='#ac7941';c.lineWidth=3;c.strokeRect(9,9,942,126)
  c.fillStyle='#382418';c.textAlign='center';c.font='80px Georgia,serif'
  c.fillText(label,480,100,840)
 }),x,y,z+.012,w,h)
 for(const a of [-1,1])orb(bronze,x+a*(w*.5-.035),y,z+.013,.009,.009,.005)
}

// Three bays of bound proceedings. Session runs and bindings are illustrative.
furnish(52,-24.89,0)
shadow(0,0,4,1.4,.044)
box(walnut,0,1.56,-.24,2.7,3,.1)
for(const x of [-1.30,-.43,.43,1.30]){
 box(honey,x,1.57,0,.075,2.96,.55)
 box(walnut,x,1.59,.281,.051,2.76,.013)
 box(honey,x,1.59,.29,.037,2.73,.014)
 for(const y of [.23,2.92])box(bronze,x,y,.282,.086,.024,.044)
}
for(const [y,h,w,d,m] of [[.13,.18,2.8,.64,honey],[.07,.041,2.77,.63,walnut],
 [.211,.021,2.8,.64,bronze],[3.04,.12,2.78,.6,honey],[3.108,.019,2.8,.63,walnut],
 [3.135,.05,2.8,.64,honey]])box(m,0,y,0,w,h,d)
tablet('FOLKETINGSTIDENDE',1.31,0,3.027,.325)
{
 // A single spine atlas, with the gilding following the curved leather.
 const pos=[],uv=[],idx=[]
 const bindings=print(30*52,7*216,c=>{
  for(let row=0;row<7;row++){
   const y=2.64-row*.4
   box(honey,0,y-.02,0,2.66,.04,.55)
   box(walnut,0,y-.023,.276,2.66,.02,.008)
   for(let bay=0;bay<3;bay++){
    const session=row*3+bay,year=1953+session
    const dye=['#64302a','#23423b','#73343e','#263947','#60402c'][session%5]
    for(let i=0;i<10;i++){
     const x=(bay-1)*.865+(i-4.5)*.076
     const h=.29+.012*Math.sin(session*7)+.004*Math.cos(i*3),z=.22+.009*Math.sin(i+session*3)
     box(walnut,x,y+h/2-.003,z-.124,.074,h-.006,.24)
     box(cream,x,y+h-.004,z-.127,.066,.008,.21)
     const u=(bay*10+i)*52,v=row*216
     c.save();c.translate(u,v)
     c.fillStyle=dye;c.fillRect(0,0,52,216)
     const glint=c.createLinearGradient(0,0,52,0)
     for(const [t,col] of [[0,'#0009'],[.28,'#ffecb820'],[.68,'#30170612'],[1,'#000b']])glint.addColorStop(t,col)
     c.fillStyle=glint;c.fillRect(0,0,52,216)
     c.fillStyle='#e7bf77';c.textAlign='center';c.font='bold 11px Georgia,serif'
     for(const a of [9,13,51,153,191,197])c.fillRect(4,a,44,1.8)
     c.fillText(year,26,29);c.fillText('– '+String(year+1).slice(-2),26,41)
     c.fillText(i+1,26,170);c.fillText('BIND',26,183)
     c.translate(30,102);c.rotate(-P/2);c.fillText('Folketingstidende',0,0,92);c.restore()
     for(let j=0;j<=4;j++){
      const t=j/4,b=pos.length/3
      for(const a of [0,1]){
       pos.push(x+(t-.5)*.074,y+h*a,z-.004+.009*Math.sin(t*P))
       uv.push((u+1+50*t)/1560,1-(v+215-a*214)/1512)
      }
      if(j)idx.push(b-2,b,b+1,b-2,b+1,b-1)
     }
    }
   }
  }
 })
 const spines=new T.BufferGeometry()
 spines.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 spines.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 spines.setIndex(idx);spines.computeVertexNormals()
 obj(spines,bindings,0,0,0,1,1,1)
}

// R-landing2: pale bowed timber front, raised writing ledge and a small
// light at one end. The panel divisions and printed guides are conjectural.
furnish(36.1,-16.25,P/2)
shadow(0,0,5.7,2.1,.044)
const bow=x=>.54-.105*x*x
function counter(m,y,h,w,inset){
 // Bow only the visitor side; leave a straight working edge behind it.
 const g=new T.BoxGeometry(w,h,1,32,1,1),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)>0?bow(p.getX(i))-inset:-.54+inset)
 g.computeVertexNormals()
 obj(g,m,0,y,0,1,1,1)
}
counter(walnut,.128,.19,3.49,.129)
counter(honey,.612,.8,3.61,.083)
counter(bronze,.221,.025,3.66,.042)
counter(honey,1.062,.1,3.8,0)
counter(walnut,1.009,.029,3.72,.023)
for(let i=-3;i<=3;i++){
 const x=.499*i,r=Math.atan(.21*x)
 for(const [m,w,h,d] of [[walnut,.46,.666,.075],[honey,.442,.645,.061],[bronze,.371,.584,.054],[honey,.36,.573,.048]])
  box(m,x,.614,bow(x)-d,w/Math.cos(r),h,.022,r)
}
tablet('INFORMATION',1.17,0,.654,.531)
// An open public guide, a stitched writing pad and folded leaflets.
box(bronze,0,1.116,0,1.22,.008,.68)
box(leather,0,1.122,0,1.2,.006,.66)
const guide=print(768,512,c=>{
 c.fillStyle='#fff9e6';c.fillRect(0,0,768,512)
 c.fillStyle='#852636';c.font='bold 41px Georgia,serif'
 c.fillText('Folketinget',45,90);c.fillText('Besøg i salen',424,90,305)
 c.font='23px Georgia,serif';c.fillStyle='#49372c'
 c.fillText('På Christiansborg',45,135)
 for(const [i,t] of ['Fra tilhørerlogen kan du','følge Folketingets møder.','','I Folketingssalen debatterer','medlemmerne lovforslag','og stemmer om dem.'].entries())c.fillText(t,424,166+i*38,303)
 // Semicircular seating diagram, without assignments.
 for(let j=0;j<6;j++)for(let i=-8-j;i<=8+j;i++){
  const a=i*1.35/(8+j),r=58+j*17
  c.fillRect(190+r*Math.sin(a),226+r*Math.cos(a),8,9)
 }
 c.fillStyle='#852636';c.fillRect(146,205,97,13)
 const fold=c.createLinearGradient(348,0,414,0)
 fold.addColorStop(0,'#613a1b00');fold.addColorStop(.55,'#613a1b60');fold.addColorStop(1,'#613a1b00')
 c.fillStyle=fold;c.fillRect(348,0,66,512)
})
box(cream,0,1.132,.065,.445,.014,.3)
face(guide,0,1.14,.065,.446,.301,0,-P/2)
box(walnut,.353,1.133,.096,.014,.014,.166,.34)
box(bronze,.38,1.134,.172,.016,.016,.026,.34)
const booklet=print(256,448,c=>{
 c.fillStyle='#8c2533';c.fillRect(0,0,256,448)
 c.fillStyle='#fff2d6';c.font='bold 34px Georgia,serif';c.fillText('Folketinget',18,60,220)
 c.font='22px Georgia,serif';c.fillText('Rundvisning',18,98)
 for(let i=-5;i<=5;i++){
  const h=i?75+14*(Math.abs(i)%2):147
  c.fillRect(121+21*i,382-h,15,h)
 }
 c.fillRect(125,180,7,60);c.fillRect(16,390,224,4)
})
for(const x of [.89,1.073,1.256]){
 box(walnut,x,1.14,-.095,.182,.056,.306)
 box(cream,x,1.191,-.095,.146,.05,.255)
 face(booklet,x,1.217,-.095,.146,.255,0,-P/2)
}
// Turned brass foot and opal reading lamp, no additional light source.
const lamp=new T.LatheGeometry([[0,0],[.147,0],[.147,.022],[.112,.033],[.075,.069],[.026,.08],
 [.016,.124],[.016,.303],[.045,.313],[.05,.347],[0,.35]].map(p=>new T.Vector2(...p)),24)
shadow(-1.22,-.098,.55,.49,1.114)
obj(lamp,bronze,-1.22,1.112,-.098,1,1,1)
orb(glow,-1.22,1.555,-.098,.191,.121,.137)
orb(bronze,-1.22,1.678,-.098,.025,.02,.025)

// Preserve both queue guides and their end points.
const post=new T.LatheGeometry([[0,.035],[.17,.035],[.17,.059],[.11,.092],[.047,.118],
 [.046,.157],[.029,.167],[.022,.864],[.046,.884],[.046,.902],[.031,.91],[.031,.951],
 [.047,.956],[.047,.976],[0,.981]].map(p=>new T.Vector2(...p)),16)
const cord=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.92,.7),
 new T.Vector3(0,.27,1.61),new T.Vector3(0,.92,2.52)),24,.027,8,false)
for(const x of [-1.3,1.3]){
 for(const z of [.7,2.52]){
  shadow(x,z,.63,.63,.044)
  obj(post,bronze,x,0,z,1,1,1)
  orb(bronze,x,1.018,z,.065,.065,.065)
 }
 obj(cord,0x781f32,x,0,0,1,1,1)
}

// Q-pict-red-landing: forked brass hooks and a slat-backed seat with
// a dark cushion. Stretch the rail along the existing cloakroom recess.
furnish(52,-11.83,P)
box(honey,0,1.73,-.035,3.62,.24,.14)
box(walnut,0,1.736,.039,3.55,.18,.018)
box(honey,0,2.035,.005,3.62,.054,.394)
box(bronze,0,2.03,.203,3.62,.019,.009)
box(honey,0,2.186,-.127,1.52,.265,.213)
tablet('GARDEROBE',1.42,0,2.187,.007)
for(const x of [-1.72,0,1.72])box(honey,x,1.949,-.051,.059,.247,.249)
{
 const hooks=[[[.043,.01],[.139,.04],[.19,.114],[.213,.146]],
  [[.043,-.043],[.082,-.081],[.141,-.078],[.162,-.046]]].map(points=>{
   const path=new T.CatmullRomCurve3(points.map(([z,y])=>new T.Vector3(0,y,z)))
   return new T.TubeGeometry(path,10,.012,7,false)
  })
 const numbers=print(1800,90,c=>{
  c.fillStyle='#efe2be';c.fillRect(0,0,1800,90)
  c.fillStyle='#422719';c.textAlign='center';c.font='bold 59px Georgia,serif'
  for(let i=0;i<9;i++)c.fillText(String(i+1).padStart(2,'0'),100+200*i,66)
 })
 face(numbers,0,1.947,.075,3.6,.096)
 box(walnut,0,1.947,.059,3.61,.12,.028)
 for(let i=-4;i<=4;i++){
  const x=.4*i
  orb(bronze,x,1.74,.048,.042,.08,.019)
  for(const hook of hooks)obj(hook,bronze,x,1.74,0,1,1,1)
  orb(bronze,x,1.886,.213,.019,.026,.019)
  orb(bronze,x,1.694,.162,.019,.019,.019)
 }
}
// Short bench between the occupied hooks.
shadow(0,.204,2.21,.86,.044)
box(honey,0,.392,.179,1.54,.092,.402)
box(iron,0,.463,.196,1.47,.098,.359)
box(honey,0,.854,.005,1.54,.095,.074)
for(let i=-6;i<=6;i++)box(honey,i*.117,.651,.006,.064,.35,.042)
for(const a of [-1,1]){
 const x=.73*a
 for(const z of [.035,.33]){
  box(honey,x,.34,z,.051,.606,.051)
  box(bronze,x,.06,z,.056,.055,.056)
 }
 box(honey,x,.67,.015,.054,.37,.056)
 box(honey,x,.649,.18,.071,.047,.374)
}
// Pleats turn around each hanging coat; vary the hem below each fold.
{
 const p=[],t=[]
 for(const [y,w,d] of [[.5,.249,.109],[.58,.242,.11],[1.24,.185,.089],
  [1.49,.212,.109],[1.59,.204,.099],[1.65,.089,.073],[1.708,.079,.065],[1.72,.012,.013]]){
  for(let i=0;i<36;i++){
   const a=i*P/18,k=1+.1*Math.sin(7*a)+.048*Math.cos(11*a),n=p.length/3
   p.push(w*k*Math.sin(a),y+(y<.56?.019*Math.cos(7*a):0),d*k*Math.cos(a))
   if(n>=36){
    const j=i===35?n-35:n+1
    t.push(n-36,j-36,j,n-36,j,n)
   }
  }
 }
 const coat=new T.BufferGeometry()
 coat.setAttribute('position',new T.Float32BufferAttribute(p,3));coat.setIndex(t);coat.computeVertexNormals()
 for(const [x,m,h] of [[-1.2,0x263645,1],[1.2,0x6a4631,.875]]){
  obj(coat,m,x,1.72*(1-h),.15,1,h,1)
  for(const a of [-1,1]){
   orb(m,x+a*.188,1.314,.165,.067,.304,.091,0,.054,a*.082)
   box(m,x+a*.051,1.515,.243,.069,.29,.046,0,-.077,-a*.37)
  }
  for(const y of [1.04,1.16,1.28])orb(bronze,x,y,.248,.013,.013,.008)
 }
}

// A newly painted harbour prospect in three gilt frames. The whole set
// sits inside the old frame width, below the corridor's projecting cornice.
furnish(31.2,-36,P/2)
{
 const sea=print(1728,480,c=>{
  let state=297
  const rnd=()=>((state=state*16807%2147483647)/2147483647)
  const rect=(col,...p)=>{c.fillStyle=col;c.fillRect(...p)}
  function shape(col,x,y,...p){
   c.fillStyle=col;c.beginPath();c.moveTo(x,y)
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.fill()
  }
  const sky=c.createLinearGradient(0,0,0,480)
  for(const [k,col] of [[0,'#677f8d'],[.28,'#c1c0b3'],[.51,'#f9d79c'],[.62,'#d59d70'],[.63,'#acaba0'],[1,'#455866']])sky.addColorStop(k,col)
  rect(sky,0,0,1728,480)
  const light=c.createRadialGradient(1034,216,15,1034,216,211)
  light.addColorStop(0,'#fff5b4');light.addColorStop(1,'#ffeaa300')
  rect(light,794,0,473,295)
  for(let i=0;i<850;i++){
   const x=rnd()*1728,y=110+44*Math.sin(x*.012)+rnd()*69
   rect(i%3?'#fff5df1f':'#74666416',x,y,6+96*rnd(),1+6*rnd())
  }
  // Opposite quay, gables and oxidised copper spires.
  for(let x=0;x<1728;x+=16)rect('#87746685',x,254+rnd()*23,17,48)
  for(let x=0;x<1728;){
   const w=33+Math.floor(43*rnd()),y=218+42*rnd()
   rect(['#a25e45','#c49462','#876050','#cfac7f','#886352'][Math.floor(rnd()*5)],x,y,w,302-y)
   shape('#604743',x-2,y,x+8,y-15,x+w-7,y-15,x+w+2,y)
   rect('#674844',x+8,y-22,5,12)
   for(let j=x+6;j<x+w-5;j+=12)for(let k=y+7;k<293;k+=15){
    rect('#e7cfa288',j-1,k-1,7,10);rect('#4e4644',j,k,5,9)
   }
   x+=w
  }
  for(const [x,h] of [[132,101],[727,153],[807,83],[1549,130]]){
   rect('#766158',x-12,252-h*.42,24,h*.42+44)
   for(const a of [1,.69,.45]){
    const y=238-h*a*.4
    shape('#405353',x-17*a,y,x-5*a,y-16*a,x,y-h*a*.61,x+6*a,y-16*a,x+17*a,y)
   }
   rect('#57483d',x,221-h,1,32)
  }
  rect('#413934',0,296,1728,9)
  // Pull the painted shore down into broken reflections.
  c.save();c.translate(0,610);c.scale(1,-1);c.globalAlpha=.31
  c.drawImage(c.canvas,0,131,1728,174,0,131,1728,174)
  c.restore()
  for(let i=0;i<3400;i++){
   const x=rnd()*1728
   rect(Math.abs(x-1034)<rnd()*103?'#ffe49698':i%2?'#fff3ca55':'#23334644',x,305+rnd()*175,3+rnd()*41,1+rnd()*2)
  }
  for(const [x,y,w] of [[362,393,143],[184,351,61],[917,338,53],[1341,380,104],[1597,431,114]]){
   c.save();c.translate(x,y);c.scale(w/100,w/100)
   shape('#372e2c',-96,-10,0,-4,102,-14,74,7,-73,8)
   rect('#513630',0,-199,2,193)
   shape('#903c30',1,-198,-42,-193,1,-189)
   shape('#f1d7ad',5,-171,77,-27,4,-21)
   shape('#bd7956',-4,-144,-7,-20,-83,-17)
   for(let i=0;i<72;i++)rect(i%2?'#39262255':'#ffe1a751',rnd()*148-74,9+rnd()*35,2+rnd()*22,2)
   c.restore()
  }
  for(let i=0;i<26000;i++)rect(i%2?'#fff7dd19':'#412b2114',rnd()*1728,rnd()*480,2+rnd()*6,1+rnd()*3)
 })
 for(let i=0;i<3;i++){
  const x=(i-1)*2.1
  box(walnut,x,2.958,-.081,1.81,1.53,.056)
  for(const [m,w,z] of [[walnut,1.92,-.041],[bronze,1.889,-.023],[walnut,1.824,-.012],
   [bronze,1.8,0],[brass,1.728,.009],[walnut,1.693,.013],[bronze,1.668,.019]])
   box(m,x,2.958,z,w,w-.27,.043)
  const panel=new T.PlaneGeometry(1.63,1.36),uv=panel.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/3)
  obj(panel,sea,x,2.958,.043,1,1,1)
 }
 tablet('Københavns Havn',1.16,0,1.96,.044)
}
}

flush();batch.scene=ground

const visitor=new T.Scene()
visitor.position.y=2.4
{
// Daylight from the west casements; keep the pendant light warm in the shadows.
visitor.add(new T.HemisphereLight(0xfffaf3,0xe9c9ad,1.56))
const vlight=new T.DirectionalLight(0xfff8ef,1.91)
vlight.position.set(-9,12,-6);visitor.add(vlight,vlight.target)
// Quartered grain for the posts and panels, turned along the handrail.
const grain=paint(192,256,c=>{
 c.fillStyle='#eddac2';c.fillRect(0,0,192,256)
 for(let i=0;i<384;i++){
  c.strokeStyle=i%4?'#753d1424':'#ffffef69'
  c.lineWidth=.35+.7*Math.sin(13*i)**2
  c.beginPath()
  for(let y=0;y<=256;y+=4)
   c.lineTo(i/2+1.6*Math.sin(P*y/128+.093*i)+.35*Math.cos(P*y/32+i),y)
  c.stroke()
 }
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
const longGrain=grain.clone();longGrain.rotation=P/2
const honey=new T.MeshStandardMaterial({map:grain,color:0xb27946,roughness:.43})
const cap=new T.MeshStandardMaterial({map:longGrain,color:0xb07a4d,roughness:.32})
const field=new T.MeshStandardMaterial({map:grain,color:0x89532f,roughness:.54})
// Contact falloff: the top edge of the plane sits against a projecting lip.
const falloff=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(4,64,c=>{
 const g=c.createLinearGradient(0,0,0,64)
 g.addColorStop(0,'#2c180e83');g.addColorStop(.32,'#321f141f');g.addColorStop(1,'#36261c00')
 c.fillStyle=g;c.fillRect(0,0,4,64)
})})
batch.scene=visitor
// In the stair group, (run, height, cross) maps to (cross, height+2.4, -run).
const visitorFlights=new T.Group()
visitorFlights.rotation.y=P/2
visitor.add(visitorFlights)
batch.scene=visitorFlights
{
// The broad Vandrehallen stair informs the stone and joinery, not this route.
// Cut stone across the run, with fine joints and a worn centre. Bake the
// contact at the back and the two dark margins into one shared step profile.
const granite=paint(512,128,c=>{
 const pixels=c.createImageData(512,128)
 let seed=315
 for(let j=0;j<128;j++)for(let i=0;i<512;i++){
  seed=seed*16807%2147483647
  const v=126+Math.floor(25*(seed/2147483647-.5)+3*Math.sin(i*.27+j*.51))
  const k=4*(512*j+i),p=pixels.data
  p[k]=v;p[k+1]=v-2;p[k+2]=v-6;p[k+3]=255
 }
 c.putImageData(pixels,0,0)
 for(const i of [167,344]){
  c.fillStyle='#201e1c68';c.fillRect(i,0,1,128)
  c.fillStyle='#fff9de42';c.fillRect(i+1,0,1,128)
 }
})
granite.anisotropy=8
const tread=new T.MeshStandardMaterial({map:granite,roughness:.48,vertexColors:true})
const border=new T.MeshStandardMaterial({map:granite,color:0x666569,roughness:.46})
const line=new T.MeshStandardMaterial({color:0xb59a71,metalness:.34,roughness:.36})
const step=new T.BoxGeometry(1,1,1,4,3,4)
const {position,normal,uv}=step.attributes,tones=[]
for(let i=0;i<position.count;i++){
 const u=position.getZ(i)+.5,top=normal.getY(i)>.5
 const v=top?position.getX(i)+.5:position.getY(i)+.5
 uv.setXY(i,u,v)
 const shade=(top?1-.67*v**7:.65-.42*v**6-.17*(1-v)**6)*(1-.32*(2*u-1)**6)
 tones.push(shade,shade,shade)
}
step.setAttribute('color',new T.Float32BufferAttribute(tones,3))
const lip=0xa46939,deep=0x472714
function deck(x0,x1,z0,z1,y,m){
 box(m,(x0+x1)/2,y-.14,(z0+z1)/2,x1-x0,.28,z1-z0)
}
// Continuous stone under the well; the two upper landings span both lanes.
deck(25.5,26,46.65,49.35,.03,marble)
deck(26,30,44.15,52.35,.03,marble)
deck(30,43.45,44.15,49.55,.03,marble)
for(let a of [-1,1]){
 box(0x875142,27.75,.033,48+a*1.07,4.5,.003,.106)
 box(brass,27.75,.033,48+a*.99,4.5,.003,.014)
}
deck(41,43.45,44.15,49.55,6.03,border)
const landing=new T.MeshStandardMaterial({map:granite,roughness:.5})
for(let z of [45.45,48])deck(41,43.02,z-.92,z+.92,6.033,landing)
deck(41.55,43.02,46.37,47.08,6.033,landing)
deck(26,30,44.15,52.35,13.13,marble)
// Shared turned oak spindle.
const spindle=new T.LatheGeometry([
 [.054,0],[.054,.05],[.043,.065],[.043,.10],[.055,.12],[.054,.15],
 [.036,.17],[.026,.22],[.024,.29],[.036,.36],[.059,.44],[.061,.49],
 [.055,.54],[.033,.59],[.032,.62],[.045,.64],[.045,.67],[.025,.69],
 [.022,.76],[.033,.84],[.051,.88],[.051,.91],[.043,.93],[.043,1]
].map(([r,h])=>new T.Vector2(r,h)),10)
function post(x,y,z){
 box(honey,x,y+.47,z,.254,1.14,.254)
 box(deep,x,y+.286,z,.26,.018,.26)
 box(cap,x,y+1.073,z,.278,.026,.278)
 for(let [h,w,d,m] of [[.06,.30,.24,edge],[.2,.29,.045,lip],[.24,.276,.035,deep],[.918,.28,.044,deep],[.96,.307,.045,edge],[1.01,.332,.063,honey],[1.053,.30,.023,lip]])
  box(m,x,y+h,z,w,d,w)
 for(let a of [-1,1]){
  box(edge,x+a*.129,y+.58,z,.01,.552,.179)
  box(edge,x,y+.58,z+a*.129,.179,.552,.01)
  box(honey,x+a*.136,y+.58,z,.01,.49,.136)
  box(honey,x,y+.58,z+a*.136,.136,.49,.01)
 }
}
function rail(x,y,z,X,Y,Z){
 let run=Math.hypot(X-x,Z-z),len=Math.hypot(run,Y-y)
 let yaw=Math.atan2(z-Z,X-x),pitch=Math.atan2(Y-y,run)
 for(let [h,w,d,m] of [[.024,.158,.205,edge],[.14,.181,.045,honey],[.17,.155,.026,lip],[.896,.119,.047,deep],[.94,.152,.05,edge],[.982,.174,.059,cap],[1.014,.156,.025,cap],[1.03,.113,.013,cap]])
  box(m,(x+X)/2,(y+Y)/2+h,(z+Z)/2,len,d,w,yaw,0,pitch)
 let n=Math.round(run/.215)
 for(let i=1;i<n;i++){
  let t=i/n
  obj(spindle,honey,x+t*(X-x),y+t*(Y-y)+.157,z+t*(Z-z),1,.75,1)
 }
}
function flight(x0,z,base,dir,rise,n){
 const run=11,dx=run/n,dy=rise/n
 // Shear the soffit to keep its ends vertical at the landings.
 const slab=new T.BoxGeometry(run,.29,2.55)
 slab.applyMatrix4(new T.Matrix4().makeShear(dir*rise/run,0,0,0,0,0))
 obj(slab,border,x0+dir*run/2,base+rise/2-.145,z,1,1,1)
 for(let i=0;i<n;i++){
  const x=x0+dir*(i+.5)*dx,y=base+(i+1)*dy
  box(border,x,y-(dy+.05)/2,z,dx,dy+.05,2.55)
  obj(step,tread,x,y-(dy+.044)/2,z,dx+.002,dy+.05,1.84,dir>0?0:P)
  const front=x-dir*dx/2
  box(border,front,y-.015,z,.031,.034,2.54)
  box(line,front-dir*.009,y-.001,z,.021,.009,1.84)
  face(falloff,front-dir*.002,y-.064,z,2.54,.075,-dir*P/2)
 }
 // The exposed edge of each slab faces the other flight. Tie the
 // plaster soffit to a recessed oak string, with a fillet at each edge.
 const mid=x0+dir*run/2,slope=Math.atan(dir*rise/run),length=Math.hypot(run,rise)
 const inner=z-dir*1.275
 for(const [h,w,d,m] of [[-.132,.245,.023,field],[-.021,.038,.041,edge],[-.256,.046,.048,deep],[-.294,.037,.055,cream]])
  box(m,mid,base+rise/2+h,inner,length,w,d,0,0,slope)
 for(let side of [-1,1]){
  const v=z+side*1.03
  for(let i=0;i<=3;i++){
   const toe=base<1?dx:0,t=i?run*i/3:toe,prev=i===1?toe:run*(i-1)/3
   const x=x0+dir*t,y=base+rise*t/run
   post(x,y,v)
   if(i===3||(!i&&base>1))shadow(x,v,.66,.59,y+.008)
   if(i)rail(x0+dir*prev,base+rise*prev/run,v,x,y,v)
  }
 }
}
flight(30,48,.03,1,6,36)
flight(41,45.45,6.03,-1,7.1,42)
for(let z of [44.42,49.03]){
 rail(41,6.03,z,43.12,6.03,z)
 post(43.12,6.03,z)
 rail(43.12,6.03,z,43.12,6.03,46.725)
}
post(43.12,6.03,46.725)
for(const v of [44.42,46.725,49.03])shadow(43.12,v,.68,.68,6.038)
rail(41,6.03,46.48,41,6.03,46.97)
// Guard the open edge over the lower flight, leaving the upper passage clear.
rail(30,13.13,46.48,30,13.13,49.55)
post(30,13.13,49.55)
}
flush()
batch.scene=visitor
{
// Match the generic wall's plaster envelope exactly. Carry the low
// wainscot through the corners instead of burying it in taller stock trim.
function shell(x,z,w,h,side=false){
 box(cream,x,h/2,z,w,h,.28,side?P/2:0)
}
box(cream,44.11,9.4,-31.25,.12,18.8,10.5)
shell(49.55,-36.725,13.45,12.5,true)
shell(46.85,-43.45,5.4,12.5)
shell(52.35,-28,4,18.8,true)
shell(51,-30,2.9,12.87)
shell(45.4,-26,2.5,18.8)
shell(50.85,-26,3,18.8)
box(cream,48,11.2,-26,2.7,15.2,.28)
// Line the return from the vestibule gate to the stair-side architrave.
for(let a of [-1,1])box(oak,48+a*1.35,1.77,-25.78,.18,3.54,.56)
box(oak,48,3.63,-25.78,2.88,.18,.56)
box(cream,46.85,12.62,-39.975,5.4,.24,6.95)
box(cream,44.11,6.25,-39.975,.12,12.5,6.95)
box(cream,49.55,15.65,-33.25,.28,6.3,6.5)
box(cream,46.85,15.65,-36.36,5.4,6.3,.28)
box(cream,48.25,18.92,-31.25,8.2,.24,10.5)
// A shaded reveal beneath a projecting plaster archivolt. Scale only
// the radius; the return to the sash has the same depth in each opening.
const revealPath=new T.Shape()
revealPath.absarc(0,0,1.018,0,P,false)
revealPath.absarc(0,0,.967,P,0,true)
revealPath.closePath()
const reveal=new T.ExtrudeGeometry(revealPath,{depth:.083,bevelEnabled:false,curveSegments:18})
function opening(x,y,z,a,r,h,blind=false){
 visitorBay(x,y,z,a,r,h,blind)
 const s=Math.sin(a),c=Math.cos(a)
 const B=(m,u,v,d,w,b,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a)
 obj(reveal,cream,x+.019*s,y+h,z+.019*c,r,r,1,a)
 for(const sign of [-1,1]){
  B(cream,sign*.9925*r,h/2,.061,.051*r,h,.082)
  B(visitorStone,sign*1.065*r,h-.018,.076,.24*r,.132,.107)
  B(white,sign*1.065*r,h+.062,.088,.264*r,.045,.128)
 }
 B(white,0,-.047,.081,2.32*r-.04,.067,.123)
 face(falloff,x+.008*s,y-.148,z+.008*c,2.31*r,.135,a)
}
// Recessed west casements stop below the change in soffit height.
// A high central fanlight terminates the view up the first flight.
for(const z of [-28.06,-32.19,-36.34,-40.63])
 opening(44.17,1.56,z,P/2,1.23,1.94)
for(const [z,y,r,h] of [[-28.06,7.1,1.25,2.15],[-32.32,6.72,1.18,1.96],
 [-40.16,8.92,1.03,1.94],[-28.06,14.58,1.3,1.98],[-33.27,13.76,1.54,2.24]])
 opening(44.17,y,z,P/2,r,h)
opening(46.85,7.56,-43.31,0,1.93,2.18)
// End return and taller wall over the entrance. Set the trim clear of
// the two flights and the right-hand door to the gallery passage.
for(const x of [45.57,48.25,50.96])
 opening(x,14.65,-26.14,P,1.03,1.94)
opening(52.21,14.63,-28.02,-P/2,1.18,1.94)
// Oak fields, a low projecting plinth and the pale frieze below the
// windows. Use the same section at the landings and on both grades.
function dado(x,y,z,a,w){
 const c=Math.cos(a),s=Math.sin(a),n=Math.max(1,Math.round(w/1.04)),l=w/n
 const B=(m,u,v,d,b,h,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,b,h,t,a)
 B(walnut,0,.612,.018,w,1.256,.041)
 for(let i=0;i<n;i++){
  const u=(i+.5)*l-w/2
  B(edge,u,.684,.045,l-.073,.918,.021)
  B(walnut,u,.684,.058,l-.12,.857,.014)
  B(field,u,.684,.07,l-.18,.793,.02)
 }
 for(const [m,v,b,d] of [[walnut,.071,.202,.095],[edge,.182,.035,.109],
   [edge,1.174,.043,.082],[field,1.245,.11,.095],[edge,1.31,.04,.125],
   [visitorStone,1.379,.097,.022],[cream,1.432,.021,.036]])
  B(m,0,v,d/2,w,b,d)
 face(falloff,x+.082*s,y+1.119,z+.082*c,w,.117,a)
 if(batch.scene===visitor)face(falloff,x+.207*s,y+.006,z+.207*c,w,.226,a,-P/2)
}
dado(48.21,13.13,-26.14,P,8.02)
dado(52.21,13.13,-28.07,-P/2,3.86)
dado(44.17,13.13,-28.02,P/2,3.74)
dado(44.17,.03,-34.68,P/2,17.1)
// Stop both panels at the outside edge of the walnut architrave.
dado(45.3625,.03,-26.14,P,2.385)
dado(50.865,.03,-26.14,P,2.84)
dado(52.21,.03,-28,-P/2,3.72)
dado(50.92,.03,-29.86,0,2.81)
dado(46.85,.03,-43.31,0,5.32)
dado(46.85,6.03,-43.31,0,5.32)
dado(44.17,6.03,-42.155,P/2,2.31)
// Continuous bedding and shadow under the ceiling steps. Short returns
// meet the beam across the throat of the gallery link.
function cornice(x,z,a,w,y){
 const c=Math.cos(a),s=Math.sin(a)
 for(const [v,h,d,m] of [[-.327,.057,.091,visitorStone],[-.26,.084,.122,white],[-.147,.151,.158,cream],[-.05,.1,.215,white]])
  box(m,x+s*d/2,y+v,z+c*d/2,w,h,d,a)
 face(falloff,x+s*.006,y-.465,z+c*.006,w,.22,a)
}
cornice(44.17,-31.25,P/2,10.28,18.8)
cornice(48.21,-26.14,P,8.01,18.8)
cornice(52.21,-28.07,-P/2,3.86,18.8)
cornice(49.41,-33.11,-P/2,6.22,18.8)
cornice(46.8,-36.22,0,5.27,18.8)
cornice(44.17,-39.91,P/2,6.8,12.5)
cornice(49.41,-39.91,-P/2,6.8,12.5)
cornice(46.8,-43.31,0,5.27,12.5)
for(const [z,w,top] of [[-30.04,8.2,18.8],[-36.48,5.39,12.5],[-40.27,5.39,12.5]]){
 const x=w>6?48.25:46.85
 box(cream,x,top-.119,z,w,.24,.355)
 box(white,x,top-.253,z,w,.057,.408)
}
for(const [y,h,d,m] of [[12.67,.27,.12,cream],[12.88,.14,.21,visitorStone],[13,.08,.28,white]])
 box(m,46.86,y,-36.22,5.35,h,d)
// Light-coloured stringer lining below the upper flight; narrow ashlar
// bands and paired high openings break up the tall right-hand plaster.
const soffit=new T.BoxGeometry(11,.089,2.55)
soffit.applyMatrix4(new T.Matrix4().makeShear(-7.1/11,0,0,0,0,0))
obj(soffit,cream,45.45,9.258,-35.5,1,1,1,P/2)
box(cream,46.85,5.697,-42.225,5.4,.11,2.45)
box(white,48.08,5.736,-41,2.72,.133,.16)
// Return the string courses around the landing edges.
for(const [x,y,z,w] of [[46.82,5.75,-41,5.28],[48.27,12.85,-30,8.12]]){
 box(field,x,y+.134,z,w,.263,.052)
 box(walnut,x,y+.043,z,w,.055,.092)
 box(edge,x,y+.239,z,w,.041,.087)
 box(white,x,y-.016,z,w,.068,.142)
}
for(let i=0;i<3;i++){
 const z=-30-(i+.5)*11/3,y=.03+(i+.5)*2
 for(const s of [-1,1]){
  box(white,49.37,y+3.46,z+s*.59,.086,1.18,1.17)
  face(glass,49.32,y+3.46,z+s*.59,1.04,1.06,-P/2)
  face(falloff,49.316,y+3.885,z+s*.59,1.04,.21,-P/2)
  box(cream,49.304,y+3.46,z+s*1.156,.116,1.11,.092)
  box(visitorStone,49.32,y+3.46+s*.595,z,.128,.097,2.65)
 }
 box(visitorStone,49.314,y+3.46,z,.132,1.11,.132)
 box(white,49.306,y+2.787,z,.19,.061,2.74)
 face(falloff,49.404,y+2.618,z,2.74,.28,-P/2)
 for(const s of [-1,1])box(white,49.31,y+3.46+s*.467,z,.15,.097,.238)
}
// Level returns at the half landing, capped to meet the sloping dado.
dado(49.41,6.03,-42.155,-P/2,2.31)
for(const z of [-30.07,-41.03]){
 const y=z< -40?6.03:.03
 box(walnut,49.34,y+.667,z,.144,1.34,.174)
 box(edge,49.335,y+1.34,z,.176,.09,.221)
}
// Trim the inside jambs of the entrance; close the exposed panel corner.
box(walnut,49.41,.917,-29.86,.24,1.794,.23)
for(const sign of [-1,1]){
 box(walnut,48+sign*1.335,1.79,-26.143,.22,3.58,.184)
 box(edge,48+sign*1.336,1.79,-26.24,.146,3.58,.043)
}
box(oak,48,3.69,-26.16,3.01,.26,.236)
box(edge,48,3.86,-26.16,3.2,.084,.323)
// Ground the foot in the same fine mosaic as the upper return.
visitorPaving(48.25,.03,-28.002,8.2,3.996)
chandelier(48,-27.92,4.36,12.85)
chandelier(46.84,-33,16.78,18.8)
chandelier(46.84,-40.7,10.67,12.5)
// The mosaic turns the corner, then resumes above the four marble risers.
visitorPaving(48.25,13.13,-28,8.2,4)
box(0x743c32,48.25,13.134,-26.57,7.416,.003,.085)
for(const x of [44.584,51.916])
 box(0x743c32,x,13.134,-28.306,.085,.003,3.388)
box(0x743c32,48.233,13.134,-29.485,3.78,.003,.085)
box(0x743c32,46.385,13.134,-29.764,.085,.003,.472)
box(0x743c32,50.081,13.134,-29.764,.085,.003,.472)
for(const a of [-1,1]){
 box(cream,51+a*1.28,15.84,-33.25,.19,5.94,6.5)
 const x=51+a*1.185,r=-a*P/2
 dado(x,13.13,-30.75,r,1.5)
 dado(x,13.81,-35,r,3)
 for(let i=0;i<4;i++)dado(x,13.13+.17*(i+1),-31.75-i*.5,r,.5)
 for(const z of [-31.54,-34.78])opening(x,15.36,z,r,1.09,1.59,true)
 box(visitorStone,51+a*1.13,18.452,-33.25,.13,.125,6.5)
 box(white,51+a*1.1,18.607,-33.25,.182,.194,6.5)
 // Full-depth oak lining overlaps both architraves at the scene boundary.
 box(walnut,51+a*1.136,15.401,-36.498,.194,3.182,.61)
 box(edge,51+a*1.113,15.401,-36.19,.078,3.182,.052)
 box(oak,51+a*1.036,15.401,-36.494,.022,3.182,.484)
}
box(marble,51,13,-30.75,2.7,.26,1.5)
visitorPaving(51,13.13,-30.75,2.68,1.5)
for(let k=0;k<4;k++){
 const y=13.13+.17*(k+1),z=-31.75-k*.5
 box(marble,51,y-.215,z,2.7,.43,.5)
 box(blackMarble,51,y-.023,z+.232,2.38,.05,.058)
 box(brass,51,y-.004,z+.233,1.84,.016,.018)
}
box(marble,51,13.68,-35,2.7,.26,3)
visitorPaving(51,13.81,-35,2.66,3)
for(const a of [-1,1])for(const [y,z,d] of [[13.134,-30.75,1.5],[13.814,-35,3]])
 box(0x743c32,51+a*.917,y,z,.082,.003,d)
for(let z of [-28,-31.5,-35]){
 cyl(white,51,18.765,z,.28,.07,.372,24)
 cyl(brass,51,18.4,z,.027,.82)
 cyl(brass,51,18.151,z,.174,.14,.052)
 orb(glow,51,17.9,z,.32,.27,.32)
 cyl(brass,51,17.629,z,.034,.078,.115)
}
box(cream,51,17.9,-36.4,2.65,1.8,.18)
box(oak,51,17.069,-36.505,2.12,.154,.53)
for(const [y,h,w,m] of [[17.057,.146,2.36,walnut],[17.315,.37,2.35,oak],[17.54,.08,2.44,edge]])
 box(m,51,y,-36.26,w,h,.19)
plaque('TILHØRERLOGEN',51,17.31,-36.154,2.14)
// Shear each whole run so the fields meet the level stops vertically.
// Local z=0 is mid-flight. Only these batches inherit the wall grade.
for(const [x,base,grade,a] of [[49.41,3.03,-6/11,-P/2],[44.17,9.58,7.1/11,P/2]]){
 flush()
 const run=new T.Group()
 run.matrixAutoUpdate=false
 run.matrix.makeShear(0,0,0,0,0,grade).setPosition(0,base,-35.5)
 visitor.add(run);batch.scene=run
 dado(x,0,0,a,11)
}
flush()
batch.scene=visitor
}
}
// An illustrative gruppeværelse. The perimeter tables, pressed shell seats,
// pale panelling and ring fixtures draw on several rooms, not one tenancy.
function furnishRedRoom(Y=15.5){
 const X=6.48,Z=19,sage=0x84978e,white=0xfaf7ec,cream=0xe6e1d7,ink=0x363434
 const steel=new T.MeshStandardMaterial({color:0xb8b3a5,metalness:.37,roughness:.36})
 const lamp=new T.MeshBasicMaterial({color:0xffefbf,toneMapped:false})
 const b=(m,x,y,z,...args)=>box(m,X+x,Y+y,Z+z,...args)
 const seats=[]
 for(const s of [-1,1]){
  for(let i=0;i<8;i++)seats.push([s*2.08,(i-3.5)*.66,s*P/2])
  for(let i=0;i<4;i++)seats.push([(i-1.5)*.8,s*3.66,s>0?0:P])
 }

 // Model the light on the pile once, including mullion breaks, table
 // occlusion and individual contact shadows. No shadow or light passes.
 const carpet=paint(768,1152,c=>{
  c.translate(384,576);c.scale(96,96)
  c.fillStyle='#77777b';c.fillRect(-4,-6,8,12)
  c.beginPath()
  for(let i=-40;i<=40;i++)for(const s of [-1,1]){
   c.moveTo(-4,i*.25-4*s);c.lineTo(4,i*.25+4*s)
  }
  c.lineWidth=.024;c.strokeStyle='#5e606745';c.stroke()
  c.lineWidth=.008;c.strokeStyle='#ded9cc58';c.stroke()
  function pool(x,z,w,d,color){
   c.save();c.translate(x,z);c.scale(w,d)
   const g=c.createRadialGradient(0,0,.1,0,0,1)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const z of [-4,0,4]){
   pool(3.8,z,3.8,2.1,'#e1f3ff98')
   c.save();c.translate(4,z);c.transform(-1,.24,0,1,0,0)
   const g=c.createLinearGradient(0,0,3.2,0)
   g.addColorStop(0,'#fffbea18');g.addColorStop(.4,'#fffbe966');g.addColorStop(1,'#fffbe900')
   c.fillStyle=g
   for(let i=0;i<4;i++)c.fillRect(.53,-1.05+i*.53,2.68,.49)
   c.restore()
  }
  for(const s of [-1,1]){
   pool(s*4,0,.45,10,'#191a2450');pool(0,s*6,7,.55,'#191a2450')
   for(let i=-3;i<=3;i++)pool(1.47*s,i*.92,1.08,1.28,'#18162064')
   pool(0,s*3,2.9,1,'#18162099')
  }
  for(const [x,z] of seats)pool(x-.055,z+.04,.49,.5,'#141424a8')
 })
 carpet.anisotropy=4
 face(new T.MeshStandardMaterial({map:carpet,roughness:1}),X,Y,Z,8,12,0,-P/2)
 const ceiling=new T.MeshStandardMaterial({color:white,emissive:0x74706b})
 b(ceiling,0,4.27,0,8,.14,12)
 // Deep window reveals, small panes and a hazy roofline beyond the glass.
 const glass=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,320,c=>{
  const g=c.createLinearGradient(0,0,0,320)
  g.addColorStop(0,'#bfdff9');g.addColorStop(.6,'#fffdf4');g.addColorStop(1,'#e1edf0')
  c.fillStyle=g;c.fillRect(0,0,256,320)
  for(let j=0;j<5;j++){
   const x=j*58-10,y=245+Math.sin(j*4)*10
   c.fillStyle='#d2dcde';c.fillRect(x,y,58,100)
   c.fillStyle=j%2?'#b9cbca':'#cad3d9'
   c.fillRect(x,y,58,11);c.fillRect(x+6,y-5,4,7)
   for(let i=0;i<5;i++)for(let k=0;k<4;k++)c.fillRect(x+5+i*11,y+17+k*14,4,8)
  }
 })})
 const windows=[-4,0,4]
 for(const z of [-6,-2,2,6]){
  const end=Math.abs(z)===6
  b(sage,4.3,2.21,end?z*.925:z,.6,2.78,end?.9:1.8)
 }
 b(cream,4.3,.41,0,.6,.82,12)
 b(sage,4.3,3.9,0,.6,.6,12)
 for(const z of windows){
  face(glass,X+4.54,Y+2.21,Z+z,2.22,2.8,-P/2)
  b(white,4.21,.817,z,.66,.068,2.38)
  for(const s of [-1,1]){
   b(white,4.26,2.21,z+s*1.082,.56,2.78,.045)
   b(white,3.975,2.22,z+s*1.14,.067,2.9,.105)
  }
  b(white,3.975,3.62,z,.067,.11,2.4)
  for(let i=-2;i<=2;i++)b(white,4.48,2.21,z+i*.527,.094,2.76,i===0?.084:.034)
  for(let i=0;i<=6;i++)b(white,4.465,.86+i*.45,z,.069,i%4===0?.078:.034,2.13)
  // Recessed radiator under the sill.
  b(cream,3.95,.44,z,.08,.56,1.95)
  for(let i=-10;i<=10;i++)b(white,3.905,.44,z+i*.09,.024,.52,.057)
 }
 for(const s of [-1,1]){
  b(sage,0,2.1,s*6.08,8.05,4.2,.16)
  b(cream,0,.52,s*5.985,8,1.04,.05)
  for(const [y,h,d] of [[.08,.16,.09],[.95,.042,.078],[1.025,.062,.105],[4.04,.06,.095],[4.14,.115,.18]]){
   b(white,0,y,s*(6-d/2),8,h,d)
  }
  for(const y of [.23,.86])b(white,0,y,s*5.949,7.88,.038,.03)
  for(let i=-3;i<=3;i++)b(white,i*1.28,.545,s*5.949,.046,.64,.03)
 }
 for(const z of [-2,2]){
  b(cream,3.974,.52,z,.06,1.04,1.68)
  b(white,3.956,1.024,z,.1,.064,1.68)
 }
 b(white,3.93,4.12,0,.14,.15,12)
 b(white,3.95,.08,0,.1,.16,12)

 // Two original graphic seascapes: shifting shoals and triangular sails.
 for(const s of [-1,1]){
  const art=paint(512,256,c=>{
   c.fillStyle=s>0?'#b9cdce':'#ecc8a1';c.fillRect(0,0,512,256)
   c.fillStyle='#ed794a';c.beginPath();c.arc(256+115*s,87,42,0,2*P);c.fill()
   const colors=['#829c9a','#46787c','#345569','#193647','#bb6c3e','#23303a']
   colors.forEach((color,i)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(0,256)
    for(let j=0;j<=12;j++)c.lineTo(j*43,126+i*20+14*Math.sin(i+s*j*.69))
    c.lineTo(512,256);c.fill()
   })
   for(const [x,y,h] of [[222-s*32,173,124],[328-s*72,146,69],[166+s*20,154,47]]){
    c.fillStyle='#fff4d8';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h)
    c.lineTo(x-h*.33,y-4);c.fill()
    c.fillRect(x+4,y-h,h*.017,h);c.fillRect(x-h*.36,y+5,h*.51,3)
   }
  })
  b(ink,0,2.38,s*5.961,3.73,1.93,.085)
  b(cream,0,2.38,s*5.91,3.66,1.86,.022)
  face(new T.MeshStandardMaterial({map:art}),X,Y+2.38,Z+s*5.89,3.46,1.73,s>0?P:0)
 }

 // Shallow upturned bowls on suspended brushed-metal rings.
 const ring=new T.TorusGeometry(.56,.017,5,36)
 const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,3,64,64,64)
  g.addColorStop(0,'#fff4cdff');g.addColorStop(.53,'#ffdea68c');g.addColorStop(1,'#ffdea600')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 for(const z of [-2,2]){
  face(wash,X,Y+4.19,Z+z,3.7,3.7,0,P/2)
  obj(ring,steel,X,Y+3.65,Z+z,1,1,1,0,P/2)
  for(let i=0;i<6;i++){
   const a=i*P/3,x=Math.sin(a),v=Math.cos(a)
   if(i%2===0)b(steel,x*.54,3.925,z+v*.54,.017,.55,.017)
   b(steel,x*.66,3.65,z+v*.66,.033,.031,.27,a)
   cyl(cream,X+x*.84,Y+3.69,Z+z+v*.84,.092,.127,.22)
   cyl(lamp,X+x*.84,Y+3.77,Z+z+v*.84,.221,.042)
  }
 }

 // Joined 74 cm high tables, with a 2.2 by 5.28 m opening.
 const oak=new T.MeshStandardMaterial({color:0xe9b77d,roughness:.48,map:paint(384,128,c=>{
  c.fillStyle='#fff7e8';c.fillRect(0,0,384,128)
  for(let i=0;i<132;i++){
   c.strokeStyle=i%3?'#8f592820':'#ffffff81';c.beginPath()
   for(let j=0;j<=384;j+=12)c.lineTo(j,i+Math.sin(j*.032+i*.08)*1.6)
   c.stroke()
  }
 })})
 const leg=new T.CylinderGeometry(1,1,1,7)
 function desk(x,z,w,a){
  b(oak,x,.719,z,w-.006,.042,.72,a)
  b(ink,x,.667,z,w-.16,.062,.08,a)
  for(const i of [-1,1])for(const j of [-1,1]){
   const u=i*(w/2-.117),v=j*.245
   obj(leg,steel,X+x+u*Math.cos(a)+v*Math.sin(a),Y+.35,Z+z-u*Math.sin(a)+v*Math.cos(a),.024,.7,.024)
  }
 }
 for(const s of [-1,1]){
  for(const z of [-1.76,0,1.76])desk(s*1.46,z,1.76,P/2)
  for(const x of [-.91,.91])desk(x,s*3,1.82,0)
 }

 // One swept shell: curled seat lip, pinched waist, flared back with
 // a warm white outer skin. The inner upholstery fades to a pale rim.
 const shell=new T.BufferGeometry(),pos=[],rgb=[],idx=[]
 const rows=[[.403,-.217,.195],[.448,-.202,.225],[.456,-.13,.236],[.431,.115,.219],
  [.46,.18,.172],[.537,.201,.132],[.632,.218,.153],[.772,.242,.226],[.827,.252,.217],[.847,.254,.185]]
 for(const [i,[y,z,w]] of rows.entries())for(let j=0;j<=6;j++){
  const u=(j-3)/3,q=u*u
  pos.push(w*u,y+(i<5?.026:.012)*q,z-(i<4?.019:.049)*q)
  rgb.push(...new T.Color(j===0||j===6||i===0||i===9?0xeee7d7:0x88996e).toArray())
  const n=i*7+j
  if(i&&j)idx.push(n-8,n-1,n,n-8,n,n-7)
 }
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 shell.setIndex(idx);shell.computeVertexNormals()
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
 const outer=new T.MeshStandardMaterial({side:T.BackSide,color:white})
 const agenda=new T.MeshStandardMaterial({map:paint(256,352,c=>{
  c.fillStyle='#fffdf6';c.fillRect(0,0,256,352)
  c.fillStyle='#824838';c.fillRect(21,24,214,5)
  c.fillStyle='#30373b';c.font='bold 30px Georgia';c.fillText('Gruppemøde',20,73)
  c.font='18px sans-serif';c.fillText('DAGSORDEN',22,109)
  ;['Lovforslag','Udvalgsarbejde','Afstemninger','Eventuelt'].forEach((item,i)=>{
   c.fillText((i+1)+'.  '+item,22,157+i*41);c.fillRect(22,166+i*41,208,1)
  })
 })})
 for(const [i,[x,z,a]] of seats.entries()){
  const sn=Math.sin(a),cs=Math.cos(a)
  const at=(u,v)=>[X+x+u*cs+v*sn,Z+z-u*sn+v*cs]
  const yaw=a+.07*Math.sin(7*i)
  obj(shell,fabric,X+x,Y,Z+z,1,1,1,yaw)
  obj(shell,outer,X+x,Y,Z+z,1,1,1,yaw)
  for(const v of [-1,1]){
   const [px,pz]=at(0,.125*v)
   box(steel,px,Y+.43,pz,.363,.04,.055,a)
  }
  for(const u of [-1,1])for(const v of [-1,1]){
   const [px,pz]=at(.178*u,.16*v)
   obj(leg,steel,px,Y+.219,pz,.012,.444,.012,a,-v*.14,u*.104)
  }
  if(i%3!==1){
   const [px,pz]=at(-.04,-.56)
   box(i%2?ink:0x8c4c39,px,Y+.745,pz,.265,.01,.351,a)
   box(white,px,Y+.755,pz,.217,.011,.296,a+.073)
   face(agenda,px,Y+.764,pz,.217,.296,a+.073,-P/2)
   const [qx,qz]=at(.147,-.52)
   box(ink,qx,Y+.747,qz,.011,.014,.15,a-.12)
  }
  if(i%2===0){
   const [px,pz]=at(.197,-.824)
   cyl(ink,px,Y+.755,pz,.086,.031,.069,12)
   cyl(steel,px,Y+.774,pz,.036,.008,.036,12)
  }
 }
}

// Den Røde Gang, 2. sal. The red plaster, low arches, runners and
// bowl lights follow published views. Bay count, dimensions and the
// example room's position are illustrative, independent of the stair.
const redHall=new T.Scene()
{
 const previous=batch.scene,Y=15.5,H=4.2
 batch.scene=redHall
 const key=new T.DirectionalLight(0xe4f1ff,1.35),fill=new T.DirectionalLight(0xffe6c6,.55)
 key.position.set(8,10,-5);fill.position.set(-6,4,3)
 batch.scene.add(new T.HemisphereLight(0xfffaf4,0xffe0c3,1.8),key,fill)
 const ivory=0xf5ebdf,white=0xfff8ec,putty=0xcfc1ae,edge=0xa59380
 const bronze=0x805930,brass=0xc99955,walnut=0x734424,both=[-1,1]
 // Light rises towards the cornice. A darker fillet follows the
 // projecting cap of the woodwork, even on the sunlit side.
 const red=new T.MeshStandardMaterial({map:paint(128,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#742b1f'],[.08,'#b8412c'],[.23,'#bf4832'],[.57,'#a33125'],[.73,'#912c1e'],[.76,'#59291f'],[1,'#763125']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,128,256)
  for(let i=0;i<3200;i++){
   c.fillStyle=i%2?'#ffcdab0c':'#41150b0d'
   c.fillRect(64+64*Math.sin(i*13.8),128+128*Math.sin(i*1.27),1,1)
  }
 })})
 // A local wall elevation: u runs along the face, v into the room.
 function wall(x,z,r){
  const a=Math.cos(r),b=Math.sin(r)
  return (m,u,y,v,w,h,d)=>box(m,x+a*u+b*v,Y+y,z-b*u+a*v,w,h,d,r)
 }
 function rail(B,u,w){
  B(ivory,u,.515,.019,w,1.03,.04)
  for(const [y,h,d,m] of [[.06,.12,.086,ivory],[.133,.026,.097,white],[.158,.024,.064,putty],
    [.907,.026,.057,putty],[.939,.043,.073,ivory],[.968,.016,.083,edge],[1.008,.067,.095,white]])
   B(m,u,y,d/2,w,h,d)
  const n=Math.max(1,Math.round(w/1.18)),pitch=w/n
  for(let i=0;i<n;i++){
   const p=u+(i+.5-n/2)*pitch
   B(putty,p,.536,.04,pitch-.145,.549,.008)
   B(ivory,p,.536,.044,pitch-.207,.488,.011)
   for(const s of both){
    B(white,p+s*(pitch-.174)/2,.536,.055,.029,.536,.029)
    B(white,p,.536+s*.253,.055,pitch-.2,.03,.029)
   }
  }
 }
 function cornice(B,w){
  for(const [y,h,d,m] of [[4.037,.028,.052,putty],[4.074,.046,.078,white],[4.116,.046,.119,ivory],[4.17,.064,.186,white]])
   B(m,0,y,d/2,w,h,d)
 }
 function casing(B,wallFace=0){
  // Stack each moulding on the last so each strip of the reveal has
  // one finish. The plinth takes the full depth below the jamb.
  const plinth=.23
  let back=wallFace
  for(const [w,d,m] of [[.173,.024,edge],[.162,.041,ivory],[.128,.056,white],[.105,.06,putty],[.082,.078,ivory],[.026,.082,white]]){
   const v=(back+d)/2,depth=d-back
   for(const s of both)B(m,s*(1+w/2),(plinth+2.85+w)/2,v,w,2.85+w-plinth,depth)
   B(m,0,2.85+w/2,v,2,w,depth)
   back=d
  }
  for(const s of both)B(ivory,1.09*s,plinth/2,(wallFace+.112)/2,.18,plinth,.112-wallFace)
 }
 // Each open leaf folds back over the dado inside the meeting room.
 function leaves(B,open=false){
  for(const s of both){
   const u=s*(open?1.54:.5),v=open?.174:-.086
   B(ivory,u,1.422,v,.988,2.826,.058)
   for(const [y,h] of [[.493,.71],[1.218,.428],[2.124,1.126]]){
    B(edge,u,y,v+.03,.768,h,.008)
    B(putty,u,y,v+.035,.722,h-.046,.007)
    B(ivory,u,y,v+.04,.648,h-.12,.015)
    for(const k of both){
     B(white,u+k*.37,y,v+.046,.027,h,.028)
     B(white,u,y+k*(h-.026)/2,v+.046,.714,.026,.028)
    }
   }
   const handle=u+s*(open?.417:-.417)
   B(bronze,handle,1.04,v+.04,.071,.239,.027)
   B(brass,handle,1.088,v+.077,.043,.044,.094)
   B(brass,handle+s*(open?-.066:.066),1.088,v+.129,.163,.034,.032)
  }
 }
 const lintel=red.clone()
 lintel.map=red.map.clone();lintel.map.repeat.y=1.35/H;lintel.map.offset.y=2.85/H
 function bay(B,w,open=false){
  for(const s of both){
   B(red,s*(w+2)/4,H/2,-.24,w/2-1,H,.48)
   rail(B,s*(w+2.34)/4,w/2-1.17)
   B(putty,s*1.022,1.426,-.24,.046,2.852,.482)
  }
  B(lintel,0,3.525,-.24,2,1.35,.48)
  B(putty,0,2.869,-.24,2,.04,.48)
  casing(B)
  if(!open){
   B(edge,0,1.425,-.15,2,2.85,.04)
   B(walnut,0,-.013,-.07,2,.034,.16)
   leaves(B)
  }
 }
 const floor=surface('herringbone_parquet',1.8,14.4)
 floor.roughness=.54
 face(floor,0,Y,20,4,32,0,-P/2)
 face(ivory,0,Y+H,20,4,32,0,P/2)
 for(const s of both){
  box(walnut,s*1.865,Y+.003,20,.022,.006,32)
  cornice(wall(2*s,20,-s*P/2),32)
 }
 const carpet=paint(192,192,c=>{
  c.fillStyle='#ada69a';c.fillRect(0,0,192,192)
  for(let j=0;j<192;j+=2){
   c.fillStyle=j%4?'#faf8f017':'#3e38311c'
   c.fillRect(0,j,192,1)
  }
  for(const slope of both)for(let i=-192;i<=384;i+=48){
   c.beginPath();c.moveTo(i,0);c.lineTo(i+192*slope,192)
   c.strokeStyle='#e1dacc';c.lineWidth=3.2;c.stroke()
   c.strokeStyle='#766e63';c.lineWidth=2;c.stroke()
  }
 })
 carpet.wrapS=carpet.wrapT=T.RepeatWrapping
 carpet.anisotropy=8
 const rug=new T.MeshStandardMaterial({map:carpet})
 // Per-metre UVs retain the same weave across differently sized runners.
 function runner(z,d){
  const g=new T.PlaneGeometry(2.64,d),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*d/.88)
  box(0x71624e,0,Y+.008,z,2.66,.016,d+.022)
  obj(g,rug,0,Y+.018,z,1,1,1,0,-P/2)
 }
 runner(7,5.35);runner(12.75,4.78);runner(19,6.32);runner(25.25,4.78);runner(32,7.26)

 // Elongated elliptical soffit, with panelled returns on both faces.
 const arch=new T.Shape()
 arch.moveTo(-2,0);arch.lineTo(-1.78,0)
 for(let i=0;i<=28;i++)arch.lineTo(-1.78*Math.cos(P*i/28),2.65+1.01*Math.sin(P*i/28))
 arch.lineTo(1.78,0);arch.lineTo(2,0);arch.lineTo(2,H);arch.lineTo(-2,H);arch.closePath()
 const vault=new T.ExtrudeGeometry(arch,{depth:.8,bevelEnabled:false})
 for(const z of [10,15.5,22.5,28]){
  obj(vault,ivory,0,Y,z-.4,1,1,1)
  for(const s of both){
   rail(wall(s*1.78,z,-s*P/2),0,.8)
   for(const k of both){
    const B=wall(s*1.89,z+.4*k,k===1?0:P)
    B(ivory,0,.51,.023,.22,1.02,.049)
    B(white,0,1.008,.048,.22,.067,.096)
    B(ivory,0,.073,.043,.22,.146,.086)
   }
   shadow(1.79*s,z,.94,1.94,Y+.022)
  }
 }

 // Benches and original painted studies occupy the recessed bays.
 const alcoveFloor=surface('herringbone_parquet',.36,2.48)
 function recess(z,i){
  const back=wall(-2.8,z,P/2)
  back(red,0,H/2,-.12,5.5,H,.24)
  rail(back,0,5.5)
  face(alcoveFloor,-2.4,Y,z,.8,5.5,0,-P/2)
  for(const s of both){
   const side=wall(-2.4,z+s*2.35,s<0?0:P)
   side(ivory,0,H/2,-.2,.8,H,.4)
   rail(side,0,.8)
  }
  back(ivory,0,3.9,.4,4.7,.6,.8)
  back(white,0,3.608,.4,4.71,.075,.857)
  back(bronze,0,2.117,.045,1.27,1.488,.096)
  back(brass,0,2.117,.098,1.216,1.434,.034)
  back(walnut,0,2.117,.118,1.133,1.349,.018)
  face(mat('art'+i),-2.666,Y+2.117,z,1.09,1.294,P/2)
  back(walnut,0,.396,.392,1.9,.085,.51)
  back(0x363333,0,.47,.397,1.86,.075,.49)
  back(walnut,0,.953,.163,1.89,.1,.07)
  for(let j=-7;j<=7;j++)back(walnut,j*.118,.71,.164,.073,.438,.046)
  for(const k of both){
   for(const v of [.17,.606])back(walnut,.899*k,.319,v,.049,.638,.049)
   back(walnut,.899*k,.661,.389,.072,.062,.5)
  }
  shadow(-2.409,z,1.32,2.97,Y+.011)
 }
 const bays=[[4,10],[10,15.5],[15.5,22.5],[22.5,28],[28,36]]
 for(const [i,[a,b]] of bays.entries()){
  const z=(a+b)/2
  bay(wall(2,z,-P/2),b-a,i===2)
  if(i===1||i===3)recess(z,i)
  else bay(wall(-2,z,P/2),b-a)
 }
 // Approximate historical scale: 3.37 m clear at the arch skirting,
 // 8 m to the room's window wall. The wider bays are interpretive.
 const room=wall(2.48,19,P/2)
 for(const s of both){
  room(0x84978e,s*3.5,H/2,.006,5,H,.014)
  rail(room,s*3.585,4.83)
 }
 room(0x84978e,0,3.525,.006,2,1.35,.014)
 cornice(room,12)
 casing(room,.013);leaves(room,true)
 box(0xb78a58,2.24,Y-.005,19,.49,.032,2)
 for(const x of [2.023,2.457])box(brass,x,Y+.013,19,.023,.007,2)
 for(const s of both)box(ivory,2.137,Y+1.425,19+s*.992,.041,2.85,.035)

 const ret=wall(0,36,P)
 bay(ret,4);cornice(ret,4)
 const end=wall(0,4,0)
 end(red,0,H/2,-.15,4,H,.3)
 cornice(end,4)
 for(const s of both)rail(end,s*1.54,.92)
 // Borrowed light at the end of the vista. The fan and its spokes
 // are separate from the four glazed lights below.
 const daylight=new T.MeshBasicMaterial({color:new T.Color(2.1,2.65,3.35)})
 const fan=new T.Shape()
 fan.absarc(0,0,1.018,0,P,false)
 obj(new T.ShapeGeometry(fan,32),daylight,0,Y+2.57,4.025,1,1,1)
 for(let i=0;i<32;i++){
  const t=(i+.5)*P/32
  box(ivory,1.076*Math.cos(t),Y+2.57+1.076*Math.sin(t),4.08,.112,.129,.15,0,0,t+P/2)
 }
 for(let i=1;i<8;i++){
  const t=i*P/8
  box(white,.51*Math.cos(t),Y+2.57+.51*Math.sin(t),4.077,1.019,.032,.075,0,0,t)
 }
 end(daylight,0,1.496,.029,1.98,2.133,.041)
 for(const s of both){
  end(ivory,s*1.044,1.424,.099,.149,2.324,.212)
  end(white,s*.502,1.47,.085,.04,2.172,.092)
 }
 for(const y of [.975,1.485,2.003])end(white,0,y,.09,2,.037,.113)
 end(white,0,1.47,.097,.083,2.172,.148)
 end(ivory,0,2.565,.109,2.312,.114,.231)
 end(ivory,0,.205,.083,2.24,.416,.188)
 end(white,0,.413,.136,2.35,.076,.287)
 const haze=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff6dc');g.addColorStop(.52,'#fff8e487');g.addColorStop(1,'#fffde900')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const glow=opacity=>new T.MeshBasicMaterial({map:haze,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})
 const spill=glow(.26),pool=glow(.67)
 face(spill,0,Y+.027,6.39,3.83,4.76,0,-P/2)
 face(spill,1.06,Y+.026,19,3.97,1.86,0,-P/2)
 // Shallow dishes on double metal hoops. A baked light pool on the
 // ceiling avoids a row of dynamic point lights.
 const ring=new T.TorusGeometry(.541,.012,6,36)
 const opal=new T.MeshBasicMaterial({color:new T.Color(2.4,1.93,1.33)})
 for(const z of [7,12.75,19,25.25,30.2,33.96]){
  face(pool,0,Y+H-.007,z,3.95,3.6,0,P/2)
  cyl(bronze,0,Y+4.153,z,.111,.084,.173)
  cyl(brass,0,Y+3.887,z,.017,.472)
  for(const y of [3.632,3.692])obj(ring,bronze,0,Y+y,z,1,1,1,0,P/2)
  for(let j=0;j<4;j++){
   const t=P*j/2,x=.804*Math.cos(t),u=.804*Math.sin(t)
   box(brass,x/2,Y+3.661,z+u/2,.8,.024,.024,-t)
   cyl(bronze,x,Y+3.704,z+u,.079,.077,.119)
   cyl(putty,x,Y+3.79,z+u,.111,.124,.284,24)
   cyl(opal,x,Y+3.866,z+u,.286,.034,.268,24)
   face(pool,x,Y+4.189,z+u,1.43,1.43,0,P/2)
  }
 }
 furnishRedRoom(Y)
 flush()
 batch.scene=previous
}

const actorView=new T.Frustum(),actorMatrix=new T.Matrix4()
const bodyPose=new WeakMap()
const walkers=[pmPreview]
const movingRoots=new Map([[out,[]],[ground,lifts.map(car=>car.cabin)],[interior,[]],[visitor,[]],[hall,[]],[redHall,[]]])

function person(scene,x,z,t,range=0,speaker=false){
  const {sin,cos,abs,max,min}=Math, tau=2*P, pick=a=>a[Math.floor(rand()*a.length)]
  // Shared woven twill, with a little irregularity in the yarn.
  if(!person.cloth){
    const data=new Uint8Array(128*128*4)
    for(let i=0;i<16384;i++){
      const u=i%128,v=i>>7,k=218+13*sin((u+v)*P/2)+8*cos(v*P)+15*sin(i*127.31)
      data.set([k,k,k,255],4*i)
    }
    const map=new T.DataTexture(data,128,128)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    map.needsUpdate=true
    person.cloth=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.83})
  }
  const root=new T.Group(),mesh=new T.SkinnedMesh(new T.BufferGeometry(),person.cloth)
  const bones=[],pos=[],uv=[],rgb=[],idx=[],joints=[],weights=[]
  // Bind coordinates in millimetres. Each profile is stitched directly into the same indexed mesh.
  function bone(parent,x,y,z=0){
    const b=new T.Bone()
    b.position.set(x,y,z)
    b.slot=bones.push(b)-1
    parent.add(b)
    return b
  }
  const hip=bone(mesh,0,920),chest=bone(hip,0,120),head=bone(chest,0,480,24)
  function drawPerson(){
    const slim=rand()<.49, scale=(slim?.91:.96)+rand()*.09, breadth=(slim?.91:.98)+rand()*.09
    const skin=pick([0xe5ae8a,0xd39872,0xa66848,0xf2c5a6,0xc48561,0x80503b,0xe9b495])
    const hair=pick([0x36251f,0x231e1a,0x805439,0xcaa776,0x544238,0x29211e,0x998e81])
    const coat=pick([0x283a54,0x56614c,0x995137,0xb69b77,0x842e40,0x22252c,0x436575,0x79736e,0x28504c])
    const pants=pick([0x222630,0x465b73,0x333333,0x314459,0x716558]),shoe=pick([0x392c27,0x242529,0xddd8ce])
    const accent=pick([0xc69b59,0x653842,0x324855,0xb4afa0])
    const style=Math.floor(rand()*3),pack=rand()<.36,longHair=slim&&rand()<.72,hat=rand()<.22
    const glasses=rand()<.23
    const phase=rand()*tau,speed=(.98+rand()*.26)*scale,stride=1.09+rand()*.05,rest=rand()-.5
    return {slim,scale,breadth,skin,hair,coat,pants,shoe,accent,style,pack,longHair,hat,glasses,phase,speed,stride,rest}
  }
  const look=drawPerson(),dark=0x252327
  if(speaker){
    // Retain the former floor pair's sequence, including the conditional hair draw.
    drawPerson()
    Object.assign(look,{slim:true,scale:1.032,breadth:.98,skin:0xe5ae8a,hair:0x594236,
      coat:0x283255,pants:0x262b40,shoe:0x242529,accent:0xf5f2e8,
      style:1,pack:false,longHair:false,hat:false,glasses:false})
  }
  const {slim,scale,breadth,skin,hair,coat,pants,shoe,accent,style,pack,longHair,hat,glasses,phase,speed,stride,rest}=look
  const tint=(c,k)=>new T.Color(c).multiplyScalar(k)
  const seams=[]
  // Rows: height, half width, half depth, depth offset, shade, optional lateral shift.
  function cut(b,c,X,rows,n=12,shape){
    const col=new T.Color(c),start=pos.length/3
    let span=0
    for(const r of rows)span=max(span,r[1]+r[2])
    rows.forEach(([Y,w,d,Z=0,h=1,dx=0],r)=>{
      seams.push(pos.length/3,pos.length/3+n)
      for(let i=0;i<=n;i++){
        const q=i*tau/n,s=sin(q),f=cos(q),p=[X+dx+w*s,Y,Z+d*f,h]
        if(shape)shape(p,s,f,r,q)
        const k=p[3]*(.94+.06*f)
        pos.push(p[0],p[1]+(b.soleOffset||0),p[2]);rgb.push(col.r*k,col.g*k,col.b*k)
        uv.push(i/n*Math.ceil(span*P/190),p[1]/190)
        joints.push(b.slot,0,0,0);weights.push(1,0,0,0)
        const j=start+r*(n+1)+i
        if(r&&i)idx.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
      }
    })
    for(let i=1,end=start+(rows.length-1)*(n+1);i<n-1;i++)
      idx.push(start,start+i+1,start+i,end,end+i,end+i+1)
  }
  function oval(b,c,x,y,z,w,h,d,n=8){
    cut(b,c,x,[-1,-.72,0,.72,1].map(a=>[y+h*a,w*Math.sqrt(1-a*a),d*Math.sqrt(1-a*a),z]),n)
  }
  // Narrow piping on a front-facing surface. Orient each ring across its tangent.
  function piping(b,c,line){
    const rows=line.map(([x,y,z,w],i)=>{
      const lo=line[max(0,i-1)],hi=line[min(i+1,line.length-1)]
      const angle=Math.atan2(hi[0]-lo[0],hi[1]-lo[1])
      return [y,w,w,z,1,x,cos(angle),sin(angle)]
    })
    cut(b,c,0,rows,5,(p,s,f,i)=>{
      const [y,w,,,,x,dx,dy]=rows[i]
      p[0]=x+s*w*dx;p[1]=y-s*w*dy
    })
  }
  // Tailored waist, folded hems, dropped shoulders and a raised collar.
  // Derive extra wardrobe choices from the existing draw; keep the route RNG identical.
  const part=hair%2?1:-1, cropped=style===2, quilt=style===1&&!slim
  const hem=style===0?717:cropped?942:860
  const waist=slim?151:176,shoulder=slim?179:196
  cut(hip,pants,0,[[847,156,95,-7],[914,192,132,-10],[1025,168,113]],16)
  const torso=[[hem,style?214:237,style?162:196,0,.62],[hem+12,style?215:238,style?163:197],
    [hem+36,style?211:235,style?161:192],[1001,186,138,0,.82],[1022,187,139],
    [1055,waist+7,131,0,.85],[1110,waist,125],[1205,waist+13,133,4],
    [1300,shoulder,139,8],[1362,shoulder+7,117,0,.96],[1397,shoulder-13,100],[1424,122,87],[1455,71,68,6,.68]]
  if(quilt)for(let y=1328;y>910;y-=87){
    const j=torso.findIndex(r=>r[0]>y), [Y,W,D]=torso[j-1], [Z,U,V]=torso[j]
    const f=(y-Y)/(Z-Y), w=W+(U-W)*f,d=D+(V-D)*f
    torso.splice(j,0,[y,w-8,d-7,0,.64],[y+5,w,d])
  }
  // Bias the folds at the waist, then let the cloth hang nearly straight at the hem.
  function drape(p,s,f,r,q){
    const y=p[1],tension=max(0,1-abs(y-1070)/180)
    const fold=sin(q*7+y*.006)+.56*cos(q*11-y*.003)+tension*sin(q*3+y*.055)
    const billow=(3+2*tension)*fold
    p[0]=p[0]*(r<3?max(breadth,1):breadth)+s*billow
    p[1]+=s*(r<3?11:4)+sin(3*q+y*.011)*6
    p[2]+=f*billow
    p[3]*=(1+.09*fold)*(.86+.14*abs(f))
  }
  cut(chest,coat,0,torso,24,drape)
  // Follow the same folds with the placket, hardware and turned collar edges.
  function front(r,q,offset){
    const [y,w,d,z=0]=torso[r],s=sin(q),f=cos(q),p=[w*s,y,z+d*f,1]
    drape(p,s,f,r,q)
    return [p[0],p[1],p[2]+offset]
  }
  cut(chest,tint(coat,.6),0,torso.map((row,r)=>{
    const [x,y,z]=front(r,0,2)
    return [y,style?3:12,4,z,1,x]
  }),6)
  if(!style){
    for(const r of [3,6,7,8])oval(chest,dark,...front(r,0,7),7,7,4,6)
    cut(chest,tint(coat,.76),0,[[1050,waist+13,139],[1056,waist+14,139],[1087,waist+10,137],[1090,waist+9,136]],18,
      (p,s,f,r,q)=>drape(p,s,f,r+3,q))
  }
  for(const a of [-1,1]){
    const j=torso.length-1
    if(!quilt)cut(chest,tint(coat,1.14),0,[[j-5,.03,4],[j-4,.2,21],[j-3,.39,25],[j-2,.55,32],[j-1,.71,22],[j,.7,9]].map(([r,q,w])=>{
      const [x,y,z]=front(r,a*q,5)
      return [y,w,8,z,1,x]
    }),8,(p,s,f,r)=>{p[2]-=a*s*[0,3,7,11,10,5][r];p[3]*=1-.19*a*s})
    const welt=[2,3,4,5,6].map((r,i)=>{
      const point=front(r,a*(.48+i*.09),2)
      point.push(i&&i<4?6:3)
      return point
    })
    piping(chest,tint(coat,.52),welt)
  }
  if(cropped&&!pack)cut(chest,tint(coat,.73),0,[[1240,56,31,-122],[1300,125,72,-116],[1404,137,102,-76],[1450,114,93,-65],[1466,86,66,-52]],14)
  cut(chest,tint(skin,.81),0,[[1425,69,72,8],[1510,57,62,20],[1580,66,66,18]])
  const collar=cropped?tint(coat,.79):accent
  if(speaker){
    // Open shirt between the jacket revers. Follow the front's curved cross-section.
    const bib=[.025,.22,.33,.41,.54,.87]
    cut(chest,collar,0,bib.map((_,i)=>[torso[i+7][0],60,3]),16,(p,s,f,i)=>{
      const [x,y,z]=front(i+7,s*bib[i],6+f*3)
      p[0]=x;p[1]=y;p[2]=z
    })
    cut(chest,collar,0,[[1414,79,79,18],[1443,82,80,16],[1479,71,73,14]],16,
      (p,s,f)=>{p[1]-=max(0,f)*21})
    for(const a of [-1,1]){
      cut(chest,collar,0,[[1384,3,4,114,1,44*a],[1430,24,7,97,1,37*a],[1457,22,6,84,1,36*a]],8,
        (p,s)=>{p[2]-=a*s*8})
    }
    for(const r of [5,6])oval(chest,0x806844,...front(r,0,7),7,7,4,6)
  }else cut(chest,collar,0,[[1390,106,108,14,.62],[1414,119,112,14],[1435,114,106,15,.8],[1445,115,107,14,.63],
    [1464,111,105,14],[1481,102,100,14],[1493,93,91,15,.87],[1490,78,74,15,.56]],20,
    (p,s,f,r,q)=>{
      p[1]-=max(0,f)*(r<3?46:32)+s*[22,17,8,2,-6,-12,-13,-13][r]
      p[2]+=3*cos(q*6+r*.5);p[3]*=1+.09*sin(q*6)
    })
  if(!speaker&&!cropped)cut(chest,accent,0,[[1161,28,8,145,.65,48],[1170,30,9,146,1,47],[1230,31,11,147,1,42],
    [1322,36,14,149,1,35],[1374,42,18,126,1,16],[1415,44,21,106,1,-17]],12,
    (p,s,f,r,q)=>{p[2]+=5*cos(q*4+r*.39)-s*9;p[1]+=17*s;p[3]*=1+.18*cos(q*4+r*.39)})
  if(pack){
    cut(chest,dark,0,[[982,122,55,-169],[1008,155,83,-176],[1290,152,87,-170],[1360,131,72,-160],[1388,84,54,-148]],16)
    cut(chest,0x423e3d,0,[[1010,108,23,-246],[1030,124,32,-245],[1130,124,32,-245],[1142,113,28,-245,.45]])
    oval(chest,0xb1976e,0,1255,-258,28,17,4)
  }
  // Shape the lower jaw separately from the skull. The sockets, brow,
  // cheeks and chin share the same continuous surface.
  const jaw=slim?54:64, stubble=!slim&&(hair+coat)%3===0
  const skull=[[1506,17,26,82,.64],[1511,slim?27:33,44,74,.86],[1525,jaw-10,61,59],[1541,jaw,76,45,.88],
    [1556,jaw+5,84,39],[1574,slim?69:75,91,32],[1599,slim?77:80,97,30],[1612,81,98,27],[1623,81,97,27],
    [1633,82,99,27],[1642,83,103,27],[1658,84,102,25],[1682,84,99,22],
    [1711,73,86,19],[1736,52,62,18],[1749,24,28,17],[1752,5,7,16]]
  cut(head,skin,0,skull,32,(p,s,f,r)=>{
    const side=abs(s),eye=max(0,1-abs(side-.4)*3.1)
    if(r<=4)p[1]+=(5-r)*(9*max(0,-f)+1.4*side*side)
    if(f>0){
      p[2]+=s*s*f*(r<6?13:r<11?20:11)
      if(r>=7&&r<=9){
        const inset=eye*(r===8?1:.56)
        p[2]-=inset*3.4;p[3]*=1-.21*inset
      }
      if(r===6)p[3]*=1+.07*eye
      if(r===10)p[3]*=1-.08*eye
    }
    if(stubble&&r<=5)p[3]*=min(1,.7+.08*r-.16*side)
  })
  // Tapered bridge, tip and alae; warm shadows under the nose and at the lips.
  cut(head,skin,0,[[1577,5,8,125,.52],[1582,11,12,128,.71],[1588,12,15,133,.99],
    [1594,10,14,134],[1615,8,10,126],[1632,9,8,122],[1644,11,6,122]],12,
    (p,s,f,r)=>{if(slim){p[0]*=.9;p[2]-=r<4?3:1}})
  const lip=new T.Color(skin).multiply(new T.Color(.85,.55,.57))
  piping(head,lip,[[-22,1555,118,1],[-13,1557,122,3],[-5,1558,123,3.4],[0,1557,124,3],
    [5,1558,123,3.4],[13,1557,122,3],[22,1555,118,1]])
  piping(head,tint(lip,1.22),[[-20,1554,117,1],[-10,1552,123,3.5],[0,1552,123,3.6],[10,1552,123,3.5],[20,1554,117,1]])
  piping(head,tint(lip,.33),[[-22,1556,119,1],[-11,1555,126,1.1],[0,1555,126.7,1.2],[11,1555,126,1.1],[22,1556,119,1]])
  if(glasses)piping(head,dark,[[-13,1626,135,1.8],[0,1629,138,1.9],[13,1626,135,1.8]])
  for(const a of [-1,1]){
    oval(head,skin,(slim?10:11)*a,1586,128,slim?6:7,6,8)
    oval(head,tint(skin,.24),9*a,1583,slim?135:137,3.8,1.9,3)
    cut(head,skin,a*81,[[1573,6,8,26,.76],[1584,10,12,24],[1607,12,16,22],[1627,10,15,19],[1634,6,9,19]],9,
      (p,s,f,r)=>{p[0]+=a*(r-1)*2;p[3]*=1-.22*max(0,-s*a)})
    oval(head,tint(lip,1.03),93*a,1607,24,3,15,9)
    oval(head,skin,96*a,1601,31,3,8,4)
    // The eyelid, iris and brow sit on a sloping plane wrapped around the socket.
    const eyeZ=x=>118-.0064*(x*x-32*32)
    function line(c,points){
      piping(head,c,points.map(([x,y,d,w])=>[a*x,y+(slim&&y>1630?1.8:0),eyeZ(x)+d,slim&&y>1630?w*.79:w]))
    }
    cut(head,0xc8afa0,a*32,[[1618,5,1],[1620,12,2],[1623,15,2.4],[1626,10,2],[1627,4,1]],10,
      (p,s)=>{p[2]+=eyeZ(p[0]);p[1]+=a*s*.85})
    oval(head,0x44332a,a*31,1623,120,5.3,4.8,1.9)
    oval(head,0x201c1c,a*31,1623,121,3.2,3.4,1.6,6)
    line(tint(skin,.62),[[17,1622,-2,.6],[23,1618,-1,1.3],[34,1617,0,1.4],[46,1622,-1,.7]])
    line(tint(hair,.44),[[17,1622,0,.7],[24,1626,2,1.2],[32,1627,3,1.5],[40,1626,2,1.3],[48,1623,0,.8]])
    line(tint(hair,.65),[[13,1638,6,1.4],[23,1640,7,3.1],[37,1642,8,3.4],[48,1640,8,2.6],[56,1636,6,.8]])
    if(glasses){
      const rim=[]
      for(let j=0;j<=16;j++){
        const q=tau*j/16,u=cos(q),v=sin(q)
        rim.push([a*(36+24*u*(1+.25*v*v)),1623+16*v*(1+.35*u*u),130-6*u,1.8])
      }
      piping(head,dark,rim)
      piping(head,dark,[[59*a,1624,124,2],[78*a,1626,118,2]])
      cut(head,dark,0,[[0,2,2,118,1,a*78],[0,2,2,58,1,a*87],[0,2,2,24,1,a*90],[0,2,2,9,1,a*90]],6,
        (p,s,f,r)=>{p[1]=[1626,1628,1626,1612][r]+2*f;p[2]-=2*f})
    }
  }
  // Trace the hairline from the nape, over each ear to the temples.
  // Sink the roots into the skull and comb the outer rows across the part.
  const sweep=part*(style===2?-.32:.34)
  cut(head,hair,0,[[0,1,1],[0,1,1],[0,1,1],[0,1,1],[0,1,1],[0,1,1],
    [1729,80,94,16],[1751,61,72,14],[1763,34,40,12],[1767,7,9,11]],32,(p,s,f,r,q)=>{
    const fringe=max(0,f-.52)*2,temple=max(0,1-abs(f-.26)*7)
    const edge=1551+87*min(1,max(0,1.34*(f+.78)))+min(1,max(0,(f-.3)*2.8))*47
      -30*temple+fringe*(16*s*part+3*sin(q*8)-(style===1?10:0)+(slim?8:-6))-4*abs(s)+1.8*sin(13*q)
    const wave=cos(13*q+r*.61)+.55*sin(q*9-r*.37)
    if(r<6){
      const y=edge+(1712-edge)*[0,.05,.22,.52,.78,1][r]
      const j=skull.findIndex(row=>row[0]>=y),[Y,W,D,Z]=skull[j-1],[H,U,V,L]=skull[j]
      const t=(y-Y)/(H-Y),thick=[-2,5,9,12,14,14][r]+2*wave
      p[0]=s*(W+(U-W)*t+thick)
      p[1]=y
      p[2]=Z+(L-Z)*t+f*(D+(V-D)*t+thick)+max(0,f)*s*s*12
    }else p[0]+=part*(r-5)*3
    p[1]-=s*part*max(0,min(r-3,9-r))*2.4
    p[3]*=(r===0?.46:r===1?.73:.97)+.15*wave-.32*max(0,1-abs(s-sweep)*8)*max(0,f)
  })
  for(const a of [-1,1]){
    const loose=longHair&&!hat
    cut(head,hair,0,[[loose?1445:1599,4,6,loose?42:49,.65,a*(loose?108:80)],
      [loose?1536:1605,loose?14:8,loose?26:12,loose?39:57,.83,a*(loose?89:85)],[1619,11,19,53,1,a*84],[1650,13,23,48,1,a*82],
      [1689,13,24,46,1,a*78],[1716,8,16,38,1,a*72]],9,(p,s,f,r,q)=>{
        p[3]*=.9+.21*cos(q*4+r*.52);p[0]+=a*3*sin(q*3+r*.78)
      })
  }
  if(longHair)cut(head,hair,0,[[1370,94,38,-77,.76],[1401,110,55,-71],[1458,115,76,-49],
    [1540,101,72,-51],[1620,96,79,-39],[1680,88,68,-38],[1719,62,48,-32]],24,
    (p,s,f,r,q)=>{
      const wave=cos(10*q+r*.53)+.6*sin(7*q-r*.78)
      p[3]*=.86+.19*wave;p[0]+=s*wave*4;p[2]+=f*wave*5
      if(r<2)p[1]+=(2-r)*(8*cos(q*5)+6*s)
    })
  else if(slim&&!hat)cut(head,hair,part*6,[[1632,26,24,-88],[1656,47,45,-98],[1690,54,47,-99],
    [1719,39,38,-96],[1731,16,19,-91]],14,(p,s,f,r,q)=>p[3]*=.88+.16*cos(q*6+r*.78))
  if(hat)cut(head,accent,0,[[1647,102,123,19,.52],[1653,109,130,19],[1684,109,129,19],[1690,108,128,19,.95],
    [1692,104,123,19,.62],[1716,103,121,16],[1758,89,101,10],[1786,58,73,-6],[1798,24,31,-19]],28,
    (p,s,f,r,q)=>{
      p[1]+=f*18+s*part*8;p[0]+=part*max(0,r-4)*3
      p[3]*=1+(r<5?.16:.08)*cos(14*q)
    })
  const limbs=[]
  for(const a of [-1,1]){
    const X=a*94,A=a*(shoulder+7)*breadth
    const thigh=bone(hip,X,0),shin=bone(thigh,0,-435),foot=bone(shin,0,-435)
    foot.soleOffset=920-2*435-84
    const arm=bone(chest,A,315),elbow=bone(arm,0,-305)
    if(pack)cut(chest,dark,a*134,[[1050,17,18,44],[1160,24,17,100],[1310,25,17,123],[1400,24,20,90],[1424,24,47,18],[1425,21,45,-29],[1403,18,37,-68]])
    // Opposing diagonal creases on the compressed side of the sleeve.
    function sleeve(p,s,f,r,q){
      const y=p[1],bend=max(0,1-abs(y-1060)/124)
      const ridge=sin(4*q+y*.018)+.7*cos(3*q-y*.014)
      const d=ridge*(2+bend*2)
      p[0]+=s*d;p[2]+=f*d
      p[1]+=7*f-a*s*(5+14*bend*sin(y*.048))
      p[3]*=1+.09*ridge
    }
    cut(arm,coat,A,[[1012,47,54],[1055,56,63,0,.78],[1080,59,65],[1099,53,59,0,.72],[1120,60,67],
      [1260,65,75],[1340,69,79,0,.97,-a*9],[1383,55,66,0,.94,-a*26],[1406,31,43,0,.91,-a*49]],14,sleeve)
    cut(elbow,coat,A,[[790,39,44,0,.6],[797,42,47],[826,42,47],[831,40,45,0,.62],[846,49,53],
      [869,46,51,0,.83],[892,51,55],[974,54,60],[1012,51,57,0,.83],[1050,56,63],[1098,46,51]],14,sleeve)
    cut(elbow,tint(collar,.74),A,[[779,31,36],[785,33,38],[804,34,40]],10)
    // The palm narrows at the wrist. The fingers curl progressively inwards,
    // with shorter outer knuckles and a separate, opposed thumb.
    cut(elbow,skin,A,[[712,11,30,-1,.78,-a*3],[726,17,40],[752,20,39,1],[777,18,31,-2],[810,23,32]],10,
      (p,s,f,r)=>{if(r<2)p[1]-=8*f;p[0]+=a*f*4})
    for(let i=0;i<4;i++){
      const z=27-i*18,y=721+[0,-3,1,12][i],w=[9.4,9.7,9,7.9][i],len=[65,71,66,54][i]
      const curl=21+i*4
      cut(elbow,skin,A+a*(4-i*2),[[y-len,3,4,z-4,.79,-a*curl],[y-len+6,w*.83,w*.86,z-3,.94,-a*(curl-8)],
        [y-.55*len,w,w,z-1,1,-a*8],[y-.39*len,w*.96,w*.95,z,.84,-a*4],[y,w,w,z],[y+15,w,w,z]],7)
    }
    cut(elbow,skin,A,[[692,5,6,43,.76,-a*28],[699,10,10,44,1,-a*26],[720,11,12,43,1,-a*22],
      [738,13,16,36,1,-a*17],[760,14,18,23,1,-a*11],[775,9,12,14,1,-a*6]],8)
    function trouser(p,s,f,r,q){
      const y=p[1],fold=max(0,1-abs(y-493)/125,1-abs(y-135)/68)
      const crease=cos(q*4+.3)+fold*sin(3*q-y*.047)
      p[1]+=fold*(12*s*a+7*f)*cos(y*.068)
      p[0]+=s*crease*2;p[2]+=f*crease*3
      p[3]*=1+.08*crease
    }
    cut(thigh,pants,X,[[439,64,65,3,.78],[471,71,78,6],[510,70,75],[551,75,79,0,.85],[690,88,98],[811,97,115,-5],[912,95,115,-10],[967,75,89,-8]],12,trouser)
    cut(shin,pants,X,[[103,60,65],[127,65,69],[138,59,61,0,.69],[156,65,68],[179,59,64,0,.82],[302,66,78,-10],[361,67,77,-8],[417,62,64],[446,68,72,0,.74],[478,69,75,4],[525,56,60]],12,trouser)
    cut(foot,shoe,X,[[17,61,138,59],[46,62,139,59],[64,59,132,54],[74,57,104,30],[99,53,78,2],[125,50,60,-5],[164,48,54,-5]])
    cut(foot,shoe===0xddd8ce?0xeeeae0:0x282728,X,[[0,59,136,59],[7,65,143,59],[25,65,143,59],[29,62,140,59]])
    cut(foot,tint(shoe,1.35),X,[[72,35,5,136],[88,30,7,102],[101,26,5,79]],6)
    limbs.push({a,thigh,shin,foot,arm,elbow})
  }
  const g=mesh.geometry
  for(const [name,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['skinWeight',weights,4]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  // Joint slots are unsigned, unnormalized integers (0–12 on this rig).
  const Joints=bones.length<=256?T.Uint8BufferAttribute:T.Uint16BufferAttribute
  g.setAttribute('skinIndex',new Joints(joints,4))
  g.setIndex(idx);g.computeVertexNormals()
  // UVs wrap on the centre front. Share the normals there, including across the face.
  const normals=g.attributes.normal,v0=new T.Vector3(),v1=new T.Vector3()
  for(let i=0;i<seams.length;i+=2){
    const l=seams[i],r=seams[i+1]
    v0.fromBufferAttribute(normals,l).add(v1.fromBufferAttribute(normals,r)).normalize()
    normals.setXYZ(l,v0.x,v0.y,v0.z);normals.setXYZ(r,v0.x,v0.y,v0.z)
  }
  mesh.bind(new T.Skeleton(bones))
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,900,0),1100)
  mesh.castShadow=false;mesh.receiveShadow=true
  mesh.scale.setScalar(.001)
  // Carry the lower coat with the stepping thigh rather than letting it pierce the skirt.
  const skinIdx=g.attributes.skinIndex,skinW=g.attributes.skinWeight
  for(let i=0;i<pos.length/3;i++){
    if(joints[i*4]!==chest.slot||pos[i*3+1]>=980)continue
    const px=pos[i*3],k=min(.83,(980-pos[i*3+1])*.004)*min(1,abs(px)/70)
    skinIdx.setY(i,limbs[px>0?1:0].thigh.slot)
    skinW.setXY(i,1-k,k)
  }
  // Three has copied the mesh data. The animation closure can otherwise
  // keep the builders' scratch arrays alive for the lifetime of each walker.
  pos.length=uv.length=rgb.length=idx.length=joints.length=weights.length=seams.length=0
  const contact=new T.Mesh(plane,shade)
  contact.rotation.x=-P/2;contact.scale.set(1.05,1.42,1);contact.position.y=.014
  root.add(mesh,contact);root.scale.setScalar(scale);scene.add(root)
  // Right wing: soles on the .80 m landing, left fingertips on the 1.89 m desk.
  if(speaker){
    root.position.set(x,.8,z)
    hip.position.y=954
    chest.rotation.x=.115
    for(const {a,foot} of limbs)foot.rotation.y=a*.1
    limbs[1].arm.rotation.x=-.46
    limbs[1].elbow.rotation.set(-1.2105,-P/2,0)
  }
  function animate(time,check=true){
    if(speaker){
      const v=time+phase,notes=max(0,cos(.65*v))**12
      const beat=(.5+.5*sin(1.47*v))**3*(1-notes)
      head.rotation.set(-.065+.36*notes+.024*sin(3*v),-.18+.32*sin(.57*v)*(1-notes),.025*cos(v))
      const {arm,elbow}=limbs[0]
      arm.rotation.set(-.38-.12*beat,.24+.09*sin(.94*v),-.12)
      elbow.rotation.set(-1.52-.36*beat+.16*notes,-.25-.27*beat,.08)
      return
    }
    const v=time*speed+phase,cycle=range?v%(4*range):0
    const offset=range-abs(cycle-2*range),turn=range?min(1,abs(cycle-2*range)/.32,cycle/.32,(4*range-cycle)/.32):0
    root.position.set(x+sin(t)*offset,0,z+cos(t)*offset)
    const ease=turn*turn*(3-2*turn)
    root.rotation.y=t+(range?(cycle<2*range?0:P)+(cycle<range||cycle>=2*range&&cycle<3*range?-1:1)*(1-ease)*P/2:0)
    // Test the same fixed sphere as Three, after placing the root for this frame.
    // The contact plane can still be visible outside the body's frustum.
    if(check&&mesh.frustumCulled&&!mesh.castShadow){
      root.updateWorldMatrix(false,false)
      mesh.updateWorldMatrix(false,false)
      if(!actorView.intersectsObject(mesh)){
        contact.updateWorldMatrix(false,false)
        return false
      }
    }
    const u=(v/(scale*stride)+phase)%1,wave=cos(tau*(u-.035)),breath=sin(time*2.15+phase)
    const travel=sin(tau*u),sway=range?29*travel*turn:rest*45
    const height=range?943-(43-33*travel*travel)*turn:944
    hip.position.set(sway,height,0)
    chest.rotation.set(.046*turn+.009*breath,.135*wave*turn+.04*sin(v),-.043*travel*turn+rest*.034)
    head.rotation.set(.02+.032*sin(1.6*v),.18*sin(.83*v)+.072*sin(1.73*v)-chest.rotation.y,.036*cos(v))
    for(const {a,thigh,shin,foot,arm,elbow} of limbs){
      // Roll from heel onto sole, then pivot on the toe before lifting the knee.
      const f=(u+(a<0?.5:0))%1,h=max(0,(f-.56)/.44),lift=sin(P*h)
      const pitch=turn*(h?.205*cos(P*h)+.24*lift+.055:.26*max(0,(f-.42)/.14)**2-.15*max(0,1-f/.12)**2)
      const angle=pitch<0?-pitch:pitch
      const pivot=pitch<0?-77:195
      const ankle=84*cos(angle)+pivot*sin(pitch)+turn*lift*(69+24*cos(P*h))
      const reach=h?(h*h*(3-2*h)-.28)-.44*h:.28-f
      const forward=(range?stride*1000*reach*turn:rest*a*110)+pivot*(1-cos(angle))+84*sin(pitch)
      const down=height-ankle, side=-sway-a*turn*22
      const radial=Math.sqrt(down*down+side*side)
      const bend=Math.acos(min(1,Math.sqrt(radial*radial+forward*forward)/870))
      thigh.rotation.set(-Math.atan2(forward,radial)-bend,0,Math.atan2(side,down),'ZXY')
      shin.rotation.x=2*bend
      foot.rotation.x=pitch-thigh.rotation.x-shin.rotation.x
      arm.rotation.set(.138+a*(pack?.225:.31)*wave*turn+.021*breath,-a*.13,a*(.122+.025*cos(v+a)))
      elbow.rotation.set(-.31-.13*turn*(1-a*wave)+.045*sin(v+a),0,-a*.092)
      if(!range&&a===1){arm.rotation.x=-.17+.08*sin(v);elbow.rotation.x=-1.05+.19*cos(v);arm.rotation.y=-.42}
    }
  }
  animate(0,false)
  bodyPose.set(root,animate)
  movingRoots.get(scene===raisedWalk?out:scene).push(root)
}

const raisedWalk=new T.Group()
raisedWalk.position.y=.023
out.add(raisedWalk)
for(let a of [-1,1]){
// Ridebanen: outside the limes, inside the bicycle stands; then the centre lane.
person(out,46.86*a,105-19*a,a<0?P:0,a<0?19:14)
person(out,2.4*a,88,a<0?0:P,12)
person(out,19*a,48+a,1.48*a,12)
person(out,12*a,56+2*a,1.5)
person(out,12*a+1.3,56+2*a,-1.5)
// Iron screen at z=25: pass between the two folded leaves, clear of parked cars.
person(out,.8*a,25,a<0?P:0,14)
person(out,13*a,-14,.08*a,18)
// The passage roadway and Prins Jørgens Gård flags sit 22–23 mm above grade.
person(raisedWalk,.96*a,-60,a<0?0:P,16)
// Slotskirke and archive links have different axes and depths.
person(out,a<0?-73.5:73,a<0?-74:-69,a<0?P:0,a<0?12:18)
person(a<0?raisedWalk:out,69*a,-15,a<0?-.09:P,19)
person(hall,11.67*a,3,0,4)
person(hall,4*a,9.7,a*1.57,2)
}
person(hall,1.74,-3,0,0,true)
for(let a of [-1,1]){
person(interior,7*a,a<0?-3.12:-4.12,1.57,5)
person(ground,45+a*4,-22.8,1.57,2)
person(ground,49+a*1.1,5,0,9)
// Cross the apron behind the approach lanes, inside the arc of granite balls.
person(out,18*a,-98+2*a,1.47*a,12)
person(out,9*a,-88,a<0?0:P,4)
}
let keys={},yaw=0,pitch=0,drag=null,tm=0,last=0,walk=0
const $=id=>document.getElementById(id)
function resize(){
 C.aspect=innerWidth/innerHeight
 // Fit both chamber displays on portrait screens without zooming as we walk.
 C.fov=T.MathUtils.clamp(49/C.aspect,68,86)
 C.updateProjectionMatrix()
 // Extra samples for lettering and turned profiles on high-DPI phones.
 const maxPixels=mobile?1200000:3600000
 const budget=Math.sqrt(maxPixels/(innerWidth*innerHeight))
 R.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.max(1,budget)))
 R.setSize(innerWidth,innerHeight)
}
function go(indoor){chooseStop(indoor?5:0)}
$('outside').onclick=()=>go(false);$('inside').onclick=()=>go(true)
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>focusView())
canvas.tabIndex=0;canvas.setAttribute('aria-label','Gå på opdagelse på Christiansborg')
canvas.style.outline='none'
let pulses={},auto=0
function focusView(){canvas.focus({preventScroll:true})}
function press(code){if(!keys[code])pulses[code]=.075;keys[code]=1;auto=0}
function codeOf(e){return /^([wasd])$/i.test(e.key)?'Key'+e.key.toUpperCase():e.code||e.key}
function inputBlocked(){return !$('atlas').hidden||document.querySelector('dialog[open]')}
const stick=bindStick($('stick'),inputBlocked,()=>{auto=0})
function clearControls(){keys={};pulses={};drag=null;auto=0;stick.reset()}
onresize=()=>{stick.reset();resize()};onblur=clearControls
addEventListener('pagehide',clearControls)
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearControls()})
addEventListener('keydown',e=>{
if(e.altKey||e.ctrlKey||e.metaKey||inputBlocked())return
let code=codeOf(e)
if(/^(Key[WASD]|Arrow|Shift|Page)/.test(code)){
 e.preventDefault()
 // A repeat must not revive a hold cleared on dismount or blur.
 if(!e.repeat)press(code)
}
if(!e.repeat){
 if(code==='KeyH'){document.body.classList.toggle('hide');keys.pad?.clear();stick.reset()}
 if(code==='KeyR')go(false)
}
},true)
addEventListener('keyup',e=>keys[codeOf(e)]=0,true)

// One finger owns the view, even when another finger touched the pad first.
canvas.onpointerdown=e=>{
 if(drag||inputBlocked())return
 focusView()
 canvas.setPointerCapture(e.pointerId)
 drag=e
}
canvas.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return
 if((e.pointerType==='mouse'&&e.buttons===0)||inputBlocked()){drag=null;return}
 const dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY
 let gain=.004
 if(e.pointerType==='touch'){
  // CSS pixels/ms: fine aiming at low speed, full turns with brisk swipes.
  const speed=Math.hypot(dx,dy)/Math.max(4,e.timeStamp-drag.timeStamp||16)
  gain=.002+.0035*T.MathUtils.smoothstep(speed,.1,.9)
 }
 yaw-=dx*gain
 pitch=T.MathUtils.clamp(pitch-dy*gain*(e.pointerType==='touch'?.8:1),-1.45,1.48)
 drag=e
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
 if(drag?.pointerId===e.pointerId)drag=null
}
canvas.onwheel=e=>{if(e.metaKey||e.ctrlKey||inputBlocked())return;e.preventDefault();auto=T.MathUtils.clamp(auto-e.deltaY*.011,-2,2)}

// Pad holds live with keys so every existing reset (reading, travel, etc.)
// discards them too. A release must never clear another finger or a key.
function padHeld(code){
 if(keys.pad?.size)for(const hold of keys.pad.values())if(hold.codes.includes(code))return true
 return false
}
const padButtons=document.querySelectorAll('#pad button')
function slideCodes(e,hold){
 // Grid coordinates relative to ↑; ↓ is (0,1), ←/→ are (±1,1).
 const x=(e.clientX-hold.cx)/hold.w,y=(e.clientY-hold.cy)/hold.h
 const ax=Math.abs(x)
 if(ax>1.75||y<-.75||y>1.75)return []
 if(ax<.38)return [y<.5?'KeyW':'KeyS']
 const side=x<0?'KeyA':'KeyD'
 // Empty top corners and the seams between bottom buttons are diagonals.
 if(y<.62)return [side,'KeyW']
 if(ax<.68||y>1.42)return [side,'KeyS']
 return [side]
}
padButtons.forEach((el,i)=>{
 const code=['KeyW','KeyA','KeyS','KeyD'][i]
 el.onpointerdown=e=>{
  if(inputBlocked())return
  el.setPointerCapture(e.pointerId)
  const up=padButtons[0].getBoundingClientRect(),right=padButtons[3].getBoundingClientRect()
  keys.pad??=new Map()
  keys.pad.set(e.pointerId,{
   codes:[code],tapUntil:tm+.075,startX:e.clientX,startY:e.clientY,
   cx:up.left+up.width/2,cy:up.top+up.height/2,w:right.left-up.left,h:right.top-up.top
  })
  auto=0
 }
 el.onpointermove=e=>{
  const hold=keys.pad?.get(e.pointerId)
  if(!hold)return
  if((e.pointerType==='mouse'&&e.buttons===0)||inputBlocked()){
   keys.pad.delete(e.pointerId);return
  }
  if(hold.tapUntil&&Math.hypot(e.clientX-hold.startX,e.clientY-hold.startY)<6)return
  hold.codes=slideCodes(e,hold)
  if(hold.codes.length!==1||hold.codes[0]!==code)hold.tapUntil=0
 }
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  const hold=keys.pad?.get(e.pointerId)
  if(!hold)return
  keys.pad.delete(e.pointerId)
  if(e.type!=='pointerup'||inputBlocked())return
  // Only a completed short tap needs extra frames, never a slide or cancel.
  if(hold.tapUntil>tm)pulses[code]=Math.max(pulses[code]||0,hold.tapUntil-tm)
  focusView()
 }
 el.onclick=e=>{if(!e.detail&&!inputBlocked())pulses[code]=.16}
})
focusView()

let mode='outside'

let visitorLayer='',seatView=null
function chamberOpen(x,q){
 const u=Math.abs(x)
 // Deep stone sills project to q=-3.955, end at |x|=8.955.
 if(u>11.94||q< (u<9.20?-3.72:-3.99)||(q>9.48&&u>=1.38))return false
 // With detail/dais.py; for base4 use the fallback described in findings.md
 if((u<2.96&&q< -1.06)||(u<3.58&&q< -1.21))return false
 // Continue the left landing around the two-place counter (23 cm clearance).
 if(x< -3.13&&x> -6.565&&q< -2.565)return false
 for(const m of memberBounds){
  const dx=x-m.x,dz=q-m.z
  if(Math.abs(dx)>1.5||Math.abs(dz)>1.5)continue
  const side=Math.abs(dx*m.c-dz*m.s), out=dx*m.s+dz*m.c
  const k=memberScale
  if(Math.max(0,side-m.half)**2+Math.max(0,Math.abs(out)-.325*k)**2<.23**2||
     Math.max(0,side-.31*k)**2+Math.max(0,Math.abs(out-.66*k)-.31*k)**2<.23**2)return false
 }
 return true
}
function hallFurniture(x,z){
 const u=z+18.5,v=41-x
 if(v>6.19)return true // west window mouldings
 // Hearth, bust pedestals, four tub chairs and table. Only solid
 // furniture blocks the walker; the rug and both aisles stay open.
 if(Math.hypot(u-hearthPier,v)<.81)return true
 if(Math.abs(u)<2.66&&v< -1.78){
  if(v< -5.86||Math.abs(u)<2.02&&v< -5.48)return true
  if(Math.abs(u)<.61&&Math.abs(v+3.6)<.83)return true
  if(Math.abs(u-1)<.72&&Math.abs(v+2.98)<.72)return true
  if(Math.abs(u+1)<.72&&Math.abs(v+4.03)<.72)return true
  if(Math.abs(u+.13)<.72&&Math.abs(v+2.52)<.72)return true
  if(Math.abs(u-.13)<.72&&Math.abs(v+4.68)<.72)return true
 }
 // Projecting shelf lips: u=17.5 +/- 6.30, v=-5.55.
 if(v< -5.32&&Math.abs(u-17.5)<6.53)return true
 if(v>5.065&&[-6,0,6,29.5].some(c=>Math.abs(u-c)<1.86))return true
 if(v>revealFront-.32){
   for(const [c,w] of windowResponds)if(Math.abs(u-c)<w/2+.31)return true
   for(const [c,r] of windowPlaces){
     if(c===18)continue
     const d=Math.abs(u-c)
     if(v>4.54&&d>r-1.75&&d<r)return true
     if(v>4.82&&d<.7)return true
   }
 }
 return (Math.abs(u-18)<2.71&&v>4.36)||(Math.abs(u-18)<3.005&&v>5.025)
}
function bankOpen(u,v){
 for(let row=0;row<3;row++){
  const d=v-(11.02+row*1.25)
  if(d>=.53||d<=-.61)continue
  if(d>-.50)return false
  for(const a of [-1,1])for(let i=2;i<15;i++){
   if((row*19+i*7+a*3)%11<4&&Math.abs(u-a*(1.19+i*.58))<.42)return false
  }
 }
 return true
}

function assemblyFurniture(x,z){
 const u=x-41,v=z+69,a=Math.abs(u),b=Math.abs(v)
 // 23 cm camera padding on edges, 4 banks, desks, side stairs and plinths.
 if(a>10.35||v< -6.86||v>7.23&&a>1.07)return true
 if(a>.67&&a<6.39&&b>.63&&b<5.86)return true
 if(u< -6.62&&u> -8.67&&b>.73&&b<6.51)return true
 if(v>6.32&&Math.abs(a-4.615)<1.36)return true
 return Math.abs(a-8.857)<.64&&Math.abs(Math.abs(b-4.12)-2.06)<.64
}
function visitorValid(x,z){
 if(seatView)return false
 const turn=z< -41.46&&z> -42.77&&x>44.77&&x<48.68
 const passage=Math.abs(x-51)<.77
 if(visitorLayer==='lower'){
  if(z> -29.52)return Math.abs(x-48)<.93&&z< -25.05
  return turn||(Math.abs(x-48)<.68&&z> -42.77)
 }
 if(visitorLayer==='return'){
  return turn||(Math.abs(x-45.45)<.68&&z> -42.77&&z< -26.55)||
   (z> -29.52&&z< -26.55&&x>44.77&&x<51.77)||
   (passage&&z> -30.4&&z< -29)
 }
 if(visitorLayer==='link')return passage&&z<=-29.5&&z>=-37.3
 const u=Math.abs(x-41),v=z+73
 if(z> -37.39)return passage&&z< -36.15
 if(z> -39.78)return u<11.44
 // Restrict both jambs; keep clear of the handrails between them.
 if(z> -41)return u<.73
 if(v>=15)return u<1.04
 if(v>14.22)return u<.73
 if(v<10.27||u>11.57)return false
 if(u<.61||u>9.9)return true
 return bankOpen(x-41,v)
}
function updateVisitorRoute(p){
 const {x,z}=p
 if(visitorLayer==='lower'){
  if(z> -25.4){visitorLayer='';mode='inside'}
  else if(z< -41.46&&x<46.725)visitorLayer='return'
 }else if(visitorLayer==='return'){
  if(z< -41.46&&x>=46.725)visitorLayer='lower'
  else if(Math.abs(x-51)<.77&&z< -30)visitorLayer='link'
 }else if(visitorLayer==='link'){
  if(z>=-30)visitorLayer='return'
  else if(z< -36.95)visitorLayer='gallery'
 }else if(z>=-36.95)visitorLayer='link'
}
function visitorFloor(p){
 if(visitorLayer==='lower')return 2.43+T.MathUtils.clamp((-p.z-30)*6/11,0,6)
 if(visitorLayer==='return')return p.x>50?15.53:8.43+T.MathUtils.clamp((p.z+41)*7.1/11,0,7.1)
 if(visitorLayer==='link')return 15.53+T.MathUtils.clamp((-p.z-31.5)*.34,0,.68)
 const v=p.z+73,u=Math.abs(p.x-41)
 if(v>=14.5)return 16.21
 if(u>=.9&&u<=9.6)return 15.5+[11.42,12.67].filter(t=>t<=v).length*.34
 return 15.5+[11.42,11.74,12.67,12.99].filter(t=>t<=v).length*.17
}
function seatControl(p){
 if(visitorLayer!=='gallery')return
 const row=Math.floor((p.z+73-11.02)/1.25+.5)
 if(!seatView&&(Math.abs(p.x-41)>.87||row<0||row>2))return
 const b=$('enter')
 b.textContent=seatView?'E  ·  Rejs dig':'E  ·  Sæt dig'
 b.hidden=false
 liftAction=()=>{
  if(seatView){
   p.x=41+Math.sign(p.x-41)*.45
   p.z=seatView.z-.36
   seatView=null
   pitch=-.39
  }else{
   const a=p.x<41?-1:1
   seatView={row,z:11.02+row*1.25-73}
   p.x=41+1.19*a;p.z=seatView.z-.13-.14*row
   yaw=0;pitch=-.315
  }
  clearControls()
 }
}
// The second-floor study has its own local plan. Keep a shoulder clear
// of the transverse arches, the open door leaves and the conference chairs.
function redValid(x,z){
 const gap=Math.abs(z-19)
 if(x<1.46)return x> -1.46&&z>4.4&&z<35.6
 if(x<=3.02&&gap<.74)return true
 if(x<2.84||x>10.12||gap>5.64)return false
 if(x<=3.02&&gap<2.29)return false
 return x<3.85||x>9.11||gap>4.23
}
function valid(x,z,from){
if(mode==='red')return redValid(x,z)
if(visitorLayer)return visitorValid(x,z)
let u=Math.abs(x)
if(riding||waiting)return false
if(mode==='outside'){
 // Marble Bridge: quarter-circle parapets at (±7.74,200/222).
 // Centreline radius 2, plus half the widest course and walker clearance.
 const dz=Math.max(0,Math.abs(z-211)-11)
 const bridgeLimit=dz<2.74?7.74-Math.sqrt(2.74**2-dz**2):14
 // Follow the low arcade up to its shoulder; allow for the pier bases.
 const sideLimit=z<=46?90:z<65.4?60.5:53
 if(z>235||z< -135.5||u>(z>=184?bridgeLimit:sideLimit))return false

 // Leave shoulder room for the open Kongeporten leaf and its iron scrollwork.
 if(z>-46.8&&z< -41.7&&x< -1.615&&x> -2.35)return false
 // Rigsdagsgården: alternating through arches and blind bays.
 if(z>38.4&&z<41.55&&x>54&&![58.6,73,87.4].some(c=>Math.abs(x-c)<1.9))return false
 // Ease the shoulder clearance into the splayed reveals and cross-wall.
 if(x>=54.5&&x<footway.x+footway.room+.3&&Math.abs(z-footway.z)<footway.end+.58){
  const {end,mouth,room,neck,pier}=footway
  const reveal=mouth+Math.max(0,end-Math.abs(z-footway.z)-.48)*.36
  const partition=neck+Math.max(0,Math.abs(z-pier)-.45)*.5
  if(Math.abs(x-footway.x)>Math.min(room,partition,reveal)-.34)return false
 }
 const offset=Math.abs(z+18.5)
 const doorway=x>=53.9&&offset<1.14
 // Include the projecting granite feet on the riding-ground fronts.
 if(u<54.8&&z> -78.8&&z<41.9&&!doorway){
  // The tower projects 8 m into the court. Its two side returns
  // separate the passage aisles from the open court on each side.
  const limit=z<8.7?30.7:z>27.2?25.6:17.45
  const court=z> -49.7&&u<limit&&(z> -41.7||u>8.3)
  const passage=z<= -41.7&&u<(z< -75.2?2.12:z> -44.8?1.8:5.05)
  if(!court&&!passage)return false
 }

 // Entrance terrace, cheeks and handrails. Leave the rounded bottom
 // six steps open from the sides beyond the ends of the cheek walls.
 if(x>=54.5&&x<61.175){
  if(x<56.6&&offset>=1.14&&offset<10.25)return false
  if(offset>2.54&&offset<(x<58.8?10.25:6.285))return false
 }
 // A passing horse can move over a stationary walker. Let the walker
 // increase separation until clear, without opening any fixed barriers.
 for(const [a,b,w,d] of movingObstacles){
  const u=Math.abs(x-a),v=Math.abs(z-b)
  if(u>=w||v>=d)continue
  if(!from||u<Math.abs(from.x-a)||v<Math.abs(from.z-b))return false
 }
 return !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
if(stair)return Math.abs(x-41)<1.42
const d=Math.abs(x-41),run=Math.abs(z+18.5)-8.5
if(!upper){
 // End room, lobby, narrow portal, vaulted bay and paired piers.
 if(z< -61.6)return !assemblyFurniture(x,z)
 if(z< -60.4)return d<1.07
 if(Math.abs(z+52.25)<.65)return d<.61
 if(Math.abs(z+45)<.69&&Math.abs(d-1.5)<.69)return false
 if(z< -44.45)return d<3.41
 // The ground corridor wraps behind the lift and beneath the north landing.
 if(z< -41.55)return x>31.57&&x<44.41
 if(z< -31.98)return x>31.65&&x<34.04
 if(z< -28.98)return x>31.57&&x<32.8
 if(z< -27)return x>31.57&&x<38.16||d<1.42&&run<.08
 if(z< -26)return x>31.57&&(x<38.16||d<1.42||z> -26.5&&x<42.42)
 // Side landing: leave shoulder room at the gate and the panelled end.
 if(z> -10.91&&x>44)return x>45.31&&x<52.69&&z< -7.65
 if(z> -12.07)return d<1.42&&run<.08||Math.abs(x-48)<1.07&&z< -10.85
 if(z< -24.92){
  if(Math.abs(x-48)<.93)return true
  return x>31.57&&x<42.42
 }
 if(x>53.88)return Math.abs(z+18.5)<1.14&&x<54.65
 if(x<(z< -22.06?31.57:34.57))return false
 // Records, information counter, velvet guides and coat hooks.
 // Clearances to the vestibule piers, closed court doors and record shelf.
 const aisle=Math.abs(z+18.5)
 if(Math.abs(x-44.65)<1.12&&(Math.abs(aisle-2.15)<.87||aisle>5.58))return false
 if(x<34.76&&Math.abs(z+19.38)<1.79)return false
 if(Math.abs(x-52)<1.67&&z< -24.31)return false
 if(Math.abs(x-36.1)<.78&&Math.abs(z+16.25)<2.13)return false
 if(x>36.4&&x<39.02&&Math.abs(Math.abs(z+16.25)-1.3)<.4)return false
 return !(x>49.95&&z> -12.43)
}
if(z< -63)return chamberOpen(x-41,z+73)
if(z<portalZ+.62){
 // Two deep door reveals and their projecting leaves bound the lobby.
 return d<(z>portalZ-2.25||z< -58.75 ? 1.10 : 6.10)
}
if(z>23.33){
 if(z<24.88)return d<1.36
 return d<6.94&&z<39.30&&(d<1.62||d>6.27||z<26.26||z>38.03)
}
if(z>14.63)return d<(Math.abs(Math.abs(z-19)-3)<1.53?3.34:3.78)
if(z>13.37)return d<1.36
// Upper landing only. Neither the ground passage nor the stair is blocked.
if(Math.hypot(z+45,d)<.81)return false
if(z>7.12&&d>6.03)return false
if(Math.abs(z-8)<.74&&Math.abs(d-2.72)<.74)return false
if(d>6.43||hallFurniture(x,z))return false
// The low end of each well has a cross-guard; enter only from its high end.
if(run>-.58&&run<14.4&&d<2.4)return run>13.94&&d<1.42
if(Math.abs(x-liftX)<2.48&&z<liftFront+.46&&z>liftFront-2.16)return false
const a=Math.abs(z+18.5)
if(Math.hypot(a-guardPier,d)<.78)return false
// Allow for the picture labels, both end returns and the inset bust.
if(z< -45&&x>47.10)return false // closed door and handles in the last bay
if(z< -26.10&&z> -45.4&&x>44.59)return false
if(Math.abs(z+28.1)<.61&&x>44.54)return false
if(Math.abs(z+8.9)<.61&&Math.abs(x-46.72)<.61)return false
// Carry the Grundloven exclusion through to the wall behind the case.
return !(Math.abs(z+24.5)<1.74&&x>=45.75)
}
// When both axes point into an angled surface, neither single-axis step
// works. Look for an open tangent on the side the walker is pushing toward.
// Probe beyond one substep so a head-on stop never picks a random side.
const slideDirections=[15,30,45,60,75].map(deg=>{
 const a=deg*P/180
 return [Math.cos(a),Math.sin(a)]
})
function slideAlongEdge(p,dx,dz){
 const length=Math.hypot(dx,dz)
 if(length<1e-8||waiting||riding||seatView)return false
 const probe=.12/length
 for(const [c,s] of slideDirections){
  const ax=c*dx-s*dz,az=c*dz+s*dx,bx=c*dx+s*dz,bz=c*dz-s*dx
  const a=valid(p.x+ax*probe,p.z+az*probe)
  const b=valid(p.x+bx*probe,p.z+bz*probe)
  if(a===b)continue
  const x=p.x+(a?ax:bx)*c,z=p.z+(a?az:bz)*c
  if(!valid(x,z))continue
  p.x=x;p.z=z
  return true
 }
 return false
}
function moveLayer(p){
if(mode==='red')return
if(visitorLayer){updateVisitorRoute(p);return}
const {x,z}=p
if(mode==='outside'){
 if(x<=54.5&&x>=53.9&&Math.abs(z+18.5)<1.14)mode='inside'
 return
}
if(!upper&&x>54.5){mode='outside';return}
if(!upper&&Math.abs(x-48)<.93&&z<=-25.5&&z> -26){mode='visitor';visitorLayer='lower';return}
const run=Math.abs(z+18.5)-8.5
if(stair){
 if(run<=0||run>=14){upper=run>=14;stair=false}
}else if(Math.abs(x-41)<1.42&&run>0&&run<14)stair=true
}
function height(p){
if(mode==='red')return 15.53
if(visitorLayer)return visitorFloor(p)
const {x,z}=p,clamp=T.MathUtils.clamp
if(mode==='outside'){
 // The kerbs lift the side aisles above the carriageway. On the bridge
 // follow the quarter-circle returns of the raised pedestrian flags.
 const ax=Math.abs(x)
 if(z>=-75.5&&z<=-44.5&&ax>=2.23&&ax<5.35)return .145
 const bend=Math.max(0,Math.abs(z-211)-11)
 if(ax>=7.74&&ax<=14&&bend>=2&&bend<=4)return .077
 if(ax>=9.11&&ax<=12.89&&z>=182&&z<=196)return .077
 if(bend<4.02&&ax<=7.74){
  const radius=Math.hypot(ax-7.74,bend)
  if(radius>=2.1&&radius<=4.02)return .077
 }
 const offset=Math.abs(z+18.5)
 if(x<53.9||x>=63.5||x<60.875&&offset>3.36)return 0
 // Beyond the handrails the last six treads wrap around quarter circles.
 const toe=x<60.875?x:60.875+Math.hypot(x-60.875,Math.max(0,offset-3.36))
 return clamp((63.5-toe)*2.4/7,0,2.4)
}
if(riding)return 2.43+rideHeight
if(!stair)return upper?8.43:2.43
const run=Math.abs(z+18.5)-8.5
return 2.43+.5*(clamp(run,0,3)+clamp(run-5,0,9))
}
const stops=[
['Ridebanen',0,119,0,.32],['Tårnporten',0,9,0,.21],['Vandrehallen',41,-18.5,0,.16],
['Galleriet',43.81,-36,-P/2,.85],['Læsesalen',44.65,-1,-P/2,.17],
['Folketingssalen',41,-64.1,0,.008],['Slotspladsen',0,-94,P,.23],['Marmorbroen',0,219,0,.18],
['Rigsdagsgården',80,-18.5,P/2,.154],['Forhallen',51,-18.5,P/2,.025],
['Hovedtrappen',41,-24.9,0,.3],['Landstingssalen',41,25.5,P,-.016],
['Fællessalen',41,-62.23,0,.11],['Paternoster',35.5,-26.63,0,.025],
['Grundloven',45.61,-24.37,-P/2,-.735],['Den Røde Gang',0,32,0,.041],
['Kongeporten',0,-52,0,.18],['Rytterstatuen',-7,55,-2.279,.37],
['Rideskolen',0,104,-.54,-.055],['Gårdporten',73,-66,0,.09],
['Tilhørerlogen',41.52,-62.59,.012,-.645],['Logetrappen',48,-27,0,.17],
['Logens foyer',41,-38.5,0,-.11],['Statsministerportrætter',...pmStop]]
// Links describe the last chosen starting point, not every step.
const stopIds=stops.map(([name])=>name.toLowerCase().replaceAll('æ','ae').replaceAll('ø','oe').replaceAll('å','aa').replaceAll(' ','-'))
function chooseStop(i){
 visit(i)
 const url=new URL(window.location.href)
 url.hash=i===0?'':stopIds[i]
 if(url.href!==window.location.href)history.replaceState(null,'',url)
}
function followLink(){
 const hash=globalThis.location?.hash.slice(1).toLowerCase()
 const i=stopIds.indexOf(hash==='partigangen'?'den-roede-gang':hash)
 visit(i<0?0:i)
}
function visit(i,landing=false){
portraitViewer.close()
portraitPrompt.hidden=true
riding=waiting=liftAction=seatView=null;visitorLayer=''
$('enter').hidden=true;$('enter').textContent=''
walk=0
let [,x,z,t,p]=stops[i];stair=false;upper=[2,3,4,5,11,14,23].includes(i);mode=upper||[9,10,12,13].includes(i)?'inside':'outside'
if(i===15)mode='red'
if(i===20||i===22){visitorLayer="gallery";mode="visitor"}
if(i===21){
 mode='visitor'
 visitorLayer=landing?'return':'lower'
 if(landing){x=45.45;z=-28;t=0;p=-.36}
}
// Leave room below the inscription for the thumb controls on narrow screens.
if(i===23 && innerWidth<=530 && innerHeight>innerWidth)p=.13
C.position.set(x,1.67,z);C.position.y+=height(C.position);yaw=t;pitch=p
setMapOpen(false);focusView();resize()
}
stops.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>chooseStop(i);$('destinations').append(b)})
function setMapOpen(show){
$('atlas').hidden=!show;$('maptoggle').classList.toggle('active',show)
$('maptoggle').setAttribute('aria-expanded',show)
clearControls()
$('pad').inert=canvas.inert=show
if(show){
 drawWalkMap(C.position.x,C.position.z)
 $('atlas').scrollTop=0
 $('dismiss').focus()
}else focusView()
}
$('maptoggle').onclick=()=>setMapOpen($('atlas').hidden)
$('dismiss').onclick=()=>setMapOpen(false)
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
if(e.code==='Escape')setMapOpen(false)
if(e.code==='KeyM')$('maptoggle').click()
if(e.code==='KeyE'&&$('atlas').hidden)useLift()})
$('enter').onclick=()=>{useLift();focusView()}
// Each plan names the walker's location and projects it onto the same map.
// A place is either a destination index or a local name without its own stop.
// Look in from Rigsdagsgården on the two main floors; face the dais
// on the enlarged visitor plan.
const walkPlans={
 grounds:{
  label:'Slottet og gårdportene',projection:[.852,1.341,-1.272,.821,542,269],
  placeAt:groundsPlace
 },
 red:{
  label:'2. sal – Den Røde Gang og et gruppeværelse (skitse)',projection:[0,2.4,-2.4,0,102,18],
  areaPrefix:'2. sal · ',selectedStop:15,
  placeAt:x=>x>2.48?'Gruppeværelse':15
 },
 visitor:{
  label:'Logetrappen og tilhørerlogen',projection:[1.1,0,0,1.1,8.9,77],
  placeAt(x,z){
   if(visitorLayer!=='gallery')return 21
   return z> -58.5?22:20
  }
 },
 ground:{
  label:'Stueetagen',projection:[0,.91,-.91,0,31.25,-9.3],
  placeAt:withMainStairsAndLift(groundRoom)
 },
 upper:{
  label:'1. sal – Statsministerportrætter i foyeren ved Landstingssalen',projection:[0,.82,-.82,0,39.25,-5.62],
  placeAt:withMainStairsAndLift(upperRoom)
 }
}
function walkLayer(){
 if(mode==='red')return 'red'
 if(visitorLayer)return 'visitor'
 if(mode==='outside')return 'grounds'
 return upper?'upper':'ground'
}
function groundsPlace(x,z){
 if(z>195)return 7
 if(Math.abs(Math.abs(x)-73)<6&&Math.abs(z+72.5)<7)return 19
 if(Math.abs(x+106)<=13.5&&Math.abs(z+48.5)<=32)return 'Christiansborg Slotskirke'
 if(z< -78.5)return 6
 return sideCourt(x,z)??centralGrounds(x,z)
}
function sideCourt(x,z){
 if(z>41)return
 if(x>=92&&x<=106)return 'Rigsarkivet'
 if(Math.abs(x-54.5)<1&&Math.abs(z+18.5)<1.6)return 9
 if(x>=54.5)return 8
 if(x<=-54.5)return 'Prins Jørgens Gård'
}
function centralGrounds(x,z){
 if(z<=25)return z< -42?16:1
 if(Math.hypot(x,z-61)<10)return 17
 if(Math.hypot(x,z-104)<8)return 18
 return 0
}
// The main stairs and paternoster take precedence over rooms on both floors.
function withMainStairsAndLift(roomAt){
 return (x,z)=>{
  if(stair||atStairLanding(x,z))return 10
  if(riding||Math.abs(x-35.5)<2.45&&z< -26&&z> -31.5)return 13
  return roomAt(x,z)
 }
}
function atStairLanding(x,z){
 if(Math.abs(x-41)>=2)return false
 return (z>=-41&&z<=(upper?-27:-24))||(z>=(upper?-10:-13)&&z<=4)
}
function groundRoom(x,z){
 if(z< -61)return 12
 if(z< -52.25)return 'Foyeren ved Fællessalen'
 if(x>44&&z> -11.5)return 'Sidegang'
 if(Math.abs(x-48)<1.5&&z< -23.5)return 21
 return 9
}
function upperRoom(x,z){
 if(z< -62)return 5
 if(z>24)return 11
 if(z<portalZ)return 'Foyeren ved Folketingssalen'
 if(z>14)return 23
 return vandrehallenPlace(x,z)
}
function vandrehallenPlace(x,z){
 if(z>7)return 2
 if(x>43&&Math.abs(z+24.5)<2)return 14
 if(x>43&&z>=-45&&z< -30)return 3
 if(Math.abs(x-41)>2&&z> -6)return 4
 return 2
}
function drawWalkMap(x,z,layer=walkLayer()){
 const {projection,label}=walkPlans[layer]
 const [a,b,c,d,e,f]=projection
 const outside=layer==='grounds'
 const w=outside?768:108,h=outside?768:56
 const chart=$('chart'),dot=$('dot')
 if(chart.dataset.plan!==layer){
  const plan=chart.querySelector('svg')||document.createElementNS('http://www.w3.org/2000/svg','svg')
  chart.insertBefore(plan,dot)
  plan.style.cssText=`display:block;border-radius:10px;pointer-events:none;width:100%;max-height:30vh;${outside?'height:auto;aspect-ratio:1;background:#eee7d8':'height:auto;aspect-ratio:108/56;background:#f2eee5'}`
  plan.setAttribute('viewBox',`0 0 ${w} ${h}`)
  plan.setAttribute('preserveAspectRatio','none')
  plan.setAttribute('role','img')
  plan.setAttribute('aria-label',label)
  plan.innerHTML=outside?outsideMap():indoorMap(layer,projection)
  chart.dataset.plan=layer
 }
 // Project the camera's forward vector with the same basis as the plan.
 const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
 dot.style.rotate=Math.atan2(a*dx+c*dz,-b*dx-d*dz)+'rad'
 dot.style.left=`clamp(8px, ${100*(a*x+c*z+e)/w}%, calc(100% - 8px))`
 dot.style.top=`clamp(8px, ${100*(b*x+d*z+f)/h}%, calc(100% - 8px))`
}
function indoorMap(layer,projection){
   const [a,b,c,d,e,f]=projection
   const visitor=layer==='visitor'
   let drawing,labels
   // World metres, including the narrow passages between rooms. Keep type and
   // the key in viewBox units so they stay upright on both orientations.
   const stairs=`<g fill="#f3cf86" stroke="#885925">
    <path d="M39 -41H43V-27H39Z M39 -10H43V4H39Z"/>
    <path d="M41 -41V-27M41 -10V4" stroke-width="3.9" stroke-dasharray=".35 1.05"/>
   </g>`
   const lift=`<path d="M33.3 -31.6H37.7V-29.4H33.3Z" fill="#84482f" stroke="#643a2b"/>`
   if(visitor){
    // Draw the return landing over the first flight and the foyer over
    // both flights: the crossings belong to different levels.
    drawing=`
     <path fill="#f3cf86" d="M47 -25.4V-41H46.45V-29.5H44.45V-43H49V-25.4Z"/>
     <path fill="none" stroke="#966528" stroke-width="4.3" stroke-dasharray=".29 1" d="M46.72 -41V-30"/>
     <path fill="none" stroke="#006758" stroke-width=".92" d="M48 -25.5V-42H45.45V-29.5"/>
     <path fill="#fffdf7" d="M44.45 -29.5V-26.3H52V-37H50V-29.5Z"/>
     <path fill="none" stroke="#006758" stroke-width=".92" d="M45.45 -30V-28H51V-38"/>
     <path d="M29 -63H53V-58.5H42.4V-40.3H53V-36.8H29V-40.3H39.6V-58.5H29Z" fill="#fffdf7"/>
     <path d="M29.3 -40H39.6V-37.1H29.3Z M42.4 -40H52.7V-37.1H42.4Z" fill="#efdcc2" stroke="none"/>
     <path d="M30.8 -62H40M42 -62H51.2M30.8 -60.75H40M42 -60.75H51.2M30.8 -59.5H40M42 -59.5H51.2" stroke="#417165" stroke-width=".8"/>
     <path stroke="#006758" stroke-width=".65" stroke-dasharray=".65 .7" d="M48 -26.3V-29.5M48 -36.8V-40.3M45.45 -36.8V-40.3"/>
     <path fill="none" stroke="#006758" stroke-width=".92" d="M51 -36.5V-38.5H41V-61.98"/>
     <path fill="#006758" stroke="none" d="M39.4 -50L41 -53L42.6 -50Z M49.5 -32L51 -35L52.5 -32Z"/>
     <circle cx="48" cy="-25.5" r="1.25" fill="#006758" stroke="white"/>`
    labels=[[87,11,'Tilhørerlogen',27,53,-60.8],[22,36,'Logens foyer',26,29,-38.5],
            [86,43,'Logetrappen',25,52,-31],[29,51,'Forhallen',19,48,-25.5]]
   }else if(layer==='red'){
    drawing=`
     <path d="M-2 4H2V36H-2Z" fill="#edc0b9"/>
     <path d="M0 4V36" stroke="#fffdf7" stroke-width="1.75"/>
     <path d="M2.48 13H10.48V25H2.48Z" fill="#d1e6dd"/>
     <path d="M2 19H2.48" stroke="#fffdf7" stroke-width="2.1" stroke-linecap="square"/>
     <rect x="4.08" y="15" width="4.8" height="8" rx=".7" fill="#518073" stroke="none"/>
     <path d="M-.95 34H.95M-.55 33.65L0 34.2L.55 33.65" stroke="#863143" stroke-width=".4" fill="none"/>`
    labels=[[19,33,'Til Logetrappen',29,2,34],[82,33,'Den Røde Gang',30,2,9],
            [56.4,51,'Gruppeværelse',29,10.48,19]]
   }else if(layer==='upper'){
    // Door reveals at both ends of Vandrehallen, two tables in
    // Landstingssalen and the centre aisle facing the dais.
    drawing=`
     <path d="M34 -51.8H48V-45H45.21V-26.5H48V14H34Z"/>
     <path fill="#efdcc2" d="M39.5 -51.8V-54H34.4V-59H39.5V-63H42.5V-59H47.6V-54H42.5V-51.8Z
      M39.4 14V15H36.8V23H39.4V24H42.6V23H45.2V15H42.6V14Z"/>
     <path fill="#d1e6dd" d="M33.5 24H48.5V40H33.5Z M28.6 -63V-77.5H53.4V-63Z"/>
     <path stroke="#fffdf7" stroke-width=".9" d="M39.6 -63H42.4M39.6 -51.8H42.4M39.5 14H42.5M39.5 24H42.5"/>
     <path fill="#518073" stroke="none" d="M35 26H39V38H35Z M43 26H47V38H43Z M37.6 -77H44.4V-74H37.6Z"/>
     <path d="M30.6 -75Q31 -65 40 -64 M51.4 -75Q51 -65 42 -64
      M33 -75Q33 -67.7 40 -66.5 M49 -75Q49 -67.7 42 -66.5
      M35.4 -75Q35.4 -70 40 -69 M46.6 -75Q46.6 -70 42 -69" fill="none" stroke="#36685d" stroke-width="1.1"/>
     <path fill="#92623e" stroke="none" d="M45.8 -26H48V-23H45.8Z M46.5 -7H48V5H46.5Z"/>
     <circle cx="41" cy="-45" r=".48" fill="#70655a"/>
     ${lift}${stairs}`
    labels=[[18,14,'Landstingssalen',31.6,33.5,32],[50,14,'Vandrehallen',25,34,-18.5],
            [90,14,'Folketingssalen',30.2,28.6,-71],[67,18.5,'Paternoster',21,33.3,-30.5],
            [17,43,'Portrætter',20,45.2,19],[40,43,'Læsesalen',20.5,48,-1],
            [55,51.5,'Grundloven',22.4,48,-24.4],[70,43,'Galleriet',16,45.21,-36],[85,43,'Foyer',10.6,47.6,-53]]
   }else{
    // Behind the paternoster the corridor turns twice to pass the landing.
    drawing=`
     <path d="M34 -11.5V-22H31V-45H45V-41H34.6V-31.6H33.3V-29H38.7V-27H43V-25.5H54.5V-11.5Z"/>
     <path fill="#efdcc2" d="M37 -45H45V-61H37Z M44.7 -11.5H53.3V-7H44.7Z"/>
     <path d="M44.7 -10.1V-8.4M53.3 -10.1V-8.4" stroke="#996747" stroke-width=".92"/>
     <path fill="#d1e6dd" d="M30 -77H52V-61H30Z"/>
     <path d="M37 -52.25H40.1M41.9 -52.25H45"/>
     <path stroke="#fffdf7" stroke-width=".95" d="M39.6 -61H42.4M39.6 -45H42.4M47 -11.5H49M54.5 -20V-17"/>
     <path stroke="#518073" stroke-width="4.8" stroke-dasharray=".75 .6" d="M37.5 -74.5V-69.7M44.5 -74.5V-69.7M37.5 -68.3V-63.5M44.5 -68.3V-63.5"/>
     <path d="M46.8 -25.5V-43H49.2V-25.5" stroke="#885925" fill="#f3cf86"/>
     <path d="M48 -41V-30" stroke="#885925" stroke-width="2.3" stroke-dasharray=".35 1.05"/>
     <path d="M39 -11.5V-10H43V-11.5" fill="#fffdf7"/>
     ${lift}${stairs}
     <path d="M39.6 -11.5H42.4M39.6 -10H42.4M39.6 -27H42.4M47 -25.5H49" stroke="#fffdf7" stroke-width=".95"/>
     <path fill="#006758" stroke="none" d="M54.5 -19.2H51V-20.6L48 -18.5L51 -16.4V-17.8H54.5Z"/>`
    labels=[[16,14.4,'Hovedtrappen',25.5,39,-2],[40.6,14.4,'Forhallen',17,34,-18.5],
            [63.5,14.4,'Paternoster',21.5,33.3,-30.5],[91,14.4,'Fællessalen',23,30,-69],
            [20,48.5,'Sidegang (skitse)',32,53.3,-9.25],[47,48.5,'Indgang',15.6,54.5,-18.5],
            [69,48.5,'Logetrappen',24,49.2,-37],[89,48.5,'Foyer',11,45,-56]]
   }

   // Reserve fixed widths for long Danish names, including on fallback
   // fonts. Leaders terminate on the projected room, never on a text box.
   const captions=labels.map(([x,y,name,width,wx,wz])=>{
    const px=a*wx+c*wz+e,py=b*wx+d*wz+f
    const start=visitor?`${x+Math.sign(px-x)*(width/2+1.5)} ${y-1.4}`:`${x} ${py>y?y+1.4:y-4.4}`
    return `<path d="M${start}L${px} ${py}" stroke="#766550" stroke-width=".42"/>
     <circle cx="${px}" cy="${py}" r=".72" fill="#665442"/>
     <text x="${x}" y="${y}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${name}</text>`
   }).join('')
   const key=layer==='red'?`
    <rect width="108" height="8.5" fill="#213744"/>
    <text x="21" y="5.9" font-size="4.5">2. sal · Skitse</text>`:visitor?`
    <rect width="34" height="24" rx="2" fill="#213744"/>
    <text x="17" y="6.3" font-size="4.4">Til logen</text>
    <path d="M4 12H10M8 10L10 12L8 14" stroke="#91e4cd" stroke-width="1" fill="none"/>
    <text x="19" y="13.4">Rute</text>`:`
    <rect width="108" height="8.5" fill="#213744"/>
    <text x="18" y="5.9" font-size="4.5">${layer==='upper'?'1. sal':'Stueetagen'}</text>
    <path fill="#f3cf86" d="M40 2.4H47V6.2H40Z"/>
    <path d="M41.4 2.4V6.2M42.8 2.4V6.2M44.2 2.4V6.2M45.6 2.4V6.2" stroke="#885925" stroke-width=".45"/>
    <text x="61" y="5.8">${layer==='upper'?'Trappe ned':'Trappe op'}</text>`
   return `<rect width="108" height="56" fill="#f5f0e5"/>
    <g transform="matrix(${a} ${b} ${c} ${d} ${e} ${f})" fill="#fffdf7" stroke="#63523e" stroke-width=".65" stroke-linejoin="round">${drawing}</g>
    <g text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="4" fill="#213744">
     ${captions}
     <g fill="#fffdf7">${key}
      <g transform="translate(${visitor?'7 19':'82 4.5'})">
       <circle r="1.85" fill="#aa112c" stroke="white" stroke-width=".75"/>
       <text x="13.5" y="1.35">Du er her</text>
      </g>
     </g>
    </g>`
}
let place=-1
function location(p){
 const layer=walkLayer(),plan=walkPlans[layer]
 const n=plan.placeAt(p.x,p.z)
 if(n!==place){
  place=n
  const selected=plan.selectedStop??n
  $('outside').classList.toggle('active',n===0||n===7)
  $('inside').classList.toggle('active',n===5)
  $('area').textContent='Du er her: '+(plan.areaPrefix??'')+(typeof n==='string'?n:stops[n][0])
  Array.from($('destinations').children).forEach((el,i)=>el.setAttribute('aria-current',selected===i?'location':'false'))
 }
 if(n===23||!portraitPrompt.hidden)updatePortraitPrompt()
 if(!$('atlas').hidden)drawWalkMap(p.x,p.z,layer)
}
R.autoClear=false
const contactPass=contactLighting(R,C)
// Fog is blended in linear light when rendering to the HDR target.
if(contactPass)out.fog.density=.00155
interior.position.set(41,8.4,-18.5)
interior.rotation.y=-P/2
hall.position.set(41,8.4,-73)
// All scene placements are final. Bake even hidden objects and manually
// sheared stair runs; only animated roots need propagation on later draws.
for(const scene of movingRoots.keys()){
 scene.updateMatrixWorld(true)
 scene.matrixWorldAutoUpdate=false
}
// Trim moves rigidly with its cabin. Keep its local matrices baked.
for(const {cabin} of lifts)cabin.traverse(o=>{if(o!==cabin)o.matrixAutoUpdate=false})

// The outdoor shell and the visitor route share space with the main rooms.
const courtyardClip=[new T.Plane(new T.Vector3(1,0,0),-54.5)]
const lowerClip=[new T.Plane(new T.Vector3(0,-1,0),8.4)]
const westClip=[new T.Plane(new T.Vector3(-1,0,0),44.11)]
let galleryShadowPending=false
function drawLayer(scene,final,planes){
 // The first hall bake may have skipped the hidden public gallery.
 // Include its casters once when it first appears, even off camera.
 let hiddenCasters
 if(scene===hall){
  if(galleryShadowPending&&publicGallery.visible){
   daylight.shadow.needsUpdate=true
   hiddenCasters=[]
   hall.traverse(mesh=>{
    if(mesh.isInstancedMesh&&mesh.userData.tower===false&&mesh.frustumCulled&&mesh.castShadow&&!mesh.visible){
     hiddenCasters.push(mesh)
     mesh.visible=true
    }
   })
  }
  if(daylight.shadow.needsUpdate)galleryShadowPending=!publicGallery.visible
 }
 contactPass?.setFinalLayer(final)
 const previous=R.clippingPlanes
 if(planes)R.clippingPlanes=planes
 if(scene!==out&&(scene!==hall||!daylight.shadow.needsUpdate)){
  cullRoom(C,scene,planes?.[0])
 }
 // Use the final projection for this layer. Poses are absolute in tm:
 // on re-entry a walker resumes at the current phase before the first draw.
 if(movingRoots.get(scene).length){
  C.updateMatrixWorld()
  actorMatrix.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)
  actorView.setFromProjectionMatrix(actorMatrix)
 }
 for(const root of movingRoots.get(scene)){
  if(bodyPose.get(root)?.(tm)===false)continue
  root.updateMatrixWorld(true)
 }
 R.render(scene,C)
 // Restore the visibility flags belonging to cullRoom's cached projection.
 if(hiddenCasters)for(const mesh of hiddenCasters)mesh.visible=false
 if(planes)R.clippingPlanes=previous
}
const walkNear=C.near
const updateOutdoorRounds=(()=>{
 const levels=[],instance=new T.Matrix4()
 for(const mesh of out.children){
  const full=mesh.geometry,level=outdoorRoundLevels.get(full)
  if(!level||!mesh.isInstancedMesh||mesh.material.transparent||mesh.count*full.index.count/3<3000)continue
  // Bound the entire draw, including transformed tower batches. Freeze the
  // original local bounds before any swaps; only the distance box is world-space.
  mesh.computeBoundingSphere()
  mesh.computeBoundingBox()
  mesh.updateMatrix()
  const bounds=mesh.boundingBox.clone().applyMatrix4(mesh.matrix)
  let scale=0
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,instance)
   scale=Math.max(scale,instance.getMaxScaleOnAxis())
  }
  levels.push({mesh,full,far:level.far,bounds,error:level.error*scale*mesh.matrix.getMaxScaleOnAxis()})
 }
 return p=>{
  // Focal length in drawing-buffer pixels, including perspective stretch
  // at the screen corners. Hysteresis keeps both thresholds below a pixel.
  const e=C.projectionMatrix.elements
  const pixels=canvas.height*.5*e[5]*(1+1/(e[0]*e[0])+1/(e[5]*e[5]))
  for(const {mesh,full,far,bounds,error} of levels){
   const budget=mesh.geometry===full ? .65 : .8
   mesh.geometry=sun.shadow.needsUpdate||bounds.distanceToPoint(p)*budget<=error*pixels?full:far
  }
 }
})()
const raisedSeams=out.children.filter(o=>o.geometry===seamBox)
const roofSeams=out.children.filter(o=>o.geometry===palaceSeam)
for(const mesh of roofSeams){
 mesh.computeBoundingBox()
 // The sheet already carries the seam shadow. At distance, tiny raised
 // ribs break up into a dotted line instead of a continuous metal fold.
 mesh.castShadow=false
}
// Change the relief on whole static batches, keeping their original culling bounds.
const maskBatches=out.children.filter(o=>o.material===maskStone).map(mesh=>{
 const full=mesh.geometry,far=distantMasks[masks.indexOf(full)]
 mesh.computeBoundingSphere()
 mesh.computeBoundingBox()
 return {mesh,full,far}
})
// Only direct flush() batches are fixed outdoors. The moving court leaf
// has its own group; walkers and loaded models are independent as well.
const exteriorBatches=out.children
 .filter(mesh=>mesh.isInstancedMesh&&typeof mesh.userData.tower==='boolean')
 .map(mesh=>({mesh,geometry:null,box:new T.Box3()}))
const exteriorFrustum=new T.Frustum(),exteriorProjection=new T.Matrix4()
const exteriorInstance=new T.Matrix4(),exteriorPart=new T.Box3(),hiddenExterior=[]
function boundExterior(batch){
 const {mesh,box}=batch,{geometry}=mesh
 // Bound the active relief without changing mesh.boundingBox: its original
 // full-detail bounds control the near/far transition.
 if(!geometry.boundingBox)geometry.computeBoundingBox()
 box.makeEmpty()
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,exteriorInstance)
  box.union(exteriorPart.copy(geometry.boundingBox).applyMatrix4(exteriorInstance))
 }
 box.applyMatrix4(mesh.matrixWorld).expandByScalar(.01)
 batch.geometry=geometry
}
// Three has updated world matrices here, for both full and sliced views.
// Off-camera casters must participate on the initial bake and any rebake.
out.onBeforeRender=(renderer,_scene,camera)=>{
 if(sun.shadow.needsUpdate||sun.shadow.autoUpdate)return
 exteriorProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 exteriorFrustum.setFromProjectionMatrix(exteriorProjection)
 for(const batch of exteriorBatches){
  const {mesh}=batch
  if(!mesh.visible||!mesh.frustumCulled)continue
  if(batch.geometry!==mesh.geometry)boundExterior(batch)
  if(exteriorFrustum.intersectsBox(batch.box)&&
     (mesh.material.isShaderMaterial||!clipped(batch.box,renderer.clippingPlanes[0])))continue
  mesh.visible=false
  hiddenExterior.push(mesh)
 }
}
out.onAfterRender=()=>{
 for(const mesh of hiddenExterior)mesh.visible=true
 hiddenExterior.length=0
}
function render(p){
location(p)
if(mode==='red'){
 publicGallery.visible=false
 R.clear()
 drawLayer(redHall,true)
 return
}
updateOutdoorRounds(p)
// Keep the original shadow bake. Use the nearest edge of each batch, with
// a 2 m overlap so a small camera movement cannot toggle detail repeatedly.
for(const {mesh,full,far} of maskBatches){
 const limit=mesh.geometry===full?24:22
 mesh.geometry=sun.shadow.needsUpdate||mesh.boundingBox.distanceToPoint(p)<limit?full:far
}
// Open from either approach, including a fast wheel or map arrival.
const proximity=Math.hypot(p.x,p.z-courtLeaf.position.z)
const angle=P/2-1.48*T.MathUtils.smoothstep(proximity,4.6,12)
if(courtLeaf.rotation.y!==angle){
 courtLeaf.rotation.y=angle
 courtLeaf.updateMatrixWorld(true)
}
// At 300 m, near=.095 gives ~56 mm per 24-bit depth step. Above the
// 104 m spire, fit even the near-plane corners inside the free headroom.
let near=walkNear
if(C.position.y>110){
 const e=C.projectionMatrix.elements
 const corner=Math.hypot(1,1/e[0],1/e[5])
 near=Math.max(walkNear,Math.min(48,(C.position.y-110)/corner))
}
if(near!==C.near){
 C.near=near
 C.updateProjectionMatrix()
 // The mansard sheets already carry mipmapped seams under the raised ribs.
 for(const mesh of raisedSeams)mesh.visible=near===walkNear
}
R.clear()
const seamRange=.034*canvas.height*.5*C.projectionMatrix.elements[5]
for(const mesh of roofSeams)
 mesh.visible=near===walkNear&&mesh.boundingBox.distanceToPoint(p)<seamRange*(mesh.visible?2.1:1.8)

const {x,z}=p
// The gallery and the visitor stairs overlap the upper hall in plan.
const chamber=upper&&!stair&&z< -60
publicGallery.visible=!!visitorLayer||chamber
// The chamber opens only through the rear wall. If every corner ray goes
// away from that wall, no other room is in view, even on a wide screen.
if(chamber&&z< -63.2){
 C.updateMatrix()
 const m=C.matrix.elements,e=C.projectionMatrix.elements
 if(m[10]>Math.abs(m[2]/e[0])+Math.abs(m[6]/e[5])){
  drawLayer(hall,true)
  return
 }
}
if(visitorLayer){
 const showHall=visitorLayer==='gallery'||visitorLayer==='link'||visitorLayer==='return'&&z> -31
 if(visitorLayer==='lower'&&z> -29)drawLayer(out,false,courtyardClip)
 if(visitorLayer==='lower'||visitorLayer==='return')drawLayer(ground,false)
 drawLayer(visitor,!showHall)
 if(showHall)drawLayer(hall,true)
 return
}
const outside=mode==='outside'
if(outside){
 const exteriorOnly=x<=53.8||Math.abs(z+18.5)>=24
 drawLayer(out,exteriorOnly)
 if(exteriorOnly)return
}
const foyer=!upper&&!riding&&z> -32&&z< -7&&(!stair||z>=-10)
if(!outside&&foyer)drawLayer(out,false,courtyardClip)
drawLayer(ground,false)
// A narrow view through both stair wells reaches the chamber on the first step.
const showHall=upper||stair||riding||z> -15&&z<=-10&&Math.abs(x-41)<1.5
// From the east vestibule the full visitor stair is visible. Its upper
// flights overlap Vandrehallen; keep the main stair view west of the shaft.
if(!upper&&!stair&&!riding&&x>43.5&&z> -26){
 drawLayer(visitor,false)
 drawLayer(interior,!showHall,westClip)
}else{
 if(foyer)drawLayer(visitor,false,lowerClip)
 drawLayer(interior,!showHall)
}
if(showHall)drawLayer(hall,true)
}

const portraitPrompt = $('portraitPrompt')
const portraitViewer = createPortraitViewer({
  onOpen() {
    clearControls()
    portraitPrompt.hidden = true
  },
  onClose() {
    updatePortraitPrompt()
    focusView()
  }
})

function updatePortraitPrompt() {
  const i = place === 23 && !inputBlocked() ? pmFacing() : -1
  if (portraitPrompt.hidden !== (i < 0)) portraitPrompt.hidden = i < 0
  if (i >= 0) {
    const label = 'Se portræt af ' + pmItems[i].name
    if (portraitPrompt.getAttribute('aria-label') !== label) portraitPrompt.setAttribute('aria-label', label)
  }
}

portraitPrompt.onclick = () => {
  if (portraitPrompt.hidden || inputBlocked()) return
  const i = pmFacing()
  if (i >= 0) portraitViewer.open(pmItems, i, pmCanvas)
}
addEventListener('keydown', e => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== 'f') return
  if (portraitPrompt.hidden || inputBlocked()) return
  e.preventDefault()
  e.stopImmediatePropagation()
  portraitPrompt.click()
}, true)

const updateArtView = (() => {
  document.body.insertAdjacentHTML('beforeend', `
    <style>
      #artPrompt{position:fixed;z-index:3;left:50%;transform:translateX(-50%);bottom:95px;height:44px;background:#17232de6;border:1px solid #fff5;box-shadow:0 3px 14px #0003;white-space:nowrap}
      #artPrompt:hover{background:#942032}
      body.hide #artPrompt{display:none}
      @media(max-width:500px){#artPrompt{bottom:122px}}
      #artViewer{background:#11191f;color:#fffaf0;border:1px solid #fff3;border-radius:16px;padding:12px;width:min(96vw,1150px);height:94dvh;user-select:text}
      #artViewer[open]{display:grid;grid-template-rows:auto minmax(100px,1fr) auto;gap:10px}
      #artViewer::backdrop{background:#080e15dc}
      #artViewer div{display:flex;align-items:center;justify-content:space-between;gap:8px}
      #artViewer button{border:1px solid #fff4;height:42px}
      #artViewer canvas{position:static;inset:auto;width:100%;height:100%;object-fit:contain;display:block}
      #artViewer section{text-align:center;font:13px/1.5 Arial;color:#cbd2d8}
      #artViewer h2{font:normal clamp(19px,2.4vw,28px)/1.2 Georgia;margin:0 0 6px;color:#fffaf0}
      #artViewer a,#artViewer span{color:#ecd3a4}
      #artViewer span{padding-left:8px;font-size:15px}
    </style>
    <button id="artPrompt" hidden aria-haspopup="dialog" aria-keyshortcuts="F">Se maleri <kbd>F</kbd></button>
    <dialog id="artViewer" aria-labelledby="artTitle" aria-describedby="artBy artCredit">
      <div><span id="artBy"></span><button autofocus>Luk <kbd>Esc</kbd></button></div>
      <canvas role="img"></canvas>
      <section><h2 lang="da" id="artTitle"></h2>
      <p id="artCredit" style="margin:0">Landskab skabt i browseren</p></section>
    </dialog>`)
  const prompt = document.getElementById('artPrompt')
  const viewer = document.getElementById('artViewer')
  const image = viewer.querySelector('canvas')
  const direction = C.position.clone()
  let selected = -1

  function updateArtView() {
    const {x,y,z} = C.position
    const dx = 44.93-x, dy = 11.74-y
    let next = -1, best = .85
    if (!viewer.open && $('atlas').hidden && mode==='inside' && upper && !stair && !riding && dx > 0 && dx <= 3.2 && Math.abs(dy) <= 3.2) {
      C.getWorldDirection(direction)
      if (direction.x > 0) for (let i=0; i<works.length; i++) {
        const dz = -36+(i-2)*2.52-z
        const distance = Math.hypot(dx,dy,dz)
        if (distance > 3.2) continue
        const alignment = (dx*direction.x+dy*direction.y+dz*direction.z)/distance
        if (alignment > best) { best = alignment; next = i }
      }
    }
    if (next === selected) return
    selected = next
    prompt.hidden = next < 0
    if (next >= 0) prompt.setAttribute('aria-label','Se maleri: '+works[next][1])
  }

  function showPainting() {
    if (selected < 0 || viewer.open || !$('atlas').hidden) return
    const [artist,title,year] = works[selected]
    const art = painting(selected)
    image.width = art.width
    image.height = art.height
    image.setAttribute('aria-label',title)
    image.getContext('2d').drawImage(art,0,0)
    viewer.querySelector('h2').textContent = title
    viewer.querySelector('span').textContent = artist+' · '+year
    clearControls()
    viewer.showModal()
    updateArtView()
  }
  prompt.onclick = showPainting
  viewer.querySelector('button').onclick = () => viewer.close()
  viewer.onclose = () => { updateArtView(); focusView() }
  window.addEventListener('keydown', e => {
    if (viewer.open) {
      e.stopImmediatePropagation()
      if (e.key === 'Escape') { e.preventDefault(); viewer.close() }
      return
    }
    if (selected >= 0 && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      showPainting()
    }
  }, true)
  return updateArtView
})();

;const updateAudio = (() => {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return () => {}
  const button = document.createElement('button'), style = document.createElement('style')
  style.textContent = `
    #walk-sound{position:fixed;right:26px;bottom:26px;z-index:2;width:46px;height:46px;
      justify-content:center;padding:0;border:1px solid #fff4;background:#17232dc9;
      box-shadow:0 3px 14px #0002;backdrop-filter:blur(14px)}
    #walk-sound:hover{background:#17232def}
    body.hide #walk-sound{display:none}
    @media(max-width:740px){#walk-sound{right:14px;bottom:24px}}`
  document.head.append(style)
  button.id = 'walk-sound'
  button.type = 'button'
  button.setAttribute('aria-label','Lyd')
  document.body.append(button)

  let ctx, master, noise, enabled = false, muteAt = 0
  let rumble, air, breeze, water, nextLap = 0
  let prevX, prevZ, prevWalk, stride, lastStep, foot = 1
  const voices = new Set()
  const vary = (lo, hi) => lo + Math.random() * (hi - lo)
  const smooth = T.MathUtils.smoothstep

  function gain(level, destination) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(destination)
    return node
  }

  function band(hz, pan, destination) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    if (ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      filter.connect(stereo).connect(destination)
    } else filter.connect(destination)
    return filter
  }

  // Random slices from one unpitched excitation buffer. No looping sources.
  function play(destination, time, duration) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.connect(destination)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start(time, vary(0, noise.duration - duration), duration)
  }

  // Overlap independent swells at roughly equal power. Only three persistent
  // filters; the moving listener controls their levels, not the carrier.
  const swell = new Float32Array([0,.38,.71,.92,1,.92,.71,.38,0])
  function bed(hz, pan, half) {
    const volume = gain(0, master), input = band(hz, pan, volume)
    let next = -1, target = -1
    return (time, level, reset) => {
      if (reset || Math.abs(target - level) > .0001) {
        target = level
        volume.gain.setTargetAtTime(level, time, reset ? .03 : .14)
      }
      if (reset || time >= next) {
        if (reset) {
          const first = gain(1, input)
          first.gain.setValueCurveAtTime(swell.subarray(4), time, half)
          play(first, time, half)
        }
        const fade = gain(0, input)
        fade.gain.setValueCurveAtTime(swell, time, 2 * half)
        play(fade, time, 2 * half)
        next = time + half
      }
    }
  }

  function init() {
    ctx = new Audio()
    master = gain(0, ctx.destination)
    noise = ctx.createBuffer(1, 7 * 24000, 24000)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    rumble = bed(148, 0, 2.79)
    air = bed(630, -.32, 2.21)
    breeze = bed(2350, .37, 1.67)
    water = gain(0, master)
  }

  function silence() {
    muteAt = 0
    for (const voice of voices) voice.stop()
    voices.clear()
    ctx.suspend()
  }

  function sync() {
    button.setAttribute('aria-pressed', String(enabled))
    button.title = enabled ? 'Slå lyden fra' : 'Slå lyden til'
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/>
      <path d="${enabled ? 'M15.5 9a4 4 0 0 1 0 6M18 5.5a8.5 8.5 0 0 1 0 13' : 'M16 10l5 5m0-5-5 5'}"/></svg>`
    if (!ctx) return
    const time = ctx.currentTime
    if (enabled && !document.hidden) {
      if (!muteAt) prevWalk = undefined
      muteAt = 0
      lastStep = -1
      nextLap = time
      ctx.resume()
      master.gain.setTargetAtTime(.64, time, .009)
    } else {
      master.gain.setTargetAtTime(0, time, .003)
      // Let the existing render tick finish the short de-click fade.
      if (document.hidden || ctx.state !== 'running') silence()
      else muteAt = time + .018
    }
  }
  button.addEventListener('click', () => {
    if (!ctx) init()
    enabled = !enabled
    sync()
  })
  document.addEventListener('visibilitychange', sync)
  sync()

  function pulse(bus, time, hz, level, attack, duration, pan) {
    const env = gain(0, bus)
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(level, time + attack)
    env.gain.exponentialRampToValueAtTime(.00001, time + duration)
    play(band(hz, pan, env), time, duration)
  }

  // Kongeporten (including its two flagged aisles) and the bridge pavilions.
  function vault(x, z) {
    const gate = smooth(6.6 - Math.abs(x), 0, 2) * smooth(Math.min(z+78.5, -42-z), -3, 6)
    const arch = smooth(3 - Math.abs(Math.abs(x)-11), 0, 1.5) * smooth(Math.min(z-182, 196-z), -1, 3)
    return Math.max(gate, .83 * arch)
  }

  let wet = -1
  function ambience(time, x, z, outside, stone, carpet, reset) {
    // Bleed a little street air through the east doorway on both sides.
    const door = Math.hypot(x-54.5, z+18.5)
    const open = outside ? .5 + .5*smooth(door, 0, 4)
      : !upper && !visitorLayer ? .5 * (1-smooth(door, 0, 7)) : 0
    const road = smooth(-z, 85, 140)
    const room = carpet ? .74 : 1
    rumble(time, .032*room + open*(.031 + .026*road - .019*stone), reset)
    air(time, .008*room + open*(.011 - .009*stone), reset)
    breeze(time, .0008 + open*.006*(1-.89*stone), reset)

    // The bridge spans z=198..224. Sound comes from either open side,
    // biased towards the nearer rail; the far quay at -152.5 is more distant.
    const south = z > 0
    const d = south ? Math.max(0, Math.abs(z-211)-13) : Math.max(0, z+152.5)
    const proximity = outside ? (1-smooth(d, 0, 31)) * (1-.7*stone) : 0
    if (reset || Math.abs(wet-proximity) > .005) {
      wet = proximity
      water.gain.setTargetAtTime(wet, time, .12)
    }
    if (proximity < .015 || time < nextLap) return
    const dx = south ? (Math.random() < .5+x*.06 ? 7 : -7) - x : vary(-12, 12)
    const dz = south ? T.MathUtils.clamp(211-z, -d, d) : -d
    const pan = .73 * (dx*Math.cos(yaw) - dz*Math.sin(yaw)) / Math.max(1, Math.hypot(dx,dz))
    const wash = vary(.48, 1)
    pulse(water, time, vary(330,580), .051*wash, .12, 1.55, pan)
    pulse(water, time+vary(.04,.21), vary(1150,2100), .017*wash, .048, .91, pan)
    nextLap = time + vary(.32, 1.27)
  }

  function onSteps(x, z, outside) {
    if (outside) return x>56.5 && x<63.5 && height(C.position)>0
    if (stair) {
      const run = Math.abs(z+18.5)-8.5
      return run<3 || run>5
    }
    if (visitorLayer==='link') return z< -31.5 && z> -33.5
    if (visitorLayer==='gallery') return z< -58.5
    return !!visitorLayer && x<50 && z< -30 && z> -41
  }

  function footfall(time, x, z, outside, stone, carpet, steps) {
    const timber = outside ? Math.abs(x)<2.23 && z> -78.5 && z< -42
      : !visitorLayer && (upper ? z>24 : z< -61.6 || x>45 && z> -11.5)
    const sand = outside && z>74 && Math.abs(x)<(z<98 ? 35 : 37.7)
      && (x/37.7)**2 + (Math.max(0,z-149)/15)**2 < 1
    const pitch = vary(.91, 1.09), weight = vary(.88, 1.09)
    const pan = (foot = -foot) * .12
    const heel = carpet ? 119 : steps ? 237 : timber ? 172 : sand ? 132 : 193
    const contact = carpet ? .41 : sand ? .62 : steps ? 1.11 : 1
    // Weight transfer: low heel, a harder edge, then the sole rolling off.
    pulse(master, time, heel*pitch, .39*weight*contact, carpet ? .014 : .004, .225, pan)
    pulse(master, time+.003, (timber ? 795 : 1490)*pitch,
      (carpet ? .008 : sand ? .014 : .06)*weight, .002, steps ? .078 : .12, pan)
    pulse(master, time+vary(.043,.085), (carpet ? 495 : sand ? 1890 : 940)*pitch,
      (carpet ? .024 : sand ? .047 : .059)*weight, sand ? .035 : .011, sand ? .38 : .19, pan)
    // Diffuse, decorrelated returns rather than a repeating delayed footstep.
    const reflection = outside ? stone : carpet ? .12 : timber ? .44 : .72
    if (reflection > .15) {
      pulse(master, time+vary(.017,.029), 710*pitch, .047*reflection, .009, .23, -pan*4)
      pulse(master, time+vary(.036,.054), 365*pitch, .064*reflection, .021, .44+.36*stone, pan*3)
    }
  }

  return function updateAudio() {
    if (muteAt && ctx.currentTime >= muteAt) silence()
    if (!enabled || document.hidden || ctx.state !== 'running') return
    const {x,z} = C.position, time = ctx.currentTime, outside = mode==='outside'
    const stone = outside ? vault(x,z) : 0
    const carpet = mode==='red' ? x>2.48 || Math.abs(x)<.9 : mode==='inside' && !stair && !riding &&
      (upper ? z< -62 : Math.abs(x-49)<1.84 && z> -10.62 && z< -7.88)
    ambience(time, x, z, outside, stone, carpet, prevWalk===undefined)

    const distance = Math.hypot(x-prevX, z-prevZ), travel = walk-prevWalk
    prevX = x
    prevZ = z
    prevWalk = walk
    // Integrate actual travel, excluding map/seat changes and lift motion.
    if (!(travel>0 && distance>.0001 && distance<=travel+.001) || riding || waiting || seatView) {
      stride = .5
      return
    }
    const steps = onSteps(x,z,outside)
    stride += distance / (outside ? 2.85 : 1.5) * (steps ? 1.22 : 1)
    if (stride>=1 && time-lastStep>=.255) {
      footfall(time, x, z, outside, stone, carpet, steps)
      lastStep = time
      stride = Math.min(.25, stride-1)
    }
  }
})();

function tick(now){
let dt=Math.min(.09,(now-last)/1000);last=now;tm+=dt
let down=(...k)=>+k.some(v=>keys[v]||pulses[v]>0||padHeld(v))
yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*1.55
pitch=T.MathUtils.clamp(pitch+(down('PageUp')-down('PageDown'))*dt,-1.45,1.48)
let f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+stick.forward
let s=down('KeyD')-down('KeyA')+stick.side
let l=Math.hypot(f,s),k=dt*(mode==='outside'?5.8:2.95)*(down('ShiftLeft','ShiftRight')?2.45:1)/Math.max(1,l)
for(let c in pulses)pulses[c]-=dt
if(l)auto=0;if(auto&&dt>0){let delta=T.MathUtils.clamp(auto,-dt*9,dt*9);auto-=delta;f=delta/k;if(Math.abs(auto)<.005)auto=0}
let p=C.position,bx=p.x,bz=p.z,dx=(s*Math.cos(yaw)-f*Math.sin(yaw))*k,dz=(-s*Math.sin(yaw)-f*Math.cos(yaw))*k
let steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.03))
if(waiting&&dz>1e-6)waiting=null
dx/=steps;dz/=steps
for(let i=0;i<steps;i++){
 const x=p.x,z=p.z
 if(dx&&valid(x+dx,z,p))p.x+=dx
 if(dz&&valid(p.x,z+dz,p))p.z+=dz
 const stopped=Math.abs(p.x-x)+Math.abs(p.z-z)<1e-9
 if(stopped&&!slideAlongEdge(p,dx,dz)){
  auto=0
  moveLayer(p)
  break
 }
 moveLayer(p)
}
updateLifts(dt,dz<0);seatControl(p);walk+=Math.hypot(p.x-bx,p.z-bz);p.y=height(p)+(seatView?1.24+.10*seatView.row:1.67)+.018*Math.sin(walk*3.4)
canvas.dataset.position=[p.x,p.z].map(v=>v.toFixed(2)).join(',')
C.rotation.set(pitch,yaw,0,'YXZ')
walkers.forEach(fn=>fn(tm));updateGrundlov();updateArtView();updateAudio()
contactPass?.begin()
render(p)
contactPass?.end()
if(!$('loading').hidden)$('loading').hidden=true
requestAnimationFrame(tick)
}
addEventListener('hashchange',followLink)
followLink()
T.DefaultLoadingManager.onLoad=()=>{sun.shadow.needsUpdate=true}
requestAnimationFrame(tick)
