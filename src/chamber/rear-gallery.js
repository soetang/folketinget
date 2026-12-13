import * as T from 'three'

const P=Math.PI

export function buildRearGallery(geometry,timber,{hall,balconyCarving}){
const {batch,cube,sphere,obj,box,orb,face,cyl,paint}=geometry
const {chamberFinish}=timber

{
// R-audience3, F-aac9: stepped chestnut benches between four pale
// piers. The recess stops short of the lobby wall behind the lintel.
const {cream,white,oak,walnut,edge}=chamberFinish
const lining=0x625a53
box(lining,0,5.55,11.77,26,2.58,.12)
box(walnut,0,4.282,10.98,26,.056,1.58)
box(lining,0,6.78,10.91,26,.12,1.76)
for(const s of [-1,1]){
 box(cream,s*11.3,5.94,10.98,3.4,1.68,1.65)
 box(walnut,s*11.3,4.7,11.14,3.4,.8,1.28)
}
// The short upholstered backs have a rounded crown, with a dark reveal
// under each row. Omit end places where the pale stair rises alongside.
const pad=new T.Shape()
pad.moveTo(-.25,0);pad.lineTo(-.25,.36)
pad.quadraticCurveTo(-.25,.423,-.17,.423)
pad.quadraticCurveTo(0,.448,.17,.423)
pad.quadraticCurveTo(.25,.423,.25,.36)
pad.lineTo(.25,0);pad.closePath()
const back=new T.ExtrudeGeometry(pad,{depth:.081,bevelEnabled:false,curveSegments:2})
for(const x of [-6.4,0,6.4]){
 for(let row=0;row<3;row++){
  const y=5.04+row*.49,z=10.57+row*.49,n=10-row,w=n*.534
  box(walnut,x,y-.311,z+.009,w,.615,.374)
  box(oak,x,y-.021,z-.187,w,.068,.073)
  box(edge,x,y+.015,z-.198,w,.018,.092)
  for(let i=0;i<n;i++)
   obj(back,0x855339,x+(i-(n-1)/2)*.534,y,z,1,1,1,0,.136)
  for(const s of [-1,1])for(let k=0;k<2;k++){
   const h=y-.31+k*.245-4.31
   box(0xa6a198,x+s*(w/4+1.35),4.31+h/2,z-.085+k*.245,2.7-w/2,h,.245)
  }
 }
}
// Solid recessed jambs below the deck, then a shallow outward-facing
// plaster relief at the guard. Keep the public view through the back
// of the upper shafts clear from every row.
for(const x of [-9.6,-3.2,3.2,9.6]){
 box(oak,x,4.75,10.94,1.03,.91,1.57)
 box(edge,x,5.096,10.16,1.15,.106,.56)
 box(cream,x,5.957,10.76,1,1.616,1.94)
 box(white,x,5.226,10.02,1.11,.15,.56)
 face(cream,x,9.145,9.774,1,4.89,P)
 for(const s of [-1,1]){
  face(white,x+s*.409,8.429,9.761,.063,6.35,P)
  face(white,x+s*.345,8.429,9.758,.031,6.35,P)
  for(let k=0;k<3;k++){
   const d=.082+k*.065
   box(white,x+s*(.49+d/2),6.476+.1*k,10.203,d,.103,.42)
  }
 }
 for(const [y,w,h,d] of [[11.54,1.065,.115,.56],[11.718,1.18,.25,.665],[11.906,1.39,.128,.85]])
  box(y===11.718?cream:white,x,y,10.014,w,h,d)
 for(let j=-3;j<=3;j++)box(white,x+.155*j,11.738,9.662,.086,.173,.077)
}
box(cream,0,12.112,10.208,26,.29,.954)
box(white,0,11.988,10.107,26,.08,.936)
}

{
// Rear gallery: the law tablet, with three laurel swags over the lintel.
box(chamberFinish.walnut,0,4.62,10.06,4.32,.82,.16)
for(let y of [4.22,5.02])box(chamberFinish.edge,0,y,9.96,4.48,.085,.23)
const law=paint(1536,256,c=>{
 c.fillStyle='#eee4cc';c.fillRect(0,0,1536,256)
 c.strokeStyle='#a88852';c.lineWidth=5;c.strokeRect(10,10,1516,236)
 for(let x=48;x<1500;x+=480){
 if(x<1488)for(let i=0;i<48;i++){
 let t=i/48;c.save();c.translate(x+480*t,34+155*t*(1-t));c.rotate(Math.atan(.323*(1-2*t))+(i%2?.56:-.56))
 c.fillStyle=i%2?'#859682':'#65796b';c.beginPath();c.ellipse(0,0,19,6,0,0,2*P);c.fill();c.restore()}
 c.fillStyle='#bd9555';c.beginPath();c.arc(x,35,17,0,2*P);c.fill()
 }
 c.textAlign='center';c.font='90px Georgia, serif';c.fillStyle='#46362b'
 c.fillText('MED LOV SKAL MAN LAND BYGGE',768,191,1430)
})
face(new T.MeshStandardMaterial({map:law}),0,4.62,9.973,4.16,.693,P)

// Two island landscapes. Lay in interlocking planes of colour, then drag
// broken strokes through each wet shape, clipped to its silhouette.
for(let season of [-1,1]){
 const snow=season<0,x=6*season
 const painting=paint(1152,736,c=>{
 let state=snow?871:1821
 const r=()=> (state=state*16807%2147483647)/2147483647
 const patch=(color,path,n=60,angle=0)=>{
 let p=new Path2D(path)
 c.fillStyle=color;c.fill(p);c.save();c.clip(p)
 for(let i=0;i<n;i++){
 let X=r()*1152,Y=r()*736
 c.strokeStyle=r()<.5?'#fff3c526':'#2920381c';c.lineWidth=2+12*r()
 c.beginPath();c.moveTo(X,Y);c.lineTo(X+16+r()*89,Y+angle*57+r()*14-7);c.stroke()
 }
 c.restore()
 }
 const stroke=(color,w,...v)=>{
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1])
 for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
 c.stroke()
 }
 patch(snow?'#8595b0':'#609cc3','M0 0H1152V736H0Z',1800)
 patch(snow?'#c3c4cf':'#92c4d2','M0 114L281 137 500 93 785 164 1152 83V365H0Z',700)
 patch(snow?'#e6c6ab':'#e5e0bb','M0 236L250 189 584 252 780 224 1152 231V356H0Z',420)
 patch('#f2e7cb','M309 136Q360 90 425 105Q469 24 572 82L611 113 672 114 753 147 539 138 464 160Z',260)
 patch('#b9bac3','M329 139L524 113 712 149 480 165Z')
 patch('#596982','M0 326L175 280 269 294 510 262 691 300 852 278 1152 295V429H0Z',380)
 patch(snow?'#9caec2':'#50869f','M0 319L406 298 755 326 1152 301V460H0Z',810)
 for(let i=0;i<98;i++){let u=r()*1152,v=322+r()*79;stroke('#f3e7d48a',1+r()*4,u,v,u+65*r(),v-2)}
 patch(snow?'#606684':'#41685a','M0 302L208 335 418 400 688 362 927 319 1152 326V736H0Z',690)
 patch(snow?'#eee8d8':'#a2b857','M0 324L246 378 416 417 748 374 984 331 1152 346V736H0Z',2000,.25)
 patch(snow?'#b4b8cb':'#758f44','M0 388L291 420 608 512 979 390 1152 391V736H0Z',1200,-.52)
 patch(snow?'#e3dfd8':'#bfc863','M0 461L313 477 636 571 861 488 1152 466V736H0Z',1300,.3)
 patch(snow?'#727fa4':'#3e7054','M0 527L387 596 218 608 519 654 0 713ZM1152 501L1152 736H575L878 621 661 606Z',880)
 patch(snow?'#95868b':'#c49266','M541 736L757 575 589 475 681 394 634 363 719 390 665 466 961 577 818 736Z',580,.8)
 patch(snow?'#f5eedb':'#dfc480','M603 736L824 577 616 473 688 399 644 476 880 579 692 736Z',340)
 // Limewashed farm and tiled roofs.
 for(let [u,v,w] of [[711,381,172],[880,360,107],[490,407,112]]){
 c.save();c.translate(u,v);c.scale(w/150,w/150)
 patch('#f7e7b9','M0 0V-38L119-46 149-27V-4Z',0)
 patch('#907778','M119-45L150-27V-4L116-1Z',0)
 patch('#994c39','M-12-34L17-68 139-72 114-39Z',0)
 patch(snow?'#ede7dd':'#c76640','M-5-42L19-69 133-73 115-51Z',0)
 for(let j=12;j<107;j+=24){c.fillStyle='#39485a';c.fillRect(j,-28,11,j===60?28:15)}
 c.restore()
 }
 // Pollarded trunks and forked orchard boughs.
 function tree(u,v,h,dir){
 const branch=(a,b,len,t,w,k)=>{
 let f=a+len*Math.sin(t),g=b-len*Math.cos(t),m=(a+f)/2+w*(r()-.5),n=(b+g)/2
 stroke(snow?'#423e50':'#423939',w,a,b,m,n,f,g)
 stroke(snow?'#918187':'#896446',w*.29,a-w*.24,b,m-w*.24,n,f,g)
 if(k){
 branch(f,g,len*(.63+r()*.23),t+.17+r()*.55,w*.55,k-1)
 branch(f,g,len*(.54+r()*.27),t-.24-r()*.56,w*.59,k-1)
 }else if(!snow){
 for(let j=0;j<39;j++){
 c.fillStyle=['#e3bdb3','#f9efd6','#ebdfd3','#aac158','#76904b'][j%5]
 c.beginPath();c.ellipse(f+(r()-.5)*h*.19,g+(r()-.5)*h*.14,h*(.005+r()*.018),h*.008,r()*P,0,2*P);c.fill()
 }}
 }
 stroke('#45426588',h*.035,u,v,u+h*.42,v+h*.072,u+h*.62,v+h*.075)
 branch(u,v,h*.36,dir,h*.082,5)
 branch(u,v,h*.27,-dir*.7,h*.051,5)
 }
 tree(1042,382,204,.16);tree(397,433,143,-.28)
 tree(945,508,347,.21);tree(189,594,558,-.26)
 tree(36,680,351,.19)
 for(let i=0;i<380;i++){
 let a=r()*1152,b=556+r()*180
 if(a>430&&a<960)continue
 stroke(snow?['#55465a','#b28b68','#faf4e5'][i%3]:['#e1ce58','#375d45','#93ab4d'][i%3],2+5*r(),a,b,a-11+r()*20,b-24*r())
 }
 // Canvas tooth.
 for(let i=0;i<44000;i++){c.fillStyle=i%2?'#faf2e419':'#251a3517';c.fillRect(r()*1152,r()*736,1+r()*6,1+r()*2)}
 })
 painting.anisotropy=8
 box(chamberFinish.walnut,x,1.51,10.47,3.83,2.54,.18)
 face(new T.MeshStandardMaterial({map:painting,roughness:.92}),x,1.51,10.37,3.55,2.27,P)
 // Butt the stiles between full-width rails. The raised middle bead
 // laps the edges of the brass liner and the outer wood by 8 and 10 mm.
 for(const s of [-1,1])for(const [d,w,m] of [[.023,.053,chamberFinish.brass],[.085,.087,chamberFinish.edge],[.14,.043,chamberFinish.wood]]){
  const lip=m===chamberFinish.edge?.012:0
  box(m,x+s*(1.775+d),1.51,10.35-lip/2,w,2.27+2*d-w,.099+lip)
  box(m,x,1.51+s*(1.135+d),10.35-lip/2,3.55+2*d+w,w,.099+lip)
 }
}

