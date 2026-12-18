// Palace-frame wall faces, simplified from ways 25521086 and 381609605
// (© OpenStreetMap contributors, ODbL). The rear faces the museum lane.
export const chapel={west:-127,east:-98.4,front:-78.5,rear:-16.4,portico:14.46}

export function inChapel(x,z){
  const {west,east,front,rear,portico}=chapel
  if(z<front)return z>=front-4.5&&Math.abs(x-(west+east)/2)<=portico/2
  return x>=west&&x<=east&&z<=rear
}
