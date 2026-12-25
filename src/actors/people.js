import {westLink,eastLink} from '../exterior/palace-links.js'
import * as T from 'three'
import {groundFloor} from '../navigation/assembly.js'
import {approachRest} from '../navigation/elevation.js'

const {sin,cos,abs,max,min}=Math, P=Math.PI, tau=2*P
const dark=0x252327
const tint=(c,k)=>new T.Color(c).multiplyScalar(k)

// Shared woven twill, with a little irregularity in the yarn.
function wovenCloth(){
  const data=new Uint8Array(128*128*4)
  for(let i=0;i<16384;i++){
    const u=i%128,v=i>>7,k=218+13*sin((u+v)*P/2)+8*cos(v*P)+15*sin(i*127.31)
    data.set([k,k,k,255],4*i)
  }
  const map=new T.DataTexture(data,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const cloth=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.83})
  // With MSAA a moving fold can cover a sample but miss the pixel centre.
  // Interpolate colour and normal inside the triangle even on those edges.
  cloth.onBeforeCompile=shader=>{
    for(const stage of ['vertex','fragment']){
      for(const field of ['color','normal']){
        const chunk=field+'_pars_'+stage
        shader[stage+'Shader']=shader[stage+'Shader'].replace('#include <'+chunk+'>',
          T.ShaderChunk[chunk].replaceAll('varying ','centroid varying '))
      }
    }
  }
  return cloth
}

function drawPerson(rand){
  const pick=a=>a[Math.floor(rand()*a.length)]
  const slim=rand()<.49, scale=(slim?.91:.96)+rand()*.09, breadth=(slim?.91:.98)+rand()*.09
  const skin=pick([0xe5ae8a,0xd39872,0xa66848,0xf2c5a6,0xc48561,0x80503b,0xe9b495])
  const hair=pick([0x36251f,0x231e1a,0x805439,0xcaa776,0x544238,0x29211e,0x998e81])
  const coat=pick([0x26374d,0x626e53,0xb65332,0xc0a480,0x752c40,0x262932,0x477489,0x948e84,0x21544f])
  const pants=pick([0x222630,0x465b73,0x333333,0x314459,0x716558]),shoe=pick([0x392c27,0x242529,0xddd8ce])
  const accent=pick([0xe0aa54,0x993e45,0x42617a,0xded7c5])
  const style=Math.floor(rand()*3),pack=rand()<.36,longHair=slim&&rand()<.72,hat=rand()<.22
  const glasses=rand()<.23
  const phase=rand()*tau,speed=(.98+rand()*.26)*scale,stride=1.09+rand()*.05,rest=rand()-.5
  return {slim,scale,breadth,skin,hair,coat,pants,shoe,accent,style,pack,longHair,hat,glasses,phase,speed,stride,rest}
}

function chooseLook(rand,speaker){
  const look=drawPerson(rand)
  if(speaker){
    // Retain the former floor pair's sequence, including the conditional hair draw.
    drawPerson(rand)
    Object.assign(look,{slim:true,scale:1.032,breadth:.98,skin:0xe5ae8a,hair:0x594236,
      coat:0x283255,pants:0x262b40,shoe:0x242529,accent:0xf5f2e8,
      style:1,pack:false,longHair:false,hat:false,glasses:false})
  }
  // Derive the fit from the existing draw so later actors keep their sequence.
  look.shoulder=look.slim?179:196
  look.cropped=look.style===2
  look.quilt=look.style===1&&!look.slim
  look.collar=look.cropped?tint(look.coat,.79):look.accent
  look.rolltop=look.pack&&look.rest>0
  return look
}

// Bind coordinates in millimetres. Each profile is stitched directly into the same indexed mesh.
function skinBuilder(mesh){
  const bones=[],pos=[],uv=[],rgb=[],idx=[],joints=[],weights=[]
  const seams=[]
  function bone(parent,x,y,z=0){
    const b=new T.Bone()
    b.position.set(x,y,z)
    b.slot=bones.push(b)-1
    parent.add(b)
    return b
  }

  // Rows: height, half width, half depth, depth offset, shade, optional lateral shift.
  function cut(b,c,X,rows,n=12,shape){
    const col=new T.Color(c),start=pos.length/3
    let span=0
    for(const r of rows)span=max(span,r[1]+r[2])
    rows.forEach(([Y,w,d,Z=0,h=1,dx=0],r)=>{
      seams.push(pos.length/3,pos.length/3+n)
      for(let i=0;i<=n;i++){
        const q=i*tau/n,s=sin(q),f=cos(q),p=[X+dx+w*s,Y,Z+d*f,h]
        if(shape)shape(p,s,f,r,q)
        const k=p[3]*(.94+.06*f)
        pos.push(p[0],p[1]+(b.soleOffset||0),p[2]);rgb.push(col.r*k,col.g*k,col.b*k)
        uv.push(i/n*Math.ceil(span*P/190),p[1]/190)
        joints.push(b.slot,0,0,0);weights.push(1,0,0,0)
        const j=start+r*(n+1)+i
        if(r&&i)idx.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
      }
    })
    for(let i=1,end=start+(rows.length-1)*(n+1);i<n-1;i++)
      idx.push(start,start+i+1,start+i,end,end+i,end+i+1)
  }
  function oval(b,c,x,y,z,w,h,d,n=8){
    cut(b,c,x,[-1,-.72,0,.72,1].map(a=>[y+h*a,w*Math.sqrt(1-a*a),d*Math.sqrt(1-a*a),z]),n)
  }
  // Narrow piping on a front-facing surface. Orient each ring across its tangent.
  function piping(b,c,line){
    const rows=line.map(([x,y,z,w],i)=>{
      const lo=line[max(0,i-1)],hi=line[min(i+1,line.length-1)]
      const angle=Math.atan2(hi[0]-lo[0],hi[1]-lo[1])
      return [y,w,w,z,1,x,cos(angle),sin(angle)]
    })
    cut(b,c,0,rows,5,(p,s,f,i)=>{
      const [y,w,,,,x,dx,dy]=rows[i]
      p[0]=x+s*w*dx;p[1]=y-s*w*dy
    })
  }

  function surface(g){
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx);g.computeVertexNormals()
    // UVs wrap on the centre front. Share the normals there, including across the face.
    const normals=g.attributes.normal,v0=new T.Vector3(),v1=new T.Vector3()
    for(let i=0;i<seams.length;i+=2){
      const l=seams[i],r=seams[i+1]
      v0.fromBufferAttribute(normals,l).add(v1.fromBufferAttribute(normals,r)).normalize()
      normals.setXYZ(l,v0.x,v0.y,v0.z);normals.setXYZ(r,v0.x,v0.y,v0.z)
    }
  }
  function bind(chest,limbs){
    const g=mesh.geometry
    surface(g)
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
    // Joint slots are unsigned, unnormalized integers (0–12 on this rig).
    const Joints=bones.length<=256?T.Uint8BufferAttribute:T.Uint16BufferAttribute
    g.setAttribute('skinIndex',new Joints(joints,4))
    mesh.bind(new T.Skeleton(bones))
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,900,0),1100)
    mesh.castShadow=false;mesh.receiveShadow=true
    mesh.scale.setScalar(.001)
    // Carry the lower coat with the stepping thigh rather than letting it pierce the skirt.
    const skinIdx=g.attributes.skinIndex,skinW=g.attributes.skinWeight
    for(let i=0;i<pos.length/3;i++){
      if(joints[i*4]!==chest.slot||pos[i*3+1]>=980)continue
      const px=pos[i*3],k=min(.83,(980-pos[i*3+1])*.004)*min(1,abs(px)/70)
      skinIdx.setY(i,limbs[px>0?1:0].thigh.slot)
      skinW.setXY(i,1-k,k)
    }
  }
  // Keep the woven yarn off the face. Bake warm cheeks, cooler temples
  // and soft orbital shadows into the skin without a second material.
  function complexion(head,look){
    const skin=new T.Color(look.skin)
    for(let i=0;i<pos.length;i+=3){
      const x=abs(pos[i]),y=pos[i+1],z=pos[i+2]
      if(joints[i/3*4]!==head.slot||y<1500)continue
      uv[i/3*2]=uv[i/3*2+1]=.5/128
      if(z<36||abs(rgb[i+1]*skin.r-rgb[i]*skin.g)>.0001)continue
      const spot=(u,v,w,h)=>Math.exp(-(((x-u)/w)**2+((y-v)/h)**2))
      const flush=(.93+look.rest*.29)*spot(46,1590,28,21)+.53*spot(0,1587,14,12)
      const shadow=.19*spot(32,1620,23,14)+.13*spot(0,1576,16,7)+.09*spot(0,1543,21,6)
      const cool=.11*spot(70,1632,19,32)
      rgb[i]*=1+.09*flush-shadow-cool
      rgb[i+1]*=1-.12*flush-shadow-.4*cool
      rgb[i+2]*=1-.055*flush-.67*shadow
    }
  }
  return {bone,cut,oval,piping,bind,complexion,surface}
}

