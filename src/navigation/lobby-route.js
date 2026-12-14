// Side stair beside the bank. Centre bounds include the walker radius.
// Retain stair state until back on either flat apron.
// Lift car Y is relative to the original ground sill at world 2.43.
export const lowerSill=1.2,upperSill=6
export const halfRise=(upperSill-lowerSill)/2
export const toe=-58.5,going=.23,rises=14,rise=halfRise/rises
export const turn=toe+(rises-1)*going,landingEnd=-53.31

function lane(x,upper){
  return Math.abs(x-(upper?24.82:23.28))<=.35
}

export function lobbyEntry(x,z,upper){
  return z>=-59.3&&z<=toe&&lane(x,upper)
}

export function lobbyStairOpen(x,z){
  // Leave .26 m in front of the projecting sill at the court light.
  if(z< -59.5||z>landingEnd-.5)return false
  if(z>=turn+.32)return x>=22.93&&x<=25.17
  return lane(x,false)||lane(x,true)
}

export function lobbyExit(x,z){
  if(z< -59.3)return x>24.05?'upper':'ground'
}

// Ease across the nosings, including the first rise and the landing lip.
export function lobbyStairHeight(x,z){
  const i=(z-toe)/going,n=Math.floor(i+.5)
  const steps=Math.min(rises,Math.max(0,n+Math.min(1,Math.max(0,.5+(i-n)*1.25))))
  return x<24.05?2.43+lowerSill+rise*steps:8.43-rise*steps
}
