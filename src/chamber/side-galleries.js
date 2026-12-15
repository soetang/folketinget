import {galleryReturn} from './plaster.js'
import * as T from 'three'
import {buildBoxLanding} from './box-landing.js'
import {buildRoyalBays} from './royal-box.js'

const P=Math.PI

// RA 94618413 (O.78) shows the tall opening above the sloping desk.
// Fit the photographed 1.3:1 clear centre between the return stiles,
// retaining the separate lower door heads and the upper seating datum.
const pressSoffit=4,deskLip=2.51,clearHalf=.97,faceHalf=1.12

export function buildSideGalleries(geometry,timber){
 const {obj,box,face,cyl,paint}=geometry
 const {chamberFinish}=timber
 const balconyCarving=createBalconyCarving(paint)
 const {door,light,relief}=upperGalleryFinishes(paint)
 const {white,cream}=chamberFinish
 const back=galleryChairBack()
 const cast=galleryReturn(obj,cream)

 for(let side=0;side<4;side++){
  const a=side*P/2,d=side%2?13:8,w=side%2?16:26
  const loc=(u,y,v)=>[u*Math.cos(a)+(v-d)*Math.sin(a),y,3-u*Math.sin(a)+(v-d)*Math.cos(a)]
  const rail=(m,u,y,v,l,h,b)=>box(m,...loc(u,y,v),l,h,b,a)
  const wall={side,w,rail,loc,a,box}
  if(side){
   buildFrieze(wall)
   buildBalustrade(wall)
  }
  if(side%2){
   const lining=buildSideDeck(wall,geometry,chamberFinish,back)
   buildUpperGallery(lining,wall)
   cornerInserts(wall,chamberFinish)
  }
  if(side===3)buildPressGallery(wall)
  finishWall(side,w,rail,paint,chamberFinish)
 }
 return balconyCarving

 function buildFrieze({side,rail,loc,a,w}){
  const {wood,edge,walnut,top}=chamberFinish
  if(side===3){
   rail(wood,0,(4.31+pressSoffit)/2,.433,w,4.31-pressSoffit,.794)
  }else if(side===1){
   rail(wood,0,3.91,.73,w,.46,.2)
  }else{
   // Return the underside over the recessed plaster and the paintings.
   rail(wood,0,4.14,.59,w,.253,.586)
  }
  const scale=side===3?(4.296-pressSoffit)/.383:1
  const centre=side===3?pressSoffit+.207*scale:side===2?4.142:3.935
  rail(walnut,0,centre-.175*scale,.86,w,.064*scale,.136)
  rail(edge,0,centre,.84,w,.288*scale,.15)
  for(let p=-w/2;p<w/2;p++)face(balconyCarving.scroll,...loc(p+.5,centre,.92),1,.25*scale,a)
  rail(top,0,centre+.152*scale,.86,w,.047*scale,.13)
  if(side===1)rail(wood,0,4.212,.69,w,.144,.364)
  rail(walnut,0,4.313,.711,w,.032,.347)
  rail(0x302018,0,4.617,.447,w,.64,.04)
  rail(walnut,0,4.99,.64,w,.105,.48)
  rail(edge,0,5.08,.64,w,.085,.54)
 }

 function buildBalustrade({side,w,rail,loc,a}){
  const {wood}=chamberFinish
  // Allow for the wider rear boxes. Divide each clear span
  // independently so that a cup never straddles a pier or clock jamb.
  // R-audience3: eleven turned balusters between each pair of piers.
  const {posts,pitch,diameter,clock,inset}=side===2
   ?{posts:[-13,-9.6,-3.2,3.2,9.6],pitch:.395,diameter:.318,clock:0,inset:1.025}
   :{posts:[-8,-4,-1.76,1.76,4],pitch:.315,diameter:.214,clock:1.31,inset:.45}
  let start=posts[0]+.45
  for(const x of [...posts.slice(1),w/2]){
   const end=x===w/2?x:x-inset
   const count=Math.round((end-start)/pitch)
   for(let i=0;i<count;i++){
    const p=start+(i+.5)*(end-start)/count
    if(Math.abs(p)<clock)continue
    obj(balconyCarving.spindle,balconyCarving.cup,...loc(p,4.321,.746),diameter,.623,.2,a)
   }
   start=x+inset
   if(Math.abs(x)===w/2)continue
   if(side===2)rearRailEnds(rail,x)
   rail(wood,x,4.619,.825,.9,.637,.186)
   face(balconyCarving.oval,...loc(x,4.619,.922),.84,.565,a)
  }
 }

 function rearRailEnds(rail,x){
  const {edge,oak,walnut}=chamberFinish
  for(const s of [-1,1]){
   const u=x+s*.7375
   rail(oak,u,4.628,.746,.575,.642,.216)
   rail(edge,u,4.628,.856,.442,.55,.04)
   rail(walnut,u,4.628,.873,.373,.48,.034)
   rail(oak,u,4.628,.891,.34,.452,.026)
   rail(walnut,u,3.912,.806,.405,.168,.251)
   for(const k of [-1,0,1])rail(edge,u+k*.116,3.944,.923,.085,.131,.068)
  }
 }

 // The public galleries: turned balusters over a carved oak apron.
 // R-audience1/2 and X31-plaster-public: a single projecting white box
 // opposite the tall, partially shaded lights in F-e62 and F-e3a.
 function buildUpperGallery(wall,front){
  const {side,rail,loc,a}=wall
  const inset=(m,u,y,v,w,h)=>face(m,...loc(u,y,v),w,h,a)
  const frame=(u,b,t,w,wall)=>{
   const {loc:position,rail:trim}=wall
   for(const s of [-1,1]){
    cast(...position(u+s*(w/2+.058),(b+t)/2,.069),.118,t-b,.164,a)
    trim(white,u+s*(w/2+.112),(b+t)/2,.16,.054,t-b,.063)
   }
   trim(white,u,t+.06,.085,w+.28,.12,.207)
   cast(...position(u,b-.046,.114),w+.32,.092,.252,a)
  }
  const pier=u=>{
   cast(...loc(u,9.06,.048),.96,5.57,.108,a)
   for(const s of [-1,1]){
    rail(white,u+s*.259,9.06,.117,.052,5.47,.064)
    inset(relief,u+s*.381,9.08,.111,.18,5.18)
   }
   for(const y of [6.39,11.75])rail(white,u,y,.11,1.04,.21,.23)
  }
  if(side===3){
   for(const u of [-5.4,-1.8,1.8,5.4]){
    inset(light,u,9.22,.002,2.18,4.96)
    frame(u,6.74,11.7,2.18,wall)
    for(const [b,t] of [[6.74,8.02],[9.24,11.7]])rail(cream,u,(b+t)/2,.033,.066,t-b,.061)
    rail(white,u,10.38,.038,2.18,.081,.074)
    rail(white,u,6.65,.177,2.61,.062,.293)
   }
   for(const u of [-7.2,-3.6,0,3.6,7.2])pier(u)
   return
  }
  buildRoyalSteps(front)
  for(const u of [-7.37,-3.58,3.58,7.37])pier(u)
  for(const [u,b,t,w] of [[-5.64,4.96,7.36,1.25],[5.64,4.96,7.36,1.25]]){
   inset(door,u,(b+t)/2,.002,w,t-b)
   frame(u,b,t,w,wall)
  }
  for(const s of [-1,1]){
   rail(white,s*3,9.27,.047,.061,4.93,.114)
   rail(white,s*1.92,11.72,.047,2.21,.061,.114)
  }
  face(door,...front.loc(0,10.265,.002),1.16,2.55,a)
  frame(0,8.99,11.54,1.16,front)
  buildPlasterBalcony(front)
 }

 // The royal seats occupy the wood gallery, below the high white balcony.
 // Local v runs into the hall. Return the lining around both red steps.
 function buildRoyalSteps({rail,loc,a}){
  const {edge,walnut,brass}=chamberFinish
  const runner=0x791e29
  cast(...loc(0,8.252,-.74),5.24,.104,1.72,a)
  rail(walnut,0,4.24,-.58,5.24,.24,2.38)
  rail(runner,0,4.54,-1.02,3.2,.36,1.22)
  for(const s of [-1,1]){
   cast(...loc(s*2.56,6.25,-.73),.16,3.96,1.76,a)
   rail(white,s*2.548,6.25,.148,.177,3.94,.054)
   rail(runner,s*2.035,4.45,-.985,.87,.18,1.27)
   rail(runner,s*2.035,4.63,-1.18,.87,.18,.86)
   // Brass stanchions and a continuous sloping oak handrail.
   for(const [v,h] of [[.25,.84],[-.55,1.10],[-1.35,1.18]]){
    const y=5.20+(.25-v)*.325
    cyl(brass,...loc(s*2.19,y-h/2,v),.023,h)
   }
   box(edge,...loc(s*2.19,5.46,-.55),.072,.066,1.78,a,Math.atan(.325))
   rail(brass,s*2.19,5.181,.552,.022,.132,.022)
  }
  rail(brass,0,5.247,.552,4.395,.018,.018)
 }

 // Four stepped corbels and three groups of turned plaster balusters.
 function buildPlasterBalcony({rail,loc,a}){
  for(const u of [-1.76,-.71,.71,1.76]){
   for(const [y,w,h,d] of [[8.39,.214,.16,.286],[8.53,.252,.14,.426],[8.67,.285,.15,.592]])
    cast(...loc(u,y,d/2),w,h,d,a)
   rail(white,u,9.445,.647,.214,.818,.192)
  }
  for(const [y,w,h,d] of [[8.78,3.81,.12,.731],[8.91,3.96,.14,.803],[9.02,4.02,.08,.834]])
   rail(y===8.91?cream:white,0,y,d/2,w,h,d)
  rail(white,0,9.866,.65,3.92,.109,.274)
  for(const s of [-1,1]){
   rail(white,s*1.76,9.866,.257,.211,.109,.514)
   for(const v of [.128,.365])obj(balconyCarving.spindle,white,...loc(s*1.76,9.051,v),.165,.765,.165,a)
  }
  for(const [center,n] of [[-1.235,3],[0,5],[1.235,3]])
   for(let i=0;i<n;i++)obj(balconyCarving.spindle,white,...loc(center+(i-(n-1)/2)*.24,9.051,.647),.165,.765,.165,a)
 }

 // F-e62 and R-dais1: five carved fields, two under the clock, then
 // five more. The two tiers fit between the oak backing and the frieze.
 function buildPressGallery({rail,loc,a}){
  const {oak,edge,walnut,top}=chamberFinish
  const bays=[[-7,-2.21,5],[-faceHalf,faceHalf,2],[2.21,7,5]]
  const lamp=readingLamp()
  const bronze=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.22})
  function pressDesks(u,w){
   // Step back the second writing surface. Keep the centre under the clock open.
   const run=w-.42
   rail(walnut,u,2.835,.209,run,.521,.273)
   rail(edge,u,3.094,.224,run+.048,.044,.318)
   rail(oak,u,3.019,.348,run-.05,.042,.044)
   for(let j=-5;j<=5;j++)rail(oak,u+j*run/11,2.821,.347,.047,.352,.034)
   for(const [count,y,v] of [[7,deskLip,.76],[6,3.116,.232]]){
    for(let i=0;i<count;i++)obj(lamp,bronze,...loc(u+((i+.5)/count-.5)*run,y,v),1,1,1)
   }
  }
  const deep=pressBackdrop(paint,bays)
  // F-e62 and the Skejten turn: visible returns behind the second rank.
  // Keep the new lining within the existing lower room and upper deck.
  const recess=1.32
  face(new T.MeshBasicMaterial({map:deep}),...loc(0,(pressSoffit+1.94)/2,-recess),16,pressSoffit-1.94,a)
  pressRoom({rail,loc,a},geometry,chamberFinish,recess)
  // Recessed desk fronts and the lower carved gallery rail. The flanking
  // posts below it stand farther back, in shadow behind the leading edge.
  for(const [lo,hi,n] of bays){
   const u=(lo+hi)/2,w=hi-lo
   // Run the two projecting lips and the carved face from the same
   // shoulder at .729. The walnut stops there instead of showing
   // through the end grain beside the posts.
   rail(walnut,u,1.9535,.42,w,.029,.742)
   const field=deskLip-2.149,mid=2.036+field/2
   rail(walnut,u,(deskLip+1.923)/2,.389,w,deskLip-2.013,.68)
   rail(edge,u,mid,.777,w,field,.096)
   for(const y of [2.002,deskLip-.079])rail(top,u,y,.796,w,.068,.134)
   rail(top,u,deskLip-.0225,.638,w,.045,.495)
   for(let j=0;j<n;j++){
    const p=lo+(j+.5)*w/n
    face(balconyCarving.pressField,...loc(p,mid,.833),w/n-.104,field-.032,a)
   }
   if(n===5)pressDesks(u,w)
  }
  pressReturns(rail,chamberFinish)
  for(const u of [-7.5,-1.76,1.76,7.5]){
   const w=Math.abs(u)>7?1:.9
   // Butt the oak facing to the post so the return shows one timber at a time.
   rail(walnut,u,pressSoffit/2,.375,w,pressSoffit,.676)
   rail(oak,u,pressSoffit/2,.746,w,pressSoffit,.066)
   for(const [y,h] of [[.559,.768],[1.487,.884],[(deskLip+1.94)/2,deskLip-2.10],
     [(pressSoffit+deskLip)/2,pressSoffit-deskLip-.21]]){
    rail(walnut,u,y,.782,w-.159,h,.024)
    rail(oak,u,y,.796,w-.219,h-.063,.026)
   }
   for(const y of [.089,1,1.974,deskLip-.037,pressSoffit-.07])
    rail(edge,u,y,.751,w-.036,.069,.132)
  }
  rail(edge,0,.012,.59,2.62,.024,.424)
 }
}

