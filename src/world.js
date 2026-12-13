import {bindStick} from './stick.js'
import {landscape} from './art.js'
import {profiles as pmItems} from './profiles.js'
import {portrait as pmPortrait} from './portrait.js'
import {createPortraitViewer} from './viewer.js'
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
import {createTimberFinishes} from './chamber/finishes.js'
import {buildHall} from './chamber/hall.js'
import {buildSeating} from './chamber/seating.js'
import {buildSideGalleries} from './chamber/side-galleries.js'
import {buildDais} from './chamber/dais.js'
import {buildDesks} from './chamber/desks.js'
import {buildChamberPendants} from './chamber/pendants.js'
import {buildRearGallery} from './chamber/rear-gallery.js'
import {buildPublicGallery} from './chamber/public-gallery.js'
import {buildGalleryApproach} from './chamber/gallery-approach.js'
import {buildVisitors} from './chamber/visitors.js'
import {createInterior} from './interior/finishes.js'
import {buildNave} from './vandrehallen/nave.js'
import {createBasketLights} from './vandrehallen/pendants.js'
import {buildLandsting} from './interior/landsting.js'
import {buildConstitution} from './vandrehallen/constitution.js'
import {buildNaveDetails} from './vandrehallen/details.js'
import {buildFoyer} from './interior/foyer.js'
import {buildGrandStair} from './interior/grand-stair.js'
import {buildLifts} from './interior/lifts.js'
import {buildSideWing} from './interior/side-wing.js'
import {buildAssembly} from './interior/assembly.js'
import {buildFurniture} from './interior/furniture.js'
import {buildGalleryStair} from './interior/gallery-stair.js'
import {buildRedHall} from './interior/red-hall.js'
import {populateScenes} from './actors/people.js'
import {createWalkMap} from './navigation/map.js'
import {createLayerRenderer} from './render/layers.js'
import {createAudio} from './audio.js'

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

const $=id=>document.getElementById(id)
const walkState={
  get mode(){return mode},
  get upper(){return upper},
  get stair(){return stair},
  get riding(){return riding},
  get waiting(){return waiting},
  get yaw(){return yaw},
  get walk(){return walk},
  get visitorLayer(){return visitorLayer},
  get seatView(){return seatView},
  get tm(){return tm}
}

const geometry=createGeometry({mobile,painting,out})
const {paint,sun}=geometry
buildPaving(geometry,{out})
const facades=buildPalace(geometry,{out})
const {footway}=facades
buildSlotspladsenFront(geometry,facades,{out})
buildTower(geometry,facades,{out})
const {obstacles,movingObstacles,block,courtLeaf}=buildKongeporten(geometry,facades,{out})
buildChristianIX(geometry,facades,{out,block,addHerd})
buildCycles(geometry,{out,block})
const {turnX,turnZ}=buildArcades(geometry,facades,{block})
buildPaddocks(geometry,{mobile,block})
function addHerd(source){
  populateHerd(source,geometry,actors,walkState,{C,out,movingObstacles})
}
const lime=createLimes(geometry,{block})
buildPavilions(geometry,facades,{block,turnX,turnZ})
buildSlotspladsen(geometry,{block,lime})
buildWestCourt(geometry,facades,{block})
buildMarmorbroen(geometry,facades,{C,out,block})
buildMainEntrance(geometry,facades,{out,block})
buildRigsdagsgaarden(geometry,facades,{out,block})
buildParking(geometry,{out,block})

const timber=createTimberFinishes(geometry,{hall})
const {daylight,glass}=buildHall(geometry,timber,{mobile,hall})
const {memberBounds,seats,seatProfile,memberScale}=buildSeating(geometry,timber)
const balconyCarving=buildSideGalleries(geometry,timber)
buildDais(geometry,timber,{balconyCarving})
buildDesks(geometry,timber,{seats,seatProfile,memberScale})
buildChamberPendants(geometry,{hall})
buildRearGallery(geometry,timber,{hall,balconyCarving})
const publicGallery=buildPublicGallery(geometry,timber,{hall,balconyCarving})
const {visitorStone,visitorBay,visitorPaving}=buildGalleryApproach(geometry,timber,{glass,publicGallery})
buildVisitors(geometry,timber,{publicGallery})

const rooms=createInterior(geometry,timber)
const {guardPier,hearthPier,portalZ}=rooms
const basket=createBasketLights(geometry)
const {windowPlaces,windowResponds,revealFront}=buildNave(geometry,timber,rooms,{pmFrames,pmPrints,basket})
const {windowFloor,wellPlaster,windowReturn}=buildLandsting(geometry,timber,rooms)
const updateGrundlov=buildConstitution(geometry,timber,rooms,walkState,{C,$,focusView,clearControls})
buildNaveDetails(geometry,timber,rooms,{works,windowResponds,revealFront})

const ground=buildFoyer(geometry,timber,rooms)
buildGrandStair(geometry,timber,rooms)
const {lifts,liftX,liftFront}=buildLifts(geometry,timber,rooms,{ground})
let upper=false,stair=false,riding=null,liftAction=null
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
buildSideWing(geometry,{ground})
buildAssembly(geometry,timber,{windowFloor,wellPlaster,windowReturn,ground})
buildFurniture(geometry,timber,{ground})
const visitor=buildGalleryStair(geometry,timber,rooms,{glass,visitorStone,visitorBay,visitorPaving})
const redHall=buildRedHall(geometry)
const actors=populateScenes(geometry,rooms,{out,hall,pmPreview,ground,lifts,visitor,redHall})
const {walkers}=actors
let keys={},yaw=0,pitch=0,drag=null,tm=0,last=0,walk=0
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
const {walkPlans,walkLayer,drawWalkMap}=createWalkMap(rooms,walkState,{$})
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
const {contactPass,render}=createLayerRenderer(geometry,facades,rooms,actors,walkState,{R,canvas,C,out,hall,courtLeaf,daylight,publicGallery,ground,lifts,visitor,redHall,location})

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
const updateAudio=createAudio(walkState,{C,height})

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