// Tailored waist, folded hems, dropped shoulders and a raised collar.
function coatProfile({style,cropped,shoulder,quilt},waist){
  const hem=style===0?717:cropped?942:860
  const torso=style
    ?[[hem,214,162,0,.62],[hem+12,215,163],[hem+36,211,161]]
    :[[hem,237,196,0,.62],[hem+12,238,197],[hem+36,235,192]]
  torso.push([1001,186,138,0,.82],[1022,187,139],
    [1055,waist+7,131,0,.85],[1110,waist,125],[1205,waist+13,133,4],
    [1300,shoulder+2,142,7],[1351,shoulder+5,126,0,.92],[1389,shoulder-11,110],[1422,126,92],[1455,71,68,6,.68])
  // The down jacket has a lofted shell gathered at the zip and horizontal seams.
  if(quilt){
    torso.splice(2,7,[897,218,170])
    for(let i=0;i<5;i++){
      const y=935+i*87,w=[202,191,187,190,197][i],d=[151,140,137,141,147][i]
      torso.splice(3+i*3,0,[y,w-8,d-7,0,.57],[y+14,w+6,d+6,0,.93],[y+48,w+11,d+11])
    }
  }
  if(cropped)torso.splice(0,5,[hem,204,153,0,.55],[hem+8,207,156],[hem+42,205,151,0,.82],
    [990,204,150,0,.49],[1007,222,167],[1028,220,163],[1046,204,145,0,.7])
  return torso
}

function tailorCoat(builder,chest,look,speaker){
  const {cut,oval,piping}=builder
  const {slim,style,breadth,coat,quilt,cropped,pack}=look
  const waist=(slim?151:176)+(cropped?16:0)
  const torso=coatProfile(look,waist)
  // Cut on the bias: a soft fan from the underarm, vertical flutes below
  // the belt. Ease off at centre front so the zip and shirt lie flat.
  function drape(p,s,f,r,q){
    const y=p[1],tension=max(0,1-abs(y-1070)/175),side=abs(s)
    const gather=sin(5*q+y*.009+look.rest)+.66*cos(8*q-y*.006)
    const fan=cos(3*q-y*.043+look.rest)*tension
    const fold=side*(gather+fan)+.33*sin(6*q+.003*y)
    const billow=(quilt?3:6)*fold
    p[0]=p[0]*(r<3?max(breadth,1):breadth)+s*billow
    p[1]+=s*(r<3?11:4)+sin(3*q+y*.011)*6+side*tension*((style?16:4)*s+10*f)
    if(quilt)p[1]+=min(1,(y-860)/80,(1455-y)/120)*side*21
    p[2]+=f*billow
    p[3]*=(1+.14*fold)*(.74+.26*abs(f))
  }
  cut(chest,coat,0,torso,24,drape)
  // Follow the same folds with the placket, hardware and turned collar edges.
  function front(r,q,offset){
    const [y,w,d,z=0]=torso[r],s=sin(q),f=cos(q),p=[w*s,y,z+d*f,1]
    drape(p,s,f,r,q)
    return [p[0],p[1],p[2]+offset]
  }
  cut(chest,tint(coat,.6),0,torso.map((row,r)=>{
    const [x,y,z]=front(r,0,2)
    return [y,style?5:13,5,z,1,x]
  }),6,(p,s)=>{p[3]*=.9+.45*s})
  if(!style){
    // Brushed buckle and an inset strap at the waist.
    cut(chest,0x94816b,0,[[1050,31,10,142],[1091,31,10,142]],8)
    cut(chest,tint(coat,.67),0,[[1057,24,6,148],[1085,24,6,148]],8)
    for(const r of [3,6,7,8])oval(chest,dark,...front(r,0,7),7,7,4,6)
    cut(chest,tint(coat,.76),0,[[1050,waist+13,139],[1056,waist+14,139],[1087,waist+10,137],[1090,waist+9,136]],18,
      (p,s,f,r,q)=>drape(p,s,f,r+3,q))
  }
  function finishFront(){
    for(const a of [-1,1]){
      const j=torso.length-1
      if(!quilt&&!cropped)cut(chest,tint(coat,1.14),0,[[j-5,.03,4],[j-4,.2,21],[j-3,.39,25],[j-2,.55,32],[j-1,.71,22],[j,.7,9]].map(([r,q,w])=>{
        const [x,y,z]=front(r,a*q,5)
        return [y,w,8,z,1,x]
      }),8,(p,s,f,r)=>{p[2]-=a*s*[0,3,7,11,10,5][r];p[3]*=1-.19*a*s})
      // Keep the pocket mouth on the actual shell, including each down channel.
      const welt=speaker?[2,3,4,5,6].map((r,i)=>front(r,a*(.48+i*.09),2).concat(i&&i<4?6:3)):shellPocket(a)
      piping(chest,tint(coat,.33),welt)
      piping(chest,tint(coat,1.14),welt.map(([x,y,z,w])=>[x-7*a,y,z+6,w*.77]))
    }
    function shellPocket(a){
      // Stop wool pockets below the belt, partway up the long skirt panel.
      if(!style){
        const lo=front(2,a*.51,5),hi=front(3,a*.51,5)
        return [[...lo.map((v,i)=>v*.56+hi[i]*.44),5],[...front(3,a*.8,5),6],[...front(4,a*.85,5),4]]
      }
      const welt=[]
      for(let r=1;r<torso.length;r++){
        const y=torso[r][0]
        if(y>=920&&y<=1120)welt.push([...front(r,a*(.44+(y-920)*.002),4),6])
      }
      return welt
    }
  }
  finishFront()
  if(cropped&&!pack)cut(chest,tint(coat,.73),0,[[1209,55,31,-126,.56],[1242,103,56,-121],[1295,128,81,-115],
    [1335,123,73,-112,.72],[1361,134,91,-101],[1410,139,102,-76],[1450,114,93,-65],[1466,86,66,-52]],16,
    (p,s,f,r,q)=>{
      const tuck=cos(5*q+.37*r)
      p[1]+=s*12+19*s*s;p[2]+=f*9*tuck;p[3]*=1+.22*tuck
    })
  addNeckwear(builder,chest,look,speaker,torso,front)
  if(pack)addBackpack(builder,chest,look)
}

