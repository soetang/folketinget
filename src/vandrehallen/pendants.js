import * as T from 'three'

const P=Math.PI

export function createBasketLights(geometry){
const {batch,shapes,obj,orb,cyl,paint}=geometry

// The brass reflects bright windows above and the warm opals below.
// Share two small reflection maps across both heights of the hall.
function finishes(){
 function fill(c,g,stops){
  for(const [u,color] of stops)g.addColorStop(u,color)
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }
 const brass=paint(128,128,c=>{
  fill(c,c.createLinearGradient(51,0,77,128),[
   [0,'#61452c'],[.18,'#c39658'],[.24,'#fff2c1'],[.28,'#a47134'],
   [.39,'#463023'],[.45,'#78502a'],[.48,'#d59742'],[.51,'#462c1a'],
   [.59,'#754421'],[.72,'#e89b38'],[.77,'#fff3b9'],[.82,'#c27a2d'],[1,'#563721']
  ])
  fill(c,c.createLinearGradient(0,73,128,55),[
   [0,'#ffe9b100'],[.14,'#ffe9b100'],[.19,'#fff9deec'],[.24,'#ffecb100'],
   [.37,'#321a0f6b'],[.55,'#301a1000'],[.77,'#fff3bc00'],[.81,'#fff7d1cd'],[.88,'#fff3bc00']
  ])
 })
 const metal=color=>new T.MeshMatcapMaterial({matcap:brass,color,toneMapped:false})
 const opal=new T.MeshMatcapMaterial({vertexColors:true,toneMapped:false,matcap:paint(128,128,c=>{
  fill(c,c.createRadialGradient(64,68,0,64,64,64),[
   [0,'#ffffff'],[.62,'#fffef3'],[.84,'#fff5cd'],[.95,'#ffdf9e'],[1,'#edbb77']
  ])
  fill(c,c.createLinearGradient(0,58,128,70),[
   [0,'#fff0'],[.13,'#fff0'],[.18,'#fffd'],[.22,'#fff0'],[.84,'#fff0'],[.88,'#fffb'],[.9,'#fff0']
  ])
 })})
 return {bronze:metal(0xcab9ab),patina:metal(0x877967),gilt:metal(0xffffff),opal}
}

// The cast ribs flare into leaves at the rim, with light between them.
// Widen only across the bowl; the sweep lies entirely in the YZ plane.
function leaf(){
 const path=new T.CatmullRomCurve3([[.14,-.364],[.36,-.342],[.58,-.263],[.72,-.16],[.78,-.056]].map(([r,h])=>new T.Vector3(0,h,r)))
 const widths=[.021,.031,.023,.019,.027,.039,.034,.023,.045,.066,.049]
 const g=new T.TubeGeometry(path,widths.length-1,.017,6)
 const {position,normal}=g.attributes,v=new T.Vector3()
 for(let i=0;i<position.count;i++){
  const factor=widths[Math.floor(i/7)]/.017
  position.setX(i,position.getX(i)*factor)
  v.fromBufferAttribute(normal,i);v.x/=factor;v.normalize().toArray(normal.array,i*3)
 }
 return g
}

// Looking up from CjVUiJToo_v_N6jWDsQlSg, the stair baskets carry
// ten outer opals, five below and two cast ribs per outer bay.
function basket(x,z,y,H,size=1,arms=8){
const {bronze,patina,gilt,opal}=basket.finish??=finishes()
// All profiles are in metres, relative to the main hoop.
function turned(key,m,profile,n=16){
 if(!shapes[key]){
  const g=shapes[key]=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  if(m.vertexColors){
   const colors=[]
   for(let i=0;i<=n;i++)for(const [,,c=0xffffff] of profile)new T.Color(c).toArray(colors,colors.length)
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
 }
 return (r=0,h=0,t=0,s=1)=>obj(shapes[key],m,x+size*r*Math.sin(t),y+size*h,z+size*r*Math.cos(t),size*s,size*s,size*s,t)
}
function curl(key,m,width,points,steps){
 const g=shapes[key]??=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([r,h,a=0])=>new T.Vector3(a,h,r))),steps,width,5)
 return (t,h=0,s=1)=>obj(g,m,x,y+size*h,z,size*s,size*s,size*s,t)
}
function hoop(r,h,w,m){
 const g=shapes['basketHoop'+w]??=new T.TorusGeometry(1,w,6,40)
 obj(g,m,x,y+size*h,z,size*r,size*r,size*r,0,P/2)
}
// Bellied opal, rolled lower lip and amber shadow under the socket.
const shade=turned('basketOpal',opal,[
 [0,-.235],[.055,-.232,0xfff6d5],[.068,-.226,0xffdda1],[.069,-.216],
 [.062,-.197],[.066,-.151],[.098,-.076],[.101,-.048],[.092,-.025,0xfff9df],
 [.073,-.009,0xf1ba71],[0,-.009,0xe7a953]
],16)
const cap=turned('basketCap',gilt,[
 [0,-.016],[.087,-.016],[.091,-.006],[.085,.003],[.066,.009],
 [.045,.034],[.048,.043],[.024,.052],[.012,.077],[0,.077]
],12)
function lamp(r,h,t,s){
 cap(r,h,t,s);shade(r,h,t,s)
}

