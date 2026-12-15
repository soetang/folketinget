import {galleryPlaces} from './gallery-seats.js'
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
    // Seat the nosing in the front 36 mm of the half step.
    box(tread,x,y+.0805,z+.16,w,.161,.32)
    box(tread,x,y+.1655,z+.178,w,.009,.284)
    box(trim,x,y+.166,z+.018,w,.01,.036)
   }
   const front=z+(aisle?.32:0),depth=14.5-front
   box(aisle?tread:walnut,x,y+.16,front+depth/2,w,.32,depth)
   // The carpet bed runs through; its pile stops behind the lip.
   box(cloth,x,y+.3245,front+depth/2,w,.009,depth)
   box(cloth,x,y+.3345,front+(depth+.04)/2,w,.011,depth-.04)
   box(aisle?trim:edge,x,y+.335,front+.02,w,.012,.04)
  }
 }
}

// F-aac9: pale turned upper rail over the oak lower gallery.
function buildFrontRail({box,cyl,obj},{cream,white},balconyCarving){
 // Rear balcony photograph: pale guard with a small inward curl at each pier.
 const curl=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,0],[.083,.022],[.113,.104],[.068,.176],[-.012,.171],[-.04,.113],[.005,.082]
 ].map(([x,y])=>new T.Vector3(x,y,0))),18,.013,6,false)
 // The end posts die into the outer shafts, leaving the two little loggias.
 box(cream,0,6.94,9.96,19.2,.32,.115)
 for(const [y,h,d,m] of [[6.8,.075,.12,white],[6.88,.055,.12,cream],[7.075,.07,.12,white],[7.113,.03,.118,cream],[7.488,.058,.113,cream],[7.536,.043,.15,white],[7.564,.016,.144,cream]])
  box(m,0,y,9.96,19.2,h,d)
 box(white,0,6.973,9.886,19.2,.068,.047)
 // Keep the 95 cm guard behind the cap, clear of the front walk.
 for(const x of [-6.4,0,6.4]){
  box(white,x,8.04,10.02,5.4,.024,.024)
  for(const u of [-2.62,0,2.62])cyl(white,x+u,7.8,10.02,.012,.48)
  for(const s of [-1,1])obj(curl,white,x+s*2.569,8.04,10.02,1,1,1,s<0?P:0)
  for(const u of [-2.6,0,2.6])box(cream,x+u,7.29,9.96,.2,.358,.11)
  for(const s of [-1,1])for(let j=0;j<11;j++)
   obj(balconyCarving.spindle,white,x+s*(.21+j*.218),7.123,9.96,.104,.342,.102)
 }
}

const points=path=>path.map(([x,y])=>new T.Vector2(x,y))

function cushionPoint(j,w,d,r){
 const corner=Math.floor(j/4),a=corner*P/2+j%4*P/6
 const x=(corner===0||corner===3?1:-1)*(w-r)+r*Math.cos(a)
 const z=(corner<2?1:-1)*(d-r)+r*Math.sin(a)
 return [x,z]
}

// Rounded seat sections: darker roll under the seam, softly crowned top.
function seatCushion(){
 return upholstery([
  [.398,.239,.214,.051,.37],[.422,.26,.24,.062,.68],
  [.43,.262,.241,.062,.46],[.437,.263,.244,.064,.85],
  [.473,.255,.237,.068,1],[.493,.224,.205,.07,1],[.5,.143,.126,.06,1]
 ])
}

// Sweep the same rolled edge round the upright pad. The narrow dark
// groove lies between the rear boxing and the rounded face.
function backCushion(){
 return upholstery([
  [-.036,.205,.197,.038,.52],[-.029,.227,.212,.04,.74],
  [-.009,.231,.215,.041,.86],[.004,.229,.213,.041,.45],
  [.01,.232,.217,.042,.94],[.037,.224,.211,.045,1],
  [.052,.196,.185,.049,1],[.06,.132,.11,.047,1]
 ]).rotateX(-P/2)
}

function upholstery(rings){
 const vertices=[],colors=[],faces=[]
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

// Rear 2013: chestnut backs above the murals. The open green chairs
// belong to the side banks. Keep the .50 seat crown and low crest.
function buildSeating({box,obj,shadow},chamberFinish){
 const back=backCushion()
 // Raked stiles overlap the rear knees and cradle the pad at its widest.
 const stile=new T.ExtrudeGeometry(new T.Shape(points([
  [.164,.367],[.214,.367],[.285,.914],[.281,.939],
  [.262,.948],[.245,.936],[.195,.552]
 ])),{depth:.034,bevelSize:.003,bevelThickness:.003,bevelSegments:1}).translate(0,0,-.017)
 // One swept knee and tapered ankle, turned out to the front and rear.
 const leg=new T.ExtrudeGeometry(new T.Shape(points([
  [.009,.003],[.034,.003],[.012,.154],[.019,.257],[.037,.331],
  [.035,.389],[-.021,.389],[-.018,.296],[-.015,.15]
 ])),{depth:.037,bevelSize:.003,bevelThickness:.003,bevelSegments:1}).translate(0,0,-.0185)
 const cushion=seatCushion()
 const leather=[0x774632,0x805038,0x744431].map(color=>
  new T.MeshStandardMaterial({color,vertexColors:true,roughness:.84}))
 for(let row=0;row<3;row++)for(const side of [-1,1]){
  const z=11.02+1.25*row,y=7.1+.34*row
  for(const [i,u] of galleryPlaces.entries()){
   const x=side*u,m=leather[(i*7+row+(side+1))%3]
   shadow(x,z,.88,.77,y+.003)
   box(chamberFinish.walnut,x,y+.393,z-.021,.49,.032,.455)
   box(chamberFinish.edge,x,y+.364,z-.216,.45,.048,.03)
   obj(cushion,m,x,y,z-.022,1,1,1)
   obj(back,m,x,y+.75,z+.235,1,1,1,0,.11)
   for(const s of [-1,1]){
    const foot=x+s*.226
    box(chamberFinish.edge,foot,y+.364,z-.014,.032,.048,.392)
    obj(stile,chamberFinish.walnut,foot,y,z,1,1,1,-P/2)
    obj(leg,chamberFinish.edge,foot,y,z-.208,1,1,1,P/2)
    obj(leg,chamberFinish.edge,foot,y,z+.183,1,1,1,-P/2)
   }
  }
 }
}