// The centre has two carved fields but a narrower light between the
// posts. The jambs sit behind the lip, not on the writing surface.
function pressReturns(rail,{oak,edge,walnut}){
 for(const s of [-1,1]){
  const half=1.31
  rail(walnut,s*(half+faceHalf)/2,(deskLip+1.939)/2,.38,half-faceHalf,deskLip-1.939,.676)
  rail(oak,s*(half+faceHalf)/2,(deskLip+1.939)/2,.751,half-faceHalf,deskLip-1.939,.066)
  rail(walnut,s*(half+clearHalf)/2,(pressSoffit+deskLip)/2,.177,
   half-clearHalf,pressSoffit-deskLip,.596)
  const u=s*(clearHalf+.083)
  rail(oak,u,(pressSoffit+deskLip)/2,.546,.166,pressSoffit-deskLip,.142)
  rail(edge,u,pressSoffit-.047,.556,.22,.094,.201)
  rail(oak,u,pressSoffit-.112,.541,.192,.036,.168)
 }
}

// F-e62: shaded reading lamps at both desk levels in the outer bays.
// Infer the partly hidden repeats from the clearer run by the dais.
function readingLamp(){
 const lampProfile=[
  [.058,0,0x382921],[.051,.022,0xa78558],[.012,.037,0x67432a],
  [.012,.128,0xb19663],[.092,.143,0xead8ac],[.092,.16,0x34362f],
  [.046,.207,0x514d40],[.023,.21,0xc3a376],[0,.237,0x544430]
 ]
 const lamp=new T.LatheGeometry(lampProfile.map(([r,y])=>new T.Vector2(r,y)),6)
 const tint=lampProfile.map(([,,color])=>new T.Color(color))
 const colors=new T.BufferAttribute(new Float32Array(lamp.attributes.position.count*3),3)
 for(let i=0;i<colors.count;i++){
  const c=tint[i%tint.length]
  colors.setXYZ(i,c.r,c.g,c.b)
 }
 lamp.setAttribute('color',colors)
 return lamp
}

