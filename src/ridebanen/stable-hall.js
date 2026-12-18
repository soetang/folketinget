import {stable} from './stable-plan.js'
import {stableDaylight} from './stable-daylight.js'
import * as T from 'three'

const P=Math.PI,axis=stable.aisle,pitch=4.16,spring=3.96
const aisles=[[65,68.9],[68.9,75],[75,78.6]]
const plaster=0xf5f2ea,frame=0xc4c2b9,slate=0x57595a,metal=0x373534

function mottling(c,rnd,w,h,n){
  for(let i=0;i<n;i++){
    c.fillStyle=i%2?'#fff5df38':'#251c1738'
    c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd())
  }
}

function setts(c,rnd,left,right,rows,cols,rough){
  const w=(right-left)/cols,h=500/rows
  c.save()
  c.beginPath();c.rect(left,0,right-left,500);c.clip()
  for(let j=0;j<rows;j++){
    let x=left-(j%2)*w/2
    for(let i=0;i<=cols;i++){
      const next=left+(i+1-(j%2)/2+(rnd()-.5)*rough*.42)*w
      const value=134+Math.floor(rnd()*46)
      c.fillStyle=`rgb(${value+9},${value},${value-11})`
      c.strokeStyle='#e2d9c697'
      c.beginPath()
      c.roundRect(x+1,j*h+1+rnd()*rough,next-x-2,h-2,1+rough*2)
      c.fill();c.stroke()
      c.fillStyle='#4031254d'
      c.fillRect(x+2,j*h+h-3,next-x-4,2)
      x=next
    }
  }
  c.restore()
}

function pavement(paint,rnd,coach){
  const map=paint(1632,500,c=>{
    c.fillStyle='#635950';c.fillRect(0,0,1632,500)
    if(coach)setts(c,rnd,0,1632,27,64,1)
    else{
      setts(c,rnd,0,468,26,17,1)
      setts(c,rnd,1200,1632,26,16,1)
      for(const x of [468,972])setts(c,rnd,x,x+228,41,19,0)
      c.fillStyle='#999794';c.fillRect(696,0,276,500)
      for(const x of [696,967]){
        c.fillStyle='#706c67';c.fillRect(x,0,5,500)
        c.fillStyle='#b9b4ac';c.fillRect(x+2,0,2,500)
      }
    }
    mottling(c,rnd,1632,500,70000)
    const shade=c.createLinearGradient(0,0,1632,0)
    for(const [x,a] of [[0,.61],[.23,.32],[.36,.1],[.55,.02],[.7,.12],[.89,.02],[1,.54]])
      shade.addColorStop(x,`rgba(40,31,26,${a})`)
    c.fillStyle=shade;c.fillRect(0,0,1632,500)
    const sun=c.createRadialGradient(1280,250,10,1280,250,252)
    sun.addColorStop(0,'#fff6d45e');sun.addColorStop(1,'#fff4d400')
    c.fillStyle=sun;c.fillRect(1028,0,504,500)
  })
  map.anisotropy=8
  return stableDaylight(new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:coach ? .018:.007,roughness:.88}))
}

// The pale pedestal blocks are cut across a darker, near-vertical bed.
function pedestal(paint,source,cut){
  const map=paint(320,232,c=>{
    c.drawImage(source,cut*184,cut*104,320,232,0,0,320,232)
    let seed=1271+cut
    const rnd=()=>(seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<13;i++){
      let x=rnd()*320
      const drift=(rnd()-.5)*3
      c.beginPath();c.moveTo(x,0)
      for(let y=4;y<=232;y+=4){
        x+=drift+(rnd()-.5)*5
        c.lineTo(x,y)
      }
      for(const [w,color] of [[15,'#41383210'],[5,'#463c3224'],[1,'#362e2859']]){
        c.lineWidth=w;c.strokeStyle=color;c.stroke()
      }
    }
    const shade=c.createLinearGradient(0,0,0,232)
    for(const [y,color] of [[0,'#372e2859'],[.06,'#372e2800'],[.78,'#372e2800'],[1,'#372e2877']])
      shade.addColorStop(y,color)
    c.fillStyle=shade;c.fillRect(0,0,320,232)
  })
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,color:0xd9d3c7,roughness:.55})
}

