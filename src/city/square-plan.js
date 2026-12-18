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