function addNeckwear({cut,oval,piping},chest,{skin,cropped,collar,accent,coat,quilt,style},speaker,torso,front){
  cut(chest,tint(skin,.81),0,[[1425,69,72,8],[1510,57,62,20],[1580,66,66,18]])
  if(cropped||quilt){
    // Windproof funnel with a contrasting fleece lining and a long taped pull.
    cut(chest,tint(coat,.83),0,[[1370,145,111,6,.68],[1410,123,116,8],
      [1474,111,105,4],[1479,109,103,4,.63],[1472,96,91,4,.45]],16,
      (p,s,f)=>{p[1]+=s*7-max(0,f)*21;p[2]+=s*s*5;p[3]*=.94+.13*cos(5*Math.atan2(s,f))})
    cut(chest,accent,0,[[1440,97,96,7],[1485,96,94,5],[1488,81,77,5,.65]],16,
      (p,s,f)=>{p[1]+=s*7-max(0,f)*22})
    piping(chest,dark,[[0,1360,125,5],[0,1410,126,5],[0,1456,114,5]])
    cut(chest,accent,0,[[1379,9,4,131,.65,9],[1386,10,5,131,1,8],[1436,7,5,122]],6)
    if(cropped){
      // A folded rain cape across the shoulders, with a lowered back flap.
      cut(chest,tint(coat,.68),0,torso.slice(-5),24,(p,s,f,r,q)=>{
        const [x,y,z]=front(torso.length-5+r,q,0)
        p[0]=x+s*8;p[1]=y+min(f,0)*36;p[2]=z+f*8
      })
      for(const a of [-1,1])piping(chest,accent,[
        [a*46,1243+a*13,155,4],[a*49,1260+a*13,156,4],[a*42,1305,157,4],[a*51,1378,116,4]])
    }
    return
  }
  if(speaker||style===1){
    // Open shirt between the jacket revers. Follow the front's curved cross-section.
    const bib=[.025,.22,.33,.41,.54,.87]
    cut(chest,collar,0,bib.map((_,i)=>[torso[i+7][0],60,3]),16,(p,s,f,i)=>{
      const [x,y,z]=front(i+7,s*bib[i],6+f*3)
      p[0]=x;p[1]=y;p[2]=z
    })
    cut(chest,collar,0,[[1414,79,79,18],[1443,82,80,16],[1479,71,73,14]],16,
      (p,s,f)=>{p[1]-=max(0,f)*21})
    for(const a of [-1,1]){
      cut(chest,collar,0,[[1384,3,4,114,1,44*a],[1430,24,7,97,1,37*a],[1457,22,6,84,1,36*a]],8,
        (p,s)=>{p[2]-=a*s*8})
    }
    for(const r of [5,6])oval(chest,0x806844,...front(r,0,7),7,7,4,6)
    return
  }
  cut(chest,collar,0,[[1390,106,108,14,.62],[1414,119,112,14],[1435,114,106,15,.8],[1445,115,107,14,.63],
    [1464,111,105,14],[1481,102,100,14],[1493,93,91,15,.87],[1490,78,74,15,.56]],20,
    (p,s,f,r,q)=>{
      p[1]-=max(0,f)*(r<3?46:32)+s*[22,17,8,2,-6,-12,-13,-13][r]
      p[2]+=3*cos(q*6+r*.5);p[3]*=1+.09*sin(q*6)
    })
  cut(chest,accent,0,[[1161,28,8,145,.65,48],[1170,30,9,146,1,47],[1183,30,9,146,.49,46],[1197,30,9,146,.49,45],[1230,31,11,147,1,42],
    [1322,36,14,149,1,35],[1374,42,18,126,1,16],[1415,44,21,106,1,-17]],12,
    (p,s,f,r,q)=>{p[2]+=5*cos(q*4+r*.39)-s*9;p[1]+=17*s;p[3]*=1+.18*cos(q*4+r*.39)})
}

function addBackpack({cut,piping},chest,{rolltop,accent}){
  // Waxed commuter roll-top or a smaller, two-compartment canvas daypack.
  const fabric=rolltop?0x394741:tint(accent,.48)
  const shell=rolltop
    ?[[982,122,55,-169,.58],[1008,148,80,-176],[1130,143,84,-174],[1244,148,76,-169],[1300,151,78,-170],[1360,148,58,-163],[1380,134,37,-160]]
    :[[982,122,55,-169,.58],[1008,155,83,-176],[1146,152,87,-173],[1250,152,87,-170],[1340,122,72,-160],[1360,74,54,-148]]
  // Square the corners without widening the pack into the arm swing.
  cut(chest,fabric,0,shell,16,(p,s,f,r,q)=>{
    const pinch=sin(6*q+r*.94)*s*s
    p[0]=p[0]*(1+.31*f*f)+s*6*pinch;p[2]+=shell[r][2]*f*.31*s*s
    p[1]+=8*s*f+5*pinch;p[3]*=(1+.18*pinch)*(1-.18*s*s)
  })
  piping(chest,dark,[[-47,1342,-184,9],[-36,1392,-170,9],[36,1392,-170,9],[47,1342,-184,9]])
  if(rolltop){
    cut(chest,tint(fabric,1.3),0,[[1295,138,29,-228,.6],[1308,159,38,-225],[1360,156,42,-212],[1374,138,28,-205]],12)
    cut(chest,dark,0,[[1124,17,6,-254],[1287,17,6,-251],[1308,17,6,-265],[1350,17,6,-262],[1376,17,6,-220]],6)
    cut(chest,0x9a9488,0,[[1214,23,9,-258],[1246,23,9,-258]],6)
  }else{
    cut(chest,tint(fabric,.78),0,[[1010,108,23,-246],[1030,124,32,-245],[1155,124,32,-245],
      [1161,123,31,-245,.32],[1167,125,33,-245],[1180,113,28,-245]])
    cut(chest,dark,75,[[1105,8,5,-274],[1163,6,5,-270]],6)
    cut(chest,0xd6caba,0,[[1230,32,5,-257],[1244,32,5,-257]],6)
  }
}

// Spend the front half's samples on anatomical landmarks, from the septum
// out to the temples. The back only has to describe the cranial vault.
const faceArc=[0,.076,.17,.27,.39,.52,.65,.78,.9,.975,1]

function facialProportions({slim,hair,phase}){
  const age=hair===0x998e81?1:.9*cos(phase)**4
  return {age,nose:2*sin(phase)+(slim?-1:2)+age*2}
}

function facePlanes({slim,rest,breadth},{age,nose}){
  const chin=3*rest+(slim?-1:2)
  const hollow=age*3+12*(breadth-.97),brow=slim?0:1.6
  // Sagittal depths in mm. Follow the chin pad, lip sulcus, philtrum,
  // alae and bridge through to the recessed orbit and supraorbital ridge.
  return [
    [115,115,114,113,111,108,103,96],
    [119+chin,119+chin,118+chin,117,114,110,104,96],
    [118,118,117,115,111,108,103,95],
    [122,122,121,119,115,110,104-hollow,95],
    [124,124,123,121,116,110-hollow,104-hollow,95],
    [124,125,124,120,115,112-hollow,106-hollow,96],
    [128,127,125,119,116,113,108-hollow,97],
    [137+nose,133,132,120,118,115,111-hollow*.55,99],
    [148+nose,144+nose,137,121,119,117,113-hollow*.28,101],
    [153+nose,149+nose,135,122,121,119,115,103],
    [150+nose,146+nose,130,123,123,121,116,104],
    [143+nose,139,125,120,119,118,114,102],
    [137,132,121,114,111-age,110,109,98],
    [133,129,120,113,110-age,108,106,96],
    [131,128,122,117,114,111,106,96],
    [131,130,128,126,123+brow,119+brow,112,99],
    [128,128,127,125,122,118,111,99]
  ]
}

