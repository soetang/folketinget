import {oval as ellipse,line as stroke,wallFrame} from './decoration.js'
import * as T from 'three'
import {royalFloor as floor} from './plan.js'

const pi=Math.PI, sides=[-1,1]
const gold=0xc49951, leaf=0xf0cd82, brass=0x77532e, stone=0x767970
const wine=0x611325, coal=0x362b26, ivory=0xeee2ca, sage=0xb6b295

// Small studies of woven motifs and court portraits. Tiles 0-5 wrap the
// corners of the tower, so the weave continues across the radius.
function brush(c){
 const oval=ellipse.bind(null,c),line=stroke.bind(null,c)
 function rect(color,...p){c.fillStyle=color;c.fillRect(...p)}
 return {oval,line,rect}
}

function tree(b,r,x,y,h,crown){
 const {line,oval}=b
 line('#674432',6,x,y,x+2,y-h*.6,x-13,y-h*.86)
 for(let i=0;i<18;i++){
  const a=r()*pi*2,u=x+Math.sin(a)*h*.31,v=y-h*.72+Math.cos(a)*h*.24
  line('#6c4938',2,x,y-h*.45,u,v)
  for(let j=0;j<20;j++){
   const k=u+r()*25-12,l=v+r()*24-12
   oval(crown,k,l,6,5)
   oval('#ffe39e50',k,l-3,3,1,r()*pi)
  }
 }
}

function horse({oval,line},x,y){
 const hide='#c7b394',shade='#765e49'
 for(const dx of [-26,-15,14,24]){
  line(shade,5,x+dx,y,x+dx*1.4,y+19,x+dx*1.2,y+36)
  line(hide,3,x+dx,y,x+dx*1.4,y+18)
 }
 oval(hide,x,y,35,13);oval(hide,x-26,y-11,10,21,.28)
 oval(hide,x-33,y-26,15,7,-.55)
 line('#372a21',3,x-29,y-32,x-20,y-29,x-14,y-11)
 line('#332423',4,x+28,y-4,x+38,y+3,x+42,y+24)
 oval('#802f23',x,y-6,13,10);line('#d4a554',3,x-14,y-2,x,y+5,x+14,y-2)
 oval('#302423',x-36,y-27,1.5,1.5)
}

function minstrel({oval,line},x,y,dress){
 line('#312633',4,x-2,y+23,x-6,y+44,x-10,y+45)
 line('#312633',4,x+2,y+23,x+9,y+44,x+13,y+45)
 oval(dress,x,y+15,11,24);oval('#e0b280',x,y-11,7,10)
 oval('#492f21',x-2,y-18,8,5)
 line('#d9bc83',2,x-9,y+7,x+9,y+7)
 line(dress,6,x+5,y-3,x+16,y+7,x+25,y-3)
 oval('#efc089',x+26,y-4,3,4)
}

function ballad(b,r,n){
 const {rect,oval}=b
 const fall=n%2===0
 rect(fall?'#766574':'#445c75',0,0,256,256)
 for(let i=0;i<18;i++)oval('#ead5b784',r()*256,r()*78,30,7)
 rect('#807b68',0,130,256,120);rect('#415669',0,152,256,40)
 oval('#afa070',90,223,202,64)
 for(let i=0;i<4;i++)tree(b,r,35+r()*175,160+r()*25,98+r()*58,fall?'#72472e':'#575633')
 for(let i=0;i<75;i++)oval('#352e2666',r()*256,181+r()*56,r()*8,r()*4)
 for(const x of [23,214])tree(b,r,x,235,54,'#383d30')
 figures(b,n)
 border(b)
}
function figures(b,n){
 if(n!==2)horse(b,146+n*3,161)
 if(n!==1)minstrel(b,71+n*4,160,'#364152')
 minstrel(b,n===1?98:115,n===1?153:171,n===3?'#ece2c0':'#782c27')
}
function border({line,oval,rect}){
 for(const x of [6,12,16,20]){
  const m=256-x
  line(x===12?'#ab8244':'#39291f',6,x,x,m,x,m,m,x,m,x,x)
 }
 for(let i=12;i<250;i+=8){
  for(const k of [12,244]){
   oval('#503420',i,k,4,2,.8);oval('#503420',k,i,4,2,.8)
  }
 }
 for(let i=0;i<256;i+=2)rect('#ead09819',i,0,1,256)
}

