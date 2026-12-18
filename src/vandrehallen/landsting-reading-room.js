import {windowCheek,lightPool} from './reading-light.js'
import {frameShadows} from '../assets/prints/reading-prints.js'
import {wallParts} from './wall-parts.js'
import * as T from 'three'
import {rodBuilder} from '../render/rod.js'

const P=Math.PI
export const clockAxis=38.25
const pier=clockAxis-.25
const plum=0x897d90,rebate=0xcac6bf,black=0x24252a

// Rigsdagen paa Christiansborg (1926), plan 1. sal: Landstingets Læsesal.
// Modern estimate: SUU bilag 256 (17 Apr 2024) and SOU bilag 100
// (21 Jan 2026) list 1-133. The photos fit the view through the clock doors.
// The number isn't readable there. Keep the old footprint, u=Z+18.5, v=41-X.
export function buildLandstingReadingRoom(geometry,timber,{parquet},{windowLight}){
  const {box,face}=geometry,{oak,white}=timber,u=clockAxis
  box(oak,u,.035,8.8,1.56,.022,.16)
  face(parquet,u,.03,14.95,9,12.2,0,-P/2)
  box(white,u,4.59,14.95,9,.18,12.2)
  roomWalls(geometry,timber,windowLight)
  reverseWall(geometry,timber)
  portraitGroups(geometry,timber)
  pendants(geometry,timber)
  conference(geometry,timber)
}

function roomWalls(geometry,{white,brass},light){
  const {box}=geometry,u=clockAxis
  // Butt the reverse casing to the wall above the clock passage.
  // Its white head covers the full width of the reveal.
  box(plum,u,3.47,8.76,9,2.06,.2)
  for(const s of [-1,1]){
    box(plum,u+s*2.69,1.22,8.76,3.62,2.44,.2)
    dado(wallParts(box,u+s*2.65,8.86,0),white,3.4,4)
    box(white,u,4.35,s===1?20.44:8.92,8.7,.12,.17)
    box(white,u+s*4.29,4.35,14.67,.17,.12,11.37)
    readingWindow(geometry,white,light,pier+s*2.15,20.5,0)
  }
  // Plan spans about 16:30:24:31:9. The 2018 and 2026 views also
  // suggest a pier about four fifths as wide as one inner reveal.
  box(plum,u-3.975,2.25,20.75,.75,4.5,.5)
  box(plum,pier,2.25,20.75,1.9,4.5,.5)
  box(plum,u+3.725,2.25,20.75,1.25,4.5,.5)
  dado(wallParts(box,u,20.5,P),white,8.7,10)
  box(plum,u-4.44,2.25,14.7,.18,4.5,11.9)
  box(plum,u+4.6,2.25,12.35,.5,4.5,7.1)
  box(plum,u+4.6,2.25,19.45,.5,4.5,2.3)
  readingWindow(geometry,white,light,u+4.35,17.1,P/2)
  // The single white leaf is visible beside the six portraits. The
  // opposite side has only the old plan to go on; no onward route.
  for(const s of [-1,1]){
    const v=s>0?10.32:11.28,r=-s*P/2
    const wall=z=>wallParts(box,u+s*4.35,z,r)
    dado(wall((8.86+v-.71)/2),white,v-.71-8.86,1)
    dado(wall((20.5+v+.71)/2),white,20.5-v-.71,10)
    const door=wall(v)
    casing(door,white,.565,2.33)
    door(white,0,1.185,.048,1.13,2.278,.076)
    leafPanels(door,white,rebate,1.13)
    door(brass,.465,1.04,.119,.052,.164,.045)
    door(brass,.405,1.07,.166,.156,.036,.047)
  }
}

function dado(part,white,width,n){
  part(white,0,.51,.034,width,.96,.08)
  part(white,0,.114,.075,width,.168,.053)
  part(rebate,0,.946,.078,width,.046,.054)
  part(white,0,.988,.084,width,.058,.099)
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5)
    part(rebate,x,.561,.074,width/n-.112,.634,.012)
    part(white,x,.561,.079,width/n-.14,.604,.019)
  }
}

