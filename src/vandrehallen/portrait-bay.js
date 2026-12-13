import * as T from 'three'
import {buildLandstingReadingRoom,clockAxis} from './landsting-reading-room.js'

const P=Math.PI
const mid=38.4,post=-4.3

// Plan af 1ste Sal (1926), registered to the existing chamber threshold.
// The transverse bay opens to the left when approaching Landstingssalen.
// In the hall frame u=Z+18.5, v=41-X. The stair-end column at u=34
// is distinct from the square support between the two openings.
export function buildPortraitBay(geometry,timber,rooms,{floor,arcade,lunettes,basket,pmFrames,pmPrints}){
  layBayFloor(geometry,rooms,floor)
  buildLandstingEntrance(geometry,timber,rooms,arcade)
  buildTwinVaults(geometry,arcade,floor,basket)
  buildBayWalls(geometry,timber,rooms,arcade,floor,lunettes)
  buildCurvedCounter(geometry,arcade)
  hangPrimeMinisterPortraits(geometry,timber,pmFrames,pmPrints)
}

function layBayFloor({box,obj},{marble},{slab,paving}){
  slab(32.5,42.5,post,4.8)
  slab(32.5,34.32,-4.8,post)
  // Continue the hall terrazzo UVs across the joint. Carry cool, soft
  // pools from both casements across the floor to the warm arch line.
  const stone=paving.clone()
  stone.vertexColors=true
  const floor=new T.PlaneGeometry(8.18,9.06,36,32)
  const {position,uv}=floor.attributes,spill=[]
  for(let i=0;i<position.count;i++){
    const u=38.41+position.getX(i),v=-8.83-position.getY(i)
    uv.setXY(i,u/4,-v/4)
    const d=Math.max(0,post-v),du=Math.abs(u-mid)-1.99
    const sky=Math.exp(-((du/1.1)**2))*(d/9)**1.5
    const k=1-.39*Math.min(1,d/3)
    spill.push(k+.28*sky,k+.036*d+.62*sky,k+.087*d+1.39*sky)
  }
  floor.setAttribute('color',new T.Float32BufferAttribute(spill,3))
  box(marble,38.41,-.095,-8.83,8.18,.24,9.06)
  obj(floor,stone,38.41,.03,-8.83,1,1,1,0,-P/2)
}

function buildLandstingEntrance({box,obj,paint,face},{cream,walnut,oak,brass},{wall,marble},arcade){
  const {head,lime,ashlar,bayPlaster}=arcade
  box(lime,37.5,6.68,0,10,.24,9.6)
  box(lime,38.41,6.68,-9.08,8.18,.24,8.56)
  box(cream,32.5,8.25,0,.28,3.5,14)
  const fork=head(1.81,1.65,.34,.94,1.86)
  for(const a of [-1,1]){
    wall(32.5,a*5.77,2.46,6.56,true)
    box(ashlar,34,4.59,a*4.354,.77,.32,.382)
    // Twin openings onto the stair landing, with no second doorway.
    obj(fork,bayPlaster,33.69,4.73,a*2.15,1,1,1,P/2)
    box(walnut,42.49,2,a*1.825,.54,4,.25)
    box(oak,42.18,2,a*1.83,.1,4,.22)
    box(brass,42.115,2,a*1.76,.033,4,.026)
  }
  box(cream,42.49,5.3,0,.28,2.52,3.48)
  box(walnut,42.44,4.09,0,.56,.18,4.12)
  for(const y of [4.23,4.99,5.12])box(marble,42.35,y,0,.62,.125,4.4)
  const inscription=paint(768,148,c=>{
    c.fillStyle='#80937e';c.fillRect(0,0,768,148)
    c.fillStyle='#eee2c9';c.fillRect(14,12,740,124)
    c.fillStyle='#695242';c.font='42px Georgia, serif';c.textAlign='center'
    c.fillText('LOGH SCAL GØRES ÆFTÆR ALLÆ',384,65,694)
    c.fillText('MENS GAFFN',384,115)
  })
  face(new T.MeshStandardMaterial({map:inscription}),42.12,4.61,0,3.45,.665,-P/2)
  box(brass,42.5,.035,0,.088,.012,3.4)
  // Fold the pale leaves back into the deep reveal. Keep their edges
  // within the throat of the doorway, off the free floor on both sides.
  for(const s of [-1,1]){
    box(cream,42.565,2,s*1.666,1.09,3.88,.08)
    for(const [y,h] of [[.64,.73],[2.442,2.416]]){
      box(ashlar,42.565,y,s*1.629,.826,h,.028)
      box(cream,42.565,y,s*1.617,.741,h-.085,.027)
    }
  }
}

