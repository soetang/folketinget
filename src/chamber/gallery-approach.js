import * as T from 'three'

const P=Math.PI
const base=7.81, top=12.8
// A 40 mm rebate around each 2.20 × 3 m opening. Stop the entire
// wall section (plaster, dado and rails) behind the walnut lining.
const clearHead=base+3,roughHead=clearHead+.04,roughHalf=1.1+.04
const wing=(12+roughHalf)/2,span=12-roughHalf

// Spectator route, inferred from sheets 94618609/10. The narrow public
// switchback is distinct from the grand stair shown in landing1/landing2.
export function buildGalleryApproach(geometry,timber,{glass,publicGallery}){
 const {batch,obj,flush,box,orb,face,cyl,paint,dark}=geometry
 const {glow,edge,walnut,cream,white,brass,chamberFinish,oak}=timber
 const visitorArch=new T.CircleGeometry(1,36,0,P)
 const visitorRings=[.87,.95,.98].map(r=>new T.RingGeometry(r,1,36,1,0,P))
 const visitorStone=0xcab798

 flush()
 const galleryApproach=new T.Group()
 galleryApproach.position.z=18
 publicGallery.add(galleryApproach)
 batch.scene=galleryApproach

 // Upper visitors' foyer. Palette and details from Christiansborg photos:
 const mosaic=foyerMosaic(paint)
 buildFoyer()
 const recess=plasterRecess(paint)
 const waymark=createWaymarks(geometry,walnut)
 finishFoyerBays()
 finishFoyerCeiling()
 finishMosaicBorders()
 buildDoubleDoors()
 for(const x of [-10,-5,0,5,10])lantern(x,16.5)
 buildPassage()
 return {visitorStone,visitorBay,visitorPaving}

 // A shallow fanlight and divided sash, or a blind plaster arch. Local +Z
 // is into the room; sash relief stays within 75 mm of the backing face.
 function visitorBay(x,y,z,a,r,h,blind=false){
  const c=Math.cos(a),s=Math.sin(a)
  const B=(m,u,v,d,w,b,t,roll=0)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a,0,roll)
  const arc=(g,m,k,d)=>obj(g,m,x+d*s,y+h,z+d*c,k,k,1,a)
  const fill=blind?0xdccbb3:glass
  B(fill,0,h/2,.006,2*r,h,.009)
  arc(visitorArch,fill,r,.011)
  for(const [j,m,k] of [[0,visitorStone,1.13],[1,white,1.145],[2,white,1.021]])
   arc(visitorRings[j],m,k*r,.024+j*.006)
  for(const sign of [-1,1]){
   B(visitorStone,sign*1.06*r,h/2,.019,.125*r,h,.036)
   B(white,sign*1.124*r,h/2,.034,.045*r,h,.025)
   B(white,sign*1.066*r,h,.04,.235*r,.088,.062)
  }
  B(white,0,-.045,.035,2.32*r,.094,.069)
  B(visitorStone,0,h+1.062*r,.045,.15*r,.22*r,.06)
  if(blind){
   // Opal wall lamp on a dark bronze backplate.
   orb(walnut,x+.06*s,y+.91,z+.06*c,.115,.214,.053,a)
   B(brass,0,.85,.132,.047,.052,.23)
   cyl(brass,x+.24*s,y+.906,z+.24*c,.063,.12,.128)
   orb(glow,x+.24*s,y+1.098,z+.24*c,.119,.162,.119)
   cyl(brass,x+.24*s,y+1.246,z+.24*c,.063,.049,.032)
   return
  }
  dividedSash(B,arc,r,h)
 }

 function dividedSash(B,arc,r,h){
  B(white,0,h,.024,2*r,.084,.025)
  for(let i=-2;i<=2;i++)
   B(white,i*r/3,h/2,.023,i?.034:.073,h,.021)
  const rows=Math.max(2,Math.round(h/.38))
  for(let i=1;i<rows;i++)B(white,0,h*i/rows,.028,2*r,.039,.022)
  arc(visitorRings[0],white,.29*r,.035)
  for(let i=1;i<8;i++){
   const t=i*P/8
   B(white,.63*r*Math.cos(t),h+.63*r*Math.sin(t),.033,.74*r,.032,.024,t)
  }
 }

 function visitorPaving(x,y,z,w,d){
  const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/24,uv.getY(i)*d/4)
  obj(g,mosaic,x,y+.002,z,1,1,1,0,-P/2)
 }

 // Wall runs measured along the inside face, local depth pointing into the room.
 function wallRun(x,z,w,a,n=Math.max(1,Math.round(w/1.24))){
  const strip=(m,u,y,v,l,h,d)=>box(m,x+u*Math.cos(a)+v*Math.sin(a),base+y,z-u*Math.sin(a)+v*Math.cos(a),l,h,d,a)
  strip(cream,0,2.495,0,w,4.99,.1)
  strip(walnut,0,.61,.07,w,1.22,.05)
  for(let [y,h,v,m] of [[.09,.18,.1,walnut],[.21,.06,.11,edge],[1.18,.11,.11,edge],[1.27,.065,.13,walnut],[1.33,.036,.105,edge],[4.62,.05,.07,white],[4.78,.16,.09,cream],[4.92,.14,.15,white]])
   strip(m,0,y,v,w,h,v)
  const step=w/n
  for(let i=0;i<n;i++){
   const u=(i+.5)*step-w/2
   strip(chamberFinish.oak,u,.68,.098,step-.2,.73,.027)
   for(let s of [-1,1]){
    strip(edge,u+s*(step/2-.078),.68,.105,.044,.736,.035)
    strip(edge,u,.68+s*.39,.105,step-.112,.044,.035)
   }
  }
 }

 function galleryInfill(m,z,h){
  box(m,0,(roughHead+h)/2,z,2*roughHalf,h-roughHead,.1)
 }

 function buildFoyer(){
  box(oak,0,base-.132,16.5,24,.26,4)
  face(mosaic,0,base,16.5,24,4,0,-P/2)
  box(cream,0,top+.08,16.5,24,.16,4)
  for(let [z,x,w] of [[14.94,-6.55,10.9],[14.94,6.55,10.9],[18.06,11.38,.36],[18.06,-1.38,20.36]])
   box(0x743c32,x,base+.002,z,w,.003,.085)
  for(let s of [-1,1])box(0x743c32,s*11.56,base+.002,16.5,.085,.003,3.2)
  for(let s of [-1,1]){
   wallRun(s*wing,14.55,span,0)
   wallRun(s*11.95,16.5,3.8,-s*P/2)
  }
  wallRun(11.6,18.45,.8,P)
  wallRun(-1.6,18.45,20.8,P)
  box(cream,10,11.9,18.45,2.4,1.8,.1)
  // Cased stair portal, continued through the reveal in the visitor scene.
  for(const s of [-1,1]){
   const u=10+s*1.275
   box(walnut,u,9.4,18.34,.19,3.2,.23)
   box(oak,u,9.4,18.21,.135,3.2,.055)
   box(edge,u,10.935,18.21,.262,.13,.114)
   // Opposite end lights line up with the long axis of the foyer.
   visitorBay(s*11.9,9.29,16.5,-s*P/2,1.19,1.72)
  }
  for(const [m,y,h,w] of [[walnut,11.078,.17,2.84],[oak,11.2555,.185,2.74],[edge,11.39,.084,2.98]])
   box(m,10,y,18.322,w,h,.28)
 }

 function plasterBay(x,z,a,r,h){
  const s=Math.sin(a),c=Math.cos(a),y=9.29
  visitorBay(x,y,z,a,r,h,true)
  if(r<.9)return
  face(recess,x+.015*s,y+(h+r)/2,z+.015*c,2*r,h+r,a)
  const B=(m,u,v,d,w,b,t)=>box(m,x+u*c+d*s,y+v,z-u*s+d*c,w,b,t,a)
  obj(visitorRings[1],cream,x+.053*s,y+h,z+.053*c,1.08*r,1.08*r,1,a)
  for(const side of [-1,1]){
   const u=side*1.053*r
   B(cream,u,h/2,.045,.054*r,h,.02)
   B(visitorStone,u,h-.098,.052,.21,.11,.08)
   B(white,u,h-.163,.061,.24,.028,.096)
   B(cream,u,h+.057,.062,.293,.034,.105)
  }
  B(cream,0,h+1.062*r,.068,.108*r,.233*r,.041)
  B(white,0,h+1.16*r,.082,.201*r,.038,.071)
 }

 function finishFoyerBays(){
  waymark('TIL TRAPPEN',10,11.238,18.181,1.54,P)
  for(const s of [-1,1])for(const x of [4,7.15,10.3])
   plasterBay(s*x,14.6,0,1.18,1.7)
  for(const x of [-10.25,-7.12,-4,-.87,2.26,5.39,8.12])
   plasterBay(x,18.4,P,x>8?.57:1.15,1.7)
  waymark('TILHØRERLOGEN',10.3,9.655,14.616,1.79,0,true)
  waymark('TIL TRAPPEN',-.87,9.655,18.384,1.67,P,true)
 }

 function finishFoyerCeiling(){
  // Five ceiling fields with stepped transverse ribs and circular bosses.
  for(const u of [-7.5,-2.5,2.5,7.5]){
   box(cream,u,12.72,16.5,.29,.16,3.8)
   box(white,u,12.635,16.5,.17,.05,3.75)
   for(const sign of [-1,1]){
    box(visitorStone,u,12.535,16.5+sign*1.714,.33,.15,.29)
    box(white,u,12.45,16.5+sign*1.714,.39,.054,.36)
   }
  }
  for(const u of [-10,-5,0,5,10]){
   cyl(visitorStone,u,12.79,16.5,.588,.028,.59,48)
   cyl(white,u,12.761,16.5,.509,.047,.54,48)
  }
 }

 function finishMosaicBorders(){
  for(const z of [15.03,17.97]){
   const split=z<16?0:10
   for(const sign of [-1,1]){
    const end=sign*11.48,start=split+sign*1.18
    box(0x743c32,(end+start)/2,base+.002,z,Math.abs(end-start),.003,.018)
   }
  }
 }

 // The two gallery openings share a stopped, reeded oak architrave.
 // Lay the trim on the jamb faces, outside the 2.20 m clear reveal.
 function casing(z,head,reverse=false){
  const dir=reverse?-1:1
  const B=(m,x,y,w,h,d)=>box(m,x,y,z+dir*d/2,w,h,d)
  for(const s of [-1,1]){
   const x=s*1.23
   B(chamberFinish.oak,x,(base+head)/2,.183,head-base,.012)
   for(const dx of [-.102,-.062,.062,.102])
    B(edge,x+s*dx,(base+head)/2,.023,head-base,.025)
   B(chamberFinish.walnut,x,base+.145,.24,.29,.035)
   B(edge,x,base+.31,.251,.04,.046)
   B(chamberFinish.oak,x,head-.085,.24,.17,.036)
   B(edge,x,head-.179,.251,.024,.05)
  }
  // Fascia, end blocks with a carved lozenge, frieze and dentil cornice.
  B(chamberFinish.walnut,0,head+.11,2.72,.22,.036)
  B(edge,0,head+.035,2.71,.036,.052)
  B(chamberFinish.oak,0,head+.128,2.22,.095,.048)
  for(const s of [-1,1]){
   B(edge,s*1.23,head+.11,.207,.19,.055)
   box(walnut,s*1.23,head+.11,z+dir*.064,.103,.103,.021,0,0,P/4)
   orb(brass,s*1.23,head+.11,z+dir*.075,.032,.032,.014)
  }
  B(edge,0,head+.25,2.87,.06,.082)
  B(walnut,0,head+.662,2.85,.044,.035)
  for(let i=-11;i<=11;i++)B(edge,i*.12,head+.708,.07,.049,.062)
  B(chamberFinish.walnut,0,head+.757,3,.05,.092)
  B(edge,0,head+.797,3.12,.03,.119)
  if(reverse)waymark('UDGANG',0,head+.46,z,1.64,P)
  else waymark('TILHØRERLOGEN',0,head+.46,z,2.16,0)
 }

 // Open double doors folded back onto the foyer wall.
 function buildDoubleDoors(){
  galleryInfill(cream,14.55,top)
  box(chamberFinish.walnut,0,10.95,14.59,2.72,.28,.32)
  box(chamberFinish.oak,0,11.27,14.59,2.74,.36,.32)
  box(walnut,0,11.535,14.59,2.83,.17,.32)
  casing(14.75,clearHead)
  casing(14.43,clearHead,true)
  for(const s of [-1,1]){
   box(chamberFinish.walnut,s*1.23,9.31,14.59,.26,3,.32)
   const x=s*1.915
   box(chamberFinish.walnut,x,9.32,14.8,1.1,2.96,.085)
   for(const [y,h] of [[8.39,.74],[9.79,1.67]]){
    // Raised field, dark quirk, and a narrow bead inside the planted moulding.
    box(walnut,x,y,14.846,.84,h+.02,.014)
    box(chamberFinish.oak,x,y,14.854,.716,h-.108,.022)
    for(const k of [-1,1]){
     box(edge,x+k*.425,y,14.86,.046,h+.08,.042)
     box(edge,x,y+k*(h/2+.02),14.86,.804,.046,.042)
     box(chamberFinish.oak,x+k*.388,y,14.859,.02,h-.03,.021)
     box(chamberFinish.oak,x,y+k*(h/2-.022),14.859,.756,.02,.021)
    }
   }
   for(const y of [8.14,9.43,10.43]){
    cyl(brass,s*1.364,y,14.847,.023,.155)
    for(const k of [-1,1])orb(brass,s*1.364,y+k*.083,14.847,.025,.02,.025)
   }
   const lock=x+s*.48
   box(brass,lock,8.87,14.85,.075,.29,.035)
   for(const k of [-1,1])orb(brass,lock,8.87+k*.145,14.854,.037,.036,.014)
   orb(walnut,lock,8.795,14.869,.013,.014,.005)
   box(walnut,lock,8.777,14.87,.012,.026,.008)
   orb(brass,lock,8.91,14.92,.057,.057,.064)
  }
 }

 function lantern(x,z){
  cyl(white,x,12.765,z,.32,.07,.39,32)
  cyl(brass,x,12.67,z,.05,.15,.15)
  cyl(dark,x,12.28,z,.018,.68)
  cyl(brass,x,11.88,z,.34,.18,.055,6)
  cyl(glow,x,11.51,z,.26,.56,.31,6)
  cyl(brass,x,11.2,z,.26,.06,.28,6)
  for(let j=0;j<6;j++){
   const a=j*P/3
   box(dark,x+.29*Math.sin(a),11.51,z+.29*Math.cos(a),.024,.59,.024,a,.09)
  }
 }

 function galleryPartition(side){
  // Back wall closes the full width of the gallery on either side.
  box(0xa6a198,side*wing,10.26,-3.45,span,5.12,.1)
  // Recessed plaster fields and a shadow line beneath the high soffit.
  for(const x of [3.2,9.6]){
   box(cream,side*x,10.37,-3.517,.34,2.56,.034)
   box(white,side*x,11.67,-3.52,.46,.075,.04)
  }
  box(0x625a53,side*wing,11.7365,-3.521,span,.063,.043)
  box(cream,side*wing,11.849,-3.53,span,.162,.062)
  box(oak,side*wing,8.38,-3.52,span,1.22,.04)
  box(edge,side*wing,9.02,-3.53,span,.095,.07)
  // Stop the walnut strips under the chair rail.
  const stripHeight=9.02-.095/2-7.77
  for(let i=1;i<=9;i++)box(walnut,side*(1.1+1.18*i),7.77+stripHeight/2,-3.55,.055,stripHeight,.03)
  // Return past the gallery chair rail to the passage-side face trim.
  box(walnut,side*1.205,9.295,-3.42,.21,3.03,.3)
  box(edge,side*1.225,9.31,-3.24,.25,3,.06)
 }

 // Inferred upper passage over the approach to the chamber. Local z
 // -3.5..14.5 joins the last gallery riser to the double doors.
 function buildPassage(){
  box(oak,0,base-.132,5.5,3.4,.26,18)
  // Butt the ceiling to the partition face at -3.4 below its
  // 12.82 m head. The upper course continues to the gallery face.
  box(cream,0,top+.01,5.55,3.4,.02,17.9)
  box(cream,0,top+.09,5.5,3.4,.14,18)
  const tiles=mosaic.clone()
  tiles.map=mosaic.map.clone()
  tiles.map.wrapT=T.RepeatWrapping
  // End the mosaic at the flush oak sill, keeping the tile pitch from the foyer.
  const tileStart=-3.41,tileLength=14.5-tileStart
  tiles.map.repeat.set(3.4/4,tileLength/4)
  tiles.map.needsUpdate=true
  face(tiles,0,base,tileStart+tileLength/2,3.4,tileLength,0,-P/2)
  for(const side of [-1,1]){
   // Butt the passage walls against the gallery partition at z=-3.40.
   wallRun(side*1.65,5.55,17.9,-side*P/2,15)
   box(0x743c32,side*1.19,base+.002,5.5,.085,.003,18)
   // Returned brass brackets and the continuous oak grip.
   box(walnut,side*1.34,base+.96,5.5,.077,.072,17.74)
   for(let i=0;i<=12;i++){
    const z=5.55+(i-6)*17.5/12 // End brackets 20 cm from the partitions.
    box(brass,side*1.44,base+.89,z,.23,.04,.04)
    cyl(brass,side*1.34,base+.925,z,.028,.072)
   }
   galleryPartition(side)
  }
  galleryInfill(0xa6a198,-3.45,12.82)
  // One continuous soffit from the gallery face through to the casing.
  box(walnut,0,10.9175,-3.39,2.65,.215,.36)
  box(edge,0,11.0625,-3.38,2.82,.075,.34)
  box(chamberFinish.oak,0,11.28,-3.305,2.74,.36,.19)
  box(walnut,0,11.545,-3.305,2.83,.17,.19)
  casing(-3.21,clearHead)
  box(oak,0,base-.024,-3.47,2.2,.048,.12)
  for(let i=0;i<6;i++){
   const z=-2+i*3
   for(const side of [-1,1])plasterBay(side*1.6,z,-side*P/2,1.09,1.72)
   if(i===5)continue
   if(i%2===0){lantern(0,z+1.5);continue}
   box(cream,0,12.72,z+1.5,3.22,.16,.29)
   box(white,0,12.635,z+1.5,3.22,.05,.17)
  }
 }
}

