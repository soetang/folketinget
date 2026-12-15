import * as T from 'three'

// Keep the selectable seats at ±1.19 and the centre route through the
// middle bay. The wider break on either side lines up with a plaster pier.
export const galleryPlaces=[1.19,1.77,2.35,...Array.from({length:11},(_,i)=>3.71+i*.56)]

export function occupied(side,row,i){
 return i>=2&&(row*19+i*7+side*3)%11<4
}

// A short upholstered back with rounded shoulders for the compressed lower tier.
export function galleryBack(){
 const pad=new T.Shape()
 pad.moveTo(-.25,0);pad.lineTo(-.25,.36)
 pad.quadraticCurveTo(-.25,.423,-.17,.423)
 pad.quadraticCurveTo(0,.448,.17,.423)
 pad.quadraticCurveTo(.25,.423,.25,.36)
 pad.lineTo(.25,0);pad.closePath()
 return new T.ExtrudeGeometry(pad,{depth:.081,bevelEnabled:false,curveSegments:2})
}
