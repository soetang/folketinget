import {paintProcession} from '../assets/paintings/museum-procession.js'
import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

// Thorvaldsens Museum. Registered to the chapel lane and the west wall of
// Prins Jørgens Gård. The five doors look across Bertel Thorvaldsens Plads (+Z).
// Commons: Thorvaldsens Museum back 01, Murfrisen mod kanalen, Facade af
// Thorvaldens Museum, Museo Thorvaldsen cortile 01, and aerial view26.
// Rectified wall lines, not eaves. Outer 25451038 and court 176142680
// (© OpenStreetMap contributors, ODbL) have different centres.
const X=-117.675,width=37.75,half=width/2,back=-12.62,front=54.96
const mid=(back+front)/2,length=front-back,wing=front-10.5,H=13.65,F=14.55
const courtX=-117.94,courtZ=20.12,courtWidth=14.8,courtLength=32.68
const chalk=0xeee4d0,lead=0x494848,cut=0xab9981,stone=0x776a5d

export function buildThorvaldsensMuseum(geometry,{block}){
  block(X,mid,width+.4,length+.2)
  block(X,front+1.55,width,3.1)
  const wall=museumWallBuilder(geometry)
  buildSideGalleries(wall,geometry.box)
  buildRearFacade(wall,geometry.box)
  buildFrontHall(wall,geometry.box)
  buildCourtyard(wall,geometry.box)
  buildRoof(geometry)
  buildQuadriga(geometry)
}

// One grid for the two storeys. Each light has its own near-flat normal;
// the dark surround and bars remain in the same opaque draw as the panes.
function museumGlass({obj,paint,sky,batch}){
  const grid=paint(240,240,c=>{
    c.fillStyle='#242524';c.fillRect(0,0,240,240)
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const n=(7*i+11*j+i*j)%5
      c.fillStyle=['#354048','#41484a','#3a454e','#474d4d','#39414b'][n]
      c.fillRect(i*48+2,j*48+2,44,44)
    }
    const shade=c.createLinearGradient(0,0,0,240)
    shade.addColorStop(0,'#1c1817d0');shade.addColorStop(.24,'#1c181700')
    shade.addColorStop(.88,'#1c181700');shade.addColorStop(1,'#0c0b0990')
    c.fillStyle=shade;c.fillRect(0,0,240,240)
    c.lineWidth=13;c.strokeStyle='#282521';c.strokeRect(0,0,240,240)
  })
  grid.anisotropy=4
  const upper=new T.MeshStandardMaterial({map:grid,envMap:sky,envMapIntensity:1.26,
    metalness:.29,roughness:.165})
  upper.envMapRotation.copy(batch.scene.backgroundRotation)
  const lower=upper.clone()
  lower.color.setHex(0xb6aea7)
  lower.envMapIntensity=.69
  const pos=[],uv=[],idx=[],normal=[]
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const a=pos.length/3,k=i*1.81+j*5.79
    const n=new T.Vector3(.025*Math.sin(k),.035*Math.cos(3*k),1).normalize()
    for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){
      pos.push(x/5-.5,y/5,0);uv.push(x/5,y/5);normal.push(n.x,n.y,n.z)
    }
    idx.push(a,a+1,a+2,a,a+2,a+3)
  }
  const geo=texturedTriangles(pos,uv,idx)
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  return (x,z,t,[u,y,w,h,d])=>{
    const c=Math.cos(t),s=Math.sin(t)
    obj(geo,y>8?upper:lower,x+u*c-d*s,y,z-u*s-d*c,w,h,1,t)
  }
}

// Mottled limewash at two scales. Draw once into the existing map so
// the plaster and paint age together, without per-frame noise or a new map.
function plasterGrain(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=192
  const c=tile.getContext('2d'),image=c.createImageData(192,192)
  let seed=8147
  for(let i=0;i<image.data.length;i+=4){
    seed=seed*16807%2147483647
    const value=seed%2?252:26
    image.data.set([value,value,value,seed%25],i)
  }
  c.putImageData(image,0,0)
  return (ctx,w,h)=>{
    ctx.save()
    ctx.resetTransform()
    for(const size of [768,192]){
      ctx.globalAlpha=size===768?.29:.46
      for(let x=0;x<w;x+=size)for(let y=0;y<h;y+=size)ctx.drawImage(tile,x,y,size,size)
    }
    ctx.restore()
  }
}