function portrait({rect,oval,line},n){
 const coat=['#273746','#783328','#292629','#786456'][n]
 rect('#362e27',0,0,256,256)
 oval('#75543b',120,137,123,136);oval('#533d2c',155,100,107,137)
 oval(coat,134,231,96,109);oval('#1e191a',131,129,42,26)
 for(let i=0;i<7;i++){
  for(const x of [85,166])oval(n===1?'#59372a':'#b29a7a',x+Math.sin(i)*6,56+i*11,15,22)
 }
 oval('#976046',126,88,37,48);oval('#d49a6a',117,84,29,43)
 oval('#ebbc8b',106,76,15,26);oval('#d4996f',104,94,8,8)
 for(const x of [99,125]){
  oval('#694133',x,78,10,4);oval('#292020',x,81,4,2)
 }
 line('#7c3927',3,104,108,120,108)
 oval('#e3d3b6',127,141,33,10)
 line('#8fa4b2',19,188,142,88,253)
 line('#c7a256',4,64,160,103,198,150,201,196,157)
 oval('#d7a948',128,207,8,11)
 for(let i=0;i<8;i++)oval('#f5dfb4',167,186,3,18,i*pi/4)
}

function silk({rect,oval},red){
 const ground=red?'#470719':'#ecd6ab', rim=red?'#892637':'#cfb88c'
 rect(ground,0,0,256,256)
 for(let x=0;x<=256;x+=64){
  for(let y=x%128;y<=256;y+=128){
   oval(rim,x,y,41,46);oval(ground,x,y,36,41)
   for(let j=0;j<20;j++){
    const t=j*pi/10
    oval(rim,x+29*Math.sin(t),y+32*Math.cos(t),3,6,-t)
    oval(rim,x+11*Math.sin(t),y+12*Math.cos(t),2,8,-t)
   }
   for(const s of sides)oval(rim,x+48*s,y,5,20,s*.15)
  }
 }
}

function marble({rect,line},r){
 rect('#737871',0,0,256,256)
 for(let i=0;i<115;i++){
  let y=r()*400-80
  const p=[]
  for(let x=0;x<=264;x+=8){
   y+=r()*18-8
   p.push(x,y+21*Math.sin((x+y*.3)/39))
  }
  line(i%2?'#f4edd629':'#20282428',r()**3*16+1,...p)
 }
}

function crest({rect,oval,line}){
 oval('#b58d47',128,128,112,123)
 oval('#e7c780',128,128,98,108)
 for(let i=0;i<30;i++)oval('#986727',128+90*Math.cos(i*pi/15),128+99*Math.sin(i*pi/15),5,7)
 oval('#aa3022',128,146,50,53);rect('#aa3022',78,100,100,49)
 rect('#f3e5b4',121,100,14,98);rect('#f3e5b4',78,134,100,13)
 oval('#51442e',128,143,17,20)
 line('#9a6429',8,93,60,106,88,150,88,163,60,138,76,128,49,116,76,93,60)
}

// The ceiling view shows a dark painted roundel and a radiating gilt rim.
// Suggest the light and shadow of the painting without assigning a subject.
function roundel({oval}){
 for(let j=0;j<36;j++){
  const t=j*pi/18
  oval('#ba9148',128+107*Math.sin(t),128+107*Math.cos(t),j%2?4:7,j%2?9:16,-t)
 }
 for(const [r,m] of [[100,'#816037'],[97,'#edcc86'],[92,'#a4793c'],[87,'#465060']])
  oval(m,128,128,r,r)
 for(const [x,y,w,h,m] of [[123,100,67,31,'#758698'],[101,112,42,18,'#abb0a4'],
  [146,158,51,28,'#3f3732'],[91,152,25,32,'#67594b'],[130,138,33,12,'#977655']])
  oval(m,x,y,w,h,-.38)
}

function tile(c,r,n){
 const b=brush(c)
 if(n<6)ballad(b,r,n)
 else if(n<10)portrait(b,n-6)
 else if(n<12)silk(b,n===11)
 else if(n===12)marble(b,r)
 else if(n===13)crest(b)
 else if(n===14)roundel(b)
 else{
  b.rect('#ccae70',0,0,256,256)
  for(let i=0;i<16;i++)b.oval('#745139',128+64*Math.cos(i*pi/8),128+64*Math.sin(i*pi/8),18,54,i*pi/8+pi/2)
  b.oval('#ecd3a2',128,128,35,35)
 }
}

function studies(g){
 let seed=1817
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 const map=g.paint(1024,1024,c=>{
  for(let n=0;n<16;n++){
   c.save();c.translate(n%4*256,Math.floor(n/4)*256)
   c.beginPath();c.rect(0,0,256,256);c.clip();tile(c,r,n);c.restore()
  }
 })
 map.anisotropy=4
 const positions=[],uv=[],indices=[]
 function panel(id,points,start=0,end=1){
  const k=positions.length/3
  for(const p of points)positions.push(...p)
  for(const [u,v] of [[start,1],[end,1],[end,0],[start,0]]){
   uv.push((id%4+.012+.976*u)/4,1-(Math.floor(id/4)+.012+.976*v)/4)
  }
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 function submit(){
  const m=new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.83})
  g.obj(g.texturedTriangles(positions,uv,indices),m,0,0,0,1,1,1)
 }
 return {panel,submit}
}

