// First-floor registration in model metres. The room sequence follows the
// museum visit. Rectangles approximate the outlines on drawing 94618601.
// Only the two book rooms project past the three-bay Princess wing.
// Keep the two existing connections at the landing and Princess ends.
export const bookRooms={
 inner:-31.6,court:-18.9,start:9.3,partition:15.4,end:26.8,
 entrance:-28.35,exit:-28.95,windows:[17.65,22.85],returnWindow:-23.5
}
const {inner,court,start,partition,end,entrance,exit}=bookRooms
// The two plaster faces of the hall partition are nearly a metre apart.
// Allow .12 m each side for the shell, leaving 4.60 m clear in the gallery.
export const danske={outer:-51.32,inner:-46.48,windows:[-63.45,-59.3,-55,-50.85,-46.65,-42.4,-38.2,-34,-29.75]}
export const galleryAxis=(danske.outer+danske.inner)/2
export const royalRooms=[
 ['throne','Tronsalen',-8,8,-77.7,-65.4,8.9,0xdbc397],
 ['christian','Christian 9.s Gemak',-18.8,-8,-77.7,-65.4,6.6,0xcdbfa8],
 ['peace','Fredensborgsalen',-26.7,-18.8,-77.7,-65.4,6.6,0xc6beb0],
 ['frederik','Frederik 6.s Gemak',-31.6,-26.7,-77.7,-65.4,6.6,0xe1d6c6],
 ['velvet','Fløjlsgemakket',-45.6,-31.6,-77.7,-65.4,7.2,0xe3d5bf],
 ['corner','Hjørnegemakket',-53.8,-45.6,-77.7,-65.4,6.6,0xb3a384],
 ['towerGallery','Tårngalleriet',-14,8,-65.4,-60.4,6.6,0xb6b295],
 ['tower','Tårnsalen',-6,6,-60.4,-49.4,7.6,0x777971],
 ['return','Galleriet ved Kongetrappen',-31.6,-14,-65.4,-60.4,6.6,0xe0d5c1],
 ['hall','Riddersalen',-45.6,-31.6,-65.4,-25.4,10,0xddd2bb],
 ['danish','Danske Galleri',danske.outer,danske.inner,-65.4,-25.4,6.6,0xd3c0a1],
 ['swedish','Svenske Galleri',-53.8,-31.6,-25.4,-20.4,6.6,0xb8a489],
 ['green','Grønne Sal',-44.5,-31.6,-20.4,-8.4,6.6,0xe9dec7],
 ['table','Taffelsalen',-53.8,-44.5,-20.4,4.6,6.6,0xe0d5c7],
 ['abildgaard','Abildgaardsalen',-44.5,-31.6,-8.4,7,6.6,0xeee2ca],
 ['queen','Dronningetrappen',-44.5,-31.6,7,19,6.6,0xe2d2b7],
 ['books','Bogforværelset',inner,court,start,partition,5.6,0xe9decc],
 ['library','Kongens Håndbibliotek',inner,court,partition,end,5.6,0xe9decc],
 ['princess','Prinsessegemakket',-31.6,-26.3,26.8,40.5,5.6,0xeee4d3],
 ['alexander','Alexandersalen',-45.6,-31.6,19,40.5,6.9,0xe1d4b8],
 // The fitted visitor room (guide pp.19,54–55), not the entire
 // historical Sølvkammer. Keep the Alexander threshold on its axis.
 ['flora','Flora Danica-gemakket',-53.8,-45.6,29,35,4.2,0xe7dfd1]
].map(([id,name,x0,x1,z0,z1,h,wall])=>({id,name,x0,x1,z0,z1,h,wall}))

// Door centre in world X,Z and clear width. The gallery parallel to
// Riddersalen is shown in its historical relationship to Hjørnegemakket.
export const royalDoors=[
 [0,-65.4,3],[0,-60.4,3],[-8,-71,2.4],[-18.8,-71,2.4],[-26.7,-71,2.4],
 [-31.6,-71,2.4],[-45.6,-71,2.4],[galleryAxis,-65.4,2.4],[-38.6,-65.4,2.8],
 [-14,-62.9,2.2],[-31.6,-62.9,2.4],[-20,-60.4,2.4],
 [-38.6,-25.4,2.8],[-38.6,-20.4,2.8],[-44.5,-15,2.4],[-38.6,-8.4,2.4],
 [-44.5,.4,2.4],[-38.6,7,2.6],[-31.6,11.65,2.1],[entrance,partition,2.1],
 [exit,end,2.1],[-31.6,32,2.1],[-38.6,19,2.6],[-45.6,32,2.1]
]
export const royalFloor=8.43

export function doorAlongZ(x,z){
 return royalRooms.some(r=>(x===r.x0||x===r.x1)&&z>r.z0&&z<r.z1)
}
