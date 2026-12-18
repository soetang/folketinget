import {texturedTriangles} from '../render/mesh-surface.js'
import {paintHarbour} from '../assets/paintings/harbour.js'
import * as T from 'three'

const P=Math.PI

export function buildFurniture(geometry,timber,{ground}){
const {batch,obj,flush,box,orb,face,paint,shadow,sky,iron}=geometry
const {glow,walnut,cream,leather,brass,panelFinish}=timber

// Local +z faces the reader. Each origin remains on its original footprint.
function furnish(x,z,r){
 flush()
 const group=new T.Group()
 group.position.set(x,0,z);group.rotation.y=r
 ground.add(group);batch.scene=group
 return group
}
const bronze=new T.MeshStandardMaterial({color:0xbd8b46,metalness:.52,roughness:.35,envMap:sky,envMapIntensity:.46})
const honey=panelFinish(0x8e5432,.45)
function print(w,h,draw){
 const map=paint(w,h,draw)
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.69})
}
// Letterpress on warm ivory, in the same family as the foyer door tablets.
function tablet(label,w,x,y,z){
 const h=w*.151
 box(walnut,x,y,z-.022,w+.058,h+.054,.045)
 box(bronze,x,y,z+.004,w+.026,h+.025,.012)
 face(print(960,144,c=>{
  c.fillStyle='#ffefd2';c.fillRect(0,0,960,144)
  c.strokeStyle='#ac7941';c.lineWidth=3;c.strokeRect(9,9,942,126)
  c.fillStyle='#382418';c.textAlign='center';c.font='80px Georgia,serif'
  c.fillText(label,480,100,840)
 }),x,y,z+.012,w,h)
 for(const a of [-1,1])orb(bronze,x+a*(w*.5-.035),y,z+.013,.009,.009,.005)
}

proceedings()
information()
cloakroom()
harbour()
flush();batch.scene=ground

function proceedings(){
 // Three bays of bound proceedings. Session runs and bindings are illustrative.
 furnish(52,-24.89,0)
 shadow(0,0,4,1.4,.044)
 box(walnut,0,1.56,-.24,2.7,3,.1)
 for(const x of [-1.30,-.43,.43,1.30]){
  box(honey,x,1.57,0,.075,2.96,.55)
  box(walnut,x,1.59,.281,.051,2.76,.013)
  box(honey,x,1.59,.29,.037,2.73,.014)
  for(const y of [.23,2.92])box(bronze,x,y,.282,.086,.024,.044)
 }
 // Stop the timber at the bronze strip and butt the upper bead
 // to the underside of the cap. The ends face the visitor door.
 for(const [y,h,w,d,m] of [[.12025,.1605,2.8,.64,honey],[.07,.041,2.77,.63,walnut],
  [.211,.021,2.8,.64,bronze],[3.04,.12,2.78,.6,honey],[3.10425,.0115,2.8,.63,walnut],
  [3.135,.05,2.8,.64,honey]])box(m,0,y,0,w,h,d)
 tablet('FOLKETINGSTIDENDE',1.31,0,3.027,.325)
  boundVolumes()
}

