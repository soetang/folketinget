// Two invented Danish coastal studies for the Skejten frames.
import * as T from 'three'

export function buildSkejten({paint,box,face},chamberFinish){
 // R-audience3: centre each field between the shafts. The two consoles
 // leave 4.52 m for the picture and both 161.5 mm frame profiles.
 const width=4.18,height=2.67,y=2.4
 for(const [x,study] of [[-6.4,royalSquall],[6.4,pressCreek]]){
  const painting=paint(1152,736,study)
  painting.anisotropy=8
  // Oak lining from the door stile to the outer pier, with a low sill.
  box(chamberFinish.oak,x,2.01,10.605,5.4,4.02,.45)
  box(chamberFinish.edge,x,.84,10.35,5.4,.12,.12)
  face(new T.MeshStandardMaterial({map:painting,roughness:.92}),x,y,10.37,width,height,Math.PI)
  // Butt the stiles between full-width rails. The raised middle bead
  // laps the edges of the brass liner and the outer wood by 8 and 10 mm.
  for(const s of [-1,1])for(const [d,w,m] of [[.023,.053,chamberFinish.brass],[.085,.087,chamberFinish.edge],[.14,.043,chamberFinish.wood]]){
   const lip=m===chamberFinish.edge?.012:0
   box(m,x+s*(width/2+d),y,10.35-lip/2,w,height+2*d-w,.099+lip)
   box(m,x,y+s*(height/2+d),10.35-lip/2,width+2*d+w,w,.099+lip)
  }
 }
}

// Local colour and broken, flat brush marks. Group by pigment in small
// batches, working only in the occupied strip instead of clipping each dab.
function studio(c,seed){
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const vary=n=>(random()*2-1)*n
 function shape(color,path){
  c.fillStyle=color
  c.fill(new Path2D(path))
 }
 function brush(colors,count,x,y,w,h,size,slope=0){
  for(const color of colors){
   c.fillStyle=color
   for(let i=0;i<count;i+=80){
    c.beginPath()
    for(let j=i;j<Math.min(i+80,count);j++){
     const a=x+w*random(),b=y+h*random(),l=size*(.23+random()),d=l*slope+vary(size*.21),t=size*(.04+random()*.22)
     c.moveTo(a,b)
     c.lineTo(a+l*.27,b+d*.28-t*.74)
     c.lineTo(a+l,b+d)
     c.lineTo(a+l*.87,b+d+t)
     c.lineTo(a+l*.41,b+d*.43+t*.65)
     c.closePath()
    }
    c.fill()
   }
  }
 }
 function layer(color,path,palette,count,x,y,w,h,size,slope=0){
  shape(color,path)
  c.save()
  c.clip(new Path2D(path))
  brush(palette,count,x,y,w,h,size,slope)
  c.restore()
 }
 function grain(){
  brush(['#fff9dc21','#19254c1c'],1450,0,0,1152,736,18,-.46)
  brush(['#fffbe328','#24224321'],3600,0,0,1152,736,6,.24)
 }
 return {shape,brush,layer,grain,vary}
}

const foam=['#fff2c58f','#d3ede6a3','#6885ac73']
const straw=['#ffe39a9c','#b96b4091','#43504291']
const sea=['#24396369','#99ced87a','#61bda672']

// Tidal creeks in autumn glasswort, viewed from the dunes.
function pressCreek(c){
 const {shape,layer,brush,grain}=studio(c,7021)
 shape('#a2c6cb','M0 0H1152V736H0Z')
 brush(foam,178,-58,17,1210,80,54,.05)
 shape('#646580','M0 101L216 78 323 97 517 89 636 107 1152 97V173H0Z')
 layer('#6695b6','M0 119H1152V736H0Z',sea,900,-64,122,1216,614,57)
 layer('#d1bd79','M0 145Q893 156 534 193T514 327Q795 361 397 418T0 560Z',straw,375,-40,145,700,390,41,-.23)
 layer('#597c54','M0 212L325 172 410 184Q90 253 378 341L540 362 201 398 0 486Z',straw,265,-40,182,518,296,29,-.48)
 layer('#4b7465','M1152 143L722 154Q827 204 576 221T841 307Q1080 415 598 511T224 736H1152Z',straw,680,207,149,945,597,46,-.22)
 layer('#b05339','M1152 317Q1063 499 869 540T436 736H1152Z M0 302L329 368 0 414Z',straw,428,-40,309,1192,432,42,-.57)
 shape('#efbf69','M1152 418L988 532 623 667 962 584 851 650 1152 565Z')
 brush(foam,130,13,514,294,155,46,-.14)
 brush(foam,84,387,223,236,54,23)
 brush(straw,314,489,620,663,123,24,-1.12)
 grain()
}

// A passing shower beyond the sandbar.
function royalSquall(c){
 const {shape,layer,brush,grain}=studio(c,1139)
 shape('#588cb0','M0 0H1152V736H0Z')
 shape('#98bbca','M0 253L499 191 1152 302V571H0Z')
 shape('#f2ce90','M0 437Q658 514 1152 366V550H0Z')
 brush(['#ffedcd45','#454b7d3e'],570,-50,0,1202,514,65,.14)
 layer('#65708b','M0 218Q117 249 158 203Q210 120 331 159Q421 71 559 126L666 225 781 246 828 311 1013 364 778 379 612 361 475 408 250 371 0 417Z',['#453f687b','#a498b38c','#8bb7c677'],340,-54,108,1024,310,63,.18)
 layer('#b0bbca','M0 177Q62 121 171 157Q176 93 284 99Q374-24 502 70Q610 51 630 172Q739 161 768 263L888 302 717 294 590 247 411 299 260 231 103 306 0 291Z',foam,320,-50,34,929,279,53,-.42)
 layer('#f7e9ca','M46 164Q99 119 189 147Q191 87 281 95Q369-33 506 64Q634 53 652 175L611 133 527 123 539 166 457 111 379 96 294 149 235 135 205 180Z M537 213Q730 96 779 262L715 216 649 215 675 239Z',['#fffde5aa','#e6bc9073'],220,63,29,701,235,38,-.31)
 shape('#4f5475','M0 346L209 307 419 357 592 329 761 372 598 367 462 405 212 373 0 417Z')
 brush(['#47477050','#8389ab73'],330,-70,370,533,182,45,-1.5)
 brush(['#ffefbf91','#fff4d659'],125,646,466,501,47,45,-.04)
 layer('#28647a','M0 527H1152V736H0Z',sea,425,-54,529,1206,199,50)
 shape('#60a797','M0 605L190 581 411 605 626 586 908 623 1152 596V736H0Z')
 shape('#f5ecca','M0 606L173 576 267 589 355 583 452 605 262 596 163 588Z M388 656L583 619 788 626 604 630Z')
 brush(foam,165,-40,581,1109,80,34,-.1)
 layer('#d9ae70','M1152 572Q1008 616 933 617L1064 624Q738 703 0 700V736H1152Z',straw,185,-50,588,1202,162,43,-.14)
 shape('#825d58','M1152 669L1002 676 605 736H863Z')
 brush(foam,95,11,694,543,13,37)
 grain()
}
