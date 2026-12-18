import {entryZ as courtEntry} from './palace-plan.js'
import {eastLink,proviant,archiveWalk} from './palace-links.js'
import {pedestalLamp} from './pedestal-lamp.js'

// Follow the long straight runs of the painted kerb. Drop the flags to
// grade at the gate returns and either side of the curved entrance apron.
const rise=.115,run=1.35
const archive={edge:eastLink.right-2.4,wall:eastLink.right}
const palace={edge:eastLink.left+3,wall:eastLink.left}
const walks=[
  {...archive,start:proviant.z+proviant.r+.5,end:archiveWalk.z-archiveWalk.r-.5},
  {...archive,start:archiveWalk.z+archiveWalk.r+.5,end:27.65},
  {...palace,start:eastLink.rear+2.6,end:courtEntry-11.6},
  {...palace,start:courtEntry+11.6,end:27.65}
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
  const post=pedestalLamp(geometry,facades,block,true)
  const lamp=(x,z)=>post(x,z,0,courtFootwayHeight(x,z)+.017)
  // F-rig17/24: the near post breaks the archive kerb, another stands
  // at the gallery. The transverse row at z=23.44 supplies both corners.
  for(const z of [-49,-41,-33,-25,-17,-9,1,11,20.44])lamp(archive.edge+.22,z)
  for(const z of [-55,-47,-39,-31.5,-4,4,12.5,20.5])lamp(palace.edge-.4,z)
  // F-rig23/30 and the 2020 entrance view: outboard of the bicycle
  // racks, either side of the apron, and a pair flanking the drive.
  for(const s of [-1,1])lamp(69.2,courtEntry+s*7)
  for(const s of [-1,1])lamp(eastLink.axis+s*3.85,eastLink.rear+2.65)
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
