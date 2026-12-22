import * as T from 'three'
import {entryEdges,halfFlight,nosings,riser,seatingFloor,stageRise,wingFront} from '../navigation/assembly.js'
import {wallCourses} from './wainscot.js'

const P=Math.PI

export function buildAssembly(geometry,timber,{windowFloor,wellPlaster,windowReturn,ground}){
 const {batch,flush,sky}=geometry
 const {brass,panelFinish}=timber
 // Fællessalen. R-plan-94618610 right end: paired four-column screens,
 // nine ceiling fields and three splayed lights opposite the central door.
 // Fit to the existing game footprint, not surveyed coordinates.
 const assembly=new T.Group()
 assembly.position.set(41,seatingFloor-2.43,-69)
 ground.add(assembly)
 // Keep the ceiling below the chamber slab; shorten only the architectural
 // shell, about the parquet plane. Both flights and the seats stay full size.
 const envelope=new T.Group()
 envelope.scale.y=(5.84-assembly.position.y-.03)/(5.84-.03)
 envelope.position.y=.03*(1-envelope.scale.y)
 assembly.add(envelope);batch.scene=envelope
 // Cool reflected light on white stucco and silk; confined to this room.
 const white=new T.MeshStandardMaterial({color:0xfff9f1,emissive:0x9ca7b7})
 const cream=new T.MeshStandardMaterial({color:0xf2eee8,emissive:0x7f899a})
 const gilt=new T.MeshStandardMaterial({color:0xe9a94f,metalness:.59,roughness:.29,envMap:sky,envMapIntensity:.74})
 const honey=0xc58445,shadeOak=0x713919
 const sawn=panelFinish(0xb9743f,.39)
 const pearl=new T.MeshBasicMaterial({color:0xfff8e0,toneMapped:false})
 const raisedOak=timber.raisedField(sawn,.0185/.026)
 const finishes={brass,white,cream,gilt,honey,shadeOak,sawn,pearl,raisedOak}
 shell(geometry,finishes,windowFloor)
 walls(geometry,finishes,wellPlaster,windowReturn)
 ceiling(geometry,finishes)
 pendants(geometry,finishes)
 endWalls(geometry,finishes)
 colonnades(geometry,sawn)
 flush();batch.scene=assembly
 sideDoors(geometry,finishes)
 entranceGallery(geometry,finishes)
 stage(geometry,finishes)
 // The seat helper faces local +Z; audience faces world -X.
 flush()
 const rows=new T.Group()
 rows.rotation.y=-P/2;assembly.add(rows);batch.scene=rows
 seating(geometry,finishes)
 flush();batch.scene=ground
}

const columnAxes=[-6.18,-2.06,2.06,6.18]
const lights=[-5.26,0,5.26],glassZ=-8.30

function shell({obj,surface,box},{cream,sawn,shadeOak,honey},windowFloor){
 // Broad broken reflections across the herringbone, baked in vertex colours.
 const parquet=surface('herringbone_parquet',7.4,5.4)
 parquet.vertexColors=true;parquet.roughness=.58;parquet.normalScale.setScalar(.32)
 // The linen throws a broad cool sheen across the open parquet. Break
 // it at the four seat banks (the rows below face across the room).
 const boards=windowFloor(new T.PlaneGeometry(22,16,64,40),lights,glassZ,1.36,6.6,(x,z,d,pool)=>{
  const a=Math.abs(x),b=Math.abs(z),smooth=T.MathUtils.smoothstep
  const banks=smooth(a,.56,1.32)*(1-smooth(a,5.74,6.53))*
   smooth(b,.46,1.11)*(1-smooth(b,z>0?3.48:5.28,z>0?4.17:5.97))
  const base=(.42+.22*Math.min(1,(11-a)*.6,(8-z)*.5))*(1-.38*banks)
  const sheen=pool*(1-.96*banks)*smooth(d,.8,2.35)
  return [base+.86*sheen,base+1.27*sheen,base+2.15*sheen]
 })
 obj(boards,parquet,0,.03,0,1,1,1,0,-P/2)
 box(cream,0,5.91,0,22,.14,16)
 box(cream,0,2.93,-8.46,22,5.86,.12)
 box(cream,0,5.51,-8.17,22,.696,.52)
 for(const a of [-1,1]){
  box(cream,a*10.94,2.93,0,.12,5.86,16)
  for(const [d,b,m] of [[.85,.22,sawn],[1.01,.024,shadeOak],[1.065,.038,honey]]){
   box(m,0,.032,a*(8-d),22-2*d+b,.003,b)
   box(m,a*(11-d),.032,0,b,.003,16-2*d-b)
  }
 }
}

