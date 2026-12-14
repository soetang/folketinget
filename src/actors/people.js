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
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.83})
}

function drawPerson(rand){
  const pick=a=>a[Math.floor(rand()*a.length)]
  const slim=rand()<.49, scale=(slim?.91:.96)+rand()*.09, breadth=(slim?.91:.98)+rand()*.09
  const skin=pick([0xe5ae8a,0xd39872,0xa66848,0xf2c5a6,0xc48561,0x80503b,0xe9b495])
  const hair=pick([0x36251f,0x231e1a,0x805439,0xcaa776,0x544238,0x29211e,0x998e81])
  const coat=pick([0x283a54,0x56614c,0x995137,0xb69b77,0x842e40,0x22252c,0x436575,0x79736e,0x28504c])
  const pants=pick([0x222630,0x465b73,0x333333,0x314459,0x716558]),shoe=pick([0x392c27,0x242529,0xddd8ce])
  const accent=pick([0xc69b59,0x653842,0x324855,0xb4afa0])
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

  function bind(chest,limbs){
    const g=mesh.geometry
    for(const [name,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['skinWeight',weights,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    // Joint slots are unsigned, unnormalized integers (0–12 on this rig).
    const Joints=bones.length<=256?T.Uint8BufferAttribute:T.Uint16BufferAttribute
    g.setAttribute('skinIndex',new Joints(joints,4))
    g.setIndex(idx);g.computeVertexNormals()
    // UVs wrap on the centre front. Share the normals there, including across the face.
    const normals=g.attributes.normal,v0=new T.Vector3(),v1=new T.Vector3()
    for(let i=0;i<seams.length;i+=2){
      const l=seams[i],r=seams[i+1]
      v0.fromBufferAttribute(normals,l).add(v1.fromBufferAttribute(normals,r)).normalize()
      normals.setXYZ(l,v0.x,v0.y,v0.z);normals.setXYZ(r,v0.x,v0.y,v0.z)
    }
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
  return {bone,cut,oval,piping,bind}
}

// Tailored waist, folded hems, dropped shoulders and a raised collar.
function coatProfile({style,cropped,shoulder,quilt},waist){
  const hem=style===0?717:cropped?942:860
  const torso=style
    ?[[hem,214,162,0,.62],[hem+12,215,163],[hem+36,211,161]]
    :[[hem,237,196,0,.62],[hem+12,238,197],[hem+36,235,192]]
  torso.push([1001,186,138,0,.82],[1022,187,139],
    [1055,waist+7,131,0,.85],[1110,waist,125],[1205,waist+13,133,4],
    [1300,shoulder,139,8],[1362,shoulder+7,117,0,.96],[1397,shoulder-13,100],[1424,122,87],[1455,71,68,6,.68])
  if(quilt)for(let y=1328;y>910;y-=87){
    const j=torso.findIndex(r=>r[0]>y), [Y,W,D]=torso[j-1], [Z,U,V]=torso[j]
    const f=(y-Y)/(Z-Y), w=W+(U-W)*f,d=D+(V-D)*f
    torso.splice(j,0,[y,w-8,d-7,0,.64],[y+5,w,d])
  }
  return torso
}

function tailorCoat(builder,chest,look,speaker){
  const {cut,oval,piping}=builder
  const {slim,style,breadth,coat,quilt,cropped,pack}=look
  const waist=slim?151:176
  const torso=coatProfile(look,waist)
  // Bias the folds at the waist, then let the cloth hang nearly straight at the hem.
  function drape(p,s,f,r,q){
    const y=p[1],tension=max(0,1-abs(y-1070)/180)
    const fold=sin(q*7+y*.006)+.56*cos(q*11-y*.003)+tension*sin(q*3+y*.055)
    const billow=(3+2*tension)*fold
    p[0]=p[0]*(r<3?max(breadth,1):breadth)+s*billow
    p[1]+=s*(r<3?11:4)+sin(3*q+y*.011)*6
    p[2]+=f*billow
    p[3]*=(1+.09*fold)*(.86+.14*abs(f))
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
    return [y,style?3:12,4,z,1,x]
  }),6)
  if(!style){
    for(const r of [3,6,7,8])oval(chest,dark,...front(r,0,7),7,7,4,6)
    cut(chest,tint(coat,.76),0,[[1050,waist+13,139],[1056,waist+14,139],[1087,waist+10,137],[1090,waist+9,136]],18,
      (p,s,f,r,q)=>drape(p,s,f,r+3,q))
  }
  for(const a of [-1,1]){
    const j=torso.length-1
    if(!quilt)cut(chest,tint(coat,1.14),0,[[j-5,.03,4],[j-4,.2,21],[j-3,.39,25],[j-2,.55,32],[j-1,.71,22],[j,.7,9]].map(([r,q,w])=>{
      const [x,y,z]=front(r,a*q,5)
      return [y,w,8,z,1,x]
    }),8,(p,s,f,r)=>{p[2]-=a*s*[0,3,7,11,10,5][r];p[3]*=1-.19*a*s})
    const welt=[2,3,4,5,6].map((r,i)=>{
      const point=front(r,a*(.48+i*.09),2)
      point.push(i&&i<4?6:3)
      return point
    })
    piping(chest,tint(coat,.52),welt)
  }
  if(cropped&&!pack)cut(chest,tint(coat,.73),0,[[1240,56,31,-122],[1300,125,72,-116],[1404,137,102,-76],[1450,114,93,-65],[1466,86,66,-52]],14)
  addNeckwear(builder,chest,look,speaker,torso,front)
  if(pack)addBackpack(builder,chest)
}

function addNeckwear({cut,oval},chest,{skin,cropped,collar,accent},speaker,torso,front){
  cut(chest,tint(skin,.81),0,[[1425,69,72,8],[1510,57,62,20],[1580,66,66,18]])
  if(speaker){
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
  }else cut(chest,collar,0,[[1390,106,108,14,.62],[1414,119,112,14],[1435,114,106,15,.8],[1445,115,107,14,.63],
    [1464,111,105,14],[1481,102,100,14],[1493,93,91,15,.87],[1490,78,74,15,.56]],20,
    (p,s,f,r,q)=>{
      p[1]-=max(0,f)*(r<3?46:32)+s*[22,17,8,2,-6,-12,-13,-13][r]
      p[2]+=3*cos(q*6+r*.5);p[3]*=1+.09*sin(q*6)
    })
  if(!speaker&&!cropped)cut(chest,accent,0,[[1161,28,8,145,.65,48],[1170,30,9,146,1,47],[1230,31,11,147,1,42],
    [1322,36,14,149,1,35],[1374,42,18,126,1,16],[1415,44,21,106,1,-17]],12,
    (p,s,f,r,q)=>{p[2]+=5*cos(q*4+r*.39)-s*9;p[1]+=17*s;p[3]*=1+.18*cos(q*4+r*.39)})
}

function addBackpack({cut,oval},chest){
  cut(chest,dark,0,[[982,122,55,-169],[1008,155,83,-176],[1290,152,87,-170],[1360,131,72,-160],[1388,84,54,-148]],16)
  cut(chest,0x423e3d,0,[[1010,108,23,-246],[1030,124,32,-245],[1130,124,32,-245],[1142,113,28,-245,.45]])
  oval(chest,0xb1976e,0,1255,-258,28,17,4)
}

function shapeSocket(p,s,f,r,eye){
  p[2]+=s*s*f*(r<6?13:r<11?20:11)
  if(r>=7&&r<=9){
    const inset=eye*(r===8?1:.56)
    p[2]-=inset*3.4;p[3]*=1-.21*inset
  }
  if(r===6)p[3]*=1+.07*eye
  if(r===10)p[3]*=1-.08*eye
}

function sculptSkull({cut},head,{slim,hair,coat,skin}){
  // Shape the lower jaw separately from the skull. The sockets, brow,
  // cheeks and chin share the same continuous surface.
  const jaw=slim?54:64, stubble=!slim&&(hair+coat)%3===0
  const skull=[[1506,17,26,82,.64],[1511,slim?27:33,44,74,.86],[1525,jaw-10,61,59],[1541,jaw,76,45,.88],
    [1556,jaw+5,84,39],[1574,slim?69:75,91,32],[1599,slim?77:80,97,30],[1612,81,98,27],[1623,81,97,27],
    [1633,82,99,27],[1642,83,103,27],[1658,84,102,25],[1682,84,99,22],
    [1711,73,86,19],[1736,52,62,18],[1749,24,28,17],[1752,5,7,16]]
  cut(head,skin,0,skull,32,(p,s,f,r)=>{
    const side=abs(s),eye=max(0,1-abs(side-.4)*3.1)
    if(r<=4)p[1]+=(5-r)*(9*max(0,-f)+1.4*side*side)
    if(f>0)shapeSocket(p,s,f,r,eye)
    if(stubble&&r<=5)p[3]*=min(1,.7+.08*r-.16*side)
  })
  return skull
}

function facialFeatures({cut,oval,piping},head,{slim,skin,hair,glasses}){
  // Tapered bridge, tip and alae; warm shadows under the nose and at the lips.
  cut(head,skin,0,[[1577,5,8,125,.52],[1582,11,12,128,.71],[1588,12,15,133,.99],
    [1594,10,14,134],[1615,8,10,126],[1632,9,8,122],[1644,11,6,122]],12,
    (p,s,f,r)=>{if(slim){p[0]*=.9;p[2]-=r<4?3:1}})
  const lip=new T.Color(skin).multiply(new T.Color(.85,.55,.57))
  piping(head,lip,[[-22,1555,118,1],[-13,1557,122,3],[-5,1558,123,3.4],[0,1557,124,3],
    [5,1558,123,3.4],[13,1557,122,3],[22,1555,118,1]])
  piping(head,tint(lip,1.22),[[-20,1554,117,1],[-10,1552,123,3.5],[0,1552,123,3.6],[10,1552,123,3.5],[20,1554,117,1]])
  piping(head,tint(lip,.33),[[-22,1556,119,1],[-11,1555,126,1.1],[0,1555,126.7,1.2],[11,1555,126,1.1],[22,1556,119,1]])
  if(glasses)piping(head,dark,[[-13,1626,135,1.8],[0,1629,138,1.9],[13,1626,135,1.8]])
  for(const a of [-1,1]){
    oval(head,skin,(slim?10:11)*a,1586,128,slim?6:7,6,8)
    oval(head,tint(skin,.24),9*a,1583,slim?135:137,3.8,1.9,3)
    cut(head,skin,a*81,[[1573,6,8,26,.76],[1584,10,12,24],[1607,12,16,22],[1627,10,15,19],[1634,6,9,19]],9,
      (p,s,f,r)=>{p[0]+=a*(r-1)*2;p[3]*=1-.22*max(0,-s*a)})
    oval(head,tint(lip,1.03),93*a,1607,24,3,15,9)
    oval(head,skin,96*a,1601,31,3,8,4)
    // The eyelid, iris and brow sit on a sloping plane wrapped around the socket.
    const eyeZ=x=>118-.0064*(x*x-32*32)
    function line(c,points){
      piping(head,c,points.map(([x,y,d,w])=>[a*x,y+(slim&&y>1630?1.8:0),eyeZ(x)+d,slim&&y>1630?w*.79:w]))
    }
    cut(head,0xc8afa0,a*32,[[1618,5,1],[1620,12,2],[1623,15,2.4],[1626,10,2],[1627,4,1]],10,
      (p,s)=>{p[2]+=eyeZ(p[0]);p[1]+=a*s*.85})
    oval(head,0x44332a,a*31,1623,120,5.3,4.8,1.9)
    oval(head,0x201c1c,a*31,1623,121,3.2,3.4,1.6,6)
    line(tint(skin,.62),[[17,1622,-2,.6],[23,1618,-1,1.3],[34,1617,0,1.4],[46,1622,-1,.7]])
    line(tint(hair,.44),[[17,1622,0,.7],[24,1626,2,1.2],[32,1627,3,1.5],[40,1626,2,1.3],[48,1623,0,.8]])
    line(tint(hair,.65),[[13,1638,6,1.4],[23,1640,7,3.1],[37,1642,8,3.4],[48,1640,8,2.6],[56,1636,6,.8]])
    if(glasses){
      const rim=[]
      for(let j=0;j<=16;j++){
        const q=tau*j/16,u=cos(q),v=sin(q)
        rim.push([a*(36+24*u*(1+.25*v*v)),1623+16*v*(1+.35*u*u),130-6*u,1.8])
      }
      piping(head,dark,rim)
      piping(head,dark,[[59*a,1624,124,2],[78*a,1626,118,2]])
      cut(head,dark,0,[[0,2,2,118,1,a*78],[0,2,2,58,1,a*87],[0,2,2,24,1,a*90],[0,2,2,9,1,a*90]],6,
        (p,s,f,r)=>{p[1]=[1626,1628,1626,1612][r]+2*f;p[2]-=2*f})
    }
  }
}

function combHair({cut},head,{hair,style,slim,longHair,hat,accent},skull){
  const part=hair%2?1:-1
  // Trace the hairline from the nape, over each ear to the temples.
  // Sink the roots into the skull and comb the outer rows across the part.
  const sweep=part*(style===2?-.32:.34)
  cut(head,hair,0,[[0,1,1],[0,1,1],[0,1,1],[0,1,1],[0,1,1],[0,1,1],
    [1729,80,94,16],[1751,61,72,14],[1763,34,40,12],[1767,7,9,11]],32,(p,s,f,r,q)=>{
    const fringe=max(0,f-.52)*2,temple=max(0,1-abs(f-.26)*7)
    const edge=1551+87*min(1,max(0,1.34*(f+.78)))+min(1,max(0,(f-.3)*2.8))*47
      -30*temple+fringe*(16*s*part+3*sin(q*8)-(style===1?10:0)+(slim?8:-6))-4*abs(s)+1.8*sin(13*q)
    const wave=cos(13*q+r*.61)+.55*sin(q*9-r*.37)
    if(r<6){
      const y=edge+(1712-edge)*[0,.05,.22,.52,.78,1][r]
      const j=skull.findIndex(row=>row[0]>=y),[Y,W,D,Z]=skull[j-1],[H,U,V,L]=skull[j]
      const t=(y-Y)/(H-Y),thick=[-2,5,9,12,14,14][r]+2*wave
      p[0]=s*(W+(U-W)*t+thick)
      p[1]=y
      p[2]=Z+(L-Z)*t+f*(D+(V-D)*t+thick)+max(0,f)*s*s*12
    }else p[0]+=part*(r-5)*3
    p[1]-=s*part*max(0,min(r-3,9-r))*2.4
    p[3]*=(r===0?.46:r===1?.73:.97)+.15*wave-.32*max(0,1-abs(s-sweep)*8)*max(0,f)
  })
  sideLocks(cut,head,hair,longHair&&!hat)
  if(longHair)cut(head,hair,0,[[1370,94,38,-77,.76],[1401,110,55,-71],[1458,115,76,-49],
    [1540,101,72,-51],[1620,96,79,-39],[1680,88,68,-38],[1719,62,48,-32]],24,
    (p,s,f,r,q)=>{
      const wave=cos(10*q+r*.53)+.6*sin(7*q-r*.78)
      p[3]*=.86+.19*wave;p[0]+=s*wave*4;p[2]+=f*wave*5
      if(r<2)p[1]+=(2-r)*(8*cos(q*5)+6*s)
    })
  else if(slim&&!hat)cut(head,hair,part*6,[[1632,26,24,-88],[1656,47,45,-98],[1690,54,47,-99],
    [1719,39,38,-96],[1731,16,19,-91]],14,(p,s,f,r,q)=>p[3]*=.88+.16*cos(q*6+r*.78))
  if(hat)cut(head,accent,0,[[1647,102,123,19,.52],[1653,109,130,19],[1684,109,129,19],[1690,108,128,19,.95],
    [1692,104,123,19,.62],[1716,103,121,16],[1758,89,101,10],[1786,58,73,-6],[1798,24,31,-19]],28,
    (p,s,f,r,q)=>{
      p[1]+=f*18+s*part*8;p[0]+=part*max(0,r-4)*3
      p[3]*=1+(r<5?.16:.08)*cos(14*q)
    })
}

function sideLocks(cut,head,hair,loose){
  for(const a of [-1,1]){
    const rows=loose
      ?[[1445,4,6,42,.65,a*108],[1536,14,26,39,.83,a*89]]
      :[[1599,4,6,49,.65,a*80],[1605,8,12,57,.83,a*85]]
    rows.push([1619,11,19,53,1,a*84],[1650,13,23,48,1,a*82],[1689,13,24,46,1,a*78],[1716,8,16,38,1,a*72])
    cut(head,hair,0,rows,9,(p,s,f,r,q)=>{
      p[3]*=.9+.21*cos(q*4+r*.52);p[0]+=a*3*sin(q*3+r*.78)
    })
  }
}

function buildLimbs({bone,cut},hip,chest,{shoulder,breadth,pack,coat,skin,pants,shoe,collar}){
  const limbs=[]
  for(const a of [-1,1]){
    const X=a*94,A=a*(shoulder+7)*breadth
    const thigh=bone(hip,X,0),shin=bone(thigh,0,-435),foot=bone(shin,0,-435)
    foot.soleOffset=920-2*435-84
    const arm=bone(chest,A,315),elbow=bone(arm,0,-305)
    if(pack)cut(chest,dark,a*134,[[1050,17,18,44],[1160,24,17,100],[1310,25,17,123],[1400,24,20,90],[1424,24,47,18],[1425,21,45,-29],[1403,18,37,-68]])
    // Opposing diagonal creases on the compressed side of the sleeve.
    function sleeve(p,s,f,r,q){
      const y=p[1],bend=max(0,1-abs(y-1060)/124)
      const ridge=sin(4*q+y*.018)+.7*cos(3*q-y*.014)
      const d=ridge*(2+bend*2)
      p[0]+=s*d;p[2]+=f*d
      p[1]+=7*f-a*s*(5+14*bend*sin(y*.048))
      p[3]*=1+.09*ridge
    }
    cut(arm,coat,A,[[1012,47,54],[1055,56,63,0,.78],[1080,59,65],[1099,53,59,0,.72],[1120,60,67],
      [1260,65,75],[1340,69,79,0,.97,-a*9],[1383,55,66,0,.94,-a*26],[1406,31,43,0,.91,-a*49]],14,sleeve)
    cut(elbow,coat,A,[[790,39,44,0,.6],[797,42,47],[826,42,47],[831,40,45,0,.62],[846,49,53],
      [869,46,51,0,.83],[892,51,55],[974,54,60],[1012,51,57,0,.83],[1050,56,63],[1098,46,51]],14,sleeve)
    cut(elbow,tint(collar,.74),A,[[779,31,36],[785,33,38],[804,34,40]],10)
    // The palm narrows at the wrist. The fingers curl progressively inwards,
    // with shorter outer knuckles and a separate, opposed thumb.
    cut(elbow,skin,A,[[712,11,30,-1,.78,-a*3],[726,17,40],[752,20,39,1],[777,18,31,-2],[810,23,32]],10,
      (p,s,f,r)=>{if(r<2)p[1]-=8*f;p[0]+=a*f*4})
    for(let i=0;i<4;i++){
      const z=27-i*18,y=721+[0,-3,1,12][i],w=[9.4,9.7,9,7.9][i],len=[65,71,66,54][i]
      const curl=21+i*4
      cut(elbow,skin,A+a*(4-i*2),[[y-len,3,4,z-4,.79,-a*curl],[y-len+6,w*.83,w*.86,z-3,.94,-a*(curl-8)],
        [y-.55*len,w,w,z-1,1,-a*8],[y-.39*len,w*.96,w*.95,z,.84,-a*4],[y,w,w,z],[y+15,w,w,z]],7)
    }
    cut(elbow,skin,A,[[692,5,6,43,.76,-a*28],[699,10,10,44,1,-a*26],[720,11,12,43,1,-a*22],
      [738,13,16,36,1,-a*17],[760,14,18,23,1,-a*11],[775,9,12,14,1,-a*6]],8)
    function trouser(p,s,f,r,q){
      const y=p[1],fold=max(0,1-abs(y-493)/125,1-abs(y-135)/68)
      const crease=cos(q*4+.3)+fold*sin(3*q-y*.047)
      p[1]+=fold*(12*s*a+7*f)*cos(y*.068)
      p[0]+=s*crease*2;p[2]+=f*crease*3
      p[3]*=1+.08*crease
    }
    cut(thigh,pants,X,[[439,64,65,3,.78],[471,71,78,6],[510,70,75],[551,75,79,0,.85],[690,88,98],[811,97,115,-5],[912,95,115,-10],[967,75,89,-8]],12,trouser)
    cut(shin,pants,X,[[103,60,65],[127,65,69],[138,59,61,0,.69],[156,65,68],[179,59,64,0,.82],[302,66,78,-10],[361,67,77,-8],[417,62,64],[446,68,72,0,.74],[478,69,75,4],[525,56,60]],12,trouser)
    cut(foot,shoe,X,[[17,61,138,59],[46,62,139,59],[64,59,132,54],[74,57,104,30],[99,53,78,2],[125,50,60,-5],[164,48,54,-5]])
    cut(foot,shoe===0xddd8ce?0xeeeae0:0x282728,X,[[0,59,136,59],[7,65,143,59],[25,65,143,59],[29,62,140,59]])
    cut(foot,tint(shoe,1.35),X,[[72,35,5,136],[88,30,7,102],[101,26,5,79]],6)
    limbs.push({a,thigh,shin,foot,arm,elbow})
  }
  return limbs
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
  const skull=sculptSkull(builder,head,look)
  facialFeatures(builder,head,look)
  combHair(builder,head,look,skull)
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

  function poseLeg({a,thigh,shin,foot},u,turn,sway,height){
    // Roll from heel onto sole, then pivot on the toe before lifting the knee.
    const f=(u+(a<0?.5:0))%1,h=max(0,(f-.56)/.44),lift=sin(P*h)
    const pitch=turn*(h?.205*cos(P*h)+.24*lift+.055:.26*max(0,(f-.42)/.14)**2-.15*max(0,1-f/.12)**2)
    const angle=pitch<0?-pitch:pitch
    const pivot=pitch<0?-77:195
    const ankle=84*cos(angle)+pivot*sin(pitch)+turn*lift*(69+24*cos(P*h))
    const reach=h?(h*h*(3-2*h)-.28)-.44*h:.28-f
    const forward=(range?stride*1000*reach*turn:rest*a*110)+pivot*(1-cos(angle))+84*sin(pitch)
    const down=height-ankle, side=-sway-a*turn*22
    const radial=Math.sqrt(down*down+side*side)
    const bend=Math.acos(min(1,Math.sqrt(radial*radial+forward*forward)/870))
    thigh.rotation.set(-Math.atan2(forward,radial)-bend,0,Math.atan2(side,down),'ZXY')
    shin.rotation.x=2*bend
    foot.rotation.x=pitch-thigh.rotation.x-shin.rotation.x
  }

  function pose(time,v,turn){
    const u=(v/(scale*stride)+phase)%1,wave=cos(tau*(u-.035)),breath=sin(time*2.15+phase)
    const travel=sin(tau*u),sway=range?29*travel*turn:rest*45
    const height=range?943-(43-33*travel*travel)*turn:944
    hip.position.set(sway,height,0)
    chest.rotation.set(.046*turn+.009*breath,.135*wave*turn+.04*sin(v),-.043*travel*turn+rest*.034)
    head.rotation.set(.02+.032*sin(1.6*v),.18*sin(.83*v)+.072*sin(1.73*v)-chest.rotation.y,.036*cos(v))
    for(const limb of limbs){
      const {a,arm,elbow}=limb
      poseLeg(limb,u,turn,sway,height)
      arm.rotation.set(.138+a*swing*wave*turn+.021*breath,-a*.13,a*(.122+.025*cos(v+a)))
      elbow.rotation.set(-.31-.13*turn*(1-a*wave)+.045*sin(v+a),0,-a*.092)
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

export function populateScenes(geometry,rooms,{out,hall,pmPreview,ground,lifts,visitor,redHall}){
  const {rand,plane,shade}=geometry
  const {interior}=rooms

  const actorView=new T.Frustum(),actorMatrix=new T.Matrix4()
  const bodyPose=new WeakMap()
  const walkers=[pmPreview]
  const movingRoots=new Map([[out,[]],[ground,lifts.map(car=>car.cabin)],[interior,[]],[visitor,[]],[hall,[]],[redHall,[]]])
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
      person(out,-73.5,-74,P,12)
      person(raisedWalk,-69,-15,-.09,19)
    }else{
      person(out,73,-69,0,18)
      person(out,69,-15,P,19)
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