function boundVolumes(){
  // A single spine atlas, with the gilding following the curved leather.
  const pos=[],uv=[],idx=[]
  const bindings=print(30*52,7*216,c=>{
   for(let row=0;row<7;row++){
    const y=2.64-row*.4
    box(honey,0,y-.02,0,2.66,.04,.55)
    box(walnut,0,y-.023,.276,2.66,.02,.008)
    for(let bay=0;bay<3;bay++){
     const session=row*3+bay,year=1953+session
     const dye=['#64302a','#23423b','#73343e','#263947','#60402c'][session%5]
     for(let i=0;i<10;i++){
      const x=(bay-1)*.865+(i-4.5)*.076
      const h=.29+.012*Math.sin(session*7)+.004*Math.cos(i*3),z=.22+.009*Math.sin(i+session*3)
      box(walnut,x,y+h/2-.003,z-.124,.074,h-.006,.24)
      box(cream,x,y+h-.004,z-.127,.066,.008,.21)
      const u=(bay*10+i)*52,v=row*216
      c.save();c.translate(u,v)
      c.fillStyle=dye;c.fillRect(0,0,52,216)
      const glint=c.createLinearGradient(0,0,52,0)
      for(const [t,col] of [[0,'#0009'],[.28,'#ffecb820'],[.68,'#30170612'],[1,'#000b']])glint.addColorStop(t,col)
      c.fillStyle=glint;c.fillRect(0,0,52,216)
      c.fillStyle='#e7bf77';c.textAlign='center';c.font='bold 11px Georgia,serif'
      for(const a of [9,13,51,153,191,197])c.fillRect(4,a,44,1.8)
      c.fillText(year,26,29);c.fillText('– '+String(year+1).slice(-2),26,41)
      c.fillText(i+1,26,170);c.fillText('BIND',26,183)
      c.translate(30,102);c.rotate(-P/2);c.fillText('Folketingstidende',0,0,92);c.restore()
      for(let j=0;j<=4;j++){
       const t=j/4,b=pos.length/3
       for(const a of [0,1]){
        pos.push(x+(t-.5)*.074,y+h*a,z-.004+.009*Math.sin(t*P))
        uv.push((u+1+50*t)/1560,1-(v+215-a*214)/1512)
       }
       if(j)idx.push(b-2,b,b+1,b-2,b+1,b-1)
      }
     }
    }
   }
  })
  const spines=texturedTriangles(pos,uv,idx)
  obj(spines,bindings,0,0,0,1,1,1)
}

function information(){
 // R-landing2: pale bowed timber front, raised writing ledge and a small
 // light at one end. The panel divisions and printed guides are conjectural.
 furnish(36.1,-16.25,P/2)
 shadow(0,0,5.7,2.1,.044)
 const bow=x=>.54-.105*x*x
 function counter(m,y,h,w,inset){
  // Bow only the visitor side; leave a straight working edge behind it.
  const g=new T.BoxGeometry(w,h,1,32,1,1),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)>0?bow(p.getX(i))-inset:-.54+inset)
  g.computeVertexNormals()
  obj(g,m,0,y,0,1,1,1)
 }
 counter(walnut,.128,.19,3.49,.129)
 counter(honey,.612,.8,3.61,.083)
 counter(bronze,.221,.025,3.66,.042)
 counter(honey,1.062,.1,3.8,0)
 counter(walnut,1.009,.029,3.72,.023)
 for(let i=-3;i<=3;i++){
  const x=.499*i,r=Math.atan(.21*x)
  for(const [m,w,h,d] of [[walnut,.46,.666,.075],[honey,.442,.645,.061],[bronze,.371,.584,.054],[honey,.36,.573,.048]])
   box(m,x,.614,bow(x)-d,w/Math.cos(r),h,.022,r)
 }
 tablet('INFORMATION',1.17,0,.654,.531)
  guides()
  queueRails()
}

