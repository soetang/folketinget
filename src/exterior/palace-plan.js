// Shared nominal wall faces in metres. Slot square origin: centre of Kongeporten.
// © OpenStreetMap contributors (ODbL), 25992657, 381945167–170.
// Keep the two existing indoor stair landings; only the outer portals move.
export const outerW=-57.85,outerE=57.6,innerW=-34.73,innerE=34.21
export const entryZ=-17.36,royalZ=-22.39,courtZ=-51.41,towerZ=-44.16,towerHalf=9.05
export const foyerTie={x:54.5,z:-18.5},guardTie={x:-54.5,z:-24.5}
const ranges=[
 {outer:outerW,inner:innerW,waist:-19.53,shoulder:-28.04,start:8,end:26.73,rear:42.82},
 {outer:outerE,inner:innerE,waist:19.24,shoulder:28.7,start:7.77,end:26.46,rear:42.63}
]
export const range=k=>ranges[k<0?0:1]

// The nine window bays include four chord faces and the short corner return.
const front=[
 [[7.5,-78.5],[33.89,-78.5],[39.05,-80.27],[43.23,-80.76],[46.87,-80.37],[52.56,-78.5],[-outerW,-78.5]],
 [[7.5,-78.5],[34.42,-78.5],[39.55,-80.27],[43.86,-80.46],[48.85,-79.74],[52.54,-78.5],[outerE,-78.5]]
]
export const frontage=k=>front[k<0?0:1]
export function frontAt(x){
 const u=Math.abs(x),points=frontage(x)
 for(let i=1;i<points.length;i++){
  const [a,z]=points[i-1],[b,v]=points[i]
  if(u>=a&&u<=b)return z+(v-z)*(u-a)/(b-a)
 }
 return -78.5
}

export function linkAxis(x,tie,wall,axis){
 const along=Math.max(0,Math.min(1,(x-tie.x)/(wall-tie.x)))
 return tie.z+(axis-tie.z)*along
}
export const foyerAxis=x=>linkAxis(x,foyerTie,outerE,entryZ)
export const guardAxis=x=>linkAxis(x,guardTie,outerW,royalZ)