function buildTwinVaults({obj,face},{head,vault,groins,bayPlaster},{mosaic},basket){
  // The two barrel soffits spring from a shared square abacus. One
  // groined vault on each side, with the ribs meeting at the corners.
  const span=head(1.5,1.54,.4,.72,3.02,16)
  for(const a of [-1,1]){
    const u=mid+a*1.9
    obj(span,bayPlaster,u,3.55,post-.36,1,1,1)
    face(0x747565,u,.035,post,2.94,.88,0,-P/2)
    for(const b of [-1,1]){
      face(mosaic,u,.036,post+b*.505,3.12,.15,0,-P/2)
      face(mosaic,u+b*1.485,.037,post,.86,.15,P/2,-P/2)
    }
    face(mosaic,mid+a*3.55,.036,-8.23,7.02,.148,P/2,-P/2)
  }

  obj(bayVault(true),groins,mid,3.55,-8.33,3.815,2.35,3.677)
  obj(bayVault(false),groins,mid,3.55,.295,3.815,2.35,4.241)
  basket(mid,.295,4.03,5.9)
  basket(mid,-8.33,4.03,5.9)

  // Along the mouth and window wall the vault divides into paired
  // lunettes. Sink the middle spring to the capital, letting the two
  // barrels merge back into the nave groin at the crown.
  function bayVault(windows){
    const g=vault.clone(),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=Math.abs(p.getX(i)),z=p.getZ(i)
      // Meet the taller marble-column arcade on the stair side.
      if(!windows&&p.getX(i)<-.73){
        const t=(Math.abs(.295+4.241*z)-2.15)/1.81
        const spring=1.18+1.65*Math.sqrt(Math.max(0,1-t*t))
        p.setY(i,T.MathUtils.lerp(p.getY(i),spring/2.35,(x-.73)/.27))
      }
      if(!windows&&z>=0)continue
      const rise=Math.sqrt(Math.max(0,4*x*(1-x)))
      const blend=Math.max(0,Math.abs(z)-x)/Math.max(.001,1-x)
      p.setY(i,T.MathUtils.lerp(p.getY(i),.68*rise,blend**3))
    }
    g.computeVertexNormals()
    return g
  }
}

function makeLimewash(paint){
  const wash=paint(512,896,c=>{
    const g=c.createLinearGradient(0,0,0,896)
    g.addColorStop(0,'#c7beb0');g.addColorStop(.21,'#eeeae1')
    g.addColorStop(.73,'#fffdf7');g.addColorStop(1,'#e1d8ca')
    c.fillStyle=g;c.fillRect(0,0,512,896)
    // Painted brick through limewash; a rose and sage tendril above the oak.
    for(let j=0;j<52;j++)for(let i=-1;i<13;i++){
      const x=i*42+(j%2)*21,y=j*16
      c.fillStyle='#86766410';c.fillRect(x,y,41,1.3);c.fillRect(x,y,1,16)
      c.fillStyle='#ffffff38';c.fillRect(x,y+1.3,40,1)
    }
    c.translate(0,834)
    paintTendril(c,8)
  })
  wash.anisotropy=4
  wash.wrapS=T.RepeatWrapping
  return new T.MeshStandardMaterial({map:wash,color:0xe9ecff})
}

