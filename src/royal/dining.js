import {reader,fan} from '../assets/portraits/dining.js'
import {squareParquet,polished} from './floor-finishes.js'
import {archedSurrounds} from './abildgaard.js'
import {oval} from './decoration.js'
import {buildAlexanderTrim} from './alexander.js'
import * as T from 'three'
import {royalFloor as floor} from './plan.js'

const pi=Math.PI,half=pi/2,sides=[-1,1]
const chalk=0xefe3cd,bronze=0x654932,ebony=0x322522,gilt=0xc8994b,claret=0x87372b

// Sixteen studies, on one sheet. Coordinates in each vignette run from 0 to 200.
function wash(c,top,bottom){
 const g=c.createLinearGradient(0,0,45,200)
 g.addColorStop(0,top);g.addColorStop(1,bottom)
 c.fillStyle=g;c.fillRect(0,0,200,200)
}
function shape(c,color,d){
 c.fillStyle=color;c.fill(new Path2D(d))
}
function line(c,color,w,d){
 c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(d))
}
function rider(c,i){
 wash(c,'#433839','#dfaf79')
 oval(c,'#ffe5ac40',147,116,75,29,-.25)
 shape(c,'#443933','M0 164L26 150 70 172 135 148 200 162V200H0')
 shape(c,'#261e20','M0 180Q42 159 131 180L200 173V200H0')
 if(i){c.translate(200,0);c.scale(-1,1)}
 shape(c,'#241e1f','M54 110Q28 103 21 135L12 158Q35 143 37 128L45 126 36 145 57 173 68 174 49 146 67 135 82 177 94 177 83 165 80 119 117 115 147 133 171 103 163 103 144 119 130 102 161 108 177 86 170 83 156 96 138 89Q151 61 165 81L170 70 148 43 148 35 140 44Q125 39 111 79Z')
 oval(c,i?'#75574a':'#473530',86,105,50,24,-.32)
 oval(c,'#b795715e',61,106,17,14)
 shape(c,i?'#462423':'#233237','M74 93L79 48 93 37 113 69 137 69 135 75 107 78 100 69 106 86 118 91 102 122 90 125 96 98Z')
 oval(c,'#bb8761',90,35,7,9)
 shape(c,'#241c1a','M66 31L82 26 82 20 97 20 98 27 109 30 88 34 85 48 74 50 78 34Z')
 line(c,'#d7b574',2,'M80 50L99 80M80 78L133 60L190 12M78 83L101 81')
 line(c,'#d9b990',1,'M117 71Q152 91 162 65M115 82Q137 39 150 52')
}
function court(c,i){
 wash(c,'#877658','#32261f')
 shape(c,'#c7ae83','M0 0H142L136 83 0 124Z')
 shape(c,i===2?'#702b22':'#43261f','M43 0Q122 13 146 61L116 139 200 163V0Z')
 line(c,'#d19d54',3,'M66 0Q135 27 150 59L132 137M160 63L181 115')
 shape(c,'#625443','M0 190L200 157V200H0')
 if(i!==2){
  shape(c,'#504735','M0 82L19 74V54H32V76L58 87V160H0')
  for(let n=0;n<5;n++){
   const x=18+33*n,y=120+16*Math.sin(n*2+i)
   oval(c,['#514c40','#7a452a','#a08b69'][n%3],x,y+29,20,37,-.33)
   oval(c,'#37261f',x,y,11,12);oval(c,'#d19565',x+4,y,7,9)
  }
 }
 shape(c,'#e1ccac','M80 77L119 72 129 118 113 174 128 181 105 181 99 129 84 179 56 179 72 170 72 117Z')
 shape(c,i===2?'#b4a58c':'#793b2d','M99 48Q134 41 140 76L152 132 185 178 122 163 102 98 78 113 68 72 35 91 29 84 74 55Z')
 shape(c,'#353432','M78 51L102 45 117 63 97 111 69 104Z')
 oval(c,'#513428',93,36,16,16);oval(c,'#d39b76',89,39,11,12)
 line(c,'#edd19d',4,'M74 55L108 86M80 32L102 30M64 103L108 110M118 57L128 124 157 166M36 87L23 80')
 line(c,'#fff2dc',2,'M75 53L91 61 105 49M82 40L88 39M73 122L69 161')
 for(let j=0;j<20;j++)oval(c,'#ccb277',123+j*2,93+4*j,2,3)
}
function coast(c,i){
 wash(c,'#53616a','#efc790')
 for(let n=0;n<18;n++)oval(c,'#f3dbb833',n*12,56+28*Math.sin(n+i),32,9)
 shape(c,'#494c37','M0 94L39 79 74 91 96 85 159 98 200 75V200H0')
 shape(c,'#859291','M0 97H200V110Q143 100 55 154L100 107H0')
 shape(c,'#968552','M0 116L91 110 0 190M200 119Q108 153 38 200H200')
 for(let j=0;j<6;j++){
  c.save();c.translate(22+j*30,40+70*Math.abs(Math.sin(j+i)));c.rotate(.55*Math.cos(i*j))
  shape(c,'#342f28','M-20 -9Q-4 -9 0 -1Q6 -8 19 -13L9 -4 3 2 9 5 -4 3Z')
  line(c,'#fff2cb',1.8,'M-9 -4L0 2 5 -1');c.restore()
 }
}
function silk(c){
 wash(c,'#53583a','#77794e')
 for(let y=-1;y<5;y++)for(let x=0;x<3;x++){
  c.save();c.translate(100*x+50*(y%2),y*50)
  for(const s of sides){
   c.scale(s,1)
   line(c,'#393c28',2,'M0 -43C5 -17 53 -16 41 7C31 23 19 4 33 4Q17 -4 0 38')
   for(let j=0;j<5;j++)oval(c,'#42452b',5+6*j,-24+4*j,3,7,-.6)
   oval(c,'#868355',7,0,4,12,.45)
  }
  c.restore()
 }
}
function filigree(c,i){
 const dark=i===8?'#ac9984':'#705032',light=i===8?'#fff5dc':'#f3d599'
 wash(c,i===8?'#ccbeaa':'#52463a',i===8?'#eee0cc':'#302822')
 for(let j=-200;j<400;j+=20)line(c,dark,1,`M${j} 0l100 200m-100 0l100 -200`)
 c.translate(100,100)
 for(let n=0;n<8;n++){
  c.rotate(pi/4)
  const curl='M0 -18Q-4 -46 15 -52C46 -68 6 -92 6 -70Q9 -61 14 -69M-2 -31Q-45 -75 -9 -82'
  line(c,dark,5,curl);line(c,light,2,curl)
  oval(c,light,0,-94,4,5)
 }
 oval(c,dark,0,0,21,26);oval(c,light,0,0,17,22);oval(c,dark,0,0,13,18)
}
function birds(c){
 wash(c,'#b49a7a','#efe0c4')
 for(const s of sides){
  c.save();c.translate(100,104);c.scale(s,1)
  line(c,'#76552d',2,'M0 -94Q29 -38 67 -60C94 -76 50 -92 58 -72M0 80C32 31 91 46 78 74Q71 91 60 69M22 17L45 43 58 45M30 14L57 34')
  shape(c,'#5d6e5e','M19 -29C87 -7 33 -64 69 -46L50 -38Q38 -24 56 -6L93 36Q-5 27 19 -29')
  oval(c,'#ad5938',37,2,14,24,-.79)
  oval(c,'#f4cb76',59,-47,3,2)
  for(let n=0;n<5;n++)oval(c,'#d6a960',28+9*n,7+n*3,2,9,-.6)
  c.restore()
 }
 oval(c,'#ad4630',100,98,10,27)
}
function supplicant(c,x,y,robe,fold){
 c.save();c.translate(x,y)
 shape(c,robe,'M-13 9Q-41 19 -35 65L-61 86Q-24 99 25 86L31 75 4 54 -4 30 24 11 22 5 0 15Z')
 shape(c,fold,'M-16 14Q-31 31 -27 55L-53 84 -22 75 -9 48 -16 78 21 84 -4 58Z')
 oval(c,'#301e1a',-8,-2,13,13)
 oval(c,'#d5a479',-2,0,8,10,.42)
 shape(c,robe,'M-23 13Q-18 -26 0 -12L-11 0 -16 22Z')
 line(c,'#d7ad87',5,'M20 9L35 -11 36 -20M16 8L32 -9')
 line(c,'#ffe0ab',1.5,'M-11 -7L2 -10M0 0L6 2M21 7L32 -9M-23 32L-27 53 -42 72')
 c.restore()
}
function audience(c){
 wash(c,'#30201d','#604431')
 shape(c,'#201719','M72 0H200V200H0V150L67 124Z')
 for(let j=0;j<7;j++){
  const x=16+j*27,y=40+Math.sin(j*2)*16
  oval(c,['#583d2b','#3e3330','#23252b'][j%3],x,y+39,19,34)
  oval(c,'#211818',x,y,10,12)
  oval(c,'#996142',x-3,y+3,6,8)
 }
 shape(c,'#683138','M0 83L105 75 126 145 0 166Z')
 line(c,'#c49358',3,'M0 87L106 79 119 141M7 155L90 142')
 shape(c,'#2d4d56','M0 129L11 57 42 46 64 68 96 76 90 84 46 78 57 114Z')
 oval(c,'#cca079',32,38,10,13)
 line(c,'#d1a96b',4,'M19 32L16 20 26 26 31 16 36 25 45 18 42 31ZM34 55L46 73 80 78')
 c.save();c.translate(200,0);c.scale(-1,1)
 supplicant(c,76,99,'#98423b','#642532')
 supplicant(c,42,102,'#e1cba5','#958575')
 c.restore()
}
function vision(c){
 wash(c,'#94754a','#211c22')
 for(let j=0;j<12;j++)oval(c,'#eee0ba32',22+6*j,35+23*Math.sin(j),38,17,-.41)
 shape(c,'#453126','M0 54L50 90 136 67 200 89V200H0')
 for(let j=0;j<4;j++){
  const x=111+24*j,y=50+j*7
  oval(c,j%2?'#36242a':'#20262b',x,y+61,24,57,-.16)
  oval(c,'#251b18',x,y,13,15);oval(c,'#af7954',x-6,y+2,8,10)
  line(c,'#ac8c63',2,`M${x-13} ${y+14}l13 13 9 -10`)
 }
 shape(c,'#343c46','M200 119L117 151 94 194 200 184Z')
 shape(c,'#cbbf9e','M15 66Q57 81 53 24L69 25 76 51 115 56 93 71 62 59Z')
 oval(c,'#d4a579',62,19,8,10)
 line(c,'#f1deb3',3,'M53 37L41 58 16 64M71 34L88 49 105 53')
 supplicant(c,62,97,'#c58a38','#825026')
}
function view(c){
 wash(c,'#d2dee9','#fffced')
 c.fillStyle='#b8bec0';c.fillRect(0,59,200,141)
 for(let j=0;j<3;j++){
  c.fillStyle='#eef1ed';c.fillRect(0,66+j*49,200,4)
  for(let x=10;x<200;x+=40){
   c.fillStyle='#8794a2';c.fillRect(x,76+j*49,21,30)
   line(c,'#e9edf0',2,`M${x+10} ${76+49*j}v30m-10 -18h21`)
  }
 }
}
function mirror(c){
 wash(c,'#cfc7af','#827969')
 for(let j=0;j<4;j++){
  const x=j*59-14
  c.fillStyle='#d3c8ae';c.fillRect(x,40,52,124)
  c.fillStyle='#b9c9cf';c.fillRect(x+4,45,35,108)
  line(c,'#856356',7,`M${x+42} 47v108`)
 }
 oval(c,'#ffebbe',96,60,55,19)
 for(let j=0;j<20;j++)oval(c,'#ffffe6',46+j*5,53+7*Math.sin(2*j),2,8)
 shape(c,'#ffffff3d','M0 170L120 0H198L41 200H0M132 200L200 93V148L161 200')
}
function panel(c){
 wash(c,'#472218','#77412a')
 // The light catches the top of the bevel and the lower lip of the rebate.
 for(const [a,col] of [[5,'#301711'],[8,'#935635'],[11,'#5b291a'],[15,'#341812'],[18,'#743b25']]){
  c.fillStyle=col;c.fillRect(a,a,200-2*a,200-2*a)
 }
 line(c,'#be8353',1.5,'M9 191V9H191M16 184H184V16')
 shape(c,'#361911','M20 45L45 20H155L180 45V155L155 180H45L20 155Z')
 shape(c,'#492014','M23 46L46 23H154L177 46V154L154 177H46L23 154Z')
 shape(c,'#a15e39','M23 46L46 23H154L177 46L166 51L149 34H51L34 51V149L23 154Z')
 shape(c,'#743820','M23 46L34 51V149L23 154Z')
 shape(c,'#65311e','M154 23L177 46L166 51L149 34Z')
 shape(c,'#3b1a13','M46 177L51 166H149L154 177Z')
 const field=c.createLinearGradient(36,40,164,50)
 field.addColorStop(0,'#67311e');field.addColorStop(.42,'#88472b');field.addColorStop(1,'#602a19')
 shape(c,field,'M34 51L51 34H149L166 51V149L149 166H51L34 149Z')
 line(c,'#d49560',1.2,'M34 149V51L51 34H149M23 154L46 177H154L177 154')
 for(let j=0;j<230;j++){
  const x=j*.88,y=100+34*Math.sin(j*.21)
  line(c,j%3?'#220e091d':'#ffce8b20',.4+j%5*.26,
   `M${x} 0Q${x+4} ${y-30} ${x} ${y}T${x+1} 200`)
 }
}
function clock(c){
 wash(c,'#956336','#efce8c')
 c.translate(100,100);oval(c,'#4e3722',0,0,92,92);oval(c,'#f1e2be',0,0,88,88)
 for(let j=0;j<60;j++){
  c.rotate(pi/30);c.fillStyle='#46362a';c.fillRect(-1,-82,2,j%5?5:15)
 }
 line(c,'#241d17',5,'M-43 -28L0 0 57 -41');oval(c,'#af792c',0,0,8,8)
}
// One instanced profile for the timber study. Map each facet back to
// its painted bevel; duplicate the mitres for crisp changes of normal.
function raisedPanel(g){
 const xyz=[],uv=[],index=[]
 function vertex([x,y,z]){
  xyz.push(x/200-.5,y/200-.5,z)
  uv.push(x/200,y/200)
 }
 let outer
 for(const [l,c,z] of [[0,1,0],[9,10,.009],[17,18,0],[23,46,.002],[34,51,.024]]){
  const r=200-l,t=200-c
  const ring=[[c,l,z],[t,l,z],[r,c,z],[r,t,z],[t,r,z],[c,r,z],[l,t,z],[l,c,z]]
  if(outer)for(let i=0;i<8;i++){
   const j=(i+1)%8,k=xyz.length/3
   for(const p of [outer[i],outer[j],ring[j],ring[i]])vertex(p)
   index.push(k,k+1,k+2,k,k+2,k+3)
  }
  outer=ring
 }
 const k=xyz.length/3
 outer.forEach(vertex)
 for(let i=1;i<7;i++)index.push(k,k+i,k+i+1)
 return g.texturedTriangles(xyz,uv,index)
}
function studies(g){
 const motifs=[rider,rider,court,vision,audience,coast,coast,silk,filigree,filigree,birds,court,view,mirror,panel,clock]
 const map=g.paint(1024,1024,c=>{
  motifs.forEach((draw,i)=>{
   c.save();c.translate(256*(i%4),256*Math.floor(i/4));c.scale(1.28,1.28)
   c.beginPath();c.rect(0,0,200,200);c.clip();draw(c,i);c.restore()
  })
 })
 map.anisotropy=4
 const paint=new T.MeshStandardMaterial({map,roughness:.65})
 const daylight=new T.MeshBasicMaterial({map})
 return motifs.map((_,i)=>{
  const plane=i===14?raisedPanel(g):new T.PlaneGeometry(),uv=plane.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,(i%4+.012+.976*uv.getX(j))/4,(3-Math.floor(i/4)+.012+.976*uv.getY(j))/4)
  return (x,y,z,w,h,r)=>g.obj(plane,i===12?daylight:paint,x,y,z,w,h,1,r)
 })
}