function shapeSocket(p,i,r,age){
  const eye=max(0,1-abs(i-4)*.36),fold=max(0,1-abs(i-3.5)*.8)
  if(r>=13&&r<=16)p[3]*=1-eye*[.15+age*.21,.28,.37,.09][r-13]
  if(r>=6&&r<=10)p[3]*=1-fold*(.07+.23*age)
  if(r===9)p[3]*=1-.36*max(0,1-i*.36)
  if(r===12)p[3]*=1+.09*eye
  if(r===4)p[3]*=1-.14*max(0,1-i*.24)
}

function sculptSkull({cut},head,look){
  const {slim,hair,coat,skin,rest}=look
  const jaw=(slim?57:63)+rest*9,stubble=!slim&&(hair+coat)%3===0
  const proportions=facialProportions(look),planes=facePlanes(look,proportions),cheek=slim?75:78
  const skull=[[1506,17,23,81,.64],[1511,jaw-23,41,72,.85],[1518,jaw-11,54,61],[1528,jaw-4,64,55],
    [1540,jaw,76,41],[1548,jaw+2,79,41],[1556,jaw+5,84,38],[1568,(jaw+cheek)*.5+2,89,35],
    [1578,(jaw+cheek*2)/3+1,92,32],[1583,cheek-3,93,31],[1588,cheek-2,94,31],[1594,cheek-1,96,30],
    [1601,cheek,97,30],[1609,79,98,28],[1616,81,98,27],[1624,81,97,27],[1632,82,99,27],
    [1642,83,103,27],[1656,84,102,25],[1682,84,99,22],
    [1711,73,86,19],[1736,52,62,18],[1749,24,28,17],[1752,5,7,16]]
  cut(head,skin,0,skull,32,(p,s,f,r,q)=>{
    const i=Math.round(min(q,tau-q)*32/tau)
    const side=faceArc[i]??sin((16-i)*P/12),front=i<=10?Math.sqrt(1-side*side):cos((i-4)*P/12)
    const [,w,d,z]=skull[r]
    p[0]=Math.sign(s)*side*w
    p[2]=planes[r-2]?.[i]??(z+d*front+max(0,front)*side*side*13)
    if(r<=7)p[1]+=(7-r)*(6*max(0,-front)+side**4*1.35)
    if(i<8)shapeSocket(p,i,r,proportions.age)
    if(stubble&&r<=8)p[3]*=min(1,.55+.067*r-.18*side)
  })
  return skull
}

function shapeMouth({cut,piping},head,{skin,rest,phase,slim},age){
  const lip=new T.Color(skin).multiply(new T.Color(.85,.51,.55))
  const width=(slim?25:26)+rest*2,full=1.1-.32*age+.09*sin(phase)
  const seam=u=>1556+(2+rest*4-age*2)*u*u-1.1*sin(abs(u)*P)**2+.6*u
  const depth=u=>129-10*u*u
  // Taper both lips into the commissures, with the peaks of the bow
  // either side of the philtrum and a fuller, brighter lower roll.
  cut(head,lip,0,[[-8,.58,1,.95],[-4,.9,1,1.31],[0,1,0,.62],[3,.95,1,.84],[6,.74,0,.99]],16,
    (p,s,f,r)=>{
      const u=p[0],bow=r===4?2*sin(abs(u)*5):0
      p[0]=width*u
      p[1]=seam(u)+(p[1]+bow)*full*(1-u*u)
      p[2]=depth(u)-4+4*f+[-5,1.3,-.6,1,-5][r]*(1-u*u)
    })
  piping(head,tint(lip,.28),[-1,-.7,-.35,0,.35,.7,1].map(u=>
    [width*u,seam(u),depth(u)-.25-2.9*u*u,.92-.68*u*u]))
}

function facialFeatures(builder,head,look){
  const {cut,piping}=builder,{skin,glasses,style}=look,{age,nose}=facialProportions(look)
  shapeMouth(builder,head,look,age)
  for(const a of [-1,1]){
    piping(head,tint(skin,.17),[[a*4,1584,136+nose*.4,.65],[a*8,1585,135,1.9],[a*12,1586,135,.7]])
    // Fold the shell around a recessed, shaded concha.
    cut(head,skin,a*81,[[1575,4,6,25,.78],[1581,9,10,25],[1594,11,14,22],[1608,13,16,21],
      [1620,12,16,19],[1630,9,12,18],[1634,4,6,18]],12,(p,s,f,r)=>{
      const hollow=max(0,1-abs(r-3)*.65)*max(0,s*a)**6
      p[0]+=a*((r-2)*1.5-6*hollow);p[3]*=1-.53*hollow
    })
    cut(head,skin,91*a,[[1591,2,2,29,.83],[1599,5,5,31],[1608,3,4,32]],7)
    shapeEye(builder,head,a,look,age)
  }
  if(glasses)spectacles(builder,head,style)
}

function shapeEye({cut,piping},head,a,{slim,hair,skin,phase,rest},age){
  const open=1-.15*age+.08*sin(phase),tilt=1.2+rest*2
  const eyeZ=x=>117-.25*(abs(x)-32)-.012*(abs(x)-32)**2
  function line(c,points){
    piping(head,c,points.map(([x,y,d,w])=>[a*x,1623+y*open+tilt*(x-32)/15,eyeZ(x)+d,w]))
  }
  cut(head,0xc9bfb1,a*32,[[-4.7,5,1,0,.74],[-3,12,2],[0,15,2.4],[3.6,10,2,0,.78],[5,4,1,0,.58]],10,
    (p,s)=>{p[2]+=eyeZ(p[0]);p[1]=1623+p[1]*open+a*s*tilt})
  line(tint(skin,.52),[[19,4,-1,.3],[25,8,-.4,.65],[34,9,-.6,.8],[42,7,-.6,.6],[49,2,-1,.3]])
  const iris=sin(phase)>.4?0x465b56:0x594033
  cut(head,iris,a*31,[[-4.4,3,1],[-2,5,1.5],[1,5.6,2],[4.5,4,1]],10,
    (p,s,f)=>{p[1]=1623+p[1]*open;p[2]+=eyeZ(p[0])+1.5;p[3]*=1-.92*max(0,f)**4})
  // Both corneal glints reflect the same high, off-axis light.
  const x=a*31-1.6
  cut(head,tint(0xfffcf4,1.25),x,[[1624,.6,.4,eyeZ(x)+3.3],[1625,1.25,.7,eyeZ(x)+3.3],
    [1626,.5,.3,eyeZ(x)+3.3]],5)
  line(tint(skin,.81),[[17,0,-1,.7],[23,-3.6,1,1.4],[32,-5,1.3,1.7],[41,-3.5,.9,1.5],[47,0,0,.7]])
  line(tint(skin,.72),[[17,0,-1,1],[24,5,.8,2.3],[32,6,1,2.6],[40,4,.9,2.4],[48,0,-1,1]])
  line(tint(hair,.24),[[17,0,0,.5],[24,3.8,2.2,.95],[32,4.7,2.8,1.15],[40,3.2,2.1,1.1],[48,0,0,.6]])
  if(age>.42)line(tint(skin,.62),[[21,-9,0,.35],[30,-11,.4,.7],[40,-10,1,.6],[49,-6,0,.3]])
  const rise=(slim?2:0)+sin(phase)*2+a*rest,w=(slim?2.1:2.9)+rest
  piping(head,tint(hair,.6).lerp(new T.Color(skin),.09),[[13,1638,126,.7],[21,1640,126,w],[33,1642+rise,123,w],
    [43,1643+rise,119,w*.77],[55,1637+rise,109,.6]].map(([u,y,z,r])=>[a*u,y,z,r]))
}

