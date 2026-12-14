import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

// Stand the two bronze portraits on the hearth side of the returns,
// clear of the last doors and just ahead of the glass case and calendar.
// Hall-local centres, also used to pad the .72 m square plinths.
export const galleryBronzes=[[-7.69,-4.56],[7.69,-5.74]]

// World metres. The long edge runs along Z, beside the Folketing-side
// doorway. Keep the whole caption on the slate, with 41 mm to its edge.
export const lawCase={x:46.55,z:-24.95,width:2.54,depth:1.10}
export const lawBay=lawCase.z+18.5

// Stop at the back of the case: the adjoining room is within reading
// distance through the wall, and the open doorway belongs to the hall.
export function byLawCase(x,z){
 return x>43&&x<=lawCase.x+lawCase.depth/2&&Math.abs(z-lawCase.z)<lawCase.width/2+.5
}

export function buildConstitution(geometry,timber,rooms,walkState,{C,$,focusView,clearControls}){
const {obj,box,orb,face,cyl,square,paint,shadow}=geometry
const {panelFinish}=timber
const {marble,blackMarble}=rooms

const parts={},cast=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.48})
for(const [X,Z] of galleryBronzes){
 buildPedestal(X,Z,{shadow,box,square,marble,blackMarble})
 castPortrait(X,Z,X<0,{obj,orb,parts,cast})
}