// Along-wall coordinates always increase with world X (or Z on the long walls).
// Depth is measured from the plan line, including the shell's plaster and trim.
function wall({g,art,block,wood,glow},edge,r){
 const along=Math.abs(r)===half,sign=r===pi||r===-half?-1:1
 const at=(u,d)=>along?[edge+sign*d,u]:[u,edge+sign*d]
 function box(m,u,y,d,w,h,t,tilt=0){
  const [x,z]=at(u,d)
  g.box(m,x,floor+y,z,w,h,t,r,0,tilt)
 }
 function image(id,u,y,d,w,h){
  const [x,z]=at(u,d)
  art[id](x,floor+y,z,w,h,r)
 }
 function frame(id,u,y,w,h,m=gilt,d=.18){
  box(m,u,y,d-.025,w+.11,h+.11,.06)
  image(id,u,y,d+.008,w,h)
  for(const s of sides){
   box(m,u+s*(w/2+.035),y,d+.012,.045,h+.1,.045)
   box(m,u,y+s*(h/2+.035),d+.012,w,.045,.045)
  }
 }
 function solid(u,w,depth){
  const [x,z]=at(u,depth/2)
  block(x,z,along?depth:w,along?w:depth)
  g.shadow(...at(u,depth*.69),along?depth*2:w*1.6,along?w*1.6:depth*2,floor+.025)
 }
 function turn(m,u,y,d,b,h,t=b,n=8){
  const [x,z]=at(u,d)
  g.cyl(m,x,floor+y,z,b,h,t,n)
 }
 function mesh(geo,m,u,y,d,w,h,t=1){
  const [x,z]=at(u,d)
  g.obj(geo,m,x,floor+y,z,w,h,t,r)
 }
 return {box,image,mesh,frame,turn,solid,wood,glow}
}

