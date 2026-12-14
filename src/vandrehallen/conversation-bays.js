import * as T from 'three'
import {sculpture} from '../render/sculpture.js'

const P=Math.PI
const sofaZ=5.29

// Rigsdagen paa Christiansborg (1926), plan p40 and plate 12. Four
// recesses between the chamber landing and hearth, three opposite the
// Landsting wall. The two flights have different available lengths.
export function courtArcade(){
  const revealFront=4.08,arcadeFront=5.38
  const windowPlaces=[],windowResponds=[],returns=[]
  run(-26.5,-9,4,.94,-26.5,-8.53)
  windowResponds.push([-3,.94,arcadeFront],[3,.94,arcadeFront])
  run(11.5,23.5,3,.94,8.53,23.97)
  returns.push([9,11.5,revealFront])
  return {windowPlaces,windowResponds,returns,revealFront,arcadeFront}

  function run(start,end,count,width,left=start,right=end){
    const pitch=(end-start)/count,clear=(pitch-width)/2
    for(let i=0;i<count;i++){
      const x=start+pitch*(i+.5)
      const seat=clear-.76,light=clear-.33
      windowPlaces.push({x,pitch,clear,seat,light,sofaZ,table:5.48,size:i===0?.52:.56})
    }
    for(let i=0;i<=count;i++){
      const axis=start+i*pitch
      const a=i===0?left:axis-width/2,b=i===count?right:axis+width/2
      windowResponds.push([(a+b)/2,b-a])
    }
  }
}

// Join the aisle half-vault to a short arch on the pier heads, then
// a groined cell of its own. A barrel all the way to the sash would
// cut across the two patterned transverse lunettes (plate 12).
export function vaultRecesses({obj,box},head,{vault,halfVault,groins,bayPlaster},windows,fronts){
  const {windowPlaces,revealFront,arcadeFront,returns}=windows
  const arches=new Map()
  function groin(x,width,front){
    obj(halfVault,groins,x,4.73,2.72,width/2,1.88,front-2.72)
  }
  for(const {x,pitch,clear} of windowPlaces){
    groin(x,pitch,revealFront)
    if(!arches.has(pitch))arches.set(pitch,head(clear,1.88,pitch/2-clear,1,1.94,16))
    obj(arches.get(pitch),bayPlaster,x,4.73,revealFront-.015,1,1,.335)
    obj(vault,groins,x,4.73,5.44,clear,1.88,1.04)
    // Above the capital the cheek continues up to the gallery slab.
    for(const a of [-1,1]){
      const shoulder=pitch/2-clear
      box(bayPlaster,x+a*(clear+shoulder/2),5.7,5.63,shoulder,1.94,2.46)
    }
  }
  // Carry both ends of the central arcade onto the inner cheeks.
  for(const side of [-1,1])
    box(bayPlaster,side*8.765,5.7,(revealFront+arcadeFront)/2,.47,1.94,arcadeFront-revealFront)
  // L 39° and 57°: the landing opens behind the last full-depth
  // cheek. Spring the short cell from its side and bring plaster down
  // to the rear wainscot, clear of the aisle and its turning border.
  box(bayPlaster,23.735,5.7,(revealFront+6.86)/2,.47,1.94,6.86-revealFront)
  const start=23.97,width=26.5-start,mid=start+width/2
  box(bayPlaster,mid,4.405,6.68,width,4.55,.4)
  groin(mid,width,6.48)
  for(const [a,b,front] of returns){
    groin((a+b)/2,b-a,front)
    box(bayPlaster,(a+b)/2,5.7,(front+6.86)/2,b-a,1.94,6.86-front)
  }
  closeVaultEnds(obj,bayPlaster,revealFront,fronts)
}

function closeVaultEnds(obj,bayPlaster,revealFront,{outside,landstingFront}){
  // At changes of depth close the exposed quadrant above the shorter
  // groin. Its arris starts at the gallery crown, not at floor level.
  const cheek=new T.Shape()
  const reach=revealFront-2.72
  cheek.moveTo(0,1.94)
  cheek.lineTo(0,1.88)
  cheek.absellipse(0,0,reach,1.88,P/2,0,true)
  cheek.lineTo(reach,1.94)
  cheek.closePath()
  const end=new T.ExtrudeGeometry(cheek,{depth:.085,bevelEnabled:false,curveSegments:16})
  for(const x of [-26.5,-9,9,23.5])obj(end,bayPlaster,x+.0425,4.73,2.72,1,1,1,-P/2)
  obj(end,bayPlaster,26.5425,4.73,2.72,(outside-2.72)/reach,1,1,-P/2)
  // Close the step at the calendar and both haunches against the
  // portrait return. The central soffit meets their crowns at 6.61.
  for(const x of [9,32.5])obj(end,bayPlaster,x-.0425,4.73,-2.72,(landstingFront-2.72)/reach,1,1,P/2)
  obj(end,bayPlaster,32.5425,4.73,2.72,(outside-2.72)/reach,1,1,-P/2)
}