function walls({paint,box,obj,face},{white,cream,sawn,honey,shadeOak,raisedOak},wellPlaster,windowReturn){
 const taupe=new T.MeshStandardMaterial({map:paint(128,192,c=>{
  const g=c.createLinearGradient(0,0,0,192)
  for(const [t,col] of [[0,'#766760'],[.065,'#a99690'],[.76,'#c0b0a7'],[1,'#a09189']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,128,192)
  c.fillStyle='#6049411b'
  for(let i=0;i<5;i++)c.fillRect(3+i,0,1,192)
 }),roughness:.96,emissive:0x484755})
 // R-common1/2: honey raised fields, white dado cap, taut neutral
 // panels between deep white reveals. No projecting bars over the lights.
 const shadedSilk=taupe.clone()
 shadedSilk.color.setScalar(.79);shadedSilk.emissive.set(0x423e43)
 function bay(x,z,r,w,panel=taupe,field=raisedOak){
  const {board:put,panel:infill}=wallCourses(box,field,x,z,r)
  put(cream,0,2.94,-.08,w,5.84,.16)
  put(shadeOak,0,.84,.019,w,1.62,.038)
  // Only the upper field clears the deck below the frieze.
  const fields=r===P/2?[[1.32,.37]]:[[.64,.86],[1.32,.37]]
  const n=Math.max(1,Math.round(w/1.16)),b=w/n
  for(let i=0;i<n;i++){
   const u=(i+.5)*b-w/2
   put(sawn,u,.84,.046,b-.014,1.56,.036)
   for(const [y,h] of fields){
    put(shadeOak,u,y,.07,b-.14,h,.025)
    put(honey,u,y,.082,b-.18,h-.04,.019)
    infill(u,y,.096,b-.24,h-.107,.026)
   }
  }
  for(const [m,y,h,d] of [[shadeOak,.113,.165,.14],[honey,.21025,.0295,.127],[shadeOak,1.56,.064,.13],
     [sawn,1.626,.068,.152],[white,1.687,.054,.19],[white,1.74,.052,.23]])
   put(m,0,y,d/2,w,h,d)
  if(!panel)return
  put(panel,0,3.456,.01,w-.24,3.17,.036)
  for(const a of [-1,1]){
   put(cream,a*(w/2-.094),3.456,.029,.03,3.26,.032)
   put(white,a*(w/2-.133),3.456,.043,.063,3.19,.052)
   put(white,0,3.456+a*1.562,.043,w-.24,.063,.052)
  }
 }
 for(const a of [-1,1]){
  bay(a*8.77,-7.34,0,4.24,shadedSilk)
  bay(a*2.63,-7.34,0,2.48,shadedSilk)
  bay(10.85,a*7.14,-P/2,1.72)
  bay(-10.85,a*4.477,P/2,6.746,false)
  bay(a*9.74,7.77,P,2.24)
  bay(a*2.52,7.77,P,1.74)
  bay(a*7.23,7.77,P,2.78)
  box(cream,a*1.54,2.58,7.79,.22,5.14,.18)
 }
 // Align the centre light with the doors across the lowered parquet.
 // Lowered shades glow at the centre, with a folded edge and a dim head.
 const linen=new T.MeshBasicMaterial({color:new T.Color().setScalar(1.85),map:paint(256,256,c=>{
  const g=c.createLinearGradient(0,0,0,256)
  for(const [t,col] of [[0,'#b3b8c2'],[.08,'#e6e9ef'],[.4,'#fafcff'],[.89,'#fffcf4'],[1,'#dedede']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,256,256)
  for(const a of [0,256]){
   const edge=c.createLinearGradient(a,0,a?228:28,0)
   edge.addColorStop(0,'#7d849d66');edge.addColorStop(1,'#7d849d00')
   c.fillStyle=edge;c.fillRect(0,0,256,256)
  }
  c.fillStyle='#acb0c033'
  for(let j=0;j<8;j++)c.fillRect(6+j*2,0,1,256)
 })})
 const reveal=windowReturn(new T.BoxGeometry(),.5,-.5,.87,3.8,true)
 const litOak=sawn.clone()
 litOak.onBeforeCompile=sawn.onBeforeCompile
 litOak.emissive.set(0x86552c)
 const litField=(...args)=>box(litOak,...args)
 for(const x of lights){
  bay(x,glassZ-.05,0,2.96,false,litField)
  face(linen,x,3.512,glassZ,2.91,3.495)
  obj(reveal,wellPlaster,x,1.77,-7.83,3.04,.088,1.14)
  // Turn the same profile over so the lintel keeps its graded soffit.
  obj(reveal,wellPlaster,x,5.205,-7.83,3.04,.12,1.14,0,0,P)
  for(const a of [-1,1]){
   obj(reveal,wellPlaster,x+a*1.39,3.51,-7.86,.19,3.44,1.12,a*.185)
   box(litOak,x+a*1.39,.89,-7.86,.19,1.72,1.12,a*.185)
  }
  // Q-faelles-hall0: stepped bases inside the splays. Stop the lowest
  // nosing behind the aisle and carry each tread into the side lining.
  for(let i=0;i<3;i++){
   const front=-7.15-i*.29,y=.033+i*.136
   box(sawn,x,y+.068,(front+glassZ)/2,2.82-i*.09,.136,front-glassZ)
   box(honey,x,y+.119,front,2.83-i*.09,.032,.054)
  }
 }
}

function sideDoors({obj,box},{cream,shadeOak,sawn,honey,gilt,brass}){
 // Both closed pairs now open onto the raised apron.
 // Double oak leaves with two crossed ogees in each upper light.
 const curve=new T.TubeGeometry(new T.CatmullRomCurve3([
  [-.33,-.36,0],[-.256,-.11,0],[.195,.132,0],[.33,.36,0]
 ].map(v=>new T.Vector3(...v))),16,.019,6,false)
 for(const a of [-1,1]){
  const x=a*4.615
  box(cream,x,2.79,7.85,2.45,5.50,.134)
  box(shadeOak,x,2.48,7.76,2.45,3.12,.117)
  for(const b of [-1,1]){
   const u=x+b*.536
   box(sawn,u,2.48,7.657,1.04,3.04,.127)
   box(shadeOak,u,1.516,7.58,.804,.84,.048)
   box(honey,u,1.516,7.552,.742,.778,.024)
   box(sawn,u,1.516,7.534,.682,.711,.024)
   box(0x302b27,u,2.921,7.57,.745,1.62,.04)
   for(const y of [2.543,3.299])for(const rot of [0,P])obj(curve,gilt,u,y,7.532,1,1,1,rot)
   box(brass,x+b*.112,2.06,7.49,.045,.255,.081)
   box(sawn,x+b*1.152,2.468,7.582,.146,3.19,.235)
  }
  box(sawn,x,4.088,7.595,2.475,.141,.196)
 }
}

// Six separate nosings visible from the seats. World Z becomes local
// +Z towards the doors. The middle strip has metal treads between rails.
function entranceGallery({box,cyl,iron},{sawn,honey,shadeOak,brass}){
 const top=.03+entryEdges.length*riser,lip=entryEdges[0]+69
 const metal=0x5c6065
 box(sawn,0,top-.45,(lip+8)/2,12.9,.9,8-lip)
 for(let j=0;j<entryEdges.length;j++){
  const front=entryEdges[j]+69,y=top-j*riser
  if(j){
   box(shadeOak,0,(y-.016)/2,front+.15,5.4,y-.076,.3)
   box(sawn,0,y-.023,front+.15,5.4,.046,.3)
  }
  box(honey,0,y-.019,front+.018,5.4,.038,.036)
  box(metal,0,y-.074,front+.002,1.72,.148,.006)
  const depth=j ? .3 : .08
  box(iron,0,y,front+depth/2,1.72,.006,depth)
  for(const d of [.018,.037])box(brass,0,y+.004,front+d,1.68,.003,.006)
 }
 for(const a of [-1,1]){
  // Return the panelled front into the descending oak cheeks.
  box(sawn,a*4.575,.54,lip-.035,3.75,1.02,.08)
  box(honey,a*4.575,1.046,lip-.037,3.78,.061,.14)
  for(let i=0;i<4;i++){
   const x=a*(3.18+i*.93)
   box(shadeOak,x,.562,lip-.083,.836,.713,.026)
   box(honey,x,.562,lip-.104,.798,.676,.025)
   box(sawn,x,.562,lip-.119,.746,.624,.018)
  }
  box(sawn,a*2.78,.576,5.9,.16,1.092,1.51)
  box(honey,a*2.78,1.144,5.9,.21,.062,1.55)
  box(0x22483c,a*2.56,1.332,7.06,.107,.804,.68)
  for(const x of [.87,2.69]){
   for(const z of [5.06,5.9,6.74]){
    const h=.925+(z-5.06)/2
    cyl(iron,a*x,h/2+.03,z,.023,h)
    cyl(brass,a*x,h-.018,z,.038,.075)
   }
   box(brass,a*x,1.388,5.9,.052,.054,Math.hypot(1.82,.91),0,-Math.atan(.5))
  }
 }
}

function ceiling({paint,box,face},{white,cream}){
 // Model the deep ribs. Draw the shallower plaster relief once per pattern.
 function stucco(style){
  return new T.MeshStandardMaterial({emissive:0x676f80,roughness:.93,map:paint(512,384,c=>{
   c.fillStyle='#eee6dd';c.fillRect(0,0,512,384)
   c.translate(256,192)
   // Broad shadow, fillet, white lip.
   function cast(w){
    for(const [offset,width,color] of [[4,w+4,'#a8988d'],[0,w,'#fffdf9'],[-1,w*.42,'#d7c8bb']]){
     c.shadowColor='#644f4355';c.shadowOffsetY=offset;c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
   }
   function oval(x,y,u,v,r,w){
    c.beginPath();c.ellipse(x,y,u,v,r,0,2*P);cast(w)
   }
   function corners(){
    for(const a of [-1,1])for(const b of [-1,1]){
     c.save();c.scale(a,b);c.translate(209,143)
     for(let i=0;i<5;i++){
      c.rotate(P/8)
      oval(-21,0,17,4,0,3)
     }
     oval(0,0,6,6,0,4)
     // Keep the oval centres plain. Cluster the small buds at the
     // shoulder of the corner fan, outside the raised oval (hall0).
     for(const t of [-1,1])oval(12,t*12,8,5,t*.63,3)
     c.restore()
    }
   }
   corners()

   if(style==='lamp'){
    for(const [u,v] of [[211,142],[197,128]]){
     c.beginPath()
     for(const [x,y] of [[-u+74,-v],[u-74,-v],[u,-v+62],[u,v-62],[u-74,v],[-u+74,v],[-u,v-62],[-u,-v+62]])c.lineTo(x,y)
     c.closePath();cast(7)
    }
    oval(0,0,59,59,0,6)
    return
   }
   for(const [u,v,w] of [[206,143,12],[193,130,4],[217,154,3]])oval(0,0,u,v,0,w)
   for(let j=0;j<84;j++){
    const t=j*P/42
    oval(206*Math.cos(t),143*Math.sin(t),7,3,t,2)
   }
   if(style==='centre'){
    for(let i=0;i<8;i++){
     c.rotate(P/4)
     oval(69,0,33,12,0,6)
     oval(105,0,6,6,0,4)
    }
    oval(0,0,49,49,0,10)
    oval(0,0,28,28,0,6)
   }
  })})
 }
 const lampField=stucco('lamp'),ovalField=stucco('oval'),rosette=stucco('centre')
 crown(box,white,cream)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const x=i*5.52,z=j*4.466
  for(const a of [-1,1])for(const [d,y,b] of [[.184,5.56,.116],[.278,5.64,.089],[.391,5.705,.152],[.522,5.786,.066]]){
   box(white,x,y,z+a*(2.233-d),5.52-2*d+b,.13,b)
   box(white,x+a*(2.76-d),y,z,b,.13,4.466-2*d-b)
  }
  face(i*j?lampField:i||j?ovalField:rosette,x,5.818,z,4.52,3.47,0,P/2)
 }
}

function crown(box,white,cream){
 // Shallow white coffers with a dentilled crown. R-plan-94618610
 // puts two cross girders over the intervening marble shafts.
 for(const a of [-1,1]){
  for(const [y,h,d] of [[5.146,.079,.08],[5.234,.09,.157],[5.35,.151,.208],
      [5.477,.084,.331],[5.579,.128,.455],[5.698,.12,.561]]){
   box(white,0,y,a*(7.38-d/2),17.68,h,d)
   box(white,a*(8.84-d/2),y,0,d,h,14.76)
  }
  box(cream,0,5.49,a*7.642,22,.716,.645)
  box(cream,a*8.859,5.492,0,.598,.723,15.46)
  for(let i=-34;i<=34;i++)box(white,i*.246,5.416,a*7.102,.128,.117,.13)
  for(let i=-28;i<=28;i++)box(white,a*8.568,5.416,i*.246,.13,.117,.128)
  box(cream,a*2.76,5.638,0,.383,.413,13.71)
  box(cream,0,5.638,a*2.233,16.56,.413,.382)
 }
}

function turned(profile,n=28){
 return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
}

function pendants({cyl,obj,orb},{white,gilt,brass,pearl}){
 // Fluted opal shades held between spun bronze collars and a scalloped skirt.
 const opal=new T.MeshStandardMaterial({color:0xe1dfd0,emissive:0xffe6bb,emissiveIntensity:.42,roughness:.27})
 const glass=turned([[.63,3.98],[.44,4.13],[.274,4.39],[.208,4.57],[.166,4.7],[.115,4.98],[.08,5.34]])
 const bowl=turned([[0,3.26],[.043,3.27],[.067,3.35],[.236,3.42],[.34,3.56],[.356,3.7],[.41,3.75],[.405,3.79],[.37,3.81],[.37,3.855],[.683,3.87],[.736,3.924],[.723,4.014],[.625,4.01],[0,3.988]],32)
 const neck=turned([[.188,4.51],[.263,4.51],[.267,4.57],[.204,4.614],[.191,4.62]])
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,5.36,.087],[0,4.86,.147],[0,4.49,.258],[0,4.19,.426],[0,4,.656]
 ].map(v=>new T.Vector3(...v))),9,.019,5,false)
 for(const x of [-5.52,5.52])for(const z of [-4.466,4.466]){
  cyl(white,x,5.772,z,.293,.136,.469,32)
  cyl(gilt,x,5.66,z,.06,.098,.146)
  cyl(gilt,x,5.511,z,.016,.26)
  cyl(brass,x,3.833,z,.399,.037,.399,32)
  cyl(gilt,x,3.671,z,.371,.038,.378,32)
  cyl(gilt,x,5.327,z,.134,.125,.095)
  obj(glass,opal,x,0,z,1,1,1)
  for(const geo of [bowl,neck])obj(geo,gilt,x,0,z,1,1,1)
  for(let j=0;j<16;j++){
   const t=j*P/8,u=Math.sin(t),v=Math.cos(t)
   obj(rib,gilt,x,0,z,1,1,1,t)
   orb(gilt,x+u*.674,4.004,z+v*.674,.133,.079,.065,t)
   cyl(brass,x+u*.597,3.829,z+v*.597,.058,.081,.085)
   orb(pearl,x+u*.597,3.727,z+v*.597,.078,.105,.078)
  }
 }
}

