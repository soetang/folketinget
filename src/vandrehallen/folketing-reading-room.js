import {windowCheek,lightPool,archFinish} from './reading-light.js'
import {buildLandingPictures} from '../assets/prints/landing-pictures.js'
import {wallParts} from './wall-parts.js'
import * as T from 'three'
import {buildReadingPrints,frameShadows} from '../assets/prints/reading-prints.js'

const P=Math.PI
const violet=0x665e6a,painted=0xebe6dd
const room=-52.7
export const clockAxis=-38.6

// Hall coordinates. Keep the end of the communal table in the middle
// sash bay and leave a path from the arch along its first row of stools.
export const readingTable={u:room,v:29.04,length:3.55}
export const readingCabinet={u:-47.67,v:28.35,length:7.36}

// Rigsdagen paa Christiansborg (1926), plan 1. sal and plate 14.
// The side gallery under the royal box is closed in this model. Use the
// other connection, via the portrait room and the small stair landing.
export function buildFolketingReadingRoom(geometry,timber,rooms,{head,panelOak}){
  const light=daylight(geometry.paint)
  const oak=timber.panelFinish(0xc69b67,.46)
  const weave=wool(geometry.paint)
  passage(geometry,timber,rooms,panelOak,light,weave)
  lobby(geometry,timber,oak,weave)
  readingShell(geometry,timber,head,light)
  readingFurniture(geometry,timber,oak,weave)
}

