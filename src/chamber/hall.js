import {galleryReturn,plasterCast} from './plaster.js'
import {buildSoffit,pendantX,pendantZ} from './ceiling.js'
import * as T from 'three'

const P=Math.PI
// R-desks1 and R-dais0: the casement crossbars, president's oak cap and
// lower edges of the agenda boards form a single line across the platform.
const transom=4,sashHead=7.42

export function buildHall(geometry,timber,{mobile,hall}){
 const {box}=geometry
 const {chamberFinish}=timber
 const daylight=hallLights(hall,mobile)
 carpetFloor(geometry)
 buildSoffit(geometry,chamberFinish)
 for(let side=0;side<4;side++)wallLining(box,chamberFinish,side)
 const glass=galleryGlass(geometry)
 chamberWindows(geometry,chamberFinish)
 plasterPiers(geometry,chamberFinish)
 windowOrnaments(geometry,chamberFinish)
 pierFittings(geometry,chamberFinish)
 agendaBoards(geometry)
 presidentsBackboard(box,chamberFinish)
 return {daylight,glass}
}

function hallLights(hall,mobile){
 // Cool casement light, warm reflected fill and the existing pendant banks.
 hall.add(new T.HemisphereLight(0xebf3ff,0xf3e7dd,1.36))
 const daylight=new T.DirectionalLight(0xe1efff,1.46)
 daylight.position.set(-1.6,9.7,-4.2)
 daylight.target.position.set(0,0,3.15)
 // Broad window light fills in the sharp shadow of the lectern.
 daylight.shadow.intensity=.32
 // Start the light volume inside the room so the palace shell does not
 // eclipse the furniture. Only static geometry contributes to this bake.
 daylight.castShadow=true
 daylight.shadow.autoUpdate=false
 daylight.shadow.needsUpdate=true
 daylight.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048)
 Object.assign(daylight.shadow.camera,{left:-15,right:15,top:13,bottom:-11,near:4.85,far:22})
 daylight.shadow.normalBias=.012
 daylight.shadow.bias=-.00015
 hall.add(daylight,daylight.target)
 for(const x of pendantX)for(const z of pendantZ){
  const bulb=new T.PointLight(0xffead9,z===pendantZ[0]?20:14,12)
  bulb.position.set(x,6.42,z)
  hall.add(bulb)
 }
 return daylight
}

