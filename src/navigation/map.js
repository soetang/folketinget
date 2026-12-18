import {stormPlace} from '../city/southern-spans.js'
import {onStableWalk} from '../ridebanen/stable-plan.js'
import {onMuseumSquare,onVindebrogade} from '../city/museum-square.js'
import {boxPlan,boxMap} from '../chamber/box-seats.js'
import {folketingZ,landstingZ} from '../vandrehallen/landing-plan.js'
import {approaches,stairFlights,stairRun,wideSteps} from './elevation.js'
import {royalPlans,royalMap} from './royal-map.js'
import {inChapel} from '../city/slotskirke-plan.js'
import {eastLink,westLink,archiveWidth,proviant} from '../exterior/palace-links.js'
import {innerW,outerE,outerW,entryZ,guardTie,towerZ,foyerTie} from '../exterior/palace-plan.js'
import {outsideMap} from '../map.js'
import {onToejhusgade} from '../exterior/toejhusgade.js'
import {byLawCase,lawCase} from '../vandrehallen/constitution.js'
import {officeMap,officePlace} from '../vandrehallen/office-plan.js'
import {halfFlight,nosings,wingFront,entryEdges} from './assembly.js'
import {redX,redZ,redYaw,redDoorZ,inGroupRoom} from './red-route.js'

