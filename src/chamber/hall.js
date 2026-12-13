import * as T from 'three'
import {royalLining} from './royal-box.js'

const P=Math.PI

export function buildHall(geometry,timber,{mobile,hall}){
 const {box}=geometry
 const {chamberFinish}=timber
 const daylight=hallLights(hall,mobile)
 carpetFloor(geometry)
 cofferedCeiling(box,chamberFinish)
 for(let side=0;side<4;side++)wallLining(box,chamberFinish,side)
 const glass=galleryGlass(geometry)
 chamberWindows(geometry,chamberFinish)
 plasterPiers(geometry,chamberFinish)
 windowOrnaments(geometry,chamberFinish)
 agendaBoards(geometry)
 presidentsBackboard(box,chamberFinish)
 rearDoorFrame(box,chamberFinish)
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
 for(const x of [-9,-3,3,9])for(const z of [0,6]){
  const bulb=new T.PointLight(0xffead9,z===0?20:14,12)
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

function cofferedCeiling(box,chamberFinish){
 box(chamberFinish.cream,0,13,3,27,.3,17)
 for(let i=-6;i<=6;i++)box(chamberFinish.white,i*2,12.77,3,.18,.2,16)
 for(let z=-5;z<=11;z+=2)box(chamberFinish.white,0,12.77,z,26,.2,.17)
}

function wallLining(box,chamberFinish,side){
 const a=side*P/2,w=side%2?16:26,d=side%2?13:8
 function panel(m,u,y,v,l,h,b){
  if(side===1)return royalLining(box,m,u,y,v,l,h,b)
  if(side===3&&v>=0){
   if(y<4.2)return
   // The old four-metre posts continue up behind the balustrade.
   if(y===4.55){y=5.095;h=1.91}
  }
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
   if(y<4.2){
    if(Math.abs(u)<2){
     if(l>6)for(let sign of [-1,1])box(m,sign*(l/4+1),y,11-v,l/2-2,h,b,a)
     return
    }
    // Terminate the lining 4 cm behind the 1.76 m jamb face. Keep the
    // outer edge of each board and its mouldings fixed at the next stile.
    const cut=1.8-(Math.abs(u)-l/2)
    if(cut>0){
     u+=Math.sign(u)*cut/2
     l-=cut
    }
   }
   board()
  }
 }
 panel(chamberFinish.cream,0,8.5,-.21,w,9,.4)
 for(let j=0;j<w/2;j++)wallBay(panel,chamberFinish,side,j,j*2-w/2+1)
 for(let y of [.16,2.62,5.5,5.84,6])panel(y===5.84?chamberFinish.walnut:chamberFinish.edge,0,y,.19,w,.14,.36)
 for(let y of [6.18,11.98,12.25,12.57])panel(chamberFinish.white,0,y,.17,w,.17,.28)
 if(side)galleryRail(panel,chamberFinish,w)
}

function wallBay(panel,chamberFinish,side,j,x){
 panel(chamberFinish.oak,x,3,-.08,2,6,.22)
 for(let y of [1.32,4]){
  panel(chamberFinish.walnut,x,y,.058,1.8,2.44,.08)
  panel(chamberFinish.oak,x,y,.1,1.68,2.31,.1)
 }
 panel(chamberFinish.edge,x-.97,3,.1,.125,6,.2)
 if(side%2===0){
 panel(chamberFinish.white,x-.91,9.4,.05,.22,6.4,.18)
 for(let y of [6.38,12.36])panel(chamberFinish.cream,x-.91,y,.18,.43,.33,.23)
 }
 if(side&&j%3===0){
  panel(chamberFinish.wood,x,3,.25,.48,6,.54)
  for(let y of [.5,5.48,5.78])panel(chamberFinish.edge,x,y,.3,.74,.22,.68)
 }
}

function galleryRail(panel,chamberFinish,w){
 panel(chamberFinish.walnut,0,4,.34,w,2,.1)
 panel(chamberFinish.oak,0,3.54,.65,w,1.3,.24)
 for(let y of [2.91,4.22])panel(chamberFinish.edge,0,y,.68,w,.16,.4)
 for(let x=-w/2;x<w/2;x+=.31)panel(chamberFinish.brass,x,3.55,.8,.034,1.2,.06)
 for(let x=-w/2;x<w/2;x+=4)panel(chamberFinish.wood,x,4.55,.63,.54,3,.55)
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
 const pos=[],rgb=[],idx=[],n=profile.length
 const tones=profile.map(([,,color])=>new T.Color(color))
 for(let j=-1;j<=65;j++){
  const a=P*Math.max(0,Math.min(64,j))/64
  const dx=Math.cos(a),dy=Math.sin(a),base=j<0||j>64?bottom-head:0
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
 const bottom=1.09,rail=4.61,head=7.42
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
 const reveal=sashReveal(bottom,head)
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
  if(!x)box(chamberFinish.oak,0,2.35,-4.19,3.58,4.6,.23)
  chamberSash(x)
  for(const a of [-1,1]){
   cyl(chamberFinish.cream,x+2.01*a,8.82,-4.52,.23,5.51)
   cyl(chamberFinish.white,x+2.01*a,11.61,-4.52,.4,.32)
  }
 }

 function chamberSash(x){
  face(pane,x,(head+bottom)/2,-4.64,3.05,head-bottom)
  obj(fan,pane,x,head,-4.64,1.525,1.525,1)
  obj(reveal,enamel,x,head,0,1,1,1)
  for(const g of rings)obj(g,sash,x,head,-4.636,1,1,1)
  for(const j of [-2,-1,1,2]){
   const a=j*P/6,u=x+.75*Math.sin(a),v=head+.75*Math.cos(a)
   box(sash,u,v,-4.597,.042,1.51,.068,0,0,-a)
   box(bead,u,v,-4.56,.017,1.5,.012,0,0,-a)
  }
  meetingStiles(x)
  for(const y of [bottom,rail,head]){
   const h=y===head?.28:.19
   box(sash,x,y,-4.53,3.16,h,.21)
   box(bead,x,y,-4.417,3.2,h-.078,.048)
   box(bead,x,y+h/2-.022,-4.392,3.24,.037,.086)
   box(bead,x,y-h/2+.011,-4.421,3.19,.027,.059)
  }
  box(bead,x,bottom-.1,-4.37,3.7,.092,.58)
 }

 function meetingStiles(x){
  // Paired meeting stiles continue through the half-round head (F-q).
  for(const [lo,hi] of [[bottom,rail],[rail,head],[head,head+1.5]]){
   const h=hi-lo,y=(hi+lo)/2
   box(sash,x,y,-4.56,.186,h,.15)
   for(const a of [-1,1])box(bead,x+a*.044,y,-4.473,.072,h,.035)
   if(lo===head)continue
   for(const j of [-2,-1,1,2]){
    const u=x+j*.49
    box(sash,u,y,-4.592,.038,h,.074)
    box(bead,u,y,-4.552,.017,h,.019)
   }
   for(let j=1;j<5;j++){
    const v=lo+j*h/5
    box(sash,x,v,-4.598,3.01,.042,.062)
    box(bead,x,v,-4.57,3.01,.018,.02)
   }
   for(const a of [-1,1]){
    const v=y+a*.32*h
    box(0x67513a,x,v,-4.447,.086,.036,.023)
    orb(0x67513a,x+.022,v-.03,-4.425,.012,.05,.014,0,0,.24)
   }
  }
 }
}

// The two plaster piers between the fanlights. Heights measured up from
// the figures' ledge, depth out of the niche. The two poses follow F-q.
function plasterPiers({box,obj},{cream,white}){
 const plaster=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const plasterwork=plasterCast()
 const sprig=leafSprig(plasterwork)
 const arch=nicheArch(plasterwork)
 for(const x of [-3.5,3.5]){
  const veiled=x<0
  box(cream,x,9.06,-4.915,2.52,5.6,.41)
  obj(arch,plaster,x,6.76,-4.68,1,1,1)
  for(const s of [-1,1]){
   box(white,x+s*1.218,9.06,-4.686,.066,5.6,.104)
   for(let i=0;i<16;i++)obj(sprig,plaster,x+s*1.002,6.46+i*.327,-4.699,1,1,1)
  }
  for(const [y,h,w,d] of [[6.31,.1,1.74,.81],[6.4,.08,1.58,.74],[6.55,.22,1.24,.68],[6.71,.1,1.28,.79]])
   box(h===.22?cream:white,x,y,-4.81+d/2,w,h,d)
  const figure=nicheFigure(plasterwork,veiled)
  obj(figure,plaster,x,6.76,-4.68,1,1,1)
 }
}

function plasterCast(){
 const pos=[],tint=[],index=[]
 function sheet(rows,cols,point,round=false){
  const first=tint.length
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const [x,y,z,light=1]=point(i,j)
   const a=tint.length
   pos.push(x,y,z);tint.push(light)
   if(j&&(i||round)){
    const b=i?a-1:first+j*cols+cols-1
    index.push(b-cols,a-cols,a,b-cols,a,b)
   }
  }
 }
 // Bake a soft raking light into the cast: the hall has no shadow maps
 // from its windows, and the incised detail needs to read from the aisle.
 function cast(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index.slice())
  g.computeVertexNormals()
  const n=g.attributes.normal,rgb=[]
  for(let i=0;i<tint.length;i++){
   const l=tint[i]*(.61-.194*n.getX(i)+.326*n.getY(i)+.115*n.getZ(i))
   rgb.push(l,l*.937,l*.858)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  pos.length=tint.length=index.length=0
  return g
 }
 // A rounded fillet, limb or lifted hem with a varying section.
 function roll(path,light=1,n=7){
  sheet(path.length,n,(i,j)=>{
   const [x,y,z,r,d=r]=path[j],a=2*P*i/n
   const p=path[j-1]||path[j],q=path[j+1]||path[j]
   const dx=q[0]-p[0],dy=q[1]-p[1],u=r*Math.sin(a)/Math.hypot(dx,dy)
   return [x+dy*u,y-dx*u,z+d*Math.cos(a),light]
  },true)
 }
 // Vertical sections of the casting. A shifting flute phase carries the
 // long folds across the bent knee, then gathers them up under the belt.
 function form(rows,n=12,light=1){
  sheet(rows.length,n,(i,j)=>{
   const [y,x,z,w,d,phase]=rows[j],a=2*P*i/n
   const fold=phase===undefined?0:Math.cos(7*a+phase)
   return [x+w*Math.sin(a),y,z+(d+.032*fold)*Math.cos(a),light*(1+.14*fold)]
  },true)
 }
 return {sheet,cast,roll,form}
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
 const mould=[[.62,.018,.71],[.648,.064,1],[.675,.072,1.08],[.701,.041,.72],
  [.715,.04,.68],[.73,.088,1],[.773,.081,1],[.79,.004,.76]]
 sheet(27,mould.length,(i,j)=>{
  const [r,z,l]=mould[i],a=P*Math.max(0,Math.min(24,j-1))/24
  return [r*Math.cos(a),j===0||j===26?-.31:4.29+r*Math.sin(a),z,l]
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

function nicheFigure({sheet,form,roll,cast},veiled){
 // Contact shade in the recess, widening at the elbows.
 sheet(25,15,(i,j)=>{
  const u=(i-7)*.09,v=j===24?4.29+Math.sqrt(.41-u*u):j*.18-.12
  const edge=Math.max(Math.abs(u)-(v<1.8?.29:.41),v-2.85)
  const gap=Math.min(edge,Math.hypot(u,v-3.23)-.2)
  return [u,v,0,.955-.53*Math.exp(-7*Math.max(0,gap))-.12*(u/.63)**6]
 })
 // Sandals, gathered tunic and a turned head.
 for(const s of [-1,1]){
  const u=s*.17
  form([[0,u,.35,.1,.18],[.07,u,.36,.115,.19],[.16,u,.27,.078,.115],[.32,u,.23,.09,.09]],9,.9)
 }
 const hip=veiled?.067:-.066
 form([[.095,.01,.247,.355,.177,0],[.24,0,.234,.357,.18,.2],
  [.74,hip,.235,.333,.19,1],[1.04,hip,.245,.34,.21,1.6],
  [1.52,hip,.216,.373,.21,2.8],[1.86,hip,.205,.385,.216,3.9],
  [2.12,hip*.6,.21,.286,.185,4.6],[2.25,0,.21,.286,.182,5.1],
  [2.58,-hip*.4,.216,.365,.235,5.6],[2.76,-hip*.42,.2,.39,.188,6],
  [2.86,-hip*.42,.2,.244,.16],[2.9,0,.2,.111,.105]],28)
 form([[2.8,0,.21,.14,.12],[3.08,0,.21,.106,.12]])
 const h=veiled?.035:-.035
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
 mantleAndArms(roll,veiled,h)
 return cast()
}

function mantleAndArms(roll,veiled,h){
 // Lifted edges of the mantle over the skirt. The left figure gathers
 // the cloth at her waist; the other raises one hand across the breast.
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

function windowOrnaments({obj,orb,cyl,shadow},chamberFinish){
 for(let x of [-7,0,7]){
  orb(chamberFinish.cream,x,9.56,-4.54,.48,.6,.23)
  for(let a of [-1,1])for(let i=0;i<8;i++)orb(chamberFinish.white,x+a*(.35+.117*i),9.33-.061*i,-4.47,.095,.16,.12,0,0,-a*.5)
 }
 // Dark glazed vessels on the deep outer window sills.
 const vessel=new T.LatheGeometry([
  [0,0],[.122,0],[.132,.026],[.105,.075],[.14,.161],[.216,.38],
  [.225,.52],[.196,.609],[.125,.675],[.103,.711],[.118,.75],[.095,.75],[.09,.67],[0,.64]
 ].map(v=>new T.Vector2(...v)),24)
 const glaze=new T.MeshStandardMaterial({color:0x284747,roughness:.24,metalness:.18})
 for(const x of [-7,7]){
  obj(vessel,glaze,x,1.094,-4.213,1,1,1)
  for(const [y,r] of [[1.121,.134],[1.75,.154],[1.84,.12]])
   cyl(chamberFinish.brass,x,y,-4.213,r,.012)
  shadow(x,-4.213,.56,.47,1.095)
 }
}

function agendaBoards({paint,box,iron,face}){
 // Both boards carry the same agenda, with the speaker at the foot (R-dais0).
 // Enlarge the type for the aisle view; use an example rather than a dated sitting.
 const agenda=paint(960,540,c=>{
  const field=c.createLinearGradient(0,540,960,0)
  field.addColorStop(0,'#104d50')
  field.addColorStop(1,'#19666b')
  c.fillStyle=field
  c.fillRect(0,0,960,540)
  c.fillStyle='#f8ffff'
  function line(y,size,text){
   c.font='bold '+size+'px Arial, sans-serif'
   c.fillText(text,28,y)
  }
  line(84,74,'Eksempel på et møde')
  line(182,66,'Dagsorden pkt. 1')
  line(258,62,'1. behandling')
  line(418,58,'Forhandling')
  line(501,66,'Taler: Ordføreren')
 })
 agenda.anisotropy=4
 const screen=new T.MeshBasicMaterial({map:agenda,toneMapped:false})
 // Keep a little more of each glyph at aisle distance while retaining
 // mipmaps for oblique views from the gallery.
 screen.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor *= texture2D(map, vMapUv, -0.5);')
 }
 for(const x of [-3.5,3.5]){
  // Recessed mounting rails, exposed side return and a narrow lip around the glass.
  for(const y of [4.5,5.26])box(iron,x,y,-4.62,1.84,.092,.7)
  box(0x687074,x,4.88,-4.228,3.198,1.812,.118)
  box(iron,x,4.88,-4.156,3.21,1.824,.036)
  face(screen,x,4.88,-4.13,3.168,1.782)
 }
}

function presidentsBackboard(box,chamberFinish){
 const {oak,top,walnut,edge}=chamberFinish
 const field=oak.clone()
 field.color.setHex(0xa66c39)
 // Three recessed fields on the president's oak backboard (R-desks1).
 // The existing backing ends at z=-4.075; keep the cornice below its top.
 box(walnut,0,2.77,-4.067,3.56,3.52,.022)
 for(const [x,w] of [[-1.228,.852],[0,1.424],[1.228,.852]]){
  box(field,x,2.79,-4.052,w,3.22,.026)
  for(const s of [-1,1])
   box(edge,x+s*(w/2+.009),2.79,-4.043,.018,3.22,.028)
 }
 for(const s of [-1,1]){
  for(const x of [.757,1.72])box(field,s*x,2.78,-4.036,.058,3.34,.075)
  box(oak,s*1.768,2.78,-4.038,.04,3.34,.072)
  // Low capped returns across the back of the two lower landings.
  box(oak,s*1.79,1.33,-3.965,1.70,1.06,.11)
  box(walnut,s*1.79,1.81,-3.9,1.70,.052,.045)
  box(top,s*1.79,1.87,-3.958,1.71,.064,.186)
 }
 box(field,0,4.466,-4.033,3.56,.116,.08)
 box(walnut,0,4.542,-4.032,3.56,.036,.086)
 box(top,0,4.576,-4.021,3.58,.032,.106)
 box(edge,0,4.602,-4.028,3.57,.02,.092)
 box(top,0,4.631,-4.017,3.58,.038,.116)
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
  // Dark underside, fine bright bead and pale tread on all four nosings.
  for(let i=0;i<4;i++){
   const x=s*2.99,z=-2.54+.27*i,h=.8-.2*i
   if(i){
    box(field,x,(h-.022)/2,z-.135,.70,h-.022,.27)
    box(cream,x,h-.011,z-.125,.71,.022,.29)
    box(edge,x,h-.168,z+.003,.70,.022,.01)
   }else box(cream,x,h-.011,z+.01,.71,.022,.02)
   box(walnut,x,h-.0385,z+.004,.71,.033,.032)
   box(top,x,h-.061,z+.004,.71,.012,.032)
  }
 }
}

function rearDoorFrame(box,chamberFinish){
 for(let a of [-1,1]){
  box(chamberFinish.wood,a*1.94,2,10.84,.36,4,.65)
  box(chamberFinish.brass,a*1.77,2,10.57,.05,4,.06)
  // Oak end boards close the cut frieze against the jambs below the law tablet.
  box(chamberFinish.oak,a*1.98,3.56,10.31,.04,1.46,.5)
 }
 box(chamberFinish.oak,0,4.52,10.92,4.32,1.09,.4)
}