function spectacles({cut,piping},head,style){
  const frame=[0x49332b,dark,0x504843][style],square=[.1,.38,0][style]
  piping(head,frame,[[-12,1626,136,1.6],[0,1629,139,1.7],[12,1626,136,1.6]])
  for(const a of [-1,1]){
    const rim=[]
    for(let j=0;j<=16;j++){
      const q=tau*j/16,u=cos(q),v=sin(q)
      rim.push([a*(35+24*u*(1+square*v*v)),1622+(19-10*square)*v*(1+square*u*u)+u,
        130-6*u,(style===2?1.25:1.9)+.45*v])
    }
    piping(head,frame,rim)
    piping(head,frame,[[59*a,1625,124,2.4],[66*a,1626,122,2.5],[75*a,1626,116,2]])
    cut(head,frame,0,[[0,2,2,116,1,a*75],[0,2,2,87,1,a*86],[0,2,2,43,1,a*89],[0,2,2,18,1,a*86]],6,
      (p,s,f,r)=>{p[1]=[1626,1629,1632,1624][r]+2*f;p[2]-=2*f})
  }
}

function combHair({cut},head,{hair,style,slim,longHair,hat,accent,coat},skull){
  const part=hair%2?1:-1,tied=slim&&style===1
  // Preserve warm reflections even on the darkest dyes.
  const dye=new T.Color(hair).lerp(new T.Color(0x725440),.105)
  combCrown(cut,head,dye,part,style,hat,slim,skull)
  sideLocks(cut,head,dye,longHair,part,style,hat)
  if(!hat&&!tied)sweptLocks(cut,head,dye,part,style)
  gatherHair(cut,head,dye,part,style,hat,tied,longHair)
  if(!slim)trimBeard(cut,head,dye,skull,style,(hair+coat)%3)
  if(hat)cut(head,accent,0,[[1643,98,118,19,.44],[1647,108,128,19,.76],[1653,110,130,19],
    [1681,108,128,19],[1686,106,126,19],[1687,100,119,19,.53],[1695,102,121,18,.85],
    [1727,99,117,13],[1764,85,96,3],[1788,59,71,-13],[1796,31,42,-25],[1791,9,14,-28]],36,
    (p,s,f,r,q)=>{
      const fold=max(0,r-6),rib=cos(18*q+fold*.36),crease=cos(q*6+fold*.44)
      p[1]+=f*17+s*part*7+fold*crease*.76
      p[0]+=part*fold*4+s*(rib+crease*fold*.92)
      p[2]+=f*(rib+crease*fold*.95)
      p[3]*=1+(r<6?.22:.08)*rib+.038*fold*crease
    })
}

function combCrown(cut,head,dye,part,style,hat,slim,skull){
  const lift=hat?0:[0,10,16][style]
  function roots(p,s,f,r,q,wave){
    const temple=max(0,1-abs(f-.32)*6),front=T.MathUtils.smoothstep(f,.37,.81)
    const peak=7*cos(7*q)+3*sin(13*q)-part*s*9
    const edge=1556+81*T.MathUtils.smoothstep(f,-.94,-.04)-32*temple+
      front*(55-peak+(slim?5:0))+2*sin(17*q)-6*abs(s)
    const y=edge+((hat?max(edge+4,1676+f*20):1714)-edge)*[0,.045,.22,.52,.79,1][r]
    const j=skull.findIndex(row=>row[0]>=y),[Y,W,D,Z]=skull[j-1],[H,U,V,L]=skull[j]
    const t=(y-Y)/(H-Y),thick=[-3,3,5,7,9,10][r]+(wave+lift*.18)*min(1,r*.4)
    p[0]=s*(W+(U-W)*t+thick)
    p[1]=y
    p[2]=Z+(L-Z)*t+f*(D+(V-D)*t+thick)+max(0,f)*s*s*12
  }
  const rows=Array.from({length:6},()=>[0,1,1])
  if(!hat)rows.push([1731,76,88,16],[1749,59,68,14],[1760,34,40,12],[1763,6,8,11])
  cut(head,dye,0,rows,44,(p,s,f,r,q)=>{
    const crown=max(0,min(r-2,10-r))*.25,front=max(0,f)
    const groove=max(0,1-abs(s*part-.42)*7)*front
    const flow=q+part*front*crown*.54+.07*sin(r*1.1+q*3)*style
    const wave=cos(17*flow)+.64*sin(11*flow+1)+.52*cos(7*flow)
    if(r<6)roots(p,s,f,r,q,wave)
    else p[0]-=part*(r-5)*(1+lift*.15)
    p[1]+=crown*(lift+wave*(2+style)-part*s*7-9*groove)
    p[2]+=front*crown*(lift*.58+wave*2-6*groove)
    p[3]*=[.4,.65,.82,.97,1,1.1,1.24,1.3,1.2,1][r]*(1+.31*wave)*(1-.55*groove)
    if(hat){
      const tuck=.24*T.MathUtils.smoothstep(p[1]-f*18-s*part*8,1642,1666)
      p[0]*=1-tuck;p[2]+=(16-p[2])*tuck
    }
  })
}

// Overlapping fans turn away from the part, roll forward and flatten into the crown.
function sweptLocks(cut,head,dye,part,style){
  const rise=[0,8,15][style],fall=[-4,-3,9][style]
  for(let i=0;i<6;i++){
    const u=i/5,side=i===5?1:-1,x=part*(side===1?60:10-100*u)
    const root=side===1?part*47:x*.53+part*24,arc=part*side*[6,12,9][style]
    const y=1685+5*sin(4*i)-fall-18*u*u,z=122-.008*x*x
    cut(head,dye,0,[[y,1,1,z,.59,x],[y+6,10,5,z+4,.9,x-arc*.4],
      [1704-12*u,18,9,z+5,1.1,x-arc*.62],[1726+rise*.6-14*u,20,15,109-.005*x*x,1,x*.68-arc*.45],
      [1746+rise-15*u,20,24,77-.005*x*x,1.25,root+arc*.5],
      [1755+rise-12*u,17,23,48,1.13,root*.81],[1751,8,12,13,.83,root*.6]],8,(p,s,f,r,q)=>{
      p[1]+=s*part*side*min(6,r*2)
      p[3]*=.94+.35*cos(q*3+i*.7+r*.23)+.2*f
    })
  }
}

function sideLocks(cut,head,hair,loose,part,style,hat){
  for(const a of [-1,1]){
    const rows=loose
      ?[[1444+style*36+part*a*22,2,4,30,.63,a*98],[1501+style*23,10,14,39,.91,a*103],
        [1558,14,21,53,.83,a*91],[1599,12,21,47,1,a*89]]
      :[[1593+style*6,1,3,47,.57,a*77],[1611,5,8,51,.83,a*79]]
    rows.push([1625,8,13,51,1,a*80],[1647,10,20,48,1,a*80],[1678,10,23,46,1,a*74],[1708,6,16,38,1,a*68])
    cut(head,hair,0,rows,10,(p,s,f,r,q)=>{
      const wave=cos(q*4+r*.58)
      p[3]*=.92+.32*wave;p[0]+=a*(2*wave+3*sin(r*1.8))
      if(hat)p[0]*=1-.22*T.MathUtils.smoothstep(p[1],1640,1666)
    })
  }
}

