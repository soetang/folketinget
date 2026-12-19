import {outerE,outerW,innerW,foyerAxis} from './exterior/palace-plan.js'
import {buildStables} from './ridebanen/stables.js'
import {stableStop} from './ridebanen/stable-plan.js'
import {gateOpen,gateSill} from './navigation/gate-route.js'
import {lowerSill,upperSill,lobbyEntry,lobbyStairOpen,lobbyExit,lobbyStairHeight} from './navigation/lobby-route.js'
import {boxSeats} from './chamber/box-seats.js'
import {boxFloor,boxOpen,entry as atBoxStair,leavingStair} from './navigation/box-route.js'
import {chamberSession,speakerRise} from './chamber/session.js'
import {atQueenHead,queenHead} from './royal/queen-route.js'
import {createRoyalWing,royalStops,atRoyalGate,royalHeight} from './royal/wing.js'
import {castingFinishes} from './render/bronze.js'
import {groundFloor} from './navigation/assembly.js'
import {stairFoot,stairRun,stairHeight,outdoorHeight} from './navigation/elevation.js'
import {roomClearances} from './navigation/furniture.js'
import {visitorValid,visitorDestination,visitorFloor} from './navigation/visitors.js'
import {walkableAreas,railBarrier} from './navigation/walkable.js'
import {bindControls} from './navigation/controls.js'
import {landscape} from './assets/paintings/gallery-landscapes.js'
import {profiles as pmItems} from './assets/portraits/profiles.js'
import {portrait as pmPortrait} from './assets/portraits/portrait.js'
import {createPortraitViewer} from './viewer.js'
import * as T from 'three'
import {createGeometry} from './render/geometry.js'
import {buildPaving} from './exterior/paving.js'
import {buildPalace} from './exterior/palace.js'
import {buildSlotspladsenFront} from './exterior/slotspladsen-front.js'
import {buildTower} from './exterior/tower.js'
import {buildKongeporten} from './exterior/kongeporten.js'
import {buildChristianIX} from './assets/sculptures/christian-ix.js'
import {buildCycles} from './exterior/cycles.js'
import {buildArcades} from './ridebanen/arcades.js'
import {buildHedges} from './ridebanen/hedges.js'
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
import {createLandscapeGallery} from './vandrehallen/landscapes.js'
import {landstingLeaves} from './vandrehallen/portrait-bay.js'
import {buildNave} from './vandrehallen/nave.js'
import {createBasketLights} from './vandrehallen/pendants.js'
import {buildLandsting} from './interior/landsting.js'
import {buildConstitution,lawCase} from './vandrehallen/constitution.js'
import {buildNaveDetails} from './vandrehallen/details.js'
import {buildSnapstinget} from './interior/snapstinget.js'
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
import {redX,redZ,redYaw,redFloor,redDoorX,redValid} from './navigation/red-route.js'
import {createLayerRenderer} from './render/layers.js'
import {createAudio} from './audio.js'

const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<768
const paintings=new Map()
function painting(i){
 if(!paintings.has(i))paintings.set(i,landscape(i))
 return paintings.get(i)
}
const R=new T.WebGLRenderer({antialias:true}),canvas=R.domElement,C=new T.PerspectiveCamera(54,1,.095,460),out=new T.Scene(),hall=new T.Scene(),P=Math.PI
document.body.append(canvas)
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.04;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
C.rotation.order='YXZ'

// Between the two windows, facing the newest portrait from the bay.
const pmStop=[50.25,19.9,-P/2,.24]
const pmFrames=[],pmDirection=new T.Vector3(),pmCache=new Map()
function pmCanvas(i){
 const image=pmCache.get(i)??pmPortrait(pmItems[i])
 pmCache.delete(i)
 pmCache.set(i,image)
 if(pmCache.size>3)pmCache.delete(pmCache.keys().next().value)
 return image
}

