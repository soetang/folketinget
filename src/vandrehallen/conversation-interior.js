import * as T from 'three'

const P=Math.PI,floor=.03,axis=-10.45,sides=[-1,1]
const walnut=0x77412b,edge=0xa4633b,deep=0x482719,cloth=0x232433,gilt=0xc99656

// Samtaleværelset, plate 16 (1926) shows both islands. The modern
// Møblement views show the four rolled chairs turned in on the diagonals.
// Dimensions are in metres, relative to the finished carpet and hall axes.
const table={name:'table',radius:.83}
const tub={name:'tub',radius:.37}
const stand={name:'stand',radius:.29}
const sideChair={name:'sideChair',w:.43,d:.5}
const narrowChair={name:'sideChair',w:.39,d:.5}
const sofa={name:'sofa',w:2.32,d:.76}
const urn={name:'urn',w:.44,d:.44}
const drape={name:'drape',w:.28,d:.064}
const windows=[-4.94,0,4.94]
const pieces=arrangeRoom()

function arrangeRoom(){
  const list=[]
  function place(type,u,v,yaw=0){
    const across=Math.abs(yaw)===P/2
    const {w=0,d=0,radius=0}=type
    list.push({type,u,v,yaw,x:(across?d:w)/2,z:(across?w:d)/2,radius})
  }
  for(const u of windows){
    place(drape,u-.92,-13.34)
    place(drape,u+.92,-13.34,P)
  }
  place(sofa,0,-7.76,P)
  for(const s of sides){
    place(urn,2.14*s,-7.61)
    place(sideChair,2.59*s,-7.65,P)
    endSeating(place,s)
    for(const a of sides){
      for(const gap of [.57,1.03])place(sideChair,s*2.47+a*gap,-13.1)
    }
    for(const x of [2.47,5.48])place(stand,x*s,-13.04)
    const u=3.1*s
    place(table,u,axis)
    for(const a of sides)for(const b of sides)
      place(tub,u+a*.74,axis+b*.74,Math.atan2(-a,-b))
  }
  return list
}

// The long flanks on the window side have one more chair each.
// Compress the wider Vedel arrangement to fit the shallower model room.
function endSeating(place,s){
  const vedel=s>0,mid=vedel?-10.17:-10.375
  const chair=vedel?narrowChair:sideChair
  place(sofa,6.09*s,mid,-s*P/2)
  for(const a of sides){
    const count=(vedel?4:3)+(a<0?1:0)
    for(let i=0;i<count;i++){
      const gap=sofa.w/2+.014+(i+.5)*(chair.w+.017)
      place(chair,6.21*s,mid+a*gap,-s*P/2)
    }
  }
}

// Minkowski sum with the 27 cm walking radius at the doorways.
// A circle is the zero-extent case, with its own radius added to the pad.
export function conversationAisle(u,v){
  for(const p of pieces){
    const x=Math.max(0,Math.abs(u-p.u)-p.x),z=Math.max(0,Math.abs(v-p.v)-p.z)
    if(x*x+z*z<(.27+p.radius)**2)return false
  }
  return true
}

// Plate 15 shows the same family of tub chairs, table and sofa next door.
// Share the indexed studies and their material across both installations.
export function salonModels({shapes}){
  return shapes.salon??={
    finish:new T.MeshStandardMaterial({vertexColors:true,roughness:.48}),
    sideChair:makeSideChair(),tub:makeTub(),stand:makeStand(),
    table:makeTable(),urn:makeUrn(),drape:makeDrape()
  }
}

export function buildConversationInterior(geometry,timber,rooms,{windowLight}){
  const {obj,shadow}=geometry
  const models=salonModels(geometry),{finish}=models
  for(const u of windows)geometry.box(timber.walnut,u,4.116,-13.404,2.24,.048,.212)
  const medallion=porcelain(geometry)
  const top=marquetry(geometry),light=crystalLight(geometry,windowLight)
  for(const {type,u,v,yaw,x,z,radius} of pieces){
    shadow(u,v,2.4*(x+radius),2.4*(z+radius),floor+.005)
    if(type===sofa)buildSofa(geometry,timber,u,v,yaw)
    else {
      const scale=type===table?table.radius/.71:1
      const width=type===narrowChair?type.w/sideChair.w:scale
      obj(models[type.name],finish,u,floor,v,width,1,scale,yaw)
    }
    if(type===urn)medallion(u,v)
    if(type===table){
      top(u,v)
      light(u,v)
    }
  }
}