// Wall stations have local +Z into the room, +X to the viewer's right.
function station(ctx,X,Z,a=0){
 const {g,panel}=ctx
 const {at,footprint}=wallFrame(X,Z,a)
 const box=(m,x,y,z,w,h,d,rx=0,rz=0)=>g.box(m,...at(x,y,z),w,h,d,a,rx,rz)
 const cyl=(m,x,y,z,r,h,t=r,n=12)=>g.cyl(m,...at(x,y,z),r,h,t,n)
 const gem=(m,x,y,z,w,h,d=w,rz=0)=>g.obj(ctx.bead,m,...at(x,y,z),w,h,d,a,0,rz)
 function art(id,x,y,z,w,h,u,v){
  panel(id,[at(x-w/2,y-h/2,z),at(x+w/2,y-h/2,z),at(x+w/2,y+h/2,z),at(x-w/2,y+h/2,z)],u,v)
 }
 function block(x,z,w,d){
  ctx.block(...footprint(x,z,w,d))
 }
 return {...ctx,a,box,cyl,gem,art,block,at}
}

function between(ctx,[x,z],[u,v]){
 const w=Math.hypot(u-x,v-z)
 return {...station(ctx,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),w}
}

function frame({box},m,x,y,z,w,h,r){
 for(const s of sides){
  box(m,x+s*(w-r)/2,y,z,r,h,r)
  box(m,x,y+s*(h-r)/2,z,w-2*r,r,r)
 }
}

function light(p,x,y,z){
 p.cyl(brass,x,y,z,.045,.09,.11,8)
 p.box(ivory,x,y+.14,z,.045,.2,.045)
 p.gem(p.glow,x,y+.29,z,.048,.095)
}

// One rising scroll per outer candle. The last bend is vertical under
// the socket; scale only the rise to alternate the tips around the bowl.
function torchArm(){
 const path=new T.CatmullRomCurve3([
  [0,0,.105],[0,.144,.203],[0,.096,.331],[0,.132,.39],[0,.236,.39]
 ].map(point=>new T.Vector3(...point)))
 return new T.TubeGeometry(path,10,.018,5)
}

function torch(p){
 const {box,cyl,gem,block}=p
 block(0,.52,.52,.52)
 box(coal,0,.1,.52,.54,.2,.54)
 cyl(brass,0,.38,.52,.25,.4,.13)
 cyl(coal,0,1.8,.52,.125,2.52,.092)
 for(const y of [.23,.52,.63,1.86,2.96,3.04])cyl(gold,0,y,.52,.15,.046)
 cyl(brass,0,3.19,.52,.14,.27,.235)
 cyl(gold,0,3.34,.52,.255,.055)
 for(let i=0;i<8;i++){
  const a=(i+.5)*pi/4,x=.39*Math.sin(a),z=.52+.39*Math.cos(a)
  const rise=i%2?.13:0
  p.g.obj(p.arm,gold,...p.at(0,3.304,.52),1,1+rise/.236,1,p.a+a)
  light(p,x,3.54+rise,z)
  if(i%2===0){
   gem(brass,x*.45,3.5,.52+(z-.52)*.45,.03,.18,.03)
   light(p,x*.45,3.67,.52+(z-.52)*.45)
  }
 }
}

function casement(p,h,tower=false){
 const {box,gem,glass}=p,w=1.94
 box(glass,0,(h+1.12)/2,.055,w,h-1.12,.05)
 box(ivory,0,.6,.07,w,1.08,.085)
 for(const x of [-.94,0,.94])box(ivory,x,h/2,.12,.08,h,.09)
 for(let y=1.14;y<h;y+=.56)box(ivory,0,y,.12,w,.036,.055)
 for(const s of sides){
  box(ivory,s*.47,(h+1.12)/2,.12,.032,h-1.12,.055)
  frame(p,0xc3bba6,s*.47,.61,.124,.74,.85,.042)
  gem(gold,s*.09,1,.195,.04,.12)
  for(let i=0;i<6;i++){
   const t=tower?.75:.22
   box(i%2?0xa57749:0xd9b379,s*(1.16-t*i/10),h/2,.21+i%2*.045,.135,h,.12,0,-s*i*t/28)
  }
 }
 box(ivory,0,h*.62,.135,w,.12,.08)
 box(ivory,0,1.11,.16,w,.09,.13)
 box(gold,0,h,.18,2.57,.14,.26)
}