function wool(paint){
  const map=paint(64,64,c=>{
    c.fillStyle='#484455';c.fillRect(0,0,64,64)
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      c.fillStyle=(i+j)%2?'#5c5966':'#696676'
      c.fillRect(i*4,j*4,2,3)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(28,30)
  return new T.MeshStandardMaterial({map,roughness:1})
}

// Google E 147° (back to Vandrehallen), 57° (glazed doors), 354°
// (white casing), 237° (deep divided court window).
function passage(geometry,timber,{parquet},oak,light,weave){
  const {face,box}=geometry,{white}=timber
  face(parquet,-38.4,.03,11.225,8.2,7.45,0,-P/2)
  face(weave,-38.4,.036,11.225,7.22,6.54,0,-P/2)
  box(white,-38.4,4.84,11.225,8.2,.18,7.45)
  // Both returns meet the two-metre rough opening. The clock-side
  // plaster ends at v=7.52; finish flush with the room at v=7.64.
  for(const [lo,hi] of [[-42.5,clockAxis-1],[clockAxis+1,-34.3]]){
    panel((lo+hi)/2,7.5,hi-lo,0)
  }
  box(violet,clockAxis,3.725,7.58,2,1.71,.12)
  box(white,clockAxis,4.665,7.5,2,.17,.472)
  passageIndicator(geometry,clockAxis)
  panel(-42.5,11.225,7.45,P/2)
  panel(-42.265,14.95,.47,P)
  panel(-37.28,14.95,5.96,P)
  panel(-34.3,8.8,2.6,-P/2)
  panel(-34.3,13.525,2.85,-P/2)
  sash(geometry,white,light,-34.3,11.1,-P/2)
  lobbyCasing(geometry,timber)
  frame(box,white,clockAxis,7.682,0,.937,.029)
  frame(box,oak,clockAxis,7.3,P,.93)
  box(timber.brass,clockAxis,.044,7.5,1.87,.02,.22)
  for(const s of [-1,1])box(oak,clockAxis+s*.94,1.35,8.23,.092,2.62,.93)
  glazedPair(box,timber,oak,-42.29,11.73,P/2)
  settle(geometry,oak,-41.8,9.17,P/2,2.34)
  for(const x of [-38.54,-36.26])settle(geometry,oak,x,14.18,P,2.13)
  box(white,-41.728,1.306,7.73,1.072,2.558,.126)
  box(painted,-41.728,1.294,7.778,.871,2.426,.061)
  geometry.orb(geometry.iron,-41.728,1.68,7.811,.097,.097,.026)
  box(timber.brass,-41.424,1.11,7.845,.079,.153,.082)
  portraits(geometry,timber)
  ceilingLights(geometry,timber,-38.4,11.22,4.75,true)

  function panel(x,z,w,r){
    // Keep the exposed wall end between the skirting and head band.
    box(violet,x,2.4385,z,w,4.283,.28,r)
    box(white,x,.162,z,w,.27,.371,r)
    box(white,x,4.665,z,w,.17,.472,r)
    box(violet,x,4.78,z,w,.06,.28,r)
  }
}

function lobbyCasing({box,face,paint},{white,brass}){
  frame(box,white,-41.15,14.95,0,.8)
  // E 354°: the lilac finish continues above the white lobby casing.
  // Stop at the stair wall behind and carry the cornice between returns.
  box(violet,-41.145,3.725,14.88,1.77,1.71,.14)
  box(painted,-41.765,3.725,15.02,.53,1.71,.14)
  box(white,-41.145,4.665,14.95,1.77,.17,.472)
  for(const a of [-1,1]){
    const x=-41.15+a*.826
    box(white,x,1.35,14.751,.048,2.7,.036)
    box(white,x,1.35,15.149,.048,2.7,.036)
  }
  for(const v of [14.741,15.159])box(white,-41.15,2.728,v,1.7,.056,.034)
  for(const y of [.37,1.39,2.39])box(brass,-41.972,y,14.729,.019,.106,.028)
  // Small green marker on the short perpendicular return.
  const exit=paint(128,80,c=>{
    c.fillStyle='#26765d';c.fillRect(0,0,128,80)
    c.fillStyle=c.strokeStyle='#fcfff8';c.fillRect(16,16,29,48)
    c.lineWidth=6;c.beginPath();c.moveTo(106,40);c.lineTo(59,40)
    c.moveTo(76,23);c.lineTo(59,40);c.lineTo(76,57);c.stroke()
  })
  face(new T.MeshStandardMaterial({map:exit}),-42.355,2.72,14.493,.253,.158,P/2)
}

// Google E 132°: a small round-topped case above the white frame.
// The two letters read left to right from here too, without a dial.
function passageIndicator({box,face,obj,paint,shade},u){
  face(shade,u,3.091,7.645,.78,.74)
  const dark=0x493a36
  const cap=new T.Shape()
  cap.absarc(0,0,.205,0,P,false)
  cap.closePath()
  obj(new T.ExtrudeGeometry(cap,{depth:.081,bevelEnabled:false,curveSegments:10}),
    dark,u,3.15,7.64,1,1,1)
  box(dark,u,3.05,7.69,.42,.2,.1)
  box(0x65514a,u,3.15,7.7,.454,.029,.127)
  for(const s of [-1,1])box(dark,u+s*.138,2.93,7.69,.052,.04,.1)
  const map=paint(256,96,c=>{
    c.fillStyle='#392d29';c.fillRect(0,0,256,96)
    c.fillStyle='#ffefd2';c.textAlign='center';c.font='64px Georgia, serif'
    c.fillText('A',64,70);c.fillText('M',192,70)
  })
  face(new T.MeshStandardMaterial({map}),u,3.05,7.743,.4,.15)
}

function frame(box,m,u,v,r,half,rebate=0){
  const c=Math.cos(r),s=Math.sin(r)
  for(const a of [-1,1]){
    const x=(half+.068)*a
    box(m,u+x*c,1.36,v-x*s,.136,2.72,.39,r)
    box(m,u+(x+.083*a)*c,1.41,v-(x+.083*a)*s,.04,2.82,.423,r)
  }
  // The head spans 2.70–2.87 m. Butt the paired heads together
  // where the white casing meets the oak on the clock side.
  box(m,u,2.785,v+rebate/2,2*half+.27,.17,.411-rebate,r)
  box(m,u,2.883,v,2*half+.37,.055,.445,r)
}

// Glazing bars are offset from the solid transom and the two stiles.
function glazedPair(box,{white,brass},oak,u,v,r){
  const trim=wallParts(box,u,v,r)
  trim(white,0,1.373,0,1.89,2.69,.122)
  trim(0xb9c3cf,0,1.773,.07,1.69,1.758,.042)
  for(const a of [-1,1]){
    trim(oak,a*.414,.47,.115,.823,.88,.096)
    trim(oak,a*.414,.482,.166,.639,.654,.044)
    for(const x of [.047,.79])trim(oak,a*x,1.77,.113,.091,1.734,.105)
    for(const x of [.31,.524])trim(oak,a*x,1.77,.108,.022,1.717,.047)
    for(let j=1;j<7;j++)trim(oak,a*.416,.907+j*.238,.119,.659,.024,.044)
    trim(brass,a*.06,1.071,.196,.044,.18,.09)
  }
  trim(oak,0,2.636,.124,1.69,.122,.129)
}

function settle({box,shadow},oak,u,v,r,width){
  const cloth=0x393859,part=wallParts(box,u,v,r)
  part(oak,0,.254,0,width,.181,.817)
  part(cloth,0,.414,.082,width-.21,.146,.659)
  part(cloth,0,.698,-.327,width-.17,.542,.193)
  part(oak,0,.99,-.34,width,.053,.19)
  for(const a of [-1,1]){
    for(const b of [-1,1])part(oak,a*(width/2-.155),.12,b*.296,.12,.17,.13)
    for(let i=0;i<8;i++){
      const d=.053*Math.sin(i*.736)
      part(oak,a*(width/2-.086+d),.375+i*.064,.04,.133,.066,.78)
    }
    part(oak,a*(width/2-.113),.884,.054,.21,.044,.814)
  }
  shadow(u,v,r===P?width+1:1.84,r===P?1.84:width+1)
}

const grey=0x9a9897

// The grey landing seen from the little return stair (DR, 2014).
// The hall is through the white opening beside the closed glazed pair.
function lobby(geometry,timber,oak,weave){
  const {box,face}=geometry,{white}=timber
  const carpet=weave.clone()
  carpet.color.set(0xd0cec6)
  // Cut both horizontal surfaces at the projected front and side.
  for(const [u,v,w,d] of [[-44.75,19.15,4.5,8.4],[-41.25,16.8375,2.5,3.775]]){
    box(grey,u,.014,v,w,.028,d)
    face(carpet,u,.031,v,w,d,0,-P/2)
  }
  box(white,-44.75,4.665,19.15,4.5,.21,8.4)
  box(white,-42,4.665,16.8375,1,.21,3.775)
  // Recess the glazed leaves between the white casings.
  box(grey,-46.455,2.31,14.95,1.09,4.62,.276)
  box(grey,-43.295,2.31,14.95,1.59,4.62,.276)
  box(grey,-45,3.645,14.95,1.82,1.95,.276)
  box(grey,-43.5,2.31,23.35,7,4.62,.29)
  box(white,-44.75,.124,23.35,4.5,.19,.405)
  // The other side of the -47 wall belongs to the reading rooms.
  box(grey,-46.851,2.31,20.745,.024,4.62,5.21)
  box(grey,-46.851,2.31,15.675,.024,4.62,1.45)
  box(grey,-46.851,3.719,17.27,.024,1.698,1.74)
  for(const [v,d] of [[15.675,1.45],[20.745,5.21]])box(white,-46.82,.124,v,.042,.19,d)
  for(const [u,w] of [[-46.5,1],[-43.25,1.5]])box(white,u,.124,15.115,w,.19,.058)
  frame(box,white,-45,14.95,0,.89)
  glazedPair(box,timber,oak,-45,14.929,0)
  sideDoor(box,timber)
  liftOpening(box,timber)
  stairReturn(geometry,timber,oak)
  buildLandingPictures(geometry)
  readingThreshold(box,timber,oak)
  ceilingLights(geometry,timber,-44.73,19.15,4.56)
}

function sideDoor(box,{white,brass}){
  frame(box,white,-44.27,23.35,P,.683)
  const trim=wallParts(box,-44.27,23.205,P)
  trim(white,0,1.372,.017,1.36,2.68,.034)
  for(const y of [.68,1.99]){
    trim(painted,0,y,.041,1.14,1.13,.019)
    trim(white,0,y,.054,1.06,1.05,.018)
  }
  trim(brass,.555,1.099,.071,.058,.203,.033)
  trim(brass,.496,1.121,.123,.163,.044,.035)
}

// Bank sill (20.1,-61), yaw π. Depth goes into the shaft (+u),
// lateral offset is +v. The iron guides, cars, sill, jambs and plaques
// are in the ground scene. Butt the lining to them at world Y=8.40.
function liftOpening(box,{white}){
  const wall=(m,start,end,lo,hi,left,right)=>
    box(m,-42.5+(start+end)/2,(lo+hi)/2,20.9+(left+right)/2,end-start,hi-lo,right-left)
  const shadow=0x302d28
  for(const s of [-1,1]){
    function cheek(m,start,end,lo,hi,inner,outer){
      wall(m,start,end,lo,hi,s<0?-outer:inner,s<0?-inner:outer)
    }
    // The white jambs run 640 mm deep. Continue the reveals up to
    // the rear plate, outside the two car sweeps.
    cheek(shadow,.64,1.76,0,2.92,1.645,1.805)
    cheek(shadow,0,.115,2.92,9.5,1.805,1.915)
    cheek(grey,.64,1.76,0,2.92,1.915,2.175)
    cheek(grey,0,1.76,2.92,9.5,1.915,2.175)
    cheek(grey,1.76,1.9,0,9.5,2,2.175)
    // Cover the red side fields up to the stepped ivory reveals.
    cheek(grey,-.21,-.2,.214,2.92,1.854,2.16)
    cheek(white,-.202,0,.03,4.56,2.16,2.175)
    cheek(white,0,2.5,.03,.219,2.175,2.212)
  }
  wall(grey,1.9,2.5,0,9.5,-2.175,2.175)
  wall(grey,-.056,-.048,3.003,4.56,-2.16,2.16)
  wall(grey,-.139,2.5,0,4.62,2.175,2.45)
  // The headboard ends at 5.88. Close the void above it, including
  // the top of the iron (9.5) and the last moving canopy (<9.88).
  wall(shadow,0,.146,5.88,9.5,-1.805,1.805)
  wall(shadow,0,.146,9.5,9.98,-2.175,2.175)
  wall(shadow,1.76,2.5,9.5,9.98,-2.175,2.175)
  for(const a of [-1,1])wall(shadow,.146,1.76,9.5,9.98,a*2-.175,a*2+.175)
  wall(shadow,0,2.5,9.98,10.06,-2.175,2.175)
}

// Return stair beside the lift, fitted to the intermediate plan. The
// lower lobby passes under six treads of the returning run.
function stairReturn(geometry,timber,oak){
  const {box,obj}=geometry,{white}=timber
  const arch=new T.Shape()
  arch.moveTo(-.74,2.25)
  arch.absarc(0,2.25,.74,P,0,true)
  arch.lineTo(.74,7.92);arch.lineTo(-.74,7.92)
  obj(new T.ExtrudeGeometry(arch,{depth:.18,bevelEnabled:false,curveSegments:18}),
    white,-41.5,0,17.72,1,1,1,P/2)
  box(white,-39.875,3.96,16.95,3.25,7.92,.12)
  box(white,-39.24,3.96,18.6075,4.52,7.92,.235)
  box(white,-39.24,5.4,15.275,4.52,5.04,.27)
  box(white,-38.56,1.44,15.275,3.16,2.88,.27)
  box(white,-40.75,2.795,15.18,1.5,.17,.46)
  box(white,-40.75,3.95,15.045,1.5,2.14,.19)
  box(oak,-41.525,4.90,16.15,.05,.14,1.48)
  box(white,-40.75,2.84,16.15,1.5,.08,1.48)
  box(white,-36.91,3.96,16.95,.14,7.92,3.55)
  box(white,-39.24,7.98,16.95,4.52,.12,3.55)
  box(oak,-37.615,2.3875,16.95,1.27,.275,3.08)
  for(const s of [-1,1])stairFlight(geometry,timber,oak,s)
  courtLanding(geometry,timber)
  galleryPassage(geometry,timber,oak)
}

// Fourteen rises with thirteen quarter-metre goings on either side
// of the spine. The turn is a single level platform across both runs.
function stairFlight({box,cyl},{white,walnut,brass},oak,s){
  const rise=4.99/28,v=16.95+s*.77
  for(let i=0;i<13;i++){
    const u=-41.375+i*.25,y=2.525-s*(13-i)*rise
    const base=s<0?(i<6?2.88:2.25):0
    box(oak,u,(base+y)/2,v,.25,y-base,1.48)
    box(walnut,u-s*.119,y-.016,v,.05,.034,1.48)
  }
  if(s>0)box(walnut,-38.24,2.509,v,.05,.034,1.48)
  const slope=Math.atan(rise/.25)*s
  for(const a of [-1,1]){
    const rail=v+a*.642,h=3.425-s*rise*7
    const arm=a===s?.136:.11 // outer plaster is set back from the spine
    box(walnut,-39.875,h,rail,Math.hypot(3.25,13*rise),.072,.075,0,0,slope)
    box(white,-39.875,h-.85,v+a*.71,Math.hypot(3.25,13*rise),.27,.065,0,0,slope)
    for(let i=0;i<=12;i+=3){
      const u=-41.375+i*.25,y=h+s*(i-6)*rise
      cyl(brass,u,y-.094,rail,.017,.155)
      box(brass,u,y-.16,rail+a*arm/2,.035,.035,arm)
    }
  }
}

function courtLanding({box,orb},{white,brass,glow}){
  for(const a of [-1,1]){
    box(glow,-37.001,4.85,16.95+a*.47,.035,3.18,.88)
    box(white,-37.04,4.85,16.95+a*.938,.13,3.37,.078)
    box(white,-37.042,4.85,16.95+a*.47,.081,3.18,.028)
    box(brass,-38.9,5.65,16.95+a*1.52,.16,.34,.06)
    box(brass,-38.9,5.58,16.95+a*1.425,.045,.045,.18)
    orb(glow,-38.9,5.72,16.95+a*1.36,.1,.15,.1)
  }
  box(white,-37.04,4.85,16.95,.12,3.18,.075)
  for(let i=0;i<=6;i++)box(white,-37.062,3.26+i*.53,16.95,.084,i===3?.09:.036,1.84)
  box(white,-37.1,3.22,16.95,.24,.085,2.06)
}

// Meet the box suite flush at hall u=-47 (world Z=-65.5).
function galleryPassage({box,orb,cyl},{white,brass,glow,walnut},oak){
  box(oak,-44.25,4.995,16.2,5.5,.05,2.44)
  box(white,-44.25,7.98,16.2,5.5,.12,2.44)
  box(white,-41.38,6.47,15.06,.24,2.9,.16)
  for(const a of [-1,1]){
    const v=16.2+a*1.16
    box(walnut,-44.25,5.10,v,5.5,.16,.12)
    box(painted,-44.25,6.47,v,5.5,2.58,.12)
    box(white,-44.25,7.84,v,5.5,.16,.12)
  }
  for(const u of [-42.8,-45.6]){
    cyl(brass,u,7.88,16.2,.135,.08)
    orb(glow,u,7.77,16.2,.21,.128,.21)
    cyl(brass,u,7.735,16.2,.211,.024)
  }
}
function readingThreshold(box,{white,brass},oak){
  frame(box,white,-47,17.25,P/2,.83)
  box(oak,-47,.04,17.25,.285,.019,1.66)
  // White at the pictures, oak glazing on the return. Fold the leaves
  // inside the reading-room jambs, short of the nearest spindle chair.
  for(const a of [-1,1]){
    const leaf=wallParts(box,-47.63,17.25+a*.813,a>0?P:0)
    leaf(white,0,1.371,0,.828,2.647,.069)
    for(const y of [.697,1.994]){
      leaf(painted,0,y,.041,.65,1.08,.026)
      leaf(white,0,y,.055,.589,.993,.023)
    }
    leaf(brass,a*.337,1.106,.084,.052,.202,.036)
    leaf(brass,a*.278,1.117,.12,.157,.037,.039)
  }
}

// Deep projecting sash boxes. A cool parapet below the upper lights
// lets the meeting rails read against the brighter sky.
function daylight(paint){
  const map=paint(256,512,c=>{
    const tint=c.createLinearGradient(0,0,0,512)
    for(const [k,col] of [[0,'#c7deef'],[.6,'#ffffff'],[1,'#c6d1de']])tint.addColorStop(k,col)
    c.fillStyle=tint;c.fillRect(0,0,256,512)
    c.fillStyle='#c9d4de';c.fillRect(0,391,256,121)
    for(let i=0;i<8;i++){
      const x=i*33-10
      c.fillStyle='#bcc8d3';c.fillRect(x,360,32,31)
      c.fillStyle='#e2e8ea';c.fillRect(x+6,363,17,25)
      for(const y of [404,461]){
        c.fillStyle='#a5b6c4';c.fillRect(x+4,y,18,37)
        c.fillStyle='#d5dee4';c.fillRect(x+12,y,2,37);c.fillRect(x+4,y+12,18,2)
      }
    }
  })
  return new T.MeshBasicMaterial({map,toneMapped:false})
}

function sash(geometry,white,light,u,v,r){
  const {face,box}=geometry
  const s=Math.sin(r),c=Math.cos(r)
  const trim=wallParts(box,u,v,r).bind(null,white)
  trim(0,.5,-.294,2,1,.92)
  trim(0,4.59,-.3,2,.81,.9)
  trim(0,.996,-.24,2.1,.068,1)
  trim(0,4.19,-.252,2.12,.071,.974)
  for(const a of [-1,1]){
    windowCheek(geometry,white,u+.968*a*c-.347*s,2.575,v-.968*a*s-.347*c,.098,3.187,.99,r)
    trim(.88*a,2.586,-.666,.111,3.203,.172)
    trim(.416*a,2.596,-.693,.028,3.17,.064)
  }
  lightPool(geometry,u+2.32*s,.042,v+2.32*c,2.83,4.58,r,-P/2)
  face(light,u-.748*s,2.596,v-.748*c,1.81,3.189,r)
  trim(0,2.592,-.634,.093,3.164,.132)
  for(let i=1;i<8;i++)trim(0,1.013+i*.396,-.673,1.68,i===4?.12:.033,.099)
}

// A/C/E: straight blond staves rather than the herringbone at the
// threshold. Cut a single staggered field across the arch. The grain
// continues along each board and a cooler wash picks up the five lights.
function stripParquet({obj,texturedTriangles},{chamberFinish}){
  const pos=[],uv=[],rgb=[],index=[]
  for(let i=0;i<160;i++){
    const v=14.95+i*.115,offset=(i*17)%19
    for(let j=-1;j<10;j++){
      const origin=-58.4+j*1.14+offset*.06
      const x=Math.max(-58.4,origin),end=Math.min(-47,origin+1.14)
      if(end-x<.001)continue
      const k=pos.length/3,cut=i*7.9+j*2.7
      const tone=.95+.077*Math.sin(cut)+.063*Math.cos(cut*3.25)
      for(const [a,b] of [[x,0],[x,1],[end,1],[end,0]]){
        pos.push(a,.03,v+b*.115)
        uv.push(cut%1+b*.184,offset*.13+.64*(a-origin))
        const light=Math.max(0,(-54-a)/4.4)**2
        rgb.push(tone+.28*light,tone+.49*light,tone+.83*light)
      }
      index.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  const floor=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color:0xdfb07b,
    vertexColors:true,roughness:.48})
  obj(texturedTriangles(pos,uv,index,rgb),floor,0,0,0,1,1,1)
}

function readingShell(geometry,timber,head,light){
  const {box,obj}=geometry,{white}=timber
  stripParquet(geometry,timber)
  for(const [z,d] of [[19.15,8.4],[28.35,10]]){
    box(white,room,4.872,z,11.4,.184,d)
  }
  field(room,14.95,11.4,0)
  field(room,33.35,11.4,P)
  field(-47,15.675,1.45,-P/2)
  field(-47,25.745,15.21,-P/2)
  box(painted,-47,3.845,17.25,.285,1.95,1.78)
  // Two high window bays on Slotspladsen, then the second room.
  let start=14.95
  for(const z of [17.12,21.13,25.44,28.35,31.28]){
    field(-58.4,(start+z-1)/2,z-1-start,P/2)
    sash(geometry,white,light,-58.4,z,P/2)
    start=z+1
  }
  field(-58.4,(start+33.35)/2,33.35-start,P/2)
  for(const a of [-1,1]){
    box(white,room+a*3.925,2.402,23.35,3.55,4.804,.604)
    dado(box,white,room+a*3.925,23.652,3.52,0)
    dado(box,white,room+a*3.925,23.048,3.52,P)
    // Holgaard J: the base and cap turn into the plain plaster reveal.
    for(const [y,h,d] of [[.1,.145,.033],[.96,.07,.045]])
      box(white,room+a*(2.16-d/2),y,23.35,d+.02,h,.604)
  }
  const arch=head(2.15,2.15,.022,.614,2.61)
  obj(arch,archFinish(arch,white,.614),room,2.2,23.043,1,1,1)
  glazedPair(box,timber,timber.oak,-50.42,15.136,0)
  const page={y:2.77,width:1.986,height:2.957}
  buildReadingPrints(geometry,timber,[
    {...page,x:-56.32,z:23.048,rotation:P,subject:'radio'},
    {...page,x:-55.93,z:15.087,rotation:0,subject:'columns'},
    {...page,x:-53.17,z:15.087,rotation:0,subject:'airship'},
    {...page,x:-47.137,z:20.43,rotation:-P/2,subject:'grid'},
    {...page,x:-56.32,z:23.652,rotation:0,subject:'markets'},
    {...page,x:-49.02,z:23.652,rotation:0,subject:'culture'},
    {...page,x:-49.02,z:33.213,rotation:P,subject:'ice'}
  ])

  function field(u,v,w,r){
    box(painted,u,2.41,v,w,4.82,.274,r)
    const s=Math.sin(r),c=Math.cos(r)
    box(white,u+s*.13,4.67,v+c*.13,w,.119,.197,r)
    box(white,u+s*.16,4.587,v+c*.16,w,.042,.076,r)
    dado(box,white,u+s*.137,v+c*.137,w,r)
  }
}

function dado(box,white,u,v,w,r){
  const s=Math.sin(r),c=Math.cos(r)
  const n=Math.max(1,Math.round(w/1.26)),step=w/n
  for(const [y,h,d] of [[.5,.95,.045],[.1,.145,.083],[.96,.07,.092]])
    box(white,u+s*d/2,y,v+c*d/2,w,h,d,r)
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2
    box(painted,u+x*c+s*.045,.541,v-x*s+c*.045,step-.12,.598,.033,r)
    box(white,u+x*c+s*.061,.541,v-x*s+c*.061,step-.189,.533,.026,r)
  }
}

// Holgaard Arkitekter, Læseværelserne, 2017. Foursomes and a quieter
// fan-chair group on separate rugs. Leave both sides of the arch free.
function readingFurniture(geometry,timber,oak,weave){
  const {face,box,shadow}=geometry
  const chair=makeChair(geometry,oak)
  face(weave,-49.91,.039,20.1,4.78,4.85,0,-P/2)
  face(weave,-55.53,.039,19.1,4.04,5.87,0,-P/2)
  for(const a of [-1,1]){
    for(const b of [-1,1]){
      const x=-49.91+1.191*a,z=20.1+1.214*b
      box(oak,x,.782,z,.91,.045,.91)
      for(const s of [-1,1])for(const t of [-1,1]){
        shadow(x+s*.361,z+t*.361,.22,.22,.044)
        box(oak,x+s*.334,.397,z+t*.334,.047,.734,.047,0,-t*.073,s*.073)
      }
      for(let j=0;j<4;j++){
        const r=j*P/2
        chair(x-.664*Math.sin(r),z-.664*Math.cos(r),r)
      }
      shadow(x,z,2.1,2.1,.046)
      chair(-55.53+b*1.308,19.1+a*.576,-b*P/2,true)
    }
    chair(-55.53,19.1+1.984*a,a<0?0:P,true,1.37)
    ceilingLights(geometry,timber,room+a*2.82,a<0?19.1:20.1,4.78)
  }
  highTable(geometry,oak,chair)
  ceilingLights(geometry,timber,readingTable.u,readingTable.v,4.78)
  cabinet(geometry,oak)
}

// Holgaard chair plates A–I: one bent rail, level on the low chairs
// and stools, falling toward the ends of the arms on the tall fans.
function chairRail(half,back,drop){
  const path=new T.Shape()
  for(const a of [1,-1]){
    const x=half+a*.015,z=back+a*.015
    if(a===1)path.moveTo(x,-.14)
    else path.lineTo(-x,-.14)
    path.lineTo(a*x,back-.09)
    path.quadraticCurveTo(a*x,z,a*(half-.09),z)
    path.lineTo(-a*(half-.09),z)
    path.quadraticCurveTo(-a*x,z,-a*x,back-.09)
    path.lineTo(-a*x,-.14)
  }
  const rail=new T.ExtrudeGeometry(path,{depth:.03,curveSegments:3,bevelEnabled:false}).rotateX(-P/2)
  const p=rail.attributes.position
  for(let i=0;i<p.count;i++){
    const run=Math.max(0,p.getZ(i)+back-.09)
    p.setY(i,p.getY(i)-drop*run/(back+.05))
  }
  rail.computeVertexNormals()
  return rail
}

function chairProfile(w,tall,stool){
  const half=w/2+(tall?.04:0),back=tall?.393:.293,drop=tall?.155:0
  const rise=tall?.64:stool?.19:.307,base=stool?.03:.039
  return {half,back,drop,rise,base,rail:chairRail(half,back,drop)}
}

function makeChair({box,obj,shadow},oak){
  const profiles=new Map(),dowel=new T.CylinderGeometry(1,.83,1,5,1,true)
  return (x,z,r,tall=false,w=.534,y=.478)=>{
    const s=Math.sin(r),c=Math.cos(r),key=[w,tall,y].join()
    if(!profiles.has(key))profiles.set(key,chairProfile(w,tall,y>.6))
    const {half,back,drop,rise,base,rail}=profiles.get(key)
    const top=y+rise,n=Math.round((w-.12)/.066)
    box(oak,x,y,z,w,.036,.48,r)
    obj(rail,oak,x,top-.015,z,1,1,1,r)
    for(let i=0;i<n;i++){
      const a=2*i/(n-1)-1
      rod(.01,a*(w/2-.102),y,-.21,a*(half-.09),top,-back)
    }
    chairLegs(rod,w/2-.012,base,y)
    for(const a of [-1,1]){
      rod(.01,a*(w/2-.05),y,-.182,a*(half-.023),top,.023-back)
      rod(.011,a*(w/2-.025),y,.137,a*half,top-drop,.122)
      if(!tall)for(const d of [-.11,.015])rod(.01,a*(w/2-.025),y,d,a*half,top,d-.052)
    }
    shadow(x,z,w+1,.995,.047)

    // The ends are buried in the seat, rail or adjoining dowel.
    function rod(radius,u,h,v,U,H,V){
      const dx=U-u,dy=H-h,dz=V-v,m=(u+U)/2,d=(v+V)/2
      obj(dowel,oak,x+c*m+s*d,(h+H)/2,z-s*m+c*d,radius,Math.hypot(dx,dy,dz),radius,
        r+Math.atan2(dx,dz),Math.atan2(Math.hypot(dx,dz),dy))
    }
  }
}

function chairLegs(rod,foot,base,y){
  const h=(base+y)/2,side=foot-.025
  for(const a of [-1,1]){
    for(const b of [-1,1])rod(.019,a*foot,base,b*.263,a*(foot-.05),y,b*.164)
    rod(.012,a*side,h,-.214,a*side,h,.214)
  }
  rod(.012,-side,h,0,side,h,0)
}

function highTable({box,shadow},oak,chair){
  const {u,v,length}=readingTable
  box(oak,u,1.063,v,length,.065,1.45)
  for(const a of [-1,1]){
    for(const b of [-1,1]){
      box(oak,u+b*1.69,.533,v+a*.642,.067,1.006,.067)
      shadow(u+b*1.69,v+a*.642,.28,.28,.035)
    }
    box(oak,u,.275,v+a*.642,3.35,.079,.066)
    box(oak,u+a*1.69,.275,v,.066,.078,1.23)
    for(let j=0;j<4;j++)chair(u+(j-1.5)*.81,v+a*.924,a<0?0:P,false,.46,.741)
  }
  shadow(u,v,4.67,3.27)
}

// Holgaard H/J/K: the cabinet meets the arch wall at right angles.
// Use the solid return opposite the three windows; keep its plaster bare.
function cabinet({box,cyl,iron,shadow},oak){
  const {u,v,length}=readingCabinet
  const part=wallParts(box,u,v,-P/2),pitch=(length-.1)/8
  part(oak,0,.952,0,length,.043,.846)
  part(oak,0,.542,-.028,length-.08,.779,.736)
  // Recess the joint lines behind the separate doors and drawer faces.
  part(0x62402a,0,.544,.345,length-.102,.772,.015)
  part(0x805939,0,.927,.375,length-.094,.009,.052)
  part(0x724b33,0,.157,.325,length-.103,.014,.078)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*pitch
    const n=i===0||i===7?4:1,h=.761/n
    for(let j=0;j<n;j++){
      const top=.925-j*h
      part(oak,x,top-h/2,.35,pitch-.008,h-.007,.046)
      part(oak,x,top-.022,.396,.127,.013,.058)
    }
  }
  for(let i=0;i<8;i++)shadow(u-.13,v+(i-3.5)*pitch,1.36,1.87,.036)
  for(const x of [-4,0,4]){
    part(oak,x*pitch,.116,.318,.052,.177,.052)
    shadow(u-.318,v+x*pitch,.28,.28,.035)
  }
  // Drainer on the left, basin and tap under the third bay from that end.
  const tap=-1.5*pitch
  const steel=new T.MeshStandardMaterial({color:0xb8b8b2,metalness:.29,roughness:.36})
  part(steel,-2*pitch,.978,0,2*pitch,.014,.79)
  part(iron,tap,.987,.033,.617,.01,.467)
  cyl(steel,u+.286,1.114,v+tap,.021,.316)
  part(steel,tap,1.268,-.158,.045,.041,.271)
  cyl(steel,u+.032,1.233,v+tap,.02,.081)
}