function guides(){
 // An open public guide, a stitched writing pad and folded leaflets.
 box(bronze,0,1.116,0,1.22,.008,.68)
 box(leather,0,1.122,0,1.2,.006,.66)
 const guide=print(768,512,c=>{
  c.fillStyle='#fff9e6';c.fillRect(0,0,768,512)
  c.fillStyle='#852636';c.font='bold 41px Georgia,serif'
  c.fillText('Folketinget',45,90);c.fillText('Besøg i salen',424,90,305)
  c.font='23px Georgia,serif';c.fillStyle='#49372c'
  c.fillText('På Christiansborg',45,135)
  for(const [i,t] of ['Fra tilhørerlogen kan du','følge Folketingets møder.','','I Folketingssalen debatterer','medlemmerne lovforslag','og stemmer om dem.'].entries())c.fillText(t,424,166+i*38,303)
  // Semicircular seating diagram, without assignments.
  for(let j=0;j<6;j++)for(let i=-8-j;i<=8+j;i++){
   const a=i*1.35/(8+j),r=58+j*17
   c.fillRect(190+r*Math.sin(a),226+r*Math.cos(a),8,9)
  }
  c.fillStyle='#852636';c.fillRect(146,205,97,13)
  const fold=c.createLinearGradient(348,0,414,0)
  fold.addColorStop(0,'#613a1b00');fold.addColorStop(.55,'#613a1b60');fold.addColorStop(1,'#613a1b00')
  c.fillStyle=fold;c.fillRect(348,0,66,512)
 })
 box(cream,0,1.132,.065,.445,.014,.3)
 face(guide,0,1.14,.065,.446,.301,0,-P/2)
 box(walnut,.353,1.133,.096,.014,.014,.166,.34)
 box(bronze,.38,1.134,.172,.016,.016,.026,.34)
 const booklet=print(256,448,c=>{
  c.fillStyle='#8c2533';c.fillRect(0,0,256,448)
  c.fillStyle='#fff2d6';c.font='bold 34px Georgia,serif';c.fillText('Folketinget',18,60,220)
  c.font='22px Georgia,serif';c.fillText('Rundvisning',18,98)
  for(let i=-5;i<=5;i++){
   const h=i?75+14*(Math.abs(i)%2):147
   c.fillRect(121+21*i,382-h,15,h)
  }
  c.fillRect(125,180,7,60);c.fillRect(16,390,224,4)
 })
 for(const x of [.89,1.073,1.256]){
  box(walnut,x,1.14,-.095,.182,.056,.306)
  box(cream,x,1.191,-.095,.146,.05,.255)
  face(booklet,x,1.217,-.095,.146,.255,0,-P/2)
 }
 // Turned brass foot and opal reading lamp, no additional light source.
 const lamp=new T.LatheGeometry([[0,0],[.147,0],[.147,.022],[.112,.033],[.075,.069],[.026,.08],
  [.016,.124],[.016,.303],[.045,.313],[.05,.347],[0,.35]].map(p=>new T.Vector2(...p)),24)
 shadow(-1.22,-.098,.55,.49,1.114)
 obj(lamp,bronze,-1.22,1.112,-.098,1,1,1)
 orb(glow,-1.22,1.555,-.098,.191,.121,.137)
 orb(bronze,-1.22,1.678,-.098,.025,.02,.025)
}

function queueRails(){
 // Stop the queue guides short of the broad first stair.
 const post=new T.LatheGeometry([[0,.035],[.17,.035],[.17,.059],[.11,.092],[.047,.118],
  [.046,.157],[.029,.167],[.022,.864],[.046,.884],[.046,.902],[.031,.91],[.031,.951],
  [.047,.956],[.047,.976],[0,.981]].map(p=>new T.Vector2(...p)),16)
 const cord=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.92,.7),
  new T.Vector3(0,.64,1.085),new T.Vector3(0,.92,1.47)),24,.027,8,false)
 for(const x of [-1.3,1.3]){
  for(const z of [.7,1.47]){
   shadow(x,z,.63,.63,.044)
   obj(post,bronze,x,0,z,1,1,1)
   orb(bronze,x,1.018,z,.065,.065,.065)
  }
  obj(cord,0x781f32,x,0,0,1,1,1)
 }
}