// Modelled plaster soffit: stepped coffers, laurel wreaths, corner
// palmettes and the deeper pendant roses at the eight suspension points.
const rope=new T.TorusGeometry(1,.052,6,36),leaf=new T.SphereGeometry(1,6,4)
for(let x=-11;x<=11;x+=2)for(let z=-4;z<=10;z+=2){
 const pendant=[3,9].includes(Math.abs(x))&&(z===0||z===6)
 box(chamberFinish.cream,x,12.832,z,1.61,.101,1.61)
 for(let s of [-1,1]){
 box(chamberFinish.white,x+.819*s,12.795,z,.058,.146,1.42)
 box(chamberFinish.white,x,12.795,z+.819*s,1.42,.146,.058)
 for(let t of [-1,1]){
 box(chamberFinish.white,x+.764*s,12.795,z+.764*t,.19,.146,.059,-s*t*P/4)
 for(let i=-1;i<=1;i++){
 let a=s*t*P/4+i*.49
 obj(leaf,chamberFinish.white,x+s*.511+t*.106*Math.sin(a),12.752,z+t*.511+t*.106*Math.cos(a),.046,.072,.143,a)
 }
 }}
 if(pendant)continue
 for(let r of [.49,.642])obj(rope,chamberFinish.white,x,12.75,z,r,r,1.75,0,P/2)
 for(let j=0;j<20;j++){
 let a=j*P/10
 obj(leaf,chamberFinish.white,x+.565*Math.sin(a),12.755,z+.565*Math.cos(a),.057,.096,.112,a+(j%2?1.12:2.02))
 }
 for(let j=0;j<8;j++){
 let a=j*P/4
 obj(leaf,chamberFinish.white,x+.183*Math.sin(a),12.782,z+.183*Math.cos(a),.081,.11,.182,a)
 }
 orb(chamberFinish.white,x,12.742,z,.11,.116,.11)
}
for(const x of [-9,-3,3,9])for(const z of [0,6]){
 obj(rope,chamberFinish.white,x,12.58,z,.725,.725,1.6,0,P/2)
 for(let i=0;i<16;i++){
 let a=i*P/8
 obj(leaf,chamberFinish.white,x+.489*Math.sin(a),12.526,z+.489*Math.cos(a),.094,.109,.225,a,.21)
 }
}
}