// Clip the picking segment against the solid supports at eye level.
// Only called after a candidate frame is hit, including grazing shots
// around the return to the stair. Coordinates here are in world metres.
const pmSupports=[
 [36.602,15.55,.13,.36], // return to the hall beside Nyrup
 [45.3,19.9,.36,.36],[45.3,23.6,.36,.26],[45.3,16.1,.36,.36],
 [45.59,14.89,.06,.89],[41,15.5,.31,.31],
 ...landstingLeaves.map(({x,z,r})=>[x,z,.051,.545,r])
]
function pmObstructed(x,z,ray,t){
 for(const [u,v,w,d,r=0] of pmSupports){
  // Test in the support's axes so a grazing look past a splayed leaf
  // can still reach the portrait beside it.
  const c=Math.cos(r),s=Math.sin(r),dx=u-x,dz=v-z
  const side=c*dx-s*dz,along=s*dx+c*dz
  const a=c*ray.x-s*ray.z,b=s*ray.x+c*ray.z
  const x0=(side-w)/a,x1=(side+w)/a,z0=(along-d)/b,z1=(along+d)/b
  const near=Math.max(0,Math.min(x0,x1),Math.min(z0,z1))
  if(near<Math.min(t,Math.max(x0,x1),Math.max(z0,z1)))return true
 }
 return false
}
// Intersect the actual frame plane, including its label. A centre
// distance alone can prefer the wrong neighbour at a shallow angle.
function pmHit(f,ray,limit){
 const {x,y,z}=C.position
 const approach=-ray.x*f.nx-ray.z*f.nz
 if(approach<.28)return 0
 const dx=x-f.x,dz=z-f.z
 const t=(dx*f.nx+dz*f.nz)/approach
 if(t<=0||t>limit)return 0
 const h=y+t*ray.y-8.4
 const offset=(dx+t*ray.x)*f.nz-(dz+t*ray.z)*f.nx
 if(h<1.48||h>f.top+.045||Math.abs(offset)>f.width/2+.055)return 0
 return pmObstructed(x,z,ray,t)?0:t
}
function pmFacing(){
 const {y,z}=C.position
 if(z<=14||z>=24||y<9.5||y>11)return -1
 const ray=C.getWorldDirection(pmDirection)
 let best=3.8,selected=-1
 for(const f of pmFrames){
  const t=pmHit(f,ray,best)
  if(!t)continue
  best=t;selected=f.i
 }
 return selected
}

// The long sightline from the chamber catches the far window row,
// the adjacent study and the ends of the bay. Include them in the
// initial material, even for direct arrivals. The remaining studies
// are painted one per tick on approach, in the same single draw.
// Full-size studies are only retained in the three-entry inspection cache.
const visibleFromHall=i=>i<3||i>=11
let pmQueue,pmStart
function queuePortraits(x,z){
 const ray=C.getWorldDirection(pmDirection)
 const score=f=>((f.x-x)*ray.x+(f.z-z)*ray.z)/Math.hypot(f.x-x,f.z-z)
 pmQueue=pmFrames.filter(f=>!visibleFromHall(f.i)).sort((a,b)=>score(b)-score(a))
 // The end walls are already painted if the visitor turns in place.
 if(Math.abs(ray.x)>Math.abs(ray.z))pmStart={ray:ray.clone(),walk}
}

