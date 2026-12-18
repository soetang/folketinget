// Palace metres, © OpenStreetMap contributors (ODbL). 379095029
// includes both sidewalks and cycle lanes, not the two control towers.
// The road axis (1694109, 1111604206) is not the deck bisector.
export const knippelsbro=[
  [317.446,-301.4],[317.076,-303.495],[316.616,-306.046],[315.093,-314.63],
  [312.965,-326.547],[312.595,-328.643],[326.57,-331.164],[332.074,-332.158],
  [334.188,-332.538],[437.362,-351.14],[437.706,-349.106],[439.894,-336.214],
  [441.419,-327.899],[441.821,-324.929],[441.971,-324.053],[338.646,-305.219],
  [336.336,-304.801],[331.48,-303.928],[328.66,-303.419]
]

export const crossing=[
  [308.954,-313.372],knippelsbro[3],[337.055,-318.789],[401.884,-330.49],
  [409.374,-331.811],[438.229,-335.933],knippelsbro[11]
]

// 107613122
export const westPier=[
  [357.913,-306.146],[351.464,-338.449],[350.661,-340.839],[349.03,-342.131],
  [347.134,-342.478],[345.264,-342.045],[343.864,-340.859],[342.852,-339.086],
  [342.721,-337.096],[348.409,-304.333],[348.82,-302.526],[349.543,-301.326],
  [351.153,-300.084],[353.458,-299.735],[355.626,-300.261],[357.212,-301.528],
  [357.892,-302.767],[358.315,-304.202]
]

// 107613123
export const eastPier=[
  [401.615,-311.86],[395.35,-346.769],[394.472,-349.208],[392.752,-349.868],
  [391.362,-349.994],[389.37,-349.535],[387.895,-348.03],[386.896,-346.399],
  [386.453,-344.378],[391.484,-311.478],[392.221,-309.684],[394.54,-308.412],
  [399.077,-308.667],[400.642,-309.859]
]

// 106463656
export const westTower=[
  [349.504,-339.354],[344.66,-338.623],[343.95,-338.242],[343.421,-337.648],
  [343.126,-336.902],[343.113,-336.102],[343.363,-335.341],[343.863,-334.719],
  [344.55,-334.306],[345.325,-334.151],[350.181,-334.88],[350.813,-335.304],
  [351.287,-335.897],[351.54,-336.617],[351.542,-337.38],[351.315,-338.095],
  [350.863,-338.709],[350.241,-339.141]
]

// 106463655
export const eastTower=[
  [392.859,-310.838],[393.315,-309.84],[393.88,-309.175],[394.666,-308.668],
  [399.767,-309.593],[401.037,-310.78],[401.401,-311.653],[401.148,-312.82],
  [400.569,-313.792],[399.653,-314.384],[398.695,-314.605],[394.165,-313.806],
  [393.476,-313.046],[392.893,-312.164]
]

// End cuts are skew, and the east one changes direction at the cycle
// exit. Keep the four traffic lanes and cycle lanes inside both walks.
// Cycleway 1111604205 reaches 9.80 m off axis. Allow 35 cm to the
// kerb; 10.15 is a design half-width, not half the structural width tag.
export const halfRoad=10.15
const start=crossing[1],finish=crossing.at(-1)
const dx=finish[0]-start[0],dz=finish[1]-start[1],length=Math.hypot(dx,dz)
const nx=-dz/length,nz=dx/length

export function across([x,z],d){
  return [x+nx*d,z+nz*d]
}

export function along([x,z],d){
  return [x+nz*d,z-nx*d]
}

function atEnd(p,d){
  if(d===0)return p
  const k=p===start?3:11
  const side=Math.sign(d)
  const next=p===start?k-side:k+side
  const a=knippelsbro[next]
  const b=knippelsbro[next+(next-k)]
  const station=q=>(q[0]-p[0])*nx+(q[1]-p[1])*nz
  const [u,v]=side*d>side*station(a)?[a,b]:[p,a]
  const t=(d-station(u))/(station(v)-station(u))
  return [u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])]
}

export function bridgeSection(p){
  const [x,z]=p
  const at=p===start||p===finish?d=>atEnd(p,d):d=>across(p,d)
  return {x,z,r:halfRoad,at}
}

export const bridgeLanes=crossing.slice(1).map(p=>{
  const {at,r}=bridgeSection(p)
  return [at(-r),at(r)]
})
export const bridgeSides=[
  knippelsbro.slice(5,10),
  [knippelsbro[0],...knippelsbro.slice(14).reverse()]
]
