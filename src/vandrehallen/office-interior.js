import * as T from 'three'
import {salonModels,buildSofa} from './conversation-interior.js'
import {fittings} from './office-plan.js'
import {wallParts} from './wall-parts.js'

const P=Math.PI,sides=[-1,1]
const cloth=0x46534b,paper=0xe6dcc4

export function furnishOffices(geometry,timber){
  const {box,shadow}=geometry
  const models=salonModels(geometry),bindings=bookFabric(geometry.paint)
  for(const [kind,u,d,w,l,r=0] of fittings){
    const z=-d,run=wallParts(box,u,z,r)
    shadow(u,z,w*1.52,l*1.52,.036)
    switch(kind){
      case 'books':case 'files':
        cabinets(geometry,timber,bindings,kind,u,z,r,Math.max(w,l))
        break
      case 'bench':
        run(timber.oak,0,.26,0,2.1,.46,.61)
        run(cloth,0,.49,0,2.07,.113,.62)
        run(cloth,0,.76,-.23,2.07,.48,.12,-.1)
        break
      case 'desk':desk(run,timber);break
      case 'bureau':dispatchDesk(geometry,timber,u,z);break
      case 'sofa':buildSofa(geometry,timber,u,z,r);break
      default:
        placeChairOrTable(geometry,models,kind,u,z,r)
    }
  }
  portrait(geometry,timber)
  ceilingLights(geometry,timber)
}

function placeChairOrTable({obj},models,kind,u,z,r){
  obj(models[kind==='chair'?'sideChair':kind],models.finish,u,.03,z,1,1,1,r)
}

function ceilingLights(geometry,timber){
  for(const [x,z] of [[-31.4,-11.3],[-26.9,-11.3],[-20.2,-10.6],[-13.6,-10.2],
    [13.15,-10.45],[17.42,-10.3],[21.5,-11.4],[25.45,-10.3],[30.8,-10.6]])
    pendant(geometry,timber,x,z)
}

function pendant({box,orb},{brass,glow},x,z){
  box(brass,x,4.35,z,.028,1.3,.028)
  orb(brass,x,3.69,z,.27,.15,.27)
  for(let i=0;i<5;i++){
    const t=i*2*P/5,s=Math.sin(t),c=Math.cos(t)
    box(brass,x+.29*s,3.68,z+.29*c,.03,.044,.47,t)
    orb(glow,x+.5*s,3.56,z+.5*c,.083,.15,.083)
  }
}

function bookFabric(paint){
  const map=paint(256,512,c=>{
    c.fillStyle='#271813';c.fillRect(0,0,256,512)
    for(let i=0;i<14;i++)for(let j=0;j<6;j++){
      const x=18*i,y=j*85+5+(i*j%6)
      c.fillStyle=['#603426','#41332d','#283734','#754f33'][(i+3*j)%4]
      c.fillRect(x,y,16,85*j+84-y)
      c.fillStyle='#c19a62'
      for(const h of [6,17,21,59,64])c.fillRect(x+1,y+h,14,2)
    }
  })
  return new T.MeshStandardMaterial({map})
}

function cabinets({box,face},{oak,walnut,brass,edge},bindings,kind,x,z,r,w){
  const run=wallParts(box,x,z,r),books=kind==='books',d=books?.17:.245
  run(walnut,0,1.24,0,w,2.22,d*2)
  for(const y of [.11,2.36])run(oak,0,y,0,w,.14,2*d+.05)
  if(books){
    face(bindings,x+Math.sin(r)*.174,1.24,z+Math.cos(r)*.174,w-.1,2.1,r)
    for(let i=1;i<6;i++)run(edge,0,.19+i*.35,.185,w,.034,.029)
    return
  }
  const n=Math.round(w/.58)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    run(oak,u,1.24,d,w/n-.018,2.11,.031)
    for(const y of [.7,1.77])run(walnut,u,y,d+.019,w/n-.119,.912,.014)
    run(brass,u+.14,1.21,d+.031,.038,.06,.049)
  }
}