function bay(w,u,curtain){
 w.box(0x877967,u,3.54,.15,2.52,4.87,.06)
 w.image(12,u,3.54,.185,2.35,4.73)
 for(let i=-2;i<=2;i++)w.box(chalk,u,3.54+i*.8,.217,2.4,i===1?.09:.04,.05)
 for(const s of sides){
  w.box(chalk,u+s*.4,3.54,.215,.056,4.7,.06)
  w.box(chalk,u+s*1.25,3.54,.245,.17,4.89,.23)
  if(curtain===claret)for(let j=0;j<4;j++){
   w.box(j%2?claret:0x66261f,u+s*(1.02+j*.084),3.49,.38+j%2*.04,.11,4.62,.12,-s*.032)
  }
 }
 w.box(chalk,u,1.095,.27,2.8,.11,.32)
 w.box(curtain,u,5.75,.39,2.64,.55,.13)
 for(let j=-2;j<=2;j++){
  const h=.14+.06*(j%2===0)
  w.box(curtain,u+j*.51,5.48-h/2,.389,.47,h,.12)
  w.box(gilt,u+j*.51,5.48-h,.45,.48,.034,.024)
 }
 w.solid(u,2.8,.43)
}
function carvedBack(w,u,d){
 for(const s of sides){
  w.box(w.wood,u+s*.085,.814,d-.19,.041,.272,.052,s*.34)
  w.box(w.wood,u+s*.058,.74,d-.19,.041,.26,.061+s*.006,-s*.34)
 }
 for(const s of sides){
  w.box(w.wood,u+s*.181,.946,d-.19,.06,.154,.073,-s*.34)
  w.box(w.wood,u+s*.089,1.027,d-.19,.205,.048,.077,-s*.32)
 }
 w.box(w.wood,u,.92,d-.19,.164,.149,.072)
 w.image(9,u,.918,d-.149,.153,.133)
}
function seat(w,u,frame,cushion,d=.57,grouped=false){
 w.box(frame,u,.42,d,.49,.075,.46)
 w.box(cushion,u,.483,d,.51,.09,.48)
 for(const s of sides){
  w.box(frame,u+s*.194,.2,d+.18,.043,.4,.046,s*.055)
  w.box(frame,u+s*.196,.47,d-.19,.041,.935,.048,-s*.04)
  w.box(frame,u+s*.117,.96,d-.19,.236,.055,.055,-s*.17)
 }
 if(grouped){
  carvedBack(w,u,d)
  return
 }
 w.box(frame,u,.785,d-.19,.125,.4,.049)
 w.box(cushion,u,.862,d-.19,.24,.18,.065)
 w.solid(u,.51,d+.24)
}
function casework(w,u,width,height,m,id){
 for(const s of sides){
  w.box(m,u+s*(width*.435),height*.48,.66,.095,height*.94,.11)
  w.box(gilt,u+s*(width*.435),.09,.66,.11,.09,.125)
 }
 w.box(m,u,height*.74,.52,width,height*.48,.55)
 w.box(m,u,height,.52,width+.15,.07,.63)
 w.box(m,u,height*.5,.52,width+.1,.064,.61)
 for(const s of sides)w.image(id,u+s*width*.24,height*.75,.799,width*.45,height*.4)
 w.solid(u,width+.15,.84)
}
function urn(w,u,y,m){
 w.turn(gilt,u,y+.04,.52,.153,.08)
 w.turn(m,u,y+.19,.52,.085,.23,.22)
 w.turn(m,u,y+.37,.52,.22,.14,.118)
 w.turn(gilt,u,y+.45,.52,.15,.035)
 w.turn(m,u,y+.51,.52,.135,.09,.034)
 w.turn(gilt,u,y+.58,.52,.04,.055)
}
function candelabrum(w,u,y,d){
 w.turn(bronze,u,y+.05,d,.15,.1,.087)
 w.turn(bronze,u,y+.45,d,.065,.75,.03)
 w.turn(gilt,u,y+.68,d,.095,.07,.06)
 w.box(bronze,u,y+.81,d,.52,.054,.06)
 for(let j=-1;j<=1;j++){
  w.turn(gilt,u+.23*j,y+.89,d,.038,.15,.08)
  w.turn(w.glow,u+.23*j,y+1.052,d,.034,.185,.021,5)
 }
}
// Run the side rails into the plaster; butt each end course against
// the matching face, including the projecting cap and skirting.
function darkPanels(w,a,b,end=false){
 const u=(a+b)/2
 for(const [y,h,front] of [[.565,1.13,.261],[.052,.104,.29],[.119,.03,.277],
  [1.046,.043,.273],[1.079,.024,.289],[1.129,.076,.304]]){
  w.box(w.wood,u,y,(front+.12)/2,b-a-(end?2*front:0),h,front-.12)
 }
}
function fields(w,a,b){
 const n=Math.ceil((b-a)/1.35),width=(b-a)/n
 for(let j=0;j<n;j++)w.image(14,a+(j+.5)*width,.58,.264,width-.046,.86)
}
function closed(w,u,m,id){
 w.box(m,u,1.75,.265,2.36,3.5,.098)
 for(const s of sides){
  w.box(m,u+1.19*s,1.76,.29,.135,3.52,.13)
  if(id===14)w.box(m,u+1.153*s,1.734,.36,.043,3.468,.04)
  for(const y of [.64,1.74,2.84])w.image(id,u+.55*s,y,.32,.94,.88)
  w.box(gilt,u+s*.086,1.38,.36,.065,.24,.1)
 }
 w.box(m,u,3.56,.295,2.65,.15,.16)
 if(id===14)w.box(m,u,3.49,.36,2.35,.043,.04)
 w.box(bronze,u,1.75,.32,.018,3.5,.02)
}
function swedish(k){
 for(const [z,r] of [[-25.4,0],[-20.4,pi]]){
  const w=wall(k,z,r)
  darkPanels(w,-53.5,-40.26);darkPanels(w,-36.94,-31.9)
  for(const [a,b] of [[-53.5,-52.68],[-50.16,-48.12],[-45.6,-40.26],[-36.94,-31.9]])fields(w,a,b)
  w.frame(9,-38.6,4.98,2.94,1.83,chalk)
  for(const [u,id] of [[-42.4,0],[-34.42,1]]){
   w.frame(id,u,3.52,3.52,4.48,bronze)
   seat(w,u,w.wood,ebony)
  }
  for(const u of [-51.42,-46.86]){
   closed(w,u,w.wood,14)
   w.frame(8,u,4.82,2.46,1.88,chalk)
  }
  w.frame(9,-49.14,3.66,1.55,4.26)
 }
 const end=wall(k,-53.8,half)
 bay(end,-22.9,ebony)
 const inner=wall(k,-31.6,-half)
 bay(inner,-22.9,ebony)
 const display=wall(k,-25.4,0)
 casework(display,-49.14,1.62,1.09,ebony,9)
 urn(display,-49.14,1.13,0xcacccd)
 for(const u of [-49.14,-38.6])pendant(k,u,-22.9,.61,0)
}
function flutes(w,u){
 w.box(chalk,u,3.56,.189,.46,4.96,.122)
 for(let j=-2;j<=2;j++)w.box(0xd0bea2,u+j*.076,3.59,.257,.038,4.59,.026)
 w.box(gilt,u,5.85,.218,.534,.43,.167)
 w.image(9,u,5.85,.305,.46,.39)
}
function greenEnd(w){
 closed(w,-34.13,chalk,8)
 for(const [u,id] of [[-38.6,5],[-34.13,6]])w.frame(id,u,4.91,2.84,1.72)
 for(const u of [-42.27,-36.34])w.frame(7,u,3.46,u===-42.27?2.36:1.04,4.46)
 for(const u of [-43.9,-40.64,-32.12]){
  flutes(w,u)
  if(u!==-40.64)for(const y of [1.73,3.56]){
   w.box(gilt,u,y+.7,.36,.11,.09,.36)
   candelabrum(w,u,y,.53)
  }
 }
 casework(w,-42.27,1.62,1.48,ebony,9)
 urn(w,-42.27,1.52,chalk)
 for(const u of [-41.03,-36.36,-32.32])seat(w,u,gilt,0x535937)
}
function green(k){
 for(const [z,r] of [[-20.4,0],[-8.4,pi]])greenEnd(wall(k,z,r))
 const side=wall(k,-44.5,half)
 side.frame(5,-15,4.95,2.94,1.74)
 for(const u of [-17,-12.97,-9.41,-19.58])flutes(side,u)
 for(const u of [-18.32,-11.2])side.frame(7,u,3.49,u===-11.2?2.84:1.86,4.44)
 casework(side,-11.2,2.46,2.01,ebony,9)
 urn(side,-11.2,2.05,chalk)
 seat(side,-18.31,gilt,0x535937)
 const windows=wall(k,-31.6,-half)
 for(const u of [-18.12,-14.4,-10.68])bay(windows,u,ebony)
 for(const u of [-16.26,-12.54]){
  windows.frame(7,u,3.5,.9,4.53)
  casework(windows,u,.68,1.08,bronze,9)
  urn(windows,u,1.12,chalk)
 }
 pendant(k,-38.05,-14.4,1.35,0)
}

