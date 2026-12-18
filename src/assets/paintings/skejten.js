// Original studies of Skejten. Folketinget, Om Folketingssalen (Malerierne):
// grazing cattle under oaks. Google Arts & Culture, AAF_-vAmx7oQRA: the
// press corner has the left trunk. Facing the door (+Z), press is left (+X).
import * as T from 'three'

export function buildSkejten({paint,box,face},chamberFinish){
 // R-audience3: centre each field between the shafts. The two consoles
 // leave 4.52 m for the picture and both 161.5 mm frame profiles.
 const width=4.18,height=2.67,y=2.4
 for(const [x,study] of [[-6.4,royalPasture],[6.4,pressPasture]]){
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
 function cloud(x,y,w,h){
  c.save()
  c.translate(x,y)
  c.scale(w/400,h/100)
  c.transform(1,vary(.13),vary(.25),1,0,0)
  shape('#646f94','M-12 79L48 54 100 48 196 8 247 22 266 40 315 37 401 73 284 76 189 98 72 88Z')
  shape('#bec5d0','M-7 74L72 50 99 30 157 28 192 4 239 12 256 38 292 34 357 55 394 71 313 65 270 82 193 71 113 86Z')
  shape('#f6e8cd','M25 67L91 41 110 24 149 29 184 2 213 1 246 16 197 15 167 43 136 40 104 54 91 51Z M223 56L288 31 342 52 288 48Z')
  brush(['#fff9dc70','#9297b077','#fff0d839'],68,18,37,310,48,33,-.25)
  brush(['#ffefd486','#fefdee5a'],50,94,23,149,22,25,-.68)
  c.restore()
 }
 function grass(){
  brush(['#22455d48','#eabd4e4f','#b8e37858','#89bbc946'],275,0,466,1152,268,42,-.19)
  brush(['#fbe48686','#22494791','#78c280a1'],300,0,574,1152,180,13,-1.23)
 }
 function grain(){
  // Break the broad flats where the pasture meets the inlet and
  // under the trees. Keep this final scumble out of the silhouette RNG.
  brush(['#6275a556','#c8bc9975','#44395642'],410,0,379,1152,97,22,-.12)
  brush(['#b9bf765c','#48557867','#89c7ae70'],610,0,496,1152,238,23,-.52)
  brush(['#fff9dc21','#19254c1c'],1150,0,0,1152,736,18,-.46)
  brush(['#fffbe328','#24224321'],3600,0,0,1152,736,6,.24)
 }
 return {c,shape,brush,cloud,vary,grass,grain}
}

// Crooked boughs: guide the main forks by hand. Bend and taper the
// intervening wood, breaking off into finer twigs at the outer joints.
function limb({c,vary},color,width,...points){
 c.lineJoin='round'
 c.lineCap='round'
 function stroke(ink,w,x,y,m,n,u,v){
  c.strokeStyle=ink
  c.lineWidth=w
  c.beginPath()
  c.moveTo(x,y)
  c.quadraticCurveTo((x+m)/2,n*.35+y*.65,m,n)
  c.quadraticCurveTo((u+m)/2,v*.34+n*.66,u,v)
  c.stroke()
 }
 for(let i=2;i<points.length;i+=2){
  const x=points[i-2],y=points[i-1],u=points[i],v=points[i+1]
  const dx=u-x,dy=v-y,k=vary(.23),m=x+dx*.53-dy*k,n=y+dy*.53+dx*k
  const w=width*((points.length-i)/(points.length-2))**1.25
  stroke(color,w,x,y,m,n,u,v)
  stroke('#8b779154',w*.26,x,y-w*.18,m,n-w*.25,u,v-w*.2)
  if(w>12)stroke('#cbb08766',w*.074,x,y-w*.41,m,n-w*.34,m+dx*.16,n+dy*.13-w*.4)
  if(i<points.length*.46)continue
  const t=vary(.62),a=m+dx*.27-dy*t,b=n+dy*.27+dx*t
  stroke(color,w*.32,m,n,a,b,a+dx*.29+vary(8),b+dy*.32-9)
  stroke(color,w*.19,a,b,a+dy*.2,b-12,a+dy*.44+vary(10),b-18+vary(12))
 }
}

function grove(p,x,y,h){
 const {c,brush}=p
 c.save()
 c.translate(x,y);c.scale(h/200,h/200)
 c.transform(1,0,p.vary(.15),1,0,0)
 p.shape('#3e5069','M-43 5L-9-10 6-16 20-6 44-1Z')
 const wood='#484761'
 limb(p,wood,23,0,0,-6,-64,6,-120,-5,-148,12,-184,7,-205)
 limb(p,wood,13,-2,-83,-38,-114,-55,-116,-69,-149,-87,-154)
 limb(p,wood,12,1,-101,42,-128,45,-145,71,-158,75,-191)
 limb(p,wood,7,1,-130,-28,-156,-32,-178,-64,-190)
 brush(['#7b617769','#bb836662','#e8c58851'],80,-96,-203,178,94,15,-.61)
 c.restore()
}

function stone({c,shape,brush,vary},x,y,size){
 c.save();c.translate(x,y);c.scale(size,size*(.85+vary(.37)))
 c.transform(1,vary(.09),vary(.47),1,0,0)
 shape('#334461','M-48 1L-34-16 -23-35 16-43 43-12 71-5 50 2Z')
 shape('#827f99','M-42-3L-26-26 -7-39 16-39 38-15 20-7Z')
 shape('#d3b798','M-41-6L-25-32 10-42 21-33 -14-23 -21-9Z')
 brush(['#f0d99871','#54538089'],18,-32,-25,54,23,16,-.76)
 brush(['#498053bf','#cfce7490'],21,-53,1,92,9,10,-1.35)
 c.restore()
}

function graze({c,shape,brush,vary},x,y,scale,pied){
 c.save();c.translate(x,y);c.scale(scale*(1+vary(.15)),Math.abs(scale))
 const hide=pied?'#282337':'#79392d',sun=pied?'#525066':'#c26936'
 shape('#233e4e9e','M-32 1L9-6 114-4 137 0 57 7Z')
 // Far legs and flicking tail; weight on the near foreleg.
 shape('#402b33','M21-40L35-32 31-20 38-3 32-1 22-18Z M56-34L70-33 57-3 50-2Z M11-53Q0-49 1-30L-6-14 -8-25 -3-32Q-1-60 12-58Z')
 shape(hide,'M4-54L17-62 48-57 67-59 80-53 93-31 99-26 109-29 105-21 112-7 105-3 95-9 90-20 79-25 73-3 66 0 68-24 47-20 22-25 15-17 13-2 6 0 8-19 4-36Z')
 shape(sun,'M5-51L17-60 47-55 67-56 79-52 90-33 69-43 55-32 25-37 14-29Z M95-24L100-24 107-11 101-10Z')
 if(pied)shape('#fff1cf','M17-61L36-56 31-47 41-38 34-23 23-26 26-37 13-43Z M55-56L65-58 73-48 62-40 66-26 49-21 44-31 56-38Z M91-23L99-20 103-7 96-9Z')
 shape('#f8dfaf','M8-55L17-62 42-58 21-56Z M72-57L80-53 86-42Z M106-26L112-32 109-24 103-20Z M103-6L110-10 113-6 106-3Z')
 brush(['#fdd69152','#58355742'],18,13,-46,53,18,10,-.61)
 c.restore()
}

const bark='#25243c'

// A strip of water in the lee of a low spreading tree. Beyond the herd
// the bank runs out into a blue inlet; warm stones catch the near light.
function pressPasture(c){
 const p=studio(c,1821)
 const {shape,cloud,brush}=p
 shape('#7199c6','M0 0H1152V736H0Z')
 shape('#a6bcdc','M0 271L330 228 644 310 1152 170V451H0Z')
 shape('#dad1bc','M0 386L300 362 525 385 902 345 1152 379V441H0Z')
 cloud(-62,88,440,95);cloud(444,21,401,111);cloud(947,94,374,83)
 cloud(32,242,512,155);cloud(603,227,409,100)
 brush(['#fcf3de31','#50618326'],410,0,0,1152,404,58,-.12)
 shape('#49577a','M0 409L235 383 358 401 581 386 692 402 883 370 1152 395V465H0Z')
 shape('#369779','M0 425L313 414 492 437 819 400 1152 391V736H0Z')
 grove(p,1085,403,136);grove(p,971,415,209)
 shape('#7bb86a','M0 460L360 448 734 412 929 429 1152 411V467L587 494 449 473 0 515Z')
 shape('#677caa','M1152 446L851 453 772 473 933 478 872 498 1152 555Z')
 brush(['#afdaeaac','#fbdeb381'],67,917,456,224,43,48,-.02)
 shape('#51b481','M0 530L349 485 576 502 728 484 900 512 1152 556V736H0Z')
 shape('#2c7569','M0 549L114 509 349 502 501 542 288 561 360 583 93 578 0 625ZM184 736L480 630 884 601 557 677 837 663 1152 605V736Z')
 shape('#aaca69','M0 650L229 585 568 574 318 612 151 684 0 699ZM646 554L831 522 1016 552 828 551 729 572Z')
 p.grass()
 graze(p,868,451,-.47,false);graze(p,648,462,.57,true);graze(p,597,470,-.63,false)
 spreadingOak(p)
 graze(p,754,570,-.99,true);graze(p,511,545,.72,false)
 for(const rock of [[143,609,.98],[477,628,.72],[976,598,.54],[846,725,1.08],[1010,741,1.72],[1141,711,1.41],[25,745,2.22]])stone(p,...rock)
 p.grain()
}

function spreadingOak(p){
 const {shape,brush}=p
 limb(p,bark,68,322,321,405,250,450,148,502,102,594,111,675,51,751,55,789,-11)
 limb(p,bark,26,489,116,543,47,575,30,592,-23)
 limb(p,bark,35,428,201,550,163,625,197,705,157,773,167,814,127,918,114)
 limb(p,bark,21,698,157,729,120,771,105,783,61)
 limb(p,bark,47,337,398,405,337,501,326,576,272,672,287,727,249,804,251)
 limb(p,bark,19,495,326,527,354,600,347,643,308)
 limb(p,bark,44,299,261,223,213,181,139,92,137,47,70,-12,74)
 limb(p,bark,22,203,177,128,203,59,181,16,215,-24,208)
 limb(p,bark,33,296,362,239,301,172,301,126,262,64,277,-23,242)
 limb(p,bark,39,329,139,273,66,235,65,191,6,137,19,94,-22)
 limb(p,bark,41,340,122,396,47,390,-18)
 shape(bark,'M83 534L210 507 263 458 251 376 263 324 247 242 304 267 316 186 290 129 314 81 277-26 364-6 349 69 380 155 363 228 389 253 367 312 395 350 362 400 369 459 403 493 507 513 399 514 348 493 317 510 278 499 249 518Z')
 shape('#494365','M223 501L280 462 263 379 289 325 279 274 316 303 333 236 352 256 313 376 326 423 296 481Z M320 207L317 142 336 63 307 4 340 0 366 134Z')
 shape('#947569','M249 486L294 442 274 391 311 348 290 319 308 265 300 323 331 347 303 390 315 455Z M336 471L355 423 353 471 412 500Z')
 shape('#b0b750','M273 465L271 424 297 440 277 413 301 405 320 429 304 458 309 472 282 491Z')
 brush(['#c4cd6799','#f4bc7988','#2a475db3'],58,270,400,40,76,15,-.6)
 brush(['#c6aec056','#201e3baa','#6480a563'],135,313,72,37,304,16,-1.6)
}

// Higher ground: a drift of granite leads from the foreground to the
// seaward grove. The high split in the trunk opens up the lit horizon.
function royalPasture(c){
 const p=studio(c,871)
 const {shape,cloud,brush}=p
 shape('#6389b8','M0 0H1152V736H0Z')
 shape('#96b7d0','M0 63L248 132 583 98 790 151 1152 96V441H0Z')
 shape('#ebd3a9','M0 286L284 341 660 316 1152 362V430H0Z')
 cloud(-164,155,404,111);cloud(131,27,555,151);cloud(415,178,381,74)
 cloud(-49,242,562,108);cloud(914,92,352,174)
 brush(['#fff5dc34','#514c7d2a'],420,0,0,1152,400,69,.15)
 shape('#535370','M0 396L136 372 241 382 498 363 698 393 863 355 1152 339V458H0Z')
 shape('#778fa8','M0 392L191 406 411 387 727 395 554 464 0 475Z')
 brush(['#ffe8c490','#95d2e7af'],94,29,400,521,45,58,.01)
 shape('#4f8e71','M0 440L322 432 553 410 763 421 1152 368V736H0Z')
 for(const tree of [[40,446,133],[132,446,151],[294,445,225],[373,443,101]])grove(p,...tree)
 shape('#b0ba5c','M0 453L232 462 526 424 701 442 1152 385V464L781 489 539 529 303 503 0 569Z')
 shape('#65b981','M0 575L288 523 454 539 714 465 1152 459V736H0Z')
 shape('#29645c','M1152 473L692 491 546 530 789 524 692 555 400 594 635 609 389 685 792 617 914 632 1152 558Z M0 603L389 578 182 606 0 671Z')
 shape('#82b358','M1152 603L893 645 615 730 752 657 381 736H1152Z')
 p.grass()
 graze(p,506,458,.51,false);graze(p,183,492,-.63,true)
 graze(p,447,530,-.87,false);graze(p,204,570,.92,true)
 highOak(p)
 for(const rock of [[457,585,.69],[670,637,.85],[615,646,.43],[327,673,1.47],[236,674,.71],[49,726,1.63],[910,676,1.15],[1016,657,.69]])stone(p,...rock)
 p.grain()
}

function highOak(p){
 const {shape,brush}=p
 limb(p,bark,79,831,343,719,254,640,240,535,162,454,172,399,100,312,58,265,80,219,43)
 limb(p,bark,32,556,174,534,107,495,63,454,4,392,-20)
 limb(p,bark,21,421,128,345,154,270,131,213,175,137,133,67,156)
 limb(p,bark,37,689,255,587,255,518,303,453,276,361,298,303,243,216,248)
 limb(p,bark,25,507,295,466,344,394,333,365,364)
 limb(p,bark,42,764,182,655,103,620,49,552,22,493,-42)
 limb(p,bark,60,890,280,984,188,1005,99,1078,67,1101,-8)
 limb(p,bark,34,991,157,1063,142,1122,87,1172,103)
 limb(p,bark,36,867,351,945,291,1020,296,1084,250,1169,242)
 limb(p,bark,22,1027,288,1040,218,1081,203,1098,157)
 shape(bark,'M637 533L751 481 786 431 768 307 725 255 754 203 736 147 688 106 711 39 700-14 784-25 765 75 807 123 815 217 847 248 901 181 886 141 929 54 921-9 976-9 967 56 930 134 950 180 910 263 893 344 916 395 895 436 951 478 1105 510 965 503 878 477 864 502 811 478 768 506Z')
 shape('#494563','M705 505L804 435 785 320 823 356 822 285 851 276 892 241 863 348 879 392 849 422 850 461 814 452Z M724 119L742 79 720 3 746-4 759 103 788 152 781 211Z')
 shape('#916856','M951 483L870 448 902 397 877 344 898 255 910 327 938 293 908 358 916 408 892 444Z M818 400L799 321 848 350 822 349Z M927 178L907 149 944 68 927 129Z')
 shape('#949948','M731 496L795 455 778 404 804 420 815 381 851 419 838 439 849 461 824 456 801 474Z')
 brush(['#b2c37099','#ead6a585','#414764b0'],60,786,414,62,53,13,-.84)
 brush(['#afa39962','#10132e8c','#5a699677'],134,795,286,86,135,17,-1.71)
}
