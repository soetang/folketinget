import {onPavilionWalk} from '../ridebanen/pavilion-plan.js'
import {onBridge} from '../city/marble-plan.js'
import {onRideWalk} from '../ridebanen/ride-plan.js'
import {rearGalleryOpen} from '../exterior/gallery-plan.js'
import {westLink,eastLink,archivePassages,archiveWidth} from '../exterior/palace-links.js'
import {outerW,outerE,innerW,courtZ,entryZ,towerZ,towerHalf,range,foyerAxis,frontAt} from '../exterior/palace-plan.js'
import {onStableWalk} from '../ridebanen/stable-plan.js'
import {squareKerb} from '../city/square-plan.js'
import {onMuseumSquare} from '../city/museum-square.js'
import {stairPassageOpen,folketingPassageOpen} from './stair-passages.js'
import {cafeOpen} from './snap-cafe.js'
import {greenOpen} from '../interior/snap-green.js'
import {diningOpen} from './snap-dining.js'
import {folketingZ,landstingZ} from '../vandrehallen/landing-plan.js'
import {gateOpen,gateSill} from './gate-route.js'
import {stairBlocksLobby} from './box-route.js'
import {stoneApron,stairRun,wideSteps} from './elevation.js'
import {tingStairOpen} from '../exterior/ting-stair.js'
import {onToejhusgade} from '../exterior/toejhusgade.js'
import {westKerbOpen} from '../city/west-approach.js'
import {conversationOpen} from '../vandrehallen/conversation-room.js'
import {readingCabinet,readingTable} from '../vandrehallen/folketing-reading-room.js'
import {officeOpen} from '../vandrehallen/office-plan.js'
import {galleryBronzes,lawCase} from '../vandrehallen/constitution.js'

// A rail is one continuous span with round post ends. The old row of
// padded rectangles created little corners that caught a sliding walker.
const clearance=.345
export function railBarrier(obstacles){
 return (x,z,u,v)=>{
  const dx=u-x,dz=v-z
  const segment={x,z,dx,dz,inverse:1/(dx*dx+dz*dz)}
  obstacles.push([(x+u)/2,(z+v)/2,Math.abs(dx)/2+clearance,Math.abs(dz)/2+clearance,segment])
 }
}

function touchesRail(x,z,rail){
 const u=x-rail.x,v=z-rail.z
 const t=Math.max(0,Math.min(1,(u*rail.dx+v*rail.dz)*rail.inverse))
 return (u-t*rail.dx)**2+(v-t*rail.dz)**2<clearance**2
}

// A tangent touches the edge but does not enter the obstacle.
function insideBox(x,z,cx,cz,halfWidth,halfDepth){
 return Math.abs(x-cx)<halfWidth&&Math.abs(z-cz)<halfDepth
}

export function staticObstacles(obstacles){
 // Static boxes are appended during construction. Index every touched 8 m cell,
 // including both sides of a boundary. Moving horses use separate live bounds.
 const buckets=new Map()
 let indexed=0
 function indexObstacles(){
  while(indexed<obstacles.length){
   const box=obstacles[indexed++],[x,z,w,h]=box
   for(let u=Math.floor((x-w)/8);u<=Math.floor((x+w)/8);u++){
    for(let v=Math.floor((z-h)/8);v<=Math.floor((z+h)/8);v++){
     const key=u*1024+v
     if(!buckets.has(key))buckets.set(key,[])
     buckets.get(key).push(box)
    }
   }
  }
 }
 return function blocked(x,z){
  if(indexed!==obstacles.length)indexObstacles()
  const nearby=buckets.get(Math.floor(x/8)*1024+Math.floor(z/8))
  if(!nearby)return false
  for(let i=0;i<nearby.length;i++){
   const box=nearby[i]
   if(!insideBox(x,z,box[0],box[1],box[2],box[3]))continue
   if(!box[4]||touchesRail(x,z,box[4]))return true
  }
  return false
 }
}

// The plan offsets the road axis by 5.2 m in Z. At slope .52 the
// walker needs (5 m lane + .15 m kerb + shoulder) * hypot(1,.52).
const squareInset=1.05
function beyondSquare(x,z){
 if(z>=squareKerb[0][1]+squareInset)return false
 for(let i=1;i<squareKerb.length;i++){
  const [u,v]=squareKerb[i]
  if(x>u)continue
  const [a,b]=squareKerb[i-1]
  return z<b+(v-b)*(x-a)/(u-a)+squareInset
 }
 return true
}

