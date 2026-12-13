import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

export function buildPublicGallery(geometry,timber,{hall,balconyCarving}){
 const {batch,flush}=geometry

 // The upper gallery occupies the same volume as the main hall's approach.
 flush()
 const publicGallery=new T.Group()
 hall.add(publicGallery)
 batch.scene=publicGallery
 buildTieredDeck(geometry,timber)
 buildFrontRail(geometry,timber,balconyCarving)
 buildSeating(geometry,timber.chamberFinish)
 return publicGallery
}

// Rear public gallery. Each bank has a full riser; the three aisles split it in two.
function buildTieredDeck({box},{walnut,edge}){
 const tread=0xd4cabc,trim=0xb38252
 const cloth=new T.MeshStandardMaterial({color:0x9c9081,roughness:1})
 // House the deck and carpet in the back of the painted fascia at 10.01.
 box(walnut,0,6.96,12.255,24,.24,4.49)
 box(cloth,0,7.09,12.255,24,.02,4.49)
 for(let i=0;i<2;i++){
  const y=7.1+i*.34,z=11.42+i*1.25
  for(const [x,w,aisle] of [[-10.8,2.4,true],[-5.25,8.7,false],[0,1.8,true],[5.25,8.7,false],[10.8,2.4,true]]){
   if(aisle){
    box(tread,x,y+.085,z+.16,w,.17,.32)
    box(trim,x,y+.166,z+.018,w,.01,.036)
   }
   const front=z+(aisle?.32:0),depth=14.5-front
   box(aisle?tread:walnut,x,y+.16,front+depth/2,w,.32,depth)
   box(cloth,x,y+.33,front+depth/2,w,.02,depth)
   box(aisle?trim:edge,x,y+.335,front+.02,w,.012,.04)
  }
 }
}

// F-aac9: pale turned upper rail over the oak lower gallery.
function buildFrontRail({box,cyl,obj},{cream,white,brass},balconyCarving){
 const bronze=0x392d26
 box(cream,0,6.94,9.96,24,.32,.115)
 for(const [y,h,d,m] of [[6.8,.075,.12,white],[6.88,.055,.12,cream],[7.075,.07,.12,white],[7.113,.03,.118,cream],[7.488,.058,.113,cream],[7.536,.043,.15,white],[7.564,.016,.144,cream]])
  box(m,0,y,9.96,24,h,d)
 // R-audience2/3: short uprights on the aisle side of the oak cap.
 // The brass crest stands .95 m above the front tread.
 const guardZ=10.02
 box(brass,0,8.04,guardZ,24,.024,.024)
 box(white,0,6.973,9.886,24,.068,.047)
 for(let i=0;i<=12;i++){
  const x=-12+i*2
  const end=i===0||i===12
  const center=end?x-Math.sign(x)*.05:x
  box(cream,center,7.29,9.96,end?.1:.2,.358,.11)
  if(!end)cyl(bronze,x,7.8,guardZ,.012,.48)
  if(i===12)break
  for(let j=0;j<8;j++){
   const u=x+.23+j*.22
   obj(balconyCarving.spindle,white,u,7.123,9.96,.104,.342,.102)
  }
 }
}

const points=path=>path.map(([x,y])=>new T.Vector2(x,y))