function materials({paint,tex}){
  // Start at the original first sett, independent of the stone finish.
  let seed=1123351443
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  function stone(color,w=1,h=1,offset=0){
    const map=tex('stable_marblediff',w,h)
    map.offset.set(offset,.7*offset)
    return new T.MeshStandardMaterial({map,color,roughness:.47})
  }
  const base=0xe2dacb,dado=0xbeb09f
  return {
    paving:[pavement(paint,rnd,false),pavement(paint,rnd,true)],
    marble:stone(0xa6a7a9),base:stone(base),dado:stone(dado),
    dies:[0,1].map(i=>pedestal(paint,tex('stable_marblediff').image,i)),
    slabs:[base,dado,dado].map((t,i)=>stone(t,.84,.42,i*.33)),
    glass:new T.MeshBasicMaterial({color:0xe9f3fa}),
    opal:new T.MeshStandardMaterial({color:0xfffdf3,emissive:0xfff2d3,emissiveIntensity:.72}),
    shell:stableDaylight(new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
  }
}

// Four intersecting barrel segments. x and z are fractional half-spans;
// the shared diagonals get independent normals on either side of each groin.
function groin({tintedVaultGeometry}){
  const pos=[],normal=[],color=[],idx=[]
  function vertex(cross,u,v,h,j){
    pos.push(cross?v:u,1.42*h,cross?u:v)
    const n=new T.Vector3(cross?0:-1.42*u,-h,cross?-1.42*u:0).normalize()
    normal.push(n.x,n.y,n.z)
    const k=(.61+.36*h)*(1-.05*j)*(cross?1:.94)
    color.push(k,k*.97,k*.92)
  }
  for(const cross of [false,true])for(const side of [-1,1]){
    for(let i=0;i<=20;i++){
      const t=(i-10)*P/20,u=Math.sin(t),h=Math.cos(t)
      for(let j=0;j<3;j++){
        const v=side*(Math.abs(u)+(1-Math.abs(u))*j/2)
        vertex(cross,u,v,h,j)
        if(!i||!j)continue
        const d=pos.length/3-1,a=d-4,b=a+3,c=a+1
        if((side>0)!==cross)idx.push(a,b,c,c,b,d)
        else idx.push(a,c,b,c,d,b)
      }
    }
  }
  return tintedVaultGeometry(pos,normal,color,idx)
}

function arch(half,rise,thickness,depth){
  const shape=new T.Shape()
  shape.moveTo(-half,0)
  for(let i=1;i<=20;i++)shape.lineTo(-half*Math.cos(P*i/20),rise*Math.sin(P*i/20))
  if(!thickness){
    shape.lineTo(half,1.66);shape.lineTo(-half,1.66)
  }else for(let i=20;i>=0;i--){
    const t=P*i/20
    shape.lineTo(-(half+thickness)*Math.cos(t),(rise+thickness)*Math.sin(t))
  }
  return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).translate(0,0,-depth/2)
}

function turned(points,segments=16,half=false){
  return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),segments,half?P/2:0,half?P:2*P)
}