function readingWindow(geometry,white,light,u,v,r){
  const {box,face}=geometry
  const part=wallParts(box,u,v,r),c=Math.cos(r),s=Math.sin(r)
  part(white,0,.5,.25,2.4,1,.5)
  part(white,0,4.27,.25,2.4,.46,.5)
  lightPool(geometry,u-s*2.14,.037,v-c*2.14,2.65,4.14,r,-P/2)
  face(light,u+s*.38,2.52,v+c*.38,2,3.04,P+r)
  part(white,0,1.046,.164,2.475,.068,.62)
  for(const a of [-1,1]){
    // White cheeks splay 20 cm per side, 2.40 m mouth to 2 m sash.
    windowCheek(geometry,white,u+c*a*1.117+s*.18,2.52,v-s*a*1.117+c*.18,.04,3.04,.44,P+r-a*Math.atan(.2/.38))
    part(white,a*.96,2.52,.328,.13,3.04,.114)
    part(white,a*.46,2.52,.335,.021,2.9,.05)
    for(let i=0;i<4;i++)part(white,a*(.788+i*.038),2.52,.18+i%2*.02,.042,2.87,.06)
  }
  part(white,0,2.52,.31,.066,3.04,.1)
  for(const h of [1.1,2.49,3.99])part(white,0,h,.3,1.84,.086,.13)
  for(const h of [1.45,1.8,2.15,2.87,3.24,3.61])part(white,0,h,.335,1.84,.022,.055)
}

function casing(part,white,half,h){
  for(const s of [-1,1]){
    part(white,s*(half+.08),h/2,.06,.16,h,.12)
    part(white,s*(half+.14),h/2,.12,.045,h,.064)
    part(white,s*(half+.025),h/2,.12,.043,h,.042)
  }
  part(white,0,h+.075,.06,2*half+.32,.15,.12)
  part(white,0,h+.14,.12,2*half+.34,.05,.064)
  part(white,0,h+.025,.12,2*half+.32,.043,.042)
}

function leafPanels(part,paint,shade,w){
  for(const [y,h] of [[.885,1.317],[1.942,.52]]){
    part(shade,0,y,.086,w-.177,h,.02)
    part(paint,0,y,.094,w-.233,h-.061,.028)
  }
}

// The hearing views show both closed white doors and the dark reverse
// of an open leaf. Estimate the swing with both sets open for the walk.
function reverseWall(geometry,{white,brass}){
  const {box,face,paint}=geometry,u=clockAxis
  const part=wallParts(box,u,8.86,0)
  casing(part,white,.75,2.44)
  for(const s of [-1,1]){
    const r=-s*1.14,x=u+s*.963
    const leaf=wallParts(box,x,9.24,r)
    leaf(white,0,1.24,.029,.733,2.388,.038)
    leaf(0x514f43,0,1.24,.067,.733,2.388,.038)
    const back=wallParts(box,x+.096*Math.sin(r),9.24+.096*Math.cos(r),r+P)
    leafPanels(back,white,rebate,.733)
    leafPanels(leaf,0x514f43,black,.733)
    leaf(brass,s*.285,1.041,.124,.053,.16,.04)
    leaf(brass,s*.285,1.063,.166,.066,.059,.071)
  }
  part(black,0,3.554,.065,.424,.556,.132)
  part(brass,0,3.554,.135,.409,.541,.026)
  const dial=new T.MeshStandardMaterial({map:paint(256,336,clockFace)})
  face(dial,u,3.554,9.012,.394,.523)
  const exit=new T.MeshBasicMaterial({map:paint(128,64,exitSign)})
  face(exit,u,2.522,9.018,.17,.085)
  camera(geometry,u,2.97,8.86,0)
  camera(geometry,u+4.12,2.134,8.86,-.72)
  camera(geometry,u-3.96,2.134,20.5,P-.65)
}

function camera({box,orb},u,y,v,r){
  const part=wallParts(box,u,v,r)
  part(black,0,y+.089,.09,.157,.093,.259)
  part(black,0,y-.014,.189,.198,.165,.161)
  orb(black,u+Math.sin(r)*.27,y-.02,v+Math.cos(r)*.27,.082,.08,.096,r)
  part(0x465262,0,y-.02,.357,.076,.073,.018)
}