function suspension(){
 // Keep the spindle between the crown and rose even in the low bays.
 const drop=(H-y)/size,spindle=(drop+1.12)/2,scale=Math.min(1,(drop-1.44)/.48)
 cyl(patina,x,y+size*(drop+1.04)/2,z,.019*size,size*(drop-1.04))
 turned('basketRose',bronze,[[0,-.19],[.04,-.18],[.056,-.12],[.043,-.09],[.13,-.045],[.16,-.036],[.16,0]])(0,drop)
 const cage=curl('basketCage',bronze,.011,[[.016,-.24],[.085,-.125],[.14,-.045],[.11,0],[.14,.045],[.085,.125],[.016,.24]],12)
 for(let i=0;i<6;i++)cage(i*P/3,spindle,scale)
 for(const h of [spindle-.24*scale,spindle+.24*scale,1.28])orb(gilt,x,y+size*h,z,.042*size,.063*size,.042*size)
 turned('basketCrown',bronze,[[0,1.01],[.074,1.04],[.088,1.09],[.15,1.14],[.145,1.19],[.07,1.23],[.025,1.3],[0,1.3]])()
 hoop(.146,1.16,.085,gilt)
}

function upperBasket(){
 // F-vand: dark double rim and stays silhouette the stair baskets.
 const rim=arms===10?patina:bronze
 hoop(.78,.089,.024,rim);hoop(.78,-.056,.024,rim)
 hoop(.773,-.086,.014,gilt);hoop(.58,-.263,.024,gilt)
 // Opposed scrolls run around the rim, meeting at the lower rail.
 const volute=[[.78,.02,.036],[.774,.09,.11],[.76,.062,.18],[.76,-.008,.178],
  [.77,-.04,.125],[.78,-.005,.08],[.777,.04,.108],[.773,.019,.142]]
 const scroll=curl('basketScroll',rim,.011,[
  ...volute.map(([r,h,a])=>[r,h,-a]).reverse(),[.78,-.056],...volute
 ],28)
 const stay=curl('basketStay',patina,.012,[[.082,1.1],[.39,.6],[.78,.09],[.884,.056],[.9,-.027],[.9,-.236]],10)
 const crest=curl('basketCrest',rim,.011,[
  [.78,.09],[.837,.16],[.901,.145],[.913,.078],[.85,.064],[.849,.113],[.88,.113]
 ],12)
 const ribsPerArm=arms===10?2:3
 for(let i=0;i<arms*ribsPerArm;i++){
  const t=i*2*P/(arms*ribsPerArm)
  obj(rib,gilt,x,y,z,size,size,size,t)
  if(i%2===0)scroll(t)
  if(i%ribsPerArm===0){
   stay(t);crest(t)
   orb(gilt,x+size*.39*Math.sin(t),y+size*.6,z+size*.39*Math.cos(t),.027*size,.049*size,.027*size)
   lamp(.9,-.3,t,1)
  }
 }
}

function lowerBasket(){
 // A second, smaller open basket hangs below the stepped waist.
 turned('basketWaist',gilt,[
  [0,-.533],[.103,-.525],[.164,-.495],[.171,-.471],[.154,-.45],[.159,-.412],
  [.222,-.383],[.24,-.353],[.218,-.32],[.081,-.285],[.03,-.176],[0,-.176]
 ],24)()
 hoop(.226,-.354,.05,bronze);hoop(.16,-.444,.085,bronze)
 const bow=curl('basketBow',bronze,.012,[
  [.12,-.498],[.154,-.56],[.226,-.606],[.3,-.614],[.302,-.663,.033],[.291,-.7,.078]
 ],10)
 hoop(.3,-.614,.05,gilt);hoop(.3,-.7,.05,gilt)
 for(let i=0;i<12;i++){
  const t=i*P/6
  bow(t)
  obj(rib,gilt,x,y-.66,z,.385,.72,.385,t)
 }
 turned('basketFinial',gilt,[
  [0,-1.147],[.034,-1.118],[.032,-1.088],[.063,-1.054],[.053,-1.025],
  [.071,-.992],[.073,-.946],[.092,-.911],[.074,-.89],[.028,-.828],[.017,-.49],[0,-.49]
 ])()
 const hook=curl('basketHook',gilt,.009,[[.3,-.694],[.312,-.738],[.312,-.792]],4)
 for(let i=0;i<arms/2;i++){
  const t=(2*i+1)*2*P/arms
  hook(t);lamp(.312,-.839,t,.77)
 }
}

suspension()
const rib=shapes.basketLeaf??=leaf()
upperBasket()
// The 2013 hearth view shows a single ring and a turned pendant.
if(size===1)lowerBasket()
else turned('hearthFinial',gilt,[
 [0,-.8],[.052,-.76],[.068,-.7],[.055,-.66],[.105,-.62],[.084,-.56],
 [.17,-.47],[.16,-.43],[.225,-.375],[.19,-.32],[0,-.29]
])()
const bulb=new T.PointLight(0xffdaa4,26*size,10)
bulb.position.set(x,y-(size===1?.8:.42*size),z)
batch.scene.add(bulb)
}
return basket
}