{
// The clocks above the press and in front of the royal seats face each
// other. Share the dial and case geometry, turning the whole assembly.
const mount=(geo,m,u,v,d,w,h,b,rx=0,rz=0)=>{
 for(const side of [-1,1])obj(geo,m,side*(12.09-d),4.62+v,3+side*u,w,h,b,-side*P/2,rx,rz)
}
const block=(...args)=>mount(cube,...args)
const bead=(m,u,v,d,w,h,b,r=0)=>mount(sphere,m,u,v,d,w,h,b,0,r)
const black=0x1d1714
block(0x514842,0,0,-.077,2.52,.68,.054)
for(let s of [-1,1]){
 block(chamberFinish.wood,0,s*.369,-.032,2.6,.084,.207)
 block(chamberFinish.edge,0,s*.333,.043,2.6,.022,.071)
 block(chamberFinish.walnut,0,s*.403,.026,2.6,.015,.096)
 // The six cups framing the case have the gallery's carved leaf pattern.
 for(let j=0;j<3;j++)
  mount(balconyCarving.spindle,balconyCarving.cup,s*(.516+j*.303),-.327,.012,.222,.654,.208)
}
// Mortised frame: run the oak across the rails and up the two stiles.
block(chamberFinish.walnut,0,0,-.006,.657,.658,.146)
for(const s of [-1,1]){
 block(chamberFinish.oak,s*.287,0,.074,.081,.648,.012)
 block(chamberFinish.wood,0,s*.261,.073,.49,.136,.012)
}
// The door's scooped corners return into a narrow, stepped quirk.
const panel=new T.Shape()
panel.moveTo(-.18,.245);panel.lineTo(.18,.245)
panel.absarc(.245,.245,.065,P,1.5*P,false);panel.lineTo(.245,-.18)
panel.absarc(.245,-.245,.065,P/2,P,false);panel.lineTo(-.18,-.245)
panel.absarc(-.245,-.245,.065,0,P/2,false);panel.lineTo(-.245,.18)
panel.absarc(-.245,.245,.065,-P/2,0,false)
const lid=new T.ExtrudeGeometry(panel,{depth:.009,curveSegments:5,bevelSegments:2,bevelThickness:.003,bevelSize:.003})
for(const [m,size,d] of [[chamberFinish.walnut,1.03,.076],[chamberFinish.edge,1.012,.084],[chamberFinish.wood,.99,.092]])
 mount(lid,m,0,0,d,size,size,1)
for(const s of [-1,1]){
 for(const side of [-1,1])cyl(black,side*11.998,4.62+s*.119,3-side*.255,.005,.081)
 for(const k of [-1,1])bead(black,-.255,s*.119+k*.039,.092,.006,.005,.006)
}
bead(black,.241,0,.111,.009,.009,.014)

// One continuous turned section, outer rebate to inner brass sight edge.
// The oak grain runs across the moulding, independent of the lathe seam.
const profile=[
 [.234,.102,0x56331e],[.232,.108,0x694129],[.229,.109,0xae7951],
 [.226,.108,0x774627],[.223,.116,0x94613c],[.218,.124,0xac774e],
 [.212,.128,0xb78056],[.205,.127,0xab7247],[.200,.123,0x895637],
 [.198,.119,0x623819],[.196,.120,0xc2955a],[.194,.118,0x593816],
 [.192,.119,0x986c32],[.190,.120,0xffdb8b],[.188,.119,0xba873f],
 [.187,.115,0x62471e],[.187,.110,0x322216]
]
const bezel=new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),80)
const {position,uv}=bezel.attributes,colors=profile.map(([,,color])=>new T.Color(color))
const tint=new T.BufferAttribute(new Float32Array(position.count*3),3)
for(let i=0;i<position.count;i++){
 const color=colors[i%profile.length]
 tint.setXYZ(i,color.r,color.g,color.b)
 uv.setXY(i,.5+position.getX(i),.5+position.getZ(i))
}
bezel.setAttribute('color',tint)
mount(bezel,new T.MeshStandardMaterial({map:chamberFinish.wood.map,vertexColors:true,roughness:.36}),0,0,0,1,1,1,P/2)

