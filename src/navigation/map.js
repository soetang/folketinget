import {outsideMap} from '../map.js'
import {halfFlight,nosings,wingFront} from './assembly.js'
import {redX,redZ,redYaw,inGroupRoom} from './red-route.js'

export function createWalkMap(rooms,walkState,{$}){
const {portalZ}=rooms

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
  placeAt:x=>inGroupRoom(x)?'Gruppeværelse':15
 },
 visitor:{
  label:'Logetrappen og tilhørerlogen',projection:[1.1,0,0,1.1,8.9,77],
  placeAt(x,z){
   if(walkState.visitorLayer!=='gallery')return 21
   return z> -58.5?22:20
  }
 },
 ground:{
  label:'Stueetagen',projection:[0,.91,-.91,0,31.25,-9.3],
  placeAt:withMainStairsAndLift(groundRoom)
 },
 upper:{
  label:'1. sal – Statsministerportrætter i Vandrehallen foran Landstingssalen · Landstingets Læsesal (1926, skitse)',
  projection:[0,.75,-.75,0,39.25,.2],
  placeAt:withMainStairsAndLift(upperRoom)
 }
}
function walkLayer(){
 if(walkState.mode==='red')return 'red'
 if(walkState.visitorLayer)return 'visitor'
 if(walkState.mode==='outside')return 'grounds'
 return walkState.upper?'upper':'ground'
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
  if(walkState.stair||atStairLanding(x,z))return 10
  if(walkState.riding||Math.abs(x-35.5)<2.45&&z< -26&&z> -31.5)return 13
  return roomAt(x,z)
 }
}
function atStairLanding(x,z){
 if(Math.abs(x-41)>=2)return false
 return (z>=-41&&z<=(walkState.upper?-27:-24))||(z>=(walkState.upper?-10:-13)&&z<=4)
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
 if(z<portalZ+8.2)return 'Foyeren ved Folketingssalen'
 if(z>14&&x<36.47)return x<32.15?'Landstingets Læsesal (1926, skitse)':'Passagen under uret'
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
  plan.style.cssText=`display:block;border-radius:10px;pointer-events:none;width:100%;max-height:30vh;${outside?'height:auto;aspect-ratio:1;background:#eee7d8':'height:auto;aspect-ratio:108/56;background:#f2eee5'}`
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
     <path stroke="#863143" stroke-width="1.6" d="M${redX} -28V-23"/>
     <circle cx="48" cy="-25.5" r="1.25" fill="#006758" stroke="white"/>`
    labels=[[87,11,'Tilhørerlogen',27,53,-60.8],[22,36,'Logens foyer',26,29,-38.5],
            [86,43,'Logetrappen',25,52,-31],[29,51,'Den Røde Gang',30,redX,-23],[86,51,'Forhallen',19,48,-25.5]]
   }else if(layer==='red'){
    drawing=`
     <path d="M-2 4H2V36H-2Z" fill="#edc0b9"/>
     <path d="M0 4V36" stroke="#fffdf7" stroke-width="1.75"/>
     <path d="M2.48 13H10.48V25H2.48Z" fill="#d1e6dd"/>
     <path d="M2 19H2.48" stroke="#fffdf7" stroke-width="2.1" stroke-linecap="square"/>
     <rect x="4.08" y="15" width="4.8" height="8" rx=".7" fill="#518073" stroke="none"/>
     <path d="M-1 36V40H1V36" fill="#f3cf86"/>
     <path d="M0 36V39M-.55 38.45L0 39L.55 38.45" stroke="#863143" stroke-width=".4" fill="none"/>`
    labels=[[19,33,'Til Logetrappen',29,1,39],[89,33,'Den Røde Gang',30,2,9],
            [56.4,51,'Gruppeværelse',29,10.48,19]]
   }else if(layer==='upper'){
    // Door reveals at both ends of Vandrehallen, two tables in
    // Landstingssalen and the centre aisle facing the dais.
    drawing=`
     <path d="M34 -52.8H48V-45H45.21V-26.5H48V-10.3H46.71V14H34Z"/>
     <path fill="#efdcc2" d="M35.4 -52.8V-61H39.5V-63H42.5V-61H53V-52.8Z
      M36.5 14V18.55H32.15V20.95H36.5V23.7H39.4V24H42.6V23.7H53V16.1H45.3V14Z"/>
     <path fill="#d1e6dd" d="M20.5 15.4H32.15V24.1H20.5Z M33.5 24H48.5V40H33.5Z M28.6 -63V-77.5H53.4V-63Z"/>
     <path stroke="#fffdf7" stroke-width=".9" d="M32.15 19V20.5M39.6 -63H42.4M35.8 -52.8H45.7M36.9 14H44.9M39.5 24H42.5"/>
     <path fill="#518073" stroke="none" d="M23.64 17.57H24.76V21.93H23.64Z M35 26H39V38H35Z M43 26H47V38H43Z M37.6 -77H44.4V-74H37.6Z"/>
     <path d="M30.6 -75Q31 -65 40 -64 M51.4 -75Q51 -65 42 -64
      M33 -75Q33 -67.7 40 -66.5 M49 -75Q49 -67.7 42 -66.5
      M35.4 -75Q35.4 -70 40 -69 M46.6 -75Q46.6 -70 42 -69" fill="none" stroke="#36685d" stroke-width="1.1"/>
     <path fill="#92623e" stroke="none" d="M45.8 -26H48V-23H45.8Z M46.6 -2H47.34V0H46.6Z"/>
     <path fill="#62676b" stroke="none" d="M38.38 22.96A2.663 2.663 0 0 0 37.22 21.49L36.97 21.91A2.173 2.173 0 0 1 37.91 23.11Z"/>
     <path d="M39.39 23.78L39.2 22.71M42.61 23.78L42.8 22.71" stroke="#885925" stroke-width=".16"/>
     <path d="M44.87 19.47h.86v.86h-.86Z" fill="#70655a"/>
     <circle cx="41" cy="15.5" r=".48" fill="#70655a"/>
     <path d="M45.87 -57.33h.86v.86h-.86Z" fill="#70655a"/>
     <path fill="#92623e" d="M35.6 -58.6Q37.6 -58.6 37.6 -60.8H35.6Z M44.1 -60.8H46V-59.8H44.1Z"/>
     <circle cx="41" cy="-45" r=".48" fill="#70655a"/>
     ${lift}${stairs}`
    labels=[[16.8,14,'Landstingssalen',30,33.5,32],[47,14,'Læsesal (1926)',26,23,15.4],
            [45,20.5,'Vandrehallen',25,34,-18.5],
            [90,14,'Folketingssalen',30.2,28.6,-71],[67,18.5,'Paternoster',21,33.3,-30.5],
            [17,46,'Portrætter',20,53,19.9],[40,43,'Læsesalen',20.5,47,-1],
            [55,51.5,'Grundloven',22.4,48,-24.4],[70,43,'Galleriet',16,45.21,-36],[85,45,'Foyer',10.6,53,-56.9]]
   }else{
    // Behind the paternoster the corridor turns twice to pass the landing.
    drawing=`
     <path d="M34 -11.5V-22H31V-45H45V-41H34.6V-31.6H33.3V-29H38.7V-27H43V-25.5H54.5V-11.5Z"/>
     <path fill="#efdcc2" d="M37 -45H45V-61H37Z M44.7 -11.5H53.3V-7H44.7Z"/>
     <path d="M44.7 -10.1V-8.4M53.3 -10.1V-8.4" stroke="#996747" stroke-width=".92"/>
     <path fill="#d1e6dd" d="M30 -77H52V-61H30Z"/>
     <g transform="translate(41 -69) scale(-1 1)" stroke="#885925">
       <path fill="#efdcc2" d="M11 -7H${wingFront}V7H11Z"/>
       <path fill="#f3cf86" d="M${nosings[0]} -${halfFlight}H${nosings.at(-1)}V${halfFlight}H${nosings[0]}Z"/>
       <path stroke-width=".15" d="${nosings.map(edge=>'M'+edge+' -'+halfFlight+'V'+halfFlight).join(' ')}"/>
     </g>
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
return {walkPlans,walkLayer,drawWalkMap}
}
