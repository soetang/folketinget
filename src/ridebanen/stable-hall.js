import {stableDaylight} from './stable-daylight.js'
import * as T from 'three'

const P=Math.PI,axis=71.95,pitch=4.16,partition=100.88,spring=3.96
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
    dies:[stone(base,.54,.39),stone(base,.54,.39,.45)],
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
  const die=m.dies[(Math.round((130-z)/pitch)+Number(x>axis))%2]
  for(const [w,y,h,stone] of [[.88,.5,.64,die],[.8,.885,.13,m.marble],[.78,3.9,.12,m.marble]])
    box(stone,x,y,z-(1-depth)*w/2,w,h,w*depth)
  obj(p.columns[Number(entry)],m.marble,x,0,z,1,1,1)
  if(entry)obj(p.back,m.marble,x,0,z,1,1,1)
  else shadow(x,z,1.85,1.85,.182)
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
  box(m.glass,78.565,3.57,z,.028,1.9,2.04)
  for(const s of [-1,1]){
    box(plaster,78.49,4.16,z+s*1.52,.21,3.94,1.12)
    box(frame,78.44,3.48,z+s*.984,.30,2.15,.095,s*.21)
    box(frame,78.52,3.57,z+s*.953,.069,1.85,.075)
  }
  box(plaster,78.49,5.29,z,.21,1.67,1.94)
  box(plaster,78.49,2.47,z,.21,.63,1.94)
  box(frame,78.42,2.768,z,.325,.08,2.05,0,0,.32)
  for(let j=-2;j<=2;j++){
    box(frame,78.494,3.62,z+j*.31,.07,1.73,j ? .028:.081)
    box(frame,78.487,3.62+j*.412,z,.074,j ? .032:.055,1.9)
  }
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

function dado(box,m,x,s,i,z){
  for(let j=0;j<3;j++){
    for(let k=-1;k<=1;k++){
      // Every third slab is pale; the two warm cuts sample different areas.
      box(m.slabs[(i+j+k+3)%3],x+s*.087,.525+.69*j,z+k*pitch/3,.16,.686,pitch/3-.005)
    }
  }
  box(m.base,x+s*.1,2.25,z,.174,.075,pitch)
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
  const {box,face}=g,z=partition
  for(const [a,b] of [[65,69.55],[74.35,78.6]])
    box(plaster,(a+b)/2,3.19,z,b-a,6.02,.34)
  box(plaster,axis,4.55,z,4.8,3.3,.34)
  for(const s of [-1,1]){
    box(frame,axis+2.46*s,1.54,z,.12,2.72,.42)
    box(frame,axis,2.978,z+s*.185,5.1,.156,.105)
  }
  box(metal,axis,4.06,z+.245,1.33,1.33,.16)
  face(dial(g),axis,4.06,z+.327,1.29,1.29)
  box(slate,axis,4.04,z-.183,.81,1.08,.04)
  box(frame,axis,4.04,z-.212,.735,1,.04)
  for(const y of [3.7,4.38])box(slate,axis-.27,y,z-.24,.2,.04,.026)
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

export function buildStableHall(geometry){
  const g=geometry,{box,face,obj}=g,m=materials(g),p=profiles(g)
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
  box(slate,68.8,.076,gate,19.6,.2,2.36)
  box(slate,71.8,.076,gate-1.86,13.6,.2,1.36)
  box(slate,71.8,.076,gate+1.86,13.6,.2,1.36)
  // A millimetre of exposed bed separates the margins and hall setts.
  const floor=g.texturedTriangles(
    [59.35,0,-1.179,65,0,-1.179,65,0,1.179,59.35,0,1.179,65,0,-2.539,78.6,0,-2.539,78.6,0,2.54,65,0,2.54],
    [0,.732,.2935,.732,.2935,.268,0,.268,.2935,1,1,1,1,0,.2935,0],
    [0,3,1,1,3,2,4,7,5,5,7,6])
  g.obj(floor,surface,0,.18,gate,1,1,1)
}