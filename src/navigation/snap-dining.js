// Fitted to the four pier axes on the historical ground plan. The pads
// include the chair backs and body allowance, not just the table tops.
export const snapWindows=[35,39.7,44.6]
export const diningTables=[
 ...snapWindows.map(x=>[x,38.85,0,4,true]),
 ...[33.99,45.41].flatMap(x=>[25.5,29.3,33.1,36.3].map(z=>[x,z,Math.PI/2,6])),
 ...[37.45,42].map(x=>[x,25,0,4]),
 ...[38.28,41.02].map(x=>[x,31.2,Math.PI/2,6])
]
const pads=diningTables.map(([x,z,a,n,round])=>{
 const w=round?1.23:n===6?1.31:1.01,d=round?1.23:1.18
 return [x,z,a?d:w,a?w:d]
})
function nearRail(u,v){
 // Include the projecting brass light brackets on all four piers.
 if(Math.abs(u-2.45)<.62&&Math.abs(v-2.7)<.31)return true
 if(u>3.03||v>3.28)return false
 if(u>1.87&&v>2.12)return true
 if(Math.abs(u-2.45)<.32)return true
 return u>.62&&Math.abs(v-2.7)<.32
}
export function diningOpen(x,z){
 if(z<23.62)return Math.abs(x-39.8)<1.44
 if(x<32.8||x>46.6||z>38.38)return false
 if(nearRail(Math.abs(x-39.65),Math.abs(z-31.2)))return false
 return !pads.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
export function diningFloor(x,z){
 if(Math.abs(x-39.65)>2.45)return 3.63
 return 3.63-.3*Math.min(1,Math.max(0,(2.7-Math.abs(z-31.2))/.64))
}