function portraitAtlas(paint){
 const atlas=paint(1024,1536,c=>{
  c.fillStyle='#594435';c.fillRect(0,0,1024,1536)
  c.textAlign='center'
  for(const [i,p] of pmItems.entries()){
   c.save();c.translate(i%4*256+128,(i>>2)*384+314)
   const metal=c.createLinearGradient(-115,0,115,42)
   for(const [t,col] of [[0,'#664933'],[.37,'#ba915e'],[1,'#88623e']])metal.addColorStop(t,col)
   c.fillStyle=metal;c.fillRect(-127,0,254,68)
   c.fillStyle='#241915'
   if(i<3){
    c.font='bold 23px Georgia, serif';c.fillText(p.name,0,28,228)
    c.font='bold 19px Arial, sans-serif';c.fillText(p.years,0,52,224)
   }else{
    c.font='bold 34px Georgia, serif';c.fillText(p.name,0,46,228)
   }
   c.restore()
  }
  for(let i=0;i<pmItems.length;i++)if(visibleFromHall(i))paintStudy(c,i)
 })
 atlas.anisotropy=4
 return atlas
}
function pmPreview(){
 if(pmQueue?.length===0||mode!=='inside'||!upper)return
 const {x,z}=C.position
 if(z<4||z>32)return
 const first=!pmQueue
 if(first)queuePortraits(x,z)
 // On a turn in place, favour the row entering the view once the ends
 // are covered. Keep the original spread on a moving approach.
 // The change in direction points across the turn, ahead of the eye.
 prioritiseTurn(x,z)
 paintNextPortrait(first)
}
function prioritiseTurn(x,z){
 if(!pmStart||walk!==pmStart.walk)return
 const turn=C.getWorldDirection(pmDirection).sub(pmStart.ray)
 if(Math.hypot(turn.x,turn.z)<.15)return
 const score=f=>((f.x-x)*turn.x+(f.z-z)*turn.z)/Math.hypot(f.x-x,f.z-z)
 pmQueue.sort((a,b)=>score(b)-score(a))
}
function paintNextPortrait(first){
 const {i}=pmQueue.shift()
 paintStudy(pmAtlas.image.getContext('2d'),i)
 if(first||pmQueue.length%4===0)pmAtlas.needsUpdate=true
}
function paintStudy(c,i){
 const person=pmItems[i],study=pmCache.get(i)??pmPortrait(person)
 c.drawImage(study,i%4*256+8,(i>>2)*384+6,240,300)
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
  get seatView(){return seatView||loge.seated},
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
const castings=castingFinishes()
buildChristianIX(geometry,facades,{out,block,addHerd,finishes:castings})
buildCycles(geometry,{out,block})
const {turnX,turnZ}=buildArcades(geometry,facades,{block})
buildPaddocks(geometry,{mobile,block,railBarrier:railBarrier(obstacles)})
function addHerd(source){
  populateHerd(source,geometry,actors,walkState,{C,out,movingObstacles,onStallHorses:stables.populate})
}
const foliage=createLimes(geometry,{block})
buildHedges(geometry,block,foliage)
buildPavilions(geometry,facades,{block,turnX,turnZ})
const museumWater=buildSlotspladsen(geometry,{block,lime:foliage.lime,casting:castings.court})
buildWestCourt(geometry,facades,{block,bronze:castings.court})
buildMarmorbroen(geometry,facades,{C,out,block,museumWater})
buildMainEntrance(geometry,facades,{out,block})
buildRigsdagsgaarden(geometry,facades,{out,block})
buildParking(geometry,{out,block})
const stables=buildStables(geometry,facades,{block,out})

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
const pmAtlas=portraitAtlas(paint)
const pmPrints=new T.MeshBasicMaterial({map:pmAtlas})
const {windowPlaces,windowResponds,revealFront,arcadeFront}=buildNave(geometry,timber,rooms,{pmFrames,pmPrints,basket})
const {windowFloor,wellPlaster,windowReturn}=buildLandsting(geometry,timber,rooms)
const updateGrundlov=buildConstitution(geometry,timber,rooms,walkState,{C,$,focusView,clearControls})
buildNaveDetails(geometry,timber,rooms,{windowResponds,revealFront,arcadeFront})

const ground=buildFoyer(geometry,timber,rooms)
buildSnapstinget(geometry,timber,ground)
buildGrandStair(geometry,timber,rooms)
const paternoster=buildLifts(geometry,timber,rooms,{ground,x:20.1,z:-61,yaw:P})
const lifts=paternoster.lanes.flatMap(lane=>lane.cars)
let upper=false,stair=false,riding=null,actionHandler=null
function useAction(){if(contextLost)return;const action=actionHandler;actionHandler=null;if(action)action()}
let rideTime=0,waiting=null,entryU=0,entryV=0,entryYaw=0,rideHeight=0

function advanceLiftCars(){
 for(const car of lifts){
  const {cabin,idx,dir}=car
  car.height=((tm*.83+idx*3+1.5)%18-4.5)*dir+(dir===1?0:6)
  cabin.position.y=car.height
 }
}

function atLift(distance,side){
 if(stair||mode!=='inside')return false
 return distance>0&&distance<(upper?3.14:3.45)&&Math.abs(side)<2.1
}
function offerLift(p,dx,dz){
 const bank=paternoster
 const distance=bank.out(p.x-bank.x,p.z-bank.z)
 const side=bank.side(p.x-bank.x,p.z-bank.z)
 if(!atLift(distance,side))return ''
 const {u,dir,cars}=bank.lanes[upper?1:0],level=upper?upperSill:lowerSill
 actionHandler=()=>{
  // Allow enough time to walk sideways to the selected cabin.
  const lateral=Math.abs(side-u)
  const lead=lateral<.26?.1:.45+.83*Math.log(lateral/.26)/5
  waiting=cars.filter(c=>(level-c.height)*dir>lead)
   .sort((a,b)=>(b.height-a.height)*dir)[0]
 }
 // Require a deliberate approach, not a slight drift along the front.
 const towards=-bank.out(dx,dz)>Math.abs(bank.side(dx,dz))
 if(towards&&distance<1.35&&Math.abs(side)<1.86)useAction()
 return upper?'Gå frem eller tryk E · Ned til stuen':'Gå frem eller tryk E · Op til Vandrehallen'
}

function boardWhenReady(p,dt){
 // Align parallel to the sill while keeping a walkable route back out.
 const {bank}=waiting
 const u=bank.side(p.x-bank.x,p.z-bank.z),v=bank.out(p.x-bank.x,p.z-bank.z)
 const next=T.MathUtils.damp(u,waiting.u,5,dt)
 const x=bank.worldX(next,v),z=bank.worldZ(next,v)
 if(insideValid(x,z)){p.x=x;p.z=z}
 const diff=((upper?upperSill:lowerSill)-waiting.height)*waiting.dir
 if(diff>=.45||diff<=-.1)return
 // A held stick can still back out until the car arrives.
 clearControls()
 riding=waiting
 waiting=null
 rideTime=tm
 entryU=bank.side(p.x-bank.x,p.z-bank.z)
 entryV=v
 entryYaw=yaw
}

function rideLift(p){
 const elapsed=tm-rideTime
 const board=T.MathUtils.smoothstep(elapsed,0,.91)
 const target=riding.dir===1?upperSill:lowerSill
 const remaining=(target-riding.height)*riding.dir
 const leave=T.MathUtils.smoothstep(.86-remaining,0,.86)
 const lerp=T.MathUtils.lerp
 // Cross the sill squarely before returning to the landing centre.
 const {bank}=riding
 const align=T.MathUtils.smoothstep(elapsed,0,.3)
 const centre=T.MathUtils.smoothstep(leave,.4,1)
 const u=lerp(lerp(entryU,riding.u,align),0,centre)
 const v=lerp(lerp(entryV,-.92,board),1.56,leave)
 p.x=bank.worldX(u,v)
 p.z=bank.worldZ(u,v)
 rideHeight=lerp(lerp(upper?upperSill:lowerSill,riding.height,board),target,leave)
 if(elapsed<2.1){
  const turn=T.MathUtils.smoothstep(elapsed,.42,2.1)
  yaw=entryYaw+T.MathUtils.euclideanModulo(bank.yaw+P-entryYaw+P,2*P)*turn-P*turn
 }
 if(remaining>0)return riding.dir>0?'På vej op · 1. sal':'På vej ned · Stuen'
 upper=target===upperSill
 riding=null
 clearControls()
 return ''
}

function updateLifts(dt,dx,dz){
 const p=C.position
 advanceLiftCars()
 actionHandler=null
 if(waiting)boardWhenReady(p,dt)
 let label
 if(riding)label=rideLift(p)
 else if(waiting)label='Venter på elevatoren…'
 else label=offerLift(p,dx,dz)
 return label
}

buildSideWing(geometry,{ground})
buildAssembly(geometry,timber,{windowFloor,wellPlaster,windowReturn,ground})
buildFurniture(geometry,timber,{ground})
const visitor=buildGalleryStair(geometry,timber,rooms,{glass,visitorStone,visitorBay,visitorPaving})
const redHall=buildRedHall(geometry,rooms)
const actors=populateScenes(geometry,rooms,{out,hall,pmPreview,ground,visitor,redHall})
const {walkers}=actors
const loge=boxSeats({$,look:faceAudience,clearControls,focusView})
const session=chamberSession(geometry,timber,{
 hall,daylight,focusView,clearControls,startQuestions:()=>chooseStop(5,'spoergetime')
})
const royal=createRoyalWing(geometry,timber)
actors.movingRoots.set(royal.arrival,[])
actors.movingRoots.set(royal.suite,[])
let yaw=0,pitch=0,tm=0,last=0,walk=0
let contextLost=false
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
function focusView(){canvas.focus({preventScroll:true})}
function inputBlocked(){return contextLost||session.editing||!$('atlas').hidden||document.querySelector('dialog[open]')}
const controls=bindControls({canvas,document,listen:addEventListener,$,go,focusView,inputBlocked},{
 get tm(){return tm},
 get mode(){return mode},
 get yaw(){return yaw},
 set yaw(value){yaw=value},
 get pitch(){return pitch},
 set pitch(value){pitch=value}
})
function clearControls(){controls.reset()}
onresize=()=>{controls.resetStick();resize()};onblur=clearControls
focusView()

let mode='outside'
const {chamberOpen,hallFurniture,assemblyFurniture}=roomClearances({
 questionTable:session.table,memberBounds,memberScale,windowPlaces,windowResponds,revealFront,hearthPier
})
const {outsideValid,groundValid,upperValid}=walkableAreas({
 footway,obstacles,movingObstacles,portalZ,guardPier,
 chamberOpen,hallFurniture,assemblyFurniture
})

let visitorLayer='',seatView=null
function updateVisitorRoute(p){
 const next=visitorDestination(visitorLayer,p)
 if(next==='inside'||next==='red'){
  visitorLayer=''
  mode=next
 }else visitorLayer=next
}
function seatControl(p){
 if(visitorLayer!=='gallery')return
 const row=Math.floor((p.z+73-11.02)/1.25+.5)
 if(!seatView&&(Math.abs(p.x-41)>.87||row<0||row>2))return
 const label=seatView?'E  ·  Rejs dig':'E  ·  Sæt dig'
 actionHandler=()=>{
  if(seatView){
   p.x=41+Math.sign(p.x-41)*.45
   p.z=seatView.z-.36
   seatView=null
   pitch=-.39
  }else{
   const a=p.x<41?-1:1
   seatView={row,z:11.02+row*1.25-73}
   p.x=41+1.19*a;p.z=seatView.z-.13-.14*row
   yaw=0;pitch=-.24
  }
  clearControls()
 }
 return label
}
function valid(x,z,from){
 if(mode==='lobby')return lobbyStairOpen(x,z)
 if(mode==='box')return !loge.seated&&(boxOpen(x,z)||leavingStair(x,z))
 if(mode==='royal')return royal.valid(upper,x,z)
 if(mode==='red')return redValid(x,z)
 if(visitorLayer)return !seatView&&visitorValid(visitorLayer,x,z)
 return mainRouteOpen(x,z,from)
}
function mainRouteOpen(x,z,from){
 if(riding||waiting)return false
 if(mode==='outside')return gateSill(x,z)||atRoyalGate(x,z)||outsideValid(x,z,from)
 return insideValid(x,z)
}
// Keep the full lane between the lamp standards, then narrow by the
// width of the projecting oak newel caps.
function onMainFlight(x,z){
 const run=stairRun(z)
 return Math.abs(x-41)<(run<1.6?1.42:1.33)
}
function insideValid(x,z){
 if(upper&&atBoxStair(x,z))return true
 if(stair)return onMainFlight(x,z)
 if(lobbyEntry(x,z,upper))return true
 return upper?upperValid(x,z):groundValid(x,z)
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
 return followTangent(p,dx,dz,.12/length)
}
function followTangent(p,dx,dz,probe){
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
function atFoyerThreshold(x,z){
 return x<=outerE&&x>=outerE-.6&&Math.abs(z-foyerAxis(x))<1.09
}
function outsideRoyalWing(x,z){
 return x<outerW||x>innerW&&Math.abs(z+23.84)<.164||x> -5.61
}
function royalLanding({x,z}){
 if(!upper&&outsideRoyalWing(x,z)){mode='outside';return}
 if(atQueenHead(x,z))upper=z<=queenHead
 if(Math.abs(x+20)<1.6&&Math.abs(z+60.4)<.69)upper=z<=-60.4
}
function boxTransition({x,z}){
 if(mode==='box'){
  if(leavingStair(x,z))mode='inside'
  return true
 }
 if(mode==='inside'&&upper&&atBoxStair(x,z)){
  mode='box'
  return true
 }
 return false
}
// The return flight is directly below the stair to Kongelogen.
// Only switch floors after clearing the last nosing on either apron.
function lobbyTransition({x,z}){
 if(mode==='lobby'){
  const exit=lobbyExit(x,z)
  if(exit){upper=exit==='upper';mode='inside'}
  return true
 }
 if(mode!=='inside'||!lobbyEntry(x,z,upper))return false
 mode='lobby'
 return true
}
function stairTransition(p){
 return lobbyTransition(p)||boxTransition(p)
}
function moveLayer(p){
 if(stairTransition(p))return
 if(mode==='royal')return royalLanding(p)
 if(mode==='red'){
  if(p.x>redDoorX){mode='visitor';visitorLayer='return'}
  return
 }
 if(visitorLayer){updateVisitorRoute(p);return}
 const {x,z}=p
 if(mode==='outside')return enterPalace(x,z)
 if(!upper&&leaveFoyer(x,z))return
 updateGrandStair(x,z)
}

function enterPalace(x,z){
 if(atRoyalGate(x,z)&&!outsideRoyalWing(x,z))mode='royal'
 else if(atFoyerThreshold(x,z)||gateOpen(x,z))mode='inside'
}
function leaveFoyer(x,z){
 if(x>outerE||gateSill(x,z)&&x<16.18){mode='outside';return true}
 if(Math.abs(x-48)<.93&&z<=-25.5&&z> -26){
  mode='visitor'
  visitorLayer='lower'
  return true
 }
 return false
}

function updateGrandStair(x,z){
 const run=stairRun(z)
 if(stair){
  if(run<=stairFoot||run>=14){upper=run>=14;stair=false}
  return
 }
 // The upper crossing spans the lower apron. Enter from that floor
 // only through the open head, never through the cross-guard.
 const entry=upper?13.9:stairFoot
 if(onMainFlight(x,z)&&run>entry&&run<14)stair=true
}

function height(p){
 if(mode==='lobby')return lobbyStairHeight(p.x,p.z)
 if(mode==='box')return boxFloor(p.x,p.z)
 if(mode==='royal')return royalHeight(upper,p.x,p.z)
 if(mode==='red')return redFloor
 if(visitorLayer)return visitorFloor(visitorLayer,p)
 if(mode==='outside')return outdoorHeight(p)
 return mainFloor(p)
}
function mainFloor(p){
 if(riding)return 2.43+rideHeight
 if(stair)return stairHeight(p.z)
 return upper?8.43+speakerRise(p.x-41,p.z+73):groundFloor(p.x,p.z)
}

const stops=[
['Ridebanen',0,119,0,.32],['Tårnporten',0,9,0,.21],['Vandrehallen',41,-18.5,0,.16],
['Galleriet',43.81,-36,-.86,.13],['Læsepulten',44.65,-1,-P/2,.17],
['Folketingssalen',41,-64.1,0,.008],['Slotspladsen',0,-94,P,.23],['Marmorbroen',0,219,0,.18],
['Rigsdagsgården',80,-17.36,P/2,.154],['Forhallen',51,-18.5,P/2,.025],
['Hovedtrappen',41,-21.45,0,.16],['Landstingssalen',41,25.5,P,-.016],
['Fællessalen',41,-62.23,0,.11],['Paternoster',20.1,-63.87,P,.025],
['Grundloven',lawCase.x-1.28,lawCase.z+.10,-P/2,-.595],['Den Røde Gang',redX,redZ-29.5,redYaw,.041],
['Kongeporten',0,-52,0,.18],['Rytterstatuen',-7,55,-2.279,.37],
['Rideskolen',0,104,-.54,-.055],['Gårdporten',78.78,-66.335,0,.09],
['Tilhørerlogen',41.52,-62.59,.012,-.29],['Trappe til tilhørerpladserne',48,-26.765,-P/2,.17],
['Logens foyer',41,-38.5,0,-.11],['Statsministerportrætter',...pmStop],
['Samtaleværelset',49.65,-14.55,-.48,.06],
['Læseværelserne',23.75,-67,.36,.04],
['Landstingets Læsesal',30,19.75,P/2,.035,'nu mødelokale, formentlig 1-133'],
['Prins Jørgens Gård',-77.65,-22.39,-P/2,.169],...royalStops,
['Snapstinget',39.65,24.28,P,-.045],stableStop]
// Links describe the last chosen starting point, not every step.
const stopIds=stops.map(([name])=>name.toLowerCase().replaceAll('æ','ae').replaceAll('ø','oe').replaceAll('å','aa').replaceAll(' ','-'))
const stopAliases={logetrappen:'trappe-til-tilhoererpladserne',partigangen:'den-roede-gang',laesesalen:'laesepulten'}
function chooseStop(i,setup){
 visit(i,setup)
 const url=new URL(window.location.href)
 url.hash=setup??(i===0?'':stopIds[i])
 if(url.href!==window.location.href)history.replaceState(null,'',url)
}
function followLink(){
 const hash=globalThis.location?.hash.slice(1).toLowerCase()
 if(hash==='kongelogen')return visit(25,hash)
 if(hash==='spoergetime'||hash==='talerstolen')return visit(5,hash)
 const i=stopIds.indexOf(stopAliases[hash]??hash)
 visit(i<0?0:i)
}
function stopLayer(i){
 stair=false
 upper=[2,3,4,5,11,14,23,24,25,26].includes(i)
 visitorLayer=''
 if(i===20||i===22)visitorLayer='gallery'
 if(i===21)visitorLayer='lower'
 if(visitorLayer)return 'visitor'
 if(i===15)return 'red'
 if([9,10,12,13,33].includes(i))return 'inside'
 if([28,29,30,31,32].includes(i)){upper=i!==28;return 'royal'}
 return upper?'inside':'outside'
}

function startingPoint(i,setup){
 if(setup==='kongelogen')return ['',23.3,-61.8,P,-.045]
 if(setup==='spoergetime')return ['',40.02,-73,-P/2,-.25]
 if(setup==='talerstolen')return ['',44.02,-73.25,0,-.17]
 return stops[i]
}
$('boxStart').onclick=()=>chooseStop(25,'kongelogen')
function visit(i,setup){
 loge.clear()
 session.reset(setup==='spoergetime')
 portraitViewer.close()
 landscapes.close()
 if($('lawBook').open)$('lawBook').close()
 $('lawPrompt').hidden=true
 portraitPrompt.hidden=true
 riding=waiting=actionHandler=seatView=null
 $('enter').hidden=true;$('enter').textContent=''
 walk=0
 mode=stopLayer(i)
 const [,x,z,t,p]=startingPoint(i,setup)
 C.position.set(x,1.67,z)
 C.position.y+=height(C.position)
 yaw=t
 // Leave room below the inscription for the thumb controls on narrow screens.
 pitch=i===23&&innerWidth<=530&&innerHeight>innerWidth ? .13 : p
 setMapOpen(false);focusView();resize()
}
stops.forEach(([name,,,,,note],i)=>{
 const b=document.createElement('button')
 b.textContent=name
 if(note)b.setAttribute('aria-description',note)
 b.onclick=()=>chooseStop(i)
 $('destinations').append(b)
})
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
$('about').onclick=()=>{
 clearControls()
 $('model-info').showModal()
}
$('model-info').onkeydown=e=>e.stopPropagation()
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
if(e.code==='Escape')setMapOpen(false)
if(e.code==='KeyM')$('maptoggle').click()
if(isActionKey(e)&&!inputBlocked())useAction()})
function isActionKey(e){return e.code==='KeyE'||e.key?.toLowerCase()==='e'}
$('enter').onclick=()=>{useAction();focusView()}
const {walkPlans,walkLayer,drawWalkMap}=createWalkMap(rooms,walkState,{$,windowPlaces,revealFront})
let place=-1
function areaName(n){
 if(typeof n==='string')return n
 const [name,,,,,note]=stops[n]
 return note?`${name} (${note})`:name
}
function location(p){
 const layer=walkLayer(),plan=walkPlans[layer]
 const n=plan.placeAt(p.x,p.z)
 if(n!==place){
  place=n
  const selected=plan.selectedStop??n
  $('outside').classList.toggle('active',n===0||n===7)
  $('inside').classList.toggle('active',n===5)
  $('area').textContent='Du er her: '+(plan.areaPrefix??'')+areaName(n)
  Array.from($('destinations').children).forEach((el,i)=>el.setAttribute('aria-current',selected===i?'location':'false'))
 }
 if(n===23||!portraitPrompt.hidden)updatePortraitPrompt()
 if(!$('atlas').hidden)drawWalkMap(p.x,p.z,layer)
}
const {contactPass,render,prepareNearby}=createLayerRenderer(geometry,facades,rooms,actors,walkState,{R,canvas,C,out,hall,courtLeaf,daylight,publicGallery,ground,lifts,visitor,redHall,royal,location})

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