function clockFace(c){
  c.fillStyle='#fffae8';c.fillRect(0,0,256,336)
  c.fillStyle='#211f20';c.fillRect(0,256,256,80)
  c.save();c.translate(128,128)
  for(let i=0;i<60;i++){
    c.fillRect(-1,-120,2,7)
    if(i%5===0)c.fillRect(-3,-120,6,24)
    c.rotate(P/30)
  }
  c.fillRect(-3,-105,6,112);c.fillRect(-8,-5,84,10)
  c.restore()
  c.font='58px Georgia, serif';c.fillStyle='#fffae8'
  c.fillText('A',20,317);c.fillText('M',181,317)
}

function exitSign(c){
  c.fillStyle='#103029';c.fillRect(0,0,128,64)
  c.fillStyle='#fff';c.fillRect(84,9,27,46)
  c.beginPath();c.arc(47,11,6,0,2*P);c.fill()
  c.strokeStyle='#fff';c.lineWidth=6;c.lineJoin='round'
  c.beginPath();c.moveTo(20,35);c.lineTo(34,21);c.lineTo(50,22);c.lineTo(62,34)
  c.moveTo(50,22);c.lineTo(41,36);c.lineTo(55,41);c.lineTo(55,56)
  c.moveTo(41,36);c.lineTo(32,50);c.lineTo(14,50);c.stroke()
}

// Gilt groups in the reverse and side views, in reading order. Small
// original colour and profile studies, not identifications of the sitters.
function portraitGroups(geometry,{brass}){
  const {box,face,paint}=geometry,frames=[]
  const u=clockAxis
  hang(u+2.68,8.86,0,2,0)
  hang(u+4.35,13.32,-P/2,3,4)
  hang(u+4.35,19.19,-P/2,1,10)
  frameShadows(geometry,frames)

  function hang(x,z,r,n,first){
    const part=wallParts(box,x,z,r)
    const map=paint(192*n,480,c=>{
      for(let i=0;i<2*n;i++){
        c.save();c.translate(i%n*192,i<n?0:240)
        c.beginPath();c.rect(12,12,168,216);c.clip()
        oilStudy(c,first+i)
        c.restore()
      }
    })
    for(let i=0;i<2*n;i++){
      const dx=(i%n-(n-1)/2)*.84,y=i<n?2.846:1.796
      frames.push({x:x+dx*Math.cos(r),y,z:z-dx*Math.sin(r),rotation:r,width:.813,height:1.023})
      part(0x51341d,dx,y,.026,.813,1.023,.055)
      part(brass,dx,y,.051,.797,1.007,.036)
      part(0x704526,dx,y,.067,.747,.957,.018)
      part(0xe5bd69,dx,y,.075,.727,.937,.017)
    }
    const canvas=new T.MeshStandardMaterial({map,alphaTest:.5})
    face(canvas,x+Math.sin(r)*.085,2.321,z+Math.cos(r)*.085,.84*n,2.1,r)
  }
}

// The six on the long wall in the January 2026 hearing. The two
// rearward turns expose the ear and collar rather than the whole face.
function sideStudy(c,index,dab){
  const [ground,coat,hair,tilt,turn,scale]=[
    ['#414030','#161611','#605440',.13,-1,.88],
    ['#453629','#2d2820','#bea779',.07,.62,1],
    ['#dbb873','#413932','#64543f',.03,1,.95],
    ['#58442b','#221e17','#b69862',.17,-1,1],
    ['#49361f','#1b1913','#534635',-.21,1,.99],
    ['#393528','#28251e','#373122',-.26,.63,.94]
  ][index]
  c.fillStyle=ground;c.fillRect(0,0,192,240)
  const wash=c.createLinearGradient(0,0,180,210)
  wash.addColorStop(0,'#1c130a66');wash.addColorStop(.46,'#ffde8a29');wash.addColorStop(1,'#140c0777')
  c.fillStyle=wash;c.fillRect(0,0,192,240)
  c.translate(94,index===3?92:82);c.scale(scale,scale)
  dab(-11,144,61,103,coat,index===2?-.44:-.18)
  dab(-31,152,42,76,'#100e0b66',.2)
  dab(4,51,29,12,'#e1cca0',.38)
  dab(-5,67,38,12,coat,.44)
  if(index>=3)dab(29,66,12,6,'#110e0b',-.21)
  c.rotate(tilt)
  dab(-5,-2,32,43,hair)
  dab(-14,-4,23,37,'#271d1299')
  dab(5,-30,20,10,index===4?'#a57940':hair,-.6)
  dab(14,6,20,35,'#82542e')
  dab(19,-13,13,16,'#c49354')
  sideProfile(dab,index,hair,turn)
  dab(-10,-31,17,4,'#ebc98552',-.69)
}

