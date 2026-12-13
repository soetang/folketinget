// Hall-local u=Z+18.5, v=41-X. The 1926 first-floor plan shows a
// single chamber wall and a two-span return, unlike the vestibule below.
// Register the end bay to the existing chamber sill. The extra length
// between it and the fixed stair stays on the open side of the door.
import {buildLandingArches,buildPairedWindows} from './cross-arm.js'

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
  wall(mid,5.6,8.2,6.53)
  wall(-34.3,6.3,1.4,6.53,true)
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