function columnShape(half){
  const points=[[.36,.94],[.36,.98],[.31,.99],[.33,1.02],[.34,1.065],[.32,1.1],
    [.286,1.12],[.28,1.16],[.27,1.17],[.268,1.84],[.239,3.54],[.265,3.55],
    [.27,3.58],[.25,3.61],[.25,3.66],[.29,3.69],[.32,3.74],[.33,3.8],
    [.36,3.81],[.36,3.85]]
  const outline=[...points,...points.slice().reverse().map(([r,y])=>[-r,y])]
  const shape=half===null
    ? new T.ShapeGeometry(new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y))))
    : turned(points,half?10:20,half)
  // Lathe V follows profile indices: only two intervals cover the long
  // shaft. Match its height and the flat back to the 1.65 m girth.
  const {uv,position}=shape.attributes
  for(let i=0;i<uv.count;i++){
    const u=half===null ? .5+position.getX(i)/1.65 : uv.getX(i)*(half ? .5:1)
    uv.setXY(i,u,position.getY(i)/1.65)
  }
  return shape
}

function profiles(g){
  return {web:groin(g),back:columnShape(null),columns:[columnShape(false),columnShape(true)],
    tympana:aisles.map(([a,b])=>arch((b-a)/2,1.44,0,.1)),
    ribs:aisles.map(([a,b])=>arch((b-a)/2-.32,1.31,.32,.38)),
    longitudinal:arch(pitch/2-.32,1.31,.32,.38),head:arch(1.58,.91,.14,.12),
    spandrel:arch(1.65,.98,0,.12),silver:turned([[.394,-.04],[.394,.074]],24),
    shade:turned([[0,-.17],[.17,-.17],[.176,-.14],[.116,.01],[.08,.06],[0,.06]]),
    socket:turned([[.08,0],[.08,.27],[.062,.31],[.018,.35]],12),
    globe:turned([[0,-.39],[.11,-.38],[.13,-.32],[.213,-.32],[.18,-.265],
      [.285,-.265],[.24,-.2],[.35,-.2],[.295,-.124],[.38,-.124],
      [.34,-.04],[.39,-.04],[.39,.075],[.35,.075],[.38,.14],[.302,.14],
      [.34,.208],[.232,.208],[.276,.276],[.18,.276],[.195,.318],[.02,.37]],24)}
}

function column({box,obj,shadow},m,p,x,z,entry){
  const depth=entry ? .5:1
  const die=m.dies[(Math.abs(Math.round((130-z)/pitch))+Number(x>axis))%2]
  for(const [w,y,h,stone] of [[.88,.5,.64,die],[.8,.885,.13,m.marble],[.78,3.9,.12,m.marble]])
    box(stone,x,y,z-(1-depth)*w/2,w,h,w*depth)
  obj(p.columns[Number(entry)],m.marble,x,0,z,1,1,1)
  if(!entry)shadow(x,z,1.85,1.85,.182)
  else if(z===130)obj(p.back,m.marble,x,0,z,1,1,1)
}

function transverse(g,m,p,i,z){
  const entry=i===0,end=i===15
  const at=z+(end ? .19:entry?-.19:0)
  crossArches(g,p,at,entry)
  supports(g,m,p,at,entry,end,z)
}

function crossArches({box,obj},p,at,entry){
  for(const [k,[a,b]] of aisles.entries()){
    if(entry)obj(p.tympana[k],plaster,(a+b)/2,spring,at+.135,1,1,1)
    obj(p.ribs[k],plaster,(a+b)/2,spring,at,1,1,1)
    if(k!==1)box(frame,(a+b)/2,3.84,at,b-a,.125,.11)
  }
}

function supports(g,m,p,at,entry,end,z){
  const {box}=g
  for(const x of [68.9,75]){
    if(end)box(plaster,x,2.07,z+.21,.58,3.78,.16)
    else column(g,m,p,x,z,entry)
    box(plaster,x,4.05,at,.64,.18,(entry||end) ? .37:.64)
  }
  for(const [x,s] of [[65,1],[78.6,-1]]){
    // At the entrance the marble end faces project beyond the wall lining.
    const lip=entry ? .02:0
    box(m.base,x+s*.108,2.08,at+lip/2,.206,3.8,.38+lip)
    box(m.dado,x+s*.11,3.85,at,.22,.21,entry||end ? .37:.56)
  }
}

