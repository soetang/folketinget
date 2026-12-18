import * as T from 'three'
import {line,oval} from './decoration.js'

const pi=Math.PI,sides=[-1,1]
const ivory=0xe7dfd0,bead=0xf5ebd9,recess=0xb3a38e,brass=0x775533
const china=0xfff5dc,leaf=0xb68b41
const half=2.2,cut=1.1,back=-53,axis=32,front=-45.93

// The lamps wash the back of each dish, with a much darker return at the
// side jambs. Positions below follow the 2/3/2 and staggered arrangements.
function lantern(c,x,y,r){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 for(const [t,col] of [[0,'#fff3ba'],[.46,'#ffec9ce6'],[.72,'#ffdc7766'],[1,'#ffdf7600']])
  g.addColorStop(t,col)
 c.fillStyle=g
 c.fillRect(x-r,y-r,2*r,2*r)
 if(y<340)oval(c,'#544123a8',x,y+5,28,44)
}

function lining(c,style){
 const g=c.createLinearGradient(0,0,0,512)
 for(const [t,col] of [[0,'#29271d'],[.15,'#605e42'],[.64,'#7b724e'],
  [.77,'#dfbd76'],[.8,'#867046'],[.9,'#dabb7c'],[1,'#67583d']])g.addColorStop(t,col)
 c.fillStyle=g
 c.fillRect(0,0,256,512)
 plateLights(c,style)
 for(const y of [342,397,458]){
  const shade=c.createLinearGradient(0,y,0,y+39)
  shade.addColorStop(0,'#352310ab');shade.addColorStop(1,'#47362100')
  c.fillStyle=shade;c.fillRect(0,y,256,39)
 }
 for(const s of sides)lantern(c,128+s*58,396,98)
 for(const x of [0,256]){
  const shade=c.createLinearGradient(x,0,x?216:40,0)
  shade.addColorStop(0,'#1d150f96');shade.addColorStop(1,'#26190500')
  c.fillStyle=shade
  c.fillRect(0,0,256,512)
 }
}

function plateLights(c,style){
 if(style===0){
  lantern(c,128,153,67)
  for(const s of sides){
   lantern(c,128+s*46,51,54)
   lantern(c,128+s*80,155,57)
   lantern(c,128+s*43,267,59)
  }
 }else{
  for(let i=0;i<3;i++){
   const y=69+i*109
   if(style===1&&i!==1)lantern(c,128,y,75)
   else for(const s of sides)lantern(c,128+s*60,y,57)
  }
 }
}

function cabinetLights(g){
 const map=g.paint(768,512,c=>{
  for(let i=0;i<3;i++){
   c.save()
   c.translate(256*i,0)
   c.beginPath();c.rect(0,0,256,512);c.clip()
   lining(c,i)
   c.restore()
  }
 })
 return [0,1,2].map(i=>{
  const tile=map.clone()
  tile.repeat.x=254/768
  tile.offset.x=(i*256+1)/768
  return new T.MeshBasicMaterial({map:tile,color:new T.Color(1.58,1.36,1.12)})
 })
}
function reflections(c){
 const g=c.createLinearGradient(0,0,247,22)
 for(const [t,col] of [[0,'#fffac132'],[.15,'#cedff410'],[.16,'#f8f6dd26'],[.24,'#f4fcff11'],
  [.72,'#e5f7ff06'],[.85,'#ffe8b616'],[.86,'#fff4d529'],[1,'#fff0c51a']])g.addColorStop(t,col)
 c.fillStyle=g
 c.fillRect(0,0,256,512)
 for(const y of [372,436])line(c,'#f7f5de25',3,0,y,256,y+2)
}

