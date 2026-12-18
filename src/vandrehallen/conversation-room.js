import {wallParts} from './wall-parts.js'
import * as T from 'three'
import {buildConversationArt} from '../assets/paintings/conversation-art.js'
import {buildConversationInterior,conversationAisle} from './conversation-interior.js'

const P=Math.PI
const door=3.95,halfOpening=.85
const sides=[-1,1]
const chalk=0xece9df,shade=0xbcb7a9,green=0x8db6ae

// The two breaks flanking the clock on the 1926 first-floor plan lead to
// Fælles Læsesal (now Samtaleværelset). Register them to the hearth returns,
// leaving the narrow approach on the Folketing side beside Grundloven.
export function conversationOpen(u,v){
  const x=Math.abs(u),offset=Math.abs(x-door)
  if(x>=6.26||v<= -13.15)return false
  // The door linings meet the wall; the folded leaves and projecting
  // handles continue into the room. One can walk behind either leaf.
  if(v>= -7.59)return offset<halfOpening-.29
  if(v> -8.45&&Math.abs(offset-halfOpening)<.42)return false
  return conversationAisle(u,v)
}

export function buildConversationRoom(geometry,timber,rooms,{windowLight,niche}){
  const {box}=geometry
  const wood=timber.panelFinish(0x563323,.38)
  const field=timber.raisedField(wood,.26)
  const joinery={wood,field,edge:timber.edge,walnut:timber.walnut}
  const panel=carvedPanel()
  fitCarpet(geometry)
  for(const a of sides){
    // Plate 11: a rounded plaster recess around each square timber head.
    geometry.obj(niche,timber.cream,a*door,2.7,-6.865,.95/1.02,1,1)
    for(const b of sides)box(timber.cream,a*door+b*1.052,1.365,-6.76,.204,2.67,.21)
    buildDoor(geometry,timber,rooms,wood,panel,a*door)
    // The historic stair enclosures on either side leave full picture walls.
    box(green,6.69*a,2.565,-10.375,.18,5.07,6.25)
    dressWall(box,joinery,6.6*a,-10.375,-a*P/2,6.25)
  }
  buildEntranceWall(box,joinery)
  buildWindowWall(geometry,joinery,windowLight)
  plasterCeiling(box)
  // Fit the two opposing group paintings to the reduced height of this room.
  // Hansen on the remaining window pier is a conjectural placement.
  buildConversationArt(geometry,timber,[
    {subject:'vedel',x:6.60,y:2.575,z:-10.375,rotation:-P/2,width:4.54,height:2.82},
    {subject:'samtalen',x:-6.60,y:2.55,z:-10.375,rotation:P/2,width:3.86,height:2.46},
    {subject:'nielsen',x:0,y:2.29,z:-7.25,rotation:P,width:2.79,height:1.75},
    {subject:'hansen',x:-2.47,y:2.13,z:-13.50,rotation:0,width:1.92,height:1.30},
    {subject:'monrad',x:1.98,y:2.09,z:-13.50,rotation:0,width:.70,height:.88},
    {subject:'lehmann',x:2.89,y:2.09,z:-13.50,rotation:0,width:.91,height:1.14},
  ])
  buildConversationInterior(geometry,timber,rooms,{windowLight})
}

function buildEntranceWall(box,joinery){
  // Line the back of the nave wall. Keep the central field continuous
  // between the two frames, with full-height corner panels beyond them.
  for(const [x,w] of [[-5.75,1.7],[0,6],[5.75,1.7]]){
    box(green,x,2.565,-7.2,w,5.07,.1)
    dressWall(box,joinery,x,-7.25,P,w)
  }
  for(const a of sides)box(green,a*door,4,-7.2,1.9,2.2,.1)
}

// C6 and the 2024 unveiling: a white double bead around sea-green wall
// fields above a much lower, dark polished dado than in Vandrehallen.
function dressWall(box,{wood,field,edge,walnut},x,z,t,w){
  const s=Math.sin(t),c=Math.cos(t)
  const rail=wallParts(box,x,z,t)
  // At the windows the whole dado section is exposed. Fit the field
  // between the skirting bead and the underside of the chair rail.
  for(const [m,lo,hi,d] of [[walnut,.03,.152,.079],[edge,.152,.175,.071],
    [wood,.175,.863,.044],[edge,.863,.887,.067],[wood,.887,.951,.082]])
    rail(m,0,(lo+hi)/2,d/2,w,hi-lo,d)
  for(const [m,y,h,d] of [[edge,.966,.028,.09],
    [chalk,1.035,.11,.041],[shade,1.096,.012,.029],[chalk,1.113,.022,.035]])
    rail(m,0,y,d/2,w,h,d)
  const count=Math.ceil(w/1.26),width=w/count
  for(let i=0;i<count;i++){
    const u=(i+.5)*width-w/2
    rail(edge,u,.511,.047,width-.096,.594,.016)
    rail(walnut,u,.511,.054,width-.137,.554,.018)
    field(x+c*u+s*.061,.511,z-s*u+c*.061,width-.187,.504,.023,t)
  }
  for(const [off,d,h] of [[.055,.019,.052],[.101,.012,.015]]){
    for(const a of sides){
      rail(chalk,a*(w/2-off),2.585,d/2,h,3.01,d)
      rail(chalk,0,2.585+a*(1.505-off),d/2,w-2*off,h,d)
    }
  }
}