function foyerMosaic(paint){
 const mosaic=new T.MeshStandardMaterial({map:paint(512,512,c=>{
  c.fillStyle='#938274';c.fillRect(0,0,512,512)
  const tones=['#cebcaa','#e5d7c6','#bba896','#d7cbbb','#eee1d0']
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   c.fillStyle=tones[(i*13+j*23+i*j*17)%31%5]
   c.fillRect(i*8,j*8,7.6,7.6)
  }
 })})
 mosaic.map.wrapS=T.RepeatWrapping
 mosaic.map.repeat.x=6
 return mosaic
}

// Stepped imposts echo the lower foyer. The lamp wash and recess shadow
// share one painted arch, independent of the scene lights.
function plasterRecess(paint){
 return new T.MeshStandardMaterial({roughness:1,alphaTest:.5,map:paint(384,480,c=>{
  c.beginPath()
  c.arc(192,192,192,P,2*P)
  c.lineTo(384,480);c.lineTo(0,480);c.closePath();c.clip()
  const wash=c.createRadialGradient(192,288,6,192,288,282)
  wash.addColorStop(0,'#fff9d6');wash.addColorStop(.31,'#f9e8c9')
  wash.addColorStop(.7,'#e3d4bd');wash.addColorStop(1,'#cabbab')
  c.fillStyle=wash;c.fillRect(0,0,384,480)
  for(const [w,tint] of [[58,'#6b4c3010'],[32,'#64452d19'],[15,'#54372232']]){
   c.lineWidth=w;c.strokeStyle=tint;c.stroke()
  }
 })})
}