const landscapes=createLandscapeGallery(walkState,{C,$,paintings,inputBlocked,clearControls,focusView})
const updateAudio=createAudio(walkState,{C,height})

// Keep some walking speed along a rail when most of the input points into
// it. Scale only the requested tangent, so a square approach stays still.
// The extra distance is checked separately and never exceeds one substep.
function glideAlongSide(p,dx,dz,length){
 const along=Math.abs(dx)+Math.abs(dz)
 if(along>=length*.65||along<length*.04)return
 const gain=Math.min(1.5,length*.65/along-1)
 const x=p.x+dx*gain,z=p.z+dz*gain
 if(valid(x,z,p)){p.x=x;p.z=z}
}

// Centre the walker gradually through the narrowing red stair entrances.
// The .52 m gap between rail and chairs leaves .04 m for steering.
function alignAisle(p,dx){
 if(mode!=='box'||loge.seated||dx<=0||p.x<25.94||p.x>26.5)return
 const offset=(p.z< -70?-71.87:-68.13)-p.z
 if(Math.abs(offset)>.19)return
 const z=p.z+T.MathUtils.clamp(offset,-dx*.86,dx*.86)
 if(boxOpen(p.x,z))p.z=z
}

function tryStep(p,dx,dz){
 alignAisle(p,dx)
 const x=p.x,z=p.z
 if(dx&&valid(x+dx,z,p))p.x+=dx
 if(dz&&valid(p.x,z+dz,p))p.z+=dz
 const movedX=p.x!==x,movedZ=p.z!==z
 if(!movedX&&!movedZ)return slideAlongEdge(p,dx,dz)
 if(movedX!==movedZ)glideAlongSide(p,p.x-x,p.z-z,Math.hypot(dx,dz))
 return true
}