// Only the distant joinery and borrowed light are painted. Coordinates
// are metres along the wall, measured down from the gallery soffit.
function pressBackdrop(paint,bays){
 const deep=paint(1024,128,c=>{
  c.scale(64,128/1.82);c.translate(8,0)
  function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function fade(x,y,w,h,from,to,horizontal=false){
   const g=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
   g.addColorStop(0,from);g.addColorStop(1,to)
   fill(g,x,y,w,h)
  }
  // The oblique Skejten view shows warm pools on pale plaster behind
  // the second desk. Keep them on the lining, out of the hall lighting.
  function lining(lo,w,n){
   // R-dais1: pale plaster is visible above the rear desks in both wings.
   fade(lo,0,w,1.19,'#c7bcac','#fff4da')
   if(n===2)fade(lo,0,w,.65,'#efc58180','#60372655',true)
   if(n===5){
    for(const x of [lo+.85,lo+w-.85]){
     const pool=c.createRadialGradient(x,.23,.012,x,.29,.69)
     pool.addColorStop(0,'#fff6dc')
     pool.addColorStop(.24,'#ffe0a6ad')
     pool.addColorStop(1,'#ffd89900')
     fill(pool,x-.7,0,1.4,1.13)
    }
   }
   if(lo>0){
    fill('#594134',lo+1.91,.146,1.54,.99)
    for(const x of [lo+1.96,lo+2.7])fade(x,.191,.69,.94,'#785847','#98765a')
   }
   // Return the dado below the rear writing surface, leaving light
   // plaster visible above the lamps even from the cross aisle.
   fade(lo,.91,w,.28,'#613c2c','#382420')
   fade(lo,0,w,.23,'#201710bf','#20171000')
  }
  fill('#231917',-8,0,16,4)
  for(const [lo,hi,n] of bays){
   const w=hi-lo
   lining(lo,w,n)
   fade(lo,0,.5,1.19,'#120d0bc9','#120d0b00',true)
   fade(hi-.5,0,.5,1.19,'#120d0b00','#120d0bc9',true)
  }
 })
 deep.anisotropy=4
 return deep
}