function carpetFloor({paint,rand,face}){
 // R-desks1: pale biscuit pile, with very little contrast between fibres.
 // Preserve all three RNG draws per tuft so the same members take their seats.
 const carpet=paint(512,512,c=>{
  const pile=['#b2a292','#bdad9c','#c3b4a2','#c9baa9','#d0c0af']
  c.fillStyle=pile[2];c.fillRect(0,0,512,512)
  for(let i=0;i<130000;i++){
   c.fillStyle=pile[Math.floor(rand()*pile.length)]
   c.fillRect(Math.floor(rand()*512),Math.floor(rand()*512),2,2)
  }
 })
 carpet.wrapS=carpet.wrapT=T.RepeatWrapping
 carpet.repeat.set(16,10);carpet.anisotropy=4
 const hallPile=new T.MeshStandardMaterial({map:carpet,color:0xe9d7c1,roughness:1})
 hallPile.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 roomUV=vMapUv/vec2(16.,10.);
  vec2 wall=(.5-abs(roomUV-.5))*vec2(26.,16.);
  float wash=smoothstep(.32,1.,roomUV.y);
  diffuseColor.rgb*=(.88+.12*smoothstep(0.,1.15,min(wall.x,wall.y)))*(1.+vec3(.09,.16,.28)*wash);
 `)
}
 face(hallPile,0,0,3,26,16,0,-P/2)
}

function wallLining(box,chamberFinish,side){
 const a=side*P/2,w=side%2?16:26,d=side%2?13:8
 function panel(m,u,y,v,l,h,b){
  // Both side galleries provide their own stepped lining up to the cornice.
  if(side%2&&y<11.98)return
  // The front joinery follows the three actual sash openings below.
  if(side===0&&y<=6.18)return
  if(side===2)return rearPanel()
  board()
  function board(){
   box(m,u*Math.cos(a)+(v-d)*Math.sin(a),y,3-u*Math.sin(a)+(v-d)*Math.cos(a),l,h,b,a)
  }
  function rearPanel(){
   // Stop the rear panelling at the baluster bed. The three recessed
   // boxes have their own lining between this rail and the upper deck.
   const bottom=y-h/2
   if(bottom>=4.29)return
   h=Math.min(h,4.29-bottom)
   y=bottom+h/2
   // Leave the central 5.4 m for the recessed plaster and door casing.
   if(!u){
    if(l>5.4)for(const s of [-1,1])box(m,s*(l/4+1.35),y,11-v,l/2-2.7,h,b,a)
    return
   }
   const cut=2.7-(Math.abs(u)-l/2)
   if(cut>=l)return
   if(cut>0){
    u+=Math.sign(u)*cut/2
    l-=cut
   }
   board()
  }
 }
 panel(chamberFinish.cream,0,8.5,-.21,w,9,.4)
 for(let j=0;j<w/2;j++)wallBay(panel,chamberFinish,side,j,j*2-w/2+1)
 for(let y of [.16,2.62,5.5,5.84,6])panel(y===5.84?chamberFinish.walnut:chamberFinish.edge,0,y,.19,w,.14,.36)
 for(let y of [6.18,11.98,12.25,12.57])panel(chamberFinish.white,0,y,.17,w,.17,.28)
 if(side)galleryRail(panel,chamberFinish,w,side)
}

function wallBay(panel,chamberFinish,side,j,x){
 panel(chamberFinish.oak,x,3,-.08,2,6,.22)
 for(let y of [1.32,4]){
  panel(chamberFinish.walnut,x,y,.058,1.8,2.44,.08)
  panel(chamberFinish.oak,x,y,.1,1.68,2.31,.1)
 }
 panel(chamberFinish.edge,x-.97,3,.1,.125,6,.2)
 // Front stiles belong to the three sash axes, not the two-metre grid.
 if(side===2){
 panel(chamberFinish.white,x-.91,9.4,.05,.22,6.4,.18)
 for(let y of [6.38,12.36])panel(chamberFinish.cream,x-.91,y,.18,.43,.33,.23)
 }
 // The Skejten linings replace the posts and plinth caps under the rear boxes.
 if(side===2&&Math.abs(x)<12)return
 if(side&&j%3===0){
  panel(chamberFinish.wood,x,3,.25,.48,6,.54)
  for(let y of [.5,5.48,5.78])panel(chamberFinish.edge,x,y,.3,.74,.22,.68)
 }
}

function galleryRail(panel,chamberFinish,w,side){
 panel(chamberFinish.walnut,0,4,.34,w,2,.1)
 panel(chamberFinish.edge,0,4.22,.68,w,.16,.4)
 // Stop the projecting apron at the inside edges of the outer rear piers.
 // The continuous upper bead and recessed backing clear the picture frames.
 if(side===2){
  for(const s of [-1,1])apron(s*11.05,3.9)
  return
 }
 apron(0,w)
 for(let x=-w/2;x<w/2;x+=.31)panel(chamberFinish.brass,x,3.55,.8,.034,1.2,.06)
 for(let x=-w/2;x<w/2;x+=4)panel(chamberFinish.wood,x,4.55,.63,.54,3,.55)
 function apron(x,length){
  // The oak lands on the upper edge of the projecting apron bead.
  panel(chamberFinish.oak,x,3.59,.65,length,1.2,.24)
  panel(chamberFinish.edge,x,2.91,.68,length,.16,.4)
 }
}

function galleryGlass({paint,rand}){
 return new T.MeshBasicMaterial({map:paint(256,512,c=>{
  const g=c.createLinearGradient(0,0,130,512)
  g.addColorStop(0,'#fffcf0')
  g.addColorStop(1,'#a4cded')
  c.fillStyle=g
  c.fillRect(0,0,256,512)
  for(let i=0;i<90;i++){
   c.fillStyle='#61889b15'
   c.fillRect(rand()*256,rand()*512,29,100)
  }
 })})
}

function courtView(c){
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function band(y,h,col){rect(0,y,1024,h,col)}
 // Inferred opposite wing. Leave a break between the two runs of windows.
 band(0,512,'#e1eef4')
 band(108,96,'#adc9d5')
 band(196,220,'#a4c7da')
 for(let i=0;i<16;i++)oppositeBay(i)
 for(const y of [189,198,277,349,408]){
  band(y,5,'#cce2ea');band(y+5,3,'#8fb4c9')
 }
 rect(448,81,128,335,'#daebf2')
 rect(448,285,128,131,'#b3d2e1')
 for(let x=454;x<576;x+=17)rect(x,289,3,121,'#95becf')
 rect(448,342,128,57,'#a6c8d8')
 rect(448,396,128,20,'#88b2c8')
 // Bottom strip is sampled on a second plane, receding to the wing's foot.
 band(416,96,'#a8cddd')
 for(let y=416;y<512;y+=8){
  band(y,1,'#93bacd')
  for(let x=y%16;x<1024;x+=16)rect(x,y,1,8,'#94bed0')
 }
 band(437,2,'#d5e8ed');band(455,2,'#d5e8ed')

 function oppositeBay(i){
  const x=i*64
  rect(x+4,200,4,212,'#d0e3e9')
  rect(x+6,108,2,79,'#c7dee5')
  if(i%3===0){
   rect(x+10,87,10,35,'#c6d9df');rect(x+8,85,14,6,'#a4bfcf')
  }
  for(const y of [145,217,291,363]){
   const h=y===145?27:y===363?38:50
   rect(x+17,y-5,30,h+10,'#d0e5eb')
   rect(x+20,y,24,h,i%3?'#689db9':'#7daeca')
   rect(x+31,y,2,h,'#bedfe9');rect(x+20,y+h*.38,24,3,'#c4e7ed')
   rect(x+16,y+h+3,32,3,'#89b4c8')
  }
 }
}

// Sweep the same stepped section up both jambs and over the fanlight.
// Baked skylight in the deep rebate, a rolled outer bead and a dark quirk.
function sashReveal(bottom,head){
 const profile=[
  [1.50,-4.655,0x806f60],[1.50,-4.538,0xe3d8c6],[1.565,-4.538,0xc0ad98],
  [1.575,-4.55,0x8c8276],[1.585,-4.51,0xf6f1e5],[1.614,-4.49,0xe3ded3],
  [1.624,-4.495,0xa99f95],[1.64,-4.46,0xe6edf0],[1.68,-4.31,0xc7d1d6],
  [1.71,-4.25,0xafa79e],[1.715,-4.22,0xf4eee2],[1.744,-4.212,0xd2c7ba],
  [1.755,-4.245,0x776b5e],[1.77,-4.245,0x988b7e],[1.78,-4.20,0xd4cabc],
  [1.799,-4.185,0xf3efe4],[1.823,-4.19,0xe4ddcf],[1.84,-4.215,0xb7ad9e],
  [1.84,-4.67,0x766c61]
 ]
 return sweepReveal(profile,bottom-head)
}

// The outer plaster band starts on the oak cornice, not at sill level.
function fanBand(head){
 return sweepReveal([
  [1.836,-4.29,0x988b7e],[1.99,-4.29,0xe9e1d5],[2.005,-4.34,0xbfb5a7],
  [2.005,-5.025,0x958777]
 ],6.24-head)
}

function sweepReveal(profile,foot){
 const pos=[],rgb=[],idx=[],n=profile.length
 const tones=profile.map(([,,color])=>new T.Color(color))
 for(let j=-1;j<=65;j++){
  const a=P*Math.max(0,Math.min(64,j))/64
  const dx=Math.cos(a),dy=Math.sin(a),base=j<0||j>64?foot:0
  const light=.98-.29*dy+.045*dx
  profile.forEach(([r,z],k)=>{
   const i=pos.length/3
   pos.push(r*dx,base+r*dy,z)
   const color=tones[k]
   rgb.push(color.r*light,color.g*light,color.b*light)
   if(j>=0&&k)idx.push(i-n-1,i-n,i,i-n-1,i,i-1)
  })
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 return geo
}

// R-dais0 and R-desks1: pale daylight from the floor, a much bluer
// view down into the court from the public gallery. One view across all bays.
function chamberWindows({paint,sky,obj,box,orb,face,cyl},chamberFinish){
 const bottom=1.09,rail=transom,head=sashHead
 const view=paint(1024,512,courtView)
 view.wrapS=T.RepeatWrapping
 const pane=new T.ShaderMaterial({
  uniforms:{outside:{value:view},skyMap:{value:sky},levels:{value:new T.Vector3(bottom,rail,head)}},
  vertexShader:`varying vec3 point,ray;
   void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    point=p.xyz;
    vec4 world=modelMatrix*p;
    ray=(world.xyz-cameraPosition)*mat3(modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`uniform sampler2D outside,skyMap;
   uniform vec3 levels;
   varying vec3 point,ray;
   void main(){
    vec2 local=vec2(point.x-7.*floor(point.x/7.+.5),point.y-levels.z);
    vec2 span=point.y<levels.y?levels.xy:levels.yz;
    vec2 cell=vec2(local.x/.49,5.*(point.y-span.x)/(span.y-span.x));
    // Slight differences in the old lights, without breaking the distant horizon.
    float tint=sin(dot(floor(cell),vec2(4.27,8.52)));
    float fan=step(0.,local.y);
    tint=mix(tint,0.,fan);
    vec2 slope=ray.xy/max(.01,-ray.z)+.002*tint+.0009*sin(13.*point.yx);
    float depth=min(27.,(point.y+8.4)/max(.001,-slope.y));
    vec2 hit=point.xy+depth*slope;
    vec2 uv=vec2(.5+hit.x/56.,(416.-15.*(hit.y+8.4)+3.5*(27.-depth))/512.);
    vec3 court=texture2D(outside,vec2(uv.x,1.-uv.y),.65).rgb;
    // Same panorama and bearing as the canal, exposed for the room.
    // R-dais0: near-white sky; R-desks1: cooler masonry below the skyline.
    vec3 dir=normalize(ray);
    vec2 weatherUV=vec2(.755+atan(dir.z,dir.x)*.159155,.5+asin(clamp(dir.y,0.,1.))*.31831);
    vec3 daylight=vec3(.57,.79,.92)+4.2*texture2D(skyMap,weatherUV,.65).rgb;
    float haze=smoothstep(-.16,.28,dir.y);
    court=court*vec3(.50,1.65,3.)+vec3(.45,.44,.36)*haze;
    vec3 col=mix(court,daylight,smoothstep(10.,15.,hit.y));
    // Recess shadow at the curved soffit and the putty edges of each light.
    float radius=length(vec2(local.x,max(0.,local.y)));
    if(point.y>10.)radius=1.5*max(abs(local.x)/1.26,abs(point.y-11.04)/.84);
    vec2 edge=abs(fract(cell)-.5);
    float shade=.17*smoothstep(1.23,1.51,radius)
               +.075*(1.-fan)*smoothstep(.37,.5,max(edge.x,edge.y))
               +.08*(1.-smoothstep(.09,.24,abs(local.y)));
    col*=1.-shade+.028*tint;
    gl_FragColor=vec4(col,1.);
    // The HDR pass maps after resolve; direct-to-canvas maps here.
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const reveal=sashReveal(bottom,head),band=fanBand(head)
 const cast=galleryReturn(obj,chamberFinish.cream)
 sashCurtains(obj,head)
 // Cool reflected light in the reveal, warm backlit rails against the sky.
 const enamel=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.16,1.23,1.29)})
 const sash=new T.MeshStandardMaterial({color:0x8c8074,emissive:0x524a46,roughness:.5})
 const bead=new T.MeshStandardMaterial({color:0xb9a894,emissive:0x645545,roughness:.42})
 const fan=new T.CircleGeometry(1,64,0,P)
 const rings=[.55,1.05].map(r=>{
  const shape=new T.Shape()
  shape.absarc(0,0,r+.021,0,P,false)
  shape.absarc(0,0,r-.021,P,0,true)
  shape.closePath()
  return new T.ExtrudeGeometry(shape,{depth:.062,bevelEnabled:false,curveSegments:26})
 })
 for(const x of [-7,0,7]){
  chamberSash(x)
  upperLight(x,box,face,pane,sash,bead,chamberFinish.white,cast)
  for(const a of [-1,1]){
   cyl(chamberFinish.cream,x+2.01*a,8.82,-4.52,.23,5.51)
   cyl(chamberFinish.white,x+2.01*a,11.61,-4.52,.4,.32)
  }
 }

 function chamberSash(x){
  face(pane,x,(head+bottom)/2,-4.64,3.05,head-bottom)
  obj(fan,pane,x,head,-4.64,1.525,1.525,1)
  obj(reveal,enamel,x,head,0,1,1,1)
  obj(band,enamel,x,head,0,1,1,1)
  for(const g of rings)obj(g,sash,x,head,-4.636,1,1,1)
  for(const j of [-2,-1,1,2]){
   const a=j*P/6,u=x+.75*Math.sin(a),v=head+.75*Math.cos(a)
   box(sash,u,v,-4.597,.042,1.51,.068,0,0,-a)
   box(bead,u,v,-4.56,.017,1.5,.012,0,0,-a)
  }
  meetingStile(x,head,head+1.5,.186)
  casement(x,bottom+.095,rail-.144)
  casement(x,rail+.144,head-.14)
  // Two closing rails with a recessed joint, rather than a single
  // projecting shelf. Keep the joint on the agenda board datum.
  box(0x483a30,x,rail,-4.55,3.14,.046,.2)
  for(const a of [-1,1]){
   box(sash,x,rail+a*.079,-4.542,3.16,.13,.186)
   box(bead,x,rail+a*.079,-4.447,3.16,.109,.032)
  }
  for(const y of [bottom,head]){
   const h=y===head?.28:.19
   box(sash,x,y,-4.53,3.16,h,.21)
   box(bead,x,y,-4.417,3.2,h-.078,.048)
   box(bead,x,y+h/2-.022,-4.392,3.24,.037,.086)
   box(bead,x,y-h/2+.011,-4.421,3.19,.027,.059)
  }
  box(chamberFinish.cream,x,head-.09,-4.271,3.54,.085,.38)
  box(bead,x,bottom-.1,-4.37,3.7,.092,.58)
 }

 function meetingStile(x,base,top,w){
  const h=top-base,y=(top+base)/2
  box(sash,x,y,-4.56,w,h,.15)
  for(const a of [-1,1])box(bead,x+a*w/4,y,-4.473,w/2-.016,h,.035)
 }

 function casement(x,sill,lintel){
  const h=lintel-sill,y=(sill+lintel)/2,w=.224
  meetingStile(x,sill,lintel,w)
  // Six lights across. Allow for the wide paired stile before dividing
  // each leaf into three equal openings.
  const pitch=(1.505-w/2+.023)/3
  for(const a of [-1,1])for(const j of [1,2]){
   const u=x+a*(w/2-.023+j*pitch)
   box(sash,u,y,-4.592,.046,h,.074)
   box(bead,u,y,-4.552,.021,h,.019)
  }
  const step=(h+.056)/5
  for(let j=1;j<5;j++){
   const v=sill-.028+j*step
   box(sash,x,v,-4.598,3.01,.056,.062)
   box(bead,x,v,-4.57,3.01,.024,.02)
   if(j===1||j===4)catchPair(x,v,step,j===1)
  }
 }

 // Paired knobs line up with the first and last bars. Short catches
 // bridge the seam just beyond them, towards the ends of the leaf.
 function catchPair(x,v,step,lower){
  for(const a of [-1,1])orb(bead,x+a*.057,v,-4.45,.024,.024,.025)
  const t=v+(lower?-1:1)*step*.23
  box(0x67513a,x,t,-4.447,.095,.015,.024,0,0,lower?-.49:-.16)
  orb(0x67513a,x+.041,t-(lower?.022:.007),-4.444,.017,.017,.019)
 }
}

// R-desks0 from below and R-dais0 across the platform: the pale folds
// hang from the straight head to the sill, just proud of the jamb.
function sashCurtains(obj,head){
 const cloth=new T.PlaneGeometry(1,1,40,8)
 const {position,uv}=cloth.attributes
 const colors=[]
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=uv.getY(i),drop=1-v
  const phase=u*9*P+.38*Math.sin(13*u+4*v)
  const fold=Math.sin(phase)+.23*Math.sin(phase*2)
  const light=.71+.32*fold-.2*v**18-.14*drop**45
  colors.push(light,light,light)
  position.setXYZ(i,(u-.5)*(.29+.085*drop),v+.001*drop*fold,.049*fold)
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cloth.computeVertexNormals()
 const voile=new T.MeshStandardMaterial({color:0xfffaeb,emissive:0x524f47,
  vertexColors:true,roughness:1,side:T.DoubleSide})
 for(const x of [-7,0,7]){
  const base=x?1.1:transom+.006
  for(const s of [-1,1])obj(cloth,voile,x+s*1.539,base,-4.125,1,head-.12-base,1)
 }
}

// Paired casements with a high transom. Leave the
// blinds up; the projecting box is visible with the earlier tapestry.
function upperLight(x,box,face,pane,sash,bead,white,cast){
 const y=11.04
 // Build the returns from the backing at -5.01 to the plaster face.
 cast(x,9.58,-4.85,4.02,1.24,.34)
 face(pane,x,y,-4.952,2.52,1.68)
 for(const s of [-1,1]){
  cast(x+s*1.635,y,-4.85,.75,1.68,.34)
  box(white,x+s*1.31,y,-4.675,.098,1.68,.12)
  box(white,x,y+s*.84,-4.664,2.75,.07,.15)
  box(sash,x+s*1.24,y,-4.89,.082,1.68,.14)
  box(sash,x,y+s*.813,-4.89,2.48,.078,.14)
  box(bead,x+s*.63,y,-4.914,.033,1.6,.062)
  box(bead,x+s*.037,y,-4.831,.055,1.61,.043)
 }
 box(sash,x,y,-4.89,.139,1.63,.133)
 for(const i of [-2,-1,0,2])box(bead,x,y+i*.28,-4.916,2.45,.031,.061)
 box(sash,x,y+.28,-4.868,2.5,.1,.152)
 box(bead,x,y+.28,-4.787,2.52,.053,.02)
 box(white,x,10.195,-4.705,2.85,.05,.52)
}

// Just Nielsen-Sondrup, 1923–25. Order from the floor facing the chair
// (Folketingssalen, 2016). The outer pair follows the proud oak returns.
function plasterPiers({box,obj},{cream,white,edge,walnut,top}){
 const plaster=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const cast=galleryReturn(obj,cream)
 const plasterwork=plasterCast()
 const sprig=leafSprig(plasterwork)
 const arch=nicheArch(plasterwork)
 const corbel=rolledSupport(plasterwork)
 const oak=new T.MeshBasicMaterial({color:0xb27548,vertexColors:true})
 for(const [x,subject] of [[-10.7,wisdom],[-3.5,vigilance],[3.5,justice],[10.7,truth]]){
  const outer=Math.abs(x)>7,z=outer?-4.451:-4.68
  const w=outer?1.12:1.26
  // Sink the central ground behind the flanking plaster. Keep the
  // niche returns solid when seen edge-on from the side galleries.
  cast(x,9.074,(z-5.25)/2,2*w,5.64,4.99+z)
  for(const s of [-1,1])
   cast(x+s*(w+.62)/2,9.074,z-.085,w-.62,5.64,.11)
  obj(arch,plaster,x,6.76,z,1,1,1)
  for(const s of [-1,1]){
   box(white,x+s*(w-.042),9.06,z-.006,.066,5.6,.104)
   for(let i=0;i<16;i++)obj(sprig,plaster,x+s*(w-.218),6.46+i*.327,z-.019,1,1,1)
  }
  obj(corbel,oak,x,5.81,z,1,1,1)
  box(walnut,x,6.149,z+.39,1.024,.07,.53)
  box(edge,x,6.205,z+.392,1.125,.05,.56)
  box(top,x,6.245,z+.397,1.2,.03,.59)
  for(const [y,h,l,d] of [[6.31,.1,1.74,.81],[6.4,.08,1.58,.74],[6.55,.22,1.24,.68],[6.71,.1,1.28,.79]])
   box(h===.22?cream:white,x,y,z-.13+d/2,l,h,d)
  const figure=nicheFigure(plasterwork,subject)
  obj(figure,plaster,x,6.76,z,1,1,1)
 }
}

// A hollow undercut and paired leaf scrolls beneath the abacus. The
// inner consoles stop just above the heads of the two agenda boards.
function rolledSupport({form,roll,cast}){
 form([[0,0,.26,.055,.04],[.026,0,.31,.23,.124],[.08,0,.345,.39,.189],
  [.184,0,.365,.50,.241],[.288,0,.368,.52,.248],[.34,0,.36,.481,.229]],20,.81)
 for(const s of [-1,1]){
  const curl=[]
  for(let i=0;i<=19;i++){
   const a=i*.35,r=.157-.0066*i
   curl.push([s*(.203-r*Math.cos(a)),.196+r*.79*Math.sin(a),.575+.044*Math.cos(a),.044-.00155*i])
  }
  roll(curl)
  for(let i=0;i<3;i++){
   const u=.18+i*.102
   roll([[0,.035,.43,.01],[s*u*.6,.067,.5,.03],[s*u,.12,.554-i*.037,.033],
    [s*(u+.08),.244,.543-i*.067,.024],[s*(u+.094),.304,.493-i*.05,.004]])
  }
 }
 roll([[0,.029,.435,.009],[0,.124,.58,.057],[0,.254,.61,.038],[0,.31,.608,.016]])
 return cast()
}

function leafSprig({sheet,cast}){
 // Repeated paired leaves on the vertical borders, with a folded midrib.
 for(const s of [-1,1])for(let k=0;k<2;k++){
  sheet(4,3,(i,j)=>{
   const t=j/3,u=i-1,w=.006+.057*Math.sin(P*t)
   return [s*(.012+.124*t)+u*w,.16*k+.22*t-.52*s*u*w,
    .015+Math.sin(P*t)*(.057-.03*Math.abs(u)),.8+.23*t]
  })
 }
 sheet(5,3,(i,j)=>{
  const w=j%2?.052:.012
  return [(i-1)*w,.081*j,.041+(i===1?w:0),.94]
 })
 return cast()
}

function nicheArch({sheet,roll,cast}){
 // Stepped architrave: the same section turns through the head of the niche.
 const mould=[[.62,-.13,.53],[.62,.018,.71],[.648,.064,1],[.675,.072,1.08],[.701,.041,.72],
  [.715,.04,.68],[.73,.088,1],[.773,.081,1],[.79,.004,.76],[.79,-.03,.64]]
 sheet(27,mould.length,(i,j)=>{
  const [r,z,l]=mould[i],a=P*Math.max(0,Math.min(24,j-1))/24
  return [r*Math.cos(a),j===0||j===26?-.31:4.29+r*Math.sin(a),z,l]
 })
 // Fill the spandrels above the rounded opening up to the cornice.
 sheet(2,25,(i,j)=>{
  const a=P*(1-i/24)
  return [.79*Math.cos(a),j?5.134:4.29+.79*Math.sin(a),-.026,.98]
 })
 for(const s of [-1,1]){
  // Inward-turning volutes and the pendant foliage below the crown.
  const curl=[]
  for(let i=0;i<=18;i++){
   const a=i*.39,r=.22-.0106*i
   curl.push([s*(.28+r*Math.sin(a)),4.57+r*Math.cos(a),.089,.054-.0017*i])
  }
  roll(curl,.99,6)
  roll([[s*.04,4.78,.09,.04],[s*.14,4.62,.085,.075],[s*.12,4.48,.08,.04],[0,4.33,.07,.008]])
 }
 roll([[0,4.71,.13,.01],[0,4.53,.145,.076],[0,4.27,.1,.012]])
 return cast()
}

function nicheFigure(clay,subject){
 const {sheet,cast}=clay
 // Contact shade in the recess, widening at the elbows.
 sheet(25,15,(i,j)=>{
  const u=(i-7)*.09,v=j===24?4.29+Math.sqrt(.41-u*u):j*.18-.12
  const edge=Math.max(Math.abs(u)-(v<1.8?.29:.41),v-2.85)
  const gap=Math.min(edge,Math.hypot(u,v-3.23)-.2)
  return [u,v,-.112,.955-.53*Math.exp(-7*Math.max(0,gap))-.12*(u/.63)**6]
 })
 // Keep the drapery free of the ground, toes on the projecting ledge.
 clay.pose(new T.Matrix4().makeTranslation(0,0,.035),()=>subject(clay))
 return cast()
}

// Shift the hips over the supporting foot and turn the free toe out.
// The return under the hem is visible from the floor.
function tunic({form},hip,step,lift){
 for(const s of [-1,1]){
  const u=s*.17,d=s*step
  form([[0,u,.35+d,.01,.01],[0,u,.35+d,.1,.18],[.07,u+s*.04,.36+d,.115,.19],
   [.16,u,.27+d,.078,.115],[.32,u,.23,.09,.09]],9,.9)
 }
 form([[.18,0,.24,.012,.01],[.125+lift,.01,.247,.355,.177,0],[.34,0,.234,.357,.18,.2],
  [.74,hip,.235,.333,.19,1],[1.04,hip,.245,.34,.21,1.6],
  [1.52,hip,.216,.373,.21,2.8],[1.86,hip,.205,.385,.216,3.9],
  [2.12,hip*.6,.21,.286,.185,4.6],[2.25,0,.21,.286,.182,5.1],
  [2.58,-hip*.4,.216,.365,.235,5.6],[2.76,-hip*.42,.2,.39,.188,6],
  [2.86,-hip*.42,.2,.244,.16],[2.9,0,.2,.111,.105]],28)
 form([[2.8,0,.21,.14,.12],[3.08,0,.21,.106,.12]])
}

function gaze(clay,h,yaw,bow){
 const turn=new T.Matrix4().makeRotationFromEuler(new T.Euler(bow,yaw,0,'YXZ'))
 turn.setPosition(h,3.2,.25).multiply(new T.Matrix4().makeTranslation(-h,-3.2,-.25))
 clay.pose(turn,()=>faceAndHair(clay,h))
}

function faceAndHair({form,roll},h){
 form([[2.969,h,.32,.044,.061],[3.02,h,.28,.112,.129],[3.144,h,.263,.169,.16],
  [3.207,h,.258,.174,.148],[3.27,h,.262,.18,.169],[3.397,h,.24,.155,.145],[3.45,h,.23,.062,.08]],16)
 form([[3.09,h,.425,.014,.014],[3.115,h,.43,.042,.044],[3.236,h,.402,.026,.027]],8)
 roll([[h-.062,3.073,.404,.003],[h,3.064,.418,.016],[h+.062,3.073,.404,.003]],.84,5)
 for(const s of [-1,1]){
  roll([[h+s*.025,3.176,.415,.006],[h+s*.067,3.182,.406,.014],[h+s*.109,3.177,.38,.006]],.69,5)
  roll([[h+s*.014,3.219,.413,.009],[h+s*.072,3.229,.401,.024],[h+s*.132,3.204,.36,.008]],.99,5)
  roll([[h,3.32,.391,.053],[h+s*.135,3.354,.326,.072],[h+s*.18,3.27,.25,.063],
   [h+s*.181,3.125,.19,.052],[h+s*.125,3.04,.126,.024]],.86)
 }
 form([[3.04,h,.17,.114,.095],[3.246,h,.178,.204,.174],[3.4,h,.219,.172,.143],[3.471,h,.211,.085,.089],[3.483,h,.2,.006,.007]],12,.91)
}

// A broad loop of mantle hangs from the elbow. One hand at the
// clasp, the other under the short sloping roll across the waist.
function wisdom(clay){
 const {roll}=clay
 tunic(clay,-.095,.062,.105)
 gaze(clay,.058,.41,.13)
 roll([[-.22,2.77,.22,.07],[-.385,2.68,.243,.152],[-.522,2.496,.329,.128],
  [-.504,2.411,.428,.114],[-.349,2.49,.508,.106],[-.212,2.596,.519,.071],
  [-.098,2.63,.504,.084,.056],[.012,2.659,.444,.019]],1,10)
 roll([[.24,2.779,.204,.077],[.422,2.634,.237,.147],[.489,2.342,.323,.114],
  [.461,2.175,.42,.103],[.332,2.037,.494,.083],[.214,1.936,.539,.095],[.093,1.92,.557,.02]],1,10)
 roll([[-.137,1.956,.56,.003],[-.131,1.957,.56,.079],[.425,2.105,.493,.086],[.43,2.106,.493,.002]],.95,12)
 for(let i=0;i<3;i++){
  const d=i*.087
  roll([[-.51,2.514,.288,.066],[-.527,2.24-d,.344,.082],[-.436,2.12-d,.441,.067],
   [-.232,2.005-d,.47,.06],[.01,2.017-d,.469,.056],[.368,2.125,.388,.016]])
  roll([[.036,2.714,.398,.019],[.231,2.726-d,.422,.045],[.446,2.656-d,.331,.074],[.512,2.481-d,.174,.017]])
  roll([[.326,1.35+d,.292,.022],[.177,.951+d,.413,.053],[-.108,.57+d,.439,.052],[-.34,.218+d,.331,.016]])
 }
 roll([[-.427,1.83,.303,.026],[-.264,1.632,.445,.07],[.148,1.418,.447,.072],[.32,1.167,.315,.019]])
}

function vigilance(clay){
 tunic(clay,.067,-.022,0)
 gaze(clay,.035,.23,-.047)
 mantleAndArms(clay.roll,true,.035)
}

function justice(clay){
 tunic(clay,-.066,.045,.055)
 gaze(clay,-.035,-.23,.085)
 mantleAndArms(clay.roll,false,-.035)
}

// High hand at the edge of the veil, low
// hand gathering the folds, with a loose end falling beside the knee.
function truth(clay){
 const {roll}=clay
 tunic(clay,.085,-.067,.014)
 gaze(clay,-.046,-.37,.237)
 for(const s of [-1,1]){
  roll([[-.042,3.488,.277,.057],[s*.139-.04,3.404,.26,.092],[s*.242-.024,3.16,.193,.094],
   [s*.313,2.923,.18,.124],[s*.418,2.701,.188,.128],[s*.45,2.42,.125,.043]])
 }
 roll([[.225,2.778,.187,.062],[.377,2.653,.232,.124],[.464,2.41,.349,.112],
  [.457,2.351,.449,.106],[.369,2.52,.508,.098],[.273,2.795,.432,.072],
  [.213,2.938,.376,.086,.055],[.171,3.091,.318,.018]],1,10)
 roll([[-.226,2.768,.175,.057],[-.416,2.596,.226,.139],[-.487,2.344,.309,.116],
  [-.455,2.224,.387,.096],[-.353,2.119,.476,.075],[-.224,2.058,.521,.098,.064],[-.114,2.036,.49,.018]],1,10)
 for(let i=0;i<3;i++){
  const d=.105*i
  roll([[.216,2.901,.351,.032],[.327,2.579,.412,.059],[.374,2.21-d,.408,.08],
   [.207,2.024-d,.478,.071],[-.032,1.96-d,.47,.051],[-.273,2.077,.415,.029]])
  roll([[-.27,2.057,.394,.033],[-.358+d*.56,1.674,.351,.069],
   [-.41+d,.842,.325+d*.48,.055],[-.46+d,.278+d,.235,.011]])
 }
 roll([[.421,1.742,.236,.017],[.331,1.504,.386,.051],[.072,1.294,.456,.062],[-.23,1.13,.37,.017]])
}

function mantleAndArms(roll,veiled,h){
 // Vigilance gathers the cloth at her waist; Justice lifts one hand
 // across the breast, reversing the diagonal of the gathered skirt.
 for(let k=0;k<3;k++){
  const drop=.155*k,s=veiled?1:-1
  roll([[-s*.29,2.17-drop,.299,.025],[-s*.22,1.966-drop,.41,.068],[-s*.112,1.824-drop,.454,.085],
   [s*.12,1.63-drop,.466,.079],[s*.267,1.45-drop,.4,.06],[s*.332,1.2-drop,.344,.039],[s*.335,.74-drop,.272,.009]])
 }
 if(veiled){
  for(const s of [-1,1])roll([[h,3.464,.23,.054],[h+s*.166,3.393,.216,.081],[h+s*.214,3.216,.164,.094],
   [s*.271,2.977,.128,.097],[s*.404,2.719,.135,.135],[s*.44,2.35,.124,.095],[s*.363,1.69,.13,.016]],.94)
  roll([[-.44,2.3,.277,.037],[-.256,2.127,.412,.066],[.062,2.027,.466,.054],[.348,2.1,.401,.021]])
  for(let i=0;i<2;i++)roll([[-.29,2.776,.283,.026],[-.21,2.642-i*.081,.42,.048],
   [.023,2.507-i*.114,.461,.043],[.253,2.422-i*.128,.375,.026],[.323,2.405-i*.137,.266,.012]])
 }else{
  roll([[.295,2.779,.255,.027],[.249,2.603,.41,.054],[.116,2.455,.451,.069],
   [-.102,2.343,.41,.062],[-.29,2.274,.321,.016]])
  roll([[.39,2.302,.302,.053],[.407,2.034,.346,.12],[.364,1.514,.31,.096],[.274,.533,.254,.029]],.95)
 }
 const hand=veiled?2.185:2.552
 roll([[-.264,2.796,.19,.073],[-.368,2.692,.212,.133],[-.427,2.459,.254,.116],
  [-.457,2.321,.306,.102],[-.411,2.264,.39,.11],[-.32,2.272,.466,.112],
  [-.156,hand,.526,.072],[-.044,hand+.039,.534,.088,.054],[.064,hand+.083,.514,.022]],1,10)
 roll([[.27,2.795,.175,.064],[.379,2.694,.205,.138],[.438,2.484,.224,.114],[.463,2.34,.265,.112],
  [.441,2.225,.339,.092],[.379,2.138,.402,.074],[.286,2.083,.46,.091,.069],[.186,2.094,.469,.023]],1,10)
}

function windowOrnaments({obj,orb,shadow},chamberFinish){
 // F-q: paired sprays follow the arch up to the oval cartouche.
 const leaves=leafSprig(plasterCast())
 const plaster=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 for(let x of [-7,0,7]){
  orb(chamberFinish.cream,x,9.56,-4.489,.48,.6,.23)
  for(const s of [-1,1])for(let i=0;i<8;i++){
   const a=.06+i*.157
   obj(leaves,plaster,x+s*1.909*Math.cos(a),sashHead+1.909*Math.sin(a),-4.294,.79,.96,1,0,0,s*a)
  }
 }
 // R-desks1: short neck, raised green body and a narrow foot seated
 // on the stone cap at 1.0935. Keep the mouth open from the gallery.
 const vessel=sillVessel()
 const glaze=new T.MeshStandardMaterial({color:0x315857,vertexColors:true,roughness:.27,metalness:.12})
 for(const x of [-7,7]){
  obj(vessel,glaze,x,1.0935,-4.18,1,1,.8)
  shadow(x,-4.18,.55,.39,1.095)
 }
}

function turned(points,n=24){
 return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n)
}

function sillVessel(){
 const profile=[[0,0],[.143,0],[.146,.025],[.12,.052]]
 // Stagger the bosses from course to course, fading into the shoulder.
 for(let i=0;i<=24;i++){
  const t=i/24
  profile.push([.129+.131*Math.sin(P*t)**.68,.065+.77*t])
 }
 profile.push([.092,.855],[.097,.878],[.113,.884],[.113,.903],[.083,.903],[.077,.81],[0,.785])
 const g=turned(profile,48),pos=g.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),a=2*P*Math.floor(i/profile.length)/48
  const t=(y-.065)/.77
  const relief=t>0&&t<1?Math.sin(P*t)*Math.sin(10*a+21*t)*Math.sin(31*t-2*a):0
  const k=1+.088*relief,light=i%profile.length>=profile.length-3?.23:1+.45*relief
  pos.setXYZ(i,pos.getX(i)*k,y,pos.getZ(i)*k)
  colors.push(light,light,light)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

// R-desks0/1: the fittings are on the inner cheeks, clear of the
// standard on the pier face. Both lower units turn towards the aisle.
function pierFittings({box,obj,orb,iron,shadow},{oak,walnut,brass}){
 const pedestal=turned([[0,0],[.289,0],[.289,.102],[.264,.131],[.241,.157],
  [.24,.758],[.25,.78],[.285,.806],[.293,.85],[.276,.874],[.235,.872],[.143,.788],[0,.786]])
 const bowl=turned([[.24,.868],[.28,.88],[.284,.903],[.268,.914],[.251,.909],
  [.225,.886],[.164,.846],[.086,.824],[0,.823]])
 const metal=new T.MeshStandardMaterial({color:0xbeb4a3,roughness:.26,metalness:.48})
 const basket=turned([[0,0],[.142,0],[.182,.372],[.19,.385],[.187,.401],
  [.173,.401],[.169,.37],[.129,.026],[0,.026]],16)
 const grille=new T.MeshStandardMaterial({color:0x16171a,roughness:.84})
 for(const s of [-1,1]){
  const x=s*9.605,yaw=-s*.48
  box(walnut,s*9.74,3.141,-4.467,.167,1.337,.211)
  box(iron,x,3.616,-4.39,.369,.376,.283,yaw)
  box(grille,x-s*.07,3.615,-4.256,.336,.334,.021,yaw)
  box(iron,s*9.67,2.833,-4.38,.191,.805,.212,yaw)
  box(grille,s*9.617,2.833,-4.278,.16,.762,.02,yaw)
  // Cap the pitched panel joints with a square oak arris. The end
  // fields terminate at the stiles of the 8.84–9.85 and 9.85–11.52 runs.
  for(const [u,z,w] of [[9.345,-4.635,.706],[10.685,-4.406,1.366]])
   for(const y of [2.48,3.98,5.53])
    box(walnut,s*u,y-.103,z+.066,w,.023,.02)
  // The turned base dies into the return. Leave the basin hollow.
  obj(pedestal,oak,x,0,-4.372,1,1,.8)
  obj(bowl,metal,x,0,-4.372,1,1,.8)
  orb(metal,s*9.81,1.015,-4.414,.036,.101,.082)
  orb(metal,s*9.719,1.024,-4.414,.121,.034,.034)
  orb(metal,s*9.621,1.003,-4.414,.029,.054,.03)
  obj(basket,brass,s*9.06,0,-4.39,1,1,.78)
  shadow(x,-4.372,.67,.56,.003)
  shadow(s*9.06,-4.39,.39,.31,.003)
 }
}

function agendaBoards({paint,box,iron,face}){
 // Both boards carry the same agenda, with the speaker at the foot (R-dais0).
 // The heading is about 1/20 of the glass height. Leave the broad blank
 // field between the item and speaker instead of filling it with type.
 const agenda=paint(960,540,c=>{
  const field=c.createLinearGradient(0,540,960,0)
  field.addColorStop(0,'#124e57')
  field.addColorStop(1,'#1c7884')
  c.fillStyle=field
  c.fillRect(0,0,960,540)
  c.fillStyle='#f8ffff'
  function line(y,size,text){
   c.font='bold '+size+'px Arial, sans-serif'
   c.fillText(text,22,y)
  }
  line(56,32,'Eksempel')
  line(116,24,'Dagsorden pkt. 1')
  line(148,21,'1. behandling')
  line(486,20,'Forhandling')
  line(516,20,'Taler: Ordføreren')
 })
 agenda.anisotropy=4
 const screen=new T.MeshBasicMaterial({map:agenda,toneMapped:false})
 // Keep a little more of each glyph at aisle distance while retaining
 // mipmaps for oblique views from the gallery.
 screen.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor *= texture2D(map, vMapUv, -0.5);')
 }
 const centre=transom+1.782/2
 for(const x of [-3.5,3.5]){
  // Recessed mounting rails, exposed side return and a narrow lip around the glass.
  for(const y of [centre-.38,centre+.38])box(iron,x,y,-4.62,1.84,.092,.7)
  box(0x687074,x,centre,-4.228,3.198,1.812,.118)
  box(iron,x,centre,-4.156,3.21,1.824,.036)
  face(screen,x,centre,-4.13,3.168,1.782)
 }
}

function presidentsBackboard(box,chamberFinish){
 const {oak,top,walnut,edge}=chamberFinish
 const field=oak.clone()
 field.color.setHex(0xa66c39)
 // Three recessed fields on the president's oak backboard (R-desks1).
 // Keep the plinth fixed; fit the fields up to the stepped cornice.
 box(oak,0,(transom+.05)/2,-4.19,3.58,transom-.05,.23)
 const panel=(m,x,z,w,bottom,inset,d)=>{
  const h=transom-inset-bottom
  box(m,x,bottom+h/2,z,w,h,d)
 }
 panel(walnut,0,-4.067,3.56,1.01,.12,.022)
 for(const [x,w] of [[-1.228,.852],[0,1.424],[1.228,.852]]){
  panel(field,x,-4.052,w,1.18,.25,.026)
  for(const s of [-1,1])
   panel(edge,x+s*(w/2+.009),-4.043,.018,1.18,.25,.028)
 }
 for(const s of [-1,1]){
  for(const x of [.757,1.72])panel(field,s*x,-4.036,.058,1.11,.2,.075)
  panel(oak,s*1.768,-4.038,.04,1.11,.2,.072)
  // Low capped returns across the back of the two lower landings.
  box(oak,s*1.79,1.33,-3.965,1.70,1.06,.11)
  box(walnut,s*1.79,1.81,-3.9,1.70,.052,.045)
  box(top,s*1.79,1.87,-3.958,1.71,.064,.186)
 }
 box(field,0,transom-.184,-4.033,3.56,.116,.08)
 box(walnut,0,transom-.108,-4.032,3.56,.036,.086)
 box(top,0,transom-.074,-4.021,3.58,.032,.106)
 box(edge,0,transom-.048,-4.028,3.57,.02,.092)
 box(top,0,transom-.019,-4.017,3.58,.038,.116)
 daisLandings(box,chamberFinish,field)
}

function daisLandings(box,{oak,cream,walnut,edge,top},field){
 box(oak,0,.39,-3.3,6.68,.78,1.52)
 box(cream,0,.79,-3.3,6.68,.02,1.52)
 box(oak,0,.945,-3.3,1.88,.29,1.52)
 box(cream,0,1.1,-3.3,1.88,.02,1.52)
 for(const s of [-1,1]){
  box(oak,s*1.06,.8775,-3.3,.24,.155,1.52)
  box(cream,s*1.06,.965,-3.3,.24,.02,1.52)
  box(walnut,s*3.233,.802,-3.25,.065,.005,1.04)
  // October 2025 stair detail: below the rounded enclosure the lower
  // two nosings fan outwards. Keep the inside edge against the rail.
  for(let i=0;i<4;i++){
   const flare=i>=2?.14:0
   const x=s*(2.99+flare/2),z=-2.54+.27*i,h=.8-.2*i
   if(i){
    box(field,x,(h-.022)/2,z-.135,.70+flare,h-.022,.27)
    box(cream,x,h-.011,z-.125,.71+flare,.022,.29)
    box(edge,x,h-.168,z+.003,.70+flare,.022,.01)
   }else box(cream,x,h-.011,z+.01,.71+flare,.022,.02)
   box(walnut,x,h-.0385,z+.004,.71+flare,.033,.032)
   box(top,x,h-.061,z+.004,.71+flare,.012,.032)
  }
 }
}