function buildDoor(geometry,{walnut,brass,edge,oak},{marble,blackMarble},wood,panel,x){
  const {box}=geometry
  // The nave paving ends at -7. Turn the polished threshold into the
  // carpet, and return the wood through the entire depth of the wall.
  box(marble,x,-.029,-7.125,1.9,.118,.25)
  for(const z of [-6.976,-7.222]){
    box(blackMarble,x,.031,z,1.7,.003,.042)
    box(brass,x,.034,z,1.7,.004,.009)
  }
  box(wood,x,2.842,-7.055,1.9,.116,.39)
  for(const a of sides){
    box(wood,x+a*.9,1.407,-7.055,.1,2.754,.39)
    box(edge,x+a*.847,1.407,-7.1,.022,2.754,.023)
    doorLeaf(geometry,{wood,edge,brass,oak},panel,x+a*halfOpening)
    // Architraves on both faces; shoulders step up at the head.
    const z=a<0?-7.25:-6.86
    // The inner bead owns the full return. Only the outer 37 mm
    // of the walnut backing remains visible alongside it.
    for(const b of sides){
      box(edge,x+b*(.849+.113/2),1.407,z+a*.171/2,.113,2.754,.171)
      box(walnut,x+b*(.962+.037/2),1.407,z+a*.154/2,.037,2.754,.154)
    }
    for(const [m,w,d,y,h] of [[wood,.136,.132,2.85,.132],
      [walnut,.15,.154,2.93,.031],[edge,.113,.171,2.958,.027]]){
      box(m,x,y,z+a*d/2,1.7+2*w,h,d)
    }
    for(const b of sides){
      box(wood,x+b*.768,2.979,z+a*.081,.492,.058,.176)
      box(edge,x+b*.768,3.017,z+a*.091,.53,.022,.19)
    }
  }
}

// A single stepped, re-entrant field on each face of the solid doors.
// The four corners turn back in a shallow S before meeting the end rail.
function carvedPanel(){
  const s=new T.Shape()
  s.moveTo(-.302,-.76)
  s.lineTo(-.302,.76)
  s.bezierCurveTo(-.25,.78,-.32,.93,-.21,.96)
  s.bezierCurveTo(-.11,.98,-.066,1,-.046,1.095)
  s.lineTo(.046,1.095)
  s.bezierCurveTo(.066,1,.11,.98,.21,.96)
  s.bezierCurveTo(.32,.93,.25,.78,.302,.76)
  s.lineTo(.302,-.76)
  s.bezierCurveTo(.25,-.78,.32,-.93,.21,-.96)
  s.bezierCurveTo(.11,-.98,.066,-1,.046,-1.095)
  s.lineTo(-.046,-1.095)
  s.bezierCurveTo(-.066,-1,-.11,-.98,-.21,-.96)
  s.bezierCurveTo(-.32,-.93,-.25,-.78,-.302,-.76)
  s.closePath()
  return new T.ExtrudeGeometry(s,{curveSegments:5,depth:.005,bevelSegments:1,bevelSize:.009,bevelThickness:.006})
}

function doorLeaf({box,obj,orb,cyl},{wood,edge,brass,oak},panel,x){
  const y=1.414,z=-7.72
  box(oak,x,y,z,.076,2.718,.84)
  for(const a of sides){
    const t=a*P/2
    box(edge,x+a*.041,y,z,.009,2.354,.69)
    box(oak,x+a*.047,y,z,.008,2.314,.653)
    obj(panel,wood,x+a*.055,y,z,1,1,1,t)
    obj(panel,edge,x+a*.066,y,z,.915,.966,1,t)
    obj(panel,oak,x+a*.077,y,z,.845,.933,1,t)
    box(brass,x+a*.045,1.16,-8.074,.023,.184,.049)
    orb(brass,x+a*.091,1.202,-8.074,.05,.035,.036)
    box(brass,x+a*.122,1.198,-8.013,.028,.026,.126)
  }
  for(const h of [.31,1.4,2.49])cyl(brass,x,h,-7.418,.024,.164)
}