const dial=paint(768,768,c=>{
 c.translate(384,384);c.scale(.75,.75)
 const enamel=c.createRadialGradient(-32,-42,90,0,0,505)
 for(const [t,col] of [[0,'#fffefa'],[.76,'#eff0ec'],[.93,'#e1e3df'],[.98,'#bbb9ad'],[1,'#716656']])
  enamel.addColorStop(t,col)
 c.fillStyle=enamel;c.fillRect(-512,-512,1024,1024)
 const ink='#14151b'
 c.fillStyle=c.strokeStyle=ink
 for(let i=0;i<60;i++){
  c.fillRect(-6,-487,12,13);c.rotate(P/30)
 }
 // Condensed upright strokes, clockmaker's IIII and square minute punches.
 const advance=ch=>ch==='I'?20:43
 for(const num of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
  let x=0
  for(const ch of num)x-=advance(ch)/2
  for(const ch of num){
   if(ch==='I')c.fillRect(x+5,-458,10,148)
   else{
    c.beginPath();c.moveTo(x+5,-458);c.lineTo(x+(ch==='X'?38:22),-310)
    c.moveTo(x+38,-458);c.lineTo(x+(ch==='X'?5:22),-310)
    c.lineWidth=9;c.stroke()
   }
   x+=advance(ch)
  }
  c.rotate(P/6)
 }
 // Pierced steel hands, fixed at 11:20. Bake the stand-off shadow into
 // the enamel, with the longer hand crossing the four o'clock batons.
 const hand=(angle,path,y,w,h)=>{
  c.save();c.rotate(angle)
  c.fill(new Path2D(path))
  c.beginPath();c.ellipse(0,y,w,h,0,0,2*P);c.lineWidth=15;c.stroke()
  c.restore()
 }
 for(const shadow of [true,false]){
  c.save()
  if(shadow){c.translate(4,9);c.fillStyle=c.strokeStyle='#30222a36'}
  hand(-P/9,'M-27 0L-10 -69L-8 -187H8L10 -69L27 0Z M-8 -256L-5 -385L0 -400L5 -385L8 -256Z',-222,61,40)
  hand(2*P/3,'M-25 0L-9 -51L-6 -127H6L9 -51L25 0Z M-9 -180L-6 -444L0 -463L6 -444L9 -180Z',-154,28,28)
  c.beginPath();c.arc(0,0,36,0,2*P);c.fill()
  c.restore()
 }
 // Bent window reflections in the glass; no transparent second surface.
 for(const [x,y,a,w,h] of [[-278,-246,-.13,27,45],[-389,-175,-.06,22,32],[-100,-323,-.09,21,30],[282,-127,.1,17,58]]){
  c.save();c.translate(x,y);c.rotate(a)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   c.fillStyle=j===1?'#f7fcff88':'#f7fcff47'
   c.fillRect(i*w-j*j*1.5,j*h,w-3,h-4)
  }
  c.restore()
 }
})
dial.anisotropy=4
mount(new T.CircleGeometry(.19,80),new T.MeshStandardMaterial({map:dial,roughness:.27}),0,0,.113,1,1,1)
bead(black,0,0,.115,.008,.008,.005)
}

