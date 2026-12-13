import * as T from 'three'
import {buildRoyalBays} from './royal-box.js'

const P=Math.PI

export function buildSideGalleries(geometry,timber){
 const {obj,box,face,cyl,paint}=geometry
 const {chamberFinish}=timber
 const balconyCarving=createBalconyCarving(paint)
 const {door,light,relief}=upperGalleryFinishes(paint)
 const {white,cream}=chamberFinish

 for(let side=0;side<4;side++){
  const a=side*P/2,d=side%2?13:8,w=side%2?16:26
  const loc=(u,y,v)=>[u*Math.cos(a)+(v-d)*Math.sin(a),y,3-u*Math.sin(a)+(v-d)*Math.cos(a)]
  const rail=(m,u,y,v,l,h,b)=>box(m,...loc(u,y,v),l,h,b,a)
  const wall={side,w,rail,loc,a}
  if(side){
   buildFrieze(wall)
   buildBalustrade(wall)
  }
  if(side%2)buildUpperGallery(wall)
  if(side===3)buildPressGallery(wall)
  finishWall(side,w,rail,paint,chamberFinish)
 }
 return balconyCarving

 function buildFrieze({side,rail,loc,a,w}){
  const {wood,edge,walnut,top}=chamberFinish
  if(side===3){
   rail(wood,0,3.951,.433,w,.397,.794)
  }else if(side===1){
   rail(wood,0,3.56,.799,w,1.16,.098)
   rail(edge,0,3.04,.843,w,.075,.137)
  }else{
   // Return the underside over the recessed plaster and the paintings.
   rail(wood,0,4.14,.59,w,.253,.586)
  }
  const centre=side===2?4.142:3.935
  rail(walnut,0,centre-.175,.86,w,.064,.136)
  rail(edge,0,centre,.84,w,.288,.15)
  for(let p=-w/2;p<w/2;p++)face(balconyCarving.scroll,...loc(p+.5,centre,.92),1,.25,a)
  rail(top,0,centre+.152,.86,w,.047,.13)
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
 function buildUpperGallery(wall){
  const {side,rail,loc,a}=wall
  const inset=(m,u,y,v,w,h)=>face(m,...loc(u,y,v),w,h,a)
  const frame=(u,b,t,w)=>{
   for(const s of [-1,1]){
    rail(cream,u+s*(w/2+.058),(b+t)/2,.069,.118,t-b,.164)
    rail(white,u+s*(w/2+.112),(b+t)/2,.16,.054,t-b,.063)
   }
   rail(white,u,t+.06,.085,w+.28,.12,.207)
   rail(cream,u,b-.046,.114,w+.32,.092,.252)
  }
  const pier=u=>{
   rail(cream,u,9.06,.048,.96,5.57,.108)
   for(const s of [-1,1]){
    rail(white,u+s*.259,9.06,.117,.052,5.47,.064)
    inset(relief,u+s*.381,9.08,.111,.18,5.18)
   }
   for(const y of [6.39,11.75])rail(white,u,y,.11,1.04,.21,.23)
  }
  if(side===3){
   for(const u of [-5.4,-1.8,1.8,5.4]){
    inset(light,u,9.22,.002,2.18,4.96)
    frame(u,6.74,11.7,2.18)
    for(const [b,t] of [[6.74,8.02],[9.24,11.7]])rail(cream,u,(b+t)/2,.033,.066,t-b,.061)
    rail(white,u,10.38,.038,2.18,.081,.074)
    rail(white,u,6.65,.177,2.61,.062,.293)
   }
   for(const u of [-7.2,-3.6,0,3.6,7.2])pier(u)
   return
  }
  buildRoyalSteps(wall)
  for(const u of [-7.37,-3.58,3.58,7.37])pier(u)
  for(const [u,b,t,w] of [[-5.64,6.37,8.15,1.25],[5.64,6.37,8.15,1.25],[0,8.99,11.54,1.16]]){
   inset(door,u,(b+t)/2,.002,w,t-b)
   frame(u,b,t,w)
  }
  for(const s of [-1,1]){
   rail(white,s*3,9.27,.047,.061,4.93,.114)
   rail(white,s*1.92,11.72,.047,2.21,.061,.114)
  }
  buildPlasterBalcony(wall)
 }

 // The royal seats occupy the wood gallery, below the high white balcony.
 // Local v runs into the hall. Return the lining around both red steps.
 function buildRoyalSteps({rail,loc,a}){
  const {edge,walnut,brass}=chamberFinish
  const runner=0x791e29
  rail(cream,0,6.25,-1.69,5.24,4.14,.18)
  rail(cream,0,8.252,-.81,5.24,.104,1.86)
  rail(walnut,0,4.285,-.58,5.24,.15,2.38)
  rail(runner,0,4.54,-1.02,3.2,.36,1.22)
  for(const s of [-1,1]){
   rail(cream,s*2.56,6.25,-.78,.16,3.96,1.86)
   rail(white,s*2.548,6.25,.148,.177,3.94,.054)
   rail(white,s*1.58,6.46,-1.568,.085,3.41,.074)
   rail(white,s*1.925,5.183,-1.558,.63,.055,.092)
   rail(runner,s*2.035,4.45,-.985,.87,.18,1.27)
   rail(runner,s*2.035,4.63,-1.185,.87,.18,.87)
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
    rail(cream,u,y,d/2,w,h,d)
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
  const bays=[[-7,-2.21,5],[-1.31,1.31,2],[2.21,7,5]]
  const lamp=readingLamp()
  const bronze=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.22})
  function pressDesks(u,w){
   // Step back the second writing surface. Keep the centre under the clock open.
   const run=w-.42
   rail(walnut,u,2.835,.209,run,.521,.273)
   rail(edge,u,3.094,.224,run+.048,.044,.318)
   rail(oak,u,3.019,.348,run-.05,.042,.044)
   for(let j=-5;j<=5;j++)rail(oak,u+j*run/11,2.821,.347,.047,.352,.034)
   for(const [count,y,v] of [[7,2.6385,.76],[6,3.116,.232]]){
    for(let i=0;i<count;i++)obj(lamp,bronze,...loc(u+((i+.5)/count-.5)*run,y,v),1,1,1)
   }
  }
  const deep=pressBackdrop(paint,bays)
  face(new T.MeshBasicMaterial({map:deep}),...loc(0,1.88,.045),16,3.76,a)
  // Recessed desk fronts and the lower carved gallery rail. The flanking
  // posts below it stand farther back, in shadow behind the leading edge.
  for(const [lo,hi,n] of bays){
   const u=(lo+hi)/2,w=hi-lo
   rail(walnut,u,2.272,.42,w,.666,.742)
   rail(edge,u,2.272,.778,w,.493,.094)
   for(const y of [2.002,2.553])rail(top,u,y,.796,w,.068,.134)
   rail(top,u,2.616,.638,w,.045,.495)
   for(let j=0;j<n;j++){
    const p=lo+(j+.5)*w/n
    face(balconyCarving.pressField,...loc(p,2.273,.833),w/n-.104,.437,a)
   }
   if(n===5){
    pressDesks(u,w)
    rail(walnut,u,1.013,.351,.246,1.856,.236)
    rail(oak,u,1.013,.477,.144,1.856,.033)
   }
  }
  for(const u of [-7.5,-1.76,1.76,7.5]){
   const w=Math.abs(u)>7?1:.9
   // Butt the oak facing to the post so the return shows one timber at a time.
   rail(walnut,u,1.885,.375,w,3.77,.676)
   rail(oak,u,1.885,.746,w,3.77,.066)
   for(const [y,h] of [[.559,.768],[1.487,.884],[2.29,.544],[3.131,.983]]){
    rail(walnut,u,y,.782,w-.159,h,.024)
    rail(oak,u,y,.796,w-.219,h-.063,.026)
   }
   for(const y of [.089,1,1.974,2.602,3.668])
    rail(edge,u,y,.751,w-.036,.069,.132)
  }
  rail(edge,0,.052,.426,16,.104,.752)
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
 const deep=paint(1024,256,c=>{
  c.scale(64,256/3.76);c.translate(8,0)
  function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function fade(x,y,w,h,from,to,horizontal=false){
   const g=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
   g.addColorStop(0,from);g.addColorStop(1,to)
   fill(g,x,y,w,h)
  }
  // The oblique Skejten view shows warm pools on pale plaster behind
  // the second desk. Keep them on the lining, out of the hall lighting.
  function lining(lo,w,n){
   fade(lo,0,w,1.19,'#776e64','#c0b292')
   if(n===2)fade(lo,0,w,.65,'#efc58180','#60372655',true)
   if(lo>0){
    for(const x of [lo+1.29,lo+w-.53]){
     const pool=c.createRadialGradient(x,.23,.012,x,.29,.69)
     pool.addColorStop(0,'#fff6dc')
     pool.addColorStop(.24,'#ffe0a6ad')
     pool.addColorStop(1,'#ffd89900')
     fill(pool,x-.7,0,1.4,1.13)
    }
    fill('#594134',lo+1.91,.146,1.54,.99)
    for(const x of [lo+1.96,lo+2.7])fade(x,.191,.69,.94,'#785847','#98765a')
   }
   fade(lo,.65,w,.54,'#613c2c','#382420')
   fade(lo,0,w,.23,'#201710bf','#20171000')
  }
  fill('#231917',-8,0,16,4)
  for(const [lo,hi,n] of bays){
   const w=hi-lo
   lining(lo,w,n)
   fade(lo,1.8,w,1.96,'#231b19','#6a4431')
   for(let i=0;i<n;i++){
    const x=lo+w*i/n,d=w/n
    fill('#211616',x+.047,2.08,d-.094,1.49)
    fill('#845438',x+.079,2.113,d-.158,1.44)
    fill('#553224',x+.084,2.125,d-.189,1.398)
   }
   // The opening nearest the dais catches daylight in the adjoining
   // room in both photographs. Its true depth is outside this model.
   if(lo===-7){
    fade(-6.62,1.8,3.05,1.96,'#c59865','#765136',true)
    fade(-6.62,1.8,1.19,1.39,'#fffef8','#e5ece6')
    fill('#c4ac92',-6.02,1.8,.044,1.39)
    fill('#a38e74',-6.62,2.51,1.19,.049)
    for(const x of [-5.34,-4.47]){
     fill('#603f2a',x,1.96,.79,1.31)
     fill('#d7af7e',x+.04,2,.7,1.23)
     fade(x+.08,2.04,.62,1.14,'#91603b','#c79e70')
    }
    fade(-6.62,3.17,3.05,.59,'#90afae','#394946')
   }
   for(const [y,h] of [[0,1.19],[1.8,1.96]]){
    if(y)fade(lo,y,w,.51,'#0e0b0ae6','#100e0c00')
    fade(lo,y,.5,h,'#120d0bc9','#120d0b00',true)
    fade(hi-.5,y,.5,h,'#120d0b00','#120d0bc9',true)
    fade(lo,y+h-.23,w,.23,'#150c0800','#150c08bb')
   }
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
 },true)
 // Alternating leaf sprays and rosettes in the narrow plaster strips.
 const relief=finish(64,1024,c=>{
  c.fillStyle='#e3ded6';c.fillRect(0,0,64,1024)
  function leaf(x,y,r,h,a){
   for(const [off,col] of [[5,'#a49d92'],[2,'#c7c0b6'],[0,'#fffaf3']]){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y+off,r,h,a,0,2*P);c.fill()
   }
  }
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
