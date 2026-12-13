import * as T from 'three'

// Side 1: u runs towards the dais, v into the chamber. Stop every layer
// of the generic wall at the underside of the gallery's lower rail.
export function royalLining(box,m,u,y,v,w,h,d){
 const bottom=Math.max(2.83,y-h/2),top=y+h/2
 if(top<=bottom)return
 const left=u-w/2,right=u+w/2
 function strip(l,r,b,t){
  if(r>l&&t>b)box(m,v-13,(b+t)/2,3-(l+r)/2,r-l,t-b,d,Math.PI/2)
 }
 // Keep the existing opening around the stepped royal seating above.
 if(top<=4.3||bottom>=8.2||left>=2.5||right<=-2.5){
  strip(left,right,bottom,top)
  return
 }
 strip(left,right,bottom,4.3)
 strip(left,right,8.2,top)
 const low=Math.max(bottom,4.3),high=Math.min(top,8.2)
 strip(left,-2.5,low,high)
 strip(2.5,right,low,high)
}

// X31-plaster-public and R-audience3: shadowed horizontal divisions,
// pale panels at the rear-gallery end and reflected light at the dais end.
// Suggest the far joinery on one closed lining, not another passage.
function farLining(c){
 const fill=(color,x,y,w,h)=>{
  c.fillStyle=color
  c.fillRect(x,y,w,h)
 }
 fill('#392820',0,0,1024,256)
 fill('#221c19',0,0,1024,58)
 fill('#764c32',0,60,1024,7)
 for(const x of [278,344,410,548,614,680,828]){
  fill('#261c17',x,73,58,140)
  fill('#63302a',x,75,58,36)
  for(let y=116;y<210;y+=12)fill('#735039',x,y,58,3)
 }
 for(const x of [189,226])fill('#978f86',x,80,30,99)
 for(const x of [474,512]){
  fill('#231e1a',x,73,34,101)
  fill('#766150',x+3,75,28,21)
 }
 const shade=c.createLinearGradient(0,0,0,256)
 shade.addColorStop(0,'#090704e6')
 shade.addColorStop(.58,'#100d090d')
 shade.addColorStop(1,'#0c090640')
 fill(shade,0,0,1024,256)
 const wash=c.createLinearGradient(0,132,0,256)
 wash.addColorStop(0,'#a5bac100')
 wash.addColorStop(1,'#a5bac158')
 fill(wash,747,132,72,124)
}

function pier(rail,{oak,edge,walnut},u,w){
 rail(walnut,u,1.355,-.426,w,2.71,2.188)
 rail(oak,u,1.355,.705,w,2.71,.074)
 for(const y of [.66,1.46,2.26]){
  rail(walnut,u,y,.748,w-.161,.735,.02)
  rail(oak,u,y,.761,w-.224,.666,.026)
 }
 for(const y of [.21,1.06,1.86,2.66])rail(edge,u,y,.757,w-.024,.063,.093)
}

export function buildRoyalBays(rail,paint,finish){
 const {oak,edge,walnut}=finish
 // Bound the pocket inside the depth of the royal stair enclosure.
 const lining=new T.MeshStandardMaterial({map:paint(1024,256,farLining),roughness:1})
 rail(lining,0,1.355,-1.56,16,2.71,.08)
 rail(0x302018,0,2.77,-.44,16,.12,2.16)
 rail(oak,0,2.77,.7,16,.12,.12)
 rail(edge,0,2.721,.786,16,.043,.088)
 rail(0x48433c,0,-.025,-.76,16,.05,1.52)
 // Align the square piers with the two clock jambs. Clear spans are
 // 3.68 / 2.62 / 3.68 m; the fronts stop short of the walking perimeter.
 for(const s of [-1,1]){
  pier(rail,finish,s*1.76,.9)
  pier(rail,finish,s*6.945,2.11)
  for(const u of [1.345,2.175,5.925])rail(edge,s*u,1.35,.783,.07,2.7,.082)
  rail(walnut,s*6.945,1.45,.793,.57,.72,.034)
  rail(0x302018,s*6.945,1.45,.815,.436,.466,.02)
 }
}