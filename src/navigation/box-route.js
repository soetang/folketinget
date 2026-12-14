// World metres, camera centres. Enter from the lower lobby through entry;
// leave on reverse crossing of z=-60.40. Keep the approach state through
// the turn and upper landing. Hand off at z=-65.50 in either direction.
function lowerRun(x){return x>=22.92&&x<=23.64}
function upperRun(x){return x>=24.46&&x<=25.18}

export function entry(x,z){
  return lowerRun(x)&&z>=-60.40&&z<=-60
}

// Apply this exclusion to the existing lower liftLandingOpen. From the
// portrait door go via (24.82,-60.45), then (23.28,-60.45).
export function stairBlocksLobby(x,z){
  return x<24.46&&z> -60.30&&!entry(x,z)
}

export function approachOpen(x,z){
  if(entry(x,z))return true
  if(z< -65.5||z> -55.98)return false
  if(z<=-60.30)return x>=24&&x<=Math.min(25.60,24.81+(z+65.5)*.8)
  if(z>=-56.43)return x>=22.92&&x<=25.18
  return lowerRun(x)||upperRun(x)
}

// 14 rises per flight, 13 treads. Ease the eye across each nosing
// over .20 m, leaving the half landing and corridor level.
export function approachHeight(x,z){
  if(z<=-60.30)return x<24?8.43:13.42
  const i=(z+60)*4,n=Math.floor(i+.5)
  const steps=Math.min(14,Math.max(0,n+Math.min(1,Math.max(0,.5+(i-n)*1.25))))
  return x<24.05?8.43+steps*4.99/28:13.42-steps*4.99/28
}
// World-space centre bounds, already inset for a 24 cm body.
// Join the corridor at Z=-65.5. Turn on X=24.8 for either red run.
export function landingOpen(x,z){
 if(z> -65.5||z< -72.7||x<24||x>28.07)return false
 if(x<=24.81)return true
 if(x<25.77)return Math.abs(z+70)<=.32
 if(Math.abs(z+70)>2.01)return false
 return crossAisle(x,z)
}

function crossAisle(x,z){
 if(x<=26.22)return true
 // Contract to the .52 m tested strip before the sloping handrail.
 const axis=z< -70?-71.87:-68.13
 const halfWidth=Math.max(.02,.15-(x-26.22)*1.12)
 return Math.abs(z-axis)<=halfWidth+1e-10
}

// Actual support underfoot; interpolate the eye separately at nosings.
// At either Z=-71.87 or -68.13, stop at X=27.05 (rear) or 27.96
// (front) to select the two nearest seats. Return to this same aisle.
export function landingHeight(x,z){
 if(!landingOpen(x,z))return undefined
 if(x<26.06)return 13.42
 if(x<26.39)return 13.27
 if(x<27.25)return 13.12
 if(x<27.65)return 12.94
 return 12.76
}

export function boxOpen(x,z){
 return z< -65.5?landingOpen(x,z):approachOpen(x,z)
}

export function boxFloor(x,z){
 return z< -65.5?landingHeight(x,z):approachHeight(x,z)
}

// Return through the lower arch only, never through the floor above it.
export function leavingStair(x,z){
 return lowerRun(x)&&z< -60.4&&z> -60.55
}