// Cut the pane faces out of the folded wall before inserting reflective glass.
function museumWallBuilder(geometry){
  const {obj,paint}=geometry
  const insert=museumGlass(geometry)
  let grain
  return function wall(x,z,yaw,w,h,pixels,draw,step=0){
    const open=[]
    const height=step>0?704:448
    const map=paint(pixels,height,c=>{
      c.setTransform(pixels/w,0,0,-height/h,pixels/2,height)
      paintElevation(c,w,h,open,draw,step>0)
      if(step||z===back){
        grain??=plasterGrain()
        grain(c,pixels,height)
      }
    })
    map.anisotropy=8
    const geo=foldedWall(w,h,open,step)
    const finish=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88})
    function put(x,z,t){
      obj(geo,finish,x,0,z,1,1,1,t)
      for(const opening of open)if(opening[5])insert(x,z,t,opening)
    }
    put(x,z,yaw)
    return put
  }
}

function paintElevation(c,w,h,open,draw,palaceSide){
  function rect(col,u,y,a,b){c.fillStyle=col;c.fillRect(u-a/2,y,a,b)}
  function line(col,d,...v){
    c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
    c.stroke()
  }
  function disk(col,u,y,r){c.fillStyle=col;c.beginPath();c.arc(u,y,r,0,2*P);c.fill()}
  // F-view0/7: quieter paint on the shaded Prins Jørgens Gård frontage.
  const ivory=palaceSide?'#dfd4c3':'#ebddc7',clay=palaceSide?'#a8784f':'#b47b42',red='#793f35'
  rect(clay,0,0,w,h)

  function frame(u,b,t,a){
    const wash=c.createLinearGradient(0,t,0,t-.65)
    wash.addColorStop(0,'#361c1470');wash.addColorStop(1,'#361c1400')
    rect(wash,u,t-.65,2*a,.65)
    for(const [color,d] of [[red,.35],[ivory,.27],['#c8af97',.043]]){
      line(color,d,u-a-.12,b,u-a,t-.62,u-a-.16,t-.62,u-a-.16,t,
        u+a+.16,t,u+a+.16,t-.62,u+a,t-.62,u+a+.12,b)
    }
  }

  function glass(u,b,a,height,rows=5){
    rect('#29221c',u,b,a,height)
    for(let i=0;i<5;i++)for(let j=0;j<rows;j++){
      const hue=['#384048','#414954','#30373d','#4c5051','#33383b'][Math.abs(Math.floor(9*u+i*i+j*7))%5]
      rect(hue,u+(i-2)*(a-.16)/5,b+.1+j*(height-.15)/rows,(a-.16)/5-.036,(height-.15)/rows-.04)
    }
    rect('#19161488',u,b+height-.23,a,.23)
    rect('#ac966f',u,b,a,.081)
  }

  function portal(u,court=false){
    const wood=court?'#285b3e':'#483837',a=3.12
    frame(u,1.1,11.23,2.52)
    rect('#5b482e',u,1.1,4,9.43)
    rect(clay,u,1.1,3.9,9.35)
    rect('#485538',u,1.1,3.26,8.85)
    glass(u,7.02,a,2.85)
    rect('#ced199',u,6.91,a,.16)
    rect('#25211d',u,1.1,a,5.25)
    for(const s of [-1,1]){
      const v=u+s*.733
      rect(wood,v,1.12,1.421,5.04)
      for(const [b,r] of [[1.31,2.63],[4.15,1.8]]){
        rect('#211e1a',v,b,1.02,r)
        rect(court?'#437555':'#715950',v,b+.052,.92,r-.1)
        rect(wood,v,b+.114,.8,r-.215)
        rect('#1f2525',v,b+r*.29,.52,r*.56)
        rect('#54524b',v,b+r*.55,.52,.045)
      }
    }
    open.push([u,1.1,a,8.85,.54])
  }

  function base(){
    rect('#6b6056',0,0,w,1.17)
    rect('#8c5142',0,.76,w,.48)
    const band=c.createLinearGradient(0,1.24,0,4.11)
    band.addColorStop(0,'#59493e');band.addColorStop(.42,'#625952');band.addColorStop(1,'#484749')
    rect(band,0,1.24,w,2.87)
    rect('#728067',0,4.11,w,.16)
    rect('#eeddbd',0,4.27,w,.045)
    for(let j=-w/2;j<w/2;j+=1.02)rect('#40372d',j,0,.026,.76)
    for(const b of [6.68,8.07,11.62,12.77])rect(ivory,0,b,w,.074)
    for(const y of [8.14,12.92]){
      const shadow=c.createLinearGradient(0,y-.62,0,y)
      shadow.addColorStop(0,'#361b1000');shadow.addColorStop(1,'#361b1077')
      rect(shadow,0,y-.62,w,.62)
    }
    rect('#463732',0,.75,w,.055)
    rect('#766d54',0,1.228,w,.048)
  }

  function frieze(u,k,canal){
    if(canal){
      line('#995534',.24,u-2.27,1.98,u-1.6,1.51,u+1.7,1.51,u+2.25,1.88)
      line('#c49057',.1,u-2,1.92,u+2,1.92)
    }
    for(let j=-2;j<=2;j++)figure(u,k,j,canal)
  }

  function figure(u,k,j,canal){
    const phase=k*2.7+j*1.9,lean=.115*Math.sin(phase),stride=.19+.095*Math.cos(phase)
    const offset=palaceSide?.085*Math.sin(phase):0
    const a=u+j*.68+offset,b=canal?2:1.41,t=3.12+.14*Math.sin(k*3+j),x=a+lean
    const coat=['#a65d3f','#c6a066','#d5c9b0','#383538','#777566'][(5+k+j)%5]
    if(!canal)for(const s of [-1,1]){
      const foot=a+s*stride
      line('#302f30',.12,a+s*.09,2.2,foot-.045,1.86,foot,b,foot-.107,b)
    }
    line(coat,.405,a,b+.54,x,t-.22)
    line('#271d2966',.08,a+.13,b+.54,x+.13,t-.22)
    line('#fae3ba57',.055,a-.12,b+.56,x-.1,t-.29)
    disk('#c79872',x,t,.153);disk('#463529',x+.057,t+.08,.139)
    const cuff=t-.46+.22*Math.cos(phase)
    const reach=palaceSide&&Math.cos(phase)<0?1:-1
    line(coat,.119,x,t-.25,a+.22*reach,t-.53,a+.41*reach,cuff)
    disk('#bf9166',a+.43*reach,cuff,.066)
    if(canal)line('#bf935f',.061,a-.25,t-.5,a+.61,1.34)
  }

  // The stack is beside the first group, not on its cart.
  function cargo(u){
    for(const [x,y,width,height] of [[-.66,1.26,.94,1.21],[.25,1.26,.87,1.21],
      [-.23,2.48,1.78,.74],[.99,1.26,.53,2.46]]){
      rect('#695044',u+x,y,width,height)
      rect(x>.9?'#7b4941':'#a47b50',u+x,y+.05,width-.07,height-.09)
      rect('#674c3d',u+x+.23*width,y,.047,height)
    }
    line('#654939',.112,u-1.42,1.27,u-.98,2.82)
  }

  function laneDoor(u){
    frame(u,.16,7.91,1.57)
    rect('#463833',u,.16,2.48,7.22)
    for(const s of [-1,1]){
      rect('#292522',u+s*.58,.23,1.11,4.43)
      rect('#38302b',u+s*.58,.48,.86,3.98)
    }
    glass(u,4.78,2.06,2.48)
    open.push([u,.16,2.48,7.22,.36])
  }

  function pair(u,court=false,door=false){
    if(court){
      rect('#e6d9bf',u,1.1,3.95,6.96)
      rect('#374431',u,1.1,2.58,6.33)
      for(const s of [-1,1]){
        rect('#365344',u+s*.6,1.1,1.15,4.78)
        rect('#1f2c2a',u+s*.6,2.14,.76,2.98)
      }
      glass(u,6,2.58,1.43,3)
      open.push([u,1.1,2.58,6.33,.25])
    }else if(door){
      laneDoor(u)
    }else{
      rect('#211f20',u,.13,1.83,.52)
      for(let j=-7;j<=7;j++)rect('#544e45',u+j*.112,.13,.033,.52)
      rect(clay,u,4.29,3.36,3.65)
      frame(u,1.23,7.91,1.57)
      rect('#6b6660',u,4.26,2.06,.53)
      rect('#4e4236',u,4.78,2.06,2.48)
      open.push([u,4.78,2.06,2.48,.24,true])
    }
    rect(clay,u,8.45,3.17,4.21)
    frame(u,8.36,12.54,1.52)
    if(court)glass(u,9.36,1.94,2.31)
    else rect('#483c33',u,9.36,1.94,2.31)
    open.push([u,9.36,1.94,2.31,.24,!court])
  }

  function crown(u,width){
    rect('#ac6a36',u,11.48,width,2.57)
    for(let i=-width/2+.63;i<width/2;i+=1.58)disk(ivory,u+i,12.74,.146)
    rect('#56463f',u,13.07,width,.42)
    for(let i=-width/2+.12;i<width/2;i+=.3)rect(ivory,u+i,13.11,.19,.32)
    rect('#7e4f3d',u,14.06,width,.28)
    for(let i=-width/2+.18;i<width/2;i+=.58)disk('#b8a382',u+i,14.2,.113)
  }

  draw({rect,line,disk,frame,glass,portal,base,frieze,cargo,pair,crown,open,ivory,clay,
    procession:(u,i)=>paintProcession(c,{rect,line,disk},u,i)})
}