function royalSeat(p,x,queen){
 const {box,gem,art}=p
 const h=queen?1.64:1.55
 box(gold,x,.9,1,.89,.16,.79)
 box(wine,x,1.02,1,.82,.13,.74)
 box(leaf,x,h,.64,.86,1.07,.14)
 if(queen){
  gem(gold,x,1.83,.64,.47,.47,.12)
  gem(wine,x,1.83,.7,.408,.407,.115)
 }else{
  art(11,x,1.63,.72,.69,.76)
  frame(p,brass,x,1.63,.73,.77,.84,.037)
 }
 gem(gold,x,h+.59,.64,.16,.11,.08)
 for(const s of sides){
  const u=x+s*.39
  for(const z of [.68,1.31]){
   box(brass,u,.68,z,.093,.48,.098)
   gem(leaf,u,.5,z,.081,.075)
  }
  box(gold,u,1.32,1,.107,.116,.68)
  gem(gold,u,1.14,1.32,.09,.24,.093)
  gem(leaf,u,1.34,1.35,.124,.135,.105)
  gem(gold,u,1.31,1.45,.065,.052,queen?.112:.065)
  if(queen)gem(leaf,u,1.43,1.02,.049,.21,.115,s*.25)
  for(const t of sides)gem(brass,u+t*.045,1.366,1.441,.014,.017)
 }
}

function dais(p){
 const {g,box,at,a}=p
 const curve=new T.CylinderGeometry(1,1,1,24,1,false,-pi/2,pi)
 function bow(m,y,z,r,h,d){g.obj(curve,m,...at(0,y,z),r,h,d,a)}
 for(let i=0;i<3;i++){
  const r=1.69-i*.21,y=.08+.15*i
  box(wine,0,y,.72,r*2,.15,1.38)
  bow(wine,y,1.405,r,.15,1.025-i*.3)
  bow(brass,y+.069,1.405,r+.004,.021,1.034-i*.3)
 }
 box(gold,0,5.48,.526,2.7,.32,.88)
 bow(gold,5.48,.96,1.35,.32,.81)
 for(const y of [5.29,5.62]){
  box(leaf,0,y,.524,2.79,.075,.89)
  bow(leaf,y,.96,1.395,.075,.85)
 }
}
function throneEnd(p){
 const {gem,cyl,art,block}=p
 dais(p)
 block(0,1.23,3.38,2.4)
 art(11,0,2.88,.16,2.47,5.07)
 art(13,0,3.47,.17,1.22,1.33)
 for(const s of sides){
  cyl(gold,s*1.22,2.91,.175,.057,5)
  royalSeat(p,s*.54,s>0)
 }
 for(let i=-2;i<=2;i++){
  const z=.966+.81*Math.cos(i*.45)
  gem(gold,i*.532,5.23,z,.266,.31,.095)
  gem(leaf,i*.532,5.19,z+.047,.202,.216,.065)
  for(let j=-2;j<=2;j++)gem(gold,i*.532+j*.077,4.948+j*j*.018,z+.05,.031,.072,.038)
  gem(brass,i*.532,5.79,z-.049,.102,.2,.08)
  gem(leaf,i*.532,5.86,z+.001,.067,.111,.056)
 }
}

function stool(p){
 const {box,block,gem}=p
 box(wine,0,.49,.59,.78,.13,.54)
 box(gold,0,.408,.59,.77,.042,.51)
 for(const z of [.39,.79]){
  for(const s of sides)box(ivory,0,.21,z,.052,.65,.052,0,s*.97)
  gem(gold,0,.21,z,.065,.07)
 }
 block(0,.59,.78,.54)
}

function cutCorner({w,block}){
 const count=Math.ceil(w/.58)
 for(let i=0;i<count;i++)block(w*((i+.5)/count-.5),-.1,w/count,.48)
}