function pendant({box,obj},m,p,z,coach){
  const y=coach?4.08:3.72
  box(frame,axis,5.335,z,.17,.1,.17)
  box(metal,axis,(5.34+y)/2,z,.018,5.34-y,.018)
  if(coach){
    obj(p.globe,m.opal,axis,y,z,1,1,1)
    obj(p.silver,frame,axis,y,z,1,1,1)
  }
  else{
    obj(p.socket,metal,axis,y,z,1,1,1)
    obj(p.shade,m.opal,axis,y,z,1,1,1)
    for(let i=0;i<8;i++){
      const t=i*P/4
      box(slate,axis+.08*Math.sin(t),y+.14,z+.08*Math.cos(t),.012,.262,.012,t)
    }
  }
}

function windowBay({box},m,z){
  box(slate,78.561,1.24,z,.074,2.12,pitch)
  const rear=79.11,depth=rear-78.385,x=rear-depth/2
  // Carry plaster to the sash on all four sides, above the marble cap.
  for(const s of [-1,1])box(plaster,x,4.16,z+s*1.52,depth,3.94,1.12)
  box(plaster,x,5.29,z,depth,1.67,1.92)
  box(plaster,x,2.47,z,depth,.63,1.92)
  box(m.glass,rear-.012,3.62,z,.024,1.68,1.92)
  for(const s of [-1,1]){
    box(frame,rear-.055,3.62,z+s*.925,.07,1.68,.07)
    box(frame,rear-.055,3.62+s*.8,z,.07,.08,1.78)
    box(frame,rear-.043,3.62,z+s*.47,.041,1.52,.025)
    box(frame,rear-.045,3.62+s*.253,z,.045,.026,1.78)
  }
  box(frame,rear-.06,3.62,z,.08,1.52,.088)
}

function galleryGate({box,obj},p,z){
  box(slate,78.56,2.72,z,.075,5.08,3.35)
  for(const s of [-1,1]){
    box(plaster,78.5,2.9,z+s*1.865,.18,5.44,.43)
    box(frame,78.487,1.85,z+s*.78,.082,3.32,1.53)
    for(let i=1;i<9;i++)box(slate,78.44,1.85,z+s*i*.18,.015,3.3,.014)
    box(slate,78.414,1.92,z+s*.78,.07,3.38,.092,s*.41)
  }
  for(const y of [.34,1.89,3.43,3.85])box(slate,78.409,y,z,.086,.134,3.28)
  box(slate,78.398,1.85,z,.07,3.35,.099)
  obj(p.spandrel,plaster,78.47,3.85,z,1,1,1,P/2)
  obj(p.head,frame,78.43,3.85,z,1,1,1,P/2)
}

function lining(g,m,p,i,z){
  const {box}=g
  box(plaster,65.045,3.17,z,.09,5.98,pitch)
  if(i===12)galleryGate(g,p,z)
  else windowBay(g,m,z)
  if(i<7)dado(box,m,65,1,i,z)
  if(i!==12)dado(box,m,78.6,-1,i,z)
}

function dado(box,m,x,s,i,z,length=pitch,count=3,across=false){
  const panel=(stone,inset,y,offset,depth,h,w)=>{
    if(across)box(stone,x+offset,y,z+s*inset,depth,h,w,P/2)
    else box(stone,x+s*inset,y,z+offset,depth,h,w)
  }
  const span=length/count
  for(let j=0;j<3;j++){
    for(let k=0;k<count;k++){
      // Every third slab is pale; the two warm cuts sample different areas.
      panel(m.slabs[(i+j+k+2)%3],.087,.525+.69*j,span*(k-(count-1)/2),.16,.686,span-.005)
    }
  }
  panel(m.base,.1,2.25,0,.174,.075,length-(across ? .356:0))
}

