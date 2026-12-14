import {arrivalName} from '../royal/arrival.js'
import {royalDoors,royalRooms,doorAlongZ} from '../royal/plan.js'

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
  label:'Fra Dronningeporten gennem Drabantsalen til Kongetrappen',
  projection:[0,1.09,-1.09,0,15,65.5],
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
  <path fill="#f3cf86" d="M-21.9 -60.4v7h3.8v-7Z"/>
  <path stroke="#885925" stroke-width="3.8" stroke-dasharray=".46 1" d="M-20 -59.4v6"/>
  <path stroke="#fffdf7" stroke-width="1.1" d="${royalDoors.map(doorway).join(' ')}"/>`
}

// Caption centre, baseline, reserved width, leader start and world anchor.
// Use the open court for type so the live heading marker can cross any room.
const upperLabels=[
 [25,4.4,'Alexandersalen',28,36,5.6,-45.6,23],
 [55,4.4,'Taffelsalen',20,55,5.6,-53.8,-7],
 [84,4.4,'Danske Galleri',26,84,5.6,-53.8,-45],
 [25,36.6,'Kongens Håndbibliotek',42,32,32.2,-26.3,20.4],
 [67,31.5,'Riddersalen',21,70,27.5,-31.6,-45],
 [65,38.5,'Kongetrappen',25,79,37,-20,-53.4],
 [68,45.5,'Tårnsalen',18,78.5,44,-.8,-49.4],
 [77,53.8,'Tronsalen',18,87.5,52.4,8,-71.5]
]

// The gate steps lead straight into the hall. Kongetrappen rises along
// x first, then turns at the landing for the last flight towards -z.
function arrivalDrawing(){
 const columns=[-35,-41,-47].map(z=>
  `<circle cx="-45" cy="${z}" r=".75"/><circle cx="-40" cy="${z}" r=".75"/>`).join('')
 return `<path d="M-54.5 -25.58H-52.1V-27.5H-32.8V-24H-31V-23.68H-32.8V-21.5H-52.1V-23.42H-54.5"/>
  <path fill="#b9ded2" d="M-49.5 -31H-35.5V-55.5H-49.5Z"/>
  <g stroke="none" fill="#518073">${columns}</g>
  <path d="M-35.5 -51.65H-30.8V-51H-18.4V-60.4H-21.52V-54.12H-27.4V-59.9H-30.8V-53.55H-35.5Z"/>
  <path fill="#f3cf86" d="M-44.05 -26.4H-40.95V-30.3H-44.05Z
   M-27.4 -51H-22V-54.12H-27.4Z M-21.52 -54.6H-18.4V-59.08H-21.52Z"/>
  <path stroke="#885925" stroke-width="3.1" stroke-dasharray=".32 .74"
   d="M-42.5 -26.4V-30.3M-27.4 -52.6H-22M-20 -54.6V-59.08"/>
  <path fill="none" stroke="#006758" stroke-width=".92" d="M-31 -23.84H-33L-35 -24.5H-54.5M-42.5 -24.5V-52.6H-20V-60.4"/>
  <path fill="#006758" stroke="none" d="M-44 -35L-42.5 -38L-41 -35Z M-34 -54.1L-31 -52.6L-34 -51.1Z M-21.5 -58L-20 -61L-18.5 -58Z"/>`
}

const arrivalLabels=[
 [18.5,15,'Dronningeporten',31,35.5,13.6,-47.6,-21.5],
 [62,5.8,'Drabantsalen',25,62,7,-49.5,-43],
 [48,40,'Kongetrappen',26,63,38.6,-24.7,-51],
 [96,45,'Til 1. sal',16,86,43.6,-20,-60.4]
]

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
   ${captions(upper?upperLabels:arrivalLabels,projection)}
   <rect y="47" width="54" height="9" fill="#213744"/>
   <circle cx="29" cy="51.5" r="1.85" fill="#aa112c" stroke="white" stroke-width=".75"/>
   <g fill="#fffdf7">
    <text x="13" y="53" textLength="${upper?10:21}" lengthAdjust="spacingAndGlyphs">${upper?'1. sal':'Indgangen'}</text>
    <text x="42" y="53" textLength="18" lengthAdjust="spacingAndGlyphs">Du er her</text>
   </g>
  </g>`
}