function ovalBay(p,type){
 const {box,w}=p
 const opening=type==='door',marbled=type==='pier'
 const bottom=opening?3.84:0
 box(marbled?stone:0xc1a374,0,(8.9+bottom)/2,-.088,w+.084,8.9-bottom,.17)
 if(!opening){
  cutCorner(p)
  box(stone,0,.54,.04,w+.065,1.08,.098)
  box(coal,0,.084,.093,w+.074,.166,.068)
  box(gold,0,1.06,.092,w+.09,.052,.089)
 }
 const low=opening?3.85:1.11
 cover(p,marbled,low)
 ovalTrim(p,type,low)
}
function cover({art,w},marbled,low){
 const rows=marbled?1:Math.max(1,Math.round((7.17-low)/w))
 const pitch=(7.17-low)/rows
 for(let i=0;i<rows;i++)art(marbled?12:10,0,low+(i+.5)*pitch,.008,w,pitch)
}
function ovalTrim(p,type,low){
 const {w,box}=p
 frame(p,gold,0,(7.17+low)/2,.023,w-.04,7.17-low,.064)
 box(stone,0,7.4,.046,w+.08,.45,.115)
 box(ivory,0,8.19,.06,w+.115,1.05,.16)
 for(const y of [7.23,7.61,8.66,8.81])box(gold,0,y,.121,w+.18,.075,.19)
 for(const [y,h,d,m] of [[7.695,.088,.235,ivory],[8.52,.092,.203,leaf],[8.746,.11,.286,ivory]]){
  box(m,0,y,d/2,w+.19,h,d)
 }
 for(let i=0;i<4;i++)p.art(15,w*((i+.5)/4-.5),8.16,.145,w/4,.46)
 bayContents(p,type)
}
function bayContents(p,type){
 const {box}=p
 if(type==='window'){
  casement(p,5.67)
  // Splayed stone cheeks inside each chord of the oval.
  for(const s of sides){
   p.g.box(ivory,...p.at(1.09*s,2.83,.347),.096,5.66,.47,p.a+s*.46)
   box(gold,s*1.215,2.83,.558,.045,5.66,.068)
  }
  box(ivory,0,5.71,.364,2.51,.116,.462)
  for(let j=-3;j<=3;j++)p.gem(ivory,j*.271,5.58,.301,.157,.194,.055)
 }
 if(type==='pier'){
  box(gold,0,4.14,.067,.16,6.1,.084)
  torch(p)
 }
 if(type==='silk')stool(p)
}

// The jambs are flat chords. Break the ellipse exactly at each clear opening.
function oval(ctx){
 const arc=[[1.66,-77.36],[3.32,-76.91],[5.69,-75.52],[6.68,-74.55],[7.54,-72.75],
  [7.54,-69.25],[6.63,-68.11],[5.28,-67.12],[3.94,-66.48],[1.84,-65.72]]
 const types=['pier','window','silk','pier','door','pier','silk','pier','silk']
 for(const s of sides){
  const points=arc.map(([x,z])=>[x*s,z])
  for(const [i,t] of types.entries()){
   const pair=points.slice(i,i+2)
   const p=between(ctx,...(s===1?pair:pair.reverse()))
   if(s===1&&i===4){
    ovalBay(p,'back')
    throneEnd(p)
   }else ovalBay(p,t)
  }
 }
 ovalBay({...station(ctx,0,-77.36),w:3.32},'window')
 ovalBay({...station(ctx,0,-65.72,pi),w:3.68},'door')
 const {panel}=station(ctx,0,-71.55)
 for(let i=0;i<48;i++){
  const a=i*pi/24
  const p=station(ctx,6.4*Math.cos(a),-71.55+4.96*Math.sin(a),Math.atan2(-4.96*Math.cos(a),-6.4*Math.sin(a)))
  p.box(gold,0,8.815,0,.83,.09,.115)
 }
 const y=floor+8.8
 panel(14,[[-2.4,y,-73.95],[2.4,y,-73.95],[2.4,y,-69.15],[-2.4,y,-69.15]])
}

function chandelier(ctx,x,z,h,y,r,n){
 const {cyl,gem}=station(ctx,x,z)
 cyl(brass,0,(h+y)/2,0,.042,h-y)
 cyl(coal,0,y,0,r*.31,.31,r,28)
 cyl(gold,0,y+.18,0,r,.059,r,28)
 gem(brass,0,y-.18,0,r*.25,.23)
 for(let i=0;i<n;i++){
  const p=station(ctx,x,z,i*2*pi/n)
  p.box(brass,0,y+.23,r*.94,.039,.045,r*.5)
  light(p,0,y+.29,r*1.15)
  p.gem(leaf,0,y+.09,r,.046,.128)
  if(i%4===0){
   const rise=h-y-.6
   p.box(brass,0,y+.25+rise/2,r*.46,.028,Math.hypot(rise,.92*r),.028,-Math.atan(.92*r/rise))
  }
 }
}