function foldedWall(w,h,open,step){
  const pos=[],uv=[],rgb=[],idx=[]
  function quad(a,b,c,d,shade=1){
    const i=pos.length/3
    for(const [u,y,v] of [a,b,c,d]){
      pos.push(u,y,v);uv.push(.5+u/w,y/h);rgb.push(shade,shade,shade)
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function flat(l,r,b,t,d=0){
    if(r>l&&t>b)quad([l,b,d],[r,b,d],[r,t,d],[l,t,d])
  }

  wallCourses(w,h,open,step,flat)
  for(const [u,b,a,r,d,glazed] of open){
    const l=u-a/2,f=u+a/2,t=b+r
    if(!glazed)flat(l,f,b,t,-d)
    quad([l,b,0],[l,b,-d],[l,t,-d],[l,t,0],.52)
    quad([f,b,-d],[f,b,0],[f,t,0],[f,t,-d],.52)
    quad([l,b,0],[f,b,0],[f,b,-d],[l,b,-d],1.2)
    quad([l,t,-d],[f,t,-d],[f,t,0],[l,t,0],.32)
  }
  return texturedTriangles(pos,uv,idx,rgb)
}

// Divide into horizontal courses, cutting out only the openings they meet.
function wallCourses(w,h,open,step,flat){
  const ys=[...new Set([0,h,...(step?[H]:[]),...open.flatMap(([,b,,r])=>[b,b+r])])].sort((a,b)=>a-b)
  open.sort((a,b)=>a[0]-b[0])
  for(let i=1;i<ys.length;i++){
    const b=ys[i-1],t=ys[i];let l=-w/2
    if(step&&b>=H){
      if(step>0)flat(-w/2,mid-wing,b,t)
      else flat(wing-mid,w/2,b,t)
      continue
    }
    for(const [u,y,a,r] of open)if(b>=y&&t<=y+r){flat(l,u-a/2,b,t);l=u+a/2}
    flat(l,w/2,b,t)
  }
}

function buildSideGalleries(wall,box){
  const first=back+3.46,pitch=(wing-3.24-first)/10
  for(const s of [-1,1]){
    const x=X+s*half
    const canal=s<0
    wall(x,mid,s*P/2,length,F,canal?2048:3072,({base,frieze,procession,cargo,pair,rect,crown,ivory,clay})=>{
      base()
      for(let i=0;i<11;i++){
        const u=s*(mid-first-i*pitch)
        const door=s>0&&i===10
        if(canal)frieze(u,i,true)
        else if(!door)procession(u,i)
        pair(u,false,door)
      }
      if(s>0)cargo(length/2-1.31)
      const start=wing-mid
      for(const [u,k] of [[2.9,2],[7.3,5]])frieze(-s*(start+u),k,canal)
      for(let i=0;i<2;i++)rect(clay,-s*(start+.68+i*9.15),1.2,1.26,12.13)
      for(let i=0;i<=6;i++)rect(ivory,-s*(start+1.3+i*1.315),4.34,.04,7.19)
      crown(-s*(start+5.25),10.5)
    },s)
    for(const z of [back+.09,first+5.5*pitch,wing-.18])box(lead,x+s*.087,6.53,z,.18,13.06,.17)
    for(let i=0;i<11;i++){
      const z=first+i*pitch
      if(s<0||i<10)box(cut,x+s*.063,4.78,z,.22,.11,2.19)
      box(cut,x+s*.063,9.36,z,.22,.11,2.19)
    }
    for(const [y,h,d,m] of [[8.14,.12,.19,chalk],[8.29,.16,.29,cut],[12.92,.17,.37,cut],[13.17,.23,.56,stone],[13.46,.38,.9,lead]]){
      box(m,x,y,(back+wing)/2,d,h,wing-back)
    }
  }
}

function buildRearFacade(wall,box){
  wall(X,back,P,width,H,1024,({base,rect,ivory,frieze,frame,open})=>{
    base()
    // The chapel return has two rows of fine ruled panels and a dark plinth.
    rect('#473d36',0,.77,width,.45)
    for(const j of [-3,-2,-1,1,2,3])frieze(j*4.8,j+3,false)
    for(let j=-8;j<=8;j++){
      rect(ivory,j*2.08,8.18,.047,4.54)
      rect(ivory,j*2.08,4.32,.047,3.75)
      rect(ivory,j*2.08+1.04,11.62,.038,1.15)
    }
    for(const u of [-9.55,9.55]){
      frame(u,1,7.96,1.61);rect('#463c32',u,4.34,2.09,2.98)
      open.push([u,4.34,2.09,2.98,.24,true])
    }
    frame(0,1,9.74,2.25)
    rect('#4d4942',0,.56,3.59,8.56)
    for(let i=0;i<21;i++)rect('#302e2c',0,5.18+i*.16,3.26,.092)
    open.push([0,.56,3.59,8.56,.31])
  })
  for(const [y,h,d,m] of [[8.14,.12,.19,chalk],[8.29,.16,.29,cut],[12.92,.17,.37,cut],
    [13.17,.23,.56,stone],[13.46,.38,.9,lead]])box(m,X,y,back,width+d,h,d)
}

function buildFrontHall(wall,box){
  const pitch=(width-3.65)/5
  wall(X,front,0,width,F,1024,({portal,crown})=>{
    for(let i=-2;i<=2;i++)portal(i*pitch)
    crown(0,width)
  })
  for(let i=0;i<6;i++)box(stone,X,.093*(i+1),front+1.5-i*.218,width-i*.63,.186*(i+1),3.1-i*.436)
  for(let i=-2;i<=2;i++){
    const u=X+i*pitch
    box(chalk,u,11.29,front+.075,5.77,.16,.23)
    box(cut,u,6.94,front-.19,3.13,.14,.56)
  }
  for(const s of [-1,1]){
    box(0xc1803c,X+s*(half-.77),6.32,front+.046,1.49,10.8,.24)
    for(const [y,h] of [[.84,.54],[1.27,.28],[11.28,.6]])box(cut,X+s*(half-.77),y,front+.15,1.71,h,.49)
  }
  for(const [y,h,d,m] of [[11.7,.15,.23,cut],[13.03,.092,.35,chalk],[13.56,.19,.5,stone],[13.84,.31,.81,cut],[14.43,.24,1.05,lead]]){
    box(m,X,y,front,width+d,h,d)
    for(const s of [-1,1])box(m,X+s*half,y,(front+wing)/2,d,h,front-wing)
  }
}

// Internal galleries, green end doors, paved court and Thorvaldsen's ivy grave.
function buildCourtyard(wall,box){
  const left=courtX-courtWidth/2,right=courtX+courtWidth/2
  const galleryWall=wall(left,courtZ,P/2,courtLength,H,896,({pair,rect})=>{
    rect('#937960',0,0,courtLength,8.32)
    for(let j=-3;j<=3;j++)pair(j*4.61,true)
  })
  galleryWall(right,courtZ,-P/2)
  const endWall=wall(courtX,courtZ-courtLength/2,0,courtWidth,H,448,({rect,portal,line})=>{
    rect('#ae9678',0,0,courtWidth,7.56)
    for(const s of [-1,1]){
      const u=s*5.22
      line('#808453',.19,u,1,u+.42,7,u,10.6)
      for(let j=-4;j<=4;j++)line('#919452',.116,u,10.6,u+j*.29,11.39-j*j*.091,u+j*.47,12.15-j*j*.18)
    }
    portal(0,true)
  })
  endWall(courtX,courtZ+courtLength/2,P)
  box(cut,courtX,.55,courtZ,courtWidth+.02,1.1,courtLength+.02)
  box(stone,courtX,1.11,courtZ,4.4,.052,courtLength-.01)
  box(lead,courtX,1.21,courtZ,2.3,.19,4.35)
  box(0x536132,courtX,1.4,courtZ,2.06,.26,4.1)
  for(const s of [-1,1]){
    for(const y of [8.21,13.48])box(cut,courtX+s*courtWidth/2,y,courtZ,.42,.25,courtLength)
    box(lead,courtX,13.52,courtZ+s*courtLength/2,courtWidth,.26,.45)
  }
}

// Two pitched rings meet on a closed ridge, with no overlapping hip faces.
// The front hall steps above the two long galleries. Fold lines are mipmapped.
function buildRoof({paint,obj,box}){
  const seam=paint(192,192,c=>{
    for(let i=0;i<6;i++){
      c.fillStyle=['#57575a','#5d5c5b','#555457'][i%3];c.fillRect(i*32,0,32,192)
      c.fillStyle='#353536';c.fillRect(i*32,0,2,192)
      c.fillStyle='#818080';c.fillRect(i*32+2,0,1.3,192)
      c.fillStyle='#414143';c.fillRect(i*32,40+i%2*92,32,1.4)
    }
  })
  seam.wrapS=seam.wrapT=T.RepeatWrapping;seam.anisotropy=8
  const sheet=new T.MeshStandardMaterial({map:seam,roughness:.72})
  const pos=[],uv=[],index=[]
  const ring=(w,y,a,b)=>[[-w,y,a],[-w,y,b],[w,y,b],[w,y,a]]
  const outside=ring(half,H,back,front)
  const inside=ring(courtWidth/2,H,courtZ-courtLength/2,courtZ+courtLength/2)
  for(const p of inside)p[0]+=courtX-X
  const crest=outside.map(([x,,z],i)=>[(x+inside[i][0])/2,15.6,(z+inside[i][2])/2])
  for(const [a,b] of [[outside,crest],[crest,inside]])for(let j=0;j<4;j++){
    const k=(j+1)%4,v=pos.length/3
    for(const p of [a[j],a[k],b[k],b[j]]){
      pos.push(...p);uv.push(p[j%2?0:2]/4,p[j%2?2:0]/4)
    }
    index.push(v,v+1,v+2,v,v+2,v+3)
  }
  const g=new T.BufferGeometry()
  g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  obj(g,sheet,X,0,0,1,1,1)
  box(lead,X,14.07,front-1.33,width-.08,.94,2.58)
  for(const s of [-1,1]){
    box(lead,X+s*(half-1.32),14.07,wing+3.92,2.57,.94,7.84)
    for(const dz of [-18,-9,0,9,18]){
      box(cut,X+s*(half-3.38),15.22,courtZ+dz,.45,.91,.51)
      box(lead,X+s*(half-3.38),15.71,courtZ+dz,.58,.12,.65)
    }
  }
}

// Bissen's winged Victory and four horses. Reuse two low-poly primitives.
function buildQuadriga({obj,box}){
  const verdigris=0x508078,body=new T.SphereGeometry(1,7,5),limb=new T.CylinderGeometry(.76,1,1,6)
  const zBase=front-2.03
  box(stone,X,14.93,zBase+.01,6.85,.88,3.98)
  box(cut,X,15.61,zBase,4.62,.65,3.74)
  box(lead,X,15.98,zBase,4.83,.12,3.86)
  const mass=(u,y,v,a,b,c,p=0,q=0)=>obj(body,verdigris,X+u,16.04+y,zBase+v,a,b,c,0,p,q)
  const bar=(u,y,v,x,h,z,r)=>{
    const axis=new T.Vector3(x-u,h-y,z-v),len=axis.length()
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()),'YXZ')
    obj(limb,verdigris,X+(u+x)/2,16.04+(y+h)/2,zBase+(v+z)/2,r,len,r,e.y,e.x,e.z)
  }

  for(const u of [-1.57,-.52,.52,1.57]){
    const v=Math.abs(u)>1?-.22:.07
    mass(u,.93,v,.32,.38,.77,-.22)
    mass(u,1.4,v+.57,.24,.58,.26,.35)
    mass(u,1.73,v+.91,.17,.19,.38,.53)
    for(const s of [-1,1]){
      const a=u+s*.17
      bar(a,.9,v-.4,a,.03,v-.63+s*.13,.09)
      bar(a,.94,v+.47,a,.74+s*.14,v+1,.091)
      bar(a,.74+s*.14,v+1,a,.32+s*.13,v+1.12,.063)
      mass(u+s*.11,1.95,v+.78,.04,.116,.061)
    }
    bar(u,1.6,v+1.09,Math.sign(u)*.33,1.94,-.68,.02)
  }

  mass(0,.45,-1,.49,.42,.68)
  mass(0,1.17,-1,.28,.96,.29)
  mass(0,2.24,-1,.155,.224,.168)
  for(const s of [-1,1]){
    bar(s*.21,1.83,-1,s*.33,1.94,-.68,.08)
    mass(s*.54,1.89,-1.15,.66,.23,.1,0,s*.58)
    mass(s*.45,1.74,-1.17,.54,.17,.09,0,s*.8)
  }
}
