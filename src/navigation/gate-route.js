// Short overlap across the flat sill for substeps in either direction.
export function gateSill(x,z){
 return x>=16.08&&x<=16.28&&Math.abs(z+59)<.55
}

// World metres. The exterior stair still owns the approach up to x=16.18.
export function gateOpen(x,z){
 if(x<16.18||x>18.5)return false
 if(x<=17.42&&Math.abs(z+59)<.55)return true
 if(x>17.21)return Math.abs(z+63.1)<.5
 return x>=16.81&&z<=-59&&z>=-63.6
}

// Three fitted rises from the documented gate landing towards the bank.
export function gateHeight(x,z){
 if(x>17.42)return 3.63
 return 3.23+.4*Math.min(1,Math.max(0,(-z-60.6)/.96))
}