function ceilingLights(geometry,{brass,glow},x,z,h,bowl=false){
  const {obj,cyl,orb,box,shapes}=geometry
  lightPool(geometry,x,h-.008,z,4.32,4.32)
  const y=h-1.596,n=bowl?10:7,r=bowl?.63:.54
  const ring=shapes.readingHoop??=new T.TorusGeometry(1,.019,6,40)
  obj(ring,brass,x,y,z,r,r,r,0,P/2)
  cyl(brass,x,h-.02,z,.075,.05)
  for(let j=0;j<n;j++){
    const a=2*P*j/n,s=Math.sin(a),c=Math.cos(a)
    orb(glow,x+r*s,y-.106,z+r*c,.088,.117,.088)
    cyl(brass,x+r*s,y+.013,z+r*c,.058,.055)
    if(j%2===0)box(brass,x+r*s/2,y+.789,z+r*c/2,.009,Math.hypot(1.59,r),.009,a,-Math.atan(r/1.59))
  }
  if(bowl){
    lightPool(geometry,x,3.741,7.648,6.12,1.53,0,0)
    lightPool(geometry,-37.32,3.03,14.802,5.58,3,P,0)
    lightPool(geometry,-42.352,3.03,z,5.92,3,P/2,0)
    orb(brass,x,y-.144,z,.522,.262,.522)
    cyl(brass,x,y+.548,z,.023,1.443)
    for(let j=0;j<5;j++)orb(glow,x+.34*Math.sin(2*P*j/5),y-.348,z+.34*Math.cos(2*P*j/5),.073,.115,.073)
  }
}

