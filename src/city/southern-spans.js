// Fixed palace frame, metres. © OpenStreetMap contributors (ODbL).
// 379074384 flares towards the city on one side only. Keep both
// abutment lines independent of the waterline and the carriageway.
export const storm=[
  [-106.661,234.462],[-107.353,207.919],[-95.376,208.002],[-88.296,207.831],
  [-83.51,207.722],[-83.547,226.157],[-81.295,228.561],[-80.42,233.918],
  [-87.095,234.058],[-93.419,234.186]
]
export const prinsens=[
  [85.08,230.472],[84.771,203.621],[91.669,203.527],[97.206,203.446],
  [97.515,230.296],[91.367,230.38]
]
export const stormSides=[[storm[1],storm[0]],storm.slice(4,8)]
export const prinsensSides=[[prinsens[1],prinsens[0]],prinsens.slice(3,5)]

// Meet the existing Tøjhusgade asphalt exactly at its southern cut.
// 4373497, 25993105, 1881466 and 8122869 (Ny Kongensgade).
export const eastRoad=[
  [92.1,192],[91.528,196.375],[91.676,202.469],prinsens[2],prinsens[5],
  [91.357,231.093],[91.289,239.945],[91.497,315]
]
export const eastQuay=[[85.08,239.95],eastRoad[6],[96.455,239.804],[150.582,238.301],[175,237.657]]
// Frederiksholms Kanal crosses Nybrogade, then becomes Rådhusstræde
// at Vandkunsten. Continue through Nytorv to the turn at Gammeltorv.
// OSM 1794685, 1880941, 654333412, 1512531702, 38507726, 497229910.
export const westQuay=[
  [-482.258,241.415],[-464.201,239.797],[-435.13,238.173],[-434.495,238.134],
  [-425.945,237.818],[-420.514,237.616],[-418.792,237.596],[-363.427,237.132],
  [-345.575,237.105],[-331.688,235.665],[-328.312,235.402],[-322.477,234.839],
  [-299.857,235.822],[-248.563,241.912],[-194.962,248.658],[-181.534,247.252],
  [-135.057,243.171],[-110.084,242.273],[-107.765,242.189],[-92.862,241.66],
  [-83.015,241.492],[-80,241.44]
]
export const islandQuay=[eastRoad[1],[161.028,194.99],[175,194.711]]

export function edgeAt(path,z){
  for(let i=1;i<path.length;i++){
    const [x,v]=path[i],[u,b]=path[i-1]
    if(z<=v)return u+(x-u)*Math.max(0,z-b)/(v-b)
  }
  return path.at(-1)[0]
}

const [west,east]=stormSides
const [[a,b],[u,v]]=east.slice(1,3)
const invert=path=>path.map(([x,z])=>[z,x])
const quay=invert(westQuay)
export const westQuayZ=x=>edgeAt(quay,x)
const near=invert(storm.slice(1,5)),far=invert([storm[0],...storm.slice(7).reverse()])

export function stormPlace(x,z){
  if(z>=edgeAt(far,x))return 'Stormgade'
  if(z>=edgeAt(near,x))return 'Stormbroen'
}

// Half the coping, setback to its axis and .345 m shoulder. Test the
// slant section at right angles as well as the two straighter lengths.
export function onStormbroen(x,z){
  if(z>242||x<edgeAt(west,z)+.84||x>edgeAt(east,z)-.84)return false
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return (x-a-t*dx)**2+(z-b-t*dz)**2>=.84**2
}
