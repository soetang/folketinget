// Hall-local u=Z+18.5, v=41-X. The 1926 first-floor plan shows a
// single chamber wall and a two-span return, unlike the vestibule below.
// Register the end bay to the existing chamber sill. The extra length
// between it and the fixed stair stays on the open side of the door.
import * as T from 'three'
import {buildLandingArches,buildPairedWindows} from './cross-arm.js'
import {buildFolketingReadingRoom} from './folketing-reading-room.js'
import {buildLandingRelief} from './landing-relief.js'

const P=Math.PI
const mid=-38.4,post=-5.3

export function buildChamberLanding(geometry,timber,rooms,{floor,arcade,basket}){
  const {box,face,obj}=geometry
  const {slab,mosaic}=floor
  const {wall,chamberPortal}=rooms
  const {vault,groins,lime}=arcade
  slab(-34.25,-26.5,-7,7)
  slab(chamberPortal,-34.25,-13.375,7)
  for(const a of [-1,1]){
    wall(-30.4,a*7,7.8,6.53)
    face(mosaic,-30.4,.035,a*5.28,7.8,.172,0,-P/2)
  }
  clockPassage(geometry,timber,rooms,{floor,arcade})
  buildFolketingReadingRoom(geometry,timber,rooms,arcade)
  buildLandingRelief(geometry,timber)
  wall(-34.3,6.35,1.3,6.53,true)
  wall(chamberPortal,-10.18,6.36,6.53,true)
  wall(-34.3,-9.33,8.06,6.53,true)

  box(lime,-34.5,6.59,0,16,.16,14)
  box(lime,mid,6.59,-10.18,8.2,.16,6.36)
  obj(vault,groins,-30.4,4.76,0,3.9,1.71,7)
  obj(vault,groins,mid,4.12,.15,4.1,2.35,5.45)
  obj(vault,groins,mid,3.55,-8.65,4.1,2.4,3.35)
  basket(mid+1.25,0,4.91,6.47)
  basket(mid,-8.65,4.03,5.95)

  box(0x696759,-26.5,.034,0,1.1,.004,7.8)
  for(const u of [-27.05,-25.95])face(mosaic,u,.038,0,7.95,.172,P/2,-P/2)
  buildCrossArm(geometry,timber,rooms,arcade,floor)
  buildDesk(geometry,timber,arcade)
  buildBench(geometry,timber,arcade)
  for(const a of [-1,1])outerLeaf(geometry,timber,chamberPortal,a)
}

function buildCrossArm(geometry,timber,{wall},{head,lime,ashlar,fillet,panelOak},floor){
  const {box,shadow}=geometry
  buildLandingArches(geometry,head,lime,floor.mosaic,mid,post)
  for(const u of [mid-3.8,mid,mid+3.8]){
    box(lime,u,3.26,post,.78,6.52,.78)
    box(panelOak,u,.69,post,.83,1.37,.83)
    for(const [y,h,w,m] of [[.13,.18,.9,timber.walnut],[1.37,.11,.88,timber.edge],
      [3.26,.072,.85,fillet],[3.4,.212,.9,ashlar],[3.54,.066,.96,lime]])
      box(m,u,y,post,w,h,w)
    shadow(u,post,1.8,1.8)
  }
  // Back the seams where the arched reveals meet the narrower piers.
  box(lime,mid,3.26,-13.4,8.2,6.52,.06)
  wall(mid,-12.272,1.8,6.53)
  buildPairedWindows(geometry,timber,{head,lime,fillet,panelOak},floor,mid,
    (u,v,w)=>wall(u,v,w,6.53))
}

// A quarter-ellipse of oak panelling turns into the left corner.
function buildDesk({box,shadow},{walnut,edge},{panelOak,honey}){
  for(let i=0;i<16;i++){
    const t=(i+.5)*P/32,s=Math.sin(t),c=Math.cos(t)
    const r=Math.atan2(2.23*s,2.03*c),w=Math.hypot(2.23*s,2.03*c)*.099
    for(const [y,h,d,m] of [[.14,.20,.16,walnut],[.63,.88,.14,panelOak],
      [.25,.055,.17,honey],[.978,.05,.17,honey],[1.09,.106,.23,edge]]){
      box(m,-42.25+2.23*c,y,5.36-2.03*s,w+.014,h,d,r-P/2)
    }
  }
  shadow(-41.12,4.27,3,3)
}

