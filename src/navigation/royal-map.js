import {outerW,innerW,royalZ,guardTie} from '../exterior/palace-plan.js'
import {arrivalName} from '../royal/arrival.js'
import {royalDoors,royalRooms,doorAlongZ,bookRooms,danske} from '../royal/plan.js'

const destinations={throne:29,hall:30,library:31,table:32}

export const royalPlans={
 royal:{
  label:'1. sal – De Kongelige Repræsentationslokaler',
  projection:[0,.65,-.65,0,52,44.5],
  placeAt(x,z){
   const room=royalRooms.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)
   if(!room)return 'Kongetrappen'
   return destinations[room.id]??room.name
  }
 },
 arrival:{
  label:'Fra Dronningeporten gennem Drabantsalen til Kongetrappen. '+
   'Til højre fra Prins Jørgens Gård: Dronningetrappen (historisk fortolkning, adgang i dag ikke bekræftet). '+
   'Fra Kongeporten via mellemreposen og under galleriet til Kongetrappen (historisk fortolkning).',
  projection:[0,.84,-.84,0,20,51.8],
  placeAt(x,z){
   const name=arrivalName(x,z)
   return name==='Drabantsalen'?28:name
  }
 }
}

// Keep the door gaps at their model widths, including the outer opening
// onto Kongetrappen. A constant x denotes a wall running along z.
function doorway([x,z,width]){
 const alongZ=doorAlongZ(x,z)
 return alongZ?`M${x} ${z-width/2}v${width}`:`M${x-width/2} ${z}h${width}`
}

function upperDrawing(){
 const rooms=royalRooms.map(({id,name,x0,x1,z0,z1})=>{
  const fill=destinations[id]?'#b9ded2':'#fffdf7'
  return `<rect x="${x0}" y="${z0}" width="${x1-x0}" height="${z1-z0}" fill="${fill}"><title>${name}</title></rect>`
 }).join('')
 return `${rooms}
  <path fill="#f3cf86" d="M-37.1 13.36h2.75V18.7H-37.1Z"/>
  <path stroke="#885925" stroke-width="2.75" stroke-dasharray=".1 .31" d="M-35.725 13.36V17"/>
  <path fill="#f3cf86" d="M-21.8 -60.4v7h3.8v-7Z"/>
  <path stroke="#885925" stroke-width="3.8" stroke-dasharray=".46 1" d="M-19.9 -58.26v3.96"/>
  <path stroke="#fffdf7" stroke-width="1.1" d="${royalDoors.map(doorway).join(' ')}"/>`
}

// Caption centre, baseline, reserved width, leader start and world anchor.
// Use the open court for type so the live heading marker can cross any room.
const upperLabels=[
 [25,4.4,'Alexandersalen',28,36,5.6,-45.6,23],
 [55,4.4,'Taffelsalen',20,55,5.6,-53.8,-7],
 [84,4.4,'Danske Galleri',26,84,5.6,danske.outer,-45],
 [25,36.6,'Kongens Håndbibliotek',42,35,33.2,bookRooms.court,20.25],
 [67,31.5,'Riddersalen',21,70,27.5,-31.6,-45],
 [65,38.5,'Kongetrappen',25,79,37,-20,-53.4],
 [68,45.5,'Tårnsalen',18,78.5,44,-.8,-49.4],
 [77,53.8,'Tronsalen',18,87.5,52.4,8,-71.5]
]

