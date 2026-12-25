import {matchRoomLights} from './room-lights.js'
import {mapLayers} from './sightlines.js'
import {clearOfWall,stone,reverseView,fromFoyer,bothWalls} from './entrance-cover.js'
import {exteriorPages} from './exterior-pages.js'
import {galleryStart} from '../exterior/west-return.js'
import {innerW,innerE,outerW,outerE,courtZ} from '../exterior/palace-plan.js'
import {palaceCover} from './palace-cover.js'
import {bakeExterior,keepCasters} from './bake-exterior.js'
import {behindRearWall,chamberFloorView} from '../chamber/sightlines.js'
import {includeInstances} from './instance-bounds.js'
import {approachRooms} from './approach.js'
import {clipped,cullRoom,revealForBake} from '../visibility.js'
import {upperFloorCover} from './upper-floor.js'
import {contactLighting} from '../lighting.js'
import * as T from 'three'
import {createOpenings,behindGateWing} from './openings.js'

const P=Math.PI

export function createLayerRenderer(geometry,facades,rooms,actors,walkState,{R,canvas,C,out,hall,courtLeaf,daylight,publicGallery,ground,lifts,visitor,redHall,royal,location}){
const {outdoorRoundLevels,sun}=geometry
const {maskStone,masks,distantMasks,seamBox,palaceSeam}=facades
const {interior}=rooms
const {actorView,actorMatrix,bodyPose,movingRoots}=actors

R.autoClear=false
const contactPass=contactLighting(R,C)
const cabins=prepareRooms()
function prepareRooms(){
 // Share the exterior Standard shader across full and clipped views.
 out.shareExteriorClip=true
 matchRoomLights([ground,interior,visitor])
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
 // Cabin motion is vertical. Keep the baked translation of each fitting
 // so the matrix update need only change its world height.
 return lifts.map(({cabin})=>{
  const parts=[]
  cabin.traverse(o=>parts.push({matrix:o.matrixWorld.elements,base:o.matrixWorld.elements[13]-cabin.position.y}))
  return {cabin,parts}
 })
}

let galleryShadowPending=false
function prepareHallShadows(){
 // The first hall bake may have skipped the hidden public gallery.
 if(galleryShadowPending&&publicGallery.visible)daylight.shadow.needsUpdate=true
 if(!daylight.shadow.needsUpdate)return
 galleryShadowPending=!publicGallery.visible
 revealForBake(hall)
}

function poseActors(scene){
 // Use the final projection for this layer. Poses are absolute in tm:
 // on re-entry a walker resumes at the current phase before the first draw.
 if(scene===ground)for(const {cabin,parts} of cabins){
  cabin.matrix.elements[13]=cabin.position.y
  for(const {matrix,base} of parts)matrix[13]=base+cabin.position.y
 }
 if(!movingRoots.get(scene).length)return
 C.updateMatrixWorld()
 actorMatrix.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)
 actorView.setFromProjectionMatrix(actorMatrix)
 for(const root of movingRoots.get(scene)){
  if(bodyPose.get(root)?.(walkState.tm)===false)continue
  root.updateMatrixWorld(true)
 }
}

function needsRoomCulling(scene){
 return scene!==out&&(scene!==hall||!keepCasters(R,daylight.shadow))
}

const litRooms=new Set([ground,interior,hall,royal.suite]),
 maps=mapLayers(geometry.cube,[out,ground,interior,hall,visitor,royal.arrival,royal.suite],contactPass)