// Sample steps at most 3 cm apart. Move along a clear axis or follow the
// tangent of an angled obstacle, checking layer transitions at every step.
function walkBy(p,dx,dz){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.03))
 if(waiting&&waiting.bank.out(dx,dz)>1e-6)waiting=null
 dx/=steps
 dz/=steps
 for(let i=0;i<steps;i++){
  const moved=tryStep(p,dx,dz)
  moveLayer(p)
  if(!moved){
   controls.stopWheel()
   break
  }
 }
}

function faceAudience(angle,tilt){
 yaw=angle
 pitch=tilt
}

function eyeHeight(p){
 if(loge.seated)return loge.eye
 return height(p)+(seatView?1.24+.10*seatView.row:1.67)+.018*Math.sin(walk*3.4)
}

// Resolve the action before touching the DOM. A stationary walker at a
// microphone or chair should not hide and rebuild the prompt each frame.
function updateAction(p,dt,dx,dz){
 const lift=updateLifts(dt,dx,dz)
 const seat=seatControl(p)
 const speech=session.update(p,mode==='inside'&&upper,faceAudience)
 const offer=mode==='box'?loge.offer(p):speech
 if(offer)actionHandler=offer.activate
 showAction(offer?.label||seat||lift||'')
}
function showAction(label){
 const button=$('enter')
 if(button.hidden!==!label)button.hidden=!label
 if(button.textContent!==label)button.textContent=label
}