function paintTendril(c,count){
  c.fillStyle='#e4d7bf';c.fillRect(0,0,count*64,62)
  c.strokeStyle='#756454';c.lineWidth=1.3
  for(let j=0;j<count;j++){
    c.save();c.translate(j*64+32,30)
    for(let k=0;k<2;k++){
      c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(32,-46,47,18,19,12)
      c.bezierCurveTo(11,10,14,-4,22,1);c.stroke()
      for(const [x,y,a] of [[7,-22,-.7],[19,-13,.8],[5,11,-.85]]){
        c.beginPath();c.ellipse(x,y,8,2.4,a,0,2*P);c.fillStyle='#89917c';c.fill();c.stroke()
      }
      c.rotate(P)
    }
    for(let k=0;k<6;k++){
      c.rotate(P/3);c.beginPath();c.ellipse(6,0,5,3.8,0,0,2*P)
      c.fillStyle='#bb8478';c.fill();c.stroke()
    }
    c.restore()
  }
}

function buildBayWalls(geometry,timber,rooms,arcade,floor,lunettes){
  const {obj,box,shadow,paint}=geometry
  const {panelFinish,walnut,edge,oak}=timber
  const {head,lime,ashlar,fillet,carved,panelOak,honey}=arcade
  const plasterwork=makeLimewash(paint)
  const fields=[],courses=[]
  const oakField=panelFinish(0xa97141,.46)

  field(33.55,-4.8,0,2.1)
  field(34.32,-8.69,P/2,8.22)
  field(42.49,-5.885,-P/2,8.29)
  field(42.49,3.27,-P/2,3.06)
  field(34.775,4.8,P,4.55)
  field(40.975,4.8,P,3.05)
  for(const s of [-1,1])field(clockAxis+s*1.46,4.748,-s*P/2,.432)
  buildPosts()
  buildClockPassage(geometry,timber,arcade,floor,lunettes)
  buildLandstingReadingRoom(geometry,timber,rooms,lunettes)
  buildRidebanenDoor(geometry,timber,rooms,arcade,field)
  buildFoldingDesks(geometry,timber,arcade)
  buildLightWells(geometry,timber,arcade,floor,field)
  batch(obj,fields,'uv',courses,2,plasterwork)

  // Each room-facing finish starts on its wall axis. Run the brick and
  // floral frieze at a fixed scale through the raised oak returns.
  function field(u,v,r,w){
    const s=Math.sin(r),c=Math.cos(r)
    function course(m,x,y,d,b,h,t){
      box(m,u+s*d+c*x,y,v+c*d-s*x,b,h,t,r)
    }
    course(lime,0,3.28,.13,w,6.56,.28)
    for(const i of [0,1,2,2,1,3]){
      const x=(i%2-.5)*w
      fields.push(u+s*.272+c*x,i<2?1.192:5.8,v+c*.272-s*x)
      courses.push((x+w/2)/2.54,i<2?0:1)
    }
    course(oakField,0,.61,.255,w,1.16,.077)
    for(const [m,y,h,d] of [[walnut,.107,.154,.344],[edge,.226,.084,.331],
      [panelOak,1.145,.096,.337],[edge,1.208,.035,.36],
      [lime,1.512,.035,.311],[ashlar,1.538,.016,.29]])
      course(m,0,y,d-.065,w,h,.13)
    const n=Math.max(1,Math.round(w/1.26)),step=w/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-w/2
      course(oak,x,.675,.297,step-.13,.7,.021)
      course(honey,x,.675,.308,step-.17,.66,.019)
      course(oakField,x,.675,.317,step-.231,.599,.015)
    }
  }

  function buildPosts(){
    // Wrap the post on all four faces. The smaller projecting responds
    // return into the long walls with the same cap and dado.
    for(const [u,ends] of [[34.6,[P/2]],[mid,[P/2,-P/2]],[42.2,[-P/2]]]){
      for(const r of [0,P,...ends]){
        field(u+.085*Math.sin(r),post+.085*Math.cos(r),r,.72)
      }
      cap(u,post)
      shadow(u,post,1.8,1.8)
    }
    for(const v of [-12,4.53])for(const u of [34.6,42.2])cap(u,v)
    cap(mid,-12)
    for(const s of [-1,1])cap(clockAxis+s*1.28,4.72)
    // The barrel and outer lunette meet behind the plane of the wash.
    const lunette=head(1.51,1.54,.39,.385,3.03)
    for(const a of [-1,1])obj(lunette,lime,mid+a*1.9,3.55,-12.39,1,1,1)
  }

  function cap(u,v){
    for(const [m,y,h,w] of [[lime,3.235,.06,.795],[fillet,3.28,.035,.805],
      [ashlar,3.398,.202,.836],[carved,3.521,.062,.929]])
      box(m,u,y,v,w,h,w)
  }
}

