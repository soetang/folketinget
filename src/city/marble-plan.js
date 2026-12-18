// Palace metres, © OpenStreetMap contributors (ODbL): 379074390,
// 4373498, 25993100, 1881463 and the two walls 610202874/875.
// The structural slab continues beyond the abutments into both streets.
export const island=205.88,city=230.91,mid=(island+city)/2
export const bay=(city-island)/3,run=city-island-4
export const footprint=[[-8.049,204.822],[-.408,204.623],[8.426,204.423],
  [7.884,232.941],[-.565,233.12],[-8.713,233.283]]
export const barriers=[
  [[-11.401,200.674],[-11.533,205.868]],
  [[11.379,200.503],[11.376,205.683]]
]

function station([a,b],[c,d],z){
  return a+(c-a)*(z-b)/(d-b)
}

export function crown(z){
  if(z<186.236)return station([-.262,177.745],[-.309,186.236],z)
  if(z<204.623)return station([-.309,186.236],footprint[1],z)
  if(z>233.12)return station(footprint[4],[-.609,240.086],z)
  return station(footprint[1],footprint[4],z)
}

export function edge(s,z){
  return s<0?station(footprint[0],footprint[5],z):station(footprint[2],footprint[3],z)
}

export function railX(s,z){
  return edge(s,Math.min(city-2,Math.max(island+2,z)))-s*.48
}

export function landing(s,end){
  const bank=end<0?island:city,turn=bank-end*2
  const centre=railX(s,turn)+s*2
  const outer=end<0?barriers[(s+1)/2][1][0]:s*14
  return {bank,turn,centre,outer,width:Math.abs(outer-centre)}
}

// Allow .345 m beyond the projecting .435 m plinth, including the
// small skew of the straight runs and the chord error of the turns.
export function onBridge(x,z){
  if(z>241||Math.abs(x)>14)return false
  if(z<island-1)return z<200.5||Math.abs(x)<11
  const s=x<0?-1:1,bend=Math.max(0,Math.abs(z-mid)-run/2)
  if(bend>=2.79)return z>mid||Math.abs(x)<11
  return s*(x-railX(s,z))<=2-Math.sqrt(2.79**2-bend**2)
}

export function rampEnd(s,x){
  const u=Math.max(0,s*(landing(s,-1).centre-x))
  return island+2-Math.sqrt(Math.max(0,4.025**2-u*u))
}

export function flagHeight(x,z){
  const s=x<0?-1:1
  return sideHeight(s,x,z)
}

function sideHeight(s,x,z){
  const rear=s<0?200.67:200.5
  if(z>=rear&&Math.abs(x-(s<0?-7.8:7.43))<=1.86&&z<rampEnd(s,x))
    return .18-(.18-.0765)*(z-rear)/(rampEnd(s,x)-rear)
  const stone=walkHeight(s,x,z)
  if(stone)return stone
  if(z>236.886)return 0
  return s*(roadEdge(s,z)-x)>=0?.012:0
}

function walkHeight(s,x,z){
  const bend=Math.max(0,Math.abs(z-mid)-run/2)
  const dx=s*(x-railX(s,z))-2
  if(dx>=0&&z>=city+2&&z<=city+2.8)return z<city+2.49?.061:.038
  const radius=Math.hypot(Math.min(dx,0),bend)
  return radius>=2.1&&radius<=4.025?.0765:0
}

export function roadEdge(s,z){
  const t=Math.max(0,Math.abs(z-mid)-run/2)
  const flare=railX(s,z)+s*(2-Math.sqrt(16-Math.min(4,t)**2)+.08)
  const a=s<0?200.67:200.5,b=z<mid?island-2:city+2
  const f=z<mid?(z-a)/(b-a):(236.886-z)/(236.886-b)
  const road=crown(z)+s*3.8
  return road+(flare-road)*Math.min(1,Math.max(0,f))
}
