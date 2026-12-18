import {windowCheek,lightPool,archFinish} from './reading-light.js'
import * as T from 'three'
import {buildWindowBust} from '../assets/sculptures/window-busts.js'

const P=Math.PI

// The side bays at opposite ends of Vandrehallen share the same arch
// profile and threshold. Only the portrait bay has a full mosaic border.
export function buildLandingArches({obj,face},head,plaster,mosaic,mid,post,fullBorder=false){
  const span=head(1.5,1.54,.4,.72,3.02,16)
  for(const a of [-1,1]){
    const u=mid+a*1.9
    obj(span,plaster,u,3.55,post-.36,1,1,1)
    face(0x747565,u,.035,post,2.94,.88,0,-P/2)
    for(const b of [-1,1]){
      face(mosaic,u,.036,post+b*.505,3.12,.15,0,-P/2)
      if(fullBorder)face(mosaic,u+b*1.485,.037,post,.86,.15,P/2,-P/2)
    }
    if(fullBorder)face(mosaic,mid+a*3.55,.036,-8.23,7.02,.148,P/2,-P/2)
  }
}

// The short cross-arms share tall paired recesses. Keep the inscription
// and central portrait on the Landsting side only.
export function buildPairedWindows(geometry,timber,arcade,{mosaic},centre,wall){
  const {paint,face,obj,box}=geometry
  const {edge,oak}=timber
  const {head,lime,panelOak}=arcade
  const reveal=head(1.09,1,.015,1.265,2.96,16)
  const cap=timber.panelFinish(0xa06639,.28)
  const vault=archFinish(reveal,lime,1.265,true)
  const sky=courtView(paint,centre)
  const sash=new T.MeshStandardMaterial({color:0xe1e7e7,emissive:0x788898,roughness:.6})
  for(const a of [-1,1]){
    const u=centre+1.99*a,v=-12.386
    wall(centre+3.525*a,-12.272,.89)
    casement(u)
    buildWindowBust(geometry,u,v,a,centre>0)
  }

  function casement(u){
    obj(reveal,vault,u,3.61,-13.265,1,1,1)
    box(lime,u,2.325,-13.317,2.21,4.65,.105)
    box(panelOak,u,.55,-13.198,2.15,1.04,.158)
    for(const b of [-1,1]){
      const x=u+1.09*b
      // Keep the backs at -13.26. Step the returns past the wall finish
      // so the plaster, oak and cap never share a room-facing plane.
      windowCheek(geometry,lime,x,1.82,-12.625,.042,3.64,1.27)
      box(panelOak,x,.56,-12.615,.099,1.07,1.29)
      box(timber.walnut,x,1.048,-12.61,.116,.019,1.297)
      box(cap,x,1.093,-12.61,.123,.071,1.3)
      box(oak,u+.906*b,2.55,-13.15,.09,3.14,.161)
      box(panelOak,u+.52*b,.534,-13.095,.94,.717,.061)
      face(mosaic,x-.137*b,.036,-12.54,.999,.122,P/2,-P/2)
    }
    face(sky,u,2.57,-13.24,1.795,3.025)
    lightPool(geometry,u,.041,-10.9,2.85,4.62,0,-P/2)
    glazedSash(box,sash,u)
    box(oak,u,4.107,-13.169,1.91,.096,.198)
    box(edge,u,1.005,-13.12,2.102,.023,.24)
    box(cap,u,1.058,-13.116,2.106,.084,.267)
  }
}

// The recesses are closed against the exterior shell. Project the eye ray
// through both sashes onto one distant elevation, so the roof and the far
// window axes shift together behind the fixed joinery. The court depth and
// bay pitch are pictorial estimates, not dimensions of the outside model.
function courtView(paint,centre){
  const map=paint(768,512,c=>courtElevation(c,centre<0))
  map.wrapS=T.RepeatWrapping
  const view=new T.MeshBasicMaterial({map,toneMapped:false})
  view.onBeforeCompile=shader=>{
    shader.uniforms.armCentre={value:centre}
    shader.vertexShader='uniform float armCentre;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 sight=mvPosition.xyz*mat3(viewMatrix)*mat3(modelMatrix);
      vec2 pane=(instanceMatrix*vec4(position,1.)).xy-vec2(armCentre,1.7);
      vec2 beyond=pane+sight.xy*(14./max(.1,-sight.z));
      vMapUv=vec2(.5,.375)+beyond/vec2(24.,16.);
    `)
  }
  return view
}

function courtElevation(c,chamber){
  const eaves=chamber?249:274,ridge=eaves-73
  const sky=c.createLinearGradient(0,0,0,ridge)
  sky.addColorStop(0,'#deeffd');sky.addColorStop(1,'#fafcff')
  c.fillStyle=sky;c.fillRect(0,0,768,512)
  c.fillStyle='#cedfea';c.fillRect(0,ridge,768,73)
  c.fillStyle='#b8ccda'
  for(let x=-16;x<768;x+=16){
    c.beginPath();c.moveTo(x,ridge);c.lineTo(x+2,ridge)
    c.lineTo(x+14,eaves);c.lineTo(x+12,eaves);c.fill()
  }
  // The return behind the chamber arm has a brick gable across the roof.
  c.beginPath();c.rect(0,eaves,768,512-eaves)
  if(chamber){
    c.moveTo(446,eaves);c.lineTo(532,ridge-11);c.lineTo(618,eaves)
  }
  c.save();c.clip()
  c.fillStyle=chamber?'#d8c8c9':'#d7d1d1';c.fillRect(0,0,768,512)
  brickCourses(c)
  c.restore()
  c.fillStyle='#a5b6c8';c.fillRect(0,eaves,768,7)
  c.fillStyle='#e3eaf1';c.fillRect(0,eaves+7,768,5)
  for(let x=36;x<768;x+=96){
    for(let y=eaves+24;y<512;y+=89)farWindow(c,x,y)
  }
  if(chamber)farWindow(c,516,ridge+14)
}

function brickCourses(c){
  let seed=572
  for(let j=40;j<128;j++)for(let i=-1;i<64;i++){
    seed=seed*16807%2147483647
    c.fillStyle=['#ffffff30','#eef6ff54','#a699ae24'][seed%3]
    c.fillRect(i*12+j%2*6,j*4,11,3)
  }
}

function farWindow(c,x,y){
  c.fillStyle='#abb9ca';c.fillRect(x-3,y-3,38,57)
  c.fillStyle='#eef7fa';c.fillRect(x,y,32,55);c.fillRect(x-5,y+54,42,4)
  c.fillStyle='#9dafc3'
  for(const u of [2,17])for(let i=0;i<4;i++)c.fillRect(x+u,y+2+i*13,13,11)
}

// Pale painted meeting rails and fine putty bars inside the oak lining.
// Keep the broad central cross opaque; bring its face forward of the bars.
function glazedSash(box,sash,u){
  for(const a of [-1,1]){
    box(sash,u+a*.837,2.57,-13.183,.06,3.04,.086)
    box(sash,u+a*.435,2.57,-13.208,.028,3.02,.054)
    box(sash,u,2.57+a*1.477,-13.177,1.68,.082,.084)
  }
  for(const j of [-3,-2,-1,1,2,3])
    box(sash,u,2.57+j*.366,-13.202,1.62,.028,.056)
  box(sash,u,2.57,-13.166,.092,2.91,.094)
  box(sash,u,2.57,-13.159,1.64,.108,.096)
}