function piano(ctx){
 const p=station(ctx,2.93,-52.92,-.27)
 const {box,cyl,block}=p
 for(const x of [-.77,.77]){
  for(let i=0;i<6;i++){
   const z=-1.05+i*.409
   cyl(coal,x,.385,z,.048,.73,.06,8)
   for(const y of [.11,.55,.69])cyl(coal,x,y,z,.073,.068,.073,8)
  }
 }
 for(const x of [-.48,-.22,.22,.48])cyl(coal,x,.385,-1.05,.042,.73,.062,8)
 box(0x833e28,0,.935,0,1.69,.42,2.24)
 box(brass,0,1.17,0,1.75,.062,2.32)
 box(coal,0,.724,0,1.76,.07,2.32)
 box(ivory,0,.847,1.19,1.48,.058,.19)
 keys(box)
 pianoStudies(ctx,p)
 block(0,.04,1.75,2.5)
 ctx.g.shadow(2.93,-52.92,2.75,3.35,floor+.025)
}
function keys(box){
 for(let i=0;i<35;i++)box(coal,(i-17)*.042,.878,1.191,.006,.003,.195)
 for(let i=0;i<5;i++){
  for(const k of [0,1,3,4,5])box(coal,(i*7+k-16.5)*.042,.892,1.162,.023,.039,.112)
 }
}
function pianoStudies(ctx,p){
 const {art,box}=p
 for(const s of sides){
  const side=station(ctx,...sidePoint(p,s*.847,0),s*pi/2-.27)
  for(let i=-2;i<=2;i++)side.art(i+2,.41*i,.94,.01,.38,.32)
 }
 box(gold,0,1.36,.74,1.36,.46,.075,-.34)
 for(let i=-2;i<=2;i++)art(15,i*.25,1.36,.867,.25,.37)
}

function sidePoint(p,x,z){
 const [u,,v]=p.at(x,0,z)
 return [u,v]
}

function bergere(p,gallery=false){
 const {box,block}=p
 const wood=gallery?ivory:0x68472c,cloth=gallery?wine:0x382e2c
 box(wood,0,.43,0,.68,.1,.59)
 box(cloth,0,.531,0,.7,.125,.6)
 box(wood,0,.94,-.29,.706,.833,.09,-.09)
 box(cloth,0,.94,-.23,.599,.716,.092,-.09)
 for(const s of sides){
  for(const t of sides)box(wood,.278*s,.203,t*.23,.054,.42,.056,0,.086*s)
  if(!gallery){
   box(wood,.326*s,.76,0,.055,.069,.555)
   box(wood,.326*s,.655,.23,.05,.22,.055)
  }
 }
 block(0,0,.68,.64)
}

function salon(ctx){
 for(const [x,z,a] of [[-1.6,-51,.16],[-2.78,-50.74,.06],[-4.23,-51.39,.83],[-1.54,-53.37,2.94],[-3.72,-53.6,3.72]]){
  bergere(station(ctx,x,z,a))
 }
 for(const x of [-2.16,-3.69]){
  const p=station(ctx,x,-52.37)
  p.cyl(coal,0,.766,0,.496,.06,.5,20)
  p.cyl(coal,0,.401,0,.095,.69,.055)
  for(const s of sides)p.box(coal,0,.112,0,.811,.064,.067,0,s*.18)
  p.block(0,0,.95,.95)
 }
 ctx.g.shadow(-2.87,-52.27,5,4,floor+.025)
}

function towerWall(p){
 const {box,art,w}=p
 box(stone,0,3.6,-.087,w+.06,7.2,.166)
 art(12,0,3.56,.006,w,7.1)
 box(coal,0,.089,.056,w+.08,.161,.075)
 box(stone,0,1.116,.062,w+.088,.098,.127)
 box(ivory,0,6.79,.09,w+.139,.55,.24)
 box(p.glow,0,6.97,.2,w+.135,.032,.05)
 box(ivory,0,7.32,.218,w+.28,.5,.5,-.74)
}

function arras(ctx,n,points){
 const spans=points.slice(1).map((pt,i)=>between(ctx,points[i],pt))
 const length=spans.reduce((sum,p)=>sum+p.w,0)
 let run=0
 for(const p of spans){
  towerWall(p)
  p.art(n,0,3.83,.057,p.w,4.75,run/length,(run+p.w)/length)
  p.box(coal,0,6.26,.072,p.w+.09,.098,.094)
  p.box(coal,0,1.41,.072,p.w+.09,.098,.094)
  frame(p,stone,0,.594,.04,p.w-.055,.85,.047)
  cutCorner(p)
  run+=p.w
 }
}

function sconces(p,x){
 p.box(brass,x,2.99,.186,.48,.057,.33)
 for(const s of sides)light(p,x+s*.205,3.09,.348)
}