// Diffuse shadows on the two unlit canvases. The window wall is at
// negative Z, and increasing Z runs in opposite directions on the two ends.
function screenShade(c,side){
 c.setTransform(1,0,0,1,0,0)
 for(const z of columnAxes){
  const x=1024+side*(z+.39)*2048/12.69
  const shade=c.createLinearGradient(x-165,0,x+165,0)
  shade.addColorStop(0,'#291c1700');shade.addColorStop(.5,'#291c1747');shade.addColorStop(1,'#291c1700')
  c.fillStyle=shade;c.fillRect(x-165,0,330,512)
 }
}

function endWalls({paint,box,face},{sawn,shadeOak,white,cream}){
 // Original interpretation of Oscar Matthiesen's 1915 assembly.
 const picture=new T.MeshBasicMaterial({map:paint(2048,512,c=>{
  let seed=1915
  const r=()=>((seed=seed*16807%2147483647)/2147483647)
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,P*2);c.fill()
  }
  function paintBackdrop(){
   const sky=c.createLinearGradient(0,0,0,512)
   sky.addColorStop(0,'#ac9272');sky.addColorStop(.5,'#786049');sky.addColorStop(1,'#392b26')
   rect(sky,0,0,2048,512)
   // The speaker's canopy, tall curtained windows and far gallery
   // sit above a sloping crowd, not a row of equally spaced portraits.
   rect('#c6b492',0,0,2048,20)
   rect('#5b4135',0,21,2048,8)
   for(const x of [435,1006,1632]){
    rect('#873e29',x,48,263,247)
    rect('#d6ad75',x+31,72,201,204)
    for(let j=1;j<5;j++)rect('#97734d',x+31+40*j,72,6,204)
    for(let j=1;j<6;j++)rect('#916649',x+31,72+34*j,201,6)
   }
   // Hall1: green panel with a medallion and a pendant in the
   // interval before the principal window. Recess the side lights.
   rect('#525445',739,77,182,222)
   for(const x of [718,921]){
    rect('#876344',x,73,21,222)
    rect('#c49661',x,73,5,222)
   }
   rect('#4e3827',982,0,4,162)
   for(const x of [933,1035]){
    oval('#533526',x,165,24,10)
    oval('#b99058',x,163,19,6)
   }
   oval('#583627',984,166,32,15)
   oval('#d5ac6d',984,166,19,7)
   oval('#714631',984,184,6,9)
   rect('#55372e',742,236,176,64)
   oval('#ab8557',830,197,18,14)
   oval('#70513a',830,197,13,10)
   rect('#60372e',0,30,276,150)
   for(let i=0;i<6;i++)oval('#914c37',22+i*40,54,33,20+i*4)
   rect('#473027',1350,81,698,96)
   for(const x of [1376,1944]){
    rect('#ba935f',x,184,39,174)
    rect('#dfb877',x,184,9,174)
    rect('#775038',x-11,164,61,23)
   }
  }
  paintBackdrop()

  function portrait(x,y,s){
   c.save();c.translate(x,y);c.scale(x>1024?-s:s,s);c.rotate((r()-.5)*.24)
   const suit=['#242326','#423937','#343435','#282a30'][Math.floor(r()*4)]
   const hair=r()<.45?'#bcb09a':'#473329'
   oval(suit,0,46,29,39);oval(suit,1,77,24,43)
   // Separate the overlapping coats with lit shoulders and lapels.
   oval('#776356',17,39,9,17)
   oval(suit,14,43,11,18)
   c.fillStyle='#eee1c8'
   c.beginPath();c.moveTo(-12,11);c.lineTo(10,16);c.lineTo(5,42);c.closePath();c.fill()
   rect('#251e20',0,20,4,16)
   oval('#875538',0,0,12,17);oval('#d79968',3,-1,10,15)
   oval('#ecc08c',6,-4,6,8);oval(hair,-2,-12,11,6);oval(hair,-9,-5,4,10)
   rect('#4e3829',4,-4,4,2);rect('#eaba88',8,-1,6,4)
   if(r()<.7)oval(hair,5,6,8,2+r()*6)
   c.restore()
  }
  // Compensate for the narrower field of the full-height mural.
  function sitter(x,y,s){
   c.save();c.translate(x,y);c.scale(x>1024?-1.67:1.67,1)
   portrait(0,0,s)
   c.restore()
  }
  function paintBalconies(){
   for(const [x,w,count] of [[0,312,6],[1350,698,16]]){
    for(let j=0;j<count;j++)sitter(x+22+j*w/count,116+r()*15,.55)
    const pale=x===0
    rect(pale?'#baa88b':'#75513b',x,148,w,52)
    for(let j=0;j<w/17;j++)rect(pale?'#e1cfaf':'#a7784d',x+17*j,150,6,48)
    rect('#c79965',x,145,w,5)
    rect('#442c24',x,200,w,9)
   }
  }
  paintBalconies()

  // The standing speaker leans out over the left rostrum.
  function rostrum(){
   rect('#4a3028',334,246,142,128)
   rect('#875b41',349,255,109,91)
   sitter(394,211,1.16)
   c.strokeStyle='#393133';c.lineWidth=15
   c.beginPath();c.moveTo(386,233);c.lineTo(410,255);c.lineTo(451,266);c.stroke()
   rect('#3d2620',350,269,149,51)
   rect('#c2965d',346,266,155,6)
   oval('#dfa875',454,264,11,5)
   for(let j=0;j<7;j++)rect('#936142',361+j*20,278,8,35)
  }
  function paintAudience(){
   for(let row=0;row<5;row++){
    const n=51-row*7
    for(let i=0;i<n;i++){
     const x=(i+.5)*2048/n+(r()-.5)*24
     const aisle=row>1&&Math.abs(x-756)<row*53
     if(!aisle)sitter(x,286+row*45+(r()-.5)*31-Math.abs(x-1024)*.03,.54+row*.18)
    }
   }
  }
  paintAudience()
  rostrum()

  // Stagger the standing silhouettes above the seated crowd.
  for(const [x,y,size] of [[91,327,1.94],[654,355,1.38],[948,285,1.56],
      [1032,279,1.76],[1118,319,1.47],[1905,306,2.1]])sitter(x,y,size)
  const wash=c.createLinearGradient(0,0,2048,0)
  wash.addColorStop(0,'#e0edff57');wash.addColorStop(.42,'#bfc9df0c')
  wash.addColorStop(.85,'#f693371f');wash.addColorStop(1,'#fedb9729')
  rect(wash,0,0,2048,512)
  const glaze=c.createLinearGradient(0,0,0,512)
  glaze.addColorStop(0,'#ba9e7a38');glaze.addColorStop(.55,'#48281622');glaze.addColorStop(1,'#29171241')
  rect(glaze,0,0,2048,512)
  for(let i=0;i<65000;i++)rect(r()<.5?'#ffde9620':'#311b1525',r()*2048,r()*512,1+r()*3,1+r()*4)
  screenShade(c,1)
 })})
 picture.map.anisotropy=16
 // One unbroken painted wall behind the columns, not three pictures.
 face(picture,10.812,2.994,0,12.69,4.76,-P/2)
 // Rebate the board under the cap, leaving its back behind the lip.
 box(sawn,10.805,.285,0,.11,.51,12.69)
 box(sawn,10.8425,.575,0,.035,.07,12.69)
 box(shadeOak,10.755,.579,0,.14,.078,12.69)
 const band=paint(2048,512,c=>{paintFrieze(c);screenShade(c,-1)})
 band.anisotropy=16
 const frieze=new T.MeshBasicMaterial({map:band})
 face(frieze,-10.821,3.124,0,12.69,2.68,P/2)
 for(const a of [-1,1]){
  const x=a*10.79,y=a<0?4.514:5.391
  box(white,x,y,0,.24,.087,12.78)
  box(cream,x,y+.139,0,.326,.195,12.81)
  box(white,x,y+.279,0,.403,.084,12.85)
 }
}