function sideProfile(dab,index,hair,turn){
  const eye=28*turn
  if(turn>0){
    dab(eye+9,7,5,12,'#d19e59',-.31)
    dab(eye,-1,7,4,'#352415',-.13)
    dab(eye,13,9,7,'#ad7541')
    dab(26,26,8,2,'#43281c')
    if(turn<1)dab(3,-1,6,3,'#493122')
    if(index!==2)dab(25,21,12,5,hair,-.25)
    if(index===4)dab(18,34,15,12,'#8e7750')
  }else{
    dab(3,3,22,32,hair)
    dab(6,-6,20,30,'#211b155c')
    dab(34,9,4,9,'#946436',-.33)
  }
  dab(turn<0?19:-3,9,6,10,'#b17f4b')
}
function oilStudy(c,i){
  const dab=(x,y,w,h,tint,a=0)=>{
    c.fillStyle=tint;c.beginPath();c.ellipse(x,y,w,h,a,0,2*P);c.fill()
  }
  if(i>=4&&i<10)sideStudy(c,i-4,dab)
  else endStudy(c,i,dab)
  for(let j=0;j<650;j++){
    c.fillStyle=j%2?'#fce4a617':'#0a040a24'
    c.fillRect(j*109%320-160,j*j*13%337-139,2,6)
  }
}

function endStudy(c,i,dab){
  const [turn,tilt,scale]=[
    [-.67,.02,.92],[-.83,-.18,.79],[-.45,.17,.65],[-1,.11,1],
    [-.86,-.13,.77],[-.49,.14,.9]
  ][i<4?i:i-6]
  const ground=c.createRadialGradient(84,84,8,90,120,145)
  ground.addColorStop(0,['#928360','#70664e','#605038','#8a7753'][i%4])
  ground.addColorStop(1,'#302920')
  c.fillStyle=ground;c.fillRect(0,0,192,240)
  c.translate(96,86);c.scale(Math.sign(turn)*scale,scale);c.rotate(tilt)
  dab(-10,138,69,101,'#1f1d1b',-.13)
  dab(10,58,27,19,'#ded0a9',.43)
  dab(33,69,12,9,'#292321')
  dab(-13,117,43,71,'#2e2a23',-.48)
  dab(-39,144,31,76,'#201e1c',.16)
  const grey=i===3||i>9?'#433729':'#a59679',eye=21*Math.abs(turn)
  dab(-4,-2,32,42,grey)
  dab(6,5,26,38,'#9b633e')
  dab(18,-12,14,18,'#d7a268')
  dab(eye+11,8,5,12,'#d4965a',-.34)
  dab(eye,0,8,4,'#432e22',-.14)
  dab(eye,12,8,7,'#c2824b')
  dab(24,25,8,2,'#63341f')
  dab(-13,-3,19,32,'#493827')
  dab(-10,-20,19,21,grey,.89)
  dab(-6,8,6,10,'#b4794e')
  if([0,11].includes(i))dab(24,22,12,5,grey,-.32)
  if([3,11].includes(i))dab(15,37,17,18,grey)
}