function cloakroom(){
 // Q-pict-red-landing: forked brass hooks and a slat-backed seat with
 // a dark cushion. Stretch the rail along the existing cloakroom recess.
 furnish(52,-11.83,P)
 box(honey,0,1.73,-.035,3.62,.24,.14)
 box(walnut,0,1.736,.039,3.55,.18,.018)
 box(honey,0,2.035,.005,3.62,.054,.394)
 box(bronze,0,2.03,.203,3.62,.019,.009)
 box(honey,0,2.186,-.127,1.52,.265,.213)
 tablet('GARDEROBE',1.42,0,2.187,.007)
 for(const x of [-1.72,0,1.72])box(honey,x,1.949,-.051,.059,.247,.249)
 {
  const hooks=[[[.043,.01],[.139,.04],[.19,.114],[.213,.146]],
   [[.043,-.043],[.082,-.081],[.141,-.078],[.162,-.046]]].map(points=>{
    const path=new T.CatmullRomCurve3(points.map(([z,y])=>new T.Vector3(0,y,z)))
    return new T.TubeGeometry(path,10,.012,7,false)
   })
  const numbers=print(1800,90,c=>{
   c.fillStyle='#efe2be';c.fillRect(0,0,1800,90)
   c.fillStyle='#422719';c.textAlign='center';c.font='bold 59px Georgia,serif'
   for(let i=0;i<9;i++)c.fillText(String(i+1).padStart(2,'0'),100+200*i,66)
  })
  face(numbers,0,1.947,.075,3.6,.096)
  box(walnut,0,1.947,.059,3.61,.12,.028)
  for(let i=-4;i<=4;i++){
   const x=.4*i
   orb(bronze,x,1.74,.048,.042,.08,.019)
   for(const hook of hooks)obj(hook,bronze,x,1.74,0,1,1,1)
   orb(bronze,x,1.886,.213,.019,.026,.019)
   orb(bronze,x,1.694,.162,.019,.019,.019)
  }
 }
 // Short bench between the occupied hooks.
 shadow(0,.204,2.21,.86,.044)
 box(honey,0,.392,.179,1.54,.092,.402)
 box(iron,0,.463,.196,1.47,.098,.359)
 box(honey,0,.854,.005,1.54,.095,.074)
 for(let i=-6;i<=6;i++)box(honey,i*.117,.651,.006,.064,.35,.042)
 for(const a of [-1,1]){
  const x=.73*a
  for(const z of [.035,.33]){
   box(honey,x,.34,z,.051,.606,.051)
   box(bronze,x,.06,z,.056,.055,.056)
  }
  box(honey,x,.67,.015,.054,.37,.056)
  box(honey,x,.649,.18,.071,.047,.374)
 }
  hangingCoats()
}

function hangingCoats(){
  const p=[],t=[]
  for(const [y,w,d] of [[.5,.249,.109],[.58,.242,.11],[1.24,.185,.089],
   [1.49,.212,.109],[1.59,.204,.099],[1.65,.089,.073],[1.708,.079,.065],[1.72,.012,.013]]){
   for(let i=0;i<36;i++){
    const a=i*P/18,k=1+.1*Math.sin(7*a)+.048*Math.cos(11*a),n=p.length/3
    p.push(w*k*Math.sin(a),y+(y<.56?.019*Math.cos(7*a):0),d*k*Math.cos(a))
    if(n>=36){
     const j=i===35?n-35:n+1
     t.push(n-36,j-36,j,n-36,j,n)
    }
   }
  }
  const coat=new T.BufferGeometry()
  coat.setAttribute('position',new T.Float32BufferAttribute(p,3));coat.setIndex(t);coat.computeVertexNormals()
  for(const [x,m,h] of [[-1.2,0x263645,1],[1.2,0x6a4631,.875]]){
   obj(coat,m,x,1.72*(1-h),.15,1,h,1)
   for(const a of [-1,1]){
    orb(m,x+a*.188,1.314,.165,.067,.304,.091,0,.054,a*.082)
    box(m,x+a*.051,1.515,.243,.069,.29,.046,0,-.077,-a*.37)
   }
   for(const y of [1.04,1.16,1.28])orb(bronze,x,y,.248,.013,.013,.008)
  }
}

// The sashes flank a 1.93 m plaster pier at the middle of the return.
// Fit the whole triptych to that pier, with its backing seated on the wall.
function harbour(){
 const group=furnish(31.336,-36.25,P/2)
 group.scale.setScalar(.26)
 group.position.y=1.03
 const sea=print(1728,480,paintHarbour)
 for(let i=0;i<3;i++){
  const x=(i-1)*2.1
  box(walnut,x,2.958,-.081,1.81,1.53,.056)
  for(const [m,w,z] of [[walnut,1.92,-.041],[bronze,1.889,-.023],[walnut,1.824,-.012],
   [bronze,1.8,0],[brass,1.728,.009],[walnut,1.693,.013],[bronze,1.668,.019]])
   box(m,x,2.958,z,w,w-.27,.043)
  const panel=new T.PlaneGeometry(1.63,1.36),uv=panel.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/3)
  obj(panel,sea,x,2.958,.043,1,1,1)
 }
 tablet('Københavns Havn',1.52,0,1.96,-.062)
}
}