export function buildConversationBays(geometry,timber,arcade,windows,lunettes){
  const {obj,rand}=geometry
  const {head,lime}=arcade
  const {windowPlaces}=windows
  const {fan,relief}=lunettes
  const sofa=makeSofa(geometry,timber,arcade.panelOak)
  const hood=head(1,1.88,.18,.38,1.94)
  for(const [i,bay] of windowPlaces.entries()){
    const {x,seat,clear}=bay
    obj(hood,lime,x,4.73,6.48,clear,1,1)
    obj(fan,relief,x,4.73,6.719,clear,1.88,1,P)
    casement(geometry,timber,arcade,bay,lunettes.windowLight)
    for(const side of [-1,1]){
      sofa(x+side*seat,side,bay.sofaZ)
      // The white patterned lunettes in the obliques are on the
      // return, perpendicular to the aisle, above the sofa backs.
      obj(fan,relief,x+side*(clear-.008),4.73,5.44,1.04,1.88,1,-side*P/2)
    }
    // Vary the five loose inner tables, preserving the scene seed
    // formerly used for the five papers on the window desk.
    if(i>0&&i<windowPlaces.length-1)bay.table+=(rand()-.5)*.12
    teaTable(geometry,timber,arcade.panelOak,bay)
  }
}

function casement({box,face},{white,cream},{lime},{x,light,clear},windowLight){
  face(windowLight,x,3.305,6.724,2*light,2.33,P)
  for(const side of [-1,1]){
    box(lime,x+side*(clear+light)/2,3.28,6.605,clear-light,2.28,.34)
    box(white,x+side*light,3.28,6.59,.094,2.30,.23)
    box(cream,x+side*light/3,3.25,6.65,.045,2.16,.09)
  }
  for(const [y,h,d] of [[2.158,.065,.37],[3.77,.05,.14],[4.22,.06,.36],[4.36,.19,.28],[4.49,.056,.34]])
    box(white,x,y,6.63,2*light+.11,h,d)
  box(lime,x,4.51,6.63,2*clear,.455,.36)
  box(white,x,4.71,6.59,2*clear,.08,.37)
}

// Selected lobed recesses on the returns, as seen looking along
// each flight. Use a shallow cast rather than assigning identities.
export function makeCheek({box,obj},plaster,{revealFront,windowPlaces}){
  const outline=new T.Shape()
  const depth=6.53-revealFront
  outline.moveTo(-depth/2,-1.108)
  outline.lineTo(depth/2,-1.108)
  outline.lineTo(depth/2,1.108)
  outline.lineTo(-depth/2,1.108)
  outline.closePath()
  const niche=new T.Path()
  niche.moveTo(-.39,-.61);niche.lineTo(-.39,.06)
  niche.quadraticCurveTo(-.39,.26,-.21,.32)
  niche.absarc(0,.32,.21,P,0,true)
  niche.quadraticCurveTo(.39,.26,.39,.06)
  niche.lineTo(.39,-.61);niche.closePath()
  outline.holes.push(niche)
  const surround=new T.ExtrudeGeometry(outline,{depth:.28,bevelEnabled:false,curveSegments:8})
  const cast=portraitCast()
  const dark=new T.MeshStandardMaterial({color:0x564f49,vertexColors:true})
  const pale=new T.MeshStandardMaterial({color:0xd9d3c7,vertexColors:true})
  const displays=[]
  // From the hearth: dark, plain, dark, pale. The first divider also
  // has a pale cast facing the chamber landing (FT 258°).
  for(const [i,side,finish] of [[3,-1,dark],[1,-1,dark],[0,-1,pale],[0,1,pale],[4,1,pale]]){
    const {x,clear}=windowPlaces[i]
    displays.push({edge:x+side*clear,side,finish})
  }
  return function cheek(x,z,w,d){
    let left=x-w/2,right=x+w/2
    for(const {edge:u,side,finish} of displays){
      if(Math.abs(x-side*w/2-u)>.001)continue
      if(side>0)left+=.28
      else right-=.28
      const r=-side*P/2
      obj(surround,plaster,u+side*.28,3.226,z,1,1,1,r)
      box(0x9d9588,u+side*.274,3.2,z,.018,1.2,.8)
      box(0xe4ddcd,u+side*.1,2.604,z,.39,.05,.875)
      obj(cast,finish,u+side*.122,2.629,z,1,1,1,r)
    }
    box(plaster,(left+right)/2,3.226,z,right-left,2.216,d)
  }
}