function buildWindowWall({box,face},joinery,windowLight){
  // Match the projecting middle bay and the two side sashes over the
  // Rigsdagsgården portal. Only the lower seven rows show below the head.
  for(const a of sides){
    for(const [x,w] of [[2.47,2.74],[6.32,.56]]){
      box(green,a*x,2.565,-13.93,w,5.07,.86)
      dressWall(box,joinery,a*x,-13.5,0,w)
    }
  }
  for(const x of [-4.94,0,4.94]){
    const depth=x===0?.73:.366,z=-13.5-depth
    box(chalk,x,.365,z+depth/2,2.2,.67,depth)
    box(chalk,x,4.69,z+depth/2,2.2,.82,depth)
    box(shade,x,2.49,z-.05,2.2,3.58,.089)
    face(windowLight,x,2.49,z,2.1,3.58)
    for(const a of sides){
      box(chalk,x+a*1.073,2.49,z+depth/2,.055,3.58,depth)
      box(shade,x+a*1.044,2.49,z+.098,.022,3.58,.047)
      box(chalk,x+a*1.086,2.48,-13.487,.073,3.65,.042)
    }
    box(chalk,x,.693,z+depth/2+.055,2.312,.076,depth+.13)
    box(shade,x,.635,-13.47,2.25,.04,.113)
    glazingBars(box,x,z)
  }
}

function glazingBars(box,x,z){
  for(let i=-2;i<=2;i++)
    box(chalk,x+i*.509,2.49,z+.047,i%2?.033:.076,3.58,.087)
  for(let i=0;i<=7;i++)
    box(chalk,x,.73+i*.502,z+.053,2.1,i%7?.033:.091,.077)
}

// Two continuous cornices. The colour breaks at the picture rail; the
// upper plaster reveals a second, smaller rectangle on the ceiling.
function plasterCeiling(box){
  const mid=-10.375
  box(chalk,0,5.185,mid,13.2,.17,6.25)
  for(const [m,y,h,d] of [[chalk,4.149,.204,.043],[shade,4.259,.018,.062],
    [chalk,4.307,.078,.099],[shade,4.355,.018,.113],[chalk,4.384,.04,.154],
    [chalk,4.605,.403,.016],[shade,4.821,.03,.046],[chalk,4.869,.066,.08],
    [chalk,4.951,.099,.149],[chalk,5.05,.1,.235]]){
    for(const a of sides){
      box(m,0,y,mid+a*(3.125-d/2),13.2,h,d)
      box(m,a*(6.6-d/2),y,mid,d,h,6.25-2*d)
    }
  }
  for(const a of sides){
    box(shade,0,5.09,mid+a*2.675,12.36,.026,.043)
    box(shade,a*6.15,5.09,mid,.043,.026,5.31)
  }
}

function fitCarpet({paint,box,obj}){
  // A low-contrast, repeating quatrefoil on the fitted wool carpet.
  const map=paint(256,256,c=>{
    c.fillStyle='#cec3b1';c.fillRect(0,0,256,256)
    for(const [x,z] of [[0,0],[0,256],[256,0],[256,256],[128,128]]){
      c.save();c.translate(x,z)
      for(let i=0;i<4;i++){
        c.rotate(P/2)
        c.beginPath()
        c.moveTo(-49,-49)
        c.bezierCurveTo(-34,-52,-37,-89,0,-89)
        c.bezierCurveTo(37,-89,34,-52,49,-49)
        c.lineWidth=7;c.strokeStyle='#b9ad9c';c.stroke()
        c.beginPath();c.ellipse(0,-29,12,24,0,0,2*P)
        c.fillStyle='#dbd1c1';c.fill()
      }
      c.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(28,13);map.anisotropy=8
  const wool=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1})
  box(shade,0,-.061,-10.375,13.2,.17,6.25)
  obj(carpetLight(),wool,0,.03,-10.375,1,1,1,0,-P/2)
}

// Let the cool light of each sash widen and fall off over the wool.
// The low-frequency shading is independent of the fine repeating weave.
function carpetLight(){
  const carpet=new T.PlaneGeometry(13.2,6.25,44,22)
  const {position}=carpet.attributes,colors=[]
  for(let i=0;i<position.count;i++){
    const u=Math.abs(position.getX(i)),d=3.125-position.getY(i)
    const edge=Math.min(6.6-u,d,6.25-d)
    const ambient=.58+.36*T.MathUtils.smoothstep(edge,0,.52)
    const bay=Math.min(u,Math.abs(u-4.94))
    const sky=Math.exp(-((bay/(1.03+.23*d))**2+(d/2.95)**2))
    colors.push(ambient+.38*sky,ambient+.55*sky,ambient+.86*sky)
  }
  carpet.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return carpet
}