function buildClockPassage(geometry,timber,{head,lime,ashlar},{slab,mosaic},{fan}){
  // The clock hangs over open doors, one barrel vault behind the wall
  // of the landing. The two dark side recesses face one another.
  const {obj,box,face,orb,iron}=geometry
  const {brass,white,glow}=timber
  const u=clockAxis,painted=0x494941
  obj(head(1.2,1.03,.02,4,4.24),lime,u,2.32,4.535,1,1,1)
  slab(u-1.46,u+1.46,4.8,8.85)
  face(0x747565,u,.035,4.75,2.12,.64,0,-P/2)
  for(const s of [-1,1]){
    face(mosaic,u,.036,4.75+s*.385,2.2,.13,0,-P/2)
    face(mosaic,u+s*1.035,.037,4.75,.65,.13,P/2,-P/2)
    box(lime,u+s*1.51,1.16,6.75,.15,2.32,3.62)
    box(painted,u+s*1.43,1.09,6.67,.106,2.18,1.1)
    for(const a of [-1,1]){
      const v=6.67+1.126*a
      box(painted,u+s*1.3,1.105,v,.24,2.21,1.168)
      box(iron,u+s*1.18,1.12,v,.026,1.89,.88)
      box(painted,u+s*1.167,1.12,v,.035,1.81,.8)
      box(brass,u+s*1.123,1.07,v-a*.51,.123,.068,.063)
    }
    box(iron,u+s*1.293,2.21,6.735,.286,.14,3.566)
    box(painted,u+s*1.267,2.293,6.735,.306,.054,3.56)
  }

  // The pendant is forward of the painted lunette.
  box(brass,u,3.278,6.29,.033,.15,.033)
  orb(brass,u,3.208,6.29,.088,.035,.088)
  orb(glow,u,3.113,6.29,.079,.102,.079)
  buildClockDoor(geometry,painted,ashlar,brass)
  box(painted,u,3.04,8.423,.411,.403,.13)
  box(brass,u,3.04,8.358,.333,.33,.023)
  for(const r of [0,P])obj(fan,white,u,3.04,8.342,.144,.144,1,P,0,r)
  for(const a of [-1,1])box(painted,u+a*.094,2.756,8.433,.174,.132,.122)
  for(const [r,l,d] of [[.53,.087,8.337],[-1.47,.125,8.331]])
    box(iron,u-l/2*Math.sin(r),3.04+l/2*Math.cos(r),d,.014,l,.005,0,0,r)
}

function buildClockDoor({box,face,paint,iron},painted,ashlar,brass){
  const u=clockAxis
  box(ashlar,u,2.944,8.68,2.44,1,.32)
  const scroll=paint(512,224,c=>{
    c.fillStyle='#e4d7bf';c.fillRect(0,0,512,224)
    for(let i=-4;i<=4;i++){
      c.save();c.translate(256,224);c.rotate(i*.34)
      c.translate(-32,-215)
      paintTendril(c,1)
      c.restore()
    }
  })
  face(new T.MeshStandardMaterial({map:scroll}),u,2.926,8.513,2.4,.91,P)
  box(iron,u,2.554,8.516,1.87,.179,.26)
  box(painted,u,2.542,8.531,1.778,.106,.347)
  for(const s of [-1,1]){
    box(ashlar,u+s*1.006,1.222,8.61,.46,2.444,.48)
    box(iron,u+s*.818,1.231,8.578,.147,2.462,.524)
    const r=s*1.11
    function leaf(m,x,y,d,w,h,t){
      box(m,u+s*.758+x*Math.cos(r)-d*Math.sin(r),y,8.344-x*Math.sin(r)-d*Math.cos(r),w,h,t,r)
    }
    leaf(painted,s*.37,1.242,0,.74,2.39,.071)
    for(const [y,h] of [[.915,1.364],[1.98,.552]]){
      leaf(iron,s*.37,y,.036,.56,h,.02)
      leaf(painted,s*.37,y,.046,.508,h-.054,.021)
    }
    leaf(brass,s*.69,1.05,.076,.057,.065,.114)
  }
}

