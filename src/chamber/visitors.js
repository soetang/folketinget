import {seatedHead} from '../actors/people.js'
import {galleryPlaces,occupied} from './gallery-seats.js'
import * as T from 'three'

const P=Math.PI

export function buildVisitors(geometry,timber,{publicGallery}){
const {batch,cube,sphere,obj,flush,box,orb,cyl}=geometry
const {cream,white,brass,glow,walnut}=timber

flush()
batch.scene=publicGallery
const complexion=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})

// Public gallery, local measurements in metres; the caller batches these into hall.
function galleryVisitor(x,y,z,t,i){
  const {sin,cos,hypot,atan2}=Math
  let state=(Math.imul(i+1,2654435761)>>>0)||1
  function r(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
  const pick=a=>a[Math.floor(r()*a.length)]
  const coat=pick([0x323640,0x24314a,0x52555a,0x789ead,0x413d40,0x8c8987,0xd4cbb9,0x38483f,0x653c45,0x22252c])
  const cloth=pick([0xe5dfcf,0x9caeb7,0x343640]),pants=pick([0x262731,0x364459,0x242323])
  const skin=pick([0xe5b394,0xd09976,0xf0c6aa,0xb67d5b,0x87563f,0xe5b394])
  const hair=pick([0x372820,0x79523a,0x251e1a,0x967555,0xc3a470,0x564236,0xaaa49a])
  const ink=0x29262a,style=pick(['crop','long','bun','bob','crop','part','thin'])
  const glasses=r()<.32,jacket=r()<.48,pose=pick(['lap','paper','lap','chin','clasp'])
  const w=.9+.15*r(),h=.91+.15*r(),lean=.015+.12*r(),turn=(r()-.5)*.8
  const shoulder=.49+.51*h,neck=shoulder+.056,back=.085-lean
  const c=cos(t),s=sin(t)
  function put(g,m,a,b,d,u,v,l,ry=0,rx=0,rz=0){
    obj(g,m,x+c*a+s*d,y+b,z-s*a+c*d,u,v,l,t+ry,rx,rz)
  }
  const oval=(...args)=>put(sphere,...args),block=(...args)=>put(cube,...args)
  function limb(m,[a,b,d],[e,f,g],width,depth=width){
    const dx=e-a,dy=f-b,dz=g-d
    oval(m,(a+e)/2,(b+f)/2,(d+g)/2,width,hypot(dx,dy,dz)/2+width*.48,depth,atan2(dx,dz),atan2(hypot(dx,dz),dy))
  }
  // The vertical radius turns a horizontal section up around the knee.
  function profile(rows,sides=16,phase=0,shape){
    const vertices=[],faces=[]
    rows.forEach(([b,u,v,d,rise=0],k)=>{
      for(let j=0;j<sides;j++){
        const a=(j+phase)*2*P/sides,n=k*sides+j,q=k*sides+(j+1)%sides
        const p=[sin(a)*u,b-cos(a)*rise,d+cos(a)*v]
        if(shape)shape(p,a,k)
        vertices.push(...p)
        if(k)faces.push(n-sides,q-sides,n,n,q-sides,q)
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(faces);g.computeVertexNormals()
    return g
  }
  const geo=galleryVisitor.geo??={
    body:profile([[.014,.01,.01,0],[.05,.17,.126,0],[.105,.171,.128,0],[.18,.158,.118,0],
      [.197,.15,.11,0],[.22,.156,.118,0],[.255,.15,.11,0],[.395,.176,.129,0],
      [.485,.19,.107,0],[.525,.155,.09,0],[.565,.065,.065,0],[.57,.01,.01,0]],24,0,(p,a,k)=>{
        const gather=sin(a*5+k*.46)+.66*cos(a*8-k*.25)
        const ease=sin(a)**2*(k<7?.006:.003)
        p[0]+=sin(a)*ease*gather;p[2]+=cos(a)*ease*gather
        p[1]+=ease*(2*sin(a+k)+gather)
      }),
    collar:profile([[-.038,.089,.084,0],[-.016,.087,.082,0],[-.011,.081,.077,0],
      [.007,.08,.075,0],[.011,.076,.071,0],[.008,.056,.055,0]],20,0,(p,a)=>{
        p[1]+=.019*cos(a)+.004*sin(3*a)
      }),
    // Shape the shirt and folded revers in the same tilted frame as the coat.
    bib:profile([[.297,.004,.004,-.122],[.395,.043,.009,-.126],[.485,.064,.012,-.104],
      [.525,.061,.013,-.089],[.555,.038,.013,-.068]],12),
    lapels:[-1,1].map(side=>profile([[.296,.002,.003,-.124],[.395,.024,.009,-.123],[.474,.031,.011,-.104],
      [.492,.019,.01,-.102],[.499,.031,.008,-.099],[.54,.014,.009,-.081],
      [.555,.007,.006,-.067]],10,0,(p,a,k)=>{
        p[2]+=side*p[0]*.37
        p[0]+=side*[.003,.042,.071,.066,.078,.067,.053][k]
      })),
    sleeve:profile([[-.025,.028,.03,0],[0,.042,.042,0],[.013,.044,.044,0],[.016,.041,.041,0],
      [.024,.047,.046,0],[.055,.052,.047,0],[.083,.049,.045,0],[.135,.059,.054,0],
      [.18,.055,.051,0],[.201,.06,.053,0],[.228,.054,.05,0],[.25,.04,.04,0]],12,0,(p,a,k)=>{
        if(k>4)p[1]+=.009*sin(a+k)
      }),
    // Cuff to hip in one sweep. The inside bend clears the cushion roll;
    // the thigh rests on its .50 m crown. Shoes start on the row carpet.
    trousers:profile([
      [.09,.046,.048,-.332],[.087,.061,.064,-.332],[.13,.056,.06,-.334],
      [.305,.069,.076,-.349],[.43,.067,.069,-.365],
      [.508,.071,.068,-.356,.044],[.545,.075,.042,-.32,.055],
      [.568,.079,0,-.196,.065],[.574,.076,0,.043,.073]
    ],8),
    shoe:profile([
      [.001,.065,.146,-.394],[.02,.068,.15,-.394],[.057,.064,.142,-.391],
      [.079,.054,.062,-.336],[.118,.044,.047,-.332]
    ],8,.5)
  }
  function dressVisitor(){
    const tilt=-atan2(lean,.51*h)
    put(geo.body,coat,0,.49,.085,w,h/cos(tilt),w,0,tilt)
    oval(pants,0,.5725,.036,.178*w,.072,.148)
    oval(skin,0,neck,back-.019,.054,.093,.055)
    put(geo.collar,jacket?cloth:coat,0,neck-.012,back-.014,1,1,1,0,tilt)
    if(jacket){
      put(geo.bib,cloth,0,.49,.085,w,h/cos(tilt),w,0,tilt)
      for(const lapel of geo.lapels)put(lapel,coat,0,.49,.085,w,h/cos(tilt),w,0,tilt)
      for(let k=0;k<3;k++)oval(ink,0,shoulder-.214-k*.062,back-.118*w+lean*(.42+.12*k),.007,.007,.005)
    }else if(i%3===0){
      oval(coat,0,shoulder-.025,back+.081,.143,.082,.075)
      for(const a of [-1,1])limb(cloth,[a*.049,shoulder+.015,back-.088],[a*.055,shoulder-.14,back-.13*w+lean*.27],.0035)
    }
  }
  function readingPaper(){
    if(pose==='paper'){
      block(0xe5e1d5,0,.716,-.257,.18,.228,.003,0,-.52)
      for(let j=0;j<6;j++)block(0x858580,0,.774-j*.016,-.288+j*.0092,.123,j?.002:.008,.002,0,-.52)
    }
  }
  const pitch=pose==='paper'?-.44:-.1-r()*.18
  const headY=neck+.112,headZ=back-.052
  function faceAndHair(){
    const look={skin,hair,glasses,coat,receding:style==='thin',phase:i*2.4,rest:turn,breadth:w,
      slim:style==='bun'||style==='bob'||style==='long',longHair:style==='bob'||style==='long',
      style:style==='bob'?2:style==='bun'||style==='part'?1:0}
    put(seatedHead(look),complexion,0,headY,headZ,1,1,1,turn,pitch)
  }
  function seatedLeg(a){
    // Stagger the feet without changing either heel's height.
    const reach=1+(h-1)*.27+a*turn*.06,splay=-a*(.06+.22*(w-.9))
    put(geo.trousers,pants,a*.086,0,0,w,1,reach,splay)
    put(geo.shoe,0x392c27,a*.086,0,0,w,1,reach,splay)
  }
  function handPose(a){
    if(pose==='paper')return [[a*.119,.69,-.228],[a*.088,.696,-.25]]
    if(pose==='clasp')return [[a*.067,.657,-.206],[a*.022,.64+a*.012,-.255]]
    return [[a*.109,.657,-.206],[a*.092,.64,-.255]]
  }
  function arm(a){
    const raised=pose==='chin'&&a===1
    const elbow=[a*.198*w,raised?.764:.699,raised?-.089:back-.019]
    // Seat the curled fingers under the jaw in the same frame as seatedHead.
    const facing=raised&&new T.Euler(pitch,turn,0,'YXZ')
    function chinPoint(x,y,z){
      const p=new T.Vector3(x,y,z).applyEuler(facing)
      return [p.x,headY+p.y,headZ+p.z]
    }
    const [wrist,palm]=raised?[chinPoint(.071,-.194,-.11),chinPoint(.035,-.158,-.102)]:handPose(a)
    oval(coat,a*.155*w,shoulder-.035,back,.067*w,.064,.082)
    limb(coat,[a*.154*w,shoulder-.004,back],elbow,.064*w)
    const dx=elbow[0]-wrist[0],dy=elbow[1]-wrist[1],dz=elbow[2]-wrist[2]
    put(geo.sleeve,coat,...wrist,w,hypot(dx,dy,dz)/.25,w,atan2(dx,dz),atan2(hypot(dx,dz),dy))
    oval(coat,...elbow,.055,.055,.055)
    limb(skin,wrist,palm,.031,.023)
    if(raised){
      oval(skin,...palm,.035,.03,.021,turn,pitch)
      for(let k=0;k<4;k++){
        const x=.009+k*.014,y=-.127+k*.002
        const knuckle=chinPoint(x,y,-.101+k*.003)
        limb(skin,chinPoint(x+.005,-.157,-.112),knuckle,.008)
        limb(skin,knuckle,chinPoint(x-.004,y-.003,-.065),.008)
      }
      limb(skin,chinPoint(.017,-.163,-.093),chinPoint(-.01,-.14,-.074),.011)
      return
    }
    oval(skin,...palm,.036,.022,.036)
    const [px,py,pz]=palm
    for(let k=-1;k<=2;k++){
      const dx=a*k*.012
      limb(skin,[px+dx,py,pz-.012],[px+dx-a*.015,py-.009,pz-(.061-.005*Math.abs(k))],.0068)
    }
    limb(skin,[px-a*.017,py+.009,pz],[px-a*.041,py+.015,pz-.027],.01)
  }

  dressVisitor()
  readingPaper()
  faceAndHair()
  for(const a of [-1,1]){
    seatedLeg(a)
    arm(a)
  }
}

for(let a of [-1,1])for(let row=0;row<3;row++)for(const [i,u] of galleryPlaces.entries()){
 if(occupied(a,row,i))galleryVisitor(a*u,7.1+row*.34,11.02+row*1.25,0,11+row*83+i*3+a)
}
box(cream,0,12.97,13,26,.32,3)
box(cream,0,12.41,10.87,26,.96,.46)
box(white,0,11.95,10.69,26,.19,.57)
endReturns(geometry,timber)
// Warm wall arms on the four plaster pilasters behind the stepped backs.
for(const x of [-9.6,-3.2,3.2,9.6]){
 orb(walnut,x,9.79,14.446,.113,.19,.038)
 box(brass,x,9.75,14.317,.036,.035,.272)
 cyl(brass,x,9.81,14.19,.041,.117,.086)
 orb(glow,x,9.994,14.19,.119,.149,.119)
 cyl(brass,x,10.139,14.19,.048,.042,.018)
}
flush()
}

function endReturns({box,obj},{cream,white}){
 // The rear photograph shows a double moulding following the end
 // steps. Return it across the blind lining, behind the front pier.
 for(const a of [-1,1]){
  box(cream,a*12.23,9.78,12.53,.46,6.32,4.98)
  box(cream,a*12.745,9.71,10.97,.57,6.53,.61)
 }
 for(const [m,y,h,d] of [[cream,8.28,.092,.032],[white,8.356,.04,.05]]){
  // Sweep each band in one piece through the two changes of pitch.
  const profile=new T.Shape()
  profile.moveTo(10.04+d,0)
  profile.lineTo(11.42,0);profile.lineTo(12.99,.68);profile.lineTo(14.46,.68)
  profile.lineTo(14.46,.68+h);profile.lineTo(12.99,.68+h)
  profile.lineTo(11.42,h);profile.lineTo(10.04+d,h);profile.closePath()
  const trim=new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false})
  for(const a of [-1,1]){
   obj(trim,m,a>0?12:-12+d,y-h/2,0,1,1,1,-P/2)
   box(m,a*11.05,y,10.04+d/2,1.9,h,d)
  }
 }
}