function dial({paint}){
  const map=paint(256,256,c=>{
    c.fillStyle='#332c24';c.fillRect(0,0,256,256)
    c.translate(128,128)
    for(const [r,color] of [[118,'#bb975b'],[113,'#42362a'],[109,'#eee4c9']]){
      c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*P);c.fill()
    }
    c.fillStyle='#231f19';c.textAlign='center';c.font='bold 23px serif'
    for(let i=0;i<60;i++){
      c.fillRect(-1,-104,2,i%5?4:9)
      if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-70)
      c.rotate(P/30)
    }
    for(const [t,h,w] of [[-1.96,63,8],[3.02,94,5]]){
      c.save();c.rotate(t);c.fillRect(-w/2,-h,w,h+16);c.restore()
    }
    c.beginPath();c.arc(0,0,9,0,2*P);c.fill()
  })
  return new T.MeshStandardMaterial({map})
}

function clockWall(g){
  const {box,face}=g,{partition:z,passage}=stable
  // Cut the backing back to the outside of the slate lining.
  const head=2.58,half=passage/2,rough=half+.048,top=head+.05
  for(const [a,b] of [[65,axis-rough],[axis+rough,78.6]])
    box(plaster,(a+b)/2,3.19,z,b-a,6.02,.34)
  box(plaster,axis,(6.2+top)/2,z,2*rough,6.2-top,.34)
  for(const s of [-1,1]){
    box(slate,axis+s*(half+.024),1.38,z,.048,2.4,.352)
    box(frame,axis+s*(half+.05),1.38,z-.183,.1,2.4,.014)
    // Only the outer strip returns to plaster beside the lining.
    box(frame,axis+s*(rough+.026),1.38,z-.173,.052,2.4,.006)
  }
  box(slate,axis,head+.025,z,passage+.2,.05,.38)
  // The horse-side clock case spans about 72% of the passage;
  // the square shutter on the gallery side spans about 64%.
  box(metal,axis,4.34,z+.245,1.15,1.15,.16)
  face(dial(g),axis,4.34,z+.327,1.11,1.11)
  box(slate,axis,4.18,z-.183,1.03,1.03,.04)
  box(frame,axis,4.18,z-.212,.95,.95,.04)
  for(const y of [3.86,4.5])box(slate,axis-.38,y,z-.24,.2,.04,.026)
}

function galleryEnd({box}){
  box(plaster,71.8,3.19,67.7,13.6,6.02,.2)
  for(const x of [67.24,76.66]){
    box(slate,x,1.28,67.814,1.12,2.2,.032)
    box(frame,x,1.245,67.84,1,2.13,.027)
    box(metal,x+.33,1.19,67.89,.16,.042,.08)
    for(const s of [-1,1])box(frame,x+s*.59,1.3,67.858,.084,2.24,.104)
    box(frame,x,2.45,67.858,1.27,.1,.104)
  }
}

function drain({box,cyl},x,z){
  box(slate,x,.181,z,.32,.002,.32)
  cyl(metal,x,.182,z,.14,.002)
  for(let j=-3;j<=3;j++)box(frame,x+j*.032,.184,z,.014,.002,.24-.035*Math.abs(j))
}

function crossingStone(g,m,p,{gate,far}){
  const {box,obj}=g
  dado(box,m,71.8,-1,0,far,13.58,10,true)
  crossArches(g,p,far-.203,false)
  for(const x of [68.9,75]){
    column(g,m,p,x,far-.01,true)
    box(plaster,x,4.046,far-.203,.64,.18,.37)
  }
  for(const s of [-1,1]){
    // Short returns between each opening and the ends of the crossing.
    box(m.base,65.076,1.197,gate+s*1.61,.164,2.03,.19)
    box(m.dado,65.083,2.25,gate+s*1.61,.19,.079,.202)
    const length=s>0 ? .673:.84
    const z=gate+s*(1.7+length/2)
    dado(box,m,65,1,1,z,length,1)
    dado(box,m,78.6,-1,2,z,length,1)
    const at=gate+s*2
    box(m.dies[Number(s>0)],78.11,.5005,at,.69,.639,.69)
    box(m.marble,78.11,.89,at,.64,.14,.64)
    obj(p.columns[0],m.marble,78.11,0,at,.84,1,.84)
    box(0xddd8cc,78.11,3.89,at,.69,.17,.69)
  }
}