// The three plans use world coordinates. Keep the obstacle arrays live:
// the herd joins asynchronously and its bounds move throughout the walk.
export function walkableAreas({
 footway,obstacles,movingObstacles,portalZ,guardPier,
 chamberOpen,hallFurniture,assemblyFurniture
}){


 const blocked=staticObstacles(obstacles)

 // Outdoors: the perimeter, the routes through the palace, then obstacles.
 function outsideValid(x,z,from){
  const u=Math.abs(x)
  if(!onExtendedWalk(x,z)&&beyondGrounds(x,z))return false
  if(!gatesOpen(x,z)||!footwayOpen(x,z))return false
  const offset=Math.abs(z-entryZ)
  if(!palaceOpen(x,z,u,offset)||!terraceOpen(x,offset))return false
  return westKerbOpen(x,z)&&horsesAllowStep(x,z,from)&&!blocked(x,z)
 }
 // Leave room behind the archive lamp bases, short of the downpipes.
 function onExtendedWalk(x,z){
  if(onPavilionWalk(x,z))return true
  if(onRideWalk(x,z)||onStableWalk(x,z))return true
  if(x< -90)return x>=westLink.left+1.1&&between(z,westLink.rear+.5,42)
  if(x<=90||x>eastLink.right+archiveWidth+1.5)return false
  if(x<=eastLink.right-.66)return between(z,eastLink.rear+.5,46)
  return archivePassages.some(p=>Math.abs(z-p.z)<p.r-.3)
 }
 function forecourtLimit(x,z){
  if(z<=46)return 90
  if(z>=65.4)return 53
  return x>0?64.15:60.5
 }
 function beyondGrounds(x,z){
  if(onToejhusgade(x,z)||onMuseumSquare(x,z))return false
  const u=Math.abs(x)
  if(z>=184)return !onBridge(x,z)
  return u>forecourtLimit(x,z)||beyondSquare(x,z)
 }
 function gatesOpen(x,z){
  // Leave shoulder room for the open Kongeporten leaf and its iron scrollwork.
  if(between(z,towerZ-4.8,towerZ+.3)&&between(x,-2.35,-1.615))return false
  return rearGalleryOpen(x,z)
 }
 function footwayOpen(x,z){
  // Ease the shoulder clearance into the splayed reveals and cross-wall.
  if(x>=eastLink.left&&x<footway.x+footway.room+.3&&Math.abs(z-footway.z)<footway.end+.58){
   const {end,mouth,room,neck,pier}=footway
   const reveal=mouth+Math.max(0,end-Math.abs(z-footway.z)-.48)*.36
   const partition=neck+Math.max(0,Math.abs(z-pier)-.45)*.5
   if(Math.abs(x-footway.x)>Math.min(room,partition,reveal)-.34)return false
  }
  return true
 }
 function beyondPalaceReturns(x,z){
  // The short returns to the links have a .755 m west sill and a
  // .58 m east plinth. Stop the extra clearance at the passage mouths.
  const west=z<westLink.front?1.06:.3,east=z<eastLink.front?.88:.3
  return x<=outerW-west||x>=outerE+east
 }
 function palaceOpen(x,z,u,offset){
  // Inside the granite feet, only the entrance, court and passage are open.
  if(beyondPalaceReturns(x,z))return true
  const side=range(x)
  // Keep a .30 m shoulder beyond the .935 m gate sills and the .755 m
  // wing sills, allowing for the steepest bow chord (1.77 over 5.13).
  const setback=u<7.5+.3?1.24:1.12
  if(z<frontAt(x)-setback||z>side.rear+.9)return true
  if(x>=outerE-.6&&offset<1.09)return true
  return courtOpen(x,z,side)||throughGate(x,z,u)
 }
 function throughGate(x,z,u){
  if(z>towerZ+.3)return false
  if(z< -75.2)return u<2.12
  if(z>towerZ-2.8)return u<1.8
  if(x>=5.61)return tingStairOpen(x,z)
  // Both raised walks end at the cheeks. Enter from the carriageway.
  if(u>=2.8&&Math.abs(z+59)<1.9)return Math.abs(z+59)<=1.2
  return u<5.05
 }
 function courtOpen(x,z,side){
  if(z<=courtZ+.3)return false
  if(z<=towerZ+.3&&Math.abs(x)<=towerHalf+.8)return false
  // Only the wicket can cross the dressed face of the west range.
  if(x<=innerW+.3&&Math.abs(z+23.84)<.164)return x>=innerW-.32
  const limit=z<side.start-.3?Math.abs(side.inner)-.3:
   z>side.end+.9?Math.abs(side.shoulder)-.9:Math.abs(side.waist)-.55
  return Math.abs(x)<limit
 }
 function terraceOpen(x,offset){
  x-=outerE-54.5
  // The rounded bottom six steps are open from the sides beyond the cheeks.
  if(x>=54.5&&x<61.175){
   if(x<56.6&&offset>=1.14&&offset<10.25)return false
   if(offset>2.54&&offset<(x<58.8?10.25:6.285))return false
  }
  return true
 }
 function horsesAllowStep(x,z,from){
  // A horse can move over a stationary walker. Allow escape only if neither
  // axis loses separation. Tangent probes have no starting point.
  for(let i=0;i<movingObstacles.length;i++){
   const box=movingObstacles[i]
   const u=Math.abs(x-box[0]),v=Math.abs(z-box[1])
   if(u>=box[2]||v>=box[3])continue
   if(!from||u<Math.abs(from.x-box[0])||v<Math.abs(from.z-box[1]))return false
  }
  return true
 }

 function groundValid(x,z){
  // Between the queue and the niche screen: keep the outer vestibule
  // and the western route to Fællessalen on the original floor.
  const s=stairRun(z)
  if(s>wideSteps.start-.22&&s<=0&&x>37.82&&x<44.6)
   return Math.abs(x-41)<(s<stoneApron.start-.26?2.42:1.42)
  if(onSnapSide(x,z))return snapOpen(x,z)
  return mainFoyer(x,z)
 }
 function mainFoyer(x,z){
  const d=Math.abs(x-41)
  if(gateSill(x,z)||atLiftLobby(x,z))return true
  if(z< -61.71)return !assemblyFurniture(x,z)
  if(z< -59.63)return d<.8
  if(z< -53.06)return coatLobby(x,z,d)
  if(z< -45)return wardrobeOpen(z,d)
  if(z< -41)return northReturn(x,z,d)
  return approachOpen(x,z,d)
 }
 // Alongside the foyer, not through the raised end of Fællessalen.
 function atLiftLobby(x,z){
  if(gateOpen(x,z))return true
  if(between(x,18.23,25.34)&&z> -64.84)return z< -61.55||besideLift(x,z)
  if(between(x,25.2,28.9)&&Math.abs(z+63.1)<.51)return true
  if(between(x,28,37.92)&&Math.abs(z+56.75)<.51)return true
  return stairReturn(x,z)
 }
 function stairReturn(x,z){
  if(!between(x,27.15,29.12)||!between(z,-64.8,-56.14))return false
  if(x<27.44&&Math.abs(z+60.01)<.57)return false
  return Math.abs(z+61)>.75||Math.abs(x-28.5)<.5
 }
 function approachOpen(x,z,d){
  if(z< -27&&x>36.16)return folketingPassageOpen(x,z)
  if(z< -26)return assemblyPassageOpen(x,z)
  return foyerOpen(x,z,d)
 }
 function assemblyPassageOpen(x,z){
  if(z< -40.43)return false
  if(z< -30.9)return between(x,31.65,34.04)
  return between(x,31.57,z< -26.6?35.75:37.7)
 }
 function foyerOpen(x,z,d){
  if(z> -12.07)return sideLandingOpen(x,z,d)
  if(z< -24.92)return Math.abs(x-48)<.93||between(x,31.57,42.42)
  if(x>53.88)return Math.abs(z-foyerAxis(x))<1.09&&x<outerE+.15
  if(x<(z< -22.06?31.57:34.57))return false
  return vestibuleOpen(x,z)&&receptionOpen(x,z)
 }
 function sideLandingOpen(x,z,d){
  // Leave shoulder room at the gate and the panelled end.
  if(z> -10.91&&x>44)return between(x,45.31,52.69)&&z< -7.65
  return d<1.42||Math.abs(x-48)<1.07&&z< -10.85
 }
 function vestibuleOpen(x,z){
  // The glazed leaves stand open inside the reveal; allow room for the pulls.
  if(Math.abs(x-44.65)<1.12&&Math.abs(z+18.5)>.68)return false
  if(x<34.76&&Math.abs(z+19.38)<1.79)return false
  return !(Math.abs(x-52)<1.67&&z< -24.31)
 }
 function receptionOpen(x,z){
  // Information counter, velvet guides and coat hooks.
  if(insideBox(x,z,36.1,-16.25,.78,2.13))return false
  if(between(x,36.4,37.97)&&Math.abs(Math.abs(z+16.25)-1.3)<.4)return false
  return !(x>49.95&&z> -12.43)
 }

 // First floor: Vandrehallen connects the two chambers through their foyers.
 function upperValid(x,z){
  const d=Math.abs(x-41)
  // The round base straddles the change to the chamber landing.
  if(Math.hypot(z-folketingZ,d)<.92)return false
  if(z< -52.27)return chamberEnd(x,z,d)
  if(x>44.59&&officeOpen(z+18.5,x-41))return true
  if(z>23.25&&x>33.5)return landstingOpen(d,z)
  if(z>13.37)return portraitWalk(x,z)
  return vandrehallenOpen(x,z,d)
 }
 // The reading wing bypasses the chamber threshold along its west wall.
 // The trim on the landing returns reaches Z−52.55. Leave room at the
 // turn for a wide camera without its near plane entering the timber.
 function chamberEnd(x,z,d){
  if(z< -63&&x>=27)return chamberOpen(x-41,z+73)
  if(x<36.05)return readingWing(z+18.5,41-x)
  return chamberLanding(x,z,d)
 }
 // One deep doorway. On the right, two openings straddle a square
 // pier. Keep the cross-arm accessible behind the blue bench.
 function chamberLanding(x,z,d){
  if(x>45.49)return chamberArm(x,z)
  // Carry the clear lane in front of the bench through the arch.
  if(x>44.36)return z> -59.55
  // Folded inner leaves, narrower outer stops, then follow the splay.
  const along=z-portalZ
  if(along<-.7)return d<.62
  if(along<.38)return d<.46
  if(along<1.26)return d<.46+.72*(along-.38)
  if(z< -59.32)return d<2.52 // turning space in front of the bench
  return x>(z< -58.13?38.1:35.98)
 }
 function chamberArm(x,z){
  if(x<47.11)return z> -59.55&&Math.abs(Math.abs(z+56.9)-1.9)<1.02
  // Continue the outer arch's edge past the marble shaft and settee.
  // Beyond its far arm (X 49.81), allow the turn up to the glazed leaf.
  const edge=x<50.16?-59.55:-60.29
  return x<52.44&&z>edge&&z< -53.41
 }
 // Desk-side route in hall coordinates. Pass under the clock, across
 // Gennemgangsværelset and round the dog-leg at the stair lobby.
 function readingWing(u,v){
  if(v<8.98){
   const half=v<6.79?1.01:.61
   return Math.abs(u+38.6)<half
  }
  if(v<14.46)return portraitRoom(u,v)
  if(v<15.44)return Math.abs(u+41.15)<.51
  if(u> -46.5)return liftLandingOpen(u,v)
  if(u> -47.55)return Math.abs(v-17.25)<.419
  return readingRoom(u,v)
 }
 function liftLandingOpen(u,v){
  if(stairBlocksLobby(41-v,u-18.5))return false
  if(v>=18.35&&u>=-43.09)return false
  return u< -40.59&&v<22.74
 }
 function portraitRoom(u,v){
  if(!between(u,-41.94,-34.86))return false
  if(u< -41.08&&v<10.69)return false
  if(u< -41.72&&v<13.02)return false
  return !(u> -39.94&&v>13.45)
 }
 function readingRoom(u,v){
  if(u< -57.85||v>32.8)return false
  if(u> -48.35&&between(Math.abs(v-17.25),.419,1.19))return false
  if(v<22.7)return readingAisles(u,v)
  if(v<24.07)return Math.abs(u+52.7)<1.81
  // Pad both short ends and the outside of the bent stool backs.
  const table=readingTable,run=readingCabinet
  if(insideBox(u,v,table.u,table.v,table.length/2+.32,1.56))return false
  return !insideBox(u,v,run.u,run.v,.75,run.length/2+.32)
 }
 function readingAisles(u,v){
  if(v<15.65)return false
  if(insideBox(u,v,-49.91,20.1,2.4,2.42))return false
  return !insideBox(u,v,-55.53,19.1,2.02,2.72)
 }
 // Through the clock passage, narrowing between the splayed leaves.
 // The room extends alongside the chamber, beyond its entrance plane.
 function clockWalk(x,z){
  const offset=Math.abs(z-19.75)
  if(x>=31.08)return offset<(x>33.65?.73:.4)
  // Leave an outer circuit between the conference chairs and wall rows.
  if(x<=21.5||offset>=3.33)return false
  if(!insideBox(x,z,26.2,19.75,4.2,2.92))return true
  // The break in the short run leads past two monitors into the centre.
  if(x>27.4)return offset<.33
  return x>25.3&&offset<1.06
 }
 function portraitLanding(x,z){
  if(x<37.13)return clockWalk(x,z)
  // Pad the bowed face by 30 cm and keep the pocket behind it closed.
  if(z>21.18&&x<38.69&&(x-35.843)**2+(z-23.77)**2<2.97**2)return false
  if(z>22.39&&between(Math.abs(x-41),1.25,2.16))return false // open leaves
  return x<42.53||z<22.88 // writing shelves left of the door
 }
 // Body clearances in world metres. The near respond belongs to a
 // solid return; the two clear passages flank the central square post.
 function portraitWalk(x,z){
  if((x-41)**2+(z-landstingZ)**2<.92**2)return false
  if(x<44.48)return portraitLanding(x,z)
  if(x<46.12)return Math.abs(Math.abs(z-19.9)-1.9)<.99
  return x<52.57&&z>16.53&&z<22.87
 }
 function landstingOpen(d,z){
  // Through the portal, then around the tables or along the centre aisle.
  if(z<24.14)return d<1.25
  if(z<24.88)return d<1.36
  return d<6.94&&z<39.30&&(d<1.62||d>6.27||z<26.26||z>38.03)
 }
 function upperLandingBlocked(d,z){
  if(z>7.12&&d>6.03)return true
  return d>6.43
 }
 function vandrehallenOpen(x,z,d){
  // Beyond the hall wall, the room has its own returns and furniture.
  if(x>47.43&&Math.abs(z+18.5)<7)return conversationOpen(z+18.5,41-x)
  if(upperLandingBlocked(d,z)||hallFurniture(x,z))return false
  // The low end of each well has a cross-guard; enter only from its high end.
  const a=Math.abs(z+18.5),run=a-8.5
  if(between(run,-.58,14.4)&&d<2.4)return run>13.94&&d<1.42
  if(Math.hypot(a-guardPier,d)<.78)return false
  return galleryOpen(x,z)
 }
 function galleryOpen(x,z){
  // Keep one solid boundary across the blind recesses and both end returns.
  if(z< -45&&x>47.10)return false // closed door and handles in the last bay
  if(between(z,-45.4,-26.10)&&x>44.59)return false
  for(const [u,v] of galleryBronzes){
   if(insideBox(x,z,41-v,u-18.5,.61,.61))return false
  }
  // Carry the Grundloven exclusion through to the wall behind the case.
  return !(Math.abs(z-lawCase.z)<lawCase.width/2+.24&&x>=lawCase.x-lawCase.depth/2-.25)
 }

 return {outsideValid,groundValid,upperValid}
}