function buildRidebanenDoor({obj,orb,box},{oak,walnut,brass},{plaque},{head,lime,honey,panelOak},field){
  // A single closed leaf toward Ridebanen, set back from the oak line.
  field(42.49,-12.05,-P/2,1.3)
  obj(head(.685,.78,.04,.45,4.08),lime,42.216,2.49,-10.715,1,1,1,P/2)
  box(lime,42.63,2.928,-10.715,.095,.945,1.394)
  box(oak,42.62,1.25,-10.715,.09,2.5,1.37)
  box(panelOak,42.41,2.47,-10.715,.41,.075,1.396)
  for(const a of [-1,1])box(panelOak,42.4,1.265,-10.715+a*.637,.38,2.53,.1)
  for(const [y,h] of [[.42,.54],[1.44,1.25]]){
    box(walnut,42.563,y,-10.715,.039,h,1)
    box(honey,42.54,y,-10.715,.03,h-.05,.95)
    box(panelOak,42.518,y,-10.715,.024,h-.123,.88)
  }
  plaque('TIL RIDEBANEN',42.53,2.257,-10.715,.926,-P/2)
  box(brass,42.51,1.11,-10.218,.08,.23,.065)
  orb(brass,42.432,1.14,-10.218,.061,.061,.052)
}

function buildFoldingDesks({box},{brass},{panelOak,honey}){
  // Four folding desks and the shorter pair across the pilaster.
  function shelves(v,n,w){
    for(let j=0;j<n;j++){
      const z=v+(j+.5)*w/n
      box(panelOak,41.943,.95,z,.42,.048,w/n-.013)
      box(honey,41.739,.943,z,.029,.054,w/n-.022)
      for(const a of [-1,1]){
        box(brass,41.975,.736,z+a*.28,.025,.493,.023,0,0,.68)
        box(brass,42.148,.69,z+a*.28,.023,.47,.036)
      }
    }
  }
  shelves(-9.96,4,5.13)
  shelves(-3.79,2,1.81)
}