function roomOcclusion(scene,override,planes){
 if(override)return override
 if(walkState.mode==='outside')return entranceCover(C,scene,planes,{ground,visitor,interior,hall})
 if((scene===ground||scene===interior)&&canUseRearWall(walkState,C))return behindRearWall
 if(!planes)return maps.get(scene)?.update(C)
}
function drawLayer(scene,final,planes,occluded){
 if(scene===hall)prepareHallShadows()
 // The street shell overlaps the rooms. Only sample interior lighting
 // when the frame includes a layer with room finishes.
 contactPass?.setFinalLayer(final,litRooms.has(scene))
 const previous=R.clippingPlanes
 if(planes)R.clippingPlanes=planes
 if(needsRoomCulling(scene)){
  cullRoom(C,scene,planes?.[0],roomOcclusion(scene,occluded,planes))
 }
 poseActors(scene)
 if(scene===out&&sun.shadow.needsUpdate)bakeExterior(R,scene,C,[...levels,...maskBatches])
 else R.render(scene,C)
 if(planes)R.clippingPlanes=previous
}
const walkNear=C.near
const {levels,updateOutdoorRounds}=(()=>{
 const levels=[],instance=new T.Matrix4()
 for(const mesh of out.children){
  const full=mesh.geometry,level=outdoorRoundLevels.get(full)
  if(!largeRoundBatch(mesh,full,level))continue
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
 function updateOutdoorRounds(p){
  // Focal length in drawing-buffer pixels, including perspective stretch
  // at the screen corners. Hysteresis keeps both thresholds below a pixel.
  const e=C.projectionMatrix.elements
  const pixels=canvas.height*.5*e[5]*(1+1/(e[0]*e[0])+1/(e[5]*e[5]))
  for(const {mesh,full,far,bounds,error} of levels){
   const budget=mesh.geometry===full ? .65 : .8
   mesh.geometry=bounds.distanceToPoint(p)*budget<=error*pixels?full:far
  }
 }
 return {levels,updateOutdoorRounds}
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
installExteriorCulling(out,sun,maps.get(ground),maps.get(out))
const {seesRedDoor,eastRooms}=createOpenings(C)
function drawStairAndCorridor(showHall){
 // Looking back from the four gallery steps clears the bridge rail.
 const layer=walkState.visitorLayer
 const showRed=(layer==='return'||layer==='link')&&seesRedDoor()
 drawLayer(visitor,!showHall&&!showRed)
 if(showRed)drawLayer(redHall,!showHall)
}
function updateRelief(p){
 // Keep the original shadow bake. Use the nearest edge of each batch, with
 // a 2 m overlap so a small camera movement cannot toggle detail repeatedly.
 for(const {mesh,full,far} of maskBatches){
  const limit=mesh.geometry===full?24:22
  mesh.geometry=mesh.boundingBox.distanceToPoint(p)<limit?full:far
 }
}

function openCourtGate(p){
 // Open from either approach, including a fast wheel or map arrival.
 const proximity=Math.hypot(p.x,p.z-courtLeaf.position.z)
 const angle=P/2-1.48*T.MathUtils.smoothstep(proximity,4.6,12)
 if(courtLeaf.rotation.y!==angle){
  courtLeaf.rotation.y=angle
  courtLeaf.updateMatrixWorld(true)
 }
}

function updateDepthRange(){
 // At 300 m, near=.095 gives ~56 mm per 24-bit depth step. Above the
 // 106 m spire, fit even the near-plane corners inside the free headroom.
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
}

function updateRoofSeams(p){
 const seamRange=.034*canvas.height*.5*C.projectionMatrix.elements[5]
 for(const mesh of roofSeams)
  mesh.visible=C.near===walkNear&&mesh.boundingBox.distanceToPoint(p)<seamRange*(mesh.visible?2.1:1.8)
}

function drawMainFloors(x,z,outside){
 // Only these passes guarantee an uncut ground layer with no reciprocal
 // occlusion. gateClip is private to drawGateView on this same path.
 const upperCover=lowerSightlines(outside,walkState,maps,C,R,ground,interior,out)
 const foyer=nearFoyer(walkState,z)
 if(!outside&&foyer)drawLayer(out,false,courtyardClip)
 if(!outside&&nearGateLobby(walkState,x,z))drawGateView(x,z,upperCover)
 drawLayer(ground,false,undefined,groundCover(walkState,C,x,z))
 // A narrow view through both stair wells reaches the chamber on the first step.
 const showHall=hallInReach(walkState,x,z)
 // From the east vestibule the full visitor stair is visible. Its upper
 // flights overlap Vandrehallen; keep the main stair view west of the shaft.
 if(z<4&&atEastVestibule(walkState,x,z)){
  drawLayer(visitor,false)
  drawLayer(interior,!showHall,westClip,upperCover)
 }else{
  if(foyer)drawLayer(visitor,false,lowerClip)
  drawLayer(interior,!showHall,undefined,upperCover)
 }
 if(showHall)drawLayer(hall,true)
}

// Both ends of the vaulted passage look outside. The fitted openings
// in the west range allow a single exterior draw from either threshold.
function drawGateView(x,z,upperCover){
 drawLayer(out,false,upperCover?gateClip:plainGateClip)
 if(x<17.5&&z> -60)drawLayer(royal.arrival,false)
}
function drawRoyal(x,z){
 publicGallery.visible=false
 const upper=walkState.upper
 // The first landing looks straight across the carriageway. The next
 // turn under the gallery hides both the street and the upper rooms.
 if(!upper&&seesRoyalGate(x,z)){
  drawLayer(out,false)
  if(seesGateStair(x,z))drawLayer(ground,false,returnClip)
 }
 // The reverse flight is open to the suite. Draw both lit rooms
 // through the turn; keep exterior backing out of the stair enclosure.
 const showSuite=upper||atRoyalStair(x,z)||z>6
 if(showArrival(upper,z))drawLayer(royal.arrival,!showSuite)
 if(showSuite)drawLayer(royal.suite,true)
}
function drawPalace(x,z){
 if(walkState.mode==='outside'&&seesRoyalPassage(x,z)){
  drawLayer(out,false)
  if(seesGateStair(x,z))drawLayer(ground,false,returnClip)
  drawLayer(royal.arrival,true,seesGateStair(x,z)?undefined:royalClip)
  return
 }
 if(walkState.mode!=='outside')return drawMainFloors(x,z,false)
 const view=eastRooms(x,z,atEastVestibule(walkState,x,z))
 drawLayer(out,!view)
 if(!view)return
 if(view==='foyer')return drawMainFloors(x,z,true)
 drawFrontage(view)
}
function drawFrontage(view){
 if(view==='wing')return drawLayer(interior,true,undefined,behindGateWing)
 if(view!=='upper')drawLayer(ground,view==='trim')
 if(view!=='trim')drawLayer(interior,true)
}

function drawVisitorRoute(){
 const layer=walkState.visitorLayer
 const showHall=layer==='gallery'||layer==='link'||layer==='return'
 // Only the entry flight and first turn can look back into the vestibule.
 if(layer==='lower')drawLayer(out,false,courtyardClip)
 if(layer==='lower'||layer==='middle')drawLayer(ground,false)
 drawStairAndCorridor(showHall)
 if(showHall)drawLayer(hall,true)
}

// If every corner ray goes away from the rear wall, even a wide lens
// cannot see the adjacent rooms through the chamber door.
function facesChamberInterior(z){
 if(z>=-63.2)return false
 C.updateMatrix()
 const m=C.matrix.elements,e=C.projectionMatrix.elements
 return m[10]>Math.abs(m[2]/e[0])+Math.abs(m[6]/e[5])
}

function drawRedHall(){
 publicGallery.visible=false
 R.clear()
 if(seesRedDoor())drawLayer(visitor,false)
 drawLayer(redHall,true)
}

function render(p){
 location(p)
 // The seated audience sees a debate. On the floor the lectern is
 // reserved for the walker, including the entire approach and return.
 actors.chamberSpeaker.visible=!!walkState.visitorLayer
 if(walkState.mode==='red')return drawRedHall()
 updateOutdoorRounds(p)
 updateRelief(p)
 openCourtGate(p)
 updateDepthRange()
 R.clear()
 updateRoofSeams(p)

 // The gallery and the visitor stairs overlap the upper hall in plan.
 const {x,z}=p
 if(walkState.mode==='royal')return drawRoyal(x,z)
 // The box door looks back over the reading rooms. Both floors
 // share the opening, including when facing away from the chamber.
 if(walkState.mode==='box'){
  publicGallery.visible=true
  return drawMainFloors(x,z,false)
 }
 const chamber=atChamber(walkState,x,z)
 publicGallery.visible=!!walkState.visitorLayer||chamber
 if(chamber&&facesChamberInterior(z))return drawLayer(hall,true)
 if(walkState.visitorLayer)return drawVisitorRoute()
 drawPalace(x,z)
}
return {contactPass,render,prepareNearby:approachRooms(walkState,{ground,visitor,interior,hall,royal,redHall})}
}

function canUseRearWall(state,camera){
 return state.upper&&!state.visitorLayer&&chamberFloorView(camera)
}

function lowerSightlines(outside,state,maps,camera,renderer,ground,interior,out){
 if(outside||state.upper||!ordinaryView(camera)||!clearLayers(renderer,ground,interior,out))return
 return maps.get(ground)?.update(camera)
}

function ordinaryView(camera){
 return !camera.parent&&camera.isPerspectiveCamera&&!camera.view?.enabled&&!camera.filmOffset&&camera.layers.mask===1
}

function clearLayers(renderer,ground,interior,out){
 return ground.visible&&!ground.overrideMaterial&&!interior.overrideMaterial&&!out.overrideMaterial&&!renderer.clippingPlanes?.length
}

function entranceCover(C,scene,planes,{ground,visitor,interior,hall}){
 if(scene!==ground&&scene!==visitor&&scene!==interior&&scene!==hall)return
 if(!clearOfWall(C,C.position.x-outerE))return
 // Only the west-clipped upper layer is guaranteed to follow the foyer.
 return scene===interior&&planes!==westClip?stone:bothWalls
}

function largeRoundBatch(mesh,full,level){
 return level&&mesh.isInstancedMesh&&!mesh.material.transparent&&mesh.count*full.index.count/3>=3000
}

function installExteriorCulling(out,sun,solids,outdoor){
 // Only direct flush() batches are fixed outdoors. The moving court leaf
 // has its own group; walkers and loaded models are independent as well.
 const exteriorBatches=out.children
  .filter(mesh=>mesh.isInstancedMesh&&typeof mesh.userData.tower==='boolean')
  .map(mesh=>{
   // Only the relief geometry changes. Materials stay fixed after flush.
   const m=mesh.material
   const occludable=m.depthTest&&!m.isShaderMaterial&&!m.polygonOffset&&!m.displacementMap
   const solidTarget=occludable&&!!solids&&solids.hides.accepts(m)&&!mesh.morphTexture
   return {mesh,occludable,solidTarget,geometry:null,bounds:new WeakMap(),position:0,hidden:false,visible:false}
  })
 const cover=palaceCover()
 const exteriorFrustum=new T.Frustum(),exteriorProjection=new T.Matrix4()
 let reverse=false
 const compacted=[],hiddenExterior=[],lastProjection=new T.Matrix4()
 const eye=new T.Vector3()
 let lastPlane,ready=false,position=0,near,lensX,lensY
 // The clipping planes are fixed. A stationary camera can reuse the
 // whole test; a turn keeps only the wall cones, which depend on the eye.
 function reuse(plane){
  if(ready&&plane===lastPlane&&lastProjection.equals(exteriorProjection))return true
  lastPlane=plane
  lastProjection.copy(exteriorProjection)
  ready=true
  return false
 }
 function boundExterior(batch){
  const {mesh}=batch,{geometry}=mesh
  // Cache each relief independently. Neither the original distance box
  // nor the instance stream used to measure it changes during culling.
  let bounds=batch.bounds.get(geometry)
  if(!bounds){
   const box=new T.Box3()
   includeInstances(box,mesh,0,mesh.count)
   box.applyMatrix4(mesh.matrixWorld).expandByScalar(.01)
   bounds={box,pages:batch.occludable?exteriorPages(mesh):undefined}
   batch.bounds.set(geometry,bounds)
  }
  batch.box=bounds.box
  batch.pages=bounds.pages
  batch.geometry=geometry
  batch.position=0
 }
 function behindGround(batch,plane){
  return plane===gateClip[0]&&batch.solidTarget&&solids.hides(batch.box)
 }
 function inView(batch,plane){
  return exteriorFrustum.intersectsBox(batch.box)&&
    (batch.mesh.material.isShaderMaterial||!clipped(batch.box,plane))&&
    !behindGround(batch,plane)&&
    (reverse?(!batch.occludable||!fromFoyer(batch.box,eye)):(!!plane||!hidden(batch)))
 }
 function hidden(batch){
  if(batch.position!==position){
   batch.hidden=batch.occludable&&(cover.hides(batch.box)||batch.solidTarget&&outdoor.hides(batch.box))
   batch.position=position
  }
  return batch.hidden
 }
 // A resize can move a near-plane corner through an occluder even when
 // the eye and near distance stay fixed. Invalidate cached batch results.
 function changedLens(camera){
  const e=camera.projectionMatrix.elements
  if(lensX===e[0]&&lensY===e[5])return false
  lensX=e[0]
  lensY=e[5]
  return true
 }
 function prepare(camera,plane){
  exteriorProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(reuse(plane))return false
  exteriorFrustum.setFromProjectionMatrix(exteriorProjection)
  reverse=plane===courtyardClip[0]&&reverseView(camera)
  if(reverse){
   eye.copy(camera.position)
   near=undefined
  }
  if(!plane)prepareFullView(camera)
  return true
 }
 function prepareFullView(camera){
  outdoor?.update(camera)
  if(changedLens(camera)||near!==camera.near||!eye.equals(camera.position)){
   position++
   near=camera.near
   eye.copy(camera.position)
   cover.update(eye,near)
  }
 }
 // Test every fixed batch, including temporarily hidden roof seams.
 // Their cached results must be current when they become visible again.
 function pageInView(page,plane){
  return exteriorFrustum.intersectsBox(page.box)&&!clipped(page.box,plane)&&(!!plane||!hidden(page))
 }
 function aislePage(page,plane){
  return pageInView(page,plane)&&!outdoor.hides(page.box)
 }
 function gatePage(page,plane){
  return pageInView(page,plane)&&!solids.hides(page.box)
 }
 function pageTest(batch,plane){
  if(!batch.solidTarget)return pageInView
  if(plane===gateClip[0])return gatePage
  if(!plane&&outdoor.detailed())return aislePage
  return pageInView
 }
 function updateVisibility(batch,plane){
  batch.visible=inView(batch,plane)&&(!batch.pages||batch.pages.select(pageTest(batch,plane),plane))
 }
 function filterVisible({mesh,pages,visible}){
  if(!mesh.visible||!mesh.frustumCulled)return
  if(visible){
   if(pages?.apply())compacted.push(pages)
   return
  }
  mesh.visible=false
  hiddenExterior.push(mesh)
 }
 function filterBatches(plane,changed){
  for(const batch of exteriorBatches){
   const {mesh}=batch
   const swapped=batch.geometry!==mesh.geometry
   if(swapped)boundExterior(batch)
   if(changed||swapped)updateVisibility(batch,plane)
   filterVisible(batch)
  }
 }
 out.onBeforeRender=(renderer,_scene,camera)=>{
  if(keepCasters(renderer,sun.shadow))return
  const plane=renderer.clippingPlanes[0]
  filterBatches(plane,prepare(camera,plane))
 }
 out.onAfterRender=()=>{
  for(const pages of compacted)pages.restore()
  compacted.length=0
  for(const mesh of hiddenExterior)mesh.visible=true
  hiddenExterior.length=0
 }
}

function groundCover(walkState,C,x,z){
 // Upper main-floor views always draw the interior without westClip.
 // The chamber has its own wall and floor sections.
 if(walkState.upper&&!atChamber(walkState,x,z))return upperFloorCover(C)
}

function nearFoyer(walkState,z){
 return !walkState.upper&&!walkState.riding&&z> -32&&z< -7&&(!walkState.stair||z>=-10)
}
function hallInReach(walkState,x,z){
 return walkState.upper||walkState.stair||walkState.riding||z> -15&&z<=-10&&Math.abs(x-41)<1.5
}
function atChamber(walkState,x,z){
 // The reading-room passage runs beside the foyer, then turns behind
 // the west chamber wall. Both legs still need the interior scene.
 return walkState.upper&&!walkState.stair&&z< -60&&x>=(z< -61?28:35.4)
}
function atEastVestibule(walkState,x,z){
 return !walkState.upper&&!walkState.stair&&!walkState.riding&&x>43.5&&z> -26
}

// The outdoor shell and the visitor route share space with the main rooms.
const royalClip=[new T.Plane(new T.Vector3(-1,0,0),innerW)]
const courtyardClip=[new T.Plane(new T.Vector3(1,0,0),-outerE)]
const lowerClip=[new T.Plane(new T.Vector3(0,-1,0),8.4)]
const westClip=[new T.Plane(new T.Vector3(-1,0,0),44.11)]
// Only the first turn can be seen up the long gate stair. Keep the
// exterior shell behind that turn out of the occupied lift lobby.
const gateClip=[new T.Plane(new T.Vector3(-1,0,0),16.5)]
// Separate plane identity also invalidates stationary exterior selections.
const plainGateClip=[gateClip[0].clone()]
const returnClip=[new T.Plane(new T.Vector3(-1,0,0),18)]
function seesGateStair(x,z){
 return Math.abs(x)<18&&Math.abs(z+59)<5
}
function nearGateLobby(state,x,z){
 return !state.upper&&x<26.5&&z< -58
}
function seesRoyalGate(x,z){
 return (z> -33&&z< -17.8)||x> -18
}
function showArrival(upper,z){
 return !upper||z< -55||z> -9
}
function atRoyalStair(x,z){
 return x> -35&&x< -17.7&&z< -48&&z> -61.7
}
function seesRoyalPassage(x,z){
 if(z<courtZ)return x> -6&&x<19&&z> -76
 if(x<=outerW)return z<galleryStart
 return x>=innerW&&x<innerE&&z>=courtZ&&z<9
}