// The axial glass returns the lights down the table, unlike the
// smaller mirrors in the window piers. Keep the impression subdued.
function tableReflection(c){
 wash(c,'#635b52','#dacbb2')
 for(const s of sides){
  for(let i=0;i<5;i++){
   const x=100+s*(95-i*13)
   c.fillStyle='#e1ddce';c.fillRect(x-4,9+i*17,8,171-i*24)
  }
 }
 for(const [y,r] of [[148,21],[114,43],[46,83]]){
  line(c,'#7b6e5e',3,'M100 0V'+y)
  oval(c,'#a79170',100,y,r,r*.18)
  for(let i=-9;i<=9;i++){
   const t=i/10
   oval(c,'#fff6de',100+r*t,y+r*(.26-.2*t*t),r*.039,r*(.31-.17*t*t))
  }
 }
 shape(c,'#fff4db36','M0 108L126 0H178L0 166M120 200L200 133V155L152 200')
}
function diningEnd(w,reflection){
 darkPanels(w,-53.8,-44.5,true)
 for(const [a,b] of [[-53.49,-52.98],[-50.46,-47.84],[-45.32,-44.81]])fields(w,a,b)
 for(const u of [-51.72,-46.58]){
  closed(w,u,w.wood,14)
  w.frame(8,u,4.87,2.38,1.98,chalk)
  w.box(chalk,u,3.8,.34,2.78,.13,.42)
  w.image(9,u,4.315,.517,2.72,.91)
  for(const s of sides)w.box(bronze,u,4.315+s*.467,.51,2.78,.045,.086)
 }
 w.box(chalk,-49.15,3.59,.155,2.32,4.69,.06)
 w.mesh(reflection.plane,reflection.glass,-49.15,3.59,.189,2.15,4.52)
 for(const s of sides){
  w.box(gilt,-49.15+s*1.092,3.59,.199,.034,4.58,.045)
  w.box(gilt,-49.15,3.59+s*2.275,.199,2.15,.03,.045)
 }
 casework(w,-49.15,2.01,1.11,w.wood,14)
 for(const s of sides)candelabrum(w,-49.15+s*.77,1.15,.52)
}
function relief(w,u,y,width,height){
 w.frame(8,u,y,width,height,chalk)
 for(const s of sides){
  w.box(0xc9baa4,u+s*(width/2-.056),y,.206,.067,height,.063)
  w.box(chalk,u+s*(width/2-.108),y,.229,.043,height,.082)
  w.box(chalk,u,y+s*(height/2-.08),.227,width-.26,.091,.072)
 }
}