// Grundloven: open at §§ 23–39, as in the photograph of the full case.
const X=lawBay,Z=41-lawCase.x
const B=(m,x,y,z,...a)=>box(m,X+x,y,Z+z,...a)
// Small chased details share one lower-poly silver bead.
const bead=new T.SphereGeometry(1,10,6)
const O=(m,x,y,z,...a)=>obj(bead,m,X+x,y,Z+z,...a)
const flat=(m,x,y,z,w,d)=>face(m,X+x,y,Z+z,w,d,0,-P/2)
const print=(w,h,draw)=>{
 const map=paint(w,h,draw)
 map.anisotropy=8
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
const wood=panelFinish(0x49291e,.46)
const gunmetal=0x323937
buildCaseBase()
buildGlassHood()

// Cool daylight and warmer reflected wood across the fluted silver.
const silver=new T.MeshMatcapMaterial({matcap:paint(256,256,c=>{
 const g=c.createLinearGradient(88,0,168,256)
 for(const [p,t] of [[0,'#363838'],[.14,'#a1937e'],[.22,'#fff6dd'],[.27,'#49474b'],[.34,'#c7d1dc'],[.44,'#fff'],[.49,'#545356'],[.56,'#28292c'],[.65,'#928674'],[.76,'#ebeef0'],[.8,'#fff'],[.89,'#626568'],[1,'#dcd3c4']])g.addColorStop(p,t)
 c.fillStyle=g;c.fillRect(0,0,256,256)
 c.fillStyle='#f8fdffdb';c.shadowColor='#fff';c.shadowBlur=7
 c.translate(42,8);c.rotate(.21)
 for(let i=0;i<4;i++)c.fillRect(i*32,0,26,63)
}),toneMapped:false})
const ridge=new T.CylinderGeometry(1,1,1,10)
const rod=(x,y,z,r,length,alongX)=>obj(ridge,silver,X+x,y,Z+z,r,length,r,0,alongX?0:P/2,alongX?P/2:0)
buildSilverFrame()

const text="§ 23. I særdeles påtrængende tilfælde kan kongen, når folketinget ikke kan samles, udstede foreløbige love, der dog ikke må stride mod grundloven og altid straks efter folketingets sammentræden skal forelægges dette til godkendelse eller forkastelse.\n§ 24. Kongen kan benåde og give amnesti. Ministrene kan han kun med folketingets samtykke benåde for de dem af rigsretten idømte straffe.\n§ 25. Kongen meddeler dels umiddelbart, dels gennem vedkommende regeringsmyndigheder sådanne bevillinger og undtagelser fra lovene, som enten ifølge de før 5. juni 1849 gældende regler er i brug, eller hvortil hjemmel indeholdes i en siden den tid udgiven lov.\n§ 26. Kongen har ret til at lade slå mønt i henhold til loven.\n§ 27. Regler om ansættelse af tjenestemænd fastsættes ved lov. Ingen kan ansættes som tjenestemand uden at have indfødsret. Tjenestemænd, som udnævnes af kongen, afgiver en højtidelig forsikring om at ville holde grundloven.\nStk. 2. Om afskedigelse, forflyttelse og pensionering af tjenestemænd fastsættes regler ved lov, jfr. dog herved § 64.\nStk. 3. Uden deres samtykke kan de af kongen udnævnte tjenestemænd kun forflyttes, når de ikke derved lider tab i de med tjenestemandsstillingen forbundne indtægter, og der gives dem valget mellem sådan forflyttelse og afsked med pension efter de almindelige regler.\nIV\n§ 28. Folketinget udgør een forsamling bestående af højst 179 medlemmer, hvoraf 2 medlemmer vælges på Færøerne og 2 i Grønland.\n§ 29. Valgret til folketinget har enhver, som har dansk indfødsret, fast bopæl i riget og har nået den i stk. 2 omhandlede valgretsalder, medmindre vedkommende er umyndiggjort. Det bestemmes ved lov, i hvilket omfang straf og understøttelse, der i lovgivningen betragtes som fattighjælp, medfører tab af valgret.\nStk. 2. Valgretsalderen er den, som har opnået flertal ved folkeafstemning i overensstemmelse med lov af 25. marts 1953. Ændring af den til enhver tid gældende valgretsalder kan ske ved lov. Et af folketinget vedtaget forslag til en sådan lov kan først stadfæstes af kongen, når bestemmelsen om ændring af valgretsalderen i overensstemmelse med § 42, stk. 5, har været undergivet en folkeafstemning, der ikke har medført bestemmelsens bortfald.\n§ 30. Valgbar til folketinget er enhver, som har valgret til dette, medmindre vedkommende er straffet for en handling, der i almindeligt omdømme gør ham uværdig til at være medlem af folketinget.\nStk. 2. Tjenestemænd, som vælges til medlemmer af folketinget, behøver ikke regeringens tilladelse til at modtage valget.\n§ 31. Folketingets medlemmer vælges ved almindelige, direkte og hemmelige valg.\nStk. 2. De nærmere regler for valgrettens udøvelse gives ved valgloven, der til sikring af en ligelig repræsentation af de forskellige anskuelser blandt vælgerne fastsætter valgmåden, herunder hvorvidt forholdstalsvalgmåden skal føres igennem i eller uden forbindelse med valg i enkeltmandskredse.\nStk. 3. Ved den stedlige mandatfordeling skal der tages hensyn til indbyggertal, vælgertal og befolkningstæthed.\nStk. 4. Ved valgloven gives nærmere regler vedrørende valg af stedfortrædere og disses indtræden i folketinget samt angående fremgangsmåden i tilfælde, hvor omvalg måtte blive nødvendigt.\nStk. 5. Særlige regler om Grønlands repræsentation i folketinget kan gives ved lov.\n§ 32. Folketingets medlemmer vælges for fire år.\nStk. 2. Kongen kan til enhver tid udskrive nyvalg med den virkning, at de bestående folketingsmandater bortfalder, når nyvalg har fundet sted. Efter udnævnelse af et nyt ministerium kan valg dog ikke udskrives, forinden statsministeren har fremstillet sig for folketinget.\nStk. 3. Det påhviler statsministeren at foranledige, at nyvalg afholdes inden valgperiodens udløb.\nStk. 4. Mandaterne bortfalder i intet tilfælde, før nyvalg har fundet sted.\nStk. 5. Der kan ved lov gives særlige regler om færøske og grønlandske folketingsmandaters ikrafttræden og ophør.\nStk. 6. Mister et medlem af folketinget sin valgbarhed, bortfalder hans mandat.\nStk. 7. Ethvert nyt medlem afgiver, når hans valg er godkendt, en højtidelig forsikring om at ville holde grundloven.\n§ 33. Folketinget afgør selv gyldigheden af sine medlemmers valg samt spørgsmål om, hvorvidt et medlem har mistet sin valgbarhed.\n§ 34. Folketinget er ukrænkeligt. Enhver, der antaster dets sikkerhed eller frihed, enhver, der udsteder eller adlyder nogen dertil sigtende befaling, gør sig skyldig i højforræderi.\nV\n§ 35. Nyvalgt folketing træder sammen kl. 12 den tolvte søgnedag efter valgdagen, dersom kongen ikke har indkaldt det til møde forinden.\nStk. 2. Straks efter prøvelsen af mandaterne sættes folketinget ved valg af formand og næstformænd.\n§ 36. Folketingsåret begynder den første tirsdag i oktober og varer til samme tirsdag det følgende år.\nStk. 2. På folketingsårets første dag kl. 12 sammentræder medlemmerne til møde, hvor folketinget sættes påny.\n§ 37. Folketinget træder sammen på det sted, hvor regeringen har sit sæde. I overordentlige tilfælde kan folketinget dog samles andetsteds i riget.\n§ 38. På det første møde i folketingsåret afgiver statsministeren en redegørelse for rigets almindelige stilling og de af regeringen påtænkte foranstaltninger.\nStk. 2. På grundlag af redegørelsen finder en almindelig forhandling sted.\n§ 39. Folketingets formand indkalder folketinget til møde med angivelse af dagsorden. Det påhviler formanden at indkalde til møde, når mindst to femtedele af folketingets medlemmer eller statsministeren skriftligt fremsætter begæring herom med angivelse af dagsorden."
const columns=typesetColumns(text)
buildOpenBook()
buildSilkCord()
const ring=buildSeal()
buildCaptionAndKey()
return createLawReader(text,walkState,{C,$,focusView,clearControls})

function buildCaseBase(){
 // Slate lining, shaded at the rebate and under the card and key.
 const {width,depth}=lawCase
 const lining=width-.03
 const slate=print(1024,368,c=>{
  const wash=c.createLinearGradient(0,0,85,368)
  wash.addColorStop(0,'#444648');wash.addColorStop(.64,'#666971');wash.addColorStop(1,'#595c61')
  c.fillStyle=wash;c.fillRect(0,0,1024,368)
  c.strokeStyle='#20262a';c.lineWidth=5;c.shadowBlur=15;c.shadowColor='#141418'
  c.strokeRect(2,2,1020,364)
  c.translate(512,184);c.scale(1024/lining,368/(depth-.03))
  c.fillStyle='#242123';c.fillRect(-.776,-.499,1.552,.998)
  c.shadowBlur=5;c.shadowOffsetY=2
  c.fillRect(.846,-.165,.366,.228)
  c.beginPath();c.arc(1.029,.11,.025,0,2*P);c.fill()
  c.fillRect(1.025,.13,.008,.15);c.fillRect(1.03,.256,.018,.02)
 })
 shadow(X,Z,width+1.7,2.1,.043)
 B(blackMarble,0,.07,0,width-.29,.14,.86)
 B(wood,0,.481,0,width-.35,.682,.81)
 B(gunmetal,0,.834,0,width-.10,.024,1.04)
 B(wood,0,.866,0,width,.04,depth)
 B(slate,0,.89,0,lining,.008,depth-.03)
}

function buildGlassHood(){
 // A virtual bank of lights above the hood. Project the eye ray in room
 // space so the reflected glazing bars slide over the page as one walks.
 const lights=paint(384,192,c=>{
  c.fillStyle='#000';c.fillRect(0,0,384,192)
  const glow=c.createLinearGradient(0,0,0,192)
  glow.addColorStop(0,'#909090');glow.addColorStop(.48,'white');glow.addColorStop(1,'#e1e1e1')
  c.fillStyle=glow;c.shadowBlur=6;c.shadowColor='#fff9'
  for(let i=0;i<4;i++)c.fillRect(7+94*i,7,86,178)
  c.shadowBlur=0;c.fillStyle='#232323aa'
  for(let i=1;i<8;i++)c.fillRect(6,5+22*i,372,i===4?5:2)
 })
 const lid=new T.ShaderMaterial({
  transparent:true,depthWrite:false,toneMapped:false,clipping:true,
  uniforms:{lightsMap:{value:lights}},
  vertexShader:`
  #include <clipping_planes_pars_vertex>
  varying vec2 pane;
  varying vec3 eye;
  void main(){
   vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
   vec4 mvPosition=viewMatrix*world;
   eye=(cameraPosition-world.xyz)*mat3(modelMatrix);
   pane=(mat3(instanceMatrix)*position).xz;
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
  }`,
 fragmentShader:`
  #include <clipping_planes_pars_fragment>
  varying vec2 pane;
  varying vec3 eye;
  uniform sampler2D lightsMap;
  void main(){
   #include <clipping_planes_fragment>
   vec2 hit=pane-1.5*eye.xz/max(.06,eye.y);
   vec2 at=.5+(hit+vec2(2.56,1.05))/vec2(2.32,1.06);
   float light=texture2D(lightsMap,at,.55).r;
   float grazing=1.-abs(normalize(eye).y);
   float veil=.026+.16*grazing*grazing;
   gl_FragColor=vec4(mix(vec3(.32,.54,.52),vec3(.86,.95,1.),light),veil+.41*light);
   #include <colorspace_fragment>
  }`
 })
 const glass=new T.MeshBasicMaterial({color:0xbce4e1,transparent:true,opacity:.08,depthWrite:false})
 const jade=0x185244,glint=0x85c7b5
 const {width,depth}=lawCase
 B(lid,0,1.125,0,width,.008,depth)
 for(const a of [-1,1]){
  const u=a*width/2,v=a*depth/2
  B(glass,0,1.007,v-a*.003,width,.226,.006)
  B(glass,u-a*.003,1.007,0,.006,.226,depth-.01)
  B(jade,0,1.125,v,width,.008,.005)
  B(jade,u,1.125,0,.005,.008,depth)
  B(glint,0,1.129,v,width,.001,.005)
  B(glint,u,1.129,0,.005,.001,depth)
  for(const b of [-1,1])B(jade,u-a*.004,1.007,b*(depth/2-.003),.006,.226,.006)
 }
}

function buildSilverFrame(){
 shadow(X,Z,1.92,1.07,.895)
 B(gunmetal,0,.912,0,1.556,.036,1)
 B(0x372827,0,.931,0,1.48,.008,.92)
 for(const side of [-1,1])for(const horiz of [true,false])frameRail(side,horiz)
}

function frameRail(side,horiz){
 const radius=horiz?.475:.752,span=horiz?1.55:.91
 const point=(u,y,v)=>horiz?[u,y,side*(radius+v)]:[side*(radius+v),y,u]
 B(gunmetal,...point(0,.957,0),horiz?span:.05,.055,horiz?.05:span)
 fluteRail(point,span,horiz)
}

function fluteRail(point,span,horiz){
 for(const k of [-2,-1,0,1,2])rod(...point(0,.985,k*.0105),k===0?.008:.0055,span,horiz)
 for(const y of [.939,.97,.98])rod(...point(0,y,.024),.004,span,horiz)
 const count=horiz?9:5
 for(let j=0;j<count;j++){
  const u=span*((j+.5)/count-.5)
  O(silver,...point(u,.994,0),.014,.009,.014)
  for(const a of [-1,1])for(const b of [-1,1])
   O(silver,...point(u+a*.023,.992,b*.009),.021,.005,.006,(horiz?0:P/2)+a*b*.43)
  O(silver,...point(u,.955,.025),.012,.011,.012)
 }
}

function buildOpenBook(){
 // Red covering boards, narrow turned-in edges and a recessed spine.
 const leather=0x811e32
 B(leather,0,.94,0,1.376,.01,.858)
 B(0x492129,0,.942,0,.027,.014,.865)
 const edges=print(64,128,c=>{
  c.fillStyle='#d8c6a9';c.fillRect(0,0,64,128)
  for(let i=0;i<25;i++){
   c.fillStyle=i%6?'#9b79577a':'#845f46'
   c.fillRect(0,i*5,64,i%6?1:2)
   c.fillStyle='#fff4db';c.fillRect(0,i*5+2,64,2)
  }
 })
 for(const side of [-1,1]){
  const leaf=print(1440,1780,c=>illuminate(c,side,columns))
  const x=side*.33
  B(leather,side*.676,.946,0,.021,.005,.853)
  for(const top of [false,true]){
   const geo=top?new T.PlaneGeometry(.659,.814,48,1).rotateX(-P/2):new T.BoxGeometry(.659,.026,.814,48,1,1)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    const y=pageHeight(x+pos.getX(i))
    pos.setY(i,top?y:pos.getY(i)>0?y-.0005:.945)
   }
   geo.computeVertexNormals()
   obj(geo,top?leaf:edges,X+x,0,Z,1,1,1)
  }
 }
}