// Original coastal mural: hauling in the cutter.
function paintFrieze(c){
 c.scale(2,2)
 const ink='#323541',chalk='#fff0c8',brick='#bd5035',gold='#e2a247',sea='#417882'
 let seed=7267
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 function shape(color,...p){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.fill()
 }
 function dab(color,x,y,w,h,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,2*P);c.fill()
 }
 function profile(x,y,k,cap){
  c.save();c.translate(x,y);c.scale(k,k)
  shape('#a85739',-18,23,-12,-6,9,5,4,30)
  shape('#efad73',-13,-15,12,-13,15,-1,21,6,15,7,12,19,1,18,-9,7)
  shape('#ffda93',6,-11,12,-10,14,1,19,5,10,5)
  shape(ink,-19,-12,8,-14,-6,-2,-10,12,-19,7)
  dab('#db8553',-6,3,4,6,-.3)
  shape(ink,3,-4,13,-5,9,-1)
  shape('#773e32',6,10,15,9,11,12)
  dab(cap,-5,-16,23,11,-.23)
  shape(cap,-17,-8,4,-21,26,-18,13,-12)
  shape('#ffdb8d88',-22,-18,0,-26,13,-22)
  c.restore()
 }
 const sky=c.createLinearGradient(0,0,0,175)
 sky.addColorStop(0,'#dfa453');sky.addColorStop(1,'#f9e6ac')
 c.fillStyle=sky;c.fillRect(0,0,1024,256)
 for(let i=0;i<34;i++)dab('#fff2c94d',r()*1024,r()*109,15+r()*117,1+r()*6,-.07)
 function cutter(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  shape(ink,-3,-95,0,-95,4,1,-1,3)
  shape(brick,0,-92,-42,-86,0,-83)
  shape(chalk,-7,-82,-11,-16,-98,-10,-75,-51)
  shape('#d58c45',-7,-82,-11,-16,-26,-16)
  shape('#edc884',-75,-51,-98,-10,-86,-14,-64,-57)
  shape('#cc5131',3,-80,73,-15,9,-20)
  shape('#f18549',13,-61,64,-17,21,-24)
  shape(ink,-115,-9,-35,-5,100,-13,72,5,-91,8)
  shape(brick,-97,1,77,-3,58,8,-85,8)
  c.restore()
 }
 function harbour(){
  for(let i=0;i<12;i++){
   const x=585+i*40,y=70+r()*53
   shape(i%3?brick:chalk,x,y,x+19,y-27,x+40,y,x+40,143,x,143)
   shape('#6d4136',x-3,y,x+19,y-31,x+44,y,x+38,y,x+19,y-22,x+2,y)
   for(let j=0;j<3;j++)for(let v=y+5;v<130;v+=17)
    dab(ink,x+8+j*11,v,3,5)
  }
  shape('#829997',0,109,395,76,603,80,745,129,1024,134,1024,256,0,256)
  shape(sea,0,155,594,111,1024,159,1024,256,0,256)
  for(let i=0;i<290;i++){
   const x=r()*1024,y=96+Math.max(0,x-585)*.11+r()*130
   dab([chalk,gold,ink,'#86b3ac'][i%4],x,y,4+r()*32,1+r()*2,-.04)
  }
  cutter(510,83,.85);cutter(860,203,1.52)
 }
 function hauler(x,y,k,shirt,cap){
  c.save();c.translate(x,y);c.scale(k,k)
  shape(ink,-60,99,-8,106,32,144,74,201,45,204,-12,151,-86,210,-113,208,-68,142)
  shape('#516075',-56,121,-22,134,-97,203)
  shape(shirt,-66,109,-50,60,-26,23,-6,15,13,35,-7,84,-1,114)
  shape('#40293466',-65,108,-34,51,-11,75,-14,99,-6,111)
  profile(0,0,1,cap)
  shape(chalk,-26,23,-11,17,7,29,1,40)
  shape(shirt,-26,34,-8,32,16,67,69,55,72,71,10,93,-27,62)
  shape('#fff2bb80',-26,34,-12,33,13,71,56,60,8,79)
  shape(chalk,56,57,67,55,71,74,60,77)
  dab('#dd8951',77,64,12,8,-.25)
  c.restore()
 }
 harbour()
 shape('#734436',0,211,213,181,454,224,596,256,0,256)
 shape('#cd8047',0,229,169,208,418,231,140,228,0,243)
 hauler(328,94,.63,sea,brick)
 hauler(111,55,1,brick,ink)
 hauler(242,76,.87,gold,ink)
 c.beginPath();c.moveTo(0,96);c.bezierCurveTo(348,156,520,122,703,192)
 c.strokeStyle=ink;c.lineWidth=5;c.stroke()
 c.strokeStyle='#edc684';c.lineWidth=2;c.stroke()
 for(let i=0;i<18000;i++){
  c.fillStyle=i%2?'#fff5cd23':'#5434241c'
  c.fillRect(r()*1024,r()*256,1+r()*3,1+r()*2)
 }
}