function gatherHair(cut,head,hair,part,style,hat,tied,longHair){
  if(!longHair){
    if(!tied||hat)return
    cut(head,hair,part*6,[[1629,15,18,-99],[1640,34,33,-108],[1663,48,44,-111],
      [1690,50,45,-109],[1714,38,37,-100],[1724,21,22,-96],[1720,7,9,-97]],20,
      (p,s,f,r,q)=>{
        const twist=cos(q*8+r*1.13)+.6*sin(q*5+r*.64)
        p[3]*=.92+.3*twist;p[0]+=s*twist*3;p[2]+=f*twist*4
      })
    return
  }
  cut(head,hair,0,[[1369,81,28,-76,.64],[1396,103,49,-73],[1457,114,71,-53],
    [1514,106,72,-55],[1572,100,71,-47],[1620,96,75,-40],[1670,85,66,-34],[1719,50,40,-23]],32,
    (p,s,f,r,q)=>{
      const flow=q+.09*sin(r*1.57+3*q)*style+.04*r
      const wave=cos(13*flow)+.6*sin(7*flow)
      p[3]*=.95+.35*wave;p[0]+=s*wave*5+part*5*sin(r*1.42);p[2]+=f*wave*7
      if(hat){
        const tuck=.46*T.MathUtils.smoothstep(p[1],1610,1665)
        p[0]*=1-tuck;p[2]+=(16-p[2])*tuck
      }
      if(r<3)p[1]+=(3-r)*(8*cos(q*5)+5*s+[0,11,26][style])
    })
}

function trimBeard(cut,head,hair,skull,style,variant){
  if(variant)return
  const length=[4,12,7][style]
  // Use heights rather than indices: the face may carry extra cheek rows.
  const jaw=[1506,1512,1525,1541,1556,1574,1599].map(y=>skull.find(row=>row[0]>=y))
  cut(head,hair,0,jaw,28,(p,s,f,r,q)=>{
    const cheek=abs(s)**3,front=max(0,f),grain=cos(13*q+r*.25)
    const depth=5+length*max(0,1-r*.32)+grain
    p[0]+=s*depth;p[2]+=f*depth+front*s*s*15
    p[1]+=cheek*r*4.5-length*max(0,1-r*.36)
    if(r>=3){
      p[1]-=(r-2)*(16-13*cheek)
      p[2]-=front*(r-2)**2*1.1
    }
    const tuck=T.MathUtils.smoothstep(.27-f,0,.29)
    p[0]*=1-.65*tuck;p[2]+=(84-p[2])*tuck
    p[1]+=(1545-p[1])*tuck*.9
    p[3]*=(r===6?.6:.92)+.24*grain
  })
}

function buildLimbs({bone,cut},hip,chest,{shoulder,breadth,pack,coat,skin,pants,shoe,collar,quilt,cropped,rest}){
  const limbs=[]
  function footwear(foot,X,a){
    const sport=shoe===0xddd8ce||pack
    const rubber=sport?0xece9df:0x282728
    // Narrow heel, tucked arch and room over the big toe. Keep the two
    // ground pivots on the centreline at z=-77 and +195.
    function last(p,s,f,r){
      p[0]+=s*(9*f-6*cos(f*4))-a*max(0,f)*abs(s)*8
      if(r>1)p[3]*=.93+.14*f
    }
    const welt=sport?35:23
    cut(foot,sport?0x67635e:dark,X,[[0,58,136,59],[6,64,142,59],[11,64,142,59]],12,last)
    cut(foot,rubber,X,[[9,63,141,59,.71],[13,65,143,59],[welt,64,141,59],[welt+3,60,138,59,.81]],12,
      (p,s,f,r)=>{
        last(p,s,f,r)
        if(r>1&&sport)p[1]+=7*max(0,-f)-5*f
      })
    cut(foot,shoe,X,[[welt-9,60,137,59],[welt+6,62,139,59],[57,60,137,58],[67,58,122,46],
      [78,56,96,24],[99,53,78,2],[125,50,60,-5],[164,48,54,-5,.68]],12,last)
    // Raised heel counter and contrasting tongue beneath three lace bars.
    cut(foot,tint(shoe,sport?.55:1.55),X,[[welt,45,24,-55],[59,48,25,-56],[84,41,20,-60],[93,32,14,-63]],8)
    cut(foot,tint(shoe,.58),X,[[71,34,8,134],[85,32,11,101],[108,27,11,68],[123,25,9,55]],6)
    for(const [y,w,z] of [[77,34,125],[88,32,102],[99,29,81]])
      cut(foot,sport?rubber:tint(shoe,1.9),X,[[y-3,w,6,z],[y+3,w,6,z-5]],6,
        (p,s)=>{p[2]-=16*s*s})
  }
  for(const a of [-1,1]){
    const X=a*94,A=a*(shoulder+7)*breadth
    const thigh=bone(hip,X,0),shin=bone(thigh,0,-435),foot=bone(shin,0,-435)
    foot.soleOffset=920-2*435-84
    const arm=bone(chest,A,315),elbow=bone(arm,0,-305)
    if(pack)cut(chest,dark,a*134,[[1050,17,18,44],[1160,24,17,100],[1310,25,17,123],[1400,24,20,90],[1424,24,47,18],[1425,21,45,-29],[1403,18,37,-68]])
    // Pitch each fold independently. Compression gathers on the inside
    // of the elbow; the outside remains taut across the point of the joint.
    function sleeve(rows){
      return (p,s,f,r,q)=>{
        const [y,,,,,,pitch,roll,crease=0]=rows[r],outside=s*a
        if(y<=831){
          const ridge=sin(4*q+y*.018)+.7*cos(3*q-y*.014)
          p[0]+=s*2*ridge;p[2]+=f*2*ridge
          p[1]+=7*f-a*s*5;p[3]*=1+.09*ridge
          return
        }
        const pinch=crease*(.31+.46*f),ease=min(1,(y-831)/25)
        const grain=sin(3*q*a+y*.016+rest+a*.67)+.64*cos(5*q*a-y*.009)
        const d=ease*(loft+3.6*grain+pinch)
        p[0]+=s*d;p[2]+=f*d
        p[1]+=outside*pitch*(.85+.22*a)+roll*f+ease*4*sin(2*q*a+rest)
        p[3]*=(1+ease*(.11*grain+.031*pinch))*(.91+.14*outside)
      }
    }
    const loft=quilt?9:cropped?4:0
    const upper=[
      [997,33,38,-8,.6,0,-6,5],[1021,51,55,-7,.88,0,-7,7],[1051,57,63,-5,1,0,-8,6,6],
      [1075,56,62,-4,1,0,5,0,-10],[1093,60,66,-2,1,0,10,-4,6],[1122,57,63,0,1,0,-6,4,-8],
      [1151,61,68,0,1,0,-17,9,5],[1236,65,75,1,1,0,-8,7],
      [1318,71,81,1,1,-a*6,-12,1],[1361,68,77,0,1,-a*14,-18,-3],
      [1392,55,64,0,1,-a*28,-16,-4],[1412,32,39,0,.94,-a*49,-9,-2]]
    const lower=[
      [790,39,44,0,.6,0,-5,7],[797,42,47,0,1,0,-5,7],[826,42,47,0,1,0,-5,7],
      [831,40,45,0,.6,0,-5,7],[850,50,54,0,1,0,-8,6,5],[872,47,51,0,1,0,3,-2,-7],
      [892,51,55,0,1,0,10,-6,5],[965,56,61,0,1,0,-11,6,4],[988,55,59,0,1,0,-5,8,-9],
      [1010,56,63,0,1,0,7,5,4],[1043,52,57,-3,.92,0,7,3],[1076,44,48,-4,.79,0,0,0],
      [1098,25,29,-4,.6,0,0,0]]
    cut(arm,coat,A,upper,12,sleeve(upper))
    cut(elbow,coat,A,lower,14,sleeve(lower))
    cut(elbow,tint(collar,.74),A,[[779,31,36],[785,33,38],[804,34,40]],10)
    // The palm narrows at the wrist. The fingers curl progressively inwards,
    // with shorter outer knuckles and a separate, opposed thumb.
    cut(elbow,skin,A,[[712,11,30,-1,.78,-a*3],[725,17,40],[741,19,41,1],[758,21,36,2,1,-a*2],
      [777,18,31,-2,.87],[792,21,30],[810,23,32]],10,
      (p,s,f,r)=>{if(r<2)p[1]-=8*f;p[0]+=a*f*4})
    for(let i=0;i<4;i++){
      const z=27-i*18,y=721+[0,-3,1,12][i],w=[9.4,9.7,9,7.9][i],len=[65,71,66,54][i]
      const curl=21+i*4,tip=z+(i-1.5)*2-4
      cut(elbow,skin,A+a*(4-i*2),[[y-len,3,5,tip,.79,-a*curl],[y-len+6,w*.87,w*.86,tip+1,.94,-a*(curl-8)],
        [y-.58*len,w,w,z-1,1,-a*10],[y-.43*len,w,w,z,.83,-a*5],
        [y-.22*len,w*.89,w*.93,z,1,-a*2],[y,w+2,w,z,1.08],[y+15,w,w,z]],6)
    }
    cut(elbow,skin,A,[[692,5,6,43,.76,-a*28],[699,10,10,44,1,-a*26],[711,11,11,46,1,-a*23],[720,11,12,43,.86,-a*22],
      [738,13,16,36,1,-a*17],[760,14,18,23,1,-a*11],[775,9,12,14,1,-a*6]],8)
    // A wider relaxed leg breaks over the instep. Behind the knee
    // the same diagonal folds pinch together rather than circling the leg.
    function trouser(rows){
      return (p,s,f,r,q)=>{
        const [y,,,,,,pitch,roll,crease=0]=rows[r],outside=s*a
        const ankle=max(0,1-abs(y-135)/112),knee=max(0,1-abs(y-485)/138)
        const pinch=crease*(.35+.47*f*(ankle-knee))
        const grain=cos(4*q+.36)+.65*sin(3*q*a+y*.013+rest+a*.84)
        const d=room*min(1,(970-y)/450)+grain*(2+ankle)+pinch
        p[1]+=outside*pitch*(.85-.24*a)+roll*f+5*sin(q*2*a+rest+a*.55)
        p[0]+=s*d;p[2]+=f*d
        p[3]*=(1+.1*grain+.032*pinch)*(.91+.12*outside)
      }
    }
    const room=6+10*rest
    const leg=[
      [426,38,43,6,.64,0,0,0],[451,60,68,8,.95,0,5,2],[482,69,77,8,1,0,10,5,5],
      [507,67,76,6,1,0,-6,3,-11],[527,71,78,4,1,0,-12,-2,6],[555,71,77,3,1,0,4,-7,-9],
      [581,75,83,1,1,0,15,-9,4],[690,88,98,0,1,0,-8,4],[811,97,115,-5,1,0,-15,6],
      [912,95,115,-10,1,0,0,0],[967,75,89,-8,1,0,0,0]]
    const calf=[
      [88,60,68,-3,.53,0,-4,11],[95,62,69,-3,1,0,-4,11],[114,61,68,-2,1,0,-6,10],
      [123,59,65,-1,1,0,-6,10,-7],[143,62,69,0,1,0,-11,6,8],[166,59,65,-2,1,0,4,2,-10],
      [188,60,66,-4,1,0,13,-2,6],[238,56,64,-7,1,0,-8,3],[322,65,76,-12,1,0,-12,5],
      [384,64,73,-7,1,0,13,5,5],[412,61,67,-2,1,0,1,2,-10],[436,66,72,1,1,0,-10,-3,7],
      [467,66,71,5,1,0,-3,2],[497,58,65,5,.9,0,0,0],[523,36,41,4,.65,0,0,0]]
    cut(thigh,pants,X,leg,10,trouser(leg))
    cut(shin,pants,X,calf,10,trouser(calf))
    footwear(foot,X,a)
    limbs.push({a,thigh,shin,foot,arm,elbow})
  }
  return limbs
}