function buildSilkCord(){
 // Silk laid over the margin, carried under the seal and turned down over
 // the edge. Bridge the gutter rather than pulling the cord into the fold.
 const wine=0x7d1b30,ivory=0xffeed9
 for(const side of [-1,1]){
  const thread=[]
  for(let i=0;i<=224;i++){
   const t=i/224,a=t*56*P,x=-.602+.907*t
   const y=pageHeight(Math.max(.12,Math.abs(x)))+.009-.072*t**34
   thread.push(new T.Vector3(x,y+side*.0038*Math.cos(a),.326+.05*Math.sin(t*P)+.112*t**5+side*.004*Math.sin(a)))
  }
  obj(new T.TubeGeometry(new T.CatmullRomCurve3(thread),224,.0048,5),side<0?wine:ivory,X,0,Z,1,1,1)
 }
 for(let i=-12;i<=12;i++){
  const x=-.602+i*.0029
  B((i+12)%5<2?ivory:wine,x,pageHeight(x)+.005,.292,.003,.005,.074+.006*Math.cos(i*4),-i*.044)
 }
 for(const z of [.32,.328])B(wine,-.602,pageHeight(.602)+.009,z,.041,.013,.008)
}

function buildSeal(){
 const sx=-.165,sz=.365
 shadow(X+sx,Z+sz,.243,.21,1.009)
 cyl(silver,X+sx,1.021,Z+sz,.087,.021,.086,48)
 const ring=new T.TorusGeometry(1,.052,6,48)
 // Chased silver around a crowned escutcheon. Recess the field in shadow so
 // the small relief reads at the standing stop as well as close to the glass.
 cyl(0x443b39,X+sx,1.032,Z+sz,.079,.001,.079,48)
 for(const r of [.082,.062])obj(ring,silver,X+sx,1.034,Z+sz,r,r,r,0,P/2)
 for(let i=0;i<36;i++){
  const a=i*P/18
  O(silver,sx+.072*Math.cos(a),1.033,sz+.072*Math.sin(a),.005,.004,.005)
  for(const side of [-1,1]){
   const t=a+P/36,r=.072+side*.003
   O(silver,sx+r*Math.cos(t),1.033,sz+r*Math.sin(t),.006,.003,.002,-t+side*.64)
  }
 }
 crownedShield(sx,sz)
 return ring
}