// The blue route passes beneath the gallery to the foot of Kongetrappen,
// separate from the upper exit at the same z. Each tread spans .32 m.
function arrivalDrawing(){
 const columns=[-35,-41,-47].map(z=>
  `<circle cx="-45" cy="${z}" r=".75"/><circle cx="-40" cy="${z}" r=".75"/>`).join('')
 return `<path d="M${outerW} ${royalZ-1.08}L${guardTie.x} ${guardTie.z-1.08}H-52.1V-27.5H${innerW-1.8}V-24H${innerW}V-23.68H${innerW-1.8}V-21.5H-52.1V-23.42H${guardTie.x}L${outerW} ${royalZ+1.08}"/>
  <path d="M-44.5 -21.75V8.82H-34.35V13.36H-37.1V18.88H-31.77V6.3H-36.5V-12H-40.5V-21.75" />
  <path stroke="#885925" stroke-width="2.6" stroke-dasharray=".12 .32"
   d="M-42.5 -21.4V-17.8M-42.5 5.04V6M-37.25 7.56H-34.69M-33.06 9.55V11.79M-35.725 17V13.36"/>
  <path stroke="#518073" stroke-width="1.2" stroke-linecap="round" d="M-40.5 -7.5h.02M-40.5 -3h.02M-40.5 1.5h.02"/>
  <path fill="none" stroke="#245682" stroke-width=".92" d="M-42.5 -24.5V7.56H-33.06V17.85H-35.725V13.36"/>
  <path fill="#245682" stroke="none" d="M-44 -9L-42.5 -6L-41 -9Z"/>
  <path fill="#b9ded2" d="M-49.5 -31H-35.5V-61.36H-49.5Z"/>
  <g stroke="none" fill="#518073">${columns}</g>
  <path d="M-35.5 -57.65H-30.8V-51H-18.54V-60.4H-21.32V-53.8H-28.32V-61.4
   H-17.9V-57H-10.8V-56H-2.23V-62H-10.8V-61H-14.9V-64.4H-30.8V-59.55H-35.5Z"/>
  <path fill="#f3cf86" stroke="none" d="M-3.1 -56H-5.34V-62H-3.1Z M-10.8 -57H-13.68V-61H-10.8Z"/>
  <g stroke="#885925" stroke-dasharray=".12 .2">
   <path stroke-width="6" d="M-3.1 -59H-5.34"/>
   <path stroke-width="4" d="M-10.8 -59H-13.68"/>
  </g>
  <path fill="none" stroke="#245682" stroke-width="1.1" d="M-2.23 -59H-16.4V-62.9H-29.2V-58.6"/>
  <path fill="#245682" stroke="none" d="M-6.5 -60.6L-9.7 -59L-6.5 -57.4Z
   M-21 -64.5L-24.2 -62.9L-21 -61.3Z M-30.8 -61.4L-29.2 -58.6L-27.6 -61.4Z"/>
  <path fill="#f3cf86" d="M-44.05 -26.4H-40.95V-30.3H-44.05Z
   M-30.8 -57.6H-28.32V-54.3H-30.8Z M-27.8 -51H-21.8V-53.8H-27.8Z M-21.32 -54.3H-18.54V-58.26H-21.32Z"/>
  <path stroke="#885925" stroke-width="3.1" stroke-dasharray=".32 .74"
   d="M-42.5 -26.4V-30.3M-29.51 -57.6V-54.3M-27.8 -52.45H-21.8M-19.9 -54.3V-58.26"/>
  <path fill="none" stroke="#006758" stroke-width=".92" d="M${innerW} -23.84H-36.5L-38.5 -24.5H${guardTie.x}L${outerW} ${royalZ}M-42.5 -24.5V-58.6H-29.2V-52.6H-20V-60.4"/>
  <path fill="#006758" stroke="none" d="M-44 -35L-42.5 -38L-41 -35Z M-34 -60.1L-31 -58.6L-34 -57.1Z M-26 -54L-23 -52.45L-26 -50.9Z M-21.5 -58L-20 -61L-18.5 -58Z"/>`
}

const arrivalLabels=[
 [20,4.7,'Dronningeporten',29.5,34,5.6,-47.6,-21.5],
 [18,26.8,'Dronningetrappen',30,7,23.3,-33.06,17.85],
 [86,15,'Drabantsalen',25,72,13.6,-45.5,-61.36],
 [20,31,'Kongetrappen',26,34,29.6,-24.7,-51],
 [93,23,'Under galleriet',25.5,79,21.6,-26.5,-64.4],
 [24,35.3,'Til 1. sal',16,34,33.9,-18.4,-59.6],
 [92,46.5,'Mellemrepos',24,78,45.1,-8.07,-62],
 [32,39.75,'Kongeporten',24,49,38.35,-2.23,-56]
]
const arrivalNote='<text x="32" y="45" fill="#245682" textLength="40" lengthAdjust="spacingAndGlyphs">Historisk fortolkning</text>'

function captions(labels,[a,b,c,d,e,f]){
 return labels.map(([x,y,name,width,sx,sy,wx,wz])=>{
  const px=a*wx+c*wz+e,py=b*wx+d*wz+f
  return `<path d="M${sx} ${sy}L${px} ${py}" stroke="#766550" stroke-width=".42"/>
   <circle cx="${px}" cy="${py}" r=".72" fill="#665442"/>
   <text x="${x}" y="${y}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${name}</text>`
 }).join('')
}

export function royalMap(layer,projection){
 const upper=layer==='royal'
 return `<rect width="108" height="56" fill="#f5f0e5"/>
  <g transform="matrix(${projection.join(' ')})" fill="#fffdf7" stroke="#63523e" stroke-width=".65" stroke-linejoin="round">
   ${upper?upperDrawing():arrivalDrawing()}
  </g>
  <g text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="4" fill="#213744">
   ${captions(upper?upperLabels:arrivalLabels,projection)}${upper?'':arrivalNote}
   <rect y="47" width="54" height="9" fill="#213744"/>
   <circle cx="29" cy="51.5" r="1.85" fill="#aa112c" stroke="white" stroke-width=".75"/>
   <g fill="#fffdf7">
    <text x="13" y="53" textLength="${upper?10:21}" lengthAdjust="spacingAndGlyphs">${upper?'1. sal':'Indgangen'}</text>
    <text x="42" y="53" textLength="18" lengthAdjust="spacingAndGlyphs">Du er her</text>
   </g>
  </g>`
}