{
batch.scene=hall
// Ceremonial Dannebrog: hoist along the staff, split fly falling vertically.
const silk=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.83,map:paint(448,896,c=>{
 c.fillStyle='#be092e';c.fillRect(0,0,448,896)
 c.fillStyle='#fff9ee';c.fillRect(192,0,64,896);c.fillRect(0,192,448,64)
})})
const cloth=new T.PlaneGeometry(1,1,56,36),{position,uv}=cloth.attributes
const angle=.59,dx=Math.cos(angle),dy=Math.sin(angle)
for(let i=0;i<position.count;i++){
 const u=uv.getX(i),v=1-uv.getY(i)
 const along=1.48+2*u,drop=4*v-1.28*Math.max(0,2*v-1)*(1-Math.abs(2*u-1))
 const gather=1-Math.exp(-1.35*drop),phase=7*P*u+.55*Math.sin(6*u+drop)
 const fold=Math.sin(phase)+.32*Math.sin(1.84*phase+.3)
 position.setXYZ(i,dx*along+gather*(.42-.93*u+.045*Math.cos(phase)),
  dy*along-drop-.03-gather*(.18*Math.sin(P*u)+.045*fold),
  gather*(.145*fold+.09*Math.sin(5*u+drop)))
 uv.setY(i,1-drop/4)
}
cloth.computeVertexNormals()
const staff=new T.CylinderGeometry(.032,.046,3.7,16)
for(const s of [-1,1]){
 const at=t=>[s*(12.96-dx*t),8.25+dy*t,0]
 box(chamberFinish.walnut,s*12.88,8.25,0,.24,.68,.37)
 box(chamberFinish.brass,s*12.74,8.25,0,.055,.54,.27)
 obj(staff,chamberFinish.walnut,...at(1.85),1,1,1,0,0,s*(P/2-angle))
 for(const t of [.32,1.48,3.48,3.64])orb(chamberFinish.brass,...at(t),.063,.063,.063)
 orb(chamberFinish.brass,...at(3.74),.098,.098,.098)
 obj(cloth,silk,...at(0),1,1,1,s===1?P:0)
}
}
}