export function createWalkMap(rooms,walkState,{$,windowPlaces,revealFront}){
const {portalZ}=rooms

// Each plan names the walker's location and projects it onto the same map.
// A place is either a destination index or a local name without its own stop.
// Look in from Rigsdagsgården on the two main floors; face the dais
// on the enlarged visitor plan.
const walkPlans={
 ...royalPlans,
 box:boxPlan,
 grounds:{
  label:'Slottet og gårdportene',projection:[.852,1.341,-1.272,.821,542,269],
  placeAt:groundsPlace
 },
 red:{
  label:'2. sal – Den Røde Gang og et gruppeværelse (skitse)',projection:[0,2.25,-2.25,0,99,21.5],
  areaPrefix:'2. sal · ',selectedStop:15,
  placeAt:x=>inGroupRoom(x)?'Gruppeværelse':15
 },
 visitor:{
  label:'Trappe og tilhørerloge (skitse)',projection:[1.1,0,0,1.1,8.9,77],
  placeAt(x,z){
   if(walkState.visitorLayer!=='gallery')return 21
   return z> -58.5?22:20
  }
 },
 ground:{
  label:'Stueetagen – Snapstinget, Forhallen, Fællessalen og trappen fra Kongeporten',projection:[0,.75,-.75,0,39.25,.2],
  placeAt:withMainStairsAndLift(groundRoom)
 },
 upper:{
  label:'1. sal – Vandrehallen med syv åbne samtalerum, Læsepulten og to døre til Samtaleværelset · '+
   'Statsministerportrætter foran Landstingssalen · Landstingets Læsesal (nu mødelokale, formentlig 1-133) via passagen under uret · '+
   'Paternoster og Læseværelserne via Gennemgangsværelset ved Folketingssalen · Formandsværelser og kontorer (1926, skitse)',
  projection:[0,.75,-.75,0,39.25,.2],
  placeAt:withMainStairsAndLift(upperRoom)
 }
}
function walkLayer(){
 if(walkState.mode==='royal')return walkState.upper?'royal':'arrival'
 if(walkState.mode==='lobby')return 'ground'
 if(walkState.mode==='box')return 'box'
 if(walkState.mode==='red')return 'red'
 if(walkState.visitorLayer)return 'visitor'
 if(walkState.mode==='outside')return 'grounds'
 return walkState.upper?'upper':'ground'
}
function groundsPlace(x,z){
 if(onStableWalk(x,z)&&x>=60.9)return 34
 if(!onMuseumSquare(x,z))return palacePlace(x,z)
 const crossing=stormPlace(x,z)
 if(crossing)return crossing
 if(onVindebrogade(x,z))return 'Vindebrogade'
 return 'Bertel Thorvaldsens Plads'
}
function palacePlace(x,z){
 if(z>195)return 7
 if(inChapel(x,z))return 'Christiansborg Slotskirke'
 if(z< -78.5)return 6
 const front=frontCourt(x,z)
 if(front)return front
 if(onToejhusgade(x,z))return 'Tøjhusgade'
 return sideCourt(x,z)??centralGrounds(x,z)
}
function frontCourt(x,z){
 const link=x<0?westLink:eastLink
 if(x<link.left||x>link.right)return
 if(z<link.front)return 6
 if(z<=link.rear&&Math.abs(x-link.axis)<=link.radius)return 19
}
function sideCourt(x,z){
 // Keep the east court label through the arch, up to the street.
 if(z>41)return
 if(x>=eastLink.right&&x<=eastLink.right+archiveWidth)
  return Math.abs(z-proviant.z)<=proviant.r?'Proviantpassagen':'Rigsarkivet'
 if(Math.abs(x-outerE)<1&&Math.abs(z-entryZ)<1.6)return 9
 if(x>=outerE)return 8
 if(x<=outerW)return 27
}
function centralGrounds(x,z){
 if(x>=innerW&&x<=-20&&Math.abs(z-guardTie.z)<4.5)return 'Dronningeporten'
 if(z<=25)return z<towerZ?16:1
 if(Math.hypot(x,z-61)<10)return 17
 if(Math.hypot(x,z-104)<8)return 18
 return 0
}
// The main stairs and paternoster take precedence over rooms on both floors.
function withMainStairsAndLift(roomAt){
 return (x,z)=>{
  if(walkState.stair||atStairLanding(x,z))return 10
  if(walkState.riding||x>=17.7&&x<=22.5&&z>=-64.5&&z<=-58.9)return 13
  return roomAt(x,z)
 }
}
function atStairLanding(x,z){
 const run=stairRun(z)
 const lower=!walkState.upper&&run<0
 return Math.abs(x-41)<(lower?wideSteps.width/2:2)&&run<=14&&run>=(lower?wideSteps.start-.32:0)
}
// West of Fællessalen the passage bends around the side stair.
function inLiftPassage(x,z){
 if(x<26.05||x>=37)return false
 if(x<27.15)return z>=-64.25&&z<=-61.95
 return z>=(x<=29.65?-64.9:-57.9)&&z<=-55.6
}
function assemblyEnd(x,z){
 if(x>=17.65&&x<26.05&&z>=-65.5&&z<=-58.5)return 'Forrummet ved paternosteren'
 if(inLiftPassage(x,z))return 'Portrætgangen til paternosteren'
 if(z< -61)return 12
 return z< -52.25?'Foyeren ved Fællessalen':'Garderoben ved Folketingstrappen'
}
function groundRoom(x,z){
 if(z>=-41&&z< -27&&x>36.16)return 'Gangen ved Folketingstrappen'
 if(z>=6)return snapPlace(x,z)
 return foyerPlace(x,z)
}
function snapPlace(x,z){
 if(z>=23.3)return 33
 if(x<31&&z>13)return 'Restaurant'
 return 'Snapstinget · café'
}
function foyerPlace(x,z){
 if(z>=-9.48)return lowerLanding(x,z)
 if(walkState.mode==='lobby')return 'Trappen ved paternosteren'
 if(x<17.7)return 'Kongeporten · historisk forbindelse'
 if(z< -41)return assemblyEnd(x,z)
 if(x>44&&z> -11.5)return 'Sidegang'
 if(Math.abs(x-48)<1.5&&z< -23.5)return 21
 return 9
}
function lowerLanding(x,z){
 return z>=-7||x<44.6?'Gangen til Snapstinget':'Sidegang'
}
function upperRoom(x,z){
 const office=officePlace(z+18.5,x-41)
 if(office)return office
 if(z<portalZ+8.2)return chamberEnd(x,z)
 if(z>14)return landstingEnd(x,z)
 if(x>=48.25&&Math.abs(z+18.5)<6.6)return 24
 if(x<41-revealFront&&windowPlaces.some(b=>Math.abs(z+18.5-b.x)<b.clear))return 'Samtalerum i Vandrehallen'
 return vandrehallenPlace(x,z)
}
function landstingEnd(x,z){
 if(x<32.15)return 26
 if(z>24)return 11
 return x<36.47?'Passagen under uret':23
}
// The return lobby and reading room run alongside the chamber, past its sill.
function chamberEnd(x,z){
 if(x<26.05)return z< -65.5?25:'Forrummet til Læseværelserne'
 if(z< -62)return 5
 if(x<35.4)return 'Gennemgangsværelset'
 return 'Foyeren ved Folketingssalen'
}
function vandrehallenPlace(x,z){
 if(x<=43||z>7)return 2
 if(byLawCase(x,z))return 14
 if(z>=-45&&z< -30)return 3
 if(z> -6)return 4
 return 2
}
function drawWalkMap(x,z,layer=walkLayer()){
 // The red drawing is in corridor metres. Rotate the heading with the dot.
 let heading=walkState.yaw
 if(layer==='red'){x=redX-x;z=redZ-z;heading-=redYaw}
 const {projection,label}=walkPlans[layer]
 const [a,b,c,d,e,f]=projection
 const outside=layer==='grounds'
 const w=outside?768:108,h=outside?768:56
 const chart=$('chart'),dot=$('dot')
 if(chart.dataset.plan!==layer){
  const plan=chart.querySelector('svg')||document.createElementNS('http://www.w3.org/2000/svg','svg')
  chart.insertBefore(plan,dot)
  plan.style.cssText=`display:block;border-radius:10px;pointer-events:none;width:100%;${outside?'height:auto;aspect-ratio:1;background:#eee7d8':'height:auto;aspect-ratio:108/56;background:#f2eee5'}`
  plan.setAttribute('viewBox',`0 0 ${w} ${h}`)
  plan.setAttribute('preserveAspectRatio','none')
  plan.setAttribute('role','img')
  plan.setAttribute('aria-label',label)
  plan.innerHTML=outside?outsideMap():indoorMap(layer,projection)
  chart.dataset.plan=layer
 }
 // Project the camera's forward vector with the same basis as the plan.
 const dx=-Math.sin(heading),dz=-Math.cos(heading)
 dot.style.rotate=Math.atan2(a*dx+c*dz,-b*dx-d*dz)+'rad'
 dot.style.left=`clamp(8px, ${100*(a*x+c*z+e)/w}%, calc(100% - 8px))`
 dot.style.top=`clamp(8px, ${100*(b*x+d*z+f)/h}%, calc(100% - 8px))`
}
function indoorMap(layer,projection){
   if(layer==='box')return boxMap()
   if(Object.hasOwn(royalPlans,layer))return royalMap(layer,projection)
   return parliamentaryMap(layer,projection)
}
function parliamentaryMap(layer,projection){
   const [a,b,c,d,e,f]=projection
   const visitor=layer==='visitor'
   let drawing,labels
   // World metres, including the narrow passages between rooms. Keep type and
   // the key in viewBox units so they stay upright on both orientations.
   const stairs=`<g fill="#f3cf86" stroke="#885925">
    <path d="M39 -41H43V-29H39Z M39 -8H43V4H39Z"/>
    ${[-1,1].map(dir=>`<g transform="translate(41 ${dir<0?-27:-10}) scale(1 ${dir})">
      ${layer==='ground'?approaches.map(({start,count,going,width})=>
        `<path d="M0 ${start}v${going*count}" stroke="#f3cf86" stroke-width="${width}"/>
         <path d="M0 ${start}v${going*count}" stroke-width="${width}" stroke-dasharray=".08 ${going-.08}"/>`).join(''):''}
      ${stairFlights.slice(approaches.length).map(({start,count,going})=>
        `<path d="M0 ${start}v${going*count}" stroke-width="3.9" stroke-dasharray=".25 1"/>`).join('')}
    </g>`).join('')}
   </g>`
   const sideStair=`<path d="M22.51 -58.5V-53.31H25.59V-58.5Z" fill="#f3cf86" stroke="#885925"/>
     <path d="M24.05 -58.5V-55.51" stroke="#885925" stroke-width="3" stroke-dasharray=".22 .6"/>
     <path d="M${layer==='ground'?23.28:24.82} -59.5V-58.5" stroke="#fffdf7" stroke-width="1"/>`
   const lift=`<path d="M17.94 -61H22.26V-59.1H17.94Z" fill="#84482f" stroke="#643a2b"/>`
   if(visitor){
    // Two pairs of flights share this footprint. The upper branch
    // turns west into the red corridor or crosses north to the gallery.
    drawing=`
     <path fill="#f3cf86" d="M45.2 -25.9H54.3V-29.8H45.2Z"/>
     <path stroke="#966528" stroke-width="3.9" stroke-dasharray=".1 .35" d="M47.08 -27.85H52.83"/>
     <path stroke="#885925" stroke-width=".44" d="M47.08 -27.85H52.83"/>
     <path fill="none" stroke="#006758" stroke-width=".58" d="M48 -25.5V-26.765H53.55V-28.935H46.1V-26.765H48"/>
     <path fill="#fffdf7" d="M45.2 -29.8V-31.5H49.82V-37H52.18V-29.8Z"/>
     <path fill="none" stroke="#006758" stroke-width=".76" d="M46.1 -28V-30.65H51V-38"/>
     <path d="M29 -63H53V-58.5H42.4V-40.3H53V-36.8H29V-40.3H39.6V-58.5H29Z" fill="#fffdf7"/>
     <path d="M29.3 -40H39.6V-37.1H29.3Z M42.4 -40H52.7V-37.1H42.4Z" fill="#efdcc2" stroke="none"/>
     <path d="M30.8 -62H40M42 -62H51.2M30.8 -60.75H40M42 -60.75H51.2M30.8 -59.5H40M42 -59.5H51.2" stroke="#417165" stroke-width=".8"/>
     <path fill="none" stroke="#006758" stroke-width=".65" stroke-dasharray=".65 .7" d="M46.1 -29V-30.65H51"/>
     <path fill="none" stroke="#006758" stroke-width=".92" d="M51 -36.5V-38.5H41V-61.98"/>
     <path fill="#006758" stroke="none" d="M39.4 -50L41 -53L42.6 -50Z M49.5 -32L51 -35L52.5 -32Z"/>
     <path fill="none" stroke="#863143" stroke-width="1.6" d="M46.1 ${redDoorZ}H${redX}"/>
     <circle cx="48" cy="-25.5" r="1.25" fill="#006758" stroke="white"/>`
    labels=[[87,11,'Tilhørerlogen',27,53,-60.8],[22,36,'Logens foyer',26,29,-38.5],
            [86,43,'Trappe til logen',25,52.83,-27.85],[29,51,'Den Røde Gang',30,redX,redDoorZ],[86,51,'Forhallen',19,48,-25.5]]
   }else if(layer==='red'){
    drawing=`
     <path d="M-2 4H2V36H-2Z" fill="#edc0b9"/>
     <path d="M0 4V36" stroke="#fffdf7" stroke-width="1.75"/>
     <path d="M2.48 13H10.48V25H2.48Z" fill="#d1e6dd"/>
     <path d="M2 19H2.48" stroke="#fffdf7" stroke-width="2.1" stroke-linecap="square"/>
     <rect x="4.08" y="15" width="4.8" height="8" rx=".7" fill="#518073" stroke="none"/>
     <path d="M-2 31H-5V33H-2" fill="#f3cf86"/>
     <path d="M-2 32H-4.7M-4.15 31.45L-4.7 32L-4.15 32.55" stroke="#863143" stroke-width=".4" fill="none"/>`
    labels=[[19,33,'Til trappen',29,-4.7,32],[89,33,'Den Røde Gang',30,2,9],
            [56.4,51,'Gruppeværelse',29,10.48,19]]
   }else if(layer==='upper'){
    // Both doors beside the hearth, the straight clock passage and the
    // dogleg from the chamber foyer to the other reading room.
    drawing=`
     <path d="M34 -52.8H48V-45H45.21V-26.5H48.25V-10.3H46.71V14H34Z"/>
     <path fill="#efdcc2" d="M35.4 -52.8V-61H40.2V-61.18H39.88V-63H42.12V-61.18H41.8V-61H53V-52.8Z
      M33.5 -55.4V-58.8H35.4V-55.4Z M17.65 -58.5V-65.5H26.05V-58.5Z
      M36.5 14V18.55H32.15V20.95H36.5V23.7H39.4V24H42.6V23.7H53V16.1H45.3V14Z"/>
     <path fill="#d1e6dd" d="M48.25 -25.1H54.5V-11.9H48.25Z M7.65 -65.5V-76.9H26.05V-65.5Z"/>
     <path d="M17.65 -65.5V-69.05M17.65 -73.35V-76.9"/>
     <g stroke="none" fill="#518073">${windowPlaces.map(({x,clear,table})=>
      `<g transform="translate(${41-table} ${x-18.5})"><circle r=".43"/>
       <path d="M-1 ${clear-.63}h2v.6h-2Z M-1 ${-clear+.03}h2v.6h-2Z"/></g>`).join('')}</g>
     <path fill="#ddd1e1" d="M26.05 -52.8V-61H33.5V-52.8Z"/>
     <path fill="#d1e6dd" d="M20.5 15.4H32.15V24.1H20.5Z M33.5 24H48.5V40H33.5Z M28.6 -63V-77.5H53.4V-63Z"/>
     <path stroke="#fffdf7" stroke-width=".9" d="M48.25 -23.3V-21.6M48.25 -15.4V-13.7
      M35.4 -58.8V-55.4M33.5 -58.03V-56.17M26.05 -60.45V-58.85M23 -65.5H24.5"/>
     <path stroke="#fffdf7" stroke-width=".9" d="M32.15 19V20.5M39.88 -63H42.12M35.8 -52.8H45.7M36.9 14H44.9M39.5 24H42.5"/>
     <path fill="#518073" stroke="none" d="M22.8 17.65H29.6V19.1H28.88V18.37H23.52V21.13H28.88V20.4H29.6V21.85H22.8Z
      M35 26H39V38H35Z M43 26H47V38H43Z M37.6 -77H44.4V-74H37.6Z"/>
     <g fill="#518073" stroke="none">
      <circle cx="51.45" cy="-21.6" r=".83"/><circle cx="51.45" cy="-15.4" r=".83"/>
      <path d="M10.96 -74.11H14.5V-72.66H10.96Z M7.9 -74.88H8.75V-67.52H7.9Z
       M19.68 -74.72h.48v1.37h-.48Z M23.64 -74.72h.48v1.37h-.48Z
       M19.23 -70.06h.91v.91h-.91Z M21.66 -70.06h.91v.91h-.91Z
       M19.23 -67.67h.91v.91h-.91Z M21.66 -67.67h.91v.91h-.91Z"/>
     </g>
     <path d="M30.6 -75Q31 -65 40 -64 M51.4 -75Q51 -65 42 -64
      M33 -75Q33 -67.7 40 -66.5 M49 -75Q49 -67.7 42 -66.5
      M35.4 -75Q35.4 -70 40 -69 M46.6 -75Q46.6 -70 42 -69" fill="none" stroke="#36685d" stroke-width="1.1"/>
     <rect fill="#92623e" stroke="none" x="${lawCase.x-lawCase.depth/2}" y="${lawCase.z-lawCase.width/2}"
      width="${lawCase.depth}" height="${lawCase.width}"/>
     <path fill="#92623e" stroke="none" d="M46.6 -2H47.34V0H46.6Z"/>
     <path fill="#62676b" stroke="none" d="M38.38 22.96A2.663 2.663 0 0 0 37.22 21.49L36.97 21.91A2.173 2.173 0 0 1 37.91 23.11Z"/>
     <path d="M39.39 23.78L39.2 22.71M42.61 23.78L42.8 22.71" stroke="#885925" stroke-width=".16"/>
     <path d="M44.87 19.47h.86v.86h-.86Z" fill="#70655a"/>
     <circle cx="41" cy="${landstingZ}" r=".48" fill="#70655a"/>
     <path d="M45.87 -57.33h.86v.86h-.86Z" fill="#70655a"/>
     <path fill="#92623e" d="M35.6 -58.6Q37.6 -58.6 37.6 -60.8H35.6Z M44.1 -60.8H46V-59.8H44.1Z"/>
     <circle cx="41" cy="${folketingZ}" r=".48" fill="#70655a"/>
     ${officeMap()}${lift}${sideStair}${stairs}`
    labels=[[25,13,'Landstingets Læsesal · mødelokale',47,20.5,19.75],
            [66,13,'Læseværelserne',30,13,-65.5,'82.5 11.6'],
            [55,18,'Gennemgangsværelset',40,28,-52.8,'76.5 16.6'],
            [42,23,'Vandrehallen',24,34,-18.5],[66,23,'Paternoster',21,20.1,-60.05,'80.6 21'],
            [15,47,'Portrætter',18,53,19.9],[35,47,'Læsepulten',19.5,47,-1],
            [59,47,'Grundloven',21,lawCase.x,lawCase.z],[78,47,'Galleriet',14.5,45.21,-36],[92,47,'Foyer',10,53,-59],
            [16,53.5,'Landstingssalen',29,48.5,40,'1.6 49'],
            [49,53.5,'Samtaleværelset',31,54.5,-13,'45.8 49'],[91,53.5,'Folketingssalen',30,53.4,-77.5,'101 49']]
   }else{
    // The corridor from the assembly foyer turns twice before the lift lobby.
    drawing=`
     <path fill="#efdcc2" d="M36.4 -10H44.56V-7H45.6V8H43.7V22H41.6V23.3H38V22H35.8V20H31V23.1H18.7V14H31V17.6H35.8V8H36.4Z"/>
     <path fill="#efdcc2" d="M36.16 -27V-41H44.95V-27Z"/>\n     <path d="M39 -8V4H43V-8"/>
     <path fill="#d1e6dd" d="M32.4 23.3H47V38.7H32.4Z"/>
     <path fill="#efdcc2" d="M37.2 28.5H42.1V33.9H37.2Z"/>
     <path d="M34 -11.5V-22H31V-41H34.6V-31.5H36.16V-27H43V-25.5H54.5V-11.5Z"/>
     <path fill="#efdcc2" d="M36.16 -41V-45H37V-61H45V-43.6H44.05V-41Z M44.7 -11.5H53.3V-7H44.7Z"/>
     <path fill="#efdcc2" d="M17.65 -58.5V-65.5H26.05V-64.25H29.65V-57.9H37V-55.6H27.35V-61.95H26.05V-58.5Z"/>
     <path d="M16.18 -59H17V-63.1H18.5" fill="none" stroke="#885925" stroke-width="1.85"/>
     <path d="M16.18 -59H17V-63.1H18.5" fill="none" stroke="#f3cf86" stroke-width="1.16"/>
     <path stroke="#fffdf7" stroke-width=".95" d="M37 -57.9V-55.6"/>
     <path d="M44.7 -10.1V-8.4M53.3 -10.1V-8.4" stroke="#996747" stroke-width=".92"/>
     <path fill="#d1e6dd" d="M30 -77H52V-61H30Z"/>
     <g transform="translate(41 -69) scale(-1 1)" stroke="#885925">
       <path fill="#efdcc2" d="M11 -7H${wingFront}V7H11Z"/>
       <path fill="#f3cf86" d="M${nosings[0]} -${halfFlight}H${nosings.at(-1)}V${halfFlight}H${nosings[0]}Z"/>
       <path stroke-width=".15" d="${nosings.map(edge=>'M'+edge+' -'+halfFlight+'V'+halfFlight).join(' ')}"/>
     </g>
     <path fill="#885925" d="M40.5 -52.75h1v1h-1Z"/>
     <path fill="#efdcc2" d="M34.55 -61H47.45V-62.35H34.55Z"/>
     <path stroke-width=".15" d="${entryEdges.map(edge=>'M38.3 '+edge+'h5.4').join(' ')}"/>
     <path stroke="#fffdf7" stroke-width=".95" d="M39.6 -61H42.4M36.8 -41H38.8M43.1 -41H44M47 -11.5H49M54.5 -20V-17"/>
     <path d="M${foyerTie.x} ${foyerTie.z-1.5}L${outerE} ${entryZ-1.5}v3L${foyerTie.x} ${foyerTie.z+1.5}"/>
     <path stroke="#518073" stroke-width="4.8" stroke-dasharray=".75 .6" d="M37.5 -74.5V-69.7M44.5 -74.5V-69.7M37.5 -68.3V-65M44.5 -68.3V-65"/>
     <path d="M46.8 -25.5V-25.9H45.2V-29.8H54.3V-25.9H49.2V-25.5" stroke="#885925" fill="#f3cf86"/>
     <path d="M47.08 -27.85H52.83" stroke="#885925" stroke-width="3.9" stroke-dasharray=".12 .38"/>
     <path d="M39 -11.5V-10H43V-11.5" fill="#fffdf7"/>
     ${lift}${sideStair}${stairs}
     <path d="M47 -25.5H49" stroke="#fffdf7" stroke-width=".95"/>
     <path fill="#006758" stroke="none" d="M${outerE} ${entryZ-.7}L54.5 -19.2H51V-20.6L48 -18.5L51 -16.4V-17.8H54.5L${outerE} ${entryZ+.7}Z"/>`
    labels=[[12,14,'Snapstinget',21,39.7,31],[37,14,'Hovedtrappen',23,39,-2],[47,6,'Forhallen',17,34,-18.5,'51 7.4'],
            [70,6,'Paternoster',21.5,20.1,-60.05,'81 5'],[95.5,6,'Fællessalen',22,30,-69],
            [13,6,'Restaurant',18,24,18.7,'23 6.5'],
            [17.5,46,'Sidegang (skitse)',30,53.3,-9.25],[42.5,46,'Indgang',14,outerE,entryZ,'50.5 44.5'],
            [69,46,'Trappe til logen',24,54.3,-27.85],[89,46,'Foyer',11,45,-56]]
   }

   // Reserve fixed widths for long Danish names, including on fallback
   // fonts. Leaders terminate on the projected room, never on a text box.
   const captions=labels.map(([x,y,name,width,wx,wz,anchor])=>{
    const px=a*wx+c*wz+e,py=b*wx+d*wz+f
    const start=anchor??(visitor?`${x+Math.sign(px-x)*(width/2+1.5)} ${y-1.4}`:`${x} ${py>y?y+1.4:y-4.4}`)
    return `<path d="M${start}L${px} ${py}" stroke="#766550" stroke-width=".42"/>
     <circle cx="${px}" cy="${py}" r=".72" fill="#665442"/>
     <text x="${x}" y="${y}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${name}</text>`
   }).join('')
   return `<rect width="108" height="56" fill="#f5f0e5"/>
    <g transform="matrix(${a} ${b} ${c} ${d} ${e} ${f})" fill="#fffdf7" stroke="#63523e" stroke-width=".65" stroke-linejoin="round">${drawing}</g>
    <g text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="4" fill="#213744">
     ${captions}
     ${planKey(layer)}
    </g>`
}
// The ground plan uses the top row for room labels. Keep its key below them.
function planKey(layer){
   const visitor=layer==='visitor'
   const key=layer==='red'?`
    <rect width="108" height="8.5" fill="#213744"/>
    <text x="21" y="5.9" font-size="4.5">2. sal · Skitse</text>`:visitor?`
    <rect width="34" height="24" rx="2" fill="#213744"/>
    <text x="17" y="6.3" font-size="4.4">Til logen</text>
    <path d="M4 12H10M8 10L10 12L8 14" stroke="#91e4cd" stroke-width="1" fill="none"/>
    <text x="19" y="13.4">Rute</text>`:floorKey(layer==='upper')
   return `<g fill="#fffdf7" transform="translate(0 ${layer==='ground'?47.5:0})">${key}
      <g transform="translate(${visitor?'7 19':layer==='red'?'82 4.5':'57 4.5'})">
       <circle r="1.85" fill="#aa112c" stroke="white" stroke-width=".75"/>
       <text x="13.5" y="1.35">Du er her</text>
      </g>
     </g>`
}
// Leave space beside the key for the lift lobby and Læseværelserne.
function floorKey(upper){
   return `<rect width="82" height="8.5" fill="#213744"/>
    <text x="${upper?10:11}" y="5.9" font-size="${upper?4.5:3.5}">${upper?'1. sal':'Stueetagen'}</text>
    <g transform="translate(${upper?-20:-18} 0)">
     <path fill="#f3cf86" d="M40 2.4H47V6.2H40Z"/>
     <path d="M41.4 2.4V6.2M42.8 2.4V6.2M44.2 2.4V6.2M45.6 2.4V6.2" stroke="#885925" stroke-width=".45"/>
     <text x="61" y="5.8">${upper?'Trappe ned':'Trappe op'}</text>
    </g>`
}
return {walkPlans,walkLayer,drawWalkMap}
}
