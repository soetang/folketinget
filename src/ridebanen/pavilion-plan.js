// Fixed palace frame, metres. Positive widths run outwards on each bank.
// © OpenStreetMap contributors (ODbL): 25992657, 381447996–381448001,
// 610202873/876. The return slab begins at the end of the swept landing.
export const eastPavilion={
  side:1,turn:36.52,start:177.271,landing:180.485,back:40.607,wall:40.641,wallEnd:40.661,wallZ:195.555,
  corner:36.518,front:185.364,inner:13.525,end:185.474,
  exit:[13.0765,188.3663],elbow:[38.989,187.408],
  neck:[[13.787,191.865],[13.723,192.827],[13.278,193.618],[12.714,193.958],
    [11.771,194.106],[10.522,194.214]],
  axis:7.43,road:4.233,gate:194.25,rear:200.5,barrier:11.379,
  join:195.541,arris:41.717,outer:41.758,
  hip:[[14.67,190.271],[40.1,189.937],[40.323,199.591],[14.609,199.667]]
}
export const westPavilion={
  side:-1,turn:37.559,start:177.415,landing:180.636,back:41.016,wall:41.298,wallEnd:41.444,wallZ:195.898,
  corner:37.517,front:185.829,inner:13.889,end:186.152,
  exit:[-12.9091,188.0423],elbow:[-39.785,188.132],
  neck:[[13.767,193.314],[13.554,193.826],[13.214,194.203],[12.812,194.462],
    [12.281,194.543],[11.034,194.561]],
  axis:7.8,road:4.565,gate:194.59,rear:200.67,barrier:11.401,
  join:196.068,arris:42.653,outer:42.728,
  hip:[[15.121,190.074],[40.301,190.719],[40.475,199.818],[14.773,199.884]]
}
export const pavilions=[westPavilion,eastPavilion]
export const gateRadius=1.86
export function courtFace(p,u){
  return p.end+(p.front-p.end)*(u-p.inner)/(p.corner-p.inner)
}

// Raised loggia and two independent through vaults. Stonework and its
// projecting feet use the same obstacle list as the adjoining arcade.
function inLoggia(p,u,z){
  if(u>p.back||z>p.hip[0][1])return false
  if(u>=p.corner-.23)return true
  return u>=Math.abs(p.exit[0])-.8&&z>=184
}
export function onPavilionWalk(x,z){
  const u=Math.abs(x),p=x<0?westPavilion:eastPavilion
  if(z<=p.landing||z>p.rear)return false
  if(z>=p.gate&&Math.abs(u-p.axis)<=gateRadius)return true
  return inLoggia(p,u,z)
}

function lip(d){return .18*Math.min(1,Math.max(0,(d+.23)/.46))}

export function pavilionHeight(x,z){
  const u=Math.abs(x),p=x<0?westPavilion:eastPavilion
  if(z<p.start||z>p.rear)return
  // The first mouth crosses the swept slab before the landing seam.
  if(z<=p.landing)return Math.abs(u-p.turn)<=.23?lip(u-p.turn):undefined
  if(Math.abs(u-p.axis)<=gateRadius&&z>=p.gate-.23)return lip(z-p.gate)
  return loggiaHeight(p,u,z)
}

function loggiaHeight(p,u,z){
  if(u>p.back||z>p.hip[0][1])return
  const side=u-p.corner,front=z-courtFace(p,u)
  const inset=Math.max(side,Math.min(front,u-Math.abs(p.exit[0])+.5))
  if(inset>=-.23)return lip(inset)
}