let shownX,shownZ
function moveFromInput(dt){
 const {dx,dz}=controls.sample(dt)
 const p=C.position,bx=p.x,bz=p.z
 walkBy(p,dx,dz)
 updateAction(p,dt,dx,dz)
 walk+=Math.hypot(p.x-bx,p.z-bz)
 p.y=eyeHeight(p)
 if(p.x!==shownX||p.z!==shownZ){
  shownX=p.x
  shownZ=p.z
  canvas.dataset.position=shownX.toFixed(2)+','+shownZ.toFixed(2)
 }
 C.rotation.set(pitch,yaw,0,'YXZ')
}

function tick(now){
 const dt=last===null?0:Math.min(.09,(now-last)/1000)
 last=now
 tm+=dt
 moveFromInput(dt)
 walkers.forEach(fn=>fn(tm))
 updateGrundlov()
 landscapes.update()
 updateAudio()
 stables.show(C.position)
 contactPass?.begin()
 render(C.position)
 contactPass?.end()
 prepareNearby(C.position)
 if(!$('loading').hidden)$('loading').hidden=true
 frame=requestAnimationFrame(tick)
}
addEventListener('hashchange',followLink)
followLink()
T.DefaultLoadingManager.onLoad=()=>{sun.shadow.needsUpdate=true}
let frame
function startFrames(){
 frame=requestAnimationFrame(tick)
}
// Three handles preventDefault and rebuilds its GL caches before our listeners.
// Stop the whole frame, including movement and the offscreen contact passes.
canvas.addEventListener('webglcontextlost',()=>{
 contextLost=true
 window.cancelAnimationFrame(frame)
 clearControls()
 contactPass?.releaseTargets()
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(!contextLost)return
 contextLost=false
 // Static lights retain their clean flags but their depth maps are empty.
 // Each layer will include off-camera casters on its next draw.
 sun.shadow.needsUpdate=daylight.shadow.needsUpdate=true
 last=null
 startFrames()
})
startFrames()