function stage({box,cyl},{sawn,shadeOak,raisedOak,honey,brass,pearl}){
 // The frieze-end sill is on the stage. Q-faelles-hall0 shows an open leaf;
 // retain a closed pair here since the adjoining room isn't modelled.
 function stageDoor(deck){
  box(shadeOak,-10.79,deck+1.385,0,.151,2.77,2.31)
  box(shadeOak,-10.671,deck+2.665,0,.201,.21,2.34)
  // Three returns around the head, with the small green plaque centred above.
  for(const [r,x,m] of [[.93,-10.594,shadeOak],[1,-10.562,0x864821],[1.08,-10.55,0x582e1b],[1.14,-10.535,shadeOak]]){
   const h=2.56+r-.93
   for(const a of [-1,1])box(m,x,deck+h/2,a*r,.069,h,.059)
   box(m,x,deck+h,0,.069,.059,2*r+.059)
  }
  box(0x448060,-10.49,deck+2.714,0,.025,.104,.178)
  box(pearl,-10.474,deck+2.714,0,.009,.054,.021)
  box(sawn,-10.617,deck-.027,0,.26,.062,2.28)
  for(const a of [-1,1]){
   const z=a*.46
   box(shadeOak,-10.691,deck+1.28,a*1.032,.181,2.56,.214)
   box(shadeOak,-10.59,deck+1.28,a*.952,.047,2.56,.038)
   box(sawn,-10.68,deck+1.267,z,.082,2.502,.89)
   for(const h of [.481,1.267,2.053]){
    box(shadeOak,-10.628,deck+h,z,.03,.69,.702)
    raisedOak(-10.609,deck+h,z,.641,.629,.026,P/2)
   }
   box(brass,-10.57,deck+1.082,a*.105,.078,.199,.037)
  }
 }

 function stageCheek(z,deck){
  const front=nosings[0],x=-(front+wingFront)/2,d=wingFront-front
  box(sawn,x,deck-stageRise/2,z,d,stageRise,.86)
  box(shadeOak,-front+.013,.48,z,.037,.614,.694)
  box(honey,-front+.03,.48,z,.013,.566,.645)
  raisedOak(-front+.039,.48,z,.597,.52,.026,P/2)
  box(shadeOak,x,.099,z,d+.052,.138,.9)
  box(honey,x,deck-.054,z,d+.034,.053,.89)
  box(sawn,x,deck+.022,z,d+.06,.044,.92)
  // Low brass lamps on the projecting ends of the cheeks.
  const lamp=-front-.39
  box(shadeOak,lamp,deck+.064,z,.55,.04,.62)
  box(brass,lamp,deck+.093,z,.51,.018,.58)
  cyl(brass,lamp,deck+.131,z,.079,.06,.044)
  cyl(brass,lamp,deck+.353,z,.012,.39)
  cyl(pearl,lamp,deck+.559,z,.075,.093,.132)
  cyl(pearl,lamp,deck+.602,z,.243,.012,.243,24)
  cyl(brass,lamp,deck+.632,z,.253,.061,.099,24)
 }

 const deck=.03+stageRise,back=10.88
 // Recess the riser under a projecting tread. The walk changes
 // height at the front of the nosing, including the landing lip.
 nosings.forEach((front,i)=>{
  const y=.03+i*riser,d=back-front
  box(shadeOak,-back+(d-.024)/2,y+(riser-.056)/2,0,d-.024,riser-.056,2*halfFlight)
  box(0x482519,-back+(d-.024)/2,y+riser-.049,0,d-.024,.014,2*halfFlight)
  box(sawn,-back+d/2,y+riser-.021,0,d,.042,2*halfFlight)
 })
 for(const a of [-1,1]){
  const width=(a<0?7.34:7.77)-halfFlight,mid=a*(halfFlight+width/2)
  box(sawn,-(back+wingFront)/2,deck-stageRise/2,mid,back-wingFront,stageRise,width)
  box(shadeOak,-wingFront+.025,deck-.077,mid,.05,.058,width)
  box(honey,-wingFront+.036,deck-.022,mid,.072,.044,width)
  stageCheek(a*2.06,deck)
 }
 stageDoor(deck)
}