function buildBench({box,shadow},{edge},{panelOak,honey}){
  const u=-41.8,v=-4.06
  box(panelOak,u,.365,v,.84,.19,1.76)
  box(0x19526a,u,.53,v,.78,.17,1.74)
  box(0x19526a,u-.32,.81,v,.16,.57,1.72,0,0,.1)
  for(const a of [-1,1]){
    box(honey,u,.625,v+a*.9,.78,.68,.102)
    box(edge,u,.982,v+a*.9,.85,.063,.133)
    for(const b of [-1,1])box(panelOak,u+b*.31,.18,v+a*.84,.107,.316,.107)
  }
  shadow(u,v,1.37,2.56)
}

// SV-01: light gathered upper panels on the splayed outer pair.
// The second, solid pair folds along the same deep oak reveal.
function outerLeaf({box,cyl},{oak,walnut,brass,cream},x,a){
  const t=-a*.96,c=Math.cos(t),s=Math.sin(t)
  function panel(m,u,y,d,w,h,b){
    box(m,x+.37+c*u+s*d,y,1.67*a-s*u+c*d,w,h,b,t)
  }
  panel(oak,.802,2,0,1.604,3.9,.106)
  panel(walnut,.802,.698,-a*.055,1.33,.945,.028)
  panel(oak,.802,.698,-a*.075,1.222,.835,.022)
  panel(cream,.802,2.544,-a*.062,1.33,2.48,.027)
  for(let i=0;i<16;i++)panel(0xd6cbb9,.198+i*.08,2.544,-a*.081,.027,2.48,.019)
  panel(brass,1.513,1.31,-a*.08,.093,.37,.056)
  for(const y of [1.19,1.43])panel(brass,1.513,y,-a*.13,.043,.043,.108)
  cyl(brass,x+.37+c*1.513-s*a*.15,1.31,a*1.67-s*1.513-c*a*.15,.028,.28)
}

// SV-01 327° / 16°: lit board on the stair side, round-headed passage,
// patterned intrados and clock over the second (rectangular) opening.
const clockAxis=-38.6

function clockPassage(geometry,timber,{wall},{floor,arcade}){
  const {obj,box,face}=geometry
  const {head,lime,ashlar,panelOak}=arcade,u=clockAxis
  wall(-41.4,5.6,2.2,6.53)
  wall(-35.58,5.6,2.64,6.53)
  obj(head(1.7,1.58,.01,2.02,4.05),lime,u,2.48,5.46,1,1,1)
  box(ashlar,u,4.21,5.54,.48,.33,.41)
  box(lime,u,4.41,5.52,.62,.09,.52)
  floor.slab(u-1.74,u+1.74,7,7.5)
  face(0x747565,u,.035,5.59,3.23,.83,0,-P/2)
  for(const a of [-1,1]){
    face(floor.mosaic,u,.036,5.59+a*.5,3.28,.17,0,-P/2)
    face(floor.mosaic,u+1.56*a,.037,5.59,.84,.13,P/2,-P/2)
    box(lime,u+a*1.82,1.238,6.464,.284,2.476,2.044)
    box(panelOak,u+a*1.705,.85,6.404,.098,1.7,2.14)
    box(timber.edge,u+a*1.68,1.72,6.4,.11,.08,2.15)
    sideLeaf(geometry,timber,panelOak,a)
  }
  const scroll=paintedArch(geometry)
  for(const a of [-1,1])face(scroll,u+a*1.67,2.473,6.567,1.493,.1,-a*P/2)
  box(lime,u,3.88,7.43,3.46,2.36,.18)
  face(scroll,u,3.396,7.33,3.4,1.392,P)
  clockCase(geometry,timber)
  schedule(geometry,timber)
}

function sideLeaf({box,orb,iron},{brass,walnut},oak,a){
  const u=clockAxis+a*1.625
  box(walnut,u,1.21,6.62,.105,2.42,1.18)
  box(oak,u-.036*a,1.175,6.62,.071,2.35,1.04)
  box(walnut,u-.073*a,1.23,6.62,.02,1.92,.76)
  box(oak,u-.084*a,1.23,6.62,.021,1.85,.696)
  orb(iron,u-.1*a,1.72,6.62,.026,.097,.097)
  box(brass,u-.1*a,1.067,6.976,.075,.22,.059)
  orb(brass,u-.16*a,1.12,6.976,.065,.044,.044)
}