export function buildStableHall(geometry,plan,detail){
  const g=geometry,{box,face,obj}=g,m=materials(g),p=profiles(g)
  // The crossing remains visible through the portal when the aisle is culled.
  crossingStone(g,m,p,plan)
  g.flush()
  g.batch.scene=detail
  box(slate,71.8,.085,98.8,13.6,.17,62.4)
  for(let i=0;i<15;i++){
    const z=130-pitch*(i+.5),coach=i>=7
    face(m.paving[Number(coach)],71.8,.18,z,13.6,pitch,0,-P/2)
    for(const [a,b] of aisles)obj(p.web,m.shell,(a+b)/2,spring,z,(b-a)/2,1,pitch/2)
    for(const x of [68.9,75])obj(p.longitudinal,plaster,x,spring,z,1,1,1,P/2)
    lining(g,m,p,i,z)
    if(i<6||i%2)pendant(g,m,p,z,coach)
    if(!coach&&i%2===0)drain(g,74.12,z)
  }
  for(let i=0;i<=15;i++)transverse(g,m,p,i,130-pitch*i)
  clockWall(g)
  galleryEnd(g)
}

// The transverse aisle has a smooth central track with small setts on
// either side. Use the same physical joint pitch as the stable hall.
export function crossing(g,gate){
  const {box,paint}=g
  let seed=127
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const map=paint(1600,416,c=>{
    c.fillStyle='#695f55'
    c.fillRect(0,0,1600,416)
    c.save()
    c.scale(1,.832)
    setts(c,rnd,0,1600,51,196,.18)
    c.restore()
    c.fillStyle='#97938c'
    c.fillRect(0,112,1600,192)
    c.fillRect(951,0,192,114)
    for(const z of [109,304]){
      c.fillStyle='#575247'
      c.fillRect(0,z,1600,3)
      c.fillStyle='#d3cbbb'
      c.fillRect(0,z+1,1600,1)
    }
    for(let i=0;i<1300;i++){
      c.fillStyle=i%2?'#3831230a':'#ffe6c409'
      c.beginPath()
      c.arc(1600*rnd(),416*rnd(),rnd()*15,0,2*P)
      c.fill()
    }
    const shade=c.createLinearGradient(0,0,0,416)
    for(const [x,a] of [[0,.09],[.32,.01],[.69,.06],[1,.44]])shade.addColorStop(x,'rgba(39,29,25,'+a+')')
    c.fillStyle=shade
    c.fillRect(0,0,1600,416)
    mottling(c,rnd,1600,416,78000)
  })
  map.anisotropy=8
  const surface=stableDaylight(new T.MeshStandardMaterial({map,roughness:.89}))
  box(slate,67.145,.076,gate,22.91,.2,2.36)
  box(slate,71.8,.076,gate-1.86,13.6,.2,1.36)
  box(slate,71.8,.076,gate+1.86,13.6,.2,1.36)
  // A millimetre of exposed bed separates the margins and hall setts.
  const floor=g.texturedTriangles(
    [56.04,0,-1.179,65,0,-1.179,65,0,1.179,56.04,0,1.179,65,0,-2.539,78.6,0,-2.539,78.6,0,2.54,65,0,2.54],
    [0,.732,.2935,.732,.2935,.268,0,.268,.2935,1,1,1,1,0,.2935,0],
    [0,3,1,1,3,2,4,7,5,5,7,6])
  g.obj(floor,surface,0,.18,gate,1,1,1)
}