function crownedShield(sx,sz){
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const t=(.23+j*.17)*P
   O(silver,sx+side*.047*Math.sin(t),1.035,sz+.049*Math.cos(t),.014,.004,.005,side*t)
   O(silver,sx+side*.039*Math.sin(t),1.035,sz+.043*Math.cos(t),.005,.005,.005)
  }
  O(silver,sx+side*.012,1.037,sz-.034,.012,.006,.008,side*.4)
 }
 O(silver,sx,1.037,sz-.043,.005,.006,.009)
 B(silver,sx,1.039,sz-.025,.042,.006,.004)
 const shield=new T.Shape()
 shield.moveTo(-.025,.018);shield.lineTo(.025,.018)
 shield.bezierCurveTo(.025,-.015,.025,-.023,0,-.036)
 shield.bezierCurveTo(-.025,-.023,-.025,-.015,-.025,.018)
 obj(new T.ExtrudeGeometry(shield,{depth:.004,bevelThickness:.002,bevelSize:.002,bevelSegments:2}),
  silver,X+sx,1.034,Z+sz,1,1,1,0,-P/2)
 B(silver,sx,1.041,sz,.052,.004,.006)
 B(silver,sx,1.041,sz+.006,.006,.005,.048)
 for(const side of [-1,1])for(const z of [-.01,.01,.018])
  O(silver,sx+side*.013,1.041,sz+z,.006,.003,.002,side*.21)
 O(silver,sx,1.043,sz,.007,.004,.008)
}