function windowPanels(windows){
 darkPanels(windows,-20.28,4.48)
 for(let j=0;j<6;j++){
  const u=-17.9+j*4
  bay(windows,u,claret)
  fields(windows,u-1.34,u+1.34)
  if(j<5)fields(windows,u+1.34,u+2.66)
 }
 for(const u of [-19.66,3.86])windows.image(14,u,.58,.264,.75,.86)
 for(let j=0;j<5;j++)relief(windows,-15.9+j*4,3.6,.97,4.54)
}
function portrait(g,draw){
 const map=g.paint(384,660,c=>{c.scale(2,2);draw(c)})
 map.anisotropy=4
 const plane=new T.PlaneGeometry(),paint=new T.MeshStandardMaterial({map,roughness:.65})
 return (x,y,z,w,h,r)=>g.obj(plane,paint,x,y,z,w,h,1,r)
}

function diningWalls(k){
 const windows=wall(k,-53.8,half),inside=wall(k,-44.5,-half)
 windowPanels(windows)
 for(const [a,b] of [[-20.28,-16.45],[-13.55,-1.05],[1.85,4.48]]){
  darkPanels(inside,a,b)
  fields(inside,Math.max(a,-20.08),Math.min(b,4.28))
 }
 for(const u of [-15,.4]){
  inside.frame(8,u,4.99,2.87,1.75,chalk)
  for(const s of sides)inside.box(inside.wood,u+1.336*s,1.78,.289,.24,3.56,.082)
  inside.box(inside.wood,u,3.61,.281,2.97,.24,.1)
 }
 const dark=k.art.push(portrait(k.g,reader))-1
 const pale=k.art.push(portrait(k.g,fan))-1
 for(const [u,id] of [[-18.25,2],[-10.9,dark],[-3.69,pale]]){
  inside.frame(id,u,3.54,2.44,4.19,chalk)
  for(const s of sides)inside.frame(8,u+s*1.52,3.53,.39,4.54,chalk)
 }
 relief(inside,-7.3,3.58,3.19,4.54)
 relief(inside,3,3.58,1.63,4.54)
 casework(inside,-7.3,3.06,1.11,inside.wood,14)
 casework(windows,-7.9,2.43,.83,windows.wood,14)
 const map=k.g.paint(200,400,c=>{c.scale(1,2);tableReflection(c)})
 const reflection={plane:new T.PlaneGeometry(),glass:new T.MeshStandardMaterial({map,roughness:.27})}
 diningEnd(wall(k,-20.4,0),reflection);diningEnd(wall(k,4.6,pi),reflection)
}
// Long axis follows the outer facade. The rails sit below the apron, between
// the trestle feet. The single collision envelope includes all 52 seats.
function banquet(k){
 const {g,block,wood,polish}=k,x=-49.15,z=-7.9
 const y=floor
 // Finish to the centre of each threshold, beneath the existing shadows.
 g.face(squareParquet(g,9.3,25),x,y+.01,z,9.3,25,0,-half)
 g.shadow(x,z,6.45,25,y+.026)
 block(x,z,3.61,19.36)
 g.box(wood,x,y+.698,z,2.47,.138,17.92)
 for(let j=0;j<24;j++)g.box(polish,x,y+.785,z+(j-11.5)*.75,2.64,.077,.748)
 for(const s of sides){
  g.box(wood,x+s*1.29,y+.742,z,.085,.076,18.05)
  g.box(wood,x+s*.86,y+.197,z,.086,.085,17.8)
  const long=wall(k,x+s*2.08,-s*half),end=wall(k,z+s*9.76,(1+s)*half)
  for(let j=0;j<24;j++)seat(long,z+(j-11.5)*.74,wood,0x793624,.56,true)
  for(const u of [-.54,.54])seat(end,x+u,wood,0x793624,.55,true)
 }
 for(let j=-3;j<=3;j++){
  const t=z+j*2.83
  g.box(wood,x,y+.103,t,1.99,.16,.32)
  for(const s of sides){
   g.cyl(wood,x+s*.62,y+.411,t,.143,.48,.088,8)
   g.cyl(wood,x+s*.62,y+.56,t,.159,.11,.159,8)
  }
 }
 for(const u of [-11.9,-7.9,-3.9]){
  g.cyl(gilt,x,y+.865,u,.173,.082,.132,12)
  g.cyl(chalk,x,y+1.02,u,.086,.23,.131,9)
  g.cyl(gilt,x,y+1.19,u,.117,.13,.247,12)
  g.cyl(bronze,x,y+1.267,u,.24,.029,.256,12)
 }
 for(const u of [-12.4,-3.4])pendant(k,x,u,1.53,1)
}
function pier(w,u,width){
 w.frame(13,u,2.54,width,2.51)
 for(const s of sides){
  w.box(chalk,u+s*width*.418,3.664,.208,width*.314,.379,.052,s*.72)
  w.box(gilt,u+s*width*.36,3.58,.232,.046,.53,.039,s*.72)
 }
 w.frame(10,u,4.96,width,1.78)
 for(const s of sides)w.box(gilt,u+s*(width*.5+.159),3.49,.161,.025,4.89,.054)
}
function timepiece(w,u){
 w.box(chalk,u,.13,.51,.73,.26,.54)
 w.box(chalk,u,1,.51,.559,1.61,.43)
 w.box(gilt,u,1.85,.51,.729,.102,.49)
 w.box(chalk,u,2.26,.51,.757,.731,.468)
 w.box(gilt,u,2.67,.51,.93,.1,.572)
 w.image(15,u,2.26,.757,.69,.69)
 w.image(10,u,1,.734,.445,1.45)
 w.solid(u,.947,.813)
}
// Abildgaardsalen, guide p.46. Pale open backs and red seats;
// the small carving and turned section are fitted to the photograph.
function salonChair(){
 const boss=new T.SphereGeometry(1,10,6)
 const seat=new T.ExtrudeGeometry(new T.Shape([
  [-.214,-.208],[.214,-.208],[.2,.208],[-.2,.208]
 ].map(([x,y])=>new T.Vector2(x,y))),{
  depth:.044,bevelSize:.026,bevelThickness:.023,bevelSegments:3
 }).rotateX(-half)
 const shape=new T.Shape()
 shape.moveTo(-.161,-.157)
 shape.quadraticCurveTo(-.13,-.055,-.065,0)
 shape.quadraticCurveTo(-.12,.047,-.176,.145)
 shape.lineTo(.176,.145)
 shape.quadraticCurveTo(.12,.047,.065,0)
 shape.quadraticCurveTo(.13,-.055,.161,-.157)
 shape.closePath()
 for(const s of sides){
  const cut=new T.Path()
  cut.absellipse(0,s*.088,.082,.026,0,2*pi,false,0)
  shape.holes.push(cut)
 }
 const splat=new T.ExtrudeGeometry(shape,{depth:.026,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:6})
 return (w,u)=>{
  w.box(chalk,u,.417,.57,.465,.06,.437)
  w.mesh(seat,claret,u,.468,.57,1,1)
  for(const s of sides){
   const x=u+s*.196
   for(const z of [.38,.75]){
    w.turn(chalk,x,.163,z,.017,.32,.028)
    w.turn(gilt,x,.323,z,.034,.028)
    w.turn(chalk,x,.366,z,.032,.058)
    w.turn(gilt,x,.398,z,.036,.012)
   }
   w.box(chalk,x,.676,.38,.033,.52,.039)
  }
  w.box(chalk,u,.581,.38,.397,.068,.04)
  w.box(chalk,u,.928,.38,.43,.062,.047)
  w.box(gilt,u,.944,.405,.41,.008,.006)
  w.mesh(splat,chalk,u,.767,.37,1,1)
  w.mesh(boss,0xc0a37c,u,.766,.397,.056,.056,.015)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   w.mesh(boss,chalk,u+.032*Math.sin(a),.766+.032*Math.cos(a),.409,.014,.014,.007)
  }
  w.mesh(boss,bronze,u,.766,.411,.018,.018,.01)
  w.solid(u,.51,.81)
 }
}