function colonnades({surface,box,obj,cyl,orb,shadow},sawn){
 const marble=surface('marble_01',1,1.5)
 marble.color.setRGB(.91,1.18,1.92);marble.roughness=.38;marble.normalScale.setScalar(.29)
 // Separately turned plinths, shaft, necking and bell keep veining upright.
 const foot=turned([[.341,.281],[.39,.29],[.404,.331],[.404,.37],[.365,.401],[.356,.422],[.392,.449],[.39,.47],[.35,.49]])
 // Folded, pointed leaves with a curled tip over the bell.
 const leaf=new T.PlaneGeometry(1,1,4,5)
 const rows=[[.044,5.021,.441],[.081,4.963,.493],[.086,4.934,.437],[.102,4.85,.386],[.074,4.737,.36],[.031,4.64,.315]]
 rows.forEach(([w,y,r],j)=>{
  for(let i=-2;i<=2;i++){
   const ridge=i===0?.025:0
   leaf.attributes.position.setXYZ(j*5+i+2,i*w/2,y-Math.abs(i)*.011,r+ridge)
  }
 })
 leaf.computeVertexNormals()
 const head=turned([[.311,4.551],[.346,4.57],[.338,4.617],[.31,4.638],[.351,4.866],[.459,4.993],[.47,5.064]])
 for(const a of [-1,1])for(const z of columnAxes){
  const x=a*8.857
  const rise=a<0?stageRise:0
  box(sawn,x,.092+rise,z,.804,.124,.804)
  box(marble,x,.224+rise,z,.795,.142,.795)
  obj(foot,marble,x,rise,z,1,1,1)
  obj(head,marble,x,0,z,1,1,1)
  cyl(marble,x,2.519+rise/2,z,.353,4.089-rise,.311,28,z*.9)
  for(const [y,r] of [[1.793,.341],[3.214,.327]]){
   const lift=rise*(4.5635-y)/4.089
   cyl(0x897969,x,y+lift,z,r,.013,r,28,z*.9)
  }
  for(let j=0;j<12;j++){
   const t=j*P/6
   obj(leaf,marble,x,0,z,1,1,1,t)
   orb(marble,x+.415*Math.sin(t),4.957,z+.415*Math.cos(t),.073,.065,.067,t)
  }
  box(marble,x,5.103,z,.951,.083,.951)
  shadow(x,z,rise ? .87 : 1.75,1.75,.045+rise)
 }
}