function buildCaptionAndKey(){
 // Caption and the little silver key on the right, bit facing the visitor.
 B(0xebe4da,1.029,.896,-.051,.37,.004,.232)
 flat(print(740,464,c=>{
  c.fillStyle='#f6f2e9';c.fillRect(0,0,740,464)
  c.fillStyle='#231f20';c.textAlign='center'
  c.font='bold 53px Georgia,serif';c.fillText('Danmarks Riges Grundlov',370,109,680)
  c.font='44px Georgia,serif';c.fillText('5. juni 1953',370,182)
  c.fillRect(75,222,590,2)
  c.font='37px Georgia,serif';c.fillText('Underskrevet på Christiansborg',370,301)
  c.fillText('af Frederik 9.',370,359)
 }),1.029,.8985,-.051,.37,.232)
 // Pierced bow with a boss, collars on the shank and a stepped bit.
 const keyX=1.029
 rod(keyX,.9,.207,.005,.151,false)
 obj(ring,silver,X+keyX,.899,Z+.11,.029,.028,.084,0,P/2)
 for(let i=0;i<6;i++){
  const a=i*P/3
  O(silver,keyX+.018*Math.sin(a),.9,.11+.018*Math.cos(a),.006,.005,.012,a)
 }
 O(silver,keyX,.902,.11,.011,.007,.011)
 for(const z of [.14,.15,.247,.279])O(silver,keyX,.9,z,.008,.006,.003)
 B(silver,keyX+.01,.9,.265,.018,.008,.022)
 for(const z of [.256,.273])B(silver,keyX+.021,.9,z,.011,.008,.006)
}
}

function buildPedestal(X,Z,{shadow,box,square,marble,blackMarble}){
 shadow(X,Z,1.58,1.58,.034)
 shadow(X,Z,1.13,1.13,.036)
 box(blackMarble,X,.065,Z,.72,.07,.72)
 square(marble,X,.128,Z,.71,.056,.61)
 box(blackMarble,X,.167,Z,.593,.022,.593)
 box(marble,X,.416,Z,.55,.476,.55)
 square(marble,X,.68,Z,.57,.052,.68)
 box(blackMarble,X,.728,Z,.69,.044,.69)
 shadow(X,Z,.68,.68,.752)
}

// Centimetres above the cap. Build one indexed casting per portrait.
function castPortrait(X,Z,elder,{obj,orb,parts,cast}){
const pos=[],colors=[],indices=[],bronze=0x775338,wear=0xa7784b,deep=0x40352c,hair=0x58432f
const oxide=new T.Color(0x44685c),toneColor=new T.Color()
function vertex(x,y,z,tone){
 let n=Math.sin(13*x+7*y+19*z),patch=Math.sin(x*.71+y*.42)*Math.cos(z*.8-y*.59)
 // Cold, irregular pooling low on the coat. Leave the polished face
 // and the raised edges warmer than the recessed seams.
 const amount=Math.max(0,patch-.26)*(y<49?.65:.29)
 const c=toneColor.setHex(tone).lerp(oxide,amount).multiplyScalar(.96+.054*n+.046*patch)
 // Return the projecting coat to the .61 m collision envelope minus
 // the walker radius. Retain the full neck and facial proportions.
 const shoulder=Math.max(0,Math.abs(x)-27)
 pos.push(x-Math.sign(x)*shoulder*.31,y,z);colors.push(c.r,c.g,c.b)
}
function stitch(start,n,rows){
 for(let j=1;j<rows;j++)for(let i=0;i<n;i++){
  let a=start+(j-1)*n+i,b=a-i+(i+1)%n
  indices.push(a,b,a+n,b,b+n,a+n)
}}
function loft(tone,rows,model,n=48){
 let start=pos.length/3
 for(let [y,w,front,back] of rows)for(let i=0;i<n;i++){
  let t=i*2*P/n,u=Math.sin(t),v=Math.cos(t),x=w*u,z=(front+back+(front-back)*v)/2
  if(model&&v>0)z+=model(Math.abs(x),y)*v
  vertex(x,y,z,tone)
 }
 stitch(start,n,rows.length)
}
// Tapered ridges for chisel strokes and recessed folds.
function stroke(tone,r,points){
 let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),k=points.length*3,f=curve.computeFrenetFrames(k,false),start=pos.length/3
 for(let j=0;j<=k;j++){
  let p=curve.getPointAt(j/k),s=r*Math.pow(Math.sin(P*j/k),.48)
  for(let i=0;i<7;i++){
   let t=2*P*i/7,q=p.clone().addScaledVector(f.normals[j],s*Math.cos(t)).addScaledVector(f.binormals[j],s*Math.sin(t))
   vertex(q.x,q.y,q.z,tone)
 }}
 stitch(start,7,k+1)
}