// Draw the banquet illustration between the two side cases (guide p.55).
function banquet(c){
 c.fillStyle='#775446'
 c.fillRect(0,0,256,512)
 for(let x=0;x<256;x+=24){
  c.fillStyle=x%48?'#b8996f':'#926d52'
  c.fillRect(x,0,19,162)
 }
 c.fillStyle='#6f2431'
 c.fillRect(0,157,256,355)
 const damask=c.createLinearGradient(0,0,256,110)
 for(const [t,col] of [[0,'#856147'],[.31,'#dfba88'],[.64,'#ffedbc'],[1,'#957044']])damask.addColorStop(t,col)
 c.fillStyle=damask
 c.beginPath()
 c.moveTo(112,144)
 c.lineTo(220,144)
 c.lineTo(352,512)
 c.lineTo(-194,512)
 c.fill()
 for(let j=0;j<7;j++){
  const t=(j+1)**2,y=155+t*6.6,r=7+t*.63
  for(const s of sides){
   const x=167-t*2+s*(38+t*2.7)
   oval(c,'#ae8050',x,y,r*1.14,r*.39)
   oval(c,'#fff3dc',x,y-1,r,r*.31)
   oval(c,'#b49a65',x,y-1,r*.78,r*.23)
   oval(c,'#f2dfba',x,y-2,r*.72,r*.21)
   for(let j=0;j<12;j++){
    const a=pi*j/6
    oval(c,'#7b8552',x+r*.86*Math.cos(a),y-1+r*.27*Math.sin(a),r*.061,r*.031)
   }
   line(c,'#735234',2,x-r*1.23,y-r*.29,x-r*1.1,y+r*.49)
  }
  const x=167-t*2
  line(c,'#886035',r*.26,x,y,x,y-4*r)
  for(const s of [-1,0,1]){
   line(c,'#ad8246',r*.12,x,y-r*2,x+s*r,y-r*2.7,x+s*r,y-r*4)
   line(c,'#fff8d8',r*.17,x+s*r,y-r*4,x+s*r,y-r*6)
   oval(c,'#ffe590',x+s*r,y-r*6,r*.16,r*.33)
  }
  for(let i=0;i<38;i++){
   const u=x+Math.sin(7*i)*r*1.82,v=y-r*(.85+Math.sin(i)*.47)
   oval(c,['#663529','#556040','#983933','#cfa754'][i%4],u,v,r*.24,r*.1,i)
   oval(c,'#fff4ba99',u,v-r*.09,r*.076,r*.038)
  }
 }
}

// Turn the service in section. A coloured ring at the lip and foot reads
// even in profile. The front of a wall plate maps radially to the enamel.
function porcelain(profile,segments){
 const shape=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments)
 const colors=[],tint=new T.Color()
 for(let i=0;i<shape.attributes.position.count;i++){
  tint.setHex(profile[i%profile.length][2]??china)
  colors.push(tint.r,tint.g,tint.b)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return shape
}

function platter(){
 const dish=porcelain([[.28,0],[.32,.014],[.5,.072],[.49,.084],[.466,.078],[.358,.045],[.29,.026],[0,.026]],48)
 dish.rotateX(pi/2)
 const {position,uv}=dish.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)*.94,.5+position.getY(i)*.94)
 return dish
}

function fittings(g){
 const print=draw=>new T.MeshBasicMaterial({map:g.paint(256,512,draw)})
 const glass=print(reflections)
 glass.transparent=true
 glass.depthWrite=false
 // A stronger reflection at grazing angles keeps the glass legible in motion.
 glass.onBeforeCompile=shader=>{
  shader.vertexShader='varying float edgeGlow;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 paneNormal=normal;
   #ifdef USE_INSTANCING
    paneNormal=mat3(instanceMatrix)*paneNormal;
   #endif
   float facing=abs(dot(normalize(normalMatrix*paneNormal),normalize(mvPosition.xyz)));
   edgeGlow=pow(1.0-min(1.0,facing),3.0);`)
  shader.fragmentShader='varying float edgeGlow;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   diffuseColor.a+=edgeGlow*.32;`)
 }
 return {glass,inside:cabinetLights(g),picture:print(banquet),dish:platter(),
  glaze:new T.MeshStandardMaterial({vertexColors:true,emissive:0x82612d,roughness:.22,side:T.DoubleSide}),
  handle:new T.TorusGeometry(1,.17,4,10),
  covered:porcelain([[.56,0,leaf],[.56,.09],[.45,.14],[.8,.31],[1,.68],[1,.73,leaf],
   [1,.8,leaf],[.94,.84],[.86,.97],[.48,1.12],[.1,1.15],[.21,1.3,leaf],[0,1.35,leaf]],16),
  cup:porcelain([[.43,0,leaf],[.48,.1],[.41,.2],[.86,.48],[1,.93],[1,1,leaf],
   [.91,1,leaf],[.81,.53],[0,.36]],12),
  tray:porcelain([[.56,0],[.62,.02],[1,.14,leaf],[.97,.16,leaf],[.69,.062],[0,.05]],16)}
}