// The lower galleries and upper screen share the same oak carving.
// Square balusters, a running acanthus moulding and blank oval cartouches.
function createBalconyCarving(paint){
 const relief=(w,h,draw)=>{
  const map=paint(w,h,c=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [t,col] of [[0,'#4e2918'],[.11,'#aa7449'],[.45,'#90603b'],[.88,'#774529'],[1,'#482516']])g.addColorStop(t,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.lineCap=c.lineJoin='round'
   // The dark cut, rounded shoulder and thin lip are baked into the
   // colour so the little leaves survive minification from the floor.
   const cut=(d,r)=>{
    const p=new Path2D(d)
    for(const [dy,width,col] of [[.23,1.3,'#402213'],[0,1,'#85502f'],[-.17,.63,'#af794e'],[-.29,.21,'#d7a674']]){
     c.save();c.translate(0,r*dy);c.strokeStyle=col;c.lineWidth=r*width;c.stroke(p);c.restore()
    }
   }
   // A tapered blade with a hollow on one side of the midrib.
   const leaf=(x,y,a,l,b)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(l/100,b/30)
    const shape=new Path2D('M0 0 Q38 -33 65 -22 Q82 -14 100 -13 C66 -10 67 22 0 0')
    const tint=c.createLinearGradient(0,-24,0,9)
    for(const [t,col] of [[0,'#e1b580'],[.36,'#a67144'],[.58,'#6a391e'],[.65,'#c58a56'],[1,'#694127']])tint.addColorStop(t,col)
    c.strokeStyle='#4b2714';c.lineWidth=4;c.stroke(shape)
    c.fillStyle=tint;c.fill(shape);c.restore()
   }
   draw(c,cut,leaf)
   for(let j=0;j<h;j++){
    c.fillStyle=j%3?'#3d1c0c0f':'#ffdfaa0e'
    c.fillRect(0,j,w,.35+.6*Math.sin(j*13)**2)
   }
  })
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.48})
 }
 const scroll=relief(384,96,(c,cut,leaf)=>{
  for(let i=-1;i<=2;i++){
   c.save();c.translate(192*i,0)
   cut('M-16 60 C22 60 26 19 75 19 C122 19 121 72 176 60',14)
   cut('M2 63 C53 65 34 31 76 37 C107 43 82 71 72 55',12)
   leaf(16,77,-.32,54,18)
   cut('M88 13 C122 12 128 48 160 43 C185 39 166 11 157 27',12)
   leaf(112,12,.54,36,16)
   leaf(104,46,.57,67,22)
   leaf(85,62,.45,48,16)
   for(let j=0;j<10;j++){
    const t=j/9
    cut(`M${7+58*t} ${51-40*Math.sin(t*P/2)**1.55}h.1`,5)
   }
   c.restore()
  }
  cut('M0 85 H384',5)
 })
 const oval=relief(320,192,(c,cut,leaf)=>{
  cut('M7 7 H313 V185 H7 Z',5)
  cut('M101 39 H219 A57 57 0 0 1 219 153 H101 A57 57 0 0 1 101 39Z',30)
  c.translate(160,96)
  for(let i=0;i<2;i++){
   cut('M-120 6 C-145 -34 -92 -80 -39 -57 Q-9 -44 18 -59 C48 -77 54 -38 33 -44',16)
   leaf(-107,-17,-.16,81,18)
   leaf(-94,-48,-.24,75,22)
   cut('M-110 27 C-132 10 -110 -16 -101 1',12)
   leaf(47,-69,.48,63,18)
   leaf(52,-49,.53,54,18)
   c.rotate(P)
  }
 })
 // Four flat faces, each with a leaf cup between the collars.
 const cup=relief(128,384,(c,cut,leaf)=>{
  for(const y of [29,40,82,96,125,254,265,299,342,355])cut(`M0 ${y}H128`,8)
  c.translate(64,0)
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   cut('M8 239 C11 199 8 155 43 145 C60 139 59 164 49 160',11)
   leaf(16,233,-.84,70,21)
   leaf(32,233,-.71,37,18)
   c.restore()
  }
  cut('M0 226 V146',10)
  // Repeated on all four faces, including the clock jambs. Keep light on
  // the shoulders while the cup disappears under the rail at the neck.
  const shade=c.createLinearGradient(0,0,0,384)
  for(const [t,col] of [[0,'#1c100dc7'],[.15,'#2d160d62'],[.41,'#ffe0a918'],[.75,'#502f1917'],[1,'#2c160e80']])
   shade.addColorStop(t,col)
  c.fillStyle=shade;c.fillRect(-64,0,128,384)
 })
 cup.flatShading=true
 cup.map.wrapS=T.RepeatWrapping;cup.map.repeat.x=4
 const profile=[[.44,0],[.44,.08],[.34,.12],[.24,.19],[.24,.22],[.36,.24],
  [.36,.28],[.29,.31],[.43,.35],[.5,.43],[.5,.64],[.38,.67],[.29,.71],
  [.29,.74],[.35,.76],[.35,.79],[.23,.81],[.23,.85],[.44,.9],[.44,1]]
 const spindle=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*Math.SQRT2,y)),4,P/4)
 const {uv}=spindle.attributes
 for(let i=0;i<uv.count;i++)uv.setY(i,profile[i%profile.length][1])
 // F-e62: the press desks have a round boss among scrolling leaves,
 // unlike the long ovals in the upper balustrade.
 const pressField=relief(256,144,(c,cut,leaf)=>{
  cut('M6 6H250V138H6Z',7)
  c.translate(128,72)
  for(let i=0;i<2;i++){
   cut('M-16 -32C-67 -94 -134 -5 -85 13C-54 24 -47 -20 -74 -14',12)
   cut('M-101 18C-71 65 -52 14 -28 40Q-11 60 12 39',10)
   leaf(-104,-14,-.38,70,25)
   leaf(-96,36,-.23,58,22)
   leaf(-37,12,-2.16,40,20)
   c.rotate(P)
  }
  cut('M-30 0A30 30 0 1 1 30 0A30 30 0 1 1 -30 0Z',10)
 })
 return {scroll,oval,cup,spindle,pressField}
}