// A short horseshoe fading into the scalp above the ears. Follow the
// actual cranial sections so the exposed dome has no second shell.
function recedingHair({cut},head,hair,skull){
  const rows=skull.filter(([y])=>y>=1556&&y<=1736)
  cut(head,hair,0,rows,36,(p,s,f,r,q)=>{
    const edge=1709-46*f-17*s*s+3*sin(7*q)
    const nape=1558+69*T.MathUtils.smoothstep(f,-.94,0)
    const band=min(p[1]-nape,edge-p[1],(.43-f)*115)
    const grain=cos(15*q+.29*r)+.45*sin(9*q-.34*r)
    const lift=T.MathUtils.clamp(band*.48,-12,6)+grain
    p[0]+=s*lift;p[2]+=f*lift+max(0,f)*s*s*12
    p[3]*=.87+.25*grain
  })
}

function modelHead(builder,head,look){
  const skull=sculptSkull(builder,head,look)
  facialFeatures(builder,head,look)
  builder.complexion(head,look)
  if(look.receding)recedingHair(builder,head,look.hair,skull)
  else combHair(builder,head,look,skull)
}

// Static cast of the same head, without a skeleton or an animation callback.
// Centre the millimetre bind coordinates on the gallery's head pivot, facing -Z.
export function seatedHead(look){
  const builder=skinBuilder(),g=new T.BufferGeometry()
  modelHead(builder,{slot:0},look)
  builder.surface(g)
  return g.translate(0,-1629,-27).rotateY(P).scale(.001,.001,.001)
}

// Only the finished rig survives construction. The builder owns all scratch arrays.
function buildRig(cloth,rand,speaker){
  const root=new T.Group(),mesh=new T.SkinnedMesh(new T.BufferGeometry(),cloth)
  const builder=skinBuilder(mesh)
  const {bone,cut}=builder
  const hip=bone(mesh,0,920),chest=bone(hip,0,120),head=bone(chest,0,480,24)
  const look=chooseLook(rand,speaker)
  cut(hip,look.pants,0,[[847,156,95,-7],[914,192,132,-10],[1025,168,113]],16)
  tailorCoat(builder,chest,look,speaker)
  modelHead(builder,head,look)
  const limbs=buildLimbs(builder,hip,chest,look)
  builder.bind(chest,limbs)
  return {root,mesh,hip,chest,head,limbs,look}
}

function speakerPose({root,hip,chest,head,limbs,look:{phase}},x,z){
  // Right wing: soles on the .80 m landing, left fingertips on the 1.89 m desk.
  root.position.set(x,.8,z)
  hip.position.y=954
  chest.rotation.x=.115
  for(const {a,foot} of limbs)foot.rotation.y=a*.1
  limbs[1].arm.rotation.x=-.46
  limbs[1].elbow.rotation.set(-1.2105,-P/2,0)
  const {arm,elbow}=limbs[0]
  return function animate(time){
    const v=time+phase,notes=max(0,cos(.65*v))**12
    const beat=(.5+.5*sin(1.47*v))**3*(1-notes)
    head.rotation.set(-.065+.36*notes+.024*sin(3*v),-.18+.32*sin(.57*v)*(1-notes),.025*cos(v))
    arm.rotation.set(-.38-.12*beat,.24+.09*sin(.94*v),-.12)
    elbow.rotation.set(-1.52-.36*beat+.16*notes,-.25-.27*beat,.08)
  }
}