function plate(f,u,y,w,h,i){
 f.object(f.dish,f.art([6,7,16,17][i%4]),u,y,-.51,w,h,w)
 for(const s of sides)f.box(brass,u+s*w*.185,y-h*.45,-.49,.012,.038,.057)
}

function tureen(f,x,y,r){
 f.object(f.covered,f.glaze,x,y,-.3,r,r,r*.85)
 for(const s of sides){
  f.object(f.handle,leaf,x+s*r*.98,y+r*.61,-.3,r*.26,r*.17,r*.21)
  f.oval(0x637448,x+s*r*.23,y+r*.48,-.3+r*.703,r*.145,r*.054,.012)
  f.oval(leaf,x+s*r*.33,y+r*.946,-.3+r*.664,.025,.014,.026)
 }
 f.oval(0xb1564b,x,y+r*.54,-.3+r*.769,.021,.022,.012)
}

function tea(f,x,y){
 f.object(f.tray,f.glaze,x,y,-.27,.146,.146,.146)
 f.object(f.cup,f.glaze,x,y+.01,-.27,.092,.102,.092)
 f.object(f.handle,leaf,x+.091,y+.076,-.27,.032,.033,.036)
}

// The wide bay has seven hanging dishes (2 / 3 / 2), with oval platters
// on the middle row and two steps for the covered and smaller vessels.
function centre(f){
 plate(f,0,2.428,.473,.576,1)
 for(const s of sides){
  plate(f,s*.348,2.875,.342,.342,(s+1)/2)
  plate(f,s*.613,2.419,.406,.473,2+(1-s)/2)
  plate(f,s*.326,1.93,.446,.434,1+(s+1)/2)
  tureen(f,s*.601,1.37,.222)
  tea(f,s*.56,1.103)
  f.object(f.tray,f.glaze,s*.48,.86,-.25,.285,.23,.162)
 }
 tureen(f,0,1.37,.203)
 tureen(f,0,1.103,.172)
}

function service(f,w,style){
 const pair=style%2===0
 for(let j=0;j<3;j++){
  const y=2.797-j*.478
  if(pair||j===1){
   for(const s of sides)plate(f,s*w*.202,y,.41,.42,j+(s+1)/2+style)
  }else plate(f,0,y,.533,.368,j+style)
 }
 for(const s of sides){
  const u=s*w*.2
  if(pair)tureen(f,u,1.37,s<0?.181:.207)
  else tea(f,u,1.37)
  tea(f,u,1.103)
  f.object(f.tray,f.glaze,u,.86,-.27,.181,.18,.181)
 }
}

// Low cupboards share one pair of doors only beneath the wider window.
function cupboard(f,w,double){
 f.box(ivory,0,.423,-.29,w,.846,.54)
 f.box(recess,0,.071,-.011,w,.142,.05)
 f.box(bead,0,.157,.005,w,.042,.065)
 const n=double?2:1,span=(w-.18)/n
 for(let i=0;i<n;i++){
  const x=span*(i-(n-1)/2)
  f.box(recess,x,.489,-.011,span-.009,.568,.035)
  f.box(ivory,x,.49,.002,span-.034,.543,.028)
  f.box(brass,double?(i-.5)*.117:span/2-.064,.492,.031,.023,.039,.037)
 }
 f.box(bead,0,.816,.005,w,.04,.063)
}