function coatAndCollar(){
 loft(deep,[[0,24,20,-20],[2,24,20,-20],[3,22,18,-18],[4,21,17,-17],[7,17,14,-14],[10,18,14,-14],[11,0,0,0]])
 loft(bronze,[[8,16,13,-13],[11,23,17,-16],[18,33,19,-18],[24,40,18,-18],[28,41,17,-17],[32,39,16,-16],[36,34,15,-16],[40,24,14,-15],[45,16,12,-14],[48,14,10,-13],[49,0,0,0]])
 loft(bronze,[[39,13,11,-14],[49,11,10,-13],[56,10,10,-12],[65,11,11,-13],[69,0,0,0]])
 for(let s of [-1,1]){
  const line=(c,r,...pts)=>stroke(c,r,pts.map(([x,y,z])=>[s*x,y,z]))
  line(deep,1.2,[1,14,18],[13,28,16],[22,36,11],[16,39,12],[13,46,6])
  line(wear,.68,[1,14,18.6],[12,28,16.9],[21,36,12],[15,39,13],[12,46,7])
  line(bronze,2,[0,18,18],[7,32,17],[12,43,12],[12,49,6],[9,49,-7])
  line(deep,.52,[2,23,18],[6,33,17],[10,44,12])
  line(wear,.52,[19,39,10],[30,35,9],[38,29,6],[39,24,3])
  line(bronze,1.15,[2,42,12],[6,47,9],[9,55,5],[11,64,1])
  line(hair,elder?2.7:1.55,[0,38,15],[5,39,15],[8,41,14],[9,37,14],[1,38,15])
 }
 stroke(deep,2.1,[[0,39,15],[0,35,16],[0,29,18],[0,20,19]])
}

function facialFeatures(s,width){
 const line=(c,r,...pts)=>stroke(c,r,pts.map(([x,y,z])=>[s*x,y,z]))
 const oval=(c,x,y,z,w,h,d,tilt=0)=>orb(castPart(c),X+s*x*.01,.75+y*.01,Z+z*.01,w*.01,h*.01,d*.01,0,0,s*tilt)
 function castPart(c){return parts[c]??=new T.MeshStandardMaterial({color:c,metalness:.43,roughness:.48})}
 oval(bronze,14*width,69,0,2.15,4.75,2.65,-.13)
 line(wear,.62,[14*width,66,2],[15*width,70,2],[15*width,73,1],[16*width,72,-1],[15*width,66,-1])
 line(deep,.74,[15*width,67,1],[15.6*width,70,1],[15*width,71,1])
 oval(bronze,2.45,67.1,18,1.58,1.23,1.93)
 oval(deep,2.14,66.45,19.35,.93,.42,.55,.22)
 line(wear,.34,[1,65.9,17.7],[1,64,18],[1.5,63,17.9])
 line(deep,.24,[3,66,17.6],[5,64,17],[6.3,61,15.6],[6.5,59,14])
 oval(bronze,5.85,72.8,13.42,3,1.22,1.25)
 oval(hair,5.65,72.85,14.65,.82,.83,.21)
 oval(deep,5.65,72.9,14.84,.39,.43,.12)
 line(bronze,.65,[2.4,72.5,15.8],[5.3,73.85,14.8],[7.2,73.7,14],[9.1,72.8,12])
 line(wear,.36,[2.4,72.5,15.6],[5.5,71.95,14.7],[7,72,14],[9.1,72.8,12])
 line(deep,.3,[2,73.6,16],[5,74.55,15],[8,74.3,13.5],[10,73,11])
 line(hair,elder?.94:.68,[1.5,75.6,17],[4,76.4,16.9],[7,76.8,15],[10.6,75.5,11])
 line(bronze,.48,[3,71,16],[6,70.45,15.2],[9,71,13])
 line(bronze,.68,[0,62.15,17.7],[1.6,62.45,17.8],[4.9,61.4,16.2])
 line(wear,.59,[0,60.9,17.6],[2,61,17.5],[5,61.4,16.1])
 line(deep,.25,[0,61.65,18.22],[2,61.6,18],[5,61.4,16.3])
 for(let i=0;i<6;i++)line(hair,1.23,[12,elder?80:85,8-i],[14,79,4-i*2],[14,75,-3-i*1.6],[10,64,-10])
 if(elder){
  for(let i=0;i<6;i++)line(hair,.66,[.25,65-i*.35,18.2],[3,64-i*.4,18.5],[6,62-i*.45,16.1],[7,59-i*.25,14])
  for(let i=0;i<11;i++){
   let u=i/11
   line(i%3?hair:bronze,1.15,[12*u,60+7*u,16.5-8*u*u],[11*u,55+5*u,17-7*u*u],[8*u,48+6*u,16-4*u*u],[5*u,44+5*u,14])
  }
 }
}