// The clock and window views show light through the shoulders and
// staggered aprons below. Estimate each edge as [radius, height, width]
// relative to the lamp centre; the lowest rings turn back under the lamp.
function pendantShell(){
  const tiers=[
    [.082,.335,.04, .232,.289,.115],
    [.186,.289,.09, .342,.218,.173],
    [.234,.222,.114, .392,.132,.197],
    [.257,.143,.126, .389,.014,.196],
    [.257,.059,.128, .359,-.108,.178],
    [.243,-.037,.116, .297,-.21,.146],
    [.209,-.132,.102, .213,-.292,.104],
    [.138,-.224,.068, .069,-.341,.034]
  ]
  const positions=[],colors=[],indices=[]
  // A rib lies halfway between alternating leaves. Its radius meets
  // their flat root chords rather than the circle behind the chords.
  for(let k=0;k<12;k++){
    const rib=(k+.25)*P/6
    let previous
    for(const [j,[r,y,w,rim,drop,span]] of tiers.entries()){
      const root=[r/Math.cos(P/24),y,.012]
      if(previous)panel(rib,previous,root,[.54,.41,.26],[.71,.56,.37])
      previous=root
      const angle=rib+(j%2?1:-1)*P/24
      panel(angle,[r,y,w],[rim,drop,span],[3.3,2.77,1.56],[.32,.19,.09])
    }
  }
  function panel(angle,top,bottom,lit,shade){
    const c=Math.cos(angle),s=Math.sin(angle),i=positions.length/3
    for(const side of [-1,1]){
      for(const [r,y,w] of [top,bottom]){
        const u=side*w/2
        positions.push(r*s+u*c,y,r*c-u*s)
      }
      colors.push(...lit,...shade)
    }
    indices.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  const lamp=new T.BufferGeometry()
  lamp.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  lamp.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  lamp.setIndex(indices)
  lamp.computeVertexNormals()
  return lamp
}

function pendants(geometry,{white,glow}){
  const {obj,cyl}=geometry
  const shade=pendantShell(),suspension=new T.CylinderGeometry(1,1,1,16)
  const shell=new T.MeshStandardMaterial({color:white,vertexColors:true,emissive:0x725229,side:T.DoubleSide})
  for(const [x,z] of [[clockAxis+1.48,11.77],[pier-1.48,17.8]]){
    lightPool(geometry,x,4.494,z,4.43,4.43)
    obj(suspension,white,x,3.98,z,.009,1.04,.009)
    obj(suspension,white,x,4.478,z,.064,.043,.064)
    cyl(glow,x,3.235,z,.102,.58,.087,12)
    obj(shade,shell,x,3.19,z,1,1,1)
  }
}

// Photo-supported hollow arrangement. A U loses the short run in the
// reverse view; a closed rectangle traps the centre. Leave 1.30 m in
// that run opposite the open doors. Neither gap nor count is measured.
function conference(geometry,{panelFinish,white}){
  const {box,shadow,obj}=geometry,u=clockAxis
  const ash=panelFinish(0xf1c684,.51)
  const chair=armchairs(geometry,ash)
  const rod=rodBuilder(obj,6)
  const steel=new T.MeshStandardMaterial({color:0xb1b1b2,roughness:.36,metalness:.28})
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)table(u+s*1.74,12.25+i*1.7,-s*P/2,1.7,2)
    table(u+s*.69,17.84,P,1.38,2)
    table(u+s*1.015,11.76,0,.73,1)
    for(const d of [1.73,2.38,3.03]){
      chair(u+s*d,9.28,0)
      chair(u+s*d,20.07,P)
    }
  }
  for(let i=0;i<7;i++)chair(u+3.915,12.1+i*.65,-P/2)
  displays(geometry,steel)

  function table(x,z,r,w,n){
    const c=Math.cos(r),s=Math.sin(r)
    const point=(a,y,d)=>[x+c*a+s*d,y,z-s*a+c*d]
    const part=wallParts(box,x,z,r)
    part(ash,0,.772,0,w-.004,.041,.72)
    part(steel,0,.731,0,w-.14,.045,.055)
    for(const sign of [-1,1]){
      const a=sign*(w/2-.078)
      for(const d of [-.284,.284]){
        const foot=point(a,.03,d)
        rod(steel,foot,point(a,.754,d),.024)
        shadow(foot[0],foot[2],.204,.204,.036)
      }
    }
    shadow(x,z,1.6*(1+Math.abs(c)*(w-1)),1.6*(1+Math.abs(s)*(w-1)))
    for(let i=0;i<n;i++){
      const a=w*((i+.5)/n-.5)
      chair(x+c*a-s*.59,z-s*a-c*.59,r)
      place(part,rod,point,white,a)
    }
  }
}