function surround(f,w){
 f.box(ivory,0,3.644,-.29,w,1.112,.556)
 for(const [y,h,d,m] of [[3.117,.049,.004,bead],[3.395,.024,.002,recess],
  [3.434,.054,.021,ivory],[3.508,.094,.035,bead],[3.85,.035,.012,bead],
  [4.031,.163,.025,ivory],[4.133,.06,.05,bead]])
  f.box(m,0,y,d-.04,w,h,.08)
 for(const s of sides){
  const u=s*(w/2-.072)
  f.box(ivory,u,1.974,-.284,.144,2.294,.554)
  f.box(bead,u,2.018,.002,.096,2.106,.02)
  f.box(recess,u-s*.047,1.972,.013,.012,2.224,.013)
  f.box(ivory,u,3.25,.011,.133,.361,.092)
  f.box(brass,u,1.975,.014,.017,.041,.018)
  for(let j=0;j<4;j++)f.box(bead,u,3.199+j*.051,.063,.102-j*.013,.025,.025)
 }
}

function cabinet(f,w,style){
 cupboard(f,w,style===0)
 surround(f,w)
 const liningIndex=style===0?0:style%2?1:2
 f.face(f.inside[liningIndex],0,1.979,-.519,w-.25,2.24)
 f.box(f.glow,0,3.074,-.271,w-.3,.026,.338)
 f.face(f.glass,0,1.967,-.031,w-.28,2.25)
 f.box(0xdacda9,0,.846,-.275,w-.28,.028,.505)
 if(style===3){
  f.face(f.picture,0,1.953,-.43,w-.59,2.066)
  for(const s of sides)f.box(brass,s*(w-.58)/2,1.953,-.421,.024,2.073,.025)
  return
 }
 for(const y of [1.093,1.36]){
  f.box(0xb6b293,0,y,-.29,w-.28,.02,.462)
  f.box(0xeae3c8,0,y,-.057,w-.28,.014,.009)
 }
 if(style===0)centre(f)
 else service(f,w,style)
}

// Approximate each 45° footprint with short strips behind its face. A
// single enclosing rectangle would remove half a metre of viewing space.
function corner(ctx,s){
 const n=16,step=cut/n
 for(let i=0;i<n;i++){
  const depth=(n-i)*step+.06
  ctx.block(back+i*step+step/2,axis+s*(half-depth/2),step,depth)
 }
}

export function buildPorcelainCases(ctx,frame){
 const room={...ctx,...fittings(ctx.g)}
 const start=back+cut,span=(front-start)/3
 const end=frame(room,back,axis,pi/2)
 end.solid(0,-.37,half*2,.82)
 cabinet(end,(half-cut)*2,0)
 for(const s of sides){
  const z=axis+s*half
  const side=frame(room,(back+front)/2,z,s<0?0:pi)
  side.solid(0,-.37,front-back,.82)
  const facet=frame(room,back+cut/2,z-s*cut/2,pi/2+s*pi/4)
  corner(ctx,s)
  // Bridge the recessed backs of the jambs along each 45° joint's bisector.
  frame(room,back,z-s*cut,pi/2+s*pi/8).box(ivory,0,2.08,-.072,.04,4.16,.08)
  frame(room,start,z,pi/2+s*3*pi/8).box(ivory,0,2.08,-.072,.04,4.16,.08)
  cabinet(facet,Math.SQRT2*cut,s<0?1:2)
  for(let i=0;i<3;i++){
   const style=s>0?[1,3,4][i]:[2,5,1][i]
   cabinet(frame(room,start+span*(i+.5),z,s<0?0:pi),span,style)
  }
 }
}