function upperGalleryFinishes(paint){
 // Paint only the deep returns and small relief; projecting mouldings
 // give the bays parallax even at grazing angles from the public gallery.
 function finish(w,h,draw,lit=false){
  const map=paint(w,h,draw)
  map.anisotropy=4
  return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.95})
 }
 const door=finish(160,320,c=>{
  const g=c.createLinearGradient(0,0,0,320)
  for(const [t,col] of [[0,'#534f49'],[.11,'#89857f'],[.28,'#bdb9b2'],[1,'#d7d2ca']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,160,320)
  for(const s of [-1,1]){
   c.save();c.translate(s<0?160:0,0);c.scale(s,1)
   c.fillStyle=s<0?'#aaa59e':'#797671'
   c.beginPath();c.moveTo(0,0);c.lineTo(17,21);c.lineTo(17,320);c.lineTo(0,320);c.fill()
   c.restore()
  }
  for(const [d,col] of [[0,'#655f57'],[3,'#ede7dd'],[6,'#a8a39c']]){
   c.strokeStyle=col;c.lineWidth=3
   c.strokeRect(17+d,21+d,126-2*d,310)
  }
  c.fillStyle='#594933';c.fillRect(32,171,5,21);c.fillRect(33,174,16,5)
 })
 const light=finish(256,512,c=>{
  const g=c.createLinearGradient(0,0,86,512)
  for(const [t,col] of [[0,'#b5c8d6'],[.16,'#e7f2ff'],[.52,'#fffef9'],[1,'#dbeaf3']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,256,512)
  for(const x of [0,64,128,192,256]){
   c.fillStyle='#958d804d';c.fillRect(x-3,0,6,512)
   c.fillStyle='#fffcf4';c.fillRect(x-2,0,4,512)
  }
  for(const y of [66,135,205,272,424]){
   c.fillStyle='#b7b3a9';c.fillRect(0,y,256,5)
   c.fillStyle='#f8f6ee';c.fillRect(0,y+1,256,3)
  }
  const shade=c.createLinearGradient(0,0,256,0)
  for(const [t,col] of [[0,'#706e6b'],[.04,'#b4b1a9'],[.18,'#d9d5cd'],[.87,'#d5d3cf'],[1,'#93918e']])shade.addColorStop(t,col)
  c.fillStyle=shade;c.fillRect(0,254,256,121)
  for(const [y,col] of [[254,'#aaa8a1'],[261,'#e7e5df'],[357,'#f8f5ee'],[364,'#989894'],[372,'#ccc9c2']]){
   c.fillStyle=col;c.fillRect(0,y,256,7)
  }
  // The head and two stiles shade the glazing independently of the blind.
  for(const [x,y] of [[22,0],[0,38]]){
   const rim=c.createLinearGradient(0,0,x,y)
   rim.addColorStop(0,'#493f3575');rim.addColorStop(1,'#65564200')
   c.fillStyle=rim;c.fillRect(0,0,256,512)
  }
  const right=c.createLinearGradient(256,0,230,0)
  right.addColorStop(0,'#554b4269');right.addColorStop(1,'#65564200')
  c.fillStyle=right;c.fillRect(0,0,256,512)
 },true)
 // Alternating leaf sprays and rosettes in the narrow plaster strips.
 const relief=finish(64,1024,c=>{
  function leaf(x,y,r,h,a){
   for(const [off,col] of [[5,'#a49d92'],[2,'#c7c0b6'],[0,'#fffaf3']]){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y+off,r,h,a,0,2*P);c.fill()
   }
  }
  const hollow=c.createLinearGradient(0,0,64,0)
  for(const [t,col] of [[0,'#92897e'],[.21,'#c7beb2'],[.72,'#e5ded4'],[1,'#aca499']])hollow.addColorStop(t,col)
  c.fillStyle=hollow;c.fillRect(0,0,64,1024)
  for(let y=32;y<1024;y+=64){
   for(const s of [-1,1])leaf(32+s*13,y+27,7,21,-s*.64)
   for(let j=0;j<6;j++){
    const a=j*P/3
    leaf(32+14*Math.sin(a),y-14*Math.cos(a),7,12,a)
   }
   leaf(32,y,9,9,0)
  }
 })
 return {door,light,relief}
}

