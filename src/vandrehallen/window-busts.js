import * as T from 'three'
import {sculpture} from '../render/sculpture.js'

// Looking into the Landsting arm: a narrow bare cut by Kampmann, a
// heavier mantle by the Ridebanen door. The two distant chamber heads
// resolve only as short shoulder cuts. Do not assign them these sitters.
export function buildWindowBust({box,obj,shadow,tex,paint},u,v,a,landsting){
  const mantle=landsting&&a>0,bare=landsting&&a<0
  const stone=plinthStone(paint,tex('bridge_marble').image,mantle,bare)
  for(const [y,h,w] of [[.132,.204,.407],[.26,.052,.37],[.883,1.194,.335],[1.505,.05,.27]])
    box(stone,u,y,v,w,h,w)
  // X32-pm-images-alt49019: small freestanding sign beside the draped bust.
  if(mantle){
    box(0x282728,u-.331,.05,v,.21,.04,.18)
    box(0x282728,u-.331,.639,v,.018,1.16,.018)
    box(0x282728,u-.331,1.245,v,.209,.151,.02)
  }
  shadow(u,v,.85,.66)
  shadow(u,v,.29,.29,1.531)

  // Centimetres above the square slab. Keep the turned socle and its
  // projecting rings in the casting rather than stacking loose cylinders.
  const s=sculpture((rgb,n,i,t)=>{
    const light=t*(.63+.26*n.getY(i)+.07*n.getZ(i)-.16*n.getX(i))
    rgb.push(light,light*.99,light*.97)
  })
  s.form([[0,0,0,11,11],[1,0,0,11.4,11.4],[2.5,0,0,11,11],[3,0,0,9,9],
    [4,0,0,9,9],[5,0,0,7,7],[8,0,0,6.6,6.6],[10,0,0,8,8],
    [11,0,0,8.5,8.5],[12,0,0,8,8],[13,0,0,7,7],[19,0,0,8,8]],24)
  if(mantle)drapery(s)
  else shoulders(s,bare)
  const turn=landsting?-.09:-a*.28
  const scale=landsting?.01:.0087
  s.pose(new T.Matrix4().makeRotationY(turn),()=>{
    head(s,mantle)
    if(landsting)whiskers(s,mantle)
    hair(s,mantle,a)
  })
  obj(s.cast(),new T.MeshStandardMaterial({vertexColors:true,roughness:.48}),
    u,1.53,v,scale,scale,scale)
}

// The left shaft is pale and mottled. Long, nearly black faults run
// through the right one, far more legible than the grain across the foot.
function plinthStone(paint,marble,mantle,bare){
  const map=paint(128,448,c=>{
    c.drawImage(marble,0,0,128,448)
    if(bare)return
    let seed=mantle?519:321
    for(const start of [51,66,103]){
      c.beginPath()
      for(let y=0;y<=450;y+=3){
        seed=seed*16807%2147483647
        const x=start+8*Math.sin(.012*y+start*.037)+2*Math.cos(.044*y)+seed%4
        c.lineTo(x,y)
      }
      for(const [w,ink] of [[17,'#282a322d'],[7,'#25253150'],[2,'#12142293']]){
        c.lineWidth=w;c.strokeStyle=ink;c.stroke()
      }
    }
  })
  return new T.MeshStandardMaterial({map,color:mantle?0xa2a9b5:0xe9f0ff,roughness:.4})
}

function shoulders(s,bare){
  // The cut climbs sharply from the breast towards the back of the
  // shoulder. Flatten its flanks rather than rounding off the corners.
  const rows=[[12,7,7,0],[20,15,12,6],[23,19,14,6],[25,19,14,5],
    [31,14,11,2],[34,9,9,0],[37,7,7,0],[48,7,7,0]]
  s.sheet(rows.length,24,(i,j)=>{
    const [y,w,d,lift]=rows[j],t=i*Math.PI/12,z=Math.cos(t)
    return [w*Math.sin(t)*(bare?1-.3*z:.91),y-lift*z,d*z-1]
  },true)
}

function drapery(s){
  s.form([[12,0,0,7,7],[14,0,0,11,10],[15,0,0,17,13],[22,0,0,23,14],
    [30,0,-1,26,13],[34,0,-2,23,12],[39,0,-2,12,9],[40,0,-2,8,8],[48,0,-1,7,7]],28)
  for(let i=0;i<3;i++){
    const y=15+i*4
    s.roll([[-19,y+6,3,.6],[-15,y+2,9,2],[-9,y+1,13,2.1],
      [3,y+4,14,1.7],[14,y+10,11,2.2],[23-i*4,33+i*2,3,1]],.93,10)
  }
  for(const a of [-1,1]){
    s.roll([[a*10,39,-6,1],[a*13,37,4,2.6],[a*10,32,10,2.2],[a*3,27,13,1.3]])
    s.roll([[a*18,35,-4,.8],[a*19,33,5,2],[a*15,27,10,1.2],[a*7,23,13,.4]],.9)
  }
}

function head(s,full){
  s.form([[39,0,7,1,1],[40,0,6,4,5],[42,0,3,7,8],[45,0,1,8,9],
    [49,0,0,full?10:9,10],[51,0,0,9,9.3],[53,0,0,9.2,10.6],
    [58,0,-1,9,11],[62,0,-1,8,10],[65,0,-1,5,6],[66,0,-1,.1,.1]],24)
  s.form([[45.8,0,9.5,.9,1.7],[46.6,0,10.6,1.8,2.4],[47.4,0,10.8,1.55,2.6],
    [49,0,10,1.15,2.3],[52,0,9.4,.95,1.8],[54,0,9.1,.7,1.3]])
  s.roll([[-3,44,10,.3],[0,44,10.7,.6],[3,44,10,.3]],.69)
  for(const a of [-1,1]){
    s.roll([[a,52,10,.6],[a*4,53,9.7,1],[a*7,52,6,.45]])
    s.roll([[a,51,9,.32],[a*4,50.5,8.5,.72],[a*6,51,7,.25]],.54)
    s.roll([[a*8,52,0,.7],[a*9,49,0,1.6],[a*8,46,1,.6]])
  }
}

function whiskers(s,full){
  for(const a of [-1,1]){
    s.roll([[0,46,10,.6],[a*2,45.5,11,1],[a*4,44.5,10,.55]],.77)
    for(let i=0;i<3;i++)
      s.roll([[a*9,51,2+i,.7],[a*8.6,47,3+i,1.4],[a*7.4,43,4+i,1.2],
        [a*(full?4:6),41,full?8:5,.72]],.86)
  }
}

function hair(s,full,a){
  for(let i=-4;i<=4;i++){
    const x=i*2.15,h=65-i*i*.54
    s.roll([[x,59-i*i*.42,9-i*i*.39,1],[x-a*1.6,h-3,7-i*i*.27,2.2,3.6],
      [x-a,h,0,2.5,4.4],[x,h-2,-7+i*i*.14,2.4,3.8],[x,49,-10+i*i*.47,1.2]],.94)
  }
  if(full)for(let i=-5;i<=5;i++){
    const x=i*2,y=63-.36*i*i,z=8-.22*i*i
    s.roll([[x-1,y-2,z,1],[x-1,y+1,z,2],[x+1,y+2,z-1,2.1],[x+2,y,z,1.3]],.86)
  }
}
