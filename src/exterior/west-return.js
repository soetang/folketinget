// Nominal masonry, metres. © OpenStreetMap contributors (ODbL).
// 381626313 shares the short end of 381626317; 381626314 projects
// through the mansard. The flat loggia starts at the rear corner.
export const gallery=[[-69.866,23.343],[-57.697,23.745],[-58.121,35.88],[-70.299,35.472]]
export const wing=[[-85.547,20.151],[-83.849,20.168],[-72.703,20.532],[-69.674,20.787],
  gallery[0],gallery[3],[-85.626,35.796]]
export const gable=[[-83.85,18.506],[-72.782,18.437],[-72.662,31.926],[-83.806,31.99]]
export const loggia=[-66.683,35.597]
export const galleryStart=gallery[1][1],galleryEnd=gallery[2][1]

// The same edge cuts the sett field and terminates the flag diamonds.
// Close the trace on the rectified long walls, inside their feet.
export function westFlags({left,right,rear}){
  return [[left,rear],[left,20.025],[-98.623,20.025],[-91.139,20.212],
    wing[0],wing[1],gable[0],gable[1],wing[2],wing[3],gallery[0],[right,galleryStart],[right,rear]]
}