function abildgaard(k){
 const chair=salonChair()
 const stairs=wall(k,7,pi),greenSide=wall(k,-8.4,0)
 const surround=archedSurrounds(k.g)
 surround(stairs,-38.6,1.3)
 closed(stairs,-33.936,chalk,10)
 surround(stairs,-33.936,1.2)
 pier(stairs,-36.273,.92);timepiece(stairs,-36.273)
 stairs.frame(3,-42.48,3.51,2.85,4.37)
 greenSide.frame(4,-42.48,3.51,2.85,4.37)
 surround(greenSide,-38.6,1.2)
 pier(greenSide,-34.53,1.86)
 casework(greenSide,-34.53,1.765,1.08,chalk,10)
 const window=wall(k,-31.6,-half)
 for(const u of [-6.01,-.7,4.61])bay(window,u,claret)
 for(const u of [-3.35,1.95]){
  pier(window,u,1.4)
  casework(window,u,1.32,.94,chalk,10)
  urn(window,u,.98,gilt)
  for(const s of sides)chair(window,u+s*1.24)
 }
 const side=wall(k,-44.5,half)
 side.frame(11,-4.76,3.52,3.77,4.42)
 surround(side,.4,1.2)
 pier(side,4.33,1.73)
 casework(side,4.33,1.81,1.04,chalk,10)
 for(const u of [-7.43,-2.16,2.45,6.16])chair(side,u)
 for(const u of [-43.23,-42.56,-41.89])chair(stairs,u)
 for(const u of [-4.26,2.86])pendant(k,-38.05,u,1.16,2)
}

