import * as T from 'three'
import {likeness} from './portrait-model.js'
import {sculpture} from '../../render/sculpture.js'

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
  windowHead(s,a,landsting,mantle,bare)
  const scale=landsting?.01:.0087
  obj(s.cast(),new T.MeshStandardMaterial({vertexColors:true,roughness:.48}),
    u,1.53,v,scale,scale,scale)
}

function windowHead(s,a,landsting,mantle,bare){
  const turn=landsting?-.09:-a*.28
  likeness(s,{y:40,z:.34,yaw:turn,width:mantle?1.03:.96,
    hair:mantle?'curl':bare?'wave':'plain',aged:landsting})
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
  // The cut in 49021 has a narrow flat edge, a steep diagonal up to
  // the nape, then a soft transition from the clavicle into the neck.
  const rows=[[11.5,7,7,0],[12,9,8,0],[20.7,18.3,13.2,8.6],
    [22.9,18.7,13.4,8.5],[26,18,13,7.6],[30,14,11,3.8],
    [34,9,8,1.7],[37,7.3,7,0],[46,7,7,0]]
  s.sheet(rows.length,28,(i,j)=>{
    const [y,w,d,lift]=rows[j],t=i*Math.PI/14,z=Math.cos(t)
    return [w*Math.sin(t)*(bare?1-.32*z:.91),y-lift*z,d*z-1+Math.max(0,z)*.54*Math.exp(-((w*Math.abs(Math.sin(t))-5)**2)/5),j===2?.76:1]
  },true)
}

function drapery(s){
  // 49019: level cropped breast, pitched outer hem drawn to one
  // shoulder, and an inner U lapping over the diagonal, not a scarf.
  const rows=[[12,7,7,0],[13,15,12,0],[14,17,13,.4],[18,20,14,2],
    [22,23,14,3],[27,25,13,3.6],[31,24,12,3.2],[35,19,11,1.5],
    [38,12,9,0],[39,8,8,0],[47,7,7,0]]
  s.sheet(rows.length,36,(i,j)=>{
    const [y,w,d,lift]=rows[j],t=i*Math.PI/18,u=Math.sin(t),v=Math.cos(t)
    const fold=Math.sin(9*t+y*.24)*Math.min(1,lift)
    return [w*u,y+lift*u,(d+.86*fold)*v-1,.95+.095*fold]
  },true)
  for(let i=0;i<3;i++){
    const y=14+4*i
    s.roll([[-17,y+4,2,.41],[-13,y+1,8,2,2.1],[-5,y+2,11.6,2.32,2.23],
      [6,y+5,11.5,2.35,2.5],[15,y+10,8.7,2.24,2.49],[21-i*2,32+i*1.9,4,1.37],
      [17-i*3,33+i*1.3,-2,.34]],.95,9)
  }
  for(const a of [-1,1]){
    s.roll([[a*8,38,-5,.56],[a*11,36,3,2.4],[a*9,31,9,2.23],
      [a*5,28,12,1.72],[0,27,12.6,1.26]],1.07,9)
    s.roll([[a*13,36,-4,.32],[a*15,34,4,1.9],[a*13,29,9,1.46],[a*8,26,12,.54]],.86)
  }
}
