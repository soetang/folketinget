import {borsgade} from './waterfront-plan.js'

// Cut the street at the square boundaries before offsetting along z.
// The adjoining land uses these same vertices in reverse winding.
function end(x){
  const i=borsgade.findIndex(([u])=>u>=x)
  const [a,b]=borsgade[i-1],[c,d]=borsgade[i]
  return [x,b+(x-a)*(d-b)/(c-a)+5.2]
}

export const squareKerb=[end(-94),...borsgade.filter(([x])=>x>-94&&x<94)
  .map(([x,z])=>[x,z+5.2]),end(94)]

// © OpenStreetMap contributors (ODbL), palace frame. Frederik VII: node 2529850222.
export const frederikVII=[-.893,-119.64]

// Mapped trees on the canal side of Børsgade, nodes 10690212568–79.
// The 3D planting uses different stations to fit the simplified quays.
export const squareMapTrees=[
  [-109.41,-114.626],[-102.535,-117.58],[-95.505,-120.427],
  [-73.24,-129.798],[-66.453,-132.801],[-59.342,-135.648],
  [-38.708,-144.319],[-31.804,-147.031],[-24.929,-149.985],
  [-4.402,-158.552],[2.434,-161.569],[9.171,-164.433]
]