// Faceted drops around graduated brass hoops: long fringe over the table,
// a compact inverted basket in the clock room, open branches in the green room.
function pendant(k,x,z,r,type){
 const {g}=k,y=floor+3.89
 const glass=type===1?k.crystal:k.glass
 const ring=(m,level,a,h,b=a)=>g.cyl(m,x,y+level,z,r*a,h,r*b,24)
 ring(chalk,2.638,1.21,.074,1.27)
 ring(gilt,2.59,.66,.033)
 ring(chalk,2.56,.59,.041)
 ring(gilt,2.505,.24,.093,.37)
 g.cyl(bronze,x,y+1.23,z,.027,2.52,.027,8)
 ring(glass,1.4,.146,.66,.34)
 ring(gilt,1.758,.35,.066)
 ring(gilt,1.065,.169,.05)
 ring(glass,.505,.28,.988,.099)
 if(type===1){
  for(const [level,radius] of [[.014,.91],[-.31,.61],[-.54,.35]]){
   const size=r*radius
   g.obj(k.fillet,gilt,x,y+level,z,size,size,size,0,half)
  }
 }else ring(gilt,.014,type===0?.54:.91,.096)
 ring(glass,-.206,.33,.36,type===2?.88:.51)
 ring(gilt,-.398,.322,.036)
 ring(glass,-.476,.127,.135,.29)
 if(type===0)g.obj(k.fillet,gilt,x,y+.04,z,r*.876,r*.876,r*.876,0,half)
 fringe(k,x,y,z,r,glass,type===1)
}