function walkerPose({root,mesh,hip,chest,head,limbs,look},contact,actorView,x,z,t,range){
  const {phase,speed,scale,stride,rest,pack}=look
  const dx=sin(t),dz=cos(t),swing=pack?.225:.31

  // Slow the gait as the walker turns at each end of the route.
  function place(v){
    const cycle=range?v%(4*range):0
    const distance=abs(cycle-2*range),offset=range-distance
    const turn=range?min(1,distance/.32,cycle/.32,(4*range-cycle)/.32):0
    root.position.set(x+dx*offset,root.position.y,z+dz*offset)
    const ease=turn*turn*(3-2*turn)
    const heading=cycle<2*range?0:P
    const direction=cycle<range||cycle>=2*range&&cycle<3*range?-1:1
    root.rotation.y=t+(range?heading+direction*(1-ease)*P/2:0)
    return turn
  }

  const pitchRotation=new T.Quaternion(),lateral=new T.Vector3(1,0,0)
  function poseLeg({a,thigh,shin,foot},u,turn,sway,height){
    // Roll from heel onto sole, then pivot on the toe before lifting the knee.
    const f=(u+(a<0?.5:0))%1,h=max(0,(f-.56)/.44),lift=sin(P*h)
    const pitch=turn*(h?.205*cos(P*h)+.24*lift+.055:.26*max(0,(f-.42)/.14)**2-.15*max(0,1-f/.12)**2)
    const c=cos(pitch),s=sin(pitch)
    const pivot=pitch<0?-77:195
    const ankle=84*c+pivot*s+turn*lift*(69+24*cos(P*h))
    const reach=h?(h*h*(3-2*h)-.28)-.44*h:.28-f
    const forward=(range?stride*1000*reach*turn:rest*a*110)+pivot*(1-c)+84*s
    const down=height-ankle, side=-sway-a*turn*32
    const radial=Math.sqrt(down*down+side*side)
    const bend=Math.acos(min(1,Math.sqrt(radial*radial+forward*forward)/870))
    thigh.rotation.set(-Math.atan2(forward,radial)-bend,0,Math.atan2(side,down),'ZXY')
    shin.rotation.x=2*bend
    // Undo knee flexion and lateral weight transfer before rolling the sole.
    foot.rotation.set(-thigh.rotation.x-shin.rotation.x,0,-thigh.rotation.z)
    foot.quaternion.multiply(pitchRotation.setFromAxisAngle(lateral,pitch))
  }

  function pose(time,v,turn){
    const u=(v/(scale*stride)+phase)%1,wave=cos(tau*(u-.035)),breath=sin(time*2.15+phase)
    const travel=sin(tau*u),sway=range?36*travel*turn:rest*45
    const height=range?946-(45-45*travel*travel)*turn:944
    hip.position.set(sway,height,0)
    const shoulderBeat=cos(tau*(u-.065))*turn
    chest.rotation.set(.049*turn+.009*breath,.116*shoulderBeat+.03*sin(v),.026*travel*turn+rest*.024)
    head.rotation.set(.02+.032*sin(1.6*v),.18*sin(.83*v)+.072*sin(1.73*v)-chest.rotation.y,.036*cos(v))
    for(const limb of limbs){
      const {a,arm,elbow}=limb
      poseLeg(limb,u,turn,sway,height)
      arm.rotation.set(.138+a*swing*shoulderBeat+.021*breath,-a*.13,a*(.137+.018*cos(v+a))+.022*travel*turn)
      elbow.rotation.set(-.31-.113*turn*(1-a*wave)+.036*sin(v+a),-a*.09,-a*.075)
      if(!range&&a===1){arm.rotation.x=-.17+.08*sin(v);elbow.rotation.x=-1.05+.19*cos(v);arm.rotation.y=-.42}
    }
  }

  return function animate(time,check=true){
    const v=time*speed+phase,turn=place(v)
    // Test the same fixed sphere as Three, after placing the root for this frame.
    // The contact plane can still be visible outside the body's frustum.
    if(check&&mesh.frustumCulled&&!mesh.castShadow){
      root.updateWorldMatrix(false,false)
      mesh.updateWorldMatrix(false,false)
      if(!actorView.intersectsObject(mesh)){
        contact.updateWorldMatrix(false,false)
        return false
      }
    }
    pose(time,v,turn)
  }
}

export function populateScenes(geometry,rooms,{out,hall,pmPreview,ground,visitor,redHall}){
  const {rand,plane,shade}=geometry
  const {interior}=rooms

  const actorView=new T.Frustum(),actorMatrix=new T.Matrix4()
  const bodyPose=new WeakMap()
  const walkers=[pmPreview]
  const movingRoots=new Map([[out,[]],[ground,[]],[interior,[]],[visitor,[]],[hall,[]],[redHall,[]]])
  const raisedWalk=new T.Group()
  raisedWalk.position.y=.023
  out.add(raisedWalk)
  const cloth=wovenCloth()

  let chamberSpeaker
  function person(scene,x,z,t,range=0,speaker=false){
    const rig=buildRig(cloth,rand,speaker)
    const {root,mesh,look}=rig
    const contact=new T.Mesh(plane,shade)
    contact.rotation.x=-P/2;contact.scale.set(1.05,1.42,1);contact.position.y=.014
    root.add(mesh,contact);root.scale.setScalar(look.scale);scene.add(root)
    // Each ground route stays on a single level. Carry the contact
    // shadow with the rig, including when it turns at either end.
    if(scene===ground)root.position.y=groundFloor(x,z)-ground.position.y
    if(speaker)chamberSpeaker=root
    const animate=speaker?speakerPose(rig,x,z):walkerPose(rig,contact,actorView,x,z,t,range)
    animate(0,false)
    bodyPose.set(root,animate)
    movingRoots.get(scene===raisedWalk?out:scene).push(root)
  }

  placePeople(person,{out,raisedWalk,hall,interior,ground})
  return {actorView,actorMatrix,bodyPose,walkers,movingRoots,chamberSpeaker}
}

function placePeople(person,{out,raisedWalk,hall,interior,ground}){
  for(const a of [-1,1]){
    const heading=a<0?P:0,reverse=P-heading
    // Ridebanen: outside the limes, inside the bicycle stands; then the centre lane.
    person(out,46.86*a,105-19*a,heading,a<0?19:14)
    person(out,2.4*a,88,reverse,12)
    person(out,19*a,48+a,1.48*a,12)
    person(out,12*a,56+2*a,1.5)
    person(out,12*a+1.3,56+2*a,-1.5)
    // Iron screen at z=25: pass between the two folded leaves, clear of parked cars.
    person(out,.8*a,25,heading,14)
    person(out,13*a,-14,.08*a,18)
    // The passage roadway and Prins Jørgens Gård flags sit 22–23 mm above grade.
    person(raisedWalk,.96*a,-60,reverse,16)
    // Slotskirke and archive links have different axes and depths.
    if(a<0){
      person(out,westLink.axis,westLink.front-.5,P,12)
      person(raisedWalk,-69,-15,-.09,19)
    }else{
      person(out,eastLink.axis,eastLink.z,0,18)
      person(out,75.5,-15,P,19)
    }
    person(hall,11.67*a,3,0,4)
    person(hall,4*a,9.7,a*1.57,2)
  }
  person(hall,1.74,-3,0,0,true)
  for(const a of [-1,1]){
    person(interior,7*a,a<0?-3.12:-4.12,1.57,5)
    person(ground,41,approachRest(a),P/2,1.94)
    person(ground,41+a*3.3,1,0,6.6)
    // Cross the apron behind the approach lanes, inside the arc of granite balls.
    person(out,18*a,-98+2*a,1.47*a,12)
    person(out,9*a,-88,a<0?0:P,4)
  }
}
