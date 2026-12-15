import {tintedSurface} from '../render/mesh-surface.js'
import {buildLandingArches,buildPairedWindows} from './cross-arm.js'
import * as T from 'three'
import {buildClockHead,buildClockLift,buildClockVault} from './clock-passage.js'
import {buildLandstingReadingRoom,clockAxis} from './landsting-reading-room.js'

const P=Math.PI
const mid=38.4,post=-4.3
const jambCentre=1.83,jambWidth=.22

// World centres of the two outer leaves, also used for portrait picking.
export const landstingLeaves=[-1,1].map(s=>{
  const r=s*P/18
  return {s,r,x:41-s*1.61-.545*Math.sin(r),z:23.78-.545*Math.cos(r)}
})

// Plan af 1ste Sal (1926), registered to the existing chamber threshold.
// The transverse bay opens to the left when approaching Landstingssalen.
// In the hall frame u=Z+18.5, v=41-X. The stair-end column at u=34
// is distinct from the square support between the two openings.
export function buildPortraitBay(geometry,timber,rooms,{floor,arcade,lunettes,pmFrames,pmPrints}){
  layBayFloor(geometry,rooms,floor)
  buildLandstingEntrance(geometry,timber,rooms,arcade)
  buildTwinVaults(geometry,arcade,floor)
  buildBayLights(geometry,timber)
  buildBayWalls(geometry,timber,rooms,arcade,floor,lunettes)
  buildCurvedCounter(geometry)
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
    box(oak,42.18,2,a*jambCentre,.1,4,jambWidth)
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
  const moulding=entrancePanels()
  const enamel=new T.MeshStandardMaterial({color:cream,vertexColors:true})
  // The pale faces open onto the landing, oak backs toward the walls.
  for(const {s,r,x,z} of landstingLeaves){
    function panel(m,y,d,w,h,b){
      box(m,z+18.5-s*d*Math.sin(r),y,41-x-s*d*Math.cos(r),w,h,b,r)
    }
    panel(oak,2,0,1.09,3.88,.08)
    panel(cream,2,.04,1.086,3.876,.012)
    obj(moulding,enamel,z+18.5,0,41-x,1,1,1,s>0?r+P:r)
  }
}

// Sweep a single section around each field. Adjacent runs share the
// mitre line but keep separate normals, including at the short bottom panel.
function entrancePanels(){
  const positions=[],colours=[],indices=[]
  const profile=[
    [0,.045,.72],[.003,.054,.92],[.007,.058,1],[.012,.058,1],
    [.017,.054,.8],[.019,.05,.54],[.024,.05,.54],[.038,.059,.92],[.0425,.0615,1]
  ]
  function quad(...points){
    const i=positions.length/3
    for(const [x,y,z,k] of points){
      positions.push(x,y,z)
      colours.push(k,k,k)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const [y,h] of [[.64,.73],[2.442,2.416]]){
    let outer
    for(const [inset,d,k] of profile){
      const x=.413-inset,b=h/2-inset
      const ring=[[-x,y-b,d,k],[x,y-b,d,k],[x,y+b,d,k],[-x,y+b,d,k]]
      if(outer)for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad(outer[i],outer[j],ring[j],ring[i])
      }
      outer=ring
    }
    quad(...outer)
  }
  return tintedSurface(positions,colours,indices)
}