coatAndCollar()
// Jaw, cheek planes, orbital hollows and brow.
const width=elder?1.05:.96
const head=[[53,0,11,11],[54,5,16,4],[56,8,17,-2],[59,10,17,-6],[62,11,17.4,-9],[65,12,17,-12],[68,13,16.6,-14],[70,13.6,16.3,-15],[72,14,16,-16],[74,14,15.9,-16.5],[76,14,16.1,-17],[78,14.2,16.3,-17],[81,14.5,15.8,-17],[85,14.2,14.6,-16],[89,13,12,-14],[92,10,9,-11],[94,6,5,-7],[95,0,-1,-1]]
loft(bronze,head.map(([y,w,f,b])=>[y,w*width,f,b]),(x,y)=>{
 let bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2))
 return 2*bump(8,68,4,3)-1.65*bump(6,73,3.8,2)+1.4*bump(5,76,5,1.8)+.8*bump(4,63,3,3)-.7*bump(7,61,1.7,4)
},72)
loft(bronze,[[65,0,18,18],[66,2.7,20,14],[67,3,22,13],[68,2.6,22.5,13],[70,2,21,13],[74,1.65,18.8,13],[78,1.9,16,13],[79,0,15,15]],null,24)
for(const s of [-1,1])facialFeatures(s,width)
if(!elder){
 for(let i=0;i<17;i++){
  let a=i*.83
  stroke(i%4?hair:bronze,1.6,[[9,84,10-a*.5],[5,88+a*.45,13-a],[-4,89+a*.45,13-a],[-11,85+a*.35,9-a],[-14,78,3-a*.75]])
 }
}else for(let y of [80,82,84])stroke(bronze,.22,[[-8,y,12],[-4,y+.35,15-(y-80)*.28],[0,y,16-(y-80)*.28],[6,y+.3,14-(y-80)*.28],[9,y,11]])
const g=tintedSurface(pos,colors,indices)
obj(g,cast,X,.75,Z,.01,.01,.01)
}

function typesetColumns(text){
 const rows=[]
 for(const p of text.split('\n')){
  let line=''
  for(const word of p.split(' ')){
   if(line.length+word.length>35){rows.push(line);line=''}
   line+=line?' '+word:word
  }
  rows.push(line)
 }
 return [0,1,2,3].map(i=>rows.slice(i*rows.length/4,(i+1)*rows.length/4))
}

function illuminate(c,side,columns){
 const g=c.createLinearGradient(0,0,1440,0)
 for(const [s,k] of [[0,'#836c5b'],[.008,'#bea992'],[.05,'#e0d0bb'],[.16,'#f3eadc'],[.55,'#faf4e9'],[.88,'#f2eadd'],[.994,'#e4d7c6'],[1,'#bea990']])
  g.addColorStop(side>0?s:1-s,k)
 c.fillStyle=g;c.fillRect(0,0,1440,1780)
 const shade=c.createLinearGradient(0,0,0,1780)
 shade.addColorStop(0,'#4e322229');shade.addColorStop(.19,'#4e322200')
 shade.addColorStop(.91,'#4e322200');shade.addColorStop(1,'#4e32221e')
 c.fillStyle=shade;c.fillRect(0,0,1440,1780)
 floralBorder(c,side)
 c.strokeStyle='#914440';c.lineWidth=1.6
 for(let j=0;j<2;j++){
  const left=174+j*578,lines=columns[(side>0?2:0)+j]
  c.strokeRect(left-9,143,534,1304)
  for(let i=0;i<lines.length;i++){
   const line=lines[i],y=169+1265*i/(lines.length-1)
   if(line==='IV'||line==='V')chapterHeading(c,line,left,y)
   else printLawLine(c,line,left,y,lines[i+1])
  }
 }
}

function floralBorder(c,side){
 // Two interlacing stems. Each arch holds a three-petalled flower.
 const green='#1f5043',red='#a6383c'
 function petal(x,y,a,w,h,color){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,-h*.5,-w,-h,0,-h)
  c.bezierCurveTo(w,-h,w,-h*.5,0,0)
  c.fillStyle=color;c.fill();c.restore()
 }
 function vine(x,y,length,angle,width){
  c.save();c.translate(x,y);c.rotate(angle)
  const n=Math.round(length/(width*1.06)),step=length/n
  c.scale(step/100,width/100)
  c.lineCap='round'
  for(let i=0;i<n;i++){
   c.save();c.translate(100*i,0);if(i%2)c.scale(1,-1)
   c.strokeStyle=green
   for(const a of [-1,1]){
    c.lineWidth=a<0?5.8:3.5
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(28,a*61,72,a*61,100,0);c.stroke()
   }
   for(const a of [-1,1]){
    petal(50,22,a*.88,9,33,red)
    petal(50,31,a*1.42,6,24,green)
    petal(50+a*38,-18,-a*.52,6,25,green)
   }
   petal(50,21,0,12,44,red);petal(50,17,0,4,30,'#e3a58b')
   petal(0,10,0,9,20,green)
   c.restore()
  }
  c.restore()
 }
 function rosette(x,y){
  const size=x===720?18:31
  c.fillStyle='#f4ecde';c.beginPath();c.arc(x,y,size,0,2*P);c.fill()
  for(let k=0;k<8;k++)petal(x,y,k*P/4,size*.36,size,k%2?green:red)
  c.fillStyle=red;c.beginPath();c.arc(x,y,size*.24,0,2*P);c.fill()
 }
 const l=side<0?113:138,r=side<0?1302:1327
 vine(l,111,1382,P/2,side<0?91:44)
 vine(r,111,1382,P/2,side>0?91:44)
 vine(720,111,1382,P/2,37)
 vine(l,111,r-l,0,57);vine(l,1493,r-l,0,86)
 for(const x of [l,720,r])for(const y of [111,1493])rosette(x,y)
}