function seating({paint,surface,obj,face,box,shadow,cyl,orb,iron,sky},{shadeOak,gilt}){
 // In rows coordinates the three window bays are on the -X side.
 // Bake soft projections once, including sharper contacts at floor level.
 function footprint(w,h,draw){
  const map=paint(w,h,c=>{
   // Only the blurred shadow of each off-canvas stamp enters the map.
   c.shadowOffsetX=w
   draw((x,y,b,d,blur,alpha)=>{
    c.shadowBlur=blur;c.shadowColor=`rgba(0,0,0,${alpha})`
    c.fillRect(x-w,y,b,d)
   })
  })
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }
 // 128 px/m. The projected apron falls a little beyond the feet.
 const chairCast=footprint(192,160,stamp=>{
  stamp(44,47,70,65,28,.46)
  stamp(69,53,68,58,18,.48)
  stamp(94,57,38,53,35,.23)
  for(const x of [51,109])for(const y of [52,108]){
   stamp(x-3,y-3,6,6,4,.85)
   stamp(x,y-2,16,6,7,.54)
  }
 })
 const deskCast=footprint(512,192,stamp=>{
  stamp(64,65,410,70,30,.63)
  stamp(32,63,405,66,21,.58)
  stamp(40,66,399,11,11,.66)
  for(const x of [39,431])stamp(x,67,9,57,4,.85)
 })
 const sawn=surface('wood_table',.68,.37)
 sawn.color.setRGB(2.79,2.05,1.27);sawn.normalScale.setScalar(.23);sawn.roughness=.39
 // Q-faelles-hall1 and R-common2: slim, polished, pierced frames.
 // Run the grain along the piece, deepening it beneath the seat rail.
 const beech=new T.MeshStandardMaterial({map:sawn.map,vertexColors:true,roughness:.31,envMap:sky,envMapIntensity:.12})
 beech.color.setRGB(2.04,1.73,1.36)
 function bend(points,radii,height=0){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const n=radii.length-1,sides=5,geo=new T.TubeGeometry(path,n,1,sides,false)
  const {position,normal,uv}=geo.attributes,colors=[]
  for(let i=0;i<=n;i++){
   const p=path.getPointAt(i/n)
   for(let j=0;j<=sides;j++){
    const k=(sides+1)*i+j,r=radii[i],ny=normal.getY(k)
    const y=p.y+r*ny
    position.setXYZ(k,p.x+r*normal.getX(k),y,p.z+r*normal.getZ(k))
    uv.setXY(k,.24+.025*j,i/n)
    const light=(.83+.39*ny)*(.51+.64*Math.min(1,height+y))
    colors.push(light,light,light)
   }
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geo
 }
 const leg=bend([[0,.033,.22],[0,.16,.193],[0,.336,.211],[0,.41,.202]],
  [.014,.013,.015,.022,.035])
 const crown=bend([[-.234,.508,0],[-.154,.497,0],[0,.56,0],[.154,.497,0],[.234,.508,0]],
  [.019,.016,.018,.024,.033,.036,.033,.024,.018,.016,.019],.43)
 const splat=bend([[.024,.012,0],[.043,.18,0],[.09,.296,0],[.033,.38,0],[.092,.515,0],[.007,.446,0]],
  [.021,.012,.013,.015,.017,.014,.016,.012,.015,.018,.016],.43)
 const stile=bend([[0,0,0],[.012,.107,0],[-.005,.34,0],[0,.506,0]],
  [.023,.016,.014,.019],.43)
 function seatPad(){
  // A rolled, softly squared cushion. Profile colours model the recessed
  // seam at the rail and the cool reflection across the window-side roll.
  const padProfile=[[.89,.44,.28],[.993,.453,.53],[1,.475,.91],[.96,.497,1.36],[.8,.51,1.08],[0,.515,.94]]
  const pad=turned(padProfile,16),nap=[]
  for(let i=0;i<=16;i++){
   const t=i*P/8,x=Math.sin(t),z=Math.cos(t)
   const scale=1/Math.pow(x**8+z**8,1/8)
   for(let j=0;j<padProfile.length;j++){
    const [r,y,v]=padProfile[j],k=i*padProfile.length+j
    const wash=Math.max(0,-x)*r*v
    pad.attributes.position.setXYZ(k,.257*x*r*scale,y,.224*z*r*scale)
    nap.push(v+.16*wash,v+.38*wash,v+.49*wash)
   }
  }
  pad.computeVertexNormals()
  pad.setAttribute('color',new T.Float32BufferAttribute(nap,3))
  return pad
 }
 const pad=seatPad()

 const cushion=new T.MeshStandardMaterial({color:0x206466,vertexColors:true,roughness:.56})
 function seat(x,z,dir){
  box(shadeOak,x,.406,z,.511,.061,.445)
  box(sawn,x,.425,z,.522,.036,.45)
  obj(pad,cushion,x,0,z,1,1,1)
  const back=z+dir*.206
  obj(crown,beech,x,.43,back,1,1,.67,0,dir*.106)
  box(sawn,x,.704,z+dir*.235,.028,.525,.022,0,dir*.106)
  for(const a of [-1,1]){
   obj(leg,beech,x+a*.225,0,z,1,1,1)
   obj(leg,beech,x+a*.225,0,z,1,1,1,P)
   obj(splat,beech,x,.43,back,1,1,.77,a<0?P:0,a*dir*.106)
   obj(stile,beech,x+a*.224,.43,back,1,1,1,a<0?P:0,a*dir*.106)
  }
  face(chairCast,x+.125,.035,z,1.5,1.25,0,-P/2)
 }
 // R-common1: pale joined tables, dark conference controls, gooseneck
 // microphones and loose sheets. The writing surfaces face the speakers.
 const writing=sawn.clone()
 writing.map=sawn.map.clone();writing.map.rotation=P/2
 writing.normalMap=null;writing.roughness=.38
 writing.color.setRGB(3.21,3.04,2.52)
 const baize=new T.MeshStandardMaterial({color:0x173e3d,roughness:.88})
 const notes=new T.MeshStandardMaterial({map:paint(256,192,c=>{
  c.fillStyle='#f9f4e9';c.fillRect(0,0,256,192)
  c.fillStyle='#5e5651';c.fillRect(24,18,77,5)
  for(let j=0;j<14;j++)if(j!==5&&j!==10)c.fillRect(24,36+j*10,j%5===4?104:199-12*(j%3),2)
 })})
 const stem=new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,.026,0),new T.Vector3(0,.14,.012),
  new T.Vector3(0,.24,.086),new T.Vector3(0,.304,.15)
 ]),9,.006,6,false)
 function mic(x,y,z){
  shadow(x+.032,z,.31,.23,y+.002)
  box(iron,x,y+.015,z,.185,.029,.116)
  box(gilt,x+.058,y+.031,z+.023,.037,.005,.014)
  obj(stem,iron,x,y,z,1,1,1)
  orb(iron,x,y+.309,z+.155,.018,.019,.053,0,-.76)
 }
 function audience(){
  for(const s of [-1,1]){
   // Cut back the two entrance banks for the foot of the stairs.
   for(const half of [-1,1])for(let row=0;row<6;row++)for(let j=0;j<(s>0?5:8);j++)
    seat(s*(1.145+j*.6),half*(1.2+row*.93),-1)
  }
 }

 // The central flight leaves one table in each outer bay. The
 // curved lectern takes the inside place of the window-side bank.
 function speakerTable(x,count){
  const span=count*1.046,post=span/2-.105
  face(deskCast,x+.16,.036,7.337,span*1.25,2.45,0,-P/2)
  for(const a of [-1,1]){
   // Stand the end panels on the dark feet at .103.
   box(sawn,x+a*post,.448,7.337,.1,.69,.71)
   box(shadeOak,x+a*post,.067,7.337,.109,.072,.71)
  }
  for(const [y,h] of [[.157,.063],[.743,.075]])box(sawn,x,y,7.007,span-.06,h,.093)
  for(let i=0;i<count;i++){
   const j=i-(count-1)/2,u=x+j*1.046
   const end=i===0?-1:i===count-1?1:0
   box(writing,u+end*.01575,.819,7.337,1.043+Math.abs(end)*.0315,.082,.8)
   box(baize,u-end*.047,.45,7.031,1.034-Math.abs(end)*.094,.55,.036)
   box(iron,u-end*.047,.691,7.009,1.034-Math.abs(end)*.094,.034,.009)
   if(i<count-1)box(sawn,u+.523,.448,7.007,.054,.54,.088)
   seat(u,8.016,1)
   face(notes,u,.862,7.427,.33,.24,.07*j,-P/2)
   mic(u-.32,.86,7.277)
  }
 }

 function rostrum(){
  // The curved lip leaves the grey writing pad open behind.
  const lectern=-3.025,z=7.367
  shadow(lectern,z,1.43,1.43,.037)
  shadow(lectern+.14,z,1.55,1.31,.038)
  cyl(shadeOak,lectern,.09,z,.5,.12,.46,40)
  cyl(sawn,lectern,.613,z,.442,1.046,.461,40)
  cyl(shadeOak,lectern,1.131,z,.467,.031,.467,40)
  cyl(0x474647,lectern,1.151,z,.458,.018,.458,40)
  const lip=new T.LatheGeometry([
   [.45,.86],[.479,.874],[.49,1.196],[.486,1.213],[.475,1.218],[.456,1.213],[.452,1.201],[.452,1.15]
  ].map(([r,y])=>new T.Vector2(r,y)),36,P*.42,P*1.16)
  obj(lip,writing,lectern,0,z,1,1,1)
  for(const a of [-1,1]){
   const t=a*P*.42
   box(shadeOak,lectern+.467*Math.sin(t),1.04,z+.467*Math.cos(t),.012,.338,.036,t)
  }
  face(notes,lectern,1.162,z+.02,.32,.23,.04,-P/2)
  mic(lectern-.26,1.16,7.237)
 }
 audience()
 speakerTable(-4.643,2)
 speakerTable(4.12,3)
 rostrum()
}