function towerSide(ctx,s){
 const p=station(ctx,s*5.7,-54.9,-s*pi/2)
 towerWall({...p,w:3.66})
 p.block(0,.034,3.66,.26)
 for(const t of sides){
  p.box(stone,t*.66,2,.084,1.311,4,.075)
  for(const [h,y] of [[.78,.53],[2,2.02],[.785,3.505]]){
   p.box(sage,t*.66,y,.137,1.095,h-.034,.04)
   frame(p,coal,t*.66,y,.159,1.11,h,.043)
  }
  sconces(p,t*1.542)
 }
 p.box(brass,0,5.218,.09,2.96,2.03,.22)
 for(let i=-1;i<=1;i++)p.art(15,i*.88,5.218,.218,.88,1.7)
 for(const y of [4.24,6.195])p.box(gold,0,y,.215,3.07,.1,.15)
}

function tower(ctx){
 const end=station(ctx,0,-49.72,pi)
 towerWall({...end,w:3.08})
 casement(end,6.5,true)
 end.block(0,.084,3.09,.4)
 for(const s of sides){
  towerSide(ctx,s)
  const rear=[[1.54,-49.72],[4.35,-49.72],[5.08,-49.94],[5.54,-50.45],[5.7,-51.1],[5.7,-53.07]]
  const front=[[5.7,-56.73],[5.7,-58.72],[5.54,-59.38],[5.04,-59.9],[4.31,-60.08]]
  for(const [id,path] of [[s===1?0:1,rear],[s===1?2:3,front],[s===1?4:5,[[4.31,-60.08],[1.84,-60.08]]]]){
   const points=path.map(([x,z])=>[s*x,z])
   arras(ctx,id,s===1?points.reverse():points)
  }
  sconces(end,s*1.39)
 }
 chandelier(ctx,0,-54.9,7.6,4.08,1.44,24)
 piano(ctx)
 salon(ctx)
 parquet(ctx)
}
function parquet(ctx){
 const {g,timber}=ctx
 for(let i=0;i<10;i++){
  for(let j=0;j<10;j++){
   const x=(i-4.5)*1.15,z=-54.9+(j-4.5)*1.045
   const dark=(i+j)%2
   g.face(dark?0x694529:timber,x,floor+.01,z,1.15,1.045,0,-pi/2)
   if(dark)g.face(timber,x,floor+.012,z,.169,.169,0,-pi/2)
   g.box(ivory,x,floor+7.502,z,1.108,.097,.083)
   g.box(ivory,x,floor+7.502,z,.087,.095,1.059)
  }
 }
}

function effigy(p){
 const {box,gem,block}=p
 box(0x736855,0,1.93,.155,1.32,3.8,.064)
 frame(p,ivory,0,1.93,.19,1.41,3.86,.084)
 box(ivory,0,.512,.44,.827,1.024,.561)
 gem(ivory,0,1.7,.45,.315,.817,.22)
 gem(ivory,0,2.597,.45,.174,.214,.166,-.21)
 for(const s of sides)gem(ivory,.285*s,2.019,.48,.091,.389,.121,.247*s)
 block(0,.44,.828,.601)
}

// Looking up the last flight (visitor guide p. 27): marble bust and
// gilt oval between the dark window hangings, behind the chandeliers.
function landingBust(p){
 const {box,gem,block,g,at}=p
 frame(p,gold,0,3.44,.15,3.35,4.59,.05)
 for(const [w,h,d,m] of [[.85,1.14,.18,brass],[.81,1.1,.204,leaf],[.74,1.02,.224,gold],[.703,.978,.245,0x51483e]]){
  g.orb(m,...at(0,3.17,d),w,h,.041)
 }
 for(let i=0;i<32;i++){
  const t=i*pi/16
  gem(leaf,.784*Math.sin(t),3.17+1.062*Math.cos(t),.262,.044,.072,.034,-t)
 }
 for(const s of sides){
  gem(gold,s*.14,4.34,.207,.097,.238,.068,-s*.68)
  gem(leaf,s*.1,2.035,.199,.073,.165,.062,s*.81)
 }
 block(0,.61,.6,.6)
 box(0xcbbca6,0,.643,.61,.444,1.286,.444)
 for(const y of [.072,1.26])box(ivory,0,y,.61,.594,.144,.594)
 box(gold,0,.169,.61,.492,.043,.492)
 g.orb(ivory,...at(0,1.51,.61),.38,.227,.195)
 gem(ivory,0,1.725,.61,.116,.176,.105)
 g.orb(ivory,...at(0,1.923,.628),.143,.196,.146)
 g.orb(0xdacdb8,...at(0,1.992,.584),.153,.14,.149)
 gem(ivory,-.023,1.914,.767,.029,.045,.047)
 for(const s of sides)gem(0xe4d6be,.127*s,1.57,.77,.053,.172,.028,-s*.74)
 g.shadow(-20,-64.79,1.38,1.25,floor+.015)
}

