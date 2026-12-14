import {MathUtils} from 'three'

const {smoothstep:smooth,lerp}=MathUtils

// Pick a planted phase independently for each leg, including the added
// hoof rings. The stretched gallop key has both right feet off the sand.
function leg(x,y,z){
 if(y<55)return z>0?Number(z<80):2+Number(z< -140)
 return (z<0?2:0)+Number(x<0)
}

export function planted(frames,horn){
 const rest=frames[0].slice()
 const keys=[3,0,14,11].map(k=>frames[k])
 const feet=keys.map((key,i)=>{
  let low=Infinity
  for(let j=horn[i];j<horn[i]+8;j++)low=Math.min(low,key[j*3+1])
  return low
 })
 for(let j=0;j<rest.length;j+=3){
  const x=rest[j],y=rest[j+1],z=rest[j+2]
  if(y>=95)continue
  const i=leg(x,y,z),key=keys[i]
  const weight=(1-smooth(y,66,95))*smooth(Math.abs(z),18,45)
  const toe=1-smooth(key[j+1],10,77)
  rest[j]=lerp(x,key[j]+[7,-5,9,-6][i]*toe,weight)
  rest[j+1]=lerp(y,key[j+1]-feet[i]*toe,weight)
  rest[j+2]=lerp(z,key[j+2]+[9,-7,15,-9][i]*toe,weight)
 }
 return rest
}

// Flex at the shoulder and counter-rotate at the poll. The entire muzzle,
// ears and eye details stay rigid, even at the bottom of the reach.
export function reach(rest,bend,nod){
 const pose=rest.slice()
 let lip=Infinity
 for(let j=0;j<pose.length;j+=3){
  const y=rest[j+1],z=rest[j+2]
  if(z< -105&&y>96){
   // Turn the switch down from the dock, carrying each lock's
   // cross-section around the bend instead of shearing the tips.
   const d=-z-105,h=y-136,angle=1.28*smooth(d,0,26)
   pose[j+1]=136+h*Math.cos(angle)-d*smooth(d,0,18)*1.09
   pose[j+2]=-105-15*Math.tanh(d/15)-.12*d-h*Math.sin(angle)
  }
  if(z<10||y<85)continue
  const w=smooth(z+.45*(y-120),12,82)*smooth(y,85,110)
  const angle=bend*w
  const turn=nod*smooth(z,63,97)*smooth(y,96,117)
  const h=y-161,d=z-102
  const rise=36+h*Math.cos(turn)-d*Math.sin(turn)
  const run=74+d*Math.cos(turn)+h*Math.sin(turn)
  pose[j+1]=125+rise*Math.cos(angle)-run*Math.sin(angle)
  pose[j+2]=28+run*Math.cos(angle)+rise*Math.sin(angle)
  if(z>110&&y>110)lip=Math.min(lip,pose[j+1])
 }
 return {pose,lip}
}

export function drinkingPose(frames,horn){
 const {pose,lip}=reach(planted(frames,horn),.97,-.64)
 const weights=new Float32Array(pose.length/3)
 for(let j=0;j<pose.length;j+=3){
  const y=frames[0][j+1],z=frames[0][j+2]
  weights[j/3]=smooth(z,20,91)*smooth(y,86,111)
 }
 return function drink(out,t,i,scale){
  // Take several sips at water level before a brief, uneven pause.
  const phase=t*(i?.69:.58)+i*2.7
  const pause=smooth(Math.cos(phase+.17*Math.sin(phase*2)),.54,.99)
  const sip=.003*Math.sin(t*5+i)*Math.cos(phase)
  const lift=(.406-.018-.006+sip+.115*pause)/scale-lip
  const turn=1.5*Math.sin(phase*1.6)+.65*Math.sin(phase*3)
  for(let j=0;j<pose.length;j+=3){
   const w=weights[j/3]
   out[j]=pose[j]+w*turn
   out[j+1]=pose[j+1]+w*lift
   out[j+2]=pose[j+2]-w*pause*2
  }
 }
}