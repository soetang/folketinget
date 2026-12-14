import * as T from 'three'

// Follow the long straight runs of the painted kerb. Drop the flags to
// grade at the gate returns and either side of the curved entrance apron.
const rise=.115,run=1.35
const walks=[
  {edge:89.6,wall:92,start:-65.15,end:38.9},
  {edge:57.5,wall:54.5,start:-62.5,end:-30.1},
  {edge:57.5,wall:54.5,start:-6.9,end:38.9}
]

function level({start,end},z){
  return rise*Math.min(1,(z-start)/run,(end-z)/run)
}

export function courtFootwayHeight(x,z){
  for(const walk of walks){
    const {edge,wall,start,end}=walk
    if(z<start||z>end||(x-edge)*(x-wall)>0)continue
    return level(walk,z)
  }
  return 0
}

export function buildCourtFootways(geometry,facades,block){
  for(const walk of walks)paveWalk(geometry,facades.stones,walk)
  const lamp=courtLantern(geometry,facades,block)
  // F-rig17/24: the near post breaks the archive kerb, another stands
  // at the gallery. The transverse row at z=33.44 supplies both corners.
  for(let i=0;i<9;i++)lamp(89.82,23.44-10*i)
  for(const z of [-59,-49,-39,-31.5,-5.5,4.5,14.5,24.5])lamp(57.28,z)
  // F-rig23/30 and the 2020 entrance view: outboard of the bicycle
  // racks, either side of the apron, and a pair flanking the drive.
  for(const z of [-25.5,-11.5])lamp(66.1,z)
  for(const x of [69.15,76.85])lamp(x,-65.1)
}

// F-rig18: two broad rows of dressed flags, with aligned cross-joints.
// Tip each end course about its top face so the walk meets the asphalt.
function paveWalk({box},stones,walk){
  const {edge,wall,start,end}=walk
  const side=Math.sign(wall-edge),width=Math.abs(wall-edge),kerb=.24
  const strip=(width-kerb)/2,center=(wall+edge)/2
  const n=Math.round((end-start-2*run)/.94)
  const joint=i=>start+run+i*(end-start-2*run)/n
  for(let i=-1;i<=n;i++){
    const a=i<0?start:joint(i),b=i===n?end:joint(i+1)
    const low=level(walk,a),high=level(walk,b),z=(a+b)/2
    const pitch=Math.atan2(low-high,b-a),length=Math.hypot(high-low,b-a)
    const slab=(m,x,w,drop=0,gap=.012)=>{
      const h=rise/2+drop
      box(m,x,(low+high)/2-h*Math.cos(pitch),z-h*Math.sin(pitch),
        w,rise,length-gap,0,pitch)
    }
    slab(0x56514c,center,width-.014,.014,0)
    for(let j=0;j<2;j++)
      slab(stones[8+(i+1+j*2)%4],edge+side*(kerb+(j+.5)*strip),strip-.01)
    slab(stones[6],edge+side*kerb/2,kerb-.008)
    // Narrow, dark gutter between the pale lip and the parking marks.
    box(stones[5],edge-side*.119,.002,z,.238,.012,b-a-.009)
    if(i%13===6)drain(box,edge-side*.119,z)
  }
}

function drain(box,x,z){
  box(0x292928,x,.009,z,.218,.008,.42)
  for(let i=-4;i<=4;i++)box(0x545450,x,.015,z+i*.045,.204,.008,.019)
}

// Turned granite on a square foot, open iron scrolls and a verdigris
// copper vent above the glazed drum. Share the castings along both walls.
function courtLantern(geometry,{ashMaps},block){
  const {box,obj,shadow,iron,sky}=geometry
  const granite=new T.MeshStandardMaterial({map:ashMaps[1],color:0x696257,roughness:.95})
  const glass=new T.MeshStandardMaterial({color:0xd9d8bd,envMap:sky,envMapIntensity:.68,
    roughness:.24,transparent:true,opacity:.55,depthWrite:false})
  const turned=rows=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),16)
  const pedestal=turned([[.274,.28],[.274,.36],[.25,.4],[.234,1.46],[.215,1.54],[.164,1.59],[0,1.59]])
  const spindle=turned([[0,1.58],[.18,1.58],[.18,1.62],[.09,1.66],[.047,1.83],
    [.09,1.91],[.093,2.01],[.047,2.13],[.05,2.28],[.087,2.33],[.058,2.38],
    [.08,2.45],[.22,2.48],[.234,2.53],[0,2.53]])
  const cover=turned([[0,2.97],[.272,2.97],[.282,3.015],[.24,3.04],[.213,3.12],
    [.15,3.16],[.09,3.18],[.088,3.29],[.123,3.31],[.065,3.36],[.029,3.37],[0,3.46]])
  const curl=new T.TorusGeometry(.065,.013,5,12,Math.PI*1.72)
  return (x,z)=>{
    block(x,z,.68,.68)
    shadow(x,z,1.44,1.44,courtFootwayHeight(x,z)+.017)
    box(granite,x,.145,z,.68,.29,.68)
    obj(pedestal,granite,x,0,z,1,1,1)
    obj(spindle,iron,x,0,z,1,1,1)
    obj(cover,0x56947e,x,0,z,1,1,1)
    lanternGlass(geometry,glass,curl,x,z)
  }
}

function lanternGlass({box,obj,iron,cyl,orb},glass,curl,x,z){
  cyl(glass,x,2.75,z,.216,.446,.216,12)
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,dx=Math.sin(a),dz=Math.cos(a)
    for(const y of [1.71,2.4])
      obj(curl,iron,x+.12*dx,y,z+.12*dz,1,1,1,a+Math.PI/2,0,Math.PI)
    box(iron,x+.218*dx,2.75,z+.218*dz,.022,.46,.021,a)
  }
  box(iron,x,2.9,z,.04,.16,.04)
  orb(0xfff3cf,x,2.76,z,.067,.097,.067)
}
