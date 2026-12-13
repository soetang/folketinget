import * as T from 'three'

const P=Math.PI

export function buildGrandStair(geometry,timber,rooms){
const {obj,box,orb,face,cyl,paint,shadow}=geometry
const {glow,brass}=timber
const {marble}=rooms

{
// Grand entrance stairs. Ground-local: 9 risers, a 2m landing, then 27 risers.
// R-landing1 / R-stair2. Bake the small occlusion gradients into the
// mouldings and stone profiles: the foyer lights don't cast stair shadows.
function relief(){
 const pos=[],uv=[],rgb=[],index=[]
 function quad(...corners){
  const n=pos.length/3
  for(const [x,y,z,u,v,l] of corners){
   pos.push(x,y,z);uv.push(u,v);rgb.push(l,l,l)
  }
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 return {quad,finish}
}
const carving=relief(),steps=relief()
// Local sequence keeps grain and mineral flecks independent of the scene seed.
let state=3071
const noise=()=>((state=state*16807%2147483647)/2147483647)
const stoneMap=paint(256,256,c=>{
 c.fillStyle='#625f58';c.fillRect(0,0,256,256)
 for(let i=0;i<27000;i++){
  c.fillStyle=i%3?'#1e1b172d':'#fff9e833'
  c.fillRect(noise()*256,noise()*256,.5+noise()*1.7,.45+noise())
 }
})
stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.anisotropy=8
const graphite=new T.MeshStandardMaterial({map:stoneMap,vertexColors:true,roughness:.43})
const border=new T.MeshStandardMaterial({map:stoneMap,color:0x817e78,roughness:.37})
const strip=new T.MeshStandardMaterial({color:0xe9cd94,emissive:0x463418,roughness:.27,metalness:.34})
// The face of each board runs with the member; small medullary rays cross it.
const grain=paint(512,256,c=>{
 c.fillStyle='#ffe9cb';c.fillRect(0,0,512,256)
 for(let i=0;i<410;i++){
  c.strokeStyle=i%3?'#70351327':'#fff9dc88'
  c.lineWidth=.25+noise()*1.5
  c.beginPath()
  for(let x=0;x<=512;x+=8)c.lineTo(x,i*.63+3*Math.sin(P*x/256+i*.034)+.61*Math.cos(P*x/64+i*.18))
  c.stroke()
 }
 for(let i=0;i<620;i++){
  c.fillStyle=i%3?'#fff5ce62':'#6f351a36'
  c.fillRect(noise()*512,noise()*256,1+noise()*5,.5+noise()*1.4)
 }
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=8
const honey=new T.MeshStandardMaterial({map:grain,color:0x9e7350,roughness:.35})
const quarter=honey.clone()
quarter.map=grain.clone();quarter.map.rotation=P/2
quarter.color.setHex(0x805939)
const oak=honey.clone();oak.vertexColors=true
const shadowLine=0x492c1b,bead=0xa77851

// Mitred frame, quirk, hollow and a bevel into the recessed floating field.
// Local +z faces out. The short closed cheek at the foot follows the rake.
function panel(x,y,z,yaw,w,h,slope=0){
 const a=Math.sin(yaw),b=Math.cos(yaw),scale=Math.min(1,w/.38,h/.44)
 const point=(u,v,d,l)=>[x+b*u+a*d,y+v+slope*u,z-a*u+b*d,v+z,u+x,l]
 const ring=(inset,d,l)=>{
  const u=w/2-inset*scale,v=h/2-inset*scale
  return [[-u,-v],[u,-v],[u,v],[-u,v]].map(([r,t])=>point(r,t,d*scale,l))
 }
 let rim=ring(0,0,.47)
 for(const profile of [[.009,.012,1.05],[.022,.013,1.1],[.026,.018,1.36],
  [.032,.018,1.17],[.038,.009,.64],[.041,.003,.29],[.047,.003,.44],
  [.064,.011,.97],[.069,.011,.84]]){
  const next=ring(...profile)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   carving.quad(rim[i],rim[j],next[j],next[i])
  }
  rim=next
 }
 carving.quad(...rim)
}
function newel(x,y,z,w=.25,d=w){
 const foot=w===.319,sill=foot?.423:.266
 box(quarter,x,y+.55,z,w,1.09,d)
 box(honey,x,y+sill/2,z,w+.023,sill,d+.023)
 for(const [h,b,t,m] of [
  [.063,.043,.126,honey],[.136,.037,.021,bead],
  [sill-.045,.033,.014,shadowLine],[sill-.022,.049,.029,honey],[sill,.04,.016,bead],
  [.937,.022,.025,bead],[.958,.04,.017,shadowLine],[.98,.054,.03,honey],
  [1.01,.071,.029,bead],[1.058,.081,.068,honey],[1.105,.046,.026,bead]
 ])box(m,x,y+h,z,w+b,t,d+b)
 for(let i=0;i<4;i++){
  const t=i*P/2,a=i%2?d:w,b=i%2?w:d
  panel(x+b/2*Math.sin(t),y+(sill+.934)/2,z+b/2*Math.cos(t),t,a-.018,.909-sill)
 }
}
const spindle=new T.LatheGeometry([
 [.052,0],[.052,.085],[.056,.098],[.056,.125],[.041,.154],
 [.029,.218],[.028,.29],[.046,.38],[.062,.45],[.064,.51],
 [.058,.56],[.039,.61],[.031,.622],[.031,.64],[.047,.656],[.047,.684],
 [.029,.7],[.022,.765],[.027,.834],[.042,.896],[.052,.91],[.052,1]
].map(([r,h])=>new T.Vector2(r,h)),10)
const tint=[]
for(let i=0;i<spindle.attributes.position.count;i++){
 const h=spindle.attributes.position.getY(i)
 const l=h<.12||h>.9?.36:h>.61&&h<.656?.29:.68
 tint.push(l,l,l)
}
spindle.setAttribute('color',new T.Float32BufferAttribute(tint,3))

// Sweep level sections along each incline: the ends are plumb at the
// posts, and the spindle feet and necks seat inside both rebated rails.
function rail(x,y,z,X,Y,Z,closed=false){
 const run=Math.hypot(X-x,Z-z),dx=(X-x)/run,dz=(Z-z)/run,k=(Y-y)/run
 // Window light catches the polished crown above the darker moulding.
 const point=(t,[v,h,l])=>{
  const crown=Math.max(0,(h-.99)/.083)
  const light=l*(.91+.64*crown)
  return [x+dx*t-dz*v,y+k*t+h,z+dz*t+dx*v,t,h+v,light]
 }
 function sweep(profile,from=.078,to=run-.095){
  const outline=[...profile,...profile.slice().reverse().map(([v,h,l])=>[-v,h,l])]
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   carving.quad(point(from,a),point(from,b),point(to,b),point(to,a))
  }
 }
 sweep([[-.101,k?-.19:-.011,.56],[-.101,.153,.86],[-.095,.169,.48],
  [-.095,.18,.35],[-.113,.193,1.04],[-.113,.216,1.18],[-.096,.227,.79],[-.096,.242,1.14]])
 sweep([[-.079,.858,.43],[-.079,.881,.69],[-.092,.894,1.19],[-.092,.918,1.08],
  [-.082,.93,.53],[-.082,.944,.39],[-.105,.959,.93],[-.115,.99,1.1],
  [-.115,1.032,1.21],[-.106,1.055,1.3],[-.079,1.073,1.26]])
 const n=Math.round((run-.32)/.186),spacing=(run-.32)/n
 if(closed){
  const end=.16+2*spacing,mid=(.16+end)/2
  sweep([[-.081,.235,.71],[-.081,.865,.71]],.16,end)
  box(quarter,x+dx*end,y+k*end+.55,z+dz*end,.198,.629,.044)
  for(const side of [-1,1])
   panel(x+side*.081,y+k*mid+.55,z+dz*mid,side*P/2,end-.2,.59,-side*dz*k)
 }
 for(let i=closed?2:0;i<n;i++){
  const t=.16+(i+.5)*spacing
  obj(spindle,oak,x+dx*t,y+k*t+.204,z+dz*t,.88,.696,.88)
 }
}
// R-landing1: glazed court return opposite the low iron lunettes.
const alabaster=0xf6efdf,sandstone=0xc6b399,frame=0xe6d7b9,ironwork=0x342f28
const opal=new T.MeshStandardMaterial({color:0xbac8cb,emissive:0xabbcda,roughness:.34})
const amber=new T.MeshStandardMaterial({color:0xffe6af,emissive:0xc2985f})
// A straight jamb and true curved soffit with a recessed fanlight.
function reveal(r,h){
 const shape=new T.Shape()
 shape.moveTo(-1.75,1.58);shape.lineTo(-r,1.58);shape.lineTo(-r,h)
 shape.absarc(0,h,r,P,0,true)
 shape.lineTo(r,1.58);shape.lineTo(1.75,1.58)
 shape.lineTo(1.75,5.8);shape.lineTo(-1.75,5.8);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.235,bevelEnabled:false,curveSegments:20})
 return shadeReveal(g,.235)
}
// Cooler and deeper at the back of the plaster reveal and under the vault.
const plaster=new T.MeshStandardMaterial({color:alabaster,vertexColors:true,roughness:.89})
function shadeReveal(g,depth){
 const {position,normal}=g.attributes,colors=[]
 for(let i=0;i<position.count;i++){
  const t=position.getZ(i)/depth
  const l=normal.getZ(i)>.9?1:.59+.33*t
  colors.push(l,l,l+.025*(1-t))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}
const arch=reveal(1.34,3.54),lunette=reveal(.87,1.95)
// Continuous plaster soffits between the springing blocks, below the lip.
const web=new T.Shape()
web.absellipse(0,4.125,1.75,1.42,P,0,true,0)
web.lineTo(1.75,5.64);web.lineTo(-1.75,5.64);web.closePath()
const cove=shadeReveal(new T.ExtrudeGeometry(web,{depth:.265,bevelEnabled:false,curveSegments:26}),.265)
// R-landing1: pool the light against the plaster without adding per-bay lights.
const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffdea2');g.addColorStop(.33,'#ffbf6b80');g.addColorStop(1,'#ffbb5000')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
// Small repeating relief below the rail: shaded egg, rolled rim and dart.
// Instance one run along all four lips. Its local +Z faces the stair.
const ovolo=relief()
for(let i=0;i<80;i++){
 const u=(i+.5)*.175-7
 const pt=(x,y,d,l)=>[u+x,y,d,0,0,l]
 for(const k of [-1,1]){
  const lower=pt(0,-.061,.012,.51),upper=pt(0,.061,.017,1.11)
  const belly=pt(0,.009,.047,1.02),edge=pt(k*.057,.011,.006,.6)
  const a=pt(k*.047,-.044,.009,.52),b=pt(k*.056,.054,.013,1.12)
  const facet=(...p)=>ovolo.quad(...(k<0?p.reverse():p))
  facet(lower,a,edge,belly);facet(belly,edge,b,upper)
  facet(pt(k*.085,-.06,.025,.64),pt(k*.087,.063,.029,1.23),b,edge)
 }
}
const eggCourse=ovolo.finish()
// The first frosted screen backs onto the landing. Beyond it two rows
// of openings have different pitches: 3.5 m at the well, 4.75 m along
// the outer passage. Keep a solid return where the north lift intervenes.
const arcadeShape=new T.Shape()
arcadeShape.moveTo(-1.75,0)
arcadeShape.absellipse(0,0,1.39,1.58,P,0,true)
arcadeShape.lineTo(1.75,0);arcadeShape.lineTo(1.75,2.14)
arcadeShape.lineTo(-1.75,2.14);arcadeShape.closePath()
const arcadeDepth=.86
const arcadeWeb=shadeReveal(new T.ExtrudeGeometry(arcadeShape,
 {depth:arcadeDepth,bevelEnabled:false,curveSegments:18}),arcadeDepth)
// The two arcades have different pitches. Half groins spring at each
// row and meet on a straight crown; the last crown dies into the straight
// underside of the guard cornice. Local x=0 at crown, x=1 at arch.
const halfGroin=relief()
for(const sign of [-1,1]){
 const face=(...p)=>halfGroin.quad(...(sign<0?p.reverse():p))
 const ring=i=>{
  const angle=i*P/48,a=Math.sin(angle),h=Math.cos(angle)
  const pt=(x,z)=>[x,4.18+1.3185*h,sign*z,x,z,.68+.28*h]
  return [pt(a,a),pt(1,a),pt(a,1)]
 }
 for(let i=0;i<24;i++){
  const [a,b,c]=ring(i),[d,e,f]=ring(i+1)
  face(a,b,e,d);face(a,d,f,c)
 }
}
const returnVault=halfGroin.finish()
function courtReturn(dir,Z){
 const brick=0x6a3431
 // Close the narrow strip between the first respond and the lift shaft.
 const startBay=dir<0?4.5:3.5
 if(dir<0){
  box(alabaster,38.09,2.9,Z(3.47),.62,5.8,.08)
  box(alabaster,37.83,2.9,Z(4),.13,5.8,1.02)
  box(marble,38.24,.006,Z(4),.96,.046,1)
  box(alabaster,38.24,5.73,Z(4),.96,.15,1)
  box(alabaster,36.2,2.9,Z(4.44),3.35,5.8,.12)
 }else{
  box(alabaster,37.3,2.91,Z(.05),2.28,5.81,.1)
  box(alabaster,36.22,2.91,Z(4),.12,5.81,1.12)
 }
 for(const s of dir<0?[4.5,14]:[14]){
  const z=Z(s===14?13.872:4.628)
  box(quarter,36.65,.754,z,4.15,1.46,.096)
  box(honey,36.65,1.498,z,4.15,.095,.15)
  box(brick,36.65,.136,z,4.15,.204,.18)
 }
 // Abaci, recessed stone necks and broad square shafts. The second row
 // frames the existing ground passage without reducing its clear width.
 for(const [x,pitch,start,n] of [[36.81,(14-startBay)/3,startBay,3],[34.93,4.75,4.5,2]]){
  const k=pitch/3.5
  for(let i=0;i<=n;i++){
   const end=i===0||i===n
   const z=Z(start+pitch*i+(i===0?1:i===n?-1:0)*.18*k)
   const w=(end?.36:.72)*k
   box(alabaster,x,1.87,z,.84,3.74,w)
   for(const [y,h,d,m] of [[.135,.207,.975,brick],[.276,.076,.941,sandstone],
     [3.226,.074,.902,sandstone],[3.432,.338,.965,sandstone],
     [3.422,.24,.983,frame],[3.641,.095,1.046,sandstone],[3.714,.054,1.09,frame]])
    box(m,x,y,z,d,h,w+d-.84)
   if(i<n)obj(arcadeWeb,plaster,x-arcadeDepth/2,3.73,Z(start+pitch*(i+.5)),k,1,1,P/2)
  }
 }
 // Tuck the springing into the arch faces. On the south, continue the
 // same rhythm over the recessed first screen alongside the flight.
 const span=(14-startBay)/3
 for(let i=0;i<2;i++)
  obj(returnVault,plaster,35.87,0,Z(6.875+4.75*i),.52,1,2.375,P)
 for(let i=dir<0?0:-1;i<3;i++){
  const z=Z(startBay+(i+.5)*span)
  if(i>=0)obj(returnVault,plaster,35.87,0,z,.52,1,span/2)
  obj(returnVault,plaster,38.72,0,z,1.91,1,span/2,P)
 }
 // Low oak rail on the passage side, below the cross-stair sightline.
 box(quarter,34.92,.454,Z(9.25),.34,.86,9.5)
 box(honey,34.92,.906,Z(9.25),.44,.085,9.5)
 box(brick,34.92,.145,Z(9.25),.41,.226,9.5)
 // Three-light sashes at the far court wall, set behind deep plaster
 // cheeks. Carry the masonry through the adjoining wall and vault.
 box(alabaster,31.03,2.915,Z(9.25),.16,5.83,9.5)
 for(const s of [6.875,11.625]){
  const z=Z(s)
  box(opal,31.14,2.78,z,.042,3.85,2.86)
  for(const a of [-1,1]){
   box(alabaster,31.195,2.89,z+a*1.8925,.227,5.78,.965)
   box(frame,31.25,2.78,z+a*1.413,.155,3.86,.078)
  }
  for(let i=1;i<12;i++)box(frame,31.195,2.78,z+(i-6)*.234,.071,3.85,i%4?.028:.073)
  for(let i=1;i<12;i++)box(frame,31.192,.86+i*.32,z,.059,i===8?.086:.028,2.79)
  box(alabaster,31.19,5.236,z,.225,1.09,2.86)
  box(honey,31.19,.442,z,.221,.827,2.86)
  box(marble,31.208,.854,z,.254,.093,3.02)
  box(brick,31.21,.138,z,.229,.214,4.75)
  // Keep the drop on the stair side of the capitals.
  const x=37.91
  cyl(brass,x,4.816,z,.023,1.53)
  cyl(brass,x,4.066,z,.22,.11,.08)
  orb(glow,x,3.84,z,.238,.256,.238)
  orb(brass,x,3.582,z,.061,.052,.061)
  shadow(x,z,2.41,1.85,.042)
 }
}
function wells(dir,Z){
 courtReturn(dir,Z)
 for(const side of [-1,1]){
  // The south screen can sit behind the responds. The north screen
  // is pulled up to the lift casing instead.
  const x=side<0&&dir>0?36.4:41+side*2.59,yaw=-side*P/2
  const glazed=side<0
  const bays=glazed?1:4,length=bays*3.5
  box(alabaster,x+side*.07,2.911,Z(length/2),.135,5.81,length)
  box(marble,41+side*2.35,.002,Z(7),.73,.046,14)
  for(const s of [.05,13.95])box(alabaster,41+side*2.32,2.91,Z(s),.7,5.81,.1)
  for(let j=0;j<bays;j++){
   const z=Z(1.75+3.5*j)
   // u is parallel to the run; v increases into the well.
   const B=(m,u,y,v,w,h,d,angle=0)=>box(m,x-side*v,y,z+side*u,w,h,d,yaw,0,angle)
   const small=!glazed&&j<2
   if(glazed||small){
    const r=small?.87:1.34,h=small?1.95:3.54
    obj(small?lunette:arch,plaster,x,0,z,1,1,1,yaw)
    B(small?amber:opal,0,(1.59+h+r)/2,.016,2*r+.02,h+r-1.59,.025)
    if(small){
     // Diamond leadwork and a central oval in the low round-headed grille.
     for(const a of [-1,1])for(let i=-5;i<=5;i++)
      B(ironwork,i*.305,2.39,.046,.017,1.56,.024,a*.64)
     B(ironwork,0,1.937,.077,1.78,.06,.09)
     orb(ironwork,x-side*.096,2.403,z,.015,.282,.197)
     orb(amber,x-side*.106,2.403,z,.015,.256,.17)
     for(const k of [-1,1]){
      const u=k*1.41
      face(wash,x-side*.241,2.235,z+side*u,.935,1.32,yaw)
      B(brass,u,2.328,.258,.049,.245,.056)
      B(brass,u,2.344,.337,.036,.034,.185)
      orb(brass,x-side*.421,2.321,z+side*u,.057,.048,.057)
      orb(glow,x-side*.421,2.224,z+side*u,.077,.094,.077)
     }
    }else{
     for(let i=1;i<12;i++)B(frame,(i-6)*.223,3.62,.068,i%4?.024:.071,2.56,.06)
     for(let i=0;i<=9;i++)B(frame,0,2.53+i*.25,.068,2.71,i===4?.071:.024,.066)
     for(const k of [-1,1]){
      const u=k*.623
      B(shadowLine,u,1.232,.105,1.24,2.43,.148)
      for(const [y,h] of [[.454,.678],[1.596,1.458]]){
       panel(x-side*.179,y,z+side*u,yaw,1.116,h)
      }
      B(quarter,k*1.282,1.238,.247,.155,2.462,.148)
      orb(brass,x-side*.295,1.13,z+k*.111,.057,.044,.044)
     }
     for(const [y,h,v,m] of [[2.391,.1,.264,honey],[2.482,.108,.248,shadowLine],[2.56,.058,.285,bead]])
      B(m,0,y,v,2.8,h,.148)
     // Stylised folded leaves in the narrow carved band below the fanlight.
     for(let i=-10;i<=10;i++){
      const u=i*.126
      for(const k of [-1,1]){
       const p=(a,b,d,l)=>[x-side*d,2.482+b,z+side*(u+k*a),a,b,l]
       const root=p(0,-.021,.32,.56),tip=p(.06,.029,.32,.82)
       const ridge=p(.027,.009,.35,1.4)
       const leaf=[root,p(.044,-.021,.329,.65),tip,p(.008,.028,.33,1.09)]
       if(k<0)leaf.reverse()
       carving.quad(leaf[0],leaf[1],ridge,leaf[3])
       carving.quad(leaf[2],leaf[3],ridge,leaf[1])
      }
     }
    }
   }else B(alabaster,0,3.69,.122,3.5,4.22,.226)
   if(!glazed){
    B(shadowLine,0,.833,.14,3.5,1.652,.192)
    for(let i=-1;i<=1;i++){
     B(quarter,1.16*i,.859,.249,1.123,1.41,.03)
     panel(x-side*.264,.859,z+side*1.16*i,yaw,1.073,1.327)
    }
    for(const [y,h,m] of [[.108,.163,honey],[1.557,.051,bead],[1.632,.099,honey],[1.715,.057,bead],[1.782,.075,honey]])
     B(m,0,y,.27,3.5,h,.178)
   }else for(const k of [-1,1])B(quarter,k*1.55,.873,.143,.4,1.707,.239)
   if(!glazed&&j<3){
    // Paired clerestory lights, divided by a miniature stone pier.
    B(sandstone,0,4.03,.244,1.49,.89,.053)
    for(const k of [-1,1]){
     B(amber,k*.335,4.033,.273,.611,.706,.021)
     B(sandstone,0,4.03+k*.402,.31,1.602,.097,.141)
     B(frame,0,4.03+k*.302,.323,.187,.117,.146)
    }
    B(frame,0,4.03,.315,.094,.544,.12)
   }
   obj(cove,plaster,x-side*.22,0,z,1,1,1,yaw)
   for(const k of [-1,1]){
    for(const [y,h,w,v] of [[3.71,.074,.21,.304],[3.91,.336,.302,.341],[4.12,.091,.337,.4]])
     B(sandstone,k*(1.75-w/2),y,v,w,h,.19)
   }
  }
  // Pale projecting fascia and a shadow line below the oak guard.
  obj(eggCourse,plaster,41+side*2.049,5.647,Z(7),1,1,1,yaw)
  for(const [y,h,w,m] of [[5.536,.075,.504,sandstone],[5.647,.151,.60,frame],[5.765,.093,.69,alabaster],[5.894,.139,.715,frame],[5.988,.051,.747,alabaster]]){
   // Cut back the buried side of the lowest course to meet the crown.
   const inset=glazed&&y===5.536?.37:0
   box(m,41+side*(2.65-w/2)+inset/2,y,Z(7),w-inset,h,14)
  }
 }
}
// One shared stone flight mesh. Run increases along local +z. Above the
// black margins the darkening tightens against the skirt, not across the walk.
function course(s,top,depth,step){
 const h=step?1/6:.24
 const profile=step?[
  [0,-h,.34],[.017,-h+.011,.52],[.017,-h+.037,.82],
  [.017,-.071,.77],[.017,-.055,.33],[.003,-.047,.47],
  [.001,-.043,.97],[.001,-.006,.98],[.006,0,1.25],
  [.027,0,1.02],[depth-.075,0,.93],[depth-.016,0,.66],[depth,0,.38]
 ]:[[0,0,s===3?.79:.54],[.026,0,.99],[depth-.075,0,1],[depth,0,s===3?.54:.38]]
 const pt=([x,weight],[t,v,l])=>[x,top+v,s+t,x*1.25,(s+t+v)*1.25,l*weight]
 function band(cols){
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   for(let i=1;i<cols.length;i++){
    const u=cols[i-1],v=cols[i]
    steps.quad(pt(u,a),pt(u,b),pt(v,b),pt(v,a))
   }
  }
 }
 band([[-2,.11],[-1.69,.13],[-1.57,.21],[-1.47,.24]])
 band([[-1.47,.81],[-1.24,1],[-.494,1],[-.49,.57],[-.486,.98],
  [.486,.98],[.49,.57],[.494,1],[1.24,1],[1.47,.81]])
 band([[1.47,.24],[1.57,.21],[1.69,.13],[2,.11]])
}
for(const [start,base,count] of [[0,.03,9],[5,1.53,27]])
 for(let i=0;i<count;i++)course(start+i/3,base+(i+1)/6,1/3,true)
// One folded soffit through both flights and the intermediate landing.
// The pale plaster finish and moulded string are inferred. Keep the
// 24 cm section and the original stair line beneath the dark stone steps.
const lining=relief()
const profile=[
 [0,-.24,1],[1.73,-.24,.92],[1.89,-.24,.72],[1.935,-.24,.56],
 [1.948,-.256,.88],[1.998,-.256,.85],[2.012,-.24,1],
 [2.012,-.212,.93],[2.004,-.204,.64],[2.004,-.066,.96],
 [2.017,-.061,.61],[2.017,-.032,1],[1.997,-.032,.94],
 [1.997,-.003,.86],[0,-.003,.86]
]
const folds=[[0,.03],[3,1.53],[5,1.53],[14,6.03]]
for(let i=1;i<folds.length;i++){
 const [s,y]=folds[i-1],[t,h]=folds[i]
 for(const sign of [-1,1]){
  const pt=(a,b,[x,v,l])=>[sign*x,b+v,a,x,a,l]
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   const quad=[pt(s,y,a),pt(s,y,b),pt(t,h,b),pt(t,h,a)]
   lining.quad(...(sign<0?quad.reverse():quad))
  }
 }
}
const soffit=lining.finish()
for(const s of [3,4])course(s,1.53,1,false)
const flight=steps.finish()
for(const dir of [-1,1]){
 const Z=s=>-18.5+dir*(8.5+s)
 obj(flight,graphite,41,0,Z(0),1,1,1,dir===1?0:P)
 for(const [start,base,count] of [[0,.03,9],[5,1.53,27]]){
  for(let i=0;i<count;i++){
   const s=start+i/3,top=base+(i+1)/6
   box(border,41,top-1/12-.003,Z(s+(1/3+.018)/2),4,1/6-.006,1/3-.018)
   box(strip,41,top-.0025,Z(s+.009),2.94,.008,.017)
  }
 }
 obj(soffit,plaster,41,0,Z(0),1,1,1,dir===1?0:P)
 shadow(41,Z(0),4.56,.51,.035)

 wells(dir,Z)
 // F-vand: red mosaic turns across the threshold. Leave the first
 // riser fully exposed and seat the broad square newels on the second.
 const mosaic=0x6a3431
 for(const s of [-.375,14.18])box(mosaic,41,6.034,Z(s),4.58,.005,.14)
 for(const side of [-1,1]){
  const x=41+side*1.801,lip=41+side*2.023
  box(mosaic,41+side*2.22,6.034,Z(6.9),.14,.005,14.42)
  newel(x,.03+2/6,Z(.558),.319,.345)
  shadow(41+side*1.72,Z(.5),.55,.32,.033+2/6)
  const posts=[[.558,.03+2/6],[3,1.53],[5,1.53],[8,3.03],[11,4.53],[13.84,6.03]]
  for(let i=1;i<posts.length;i++){
   const [s,y]=posts[i],[u,h]=posts[i-1]
   if(i<posts.length-1)newel(x,y,Z(s))
   rail(x,h,Z(u),x,y,Z(s),i===1)
  }
  newel(41+side*1.916,6.03,Z(13.84),.462,.342)
  for(let i=0;i<4;i++){
   const s=3.5*i-.16
   newel(lip,6.03,Z(s),.272)
   rail(lip,6.03,Z(s),lip,6.03,Z(s+3.5))
  }
  rail(41,6.03,Z(-.16),lip,6.03,Z(-.16))
 }
 newel(41,6.03,Z(-.16),.272)
}
obj(carving.finish(),oak,0,0,0,1,1,1)
}
}
