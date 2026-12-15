// The visitor entrance is fitted to bay 14 from the May 2025 access
// survey. The inside axes follow Thurah, Den Danske Vitruvius I, tab. X.
export const stable={gate:132.54,near:67.6,far:135.08,aisle:71.95,partition:100.88,passage:1.6}
export const stableStop=['De Kongelige Stalde',stable.aisle,stable.gate,0,-.045]

export function onStableWalk(x,z){
 if(x<52.9||x>77.84||z<72.45||z>134.46)return false
 const d=Math.abs(z-stable.gate)
 if(x<58.25)return d<=1.74
 if(x<65.4)return d<=1.11
 if(z>=130.85)return true
 return Math.abs(x-stable.aisle)<(Math.abs(z-stable.partition)<.6?stable.passage/2-.31:2.22)
}

export function stableMap(){
 const {gate,near,far,aisle}=stable
 return `<path fill="#f3e6cb" stroke="#99765f" d="M65 ${near}H78.6V${far}H65Z"/>
   <path fill="none" stroke="#fffaf0" stroke-width="2.6" d="M50 ${gate}H${aisle}V${near+4}"/>`
}