function buildTwinVaults({obj,face},{head,vault,groins,bayPlaster},{mosaic}){
  // The two barrel soffits spring from a shared square abacus. One
  // groined vault on each side, with the ribs meeting at the corners.
  buildLandingArches({obj,face},head,bayPlaster,mosaic,mid,post,true)

  obj(bayVault(true),groins,mid,3.55,-8.33,3.815,2.35,3.677)
  obj(bayVault(false),groins,mid,3.55,.295,3.815,2.35,4.241)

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

// Both low vaults have a long spindle and a single bowl, unlike the
// two-tier baskets above the stairs. All heights are hall-local.
function buildBayLights({batch,obj,cyl,orb,iron},{glow}){
  const brass=new T.MeshStandardMaterial({color:0xba873d,metalness:.55,roughness:.47})
  const turned=profile=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24)
  const bowl=turned([[0,2.973],[.034,3.012],[.027,3.04],[.095,3.055],
    [.19,3.102],[.24,3.166],[.264,3.239],[.274,3.245],[.27,3.261],
    [.251,3.263],[.24,3.195],[.15,3.119],[0,3.09]])
  const shade=turned([[0,-.196],[.056,-.196],[.062,-.188],[.053,-.173],
    [.057,-.123],[.081,-.063],[.079,-.027],[.054,0],[0,0]])
  const ring=new T.TorusGeometry(.505,.012,6,40)
  const rib=new T.TubeGeometry(new T.CatmullRomCurve3([
    [0,3.04,.024],[0,3.07,.135],[0,3.122,.218],[0,3.19,.25],[0,3.247,.267]
  ].map(p=>new T.Vector3(...p))),9,.009,5)
  const stay=new T.TubeGeometry(new T.CatmullRomCurve3([
    [0,4.07,0],[0,3.85,.069],[0,3.42,.432],[0,3.368,.505],
    [0,3.321,.557],[0,3.269,.571]
  ].map(p=>new T.Vector3(...p))),14,.011,5)
  const loop=new T.TorusGeometry(.071,.009,5,16)
  for(const v of [.295,-8.33]){
    cyl(iron,mid,4.48,v,.014,2.8)
    cyl(brass,mid,5.86,v,.064,.08,.157)
    for(const [h,r] of [[5.788,.042],[4.14,.052],[4.04,.033],[3.282,.036]])
      orb(brass,mid,h,v,r,r*1.52,r)
    obj(bowl,brass,mid,0,v,1,1,1)
    obj(ring,iron,mid,3.368,v,1,1,1,0,P/2)
    for(let i=0;i<8;i++){
      const a=i*P/4,s=Math.sin(a),c=Math.cos(a)
      const u=mid+s*.571,z=v+c*.571
      obj(rib,brass,mid,0,v,1,1,1,a)
      obj(rib,brass,mid,0,v,1,1,1,a+P/8)
      obj(stay,iron,mid,0,v,1,1,1,a)
      obj(loop,iron,mid+s*.48,3.301,v+c*.48,1,1,1,a+P/2)
      cyl(brass,u,3.237,z,.062,.066,.017)
      obj(shade,glow,u,3.207,z,1,1,1)
    }
    const bulb=new T.PointLight(0xffdaa4,26,10)
    bulb.position.set(mid,3.1,v)
    batch.scene.add(bulb)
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
  // Altinget 49019/49065: a hooked leaf inside each volute, with a
  // beaded lower rule. Each half-scroll stops at the tile boundary.
  c.fillStyle='#776353';c.fillRect(0,57,count*64,1)
  for(let x=0;x<count*64;x+=8)c.fillRect(x,59,5,2)
  c.strokeStyle='#665348';c.lineWidth=1.1
  for(let j=0;j<count;j++){
    c.save();c.translate(j*64+32,30)
    for(let k=0;k<2;k++){
      paintVolute(c)
      c.rotate(P)
    }
    for(let k=0;k<6;k++){
      c.rotate(P/3);c.beginPath();c.ellipse(6,0,5,3.8,0,0,2*P)
      c.fillStyle='#bb8478';c.fill();c.stroke()
    }
    c.restore()
  }
}

function paintVolute(c){
  c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(19,-41,42,7,23,11)
  c.bezierCurveTo(10,14,12,-6,22,-1);c.bezierCurveTo(27,3,21,7,20,3);c.stroke()
  c.beginPath();c.moveTo(0,-11);c.bezierCurveTo(6,-18,1,-28,-7,-25)
  c.bezierCurveTo(-15,-21,-5,-16,-6,-22);c.stroke()
  c.beginPath();c.moveTo(10,-10);c.bezierCurveTo(16,-17,24,-13,27,-4)
  c.bezierCurveTo(22,-12,16,-4,10,-10)
  c.fillStyle='#c08779';c.fill();c.stroke()
  c.beginPath();c.moveTo(31,-22);c.bezierCurveTo(21,-31,17,-20,31,-12)
  c.bezierCurveTo(28,-19,35,-17,31,-22);c.fill();c.stroke()
  for(const [x,y,a] of [[10,-21,-.55],[19,16,-.52],[7,13,-.85]]){
    c.beginPath();c.ellipse(x,y,8,2.4,a,0,2*P);c.fillStyle='#89917c';c.fill();c.stroke()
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
  // Six panels end at the window return; the backing continues behind it.
  field(34.32,-8.69,P/2,8.22,{span:7.42})
  field(42.49,3.27,-P/2,3.06,{jamb:true})
  // One broad panel between the hall-side respond and the passage jamb.
  field(33.455,4.8,P,1.91)
  // End the wall courses at the finished face of each clock reveal.
  // The plaster axes are 260 mm beyond the wall ends, not 270.
  const clockEnd=front=>front-.26
  field(35.73,4.8,P,2.64,{n:1,left:clockEnd})
  buildBayGrilles(geometry,arcade)
  field(40.975,4.8,P,3.05,{right:clockEnd})
  for(const s of [-1,1])field(clockAxis+s*1.46,4.748,-s*P/2,.432,
    s>0?{left:.002}:{right:.002})
  buildPosts()
  buildClockPassage(geometry,timber,arcade,floor)
  buildLandstingReadingRoom(geometry,timber,rooms,lunettes)
  buildRidebanenDoor(geometry,timber,oakField,arcade,field)
  buildFoldingDesks(geometry,timber,oakField,arcade,field)
  buildLightWells(geometry,timber,arcade,floor,field)
  batch(obj,fields,'uv',courses,2,plasterwork)

  // The plaster continues behind the entrance jambs. Stop the dado
  // at the outer edge of each jamb, keeping the far end fixed.
  function dadoSpan(v,w,jamb){
    if(!jamb)return [0,w]
    const cut=jambCentre+jambWidth/2-(Math.abs(v)-w/2)
    return [Math.sign(v)*cut/2,w-cut]
  }

  // Each room-facing finish starts on its wall axis. Run the brick and
  // floral frieze at a fixed scale through the raised oak returns.
  function field(u,v,r,w,{span=w,n=Math.max(1,Math.round(span/1.26)),jamb,left,right}={}){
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
    const [centre,width]=dadoSpan(v,w,jamb)
    for(const [m,lo,hi,front] of [[walnut,.03,.184,.344],[edge,.184,.268,.331],
      [oakField,.268,1.097,.2935],[panelOak,1.097,1.1905,.337],[edge,1.1905,1.2255,.36],
      [lime,1.4945,1.5295,.311],[ashlar,1.53,1.546,.29]]){
      // Butt returns against the back of the through course. Keep the
      // panel centres fixed and leave the plaster/frieze span alone.
      const extend=end=>lo>=1.2255?0:typeof end==='function'?end(front):end??0
      const l=extend(left),r=extend(right)
      course(m,centre+(r-l)/2,(lo+hi)/2,(.27+front)/2,width+l+r,hi-lo,front-.27)
    }
    const step=span/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*step-w/2
      course(oak,x,.675,.297,step-.13,.7,.021)
      course(honey,x,.675,.308,step-.17,.66,.019)
      course(oakField,x,.675,.317,step-.231,.599,.015)
    }
  }

  function postEnd(ends,r){
    return ends.includes(r)?front=>front+.085-.36:0
  }

  function buildPosts(){
    // Wrap the post on all four faces. The smaller projecting responds
    // return into the long walls with the same cap and dado.
    for(const [u,ends] of [[34.6,[P/2]],[mid,[P/2,-P/2]],[42.2,[-P/2]]]){
      const left=postEnd(ends,-P/2),right=postEnd(ends,P/2)
      field(u,post+.085,0,.72,{left,right})
      field(u,post-.085,P,.72,{left:right,right:left})
      for(const r of ends)field(u+.085*Math.sin(r),post,r,.72,{left:-.005,right:-.005})
      cap(u,post)
      shadow(u,post,1.8,1.8)
    }
    const end=front=>front+.088-.36
    field(34.05,4.545,P,.72,{left:end,right:end})
    for(const a of [-1,1])field(34.05+a*.088,4.418,a*P/2,.3,
      a>0?{right:-.007}:{left:-.007})
    cap(34.05,4.53)
    cap(34.6,-12)
    for(const v of [-12,4.53])cap(42.2,v)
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

// The pale high vent lines up with Jørgensen. The dark grilles sit
// off-center in the oak below Krag/Baunsgaard and to Nyrup’s right.
function buildBayGrilles({paint,box,face,iron},{lime,fillet}){
  function lattice(nx,ny,high){
    const map=paint(nx*12,ny*12,c=>{
      c.fillStyle=high?'#c6bdb0':'#66554b'
      c.fillRect(0,0,nx*12,ny*12)
      for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
        c.fillStyle=high?'#827366':'#8c7963'
        c.fillRect(12*x+1,12*y+2,10,10)
        c.fillStyle=high?'#382f2a':'#2a2524'
        c.fillRect(12*x+1,12*y+1,9,9)
      }
    })
    map.anisotropy=4
    return new T.MeshStandardMaterial({map})
  }
  const low=lattice(13,9,false)
  box(lime,34.595,3.44,-6.49,.014,.39,.61)
  face(lattice(22,14,true),34.605,3.44,-6.49,.57,.36,P/2)
  for(const [u,v,r,w,h] of [[34.65,-9.15,P/2,.4,.27],[34.89,4.47,P,.45,.29]]){
    const s=Math.sin(r),c=Math.cos(r)
    box(iron,u,.675,v,w,h,.018,r)
    box(fillet,u+s*.009,.675,v+c*.009,w-.01,h-.01,.006,r)
    face(low,u+s*.015,.675,v+c*.015,w-.026,h-.026,r)
  }
}

function buildClockPassage(geometry,timber,{head,lime,ashlar},{slab,mosaic}){
  // The clock hangs over open doors, one barrel vault behind the wall
  // of the landing. Only the counter side has a documented lift.
  const {box,face,orb,iron}=geometry
  const {brass,glow}=timber
  const u=clockAxis,painted=0x494941
  buildClockVault(geometry,head)
  slab(u-1.46,u+1.46,4.8,8.85)
  face(0x747565,u,.035,4.75,2.12,.64,0,-P/2)
  for(const s of [-1,1]){
    face(mosaic,u,.036,4.75+s*.385,2.2,.13,0,-P/2)
    face(mosaic,u+s*1.035,.037,4.75,.65,.13,P/2,-P/2)
    box(iron,u+s*1.293,2.21,6.735,.286,.14,3.566)
    box(painted,u+s*1.267,2.293,6.735,.306,.054,3.56)
  }
  buildClockLift(geometry,painted,brass)
  box(lime,u-1.51,1.16,6.75,.15,2.32,3.62)
  box(painted,u-1.43,1.09,6.67,.106,2.18,1.1)
  for(const a of [-1,1]){
    const v=6.67+1.126*a
    box(painted,u-1.3,1.105,v,.24,2.21,1.168)
    box(iron,u-1.18,1.12,v,.026,1.89,.88)
    box(painted,u-1.167,1.12,v,.035,1.81,.8)
    box(brass,u-1.123,1.07,v-a*.51,.123,.068,.063)
  }

  // The pendant is forward of the painted lunette.
  box(brass,u,3.346,6.29,.033,.28,.033)
  orb(brass,u,3.208,6.29,.088,.035,.088)
  orb(glow,u,3.113,6.29,.079,.102,.079)
  buildClockDoor(geometry,painted,ashlar,brass)
}

function buildClockDoor(geometry,painted,ashlar,brass){
  const {box,iron}=geometry,u=clockAxis
  buildClockHead(geometry,painted,ashlar)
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

function buildRidebanenDoor(geometry,timber,oakField,{head,lime,panelOak},field){
  const {obj,box,face,paint}=geometry
  const v=-10.93
  // The plaster arch encloses the whole painted overdoor. The oak
  // casing stops much lower, inside the recess (Kampmann, 237°).
  field(42.49,-12.265,-P/2,.87)
  obj(head(.9,.84,.025,.46,2.72),lime,42.216,3.85,v,1,1,1,P/2)
  box(lime,42.55,2.37,v,.12,4.74,1.81)
  const surround=paint(512,1000,paintRidebanenSurround)
  surround.anisotropy=4
  face(new T.MeshStandardMaterial({map:surround}),42.482,2.96,v,1.8,3.5,-P/2)
  for(const a of [-1,1]){
    box(panelOak,42.465,.621,v+a*.782,.16,1.182,.25)
    box(oakField,42.291,.62,v+a*.894,.222,1.18,.041)
    box(oakField,42.444,1.189,v+a*.782,.211,.066,.25)
    box(panelOak,42.449,1.146,v+a*.598,.189,2.232,.196)
    box(oakField,42.34,1.143,v+a*.575,.058,2.226,.141)
    box(oakField,42.326,2.006,v+a*.647,.075,.446,.09)
    box(timber.edge,42.301,1.102,v+a*.52,.032,2.144,.032)
  }
  box(panelOak,42.45,2.221,v,.19,.166,1.398)
  box(oakField,42.338,2.19,v,.06,.105,1.288)
  for(const a of [-1,1])box(oakField,42.323,2.263,v+a*.468,.08,.105,.456)
  buildRidebanenLeaf(geometry,timber,oakField,panelOak,v)
}

function buildRidebanenLeaf({box,obj,orb,face,paint},{brass,walnut},oakField,panelOak,v){
  // Fogh 241°: a single tall, shaped field with small pale letters
  // directly on the wood, three hinges at left and the lock at right.
  box(oakField,42.428,1.084,v,.106,2.108,1.01)
  box(walnut,42.374,1.088,v,.019,1.796,.679)
  box(oakField,42.363,1.088,v,.027,1.755,.641)
  box(panelOak,42.35,1.088,v,.018,1.653,.555)
  const half=new T.Path()
  half.moveTo(0,.29)
  half.bezierCurveTo(.028,.39,.066,.409,.126,.418)
  half.lineTo(.126,.453)
  half.bezierCurveTo(.21,.471,.244,.546,.244,.626)
  half.lineTo(.244,.852);half.lineTo(.21,.852)
  half.lineTo(.21,1.069);half.lineTo(.244,1.069)
  half.lineTo(.244,1.356)
  half.bezierCurveTo(.244,1.439,.198,1.504,.114,1.535)
  half.lineTo(.114,1.568)
  half.bezierCurveTo(.043,1.595,.018,1.665,0,1.752)
  const right=half.getPoints(6)
  const left=right.slice(1,-1).reverse().map(p=>new T.Vector2(-p.x,p.y))
  const relief=new T.ExtrudeGeometry(new T.Shape([...right,...left]),
    {depth:.014,bevelSize:.014,bevelThickness:.012,bevelSegments:2})
  obj(relief,oakField,42.343,0,v,1,1,1,-P/2)
  const name=paint(256,40,c=>{
    c.fillStyle='#fff4dc';c.font='bold 30px Georgia, serif';c.textAlign='center'
    c.fillText('TIL RIDEBANEN',128,30,246)
  })
  face(new T.MeshBasicMaterial({map:name,alphaTest:.25}),42.314,1.46,v,.22,.034,-P/2)
  for(const y of [.24,1,1.896])box(walnut,42.349,y,v-.499,.057,.154,.032)
  box(brass,42.357,1.007,v+.45,.047,.205,.05)
  orb(brass,42.32,.972,v+.45,.033,.026,.027)
  orb(brass,42.32,1.059,v+.45,.043,.033,.033)
}

function paintRidebanenSurround(c){
  c.fillStyle='#f2eee6';c.fillRect(0,0,512,1000)
  c.save();c.translate(0,625);paintTendril(c,8);c.restore()
  for(const a of [-1,1]){
    c.save();c.translate(256+a*194,625);c.scale(-a,1);c.rotate(P/2)
    paintTendril(c,6)
    c.restore()
  }
  paintRidebanenBasket(c)
  paintRidebanenOval(c)
}

function paintRidebanenBasket(c){
  c.save();c.translate(256,615)
  c.fillStyle='#c1a06f';c.strokeStyle='#756454';c.lineWidth=2
  c.beginPath();c.moveTo(-64,-43);c.lineTo(64,-43)
  c.lineTo(43,0);c.lineTo(-43,0);c.closePath();c.fill();c.stroke()
  for(let i=-4;i<=4;i++){
    c.beginPath();c.moveTo(i*12,-42);c.lineTo(i*10,0);c.stroke()
  }
  for(const [x,y,r] of [[-96,-44,27],[96,-44,27],[-52,-92,34],[52,-92,34],
    [0,-123,32],[-42,-54,25],[42,-54,25],[0,-72,34]]){
    c.save();c.translate(x,y)
    for(let i=0;i<8;i++){
      c.rotate(P/4);c.beginPath();c.ellipse(r*.69,0,r*.45,r*.29,0,0,2*P)
      c.fillStyle=i%2?'#b97d71':'#91a18c';c.fill();c.stroke()
    }
    c.beginPath();c.arc(0,0,r*.37,0,2*P);c.fillStyle='#d5aa64';c.fill();c.stroke()
    c.restore()
  }
  c.restore()
}

function paintRidebanenOval(c){
  c.save();c.translate(256,237)
  for(const [y,col] of [[4,'#fffdf7'],[0,'#a39888']]){
    c.beginPath();c.ellipse(0,y,166,123,0,0,2*P)
    c.strokeStyle=col;c.lineWidth=3;c.stroke()
  }
  c.font='17px Georgia, serif';c.fillStyle='#584639';c.textAlign='center'
  // Visible in both the Kampmann 267° and Fogh 287° views.
  const lines=['VIRK I FÆLLIG','MEN FORSKELLIG','DRAG TIL MINDE','MAND ER MAND OG KVINDE KVINDE']
  lines.forEach((line,i)=>c.fillText(line,0,-58+24*i,308))
  c.strokeStyle='#796855';c.lineWidth=2
  c.beginPath();c.moveTo(-76,34);c.quadraticCurveTo(0,99,76,34);c.stroke()
  for(let i=-5;i<=5;i++){
    c.beginPath();c.ellipse(i*15,71-i*i*1.25,6,12,i*.16,0,2*P);c.stroke()
  }
  c.restore()
}

function buildFoldingDesks({box,face,shade},{brass},oakField,{honey},field){
  // Divide the dado at the respond so each hinge has its own panel.
  field(42.49,-7.345,-P/2,5.37)
  field(42.49,post,-P/2,.72)
  field(42.49,-2.84,-P/2,2.2,{jamb:true})
  for(const [start,count,pitch,width] of [[-9.96,4,1.29,1.18],[-3.8,2,.9,.82]]){
    for(let j=0;j<count;j++){
      const v=start+(j+.5)*pitch
      // Slight fall from the hinge. Keep the lip behind world Z=23.15.
      box(oakField,41.915,.959,v,.518,.044,width,0,0,.05)
      box(honey,41.665,.943,v,.027,.049,width,0,0,.05)
      face(shade,42.158,.792,v,width,.588,-P/2)
      box(brass,42.161,.297,v,.076,.036,.105)
      for(const a of [-1,1]){
        box(brass,42.156,.968,v+a*width/2,.05,.043,.033)
        deskStrut(box,brass,v,a*(width/2-.078))
      }
    }
  }
}

function deskStrut(box,brass,v,offset){
  // Schlüter 220°: both rods rise from one wall shoe and splay
  // out to the underside of the front edge, in depth as well as width.
  const dx=41.699-42.139,dy=.929-.297,dz=offset
  const yaw=Math.atan2(dx,dz),tilt=Math.atan2(Math.hypot(dx,dz),dy)
  box(brass,42.139+dx/2,.297+dy/2,v+dz/2,.022,Math.hypot(dx,dy,dz),.022,yaw,tilt)
}

function buildLightWells(geometry,timber,arcade,floor,field){
  const {paint,face}=geometry
  const proverb=paint(512,96,c=>{
    c.fillStyle='#e6d9bf';c.fillRect(0,0,512,96)
    c.strokeStyle='#795b49';c.lineWidth=2
    for(const y of [10,86]){
      for(let x=0;x<512;x+=32){
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+15,y-20,x+17,y+20,x+32,y)
        c.bezierCurveTo(x+17,y-20,x+15,y+20,x,y);c.stroke()
      }
    }
    c.textAlign='center';c.font='28px Georgia, serif';c.fillStyle='#594634'
    c.fillText('GERNING VIL HAVE TID, MEN',256,40)
    c.fillText('TID VIL OGSAA HAVE GERNING',256,73)
  })
  // Arched light wells, backed independently of the exterior window grid.
  // Four lights across, eight up, heavy transom above the lower sash.
  field(mid,-12.272,0,1.8)
  face(new T.MeshStandardMaterial({map:proverb}),mid,1.36,-11.99,1.18,.228)
  buildPairedWindows(geometry,timber,arcade,floor,mid,(u,v,w)=>field(u,v,0,w))
}

function buildCurvedCounter({obj,box,iron,shadow}){
  // From below Buhl (38.38,22.96) to the clock return (37.22,21.49).
  // Share normals along each pewter band, with sharp edges at the ends.
  const positions=[],colours=[],indices=[]
  const arc=Array.from({length:21},(_,i)=>.30884+.71846*i/20)
  const point=(a,r,h)=>[42.27-r*Math.sin(a),h,5.157-r*Math.cos(a)]
  function strip(pairs,tint){
    const first=positions.length/3
    for(const [a,b] of pairs){
      const n=positions.length/3
      positions.push(...a,...b)
      for(let j=0;j<2;j++)colours.push(tint,tint,tint)
      if(n>first)indices.push(n-2,n,n-1,n-1,n,n+1)
    }
  }
  const front=2.663,back=front-.49,top=1.177
  let base=.03
  for(const [h,k] of [[.23,.23],[.53,1],[.58,.44],[.81,1],[.86,.44],[1.13,1],[top,.69]]){
    strip(arc.map(a=>[point(a,front,base),point(a,front,h)]),k)
    base=h
  }
  strip(arc.map(a=>[point(a,front,top),point(a,back,top)]),.8)
  strip(arc.map(a=>[point(a,back,top),point(a,back,.03)]),.28)
  for(const a of [arc[0],arc.at(-1)]){
    const end=[back,front].map(r=>[point(a,r,.03),point(a,r,top)])
    strip(a===arc[0]?end:end.reverse(),.32)
  }
  const metal=new T.MeshStandardMaterial({color:0x858b91,vertexColors:true,metalness:.27,roughness:.46})
  obj(tintedSurface(positions,colours,indices),metal,0,0,0,1,1,1)
  // Chair back and low console just visible above the rim.
  box(iron,...point(.67,1.77,.84),.5,.87,.09,.67)
  box(iron,...point(.72,2.29,1.21),.34,.07,.15,.72)
  shadow(40.76,3.26,2.24,2.48)
}

function hangPrimeMinisterPortraits({box,obj},{walnut,white},pmFrames,pmPrints){
  // Two portrait meshes: mitred rails with a dark rebate, sloping gilded
  // face and raised sight edge; and one set of UVs for art and labels.
  const rails=[],colours=[],prints=[],coords=[]
  const gold=0xe6b767,silver=0xe1dacf,champagne=0xe3caa3
  function hang(order,u,v,r,w,h,trim=.056,finish=gold){
    const i=order-1,s=Math.sin(r),c=Math.cos(r),base=1.651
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
    label(order,w,trim,base,r,point,rect,print)
  }

  // Fogh and Nyrup have small detached plates; the older works
  // carry their names on the lower rail. Keep the unframed pier clear.
  function label(order,w,trim,base,r,point,rect,print){
    if(!trim)return
    const detached=order<=3
    const [width,height,y,d,depth]=detached
      ? [w*.083,.054,base-.04,.284,.014]
      : [w*.19,Math.min(.03,trim*.8),base+trim/2,.357,.039]
    box(walnut,...point(0,y,d-depth/2),width,height,depth,r)
    print(rect(width-.004,height-.004,y,d+.002),5,319,246,57)
    if(order<=9||order===14||order===16)
      box(white,...point(w/2-.022,base-.027,.276),.045,.036,.01,r)
  }

  // FT caption IDs. By 2018 Fogh had moved from the window
  // pier to the curved desk, leaving the newest slot for Thorning-Schmidt.
  hang(1,mid,-12.272,0,1.06,1.26,0,0x89796a)
  hang(2,40.81,4.8,P,1.056,1.306,.068)
  hang(3,35.73,4.8,P,1.059,1.334,.082,champagne)
  // Unbroken run on the stair side of the bay.
  hang(4,34.32,-5.43,P/2,.84,1.132,.048)
  hang(5,34.32,-6.49,P/2,.76,.93,.024,0x9b6242)
  hang(6,34.32,-7.53,P/2,.812,.982,.047)
  hang(7,34.32,-8.6,P/2,.81,.9,.037,champagne)
  hang(8,34.32,-9.8,P/2,.863,1.057,.039,silver)
  hang(9,34.32,-11.18,P/2,1.12,1.38,.043,champagne)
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