function buildLightWells(geometry,timber,arcade,{mosaic},field){
  const {paint,face,surface,obj,box}=geometry
  const {edge,oak}=timber
  const {head,lime,fillet,panelOak}=arcade
  const proverb=paint(512,96,c=>{
    c.fillStyle='#e6d9bf';c.fillRect(0,0,512,96)
    c.strokeStyle='#967860';c.lineWidth=3;c.strokeRect(4,4,504,88)
    c.textAlign='center';c.font='28px Georgia, serif';c.fillStyle='#594634'
    c.fillText('GERNING VIL HAVE TID, MEN',256,40)
    c.fillText('TID VIL OGSAA HAVE GERNING',256,73)
  })
  // Arched light wells, backed independently of the exterior window grid.
  // Four lights across, eight up, heavy transom above the lower sash.
  field(mid,-12.272,0,1.8)
  face(new T.MeshStandardMaterial({map:proverb}),mid,1.36,-11.99,1.18,.228)
  const reveal=head(1.09,1,.015,1.265,2.96,16)
  const stoneGrey=surface('marble_01',1,1.7,0xa9a4a4)
  const sky=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,448,c=>{
    const g=c.createLinearGradient(0,0,0,448)
    g.addColorStop(0,'#e1eeff');g.addColorStop(.52,'#ffffff')
    g.addColorStop(1,'#b5cadc')
    c.fillStyle=g;c.fillRect(0,0,256,448)
    c.fillStyle='#d5dfeb';c.fillRect(0,298,256,150)
    c.fillStyle='#bccfdf'
    for(let j=0;j<6;j++)c.fillRect(5+44*j,328,21,59)
  })})
  for(const a of [-1,1]){
    const u=mid+1.99*a,v=-12.386
    field(mid+3.525*a,-12.272,0,.89)
    casement(u)
    buildWindowBust(geometry,timber,stoneGrey,u,v,a)
  }

  function casement(u){
    obj(reveal,lime,u,3.61,-13.265,1,1,1)
    box(lime,u,2.325,-13.317,2.21,4.65,.105)
    box(panelOak,u,.55,-13.198,2.15,1.04,.158)
    for(const b of [-1,1]){
      const x=u+1.09*b
      // Keep the backs at -13.26. Step the returns past the wall finish
      // so the plaster, oak and cap never share a room-facing plane.
      box(lime,x,1.82,-12.625,.042,3.64,1.27)
      box(panelOak,x,.56,-12.615,.099,1.07,1.29)
      box(edge,x,1.093,-12.61,.123,.071,1.3)
      box(oak,u+.906*b,2.55,-13.15,.09,3.14,.161)
      box(panelOak,u+.52*b,.534,-13.095,.94,.717,.061)
      face(mosaic,x-.137*b,.036,-12.54,.999,.122,P/2,-P/2)
    }
    face(sky,u,2.57,-13.24,1.795,3.025)
    for(let j=-2;j<=2;j++)box(fillet,u+j*.435,2.57,-13.189,j?.028:.07,3.04,.078)
    for(let j=0;j<=8;j++)box(fillet,u,1.07+j*.375,-13.176,1.76,j===4?.082:.029,.072)
    box(oak,u,4.107,-13.169,1.91,.096,.198)
    box(panelOak,u,1.058,-13.116,2.106,.084,.267)
  }
}

function buildWindowBust({box,cyl,orb,shadow},{white},stoneGrey,u,v,a){
  // White busts stand inside the reveals, ahead of the low sills.
  for(const [y,h,w] of [[.132,.204,.407],[.26,.052,.37],[.883,1.194,.335],[1.505,.05,.36]])
    box(stoneGrey,u,y,v,w,h,w)
  cyl(white,u,1.552,v,.105,.05,.093)
  cyl(white,u,1.628,v,.072,.126,.118)
  orb(white,u,1.755,v,.222,.125,.129,-a*.21,0,a*.134)
  orb(white,u,1.865,v,.084,.144,.084)
  orb(white,u,2.008,v,.104,.15,.113)
  orb(white,u-a*.025,1.996,v+.11,.021,.039,.028,-a*.2,.2)
  orb(white,u,2.081,v-.022,.115,.098,.116)
  for(let j=-2;j<=2;j++)orb(white,u+.041*j,2.122-.012*j*j,v+.041,.04,.05,.05)
  if(a>0)for(let j=0;j<3;j++)orb(white,u,1.69+.043*j,v,.153+j*.021,.081,.132,0,0,-.34)
  shadow(u,v,.85,.66)
}

function buildCurvedCounter({box},{fillet,ashlar}){
  // The grey curved counter turns towards the Buhl / Stauning corner.
  for(let j=0;j<10;j++){
    const r=.07+.085*j
    for(const [y,h,d,m] of [[.127,.18,0,fillet],[.679,.93,0,ashlar],
      [.505,.059,.009,fillet],[.875,.059,.009,fillet],[1.155,.044,.023,fillet]]){
      const radius=2.28+d
      box(m,40.07+radius*Math.sin(r),y,5.91-radius*Math.cos(r),.221,h,.388,-r)
    }
  }
}

