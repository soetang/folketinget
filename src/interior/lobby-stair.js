import {lowerSill,halfRise,toe,turn,landingEnd,rises,rise,going} from '../navigation/lobby-route.js'

const landing=.03+lowerSill+halfRise

// Ground scene, local Y. The parallel flights and court light follow
// 94618610/09. Counts and offset from the upper turn are fitted: the
// upper mouth must clear the passage from Gennemgangsværelset.
export function buildLobbyStair(geometry,timber){
  const {box}=geometry,{white,walnut}=timber
  const oak=timber.panelFinish(0xc69b67,.46)
  const end=landingEnd
  const wall=(x,w,a,b,y,h)=>box(white,x,y+h/2,(a+b)/2,w,h,b-a)
  for(const x of [22.45,25.65])wall(x,.12,toe,end,0,6)
  wall(24.05,.12,toe,turn,0,6)
  wall(24.05,3.32,end,end+.14,0,6)
  // The return rises through the first floor under the upper return.
  // Stop its raised soffit at the underside of the upper court wall.
  wall(23.25,1.48,toe,-55.48,5.91,.09)
  wall(24.05,3.08,-55.48,end,5.98,.02)
  wall(24.82,1.48,toe,-55.48,8.18,.07)
  wall(24.05,.12,-56.75,-55.48,6,2.25)
  wall(23.25,1.48,toe-.08,toe,4.54,1.37)
  wall(24.82,1.48,toe,toe+.07,8.25,.63)
  wall(24.99,1.88,toe-.11,toe,5.84,.16)
  box(oak,24.05,landing/2,(turn+end)/2,3.08,landing,end-turn)
  box(walnut,23.28,landing-.016,turn,1.48,.032,.042)
  for(const side of [-1,1])flight(geometry,timber,oak,side)
  courtLight(geometry,timber,end)
}

function flight({box,cyl},{walnut,brass},oak,side){
  const x=24.05+.77*side
  const run=turn-toe,angle=side*Math.atan(rise/going)
  const height=i=>landing+side*(rises-1-i)*rise
  for(let i=0;i<rises-1;i++){
    const z=toe+(i+.5)*going,y=height(i)
    box(oak,x,y/2,z,1.48,y,going)
    box(walnut,x,y-.016,z+side*going/2,1.48,.034,.042)
  }
  for(const a of [-1,1]){
    // The outer wall is 60 mm farther from the rail than the spine.
    const rail=x+a*.634,arm=a===side?.144:.115
    box(walnut,rail,height((rises-2)/2)+.9,toe+run/2,.078,.073,run/Math.cos(angle),0,angle)
    for(let i=0;i<rises-1;i+=3){
      const z=toe+(i+.5)*going,y=height(i)+.9
      cyl(brass,rail,y-.1,z,.016,.16)
      box(brass,rail+a*arm/2,y-.17,z,arm,.033,.036)
    }
  }
}

function courtLight({box},{white,glow,brass},end){
  for(const side of [-1,1]){
    const x=24.05+side*.47
    box(glow,x,4.87,end-.02,.9,1.7,.04)
    box(white,x,4.87,end-.06,.032,1.7,.06)
    box(white,24.05+side*.94,4.87,end-.06,.08,1.81,.1)
    box(brass,24.05+side*1.435,4.84,end-.075,.15,.28,.15)
    box(glow,24.05+side*1.435,4.86,end-.165,.12,.19,.05)
  }
  box(white,24.05,4.87,end-.06,.075,1.81,.1)
  for(let i=0;i<=4;i++)box(white,24.05,4.02+i*.425,end-.061,1.88,.055,.092)
  box(white,24.05,3.96,end-.12,2.04,.08,.24)
}