function place(part,rod,point,white,a){
  part(black,a,.817,.22,.231,.048,.161)
  part(black,a,.846,.22,.23,.017,.155,-.15)
  part(0x687a8b,a,.853,.18,.076,.008,.031,-.15)
  rod(black,point(a,.846,.232),point(a,.95,.21),.008)
  rod(black,point(a,.95,.21),point(a,1.129,-.062),.006)
  rod(black,point(a,1.125,-.056),point(a,1.151,-.097),.015)
  for(const s of [-1,1])part(white,a+.243,.844,.275+s*.027,.201,.115,.005,-s*.5)
  part(rebate,a+.243,.854,.302,.129,.006,.003,-.5)
}

// Curved beech back, open arms, dark upholstered pad.
function armchairs({box,obj,face,shade},ash){
  const path=new T.CatmullRomCurve3([
    [-.246,.69,.195],[-.246,.735,-.131],[-.194,.778,-.221],
    [0,.793,-.249],[.194,.778,-.221],[.246,.735,-.131],[.246,.69,.195]
  ].map(p=>new T.Vector3(...p)))
  const rail=new T.TubeGeometry(path,16,.022,6)
  return (x,z,r)=>{
    const part=wallParts(box,x,z,r),c=Math.cos(r),s=Math.sin(r)
    part(black,0,.47,0,.465,.064,.447)
    obj(rail,ash,x,0,z,1,1,1,r)
    for(const side of [-1,1]){
      leg(side*.208,-.205,.034,.738)
      leg(side*.228,.173,.035,.662)
      part(ash,side*.218,.25,-.016,.03,.027,.369)
    }
    face(shade,x,.034,z,1.04,.924,r,-P/2)

    // Keep each short penumbra on its own toe even in the rotated rows.
    function leg(u,v,w,h){
      part(ash,u,.03+h/2,v,w,h,.035)
      face(shade,x+c*u+s*v,.033,z-s*u+c*v,.156,.222,r,-P/2)
    }
  }
}

// Dark display between the court windows, with smaller, upward-tilted
// confidence monitors in the hollow centre. The hearing views show
// the top edges above the table. Fit for a seated eye behind each mic.
function displays({box,face,paint},steel){
  const u=clockAxis
  const screen=new T.MeshBasicMaterial({map:paint(256,144,c=>{
    const g=c.createLinearGradient(98,0,180,144)
    g.addColorStop(0,'#383841');g.addColorStop(.52,'#24242d')
    g.addColorStop(.53,'#202027');g.addColorStop(1,'#141519')
    c.fillStyle=g;c.fillRect(0,0,256,144)
  })})
  box(steel,pier,1.91,20.435,1.71,.985,.13)
  box(black,pier,1.91,20.37,1.697,.963,.047)
  face(screen,pier,1.91,20.342,1.65,.928,P)
  monitor(u,16.2,0,1.156,.70,.42)
  for(const s of [-1,1])monitor(u+s*1.015,13.12,P,.635,.735,.32)

  function monitor(x,z,r,w,y,tilt){
    const h=w*.563,side=Math.cos(r)
    box(black,x,.052,z,w*.61,.044,.309)
    box(steel,x,y/2,z-side*.072,.085,y,.071)
    box(black,x,y-.045,z-side*.046,.16,.09,.078)
    box(black,x,y,z,w,h,.067,r,-tilt)
    face(screen,x,y+.038*Math.sin(tilt),z+.038*side*Math.cos(tilt),w-.029,h-.029,r,-tilt)
  }
}