function landingWindow(p){
 const {box,glass}=p
 box(glass,0,3.14,.148,1.82,4.19,.04)
 for(const x of [-.9,0,.9])box(ivory,x,3.14,.19,.06,4.21,.06)
 for(let i=0;i<=7;i++)box(ivory,0,1.04+i*.6,.196,1.86,.046,.054)
 box(ivory,0,1.035,.232,2.3,.089,.256)
 for(const s of sides){
  for(let i=0;i<5;i++){
   box(i%2?0x47372e:coal,s*(.791+.114*i),2.72,.244+.045*(i%2),.134,5.397,.107,0,s*.029)
  }
 }
 box(gold,0,5.45,.249,2.74,.097,.234)
}

function stairGallery(ctx){
 // 601 gives about 3½ m from the wall to the rail. Recess the furniture
 // and window bays behind that line, keeping both end doors on axis.
 for(const x of [-30.99,-28.64,-25.23,-22.23,-17.71,-14.64]){
  const pier=station(ctx,x,-65.4)
  pier.box(ivory,0,3.09,.61,.41,6.18,1)
  for(const y of [.12,.94,5.83,6.08]){
   pier.box(ivory,0,y,.647,.53,.14,1.08)
   pier.box(gold,0,y+.078,.645,.49,.032,1.06)
  }
  pier.block(0,.66,.54,1.1)
 }
 landingBust(station(ctx,-20,-65.4))
 for(const x of [-29.5,-24.3,-16.17])landingWindow(station(ctx,x,-65.4))
 const table=station(ctx,-26.91,-65.4)
 table.block(0,.58,1.39,.69)
 table.box(gold,0,.881,.58,1.34,.147,.632)
 table.box(ivory,0,.978,.58,1.413,.068,.691)
 for(const s of sides){
  for(const z of [.32,.84])table.box(gold,s*.568,.408,z,.063,.816,.063)
  bergere(station(ctx,-26.91+s*1.17,-64.73),true)
 }
 table.cyl(brass,0,1.22,.58,.122,.412,.246)
 for(let i=0;i<23;i++){
  const t=i*2.4,r=Math.sqrt(i/23)*.39
  table.gem([wine,0xa35b61,0x77504a][i%3],r*Math.cos(t),1.79-r*r*2,.58+r*Math.sin(t),.151,.155,.145)
 }
 const door=station(ctx,-14,-62.9,-pi/2)
 sconces(door,-1.64)
 sconces(door,1.64)
 for(const x of [-27,-20])chandelier(ctx,x,-62.9,6.6,3.58,.611,12)
}

function gallery(ctx){
 stairGallery(ctx)
 for(const s of sides){
  const z=-62.9+s*2.5,a=s===1?pi:0
  for(const [i,x] of [-12.42,-9.41,-6.45,-3.22,3.22,6.49].entries()){
   const p=station(ctx,x,z,a)
   p.box(sage,0,2.98,.131,2.67,3.94,.014)
   frame(p,ivory,0,2.98,.163,2.67,3.94,.055)
   p.art(6+(i+s+1)%4,0,2.813,.167,1.416,2.119)
   frame(p,gold,0,2.813,.206,1.568,2.267,.093)
   p.gem(leaf,0,4,.208,.22,.141,.064)
   bergere(station(ctx,x,z-s*.565,a),true)
  }
  for(const x of [-4.84,4.84])effigy(station(ctx,x,z,a))
 }
 for(let i=-6;i<=6;i++){
  const t=i*.208
  ctx.g.box(ivory,-3,floor+4.23+2.31*Math.cos(t),-62.9+2.31*Math.sin(t),21.72,.111,.497,0,t)
  for(const x of [-12,-6,0,6]){
   ctx.g.box(0xdacdb0,x,floor+4.23+2.227*Math.cos(t),-62.9+2.227*Math.sin(t),.27,.152,.478,0,t)
  }
 }
 for(const x of [-12,-6,0,6])chandelier(ctx,x,-62.9,6.53,4.03,.674,12)
}

export function buildStateRooms(geometry,timber,block){
 const atlas=studies(geometry)
 const ctx={g:geometry,timber:timber.oak,block,panel:atlas.panel,bead:new T.SphereGeometry(1,6,4),
  glow:new T.MeshStandardMaterial({emissive:0xffe6bc,emissiveIntensity:2}),
  glass:new T.MeshStandardMaterial({color:0xbfcfdb,emissive:0xbecedd,emissiveIntensity:.75})}
 oval({...ctx,arm:torchArm()})
 tower(ctx)
 gallery(ctx)
 atlas.submit()
}