// Build one instanced mesh per design. Each closed section is wound
// from +z toward +x, bottom to top. Flat ends share no rim normals.
function joinery(mapped=false){
  const uv=[]
  const pos=[],rgb=[],idx=[],color=new T.Color()
  function point([x,y,z,tint,u=.5,v=.5]){
    if(mapped)uv.push(u,v)
    pos.push(x,y,z)
    color.set(tint).toArray(rgb,rgb.length)
  }
  function cap(ring,radial){
    const k=pos.length/3
    for(const p of ring)point(p)
    if(radial){
      const end=k+ring.length
      point([0,ring[0][1],0,ring[0][3]])
      for(let i=0;i<ring.length;i++)idx.push(end,k+i,k+(i+1)%ring.length)
    }else for(let i=1;i<ring.length-1;i++)idx.push(k,k+i,k+i+1)
  }
  function loft(n,rows,at,radial=false){
    const start=pos.length/3
    for(const [j,row] of rows.entries()){
      for(let i=0;i<n;i++){
        point(at(row,2*P*i/n,i))
        if(!j)continue
        const a=start+n*(j-1)+i,b=start+n*(j-1)+(i+1)%n
        idx.push(a,b,b+n,a,b+n,a+n)
      }
    }
    const ring=row=>Array.from({length:n},(_,i)=>at(row,2*P*i/n,i))
    cap(ring(rows[0]).reverse(),radial)
    cap(ring(rows.at(-1)),radial)
  }
  function turned(n,rows){
    loft(n,rows,([y,r,m],t)=>[r*Math.sin(t),y,r*Math.cos(t),m])
  }
  function rail(rows,m=walnut){
    loft(4,rows,([x,y,z,r,d=r],t)=>[
      x+Math.sign(Math.sin(t+P/4))*r,y,z+Math.sign(Math.cos(t+P/4))*d,m
    ])
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    if(mapped)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  return {loft,turned,rail,finish}
}

// A mapped variant unwraps only the outside panel between the wood
// skirt and the roll. The rest samples the plain centre of the weave.
export function makeTub(fabric){
  const [base,seat,top,inside,seam,rollSide,crown,lip]=fabric??
    [cloth,0x353544,0x31303c,0x1e1e2b,0x141521,0x393844,0x40404b,0x343542]
  const {loft,turned,rail,finish}=joinery(!!fabric)
  turned(20,[[.28,.277,deep],[.324,.28,edge],[.333,.279,deep],[.344,.286,base],
    [.409,.297,seat],[.44,.285,base],[.452,.235,top]])
  // Roll the fabric back into the inner wall of the horseshoe.
  const roll=[[.248,.696,inside],[.246,.331,base],[.284,.286,walnut],
    [.3,.332,edge],[.304,.343,seam,0],
    [.322,.666,base,1],[.348,.683,base],[.354,.716,rollSide],
    [.337,.747,crown],[.292,.758,lip],[.262,.739,base]]
  loft(roll.length,Array.from({length:21},(_,i)=>(i-10)*.215),(a,t,i)=>{
    const [r,h,m,v]=roll[i]
    const u=v===undefined?.5:.5+a/4.3
    return [r*Math.sin(a),h+.024*Math.cos(a),-r*Math.cos(a),m,u,v]
  })
  for(const s of sides){
    rail([[.247*s,0,.203,.013],[.245*s,.317,.156,.021],[.255*s,.688,.161,.018],
      [.25*s,.712,.16,.015]],edge)
    rail([[.198*s,0,-.274,.013],[.18*s,.105,-.23,.015],[.169*s,.297,-.204,.022]])
  }
  return finish()
}

function makeSideChair(){
  const {loft,rail,finish}=joinery()
  const soft=x=>Math.sign(x)*Math.abs(x)**.51
  loft(12,[[.342,.94,deep],[.38,1,edge],[.391,.98,deep],[.413,1,cloth],[.455,.94,0x383947]],
    ([h,r,m],t)=>[.213*r*soft(Math.sin(t)),h,.012+.208*r*soft(Math.cos(t)),m])
  for(const a of sides){
    rail([[a*.196,0,.2,.011],[a*.178,.16,.177,.014],[a*.187,.328,.18,.021],
      [a*.176,.393,.176,.027]])
    rail([[a*.18,0,-.221,.011],[a*.17,.39,-.164,.018],[a*.185,.5,-.177,.017],
      [a*.161,.714,-.192,.014],[a*.192,.854,-.216,.017]])
    // Open lyre splat, with the narrow waist picked out in lighter wood.
    rail([[a*.07,.434,-.168,.021,.013],[a*.036,.56,-.174,.012],
      [a*.085,.686,-.19,.014],[a*.064,.757,-.202,.013],[a*.02,.812,-.21,.016]],edge)
  }
  rail([[0,.431,-.17,.032,.014],[0,.57,-.178,.014],[0,.655,-.19,.034,.016],
    [0,.766,-.202,.012],[0,.845,-.21,.039,.017]],edge)
  rail([[0,.815,-.213,.18,.015],[0,.851,-.217,.206,.019],[0,.876,-.218,.09,.017],
    [0,.897,-.218,.048,.013]],walnut)
  return finish()
}

function makeStand(){
  const {turned,rail,finish}=joinery()
  turned(24,[[.591,.261,deep],[.692,.269,walnut],[.703,.29,edge],[.721,.29,0x9a5630]])
  for(const a of sides)for(const b of sides){
    rail([[a*.178,0,b*.178,.012],[a*.151,.15,b*.151,.013],
      [a*.176,.48,b*.176,.017],[a*.171,.586,b*.171,.024],[a*.151,.62,b*.151,.026]])
  }
  return finish()
}

function makeTable(){
  const {loft,turned,finish}=joinery()
  // Four concave sweeps between square toes; an octagonal drum above.
  const sweep=[[0,.56],[.091,.56],[.091,.49],[.106,.394],[.151,.298],
    [.213,.213],[.298,.151],[.394,.106],[.49,.091],[.56,.091]]
  loft(40,[[0,1,deep],[.039,1,edge],[.056,.964,deep],[.098,.958,walnut],
    [.116,.979,edge],[.133,.944,walnut]],([h,r,m],t,i)=>{
    const [x,z]=sweep[i%10],a=P/2*Math.floor(i/10)
    return [r*(x*Math.cos(a)+z*Math.sin(a)),h,r*(z*Math.cos(a)-x*Math.sin(a)),m]
  },true)
  turned(8,[[.126,.238,deep],[.166,.238,walnut],[.179,.227,edge],[.192,.218,deep],
    [.207,.216,gilt],[.213,.203,deep],[.229,.196,edge],[.603,.196,walnut],[.65,.262,deep]])
  turned(48,[[.632,.651,deep],[.647,.668,edge],[.66,.657,deep],[.726,.662,walnut],
    [.734,.704,deep],[.748,.71,edge],[.759,.7,0xc17a40]])
  return finish()
}

function marquetry({obj,paint}){
  const map=paint(512,512,c=>{
    c.translate(256,256)
    c.fillStyle='#be7138';c.fillRect(-256,-256,512,512)
    for(let i=0;i<16;i++){
      c.rotate(P/8)
      c.save()
      c.beginPath();c.moveTo(0,0);c.lineTo(260,0);c.lineTo(260,108);c.closePath();c.clip()
      c.fillStyle=i%2?'#833a1c55':'#f9ba7555';c.fillRect(0,0,260,110)
      for(let j=0;j<90;j++){
        c.strokeStyle=j%3?'#5c240e2a':'#ffe6b331';c.beginPath()
        for(let x=0;x<=260;x+=5)c.lineTo(x,j*.9+x*.117+4*Math.sin(x*.054+j*.14+i))
        c.stroke()
      }
      c.restore()
    }
    c.strokeStyle='#4b2417';c.lineWidth=3
    for(const r of [223,236]){
      c.beginPath();c.arc(0,0,r,0,2*P);c.stroke()
    }
    for(const r of [72,82]){
      c.beginPath()
      for(let i=0;i<8;i++)c.lineTo(r*Math.cos(i*P/4),r*Math.sin(i*P/4))
      c.closePath();c.stroke()
    }
  })
  map.anisotropy=4
  const veneer=new T.MeshStandardMaterial({map,roughness:.32})
  const disc=new T.CircleGeometry(table.radius-.015,48)
  return (u,v)=>obj(disc,veneer,u,floor+.76,v,1,1,1,0,-P/2)
}

// Artist's installation photograph: olive folds overlap a pale inner
// sheer, gathered at the jamb and finishing just clear of the carpet.
function makeDrape(){
  const {loft,finish}=joinery()
  const tints=[0x3e4937,0x829071,0x566149,0x73826a,0x53624d,0x75876a,
    0x536452,0x7d8a76,0xb1c3ce,0xe9f1fb,0xd3e0ef,0xf5f9ff]
  loft(24,[0,.28,.66,1],(h,t,i)=>{
    const j=i<12?i:23-i
    const x=(j/11-.5)*(.27-.044*h)
    const z=(j%2?.02:-.02)+.005*Math.sin(j+5*h)+(i<12?.004:-.004)
    return [x,.019+4.066*h,z,tints[j]]
  })
  return finish()
}

// Small oval views inside the gilded porcelain reserves: the mill at
// Dybbøl and the Skamlingsbanken monument on the 1920 reunion vases.
function porcelain({obj,orb,paint}){
  const oval=new T.CircleGeometry(1,20)
  return (u,v)=>{
    const map=paint(160,96,c=>{
      c.fillStyle='#ded9ca';c.fillRect(0,0,160,96)
      c.fillStyle='#967860';c.beginPath();c.ellipse(80,90,88,26,0,0,2*P);c.fill()
      c.fillStyle='#5e5552';c.translate(80,66)
      if(u>0){
        c.fillRect(-18,-6,36,6);c.fillRect(-11,-11,22,6)
        c.beginPath();c.moveTo(-7,-10);c.lineTo(0,-54);c.lineTo(7,-10);c.fill()
      }else{
        c.beginPath();c.moveTo(-15,0);c.lineTo(-8,-33);c.lineTo(0,-40)
        c.lineTo(8,-33);c.lineTo(15,0);c.fill()
        c.translate(0,-31);c.rotate(.68)
        for(let i=0;i<4;i++){c.rotate(P/2);c.fillRect(-2,0,4,34)}
      }
    })
    orb(gilt,u,1.396,v-.126,.119,.076,.039)
    obj(oval,new T.MeshStandardMaterial({map}),u,1.396,v-.166,.099,.059,1,P)
  }
}

function makeUrn(){
  const {rail,turned,finish}=joinery(),blue=0x20243c,glaze=0x484966
  rail([[0,0,0,.22],[0,.068,0,.22],[0,.116,0,.192],[0,.914,0,.192],
    [0,.954,0,.219],[0,.984,0,.206]],walnut)
  turned(20,[[.982,.176,deep],[1.015,.169,gilt],[1.034,.137,blue],[1.061,.144,gilt],
    [1.124,.126,blue],[1.139,.137,gilt],[1.176,.081,blue],[1.209,.067,gilt],
    [1.248,.103,blue],[1.292,.136,blue],[1.304,.141,gilt],[1.34,.154,glaze],
    [1.393,.156,0x9390a0],[1.428,.149,glaze],[1.44,.152,gilt],[1.478,.129,blue],
    [1.49,.117,gilt],[1.514,.116,blue],[1.528,.125,gilt],[1.562,.083,blue],
    [1.591,.047,glaze],[1.622,.03,gilt],[1.649,.041,gilt],[1.681,.019,gilt]])
  for(const a of sides)rail([[.131*a,1.3,0,.013],[.176*a,1.37,0,.012],
    [.181*a,1.443,0,.016],[.139*a,1.427,0,.012]],gilt)
  return finish()
}

export function buildSofa({box,orb},{oak,walnut,edge},u,v,yaw,fabric=cloth){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function block(m,x,y,z,w,h,d){
    box(m,u+x*c+z*s,floor+y,v+z*c-x*s,w,h,d,yaw)
  }
  block(walnut,0,.565,-.313,2.12,.744,.102)
  block(oak,0,.253,0,1.84,.113,.681)
  block(fabric,0,.372,.03,1.67,.132,.618)
  block(fabric,0,.653,-.236,1.69,.485,.124)
  block(edge,0,.914,-.273,1.81,.044,.154)
  for(const a of sides){
    const x=.987*a
    block(oak,x,.483,0,.294,.857,.665)
    block(walnut,x,.037,0,.346,.074,.76)
    block(edge,x,.113,0,.321,.078,.715)
    block(walnut,x,.332,0,.326,.075,.733)
    block(walnut,x,.884,0,.341,.072,.756)
    block(edge,x,.932,0,.312,.032,.709)
    block(0xdac6a5,x,.953,0,.254,.012,.52)
    block(walnut,x,.618,.337,.263,.408,.022)
    block(oak,x,.618,.353,.232,.37,.017)
    orb(fabric,u+.676*a*c+.069*s,floor+.564,v+.069*c-.676*a*s,.139,.145,.284,yaw)
  }
}

// C1: dark between strings, amber facets and a few very bright
// reflections. Bake one opaque panel between each pair of ribs.
function crystals(c){
  const glow=c.createLinearGradient(0,0,0,768)
  for(const [p,col] of [[0,'#59331b'],[.18,'#b38042'],[.61,'#795029'],
    [.73,'#492813'],[.87,'#a37436'],[1,'#563015']])glow.addColorStop(p,col)
  c.fillStyle=glow;c.fillRect(0,0,192,768)
  for(let i=0;i<8;i++){
    const x=12+24*i
    for(let j=0;j<48;j++){
      const y=8+j*16+(i%3-1)*2
      const k=(i*17+j*7+j*j)%23
      c.fillStyle=k<8?'#ffebbc':'#ecc17b'
      c.beginPath();c.ellipse(x,y,11,7.5,0,0,2*P);c.fill()
      c.fillStyle=k<12?'#7f4820':'#c78e44'
      c.beginPath();c.moveTo(x-9,y+1);c.lineTo(x-1,y+7);c.lineTo(x+9,y-3)
      c.lineTo(x+1,y+1);c.closePath();c.fill()
      const size=k<5?9:5
      c.fillStyle='#fffef5';c.fillRect(x-9+k%8,y-6,size,size)
    }
  }
  // C6 shows a trail of small hot cores inside the neck and bowl.
  for(const [x,y] of [[56,162],[118,247],[85,312],[140,417],[67,568],[128,642],[94,704]]){
    const g=c.createRadialGradient(x,y,3,x,y,24)
    g.addColorStop(0,'#fff');g.addColorStop(.28,'#fffdeab0');g.addColorStop(1,'#ffecb000')
    c.fillStyle=g;c.fillRect(x-24,y-24,48,48)
  }
  shoulderForks(c)
}

function shoulderForks(c){
  // The pierced shoulders fork just below the main hoop (row 5 of 14).
  c.strokeStyle='#321c0f';c.lineWidth=8
  for(const x of [0,192]){
    const s=x===0?1:-1
    c.beginPath();c.moveTo(x,586);c.quadraticCurveTo(x+4*s,560,x+22*s,542)
    c.quadraticCurveTo(x+34*s,522,x+9*s,500);c.stroke()
  }
}

// Follow the glass rings, widening at the shoulder. Batch the eight
// fluted ribs with the collars so the frame draws as one piece.
function basketRibs(loft,profile){
  for(let i=0;i<8;i++){
    const angle=i*P/4,s=Math.sin(angle),c=Math.cos(angle)
    loft(6,profile,([r,y],t)=>{
      const w=y<3.48?.016:y<3.58?.024:.009
      const across=w*Math.sin(t),out=r+.002+.012*Math.cos(t)
      return [out*s+across*c,y,out*c-across*s,Math.cos(t)>.9?0x50321a:0x24150c]
    })
  }
}

function metalwork(profile){
  const {loft,turned,finish}=joinery(),bronze=0x442718,trim=0x996332
  turned(16,[[2.71,.017,bronze],[2.744,.029,trim],[2.766,.019,bronze],
    [2.829,.065,bronze],[2.853,.052,trim],[2.891,.034,bronze],[2.94,.127,bronze],
    [2.962,.175,trim],[2.988,.182,bronze],[3.002,.175,trim]])
  turned(40,[[3.477,.55,bronze],[3.491,.561,trim],[3.51,.558,bronze],
    [3.567,.548,bronze],[3.577,.537,trim],[3.59,.48,bronze]])
  turned(24,[[4.462,.151,bronze],[4.481,.166,trim],[4.526,.152,bronze],[4.542,.137,trim]])
  turned(16,[[4.743,.051,bronze],[4.79,.069,trim],[4.819,.036,bronze],
    [4.966,.023,bronze],[5.043,.08,bronze],[5.066,.13,trim],[5.1,.139,bronze]])
  basketRibs(loft,profile)
  return finish()
}

function crystalLight({obj,face,paint},windowLight){
  const profile=[[.143,2.975],[.261,3.012],[.391,3.114],[.481,3.254],[.538,3.418],
    [.543,3.512],[.473,3.571],[.369,3.684],[.282,3.851],[.213,4.047],[.166,4.261],
    [.144,4.513],[.118,4.616],[.065,4.739],[.043,4.764]]
  const glass=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40)
  glass.normalizeNormals()
  const map=paint(192,768,crystals)
  map.wrapS=T.RepeatWrapping;map.repeat.x=8;map.anisotropy=4
  const drops=new T.MeshBasicMaterial({map,toneMapped:windowLight.toneMapped})
  const bronze=metalwork(profile),finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.31})
  const wash=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffebc1c0');g.addColorStop(.55,'#ffdaa84d');g.addColorStop(1,'#ffcf9400')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })})
  return (u,v)=>{
    face(wash,u,5.092,v,3.48,3.48,0,P/2)
    obj(glass,drops,u,0,v,1,1,1)
    obj(bronze,finish,u,0,v,1,1,1)
  }
}