// Run a continuous flower-and-vine repeat around the curving soffit.
function paintedArch({paint,obj}){
  const map=paint(512,256,c=>{
    c.fillStyle='#e6d3ac';c.fillRect(0,0,512,256)
    c.strokeStyle='#816352';c.lineWidth=2
    for(const i of [6,12,23])c.strokeRect(i,i,512-2*i,256-2*i)
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      c.save();c.translate(72+i*92,78+j*100)
      for(let k=0;k<8;k++){
        c.rotate(P/4)
        c.fillStyle=k%2?'#b87760':'#8c9772'
        c.beginPath();c.ellipse(0,18,6,12,0,0,P*2);c.fill();c.stroke()
        c.beginPath();c.moveTo(20,21);c.bezierCurveTo(51,36,49,1,39,7);c.stroke()
      }
      c.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,1);map.anisotropy=8
  const art=new T.MeshStandardMaterial({map})
  const barrel=new T.PlaneGeometry(1,1,40)
  const {position,uv}=barrel.attributes
  for(let i=0;i<position.count;i++){
    const a=uv.getX(i)*P
    position.setXYZ(i,-1.69*Math.cos(a),1.57*Math.sin(a),uv.getY(i)*1.46)
    uv.setX(i,uv.getX(i)*1.5)
  }
  barrel.computeVertexNormals()
  obj(barrel,art,clockAxis,2.48,5.9,1,1,1)
  return art
}

function clockCase({box,face,paint},{brass}){
  const u=clockAxis
  const map=paint(256,344,c=>{
    c.fillStyle='#5b6957';c.fillRect(0,0,256,344)
    c.fillStyle='#392d29';c.fillRect(19,19,218,218)
    c.textAlign='center';c.font='46px Georgia'
    for(const i of [-1,1]){
      c.fillRect(128+i*56-43,258,86,69)
      c.fillStyle='#ffefd2';c.fillText(i<0?'A':'M',128+i*56,309)
      c.fillStyle='#392d29'
    }
    c.translate(128,128)
    c.fillStyle='#f9ebd2';c.beginPath();c.arc(0,0,105,0,2*P);c.fill()
    c.fillStyle='#332923'
    for(let i=0;i<60;i++){
      c.fillRect(-1,-101,i%5?2:5,i%5?6:15);c.rotate(P/30)
    }
    c.rotate(P/6);c.fillRect(-5,-63,10,75)
    c.rotate(-P/6);c.fillRect(-2,-88,4,99)
  })
  box(brass,u,3.22,7.258,.54,.717,.152)
  face(new T.MeshStandardMaterial({map}),u,3.22,7.176,.506,.681,P)
}

function schedule({paint,box,face},{brass,glow,walnut}){
  const map=paint(768,224,c=>{
    const tint=c.createLinearGradient(0,0,768,224)
    for(const [k,col] of [[0,'#564c3c'],[.47,'#9b906d'],[1,'#4e4941']])tint.addColorStop(k,col)
    c.fillStyle=tint;c.fillRect(0,0,768,224)
    c.textAlign='center'
    for(let i=0;i<4;i++){
      const x=6+i*190
      c.fillStyle='#fff9ea';c.fillRect(x,3,179,25)
      c.fillStyle='#372f23';c.font='16px Georgia'
      c.fillText(['Tirsdag','Onsdag','Torsdag','Fredag'][i]+'   '+(22+i)+'   Oktober',x+89,21)
      for(let j=0;j<8;j++){
        c.fillStyle='#353533';c.fillRect(x,31+j*24,182,2)
        c.fillStyle='#f6efdb';c.fillRect(x,33+j*24,182,1)
        if((j+2*i)%5>1||i===3)continue
        c.fillRect(x+5,35+j*24,112,18)
        c.fillStyle='#5a5448';c.font='11px Georgia'
        c.fillText(['Udvalg','Møde','Samråd'][j%3],x+61,48+j*24)
      }
    }
  })
  const x=-35.6
  box(walnut,x,2.55,5.432,2.22,.67,.085)
  face(new T.MeshStandardMaterial({map,roughness:.43}),x,2.55,5.384,2.2,.642,P)
  box(brass,x,2.98,5.29,2.35,.052,.065)
  box(glow,x,2.95,5.31,2.27,.018,.048)
  for(const a of [-1,1])box(brass,x+a*.928,2.98,5.39,.025,.023,.163)
}