// Dark enamel, double gilt rules and high-contrast serif capitals. Both turns
// are to the viewer's left: towards the gallery on entry, the stairs on exit.
function createWaymarks({paint,box,face},walnut){
 const plates=new Map()
 return function waymark(label,x,y,z,w,a=0,turn=false){
  const key=label+turn
  if(!plates.has(key)){
   const map=paint(1024,152,c=>{
    const enamel=c.createLinearGradient(0,0,0,152)
    enamel.addColorStop(0,'#473930');enamel.addColorStop(1,'#201915')
    c.fillStyle=enamel;c.fillRect(0,0,1024,152)
    c.strokeStyle='#d5ad72'
    for(const [inset,t] of [[6,6],[15,2]]){
     c.lineWidth=t;c.strokeRect(inset,inset,1024-inset*2,152-inset*2)
    }
    c.fillStyle='#ffedc1'
    if(turn){
     c.beginPath();c.moveTo(52,76);c.lineTo(112,43);c.lineTo(97,70)
     c.lineTo(191,70);c.lineTo(191,82);c.lineTo(97,82);c.lineTo(112,109)
     c.closePath();c.fill()
    }
    c.font='bold 92px Georgia, serif';c.textAlign='center'
    c.fillText(label,turn?598:512,106,turn?732:896)
    for(const u of [30,994]){
     c.fillStyle='#cfa772';c.beginPath();c.arc(u,76,6,0,2*P);c.fill()
     c.fillStyle='#604126';c.fillRect(u-4,75,8,2)
    }
   })
   map.anisotropy=4
   plates.set(key,new T.MeshBasicMaterial({map}))
  }
  const d=Math.cos(a),h=w*152/1024
  box(walnut,x,y,z+d*.014,w+.023,h+.022,.028)
  face(plates.get(key),x,y,z+d*.03,w,h,a)
 }
}