function chapterHeading(c,line,left,y){
 c.fillStyle='#1d1b19';c.font='bold 30px Georgia,serif';c.textAlign='center'
 c.fillText(line,left+258,y);c.textAlign='left'
 c.save();c.strokeStyle='#363332'
 for(let k=0;k<32;k++){
  c.beginPath();c.arc(left+8+k*14+(k>=16?66:0),y-9,6,0,2*P);c.stroke()
 }
 c.restore()
}

function printLawLine(c,line,left,y,next){
 const mark=line.match(/^§ \d+\./)?.[0]||''
 c.font='bold 34px Georgia,serif';c.fillStyle='#a31e28'
 if(mark)c.fillText(mark,left,y)
 const start=mark?c.measureText(mark).width+7:0
 c.fillStyle='#1e1918';c.font='31px Georgia,serif'
 // Retain the same words and line breaks in all four columns.
 const body=line.slice(mark.length).trim(),width=516-start
 printBody(c,body,left+start,y,width,next)
}

function printBody(c,body,left,y,width,next){
 const words=body.split(' '),natural=c.measureText(body).width
 if(natural<width&&natural>.78*width&&words.length>1&&next!==undefined&&!/^(§|Stk\.|IV$|V$)/.test(next)){
  const space=c.measureText(' ').width+(width-natural)/(words.length-1)
  let x=left
  for(const word of words){
   c.fillText(word,x,y);x+=c.measureText(word).width+space
  }
 }else c.fillText(body,left,y,width)
}

// Two curved gatherings: the printed faces and exposed page edges use
// exactly the same profile at the gutter and the fore-edge.
function pageHeight(x){
 const u=Math.abs(x)/.66
 return .973+.026*Math.sin(P*u)-.024*Math.exp(-u*35)
}

// The opening is densely set even at arm's length. Reflow the very same
// paragraphs at reading size on small displays and for keyboard users.
function createLawReader(text,walkState,{C,$,focusView,clearControls}){
document.body.insertAdjacentHTML('beforeend',`
 <style>
 #lawPrompt{position:fixed;z-index:3;left:50%;transform:translateX(-50%);bottom:95px;height:44px;background:#17232de6;border:1px solid #fff5;box-shadow:0 3px 14px #0003;white-space:nowrap}
 #lawPrompt:hover{background:#942032}
 body.hide #lawPrompt{display:none}
 #lawBook{width:min(94vw,740px);height:90dvh;padding:0;border:1px solid #fff7;border-radius:12px;background:#f9f2e5;color:#262324;user-select:text}
 #lawBook::backdrop{background:#080e15dc}
 #lawBook div{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;background:#19262d;color:#fffaf0;padding:12px 18px;font:18px Georgia,serif}
 #lawBook button{border:1px solid #fff4;flex:none}
 #lawBook article{padding:0 6% 20px;font:19px/1.53 Georgia,serif}
 #lawBook strong{color:#99162a}
 #lawBook h3{text-align:center;color:#265143}
 @media(max-width:600px){#lawPrompt{bottom:128px}#lawBook div{font-size:16px}}
 </style>
 <button hidden id="lawPrompt" aria-haspopup="dialog" aria-keyshortcuts="F">Læs grundloven <kbd>F</kbd></button>
 <dialog id="lawBook" aria-labelledby="lawTitle">
  <div><span id="lawTitle" lang="da">Danmarks Riges Grundlov · 5. juni 1953</span><button autofocus>Luk <kbd>Esc</kbd></button></div>
  <article lang="da"></article>
 </dialog>`)
const prompt=document.getElementById('lawPrompt'),book=document.getElementById('lawBook')
const article=book.querySelector('article')
for(const line of text.split('\n')){
 const p=document.createElement(line==='IV'||line==='V'?'h3':'p')
 const mark=line.match(/^§ \d+\./)?.[0]
 if(mark){
  const n=document.createElement('strong')
  n.textContent=mark;p.append(n,line.slice(mark.length))
 }else p.textContent=line
 article.append(p)
}
prompt.onclick=()=>{
 if(!prompt.hidden&&!book.open&&$('atlas').hidden){
  clearControls()
  prompt.hidden=true;book.showModal();book.scrollTop=0
 }
}
book.querySelector('button').onclick=()=>book.close()
book.onclose=()=>focusView()
addEventListener('keydown',e=>{
 if(book.open){e.stopImmediatePropagation();return}
 if(!prompt.hidden&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='f'){
  e.preventDefault();e.stopImmediatePropagation();prompt.click()
 }
},true)
const direction=new T.Vector3(),toBook=new T.Vector3()
function besideCase(){
 return byLawCase(C.position.x,C.position.z)&&walkState.upper&&walkState.mode==='inside'&&!walkState.stair&&!walkState.riding
}
return function(){
 let near=besideCase()&&!book.open&&$('atlas').hidden
 if(near){
  toBook.set(lawCase.x,9.39,lawCase.z).sub(C.position)
  near=toBook.lengthSq()<5.3&&C.getWorldDirection(direction).dot(toBook.normalize())>.88
 }
 if(prompt.hidden===near)prompt.hidden=!near
}
}