function finishWall(side,w,rail,paint,finish){
 if(!side)return
 if(side===1)buildRoyalBays(rail,paint,finish)
 for(let u=1-w/2;u<w/2;u+=2){
  if(side===2){
   if(Math.abs(u)<3)continue
   // Stop the raised panel stiles between the two 50 mm rails.
   for(const s of [-1,1])rail(finish.edge,u+s*.77,1.37,.17,.047,2.03,.045)
   for(const y of [.33,2.41])rail(finish.edge,u,y,.17,1.58,.05,.045)
  }else{
   for(let j=-3;j<=3;j++)rail(finish.white,u+j*.26,12.1,.29,.135,.099,.125)
  }
 }
}

// The silhouettes are pierced above the pads. Use a
// single low-detail swept crest and splat across all the side ranks.
function galleryChairBack(){
 const outline=new T.Shape()
 outline.moveTo(-.22,.39).lineTo(-.235,.98)
 outline.bezierCurveTo(-.12,.956,-.1,1.04,0,1.04)
 outline.bezierCurveTo(.1,1.04,.12,.956,.235,.98)
 outline.lineTo(.22,.39).closePath()
 for(const s of [-1,1]){
  const hole=new T.Path()
  hole.moveTo(s*.19,.51).lineTo(s*.2,.937).lineTo(s*.055,.97)
  hole.bezierCurveTo(s*.023,.82,s*.133,.81,s*.044,.68)
  hole.lineTo(s*.03,.51).closePath()
  outline.holes.push(hole)
 }
 const slot=new T.Path()
 slot.moveTo(0,.72).lineTo(.036,.774).lineTo(0,.859).lineTo(-.036,.774).closePath()
 outline.holes.push(slot)
 return new T.ExtrudeGeometry(outline,{depth:.034,curveSegments:4,bevelEnabled:false})
}

// Historic counts guide the breaks, not a present-day seating register.
function sideGroups(royal,row){
 if(royal)return [[-4.72,7],[4.72,7]]
 if(!row)return [[-4.9,9],[0,7],[4.85,8]]
 if(row===1)return [[-4.87,7],[0,7],[4.9,8]]
 return [[-4.75,7],[-1.28,3],[1.28,3],[4.75,7]]
}

// Sheet 94618609: chairs on the flanks follow the sweep back into
// the chamber. Turn each complete frame normal to the row, leaving the
// central box and its two stepped approaches on their original axes.
function sideRank({box,loc,a,side},{obj},finish,back,row){
 const royal=side===1,y=4.36+.3*row
 for(const [center,count] of sideGroups(royal,row)){
  for(let i=0;i<count;i++){
   const u=center+(i-(count-1)/2)*.55
   const end=Math.max(0,Math.abs(u)-2.62)
   const v=.07-.69*row+.006*end*end
   const turn=-Math.sign(u)*Math.atan(.012*end)
   const point=(x,h,z)=>loc(u+x*Math.cos(turn)+z*Math.sin(turn),y+h,
    v+z*Math.cos(turn)-x*Math.sin(turn))
   sideChair(box,obj,finish,back,point,a+turn,royal&&row<2)
  }
 }
}

function sideChair(box,obj,{edge,oak,leather,walnut},back,point,yaw,padded){
 box(walnut,...point(0,.374,0),.472,.06,.434,yaw)
 box(leather,...point(0,.449,.014),.48,.09,.43,yaw)
 for(const s of [-1,1]){
  box(oak,...point(s*.19,.18,.173),.038,.36,.04,yaw)
  box(oak,...point(s*.19,.21,-.184),.04,.42,.046,yaw)
 }
 obj(back,edge,...point(0,0,-.221),1,1,1,yaw,-.061)
 if(padded)box(leather,...point(0,.733,-.184),.406,.469,.074,yaw)
}

