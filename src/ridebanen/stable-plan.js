// The visitor entrance is fitted to bay 14 from the May 2025 access
// survey. The inside axes follow Thurah, Den Danske Vitruvius I, tab. X.
export const stable={gate:132.54,near:67.6,far:135.08,aisle:71.95,partition:100.88,passage:1.6}
// Match the Tøjhusgade street face; the aisle, stalls and coaches share
// one local frame. Only the lined passage across the wall gets longer.
export const stableShift=5.21
export const stableStop=['De Kongelige Stalde',stable.aisle+stableShift,stable.gate,0,-.045]

export function onStableWalk(x,z){
 if(x<52.9||x>77.84+stableShift||z<72.45||z>134.46)return false
 const d=Math.abs(z-stable.gate)
 if(x<60.15)return d<=1.74
 if(x<65.4+stableShift)return d<=1.11
 if(z>=130.85)return true
 return Math.abs(x-stableShift-stable.aisle)<(Math.abs(z-stable.partition)<.6?stable.passage/2-.31:2.22)
}

export function stableMap(){
 const {gate,near,far,aisle}=stable
 return `<path fill="#f3e6cb" stroke="#99765f" d="M70.21 ${near}H83.81V${far}H70.21Z"/>
   <path fill="none" stroke="#fffaf0" stroke-width="2.6" d="M50 ${gate}H${aisle+stableShift}V${near+4}"/>`
}