function fringe({g,drop,glow},x,y,z,r,glass,banquetLight){
 const count=Math.ceil(r*16)
 for(let i=0;i<count;i++){
  const a=i*2*pi/count,s=Math.sin(a),c=Math.cos(a)
  const dx=x+s*r*.914,dz=z+c*r*.914
  g.box(gilt,x+s*r*.68,y+.064,z+c*r*.68,.038,.045,.51*r,a,-.31)
  g.box(bronze,dx,y+.188,dz,.085,.134,.085,a)
  g.box(glow,dx,y+.359,dz,.047,.236,.047,a)
  g.obj(drop,glow,dx,y+.515,dz,.059,.093,.059,a)
  for(const offset of [0,.25,.5,.75]){
   const b=a+offset*2*pi/count
   const h=banquetLight?.203+.06*Math.sin(b*count):.163
   g.obj(drop,glass,x+Math.sin(b)*r*.876,y-h+.027,z+Math.cos(b)*r*.876,.058,h,.058,b)
  }
  if(banquetLight)g.obj(drop,glass,x+s*r*.61,y-.492,z+c*r*.61,.049,.204,.049,a)
  g.box(glass,x+s*r*.243,y+.546,z+c*r*.243,.036,1.08,.04,a,-.26*r)
  g.obj(drop,glass,x+s*r*.348,y-(banquetLight?.708:.35),z+c*r*.348,.078,.256,.078,a)
 }
}

export function buildRoyalDining(geometry,timber,block){
 const k={
  g:geometry,block,art:studies(geometry),drop:new T.OctahedronGeometry(1),fillet:new T.TorusGeometry(1,.018,4,32),
  glass:new T.MeshStandardMaterial({color:0xfff8ea,emissive:0x9b8661,metalness:.27,roughness:.2,flatShading:true}),
  glow:timber.glow,wood:timber.panelFinish(0x692f1c,.43),polish:polished(timber.panelFinish(0x794329,.43),'dining',.013,.42)
 }
 k.crystal=k.glass.clone()
 k.crystal.transparent=true
 k.crystal.opacity=.66
 k.crystal.depthWrite=false
 swedish(k)
 green(k)
 diningWalls(k)
 banquet(k)
 abildgaard(k)
 buildAlexanderTrim(geometry)
}