// One cut-out profile includes both stiles, the shaped crest and lower rail.
function chairBack(){
 function symmetric(half){
  return points([...half,...half.slice().reverse().map(([x,y])=>[-x,y])])
 }
 const outline=new T.Shape(symmetric([
  [.25,.377],[.25,.486],[.233,.673],[.239,.829],[.253,.917],
  [.27,.941],[.27,.974],[.213,.965],[.149,.972],[.068,1.016],[.028,1.025]
 ]))
 for(const side of [-1,1]){
  const opening=[[.082,.521],[.207,.521],[.191,.685],[.199,.825],[.214,.919],
   [.152,.927],[.102,.948],[.067,.872],[.069,.845],[.119,.759],
   [.11,.725],[.061,.638],[.06,.582]]
  outline.holes.push(new T.Path(points(opening.map(([x,y])=>[side*x,y]))))
 }
 for(const [y,w,h] of [[.756,.066,.082],[.91,.034,.049]]){
  outline.holes.push(new T.Path(points([[0,y-h],[w,y],[0,y+h],[-w,y]])))
 }
 const back=new T.ExtrudeGeometry(outline,{depth:.032,bevelSize:.003,bevelThickness:.003,bevelSegments:1})
 // Rake the back inside the old shell and cup it towards the sitter.
 const pos=back.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)
  pos.setZ(i,pos.getZ(i)+.201+.084*(y-.4)-.21*x*x)
 }
 back.computeVertexNormals()
 return back
}

function cushionPoint(j,w,d,r){
 const corner=Math.floor(j/4),a=corner*P/2+j%4*P/6
 const x=(corner===0||corner===3?1:-1)*(w-r)+r*Math.cos(a)
 const z=(corner<2?1:-1)*(d-r)+r*Math.sin(a)
 return [x,z]
}

// Rounded seat sections: darker roll under the seam, softly crowned top.
function seatCushion(){
 const vertices=[],colors=[],faces=[]
 const rings=[
  [.398,.239,.214,.051,.37],[.422,.26,.24,.062,.68],
  [.43,.262,.241,.062,.46],[.437,.263,.244,.064,.85],
  [.473,.255,.237,.068,1],[.493,.224,.205,.07,1],[.5,.143,.126,.06,1]
 ]
 for(const [k,[h,w,d,r,shade]] of rings.entries()){
  for(let j=0;j<16;j++){
   const [x,z]=cushionPoint(j,w,d,r)
   vertices.push(x,h,z);colors.push(shade,shade,shade)
   const i=k*16+j,next=k*16+(j+1)%16
   if(k)faces.push(i-16,i,next-16,next-16,i,next)
   if(j>0&&j<15){
    if(!k)faces.push(0,i,next)
    if(k===rings.length-1)faces.push(k*16,next,i)
   }
  }
 }
 return tintedSurface(vertices,colors,faces)
}

// R-audience1/3: open backs, a pierced vase splat and a padded seat.
function buildSeating({box,obj,shadow},chamberFinish){
 const frame=new T.MeshStandardMaterial({map:chamberFinish.oak.map,color:0xc48850,roughness:.39})
 const back=chairBack()
 // One swept knee and tapered ankle, turned out to the front and rear.
 const leg=new T.ExtrudeGeometry(new T.Shape(points([
  [.009,.003],[.034,.003],[.012,.154],[.019,.257],[.037,.331],
  [.035,.389],[-.021,.389],[-.018,.296],[-.015,.15]
 ])),{depth:.037,bevelSize:.003,bevelThickness:.003,bevelSegments:1}).translate(0,0,-.0185)
 const cushion=seatCushion()
 const clothSeats=[0x205753,0x29615d,0x245b57].map(color=>
  new T.MeshStandardMaterial({color,vertexColors:true,roughness:.84}))
 for(let row=0;row<3;row++)for(const side of [-1,1]){
  const z=11.02+1.25*row,y=7.1+.34*row
  for(let i=0;i<15;i++){
   const x=side*(1.19+i*.58),m=clothSeats[(i*7+row+(side+1))%3]
   shadow(x,z,.88,.77,y+.003)
   box(chamberFinish.edge,x,y+.378,z-.02,.51,.054,.46)
   obj(cushion,m,x,y,z-.022,1,1,1)
   obj(back,frame,x,y,z,1,1,1)
   for(const s of [-1,1]){
    const u=x+s*.226
    obj(leg,chamberFinish.edge,u,y,z-.208,1,1,1,P/2)
    obj(leg,chamberFinish.edge,u,y,z+.183,1,1,1,-P/2)
   }
  }
 }
}