// Allow the full lower stair lane to step back onto the flat apron.
function besideLift(x,z){
 return x>=22.93&&z< -59.3
}

// A ground-floor route branches off above the two stone runs.
// The central flight has its own stair state from the far edge of the landing.
function between(value,low,high){return value>low&&value<high}
function onSnapSide(x,z){return z>=-10+stoneApron.start&&x<44.6||z>=-7}
function snapOpen(x,z){
 if(z>=23.3)return diningOpen(x,z)
 if(z>=6)return cafeOpen(x,z)||greenOpen(x,z)
 if(z> -7.91)return stairPassageOpen(x,z)
 if(z< -9.35)return Math.abs(x-41)<1.42
 if(z<=-8.45)return x>36.9&&x<43.61
 return entryLane(x)
}
function entryLane(x){
 return Math.abs(x-41)<1.33||x>37.04&&x<38.4||x>43.4&&x<43.61
}

function wardrobeOpen(z,d){
 return d<3.12&&(z> -51.48||d>.86)
}
function coatLobby(x,z,d){
 if(d>=3.28)return false
 if(z< -57.95&&x<39.41)return false // curved counter
 return true
}
function northReturn(x,z,d){
 // The visitor stair turns back against the east arm; keep inside its cheek.
 if(x<36.92||x>(z< -43.86?44.28:43.78))return false
 if(z> -41.57)return x<38.4||x>43.35
 return z> -44.41||d<3.12
}
