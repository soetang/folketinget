// 610202873 crosses the three intermediate piers from (92.34,29.32)
// to (67.76,28.72). The clear band is a modelling allowance around that
// centreline, not a surveyed width. Keep both end passages at grade.
export const crossFront=28.1,crossBack=30.35
export function onCrossWalk(x,z,inset=0){
  return z>=crossFront+inset&&z<=crossBack-inset&&x>=67.6&&x<=92.3
}
export function rearGalleryOpen(x,z){
  if(x<=57.6||z<27.15||z>37.24)return true
  if(onCrossWalk(x,z,.34))return true
  const bay=Math.round((x-61.9)/7.6)
  // Keep 30 cm clear of the low bay's projecting plinth (x=67.236).
  if(bay===1&&x<69.5)return x>67.54
  return bay>=0&&bay<5&&Math.abs(x-(61.9+7.6*bay))<1.9
}