// Small painted studies and gilt sight edges in the through room.
// Vary the silhouettes and palette without reusing the PM portrait atlas.
function portraits(geometry,{walnut}){
  const {paint,box,face}=geometry,frames=[]
  const gilt=new T.MeshStandardMaterial({color:0xd9ab63,roughness:.35,metalness:.34})
  function hang(u,v,r,w){
    const c=Math.cos(r),s=Math.sin(r),h=w*1.25
    const map=paint(192,240,ctx=>study(ctx,frames.length))
    map.anisotropy=4
    frames.push({x:u-.036*s,y:1.92,z:v-.036*c,rotation:r,width:w,height:h})
    const part=wallParts(box,u,v,r)
    part(walnut,0,1.92,0,w,h,.079)
    part(gilt,0,1.92,.042,w-.018,h-.018,.033)
    part(0x573821,0,1.92,.058,w-.043,h-.043,.012)
    part(gilt,0,1.92,.066,w-.061,h-.061,.011)
    face(new T.MeshStandardMaterial({map,roughness:.61}),u+.074*s,1.92,v+.074*c,w-.074,h-.074,r)
  }
  for(const x of [-39.22,-38.03,-36.84,-35.65])hang(x,14.772,P,.927)
  for(const z of [8.44,9.37,10.3])hang(-42.323,z,P/2,.765)
  for(const x of [-40.511,-36.601])hang(x,7.676,0,.855)
  frameShadows(geometry,frames)
}