function portraitCast(){
  const s=sculpture((rgb,n,i,t)=>{
    const tone=t*(.87+.13*n.getY(i))
    rgb.push(tone,tone,tone)
  })
  s.form([[0,0,0,.135,.108],[.09,0,0,.135,.108],[.11,0,0,.1,.09],
    [.15,0,0,.12,.1],[.23,0,0,.255,.108],[.285,0,0,.25,.115],
    [.38,0,0,.079,.084],[.48,0,0,.072,.076]])
  s.form([[.422,0,.087,.038,.045],[.45,0,.041,.087,.102],
    [.53,0,.012,.113,.124],[.594,0,.008,.115,.12],
    [.625,0,.007,.12,.128],[.71,0,0,.116,.127],[.77,0,0,.08,.084],[.79,0,0,0,0]],18)
  s.roll([[0,.53,.141,.029],[0,.551,.149,.022],[0,.628,.117,.012]])
  for(const a of [-1,1])s.roll([[a*.022,.59,.133,.01],[a*.066,.594,.117,.014],[a*.093,.583,.089,.009]])
  return s.cast()
}

// Along each return: a single seat and two separate pads in a rolled
// oak frame. The hand rests face one another across the small table.
function makeSofa({box,orb,obj,shadow},{edge},oak){
  const teal=0x19526a,piping=0x39687a,honey=0xa16a3d
  const s=new T.Shape()
  s.moveTo(0,.27);s.lineTo(.65,.27);s.lineTo(.65,1.32)
  s.bezierCurveTo(.47,1.35,.48,1.02,.21,.98)
  s.lineTo(0,.98);s.closePath()
  const arm=new T.ExtrudeGeometry(s,{depth:.105,bevelSegments:2,bevelSize:.014,bevelThickness:.014})
  const roll=new T.CylinderGeometry(.063,.063,.17,16)
  return function sofa(u,a,z){
    const x=u+a*.32
    box(oak,x,.364,z,.65,.19,1.72)
    box(honey,x,.469,z,.68,.052,1.74)
    box(teal,x,.586,z,.63,.18,1.47)
    box(piping,u,.615,z,.017,.02,1.47)
    for(const b of [-1,1]){
      const v=z+b*.37,end=z+b*.806
      box(teal,u+a*.547,1.006,v,.212,.81,.725,0,0,-a*.111)
      orb(teal,u+a*.59,1.38,v,.112,.094,.36)
      box(piping,u+a*.48,1.345,v,.015,.017,.70)
      obj(arm,oak,u,0,end-a*.0525,1,1,1,a>0?0:P)
      box(edge,x,.726,end,.505,.36,.139)
      box(oak,x,.726,end,.46,.315,.15)
      box(honey,u+a*.14,.981,end,.31,.05,.164)
      obj(roll,honey,u+a*.035,.943,end,1,1,1,0,P/2)
      obj(roll,edge,u+a*.035,.943,end,.55,1.05,.55,0,P/2)
      for(const t of [.09,.57]){
        box(edge,u+a*t,.18,end,.106,.29,.12)
        box(honey,u+a*t,.083,end,.142,.085,.15)
      }
    }
    shadow(x,z,1.23,2.42,.051)
  }
}

function teaTable({box,shadow},{edge,walnut},oak,{x,table:z,size}){
  box(oak,x,.747,z,size,.05,size)
  box(edge,x,.694,z,size-.06,.06,size-.06)
  box(oak,x,.257,z,size-.1,.025,size-.1)
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=x+a*(size/2-.06),v=z+b*(size/2-.06)
    box(oak,u,.366,v,.046,.67,.046)
    box(edge,u,.286,v,.061,.05,.061)
    box(walnut,u,.074,v,.055,.086,.055)
  }
  shadow(x,z,1.14,1.14,.05)
}