function desk(run,{oak,edge,walnut,brass}){
  run(oak,0,.796,0,1.86,.064,.89)
  run(edge,0,.746,0,1.8,.044,.84)
  for(const s of sides){
    run(walnut,.615*s,.38,0,.476,.7,.76)
    for(const y of [.21,.41,.61]){
      run(oak,.615*s,y,-.38,.449,.18,.035)
      run(brass,.615*s,y,-.41,.126,.032,.037)
    }
  }
  run(cloth,0,.832,0,1.06,.008,.62)
  run(paper,-.13,.84,.019,.32,.01,.42)
  run(walnut,.605,.862,.09,.38,.07,.45)
  run(paper,.605,.866,.095,.361,.048,.453)
  run(brass,.15,.847,0,.012,.014,.2)
}

// Plate 19: work back to back across a double bank of pigeonholes.
function dispatchDesk({box,orb},{oak,edge,walnut,brass,glow},x,z){
  box(oak,x,.787,z,3.54,.086,1.54)
  for(const a of [-1,0,1])box(walnut,x+1.42*a,.39,z,.51,.72,1.43)
  box(walnut,x,1.335,z,2.83,1.01,.04)
  for(let i=0;i<5;i++){
    box(oak,x,.85+i*.25,z,2.87,.038,.55)
    box(edge,x+(i-2)*.7,1.35,z,.038,1,.54)
    for(const a of sides){
      const u=x+(i%4-1.5)*.7
      box(paper,u,.903+i%4*.25,z+a*.162,.57,.068,.25)
      box(paper,u,.848,z+a*.52,.31,.033,.39,.09*i)
    }
  }
  for(const s of sides){
    const u=x+s*.9
    box(brass,u,1.97,z,.027,.24,.027)
    orb(glow,u,2.086,z,.14,.12,.14)
    for(const a of sides){
      box(walnut,u+.3*s,.866,z+.63*a,.123,.07,.106)
      box(brass,u+.3*s,.91,z+.63*a,.07,.022,.07)
    }
  }
}

// Anonymous standing study in the position shown in plate 15.
function portrait({paint,face,box},{brass,walnut}){
  const canvas=paint(256,320,c=>{
    const g=c.createLinearGradient(0,0,100,320)
    g.addColorStop(0,'#2c2525');g.addColorStop(1,'#afa28b')
    c.fillStyle=g;c.fillRect(0,0,256,320)
    function dab(x,y,w,h,tone,t=0){
      c.fillStyle=tone;c.beginPath();c.ellipse(x,y,w,h,t,0,2*P);c.fill()
    }
    dab(135,192,66,119,'#212127')
    dab(120,67,31,43,'#a38c75')
    dab(119,74,25,33,'#c59874')
    dab(106,74,12,23,'#d7ad89')
    dab(117,69,6,3,'#493531')
    dab(103,69,3,3,'#493531')
    dab(110,90,8,2,'#774838')
    dab(121,117,9,24,'#ede5cf',.53)
    dab(169,185,26,76,'#303038',-.13)
    dab(95,184,19,12,'#c59874')
    dab(180,259,13,22,'#ac8061')
    c.fillStyle='#563626';c.fillRect(0,274,256,46)
    c.fillStyle='#dccbac';c.fillRect(28,263,102,19)
    for(let j=0;j<5000;j++){
      c.fillStyle=j%2?'#ffcd9115':'#1c13151c'
      c.fillRect(j*97%256,(j*17+Math.floor(j/256)*11)%320,3,6)
    }
  })
  box(walnut,15.34,2.32,-10.3,.114,2.21,1.8)
  box(brass,15.406,2.32,-10.3,.036,2.148,1.74)
  face(new T.MeshStandardMaterial({map:canvas}),15.43,2.32,-10.3,1.614,2.018,P/2)
}