// Independent poses, warm and cool grounds and a broken oil scumble.
// These are illustrative studies, without sitter identifications.
function study(c,i){
  const [x,y,turn,tilt,scale]=[
    [86,75,-.7,.1,1],[99,86,.52,-.14,.91],[104,71,.18,.04,1.06],
    [92,74,-.45,-.08,.96],[87,84,.82,.16,.9],[102,72,-.3,-.05,1.04],
    [97,87,-.86,.19,.89],[107,78,.39,-.12,.98],[91,82,-.53,.1,.94]
  ][i]
  const wash=c.createRadialGradient(x+22,y-24,9,x,y,168)
  wash.addColorStop(0,['#abc1cc','#c7ad88','#ac8874','#748da1'][i%4])
  wash.addColorStop(1,['#364956','#574438','#453530','#303339'][i%4])
  c.fillStyle=wash;c.fillRect(0,0,192,240)
  c.translate(x,y);c.scale(Math.sign(turn)*scale,scale)
  const dab=(u,v,w,h,tint,a=0)=>{
    c.fillStyle=tint;c.beginPath();c.ellipse(u,v,w,h,a,0,2*P);c.fill()
  }
  const coat=['#23354c','#494340','#37505c','#34323c'][i%4]
  dab(-6,150,82,110,coat,-tilt)
  dab(-39,145,35,102,'#090e166e',.23)
  dab(6,72,21,41,'#ddd3bd')
  dab(7,88,7,30,i%2?'#833324':'#52546a',-.06)
  dab(39,112,11,63,'#dad8cd38',.37)
  dab(-24,111,12,65,'#090e1666',-.43)
  c.rotate(tilt)
  features(dab,Math.abs(turn),i)
  let seed=127+i
  const next=()=> (seed=seed*16807%2147483647)/2147483647
  for(let k=0;k<3000;k++){
    c.fillStyle=k%2?'#fff1c81a':'#140e161a'
    c.fillRect(next()*300-150,next()*350-130,2,2+next()*6)
  }
}

function features(dab,turn,i){
  const hair=['#453830','#b7ab96','#55463f','#837569','#3b3432'][i%5]
  const x=turn*19
  dab(-4,-2,34,43,hair)
  dab(-13,6,22,32,'#24191877')
  dab(4,8,27,36,'#9b5b40')
  dab(11,2,21,32,'#d39871')
  dab(12,-10,19,15,'#edbb91')
  dab(-24+turn*10,10,6,11,'#ba7455')
  dab(-9,-27,24,11,hair,-.44)
  dab(-14,-30,18,4,'#eed0a359',-.53)
  for(const a of [-1,1]){
    const eye=x+a*(12-3*turn)
    dab(eye,1,7,3,'#674537',a*.13)
    dab(eye,5,4,2,'#382b29')
    dab(eye,10,7,3,'#ecc19a')
  }
  dab(x+2,12,4,10,'#b67351',-.24)
  dab(x+4,11,2,7,'#f3c7a2',-.24)
  dab(x,25,9,2,'#763e35')
  dab(x-1,31,8,4,'#e1a880')
}
