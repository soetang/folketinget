import * as T from 'three'

const P=Math.PI

// The side bays at opposite ends of Vandrehallen share the same arch
// profile and threshold. Only the portrait bay has a full mosaic border.
export function buildLandingArches({obj,face},head,plaster,mosaic,mid,post,fullBorder=false){
  const span=head(1.5,1.54,.4,.72,3.02,16)
  for(const a of [-1,1]){
    const u=mid+a*1.9
    obj(span,plaster,u,3.55,post-.36,1,1,1)
    face(0x747565,u,.035,post,2.94,.88,0,-P/2)
    for(const b of [-1,1]){
      face(mosaic,u,.036,post+b*.505,3.12,.15,0,-P/2)
      if(fullBorder)face(mosaic,u+b*1.485,.037,post,.86,.15,P/2,-P/2)
    }
    if(fullBorder)face(mosaic,mid+a*3.55,.036,-8.23,7.02,.148,P/2,-P/2)
  }
}

// The short cross-arms share tall paired recesses. Keep the inscription
// and central portrait on the Landsting side only.
export function buildPairedWindows(geometry,timber,arcade,{mosaic},centre,wall){
  const {paint,face,surface,obj,box}=geometry
  const {edge,oak}=timber
  const {head,lime,fillet,panelOak}=arcade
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
    const u=centre+1.99*a,v=-12.386
    wall(centre+3.525*a,-12.272,.89)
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