function buildSideDeck(wall,geometry,finish,back){
 const {rail,loc,side}=wall,{cream,walnut,white}=finish
 // At the royal end the reading suite starts at |x|=14.81. Stop the
 // plaster at 14.73 and keep the original central stair footprint.
 const royal=side===1,depth=royal?1.61:2.08
 const lining={
  ...wall,loc:(u,y,v)=>loc(u,y,v-depth),
  rail:(m,u,y,v,w,h,d)=>rail(m,u,y,v-depth,w,h,d)
 }
 if(royal){
  royalLining(lining.rail,cream)
  buildBoxLanding(geometry,finish)
 }else lining.rail(cream,0,8.05,-.06,16,7.9,.12)
 rail(cream,0,11.95,-depth/2,16,.11,depth)
 for(const s of [-1,1]){
  rail(cream,s*7.95,8.04,.04-depth/2,.1,7.91,depth+.08)
  rail(walnut,s*7.83,4.72,-depth/2+.18,.14,.8,depth+.36)
 }
 if(royal){
  rail(cream,3,9.12,-depth/2,.41,5.55,depth)
  rail(cream,0,10.117,-.805,5.24,3.626,1.61)
 }else{
  for(const u of [-5.4,-1.8,1.8,5.4]){
   lining.rail(white,u,5.925,.063,2.24,1.21,.13)
   for(let i=-9;i<=9;i++)lining.rail(0x887f73,u+i*.108,5.92,.133,.044,1.02,.024)
  }
 }
 steppedRanks(rail,royal,depth,walnut)
 for(let row=0;row<3;row++)sideRank(wall,geometry,finish,back,row)
 return lining
}

// The whole width behind the two chair ranks opens to the cross aisle.
function royalLining(rail,cream){
 rail(cream,0,4.41,-.06,16,.62,.12)
 rail(cream,0,9.625,-.06,16,4.75,.12)
 for(const s of [-1,1])rail(cream,s*5.135,5.985,-.06,5.73,2.53,.12)
}

function steppedRanks(rail,royal,depth,walnut){
 for(const [center,w] of royal?[[-5.31,5.38],[5.31,5.38]]:[[0,16]]){
  for(const [near,far,y] of [[.54,-.27,4.36],[-.27,-.96,4.66],[-.96,-depth,4.96]]){
   rail(walnut,center,(4.1+y)/2,(near+far)/2,w,y-4.1,near-far)
   rail(0xb7aa96,center,y-.01,(near+far)/2,w,.024,near-far)
  }
  rail(0x282420,center,5.315,.631,w,.022,.022)
  const n=Math.ceil(w/1.6)
  for(let i=0;i<=n;i++)rail(0x282420,center+(i/n-.5)*(w-.08),5.214,.631,.026,.186,.026)
 }
}

// The dark end fittings turn towards the central aisle.
// Keep even the near corner of the splay outside the walking perimeter.
function cornerInserts({box,loc,a,side},{walnut,edge}){
 for(const s of [-1,1]){
  const u=s*(side===1?6.94:7.45),angle=s*.29
  for(const [m,v,w,h,d] of [[walnut,.806,.704,1.024,.23],[edge,.935,.622,.88,.045],[0x211e1c,.968,.45,.53,.033]]){
   const offset=v-.806
   box(m,...loc(u+offset*Math.sin(angle),2.29,.745+offset*Math.cos(angle)),w,h,d,a+angle)
  }
 }
}

// A May 2018 view shows an opening. Other views show
// closed shutters instead. This partial opening is a bounded room set:
// only the dais end receives daylight; no through route is inferred.
function pressRoom(wall,geometry,finish,recess){
 const {rail,loc}=wall,{walnut,oak,edge}=finish
 rail(walnut,0,1.904,-.781,16,.07,2.634)
 rail(0x39271f,0,.94,-2.14,16,1.88,.12)
 rail(0x302018,0,(pressSoffit+1.92)/2,-recess-.04,16,pressSoffit-1.92,.066)
 rail(0x302018,0,(pressSoffit+4.1)/2,(.05-recess)/2,16,4.1-pressSoffit,recess+.05)
 for(const u of [-7.5,-1.76,1.76,7.5]){
  const w=Math.abs(u)>7?1:.9
  rail(walnut,u,.97,-.167,w,1.94,.408)
  rail(walnut,u,(pressSoffit+1.94)/2,(.037-recess)/2,w,pressSoffit-1.94,recess+.037)
  rail(oak,u,.933,-1.328,w,1.866,1.914)
 }
 for(const u of [-3.45,4.14]){
  rail(0x444444,u,.935,-.335,.302,1.87,.305)
  rail(0x67706b,u,.94,-.178,.221,1.708,.016)
  for(const y of [.054,1.812])rail(0x333333,u,y,-.335,.36,.108,.36)
  const [x,,z]=loc(u,0,-.335)
  geometry.shadow(x,z,.63,.63,u<0?.006:.002)
 }
 rail(0x3e443f,0,-.018,-1.04,16,.036,2.08)
 rail(walnut,0,.152,.39,2.62,.304,.177)
 rail(edge,0,.336,.39,2.62,.064,.272)
 pressLeaves(rail,finish,0,-1.35,2.62)
 pressLeaves(rail,finish,6.248,-.274,1.504)
 pressScreen(wall,geometry,finish)
 pressLight(wall,geometry,finish)
 pressFurniture(wall,geometry,finish)
}

function pressLeaves(rail,{oak,edge,walnut,brass},center,v,w){
 rail(walnut,center,.932,v,w,1.864,.116)
 for(const s of [-1,1]){
  const u=center+s*w/4
  rail(oak,u,.944,v+.066,w/2-.022,1.844,.04)
  for(const [y,h] of [[.423,.581],[1.307,.948]]){
   rail(edge,u,y,v+.089,w/2-.164,h,.023)
   rail(oak,u,y,v+.104,w/2-.209,h-.051,.024)
  }
  rail(brass,center+s*.079,.94,v+.133,.058,.066,.148)
 }
}