function hangPrimeMinisterPortraits({box,obj},{walnut},pmFrames,pmPrints){
  // Two portrait meshes: mitred rails with a dark rebate, sloping gilded
  // face and raised sight edge; and one set of UVs for art and labels.
  const rails=[],colours=[],prints=[],coords=[]
  const gold=0xe6b767,silver=0xe1dacf,champagne=0xe3caa3
  function hang(order,u,v,r,w,h,trim=.056,finish=gold){
    const i=order-1,s=Math.sin(r),c=Math.cos(r),base=1.755
    const point=(x,y,d)=>[u+c*x+s*d,y,v-s*x+c*d]
    const rect=(width,height,y,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(
      ([a,b])=>point(a*width/2,y+b*height/2,d))
    const [U,,V]=point(0,0,.316)
    pmFrames.push({i,x:41-V,z:U-18.5,nx:-c,nz:s,width:w,top:base+h})
    const colour=new T.Color(finish)
    // Profiles run from wall, across the mitre, down to the canvas.
    const profile=trim?[[0,.273],[0,.345,.36],[.12,.353,1.3],[.21,.34,.64],
      [.3,.34,.29],[.72,.317,.99],[.85,.327,1.37],[1,.324,.74],[1,.31,.22]]:
      [[0,.273],[0,.316,.48]]
    let prev
    for(const [inset,d,k] of profile){
      const edge=rect(w-2*inset*trim,h-2*inset*trim,base+h/2,d)
      if(prev)for(let a=0;a<4;a++){
        const b=(a+1)%4
        for(const p of [prev[a],prev[b],edge[b],prev[a],edge[b],edge[a]]){
          rails.push(...p);colours.push(colour.r*k,colour.g*k,colour.b*k)
        }
      }
      prev=edge
    }
    function print(points,x,y,width,height){
      for(const k of [0,1,2,0,2,3]){
        prints.push(...points[k])
        coords.push((i%4*256+x+(k===1||k===2?width:0))/1024,
          1-((i>>2)*384+y+(k<2?height:0))/1536)
      }
    }
    print(rect(w-2*trim,h-2*trim,base+h/2,.316),9,7,238,298)
    const label=Math.min(.836,w-.026)
    box(walnut,u+s*.287,1.643,v+c*.287,label,.171,.035,r)
    print(rect(label-.014,.156,1.643,.306),5,319,246,57)
  }

  // FT caption IDs. By 2018 Fogh had moved from the window
  // pier to the curved desk, leaving the newest slot for Thorning-Schmidt.
  hang(1,mid,-12.272,0,1.06,1.26,0,0x89796a)
  hang(2,40.81,4.8,P,1.056,1.306,.068)
  hang(3,34.5,4.8,P,1.059,1.334,.082,champagne)
  // Unbroken run on the stair side of the bay.
  hang(4,34.32,-5.43,P/2,.84,1.132,.048)
  hang(5,34.32,-6.49,P/2,.76,.93,.024,0x9b6242)
  hang(6,34.32,-7.53,P/2,.812,.982,.047)
  hang(7,34.32,-8.6,P/2,.81,.9,.037,champagne)
  hang(8,34.32,-9.69,P/2,.863,1.057,.039,silver)
  hang(9,34.32,-10.87,P/2,.812,1.004,.043,champagne)
  // Older photographic order above the folding desks; those five
  // positions are inferred for the later hang. The 2019 view shows
  // Buhl and Stauning on the desk side of the chamber door.
  hang(10,42.49,-8.1,-P/2,.89,1.11,.052)
  hang(11,42.49,-6.81,-P/2,.91,1.12,.041,champagne)
  hang(12,42.49,-5.48,-P/2,.97,1.181,.065)
  hang(13,42.49,-3.381,-P/2,.766,.969)
  hang(15,42.49,-2.424,-P/2,.781,.971,.058)
  hang(14,42.49,2.66,-P/2,.936,1.207)
  hang(16,42.49,3.82,-P/2,.975,1.176,.075,0xbe8d47)
  batch(obj,rails,'color',colours,3,new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.43}))
  batch(obj,prints,'uv',coords,2,pmPrints)
}

function batch(obj,positions,attribute,values,size,material){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute(attribute,new T.Float32BufferAttribute(values,size))
  geo.computeVertexNormals()
  obj(geo,material,0,0,0,1,1,1)
}