function pressScreen({rail,loc,a},{face,shade,shadow},{oak,edge,walnut,leather}){
 rail(walnut,3.85,.424,.198,3.28,.848,.122)
 rail(edge,3.85,.883,.196,3.346,.07,.208)
 for(let i=0;i<5;i++){
  const u=2.538+i*.656
  rail(oak,u,.441,.265,.581,.664,.033)
  rail(walnut,u,.441,.284,.482,.552,.024)
 }
 for(const u of [2.67,3.38,4.78]){
  rail(oak,u,.551,-.932,.51,1.102,.062)
  rail(leather,u,.825,-.886,.42,.457,.069)
  rail(leather,u,.477,-.621,.48,.116,.52)
  for(const du of [-.12,.12])face(shade,...loc(u+du,.002,-.932),.45,.155,a,-P/2)
  for(const s of [-1,1]){
   const [x,,z]=loc(u+s*.205,0,-.411)
   rail(oak,u+s*.205,.212,-.411,.047,.424,.047)
   shadow(x,z,.142,.142,.002)
  }
 }
}

function pressLight({rail,loc,a},{face,paint},{edge,oak,walnut}){
 // Cool light on the pile falls off toward the opening and both jambs.
 const pile=paint(512,384,c=>{
  const pool=c.createRadialGradient(196,76,12,196,76,364)
  pool.addColorStop(0,'#acd5d5')
  pool.addColorStop(.52,'#689c9f')
  pool.addColorStop(1,'#303d3b')
  c.fillStyle=pool;c.fillRect(0,0,512,384)
  // Keep the pile independent of the random stream used for occupants.
  let seed=217
  const rand=()=>(seed=seed*16807%2147483647)/2147483647
  for(const tint of ['#1523220f','#e8fafa0d']){
   c.fillStyle=tint
   for(let i=0;i<42000;i++)c.fillRect(Math.floor(rand()*512),Math.floor(rand()*384),1,1)
  }
 })
 face(new T.MeshBasicMaterial({map:pile}),...loc(-4.605,.004,-.658),4.79,2.844,a,-P/2)
 const daylight=new T.MeshBasicMaterial({color:0xfff4db})
 rail(daylight,-6.176,1.305,-2.042,1.504,1.125,.046)
 for(const u of [-6.91,-6.18,-5.444])rail(edge,u,1.307,-1.984,.057,1.128,.074)
 for(const y of [.753,1.378])rail(edge,-6.176,y,-1.983,1.544,.058,.08)
 for(const [u,w] of [[-6.176,1.553],[-4.957,.878],[-4.104,.826],[-3.242,.856],[-2.514,.581]]){
  const h=u< -6?.716:1.858
  rail(oak,u,h/2,-2.051,w,h,.052)
  rail(walnut,u,h/2,-2.018,w-.114,h-.135,.028)
  rail(edge,u,h/2,-1.991,w-.175,h-.196,.045)
  rail(oak,u,.095,-1.962,w,.184,.073)
 }
 rail(edge,-6.176,.73,-1.955,1.616,.062,.197)
}

function pressFurniture({rail,loc,a},{obj,box,shadow,face,shade},{oak,walnut,leather}){
 // Short bench on the window return. Two tub chairs turn in towards it.
 rail(walnut,-6.72,.33,-.77,.54,.106,1.91)
 rail(leather,-6.685,.431,-.77,.594,.108,1.89)
 rail(leather,-6.911,.688,-.77,.11,.41,1.88)
 for(const v of [-1.57,.026]){
  rail(oak,-6.72,.141,v,.494,.282,.076)
  for(const du of [-.119,.119])face(shade,...loc(-6.72+du,.006,v),.445,.181,a,-P/2)
 }
 const pad=new T.CylinderGeometry(.331,.311,.126,18).scale(1,1,.92)
 const wrap=new T.Shape()
 wrap.absarc(0,0,.367,-.37,Math.PI+.37,false)
 wrap.absarc(0,0,.284,Math.PI+.37,-.37,true)
 const tub=new T.ExtrudeGeometry(wrap,{depth:.47,curveSegments:9,bevelSize:.014,bevelThickness:.018,bevelSegments:2})
 tub.rotateX(-Math.PI/2)
 const pos=tub.attributes.position
 for(let i=0;i<pos.count;i++){
  const t=(.13-pos.getZ(i))/.5
  pos.setY(i,pos.getY(i)*(.51+.49*t))
 }
 tub.computeVertexNormals()
 const velvet=new T.MeshStandardMaterial({color:0x28827d,roughness:.8})
 for(const [u,v,turn] of [[-5.254,-1.436,.12],[-4.294,-1.344,-.44]]){
  const [x,,z]=loc(u,0,v)
  shadow(x,z,1.3,1.24,.009)
  obj(tub,velvet,x,.47,z,1,1,1,a+turn)
  obj(pad,velvet,x,.432,z,1,1,1,a+turn)
  obj(pad,walnut,x,.336,z,.993,.55,.993,a+turn)
  for(const s of [-1,1])for(const t of [-1,1]){
   const du=.222*s*Math.cos(turn)+.211*t*Math.sin(turn)
   const dv=.211*t*Math.cos(turn)-.222*s*Math.sin(turn)
   const [fx,,fz]=loc(u+du,0,v+dv)
   box(oak,fx,.155,fz,.047,.31,.047,a+turn)
   shadow(fx,fz,.142,.142,.006)
  }
 }
}
