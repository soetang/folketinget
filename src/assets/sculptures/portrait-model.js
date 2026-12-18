import * as T from 'three'
import {sculpture} from '../../render/sculpture.js'

// Local centimetres, +Z out of the face. The chin is at zero, ears
// straddle the axis. Vary the sections rather than scaling a sphere.
const rings=[
 [0,.16,8.2,7.8],[.45,3.2,10,5],[1.5,4.7,10.6,1],[2.5,5.7,10.1,-3],
 [3.4,6.6,10.45,-5],[4.1,7,10.8,-6],[4.55,7.2,10.35,-7],
 [5,7.35,10.78,-7.7],[5.8,7.55,10.36,-8.4],[6.5,7.7,10.1,-9],
 [7.1,7.92,10,-9.6],[7.85,8.1,9.95,-10],[8.65,8.52,10,-10.4],
 [10,8.86,9.84,-10.9],[11.3,8.85,9.71,-11.2],[12.35,8.8,9.94,-11.4],
 [13.35,8.9,10.27,-11.6],[14.5,9,10.26,-11.6],[16.4,9,9.98,-11.4],
 [18.5,8.85,9.38,-11.1],[20.7,8.19,8.51,-10.3],[22.7,6.92,7.03,-9.1],
 [24.2,4.7,4.52,-6.8],[25,2.7,2.36,-4.24],[25.34,.1,-.75,-1.05]
]
const P=Math.PI
const hill=(x,w)=>Math.exp(-((x/w)**2))

function planes(x,y,aged){
 const eye=hill(x-3.68,2.47),cheek=hill(x-5.31,2.58)
 const socket=eye*hill(y-11.35,1.26)
 const brow=eye*hill(y-13.49+.07*x,1.18)
 const lip=hill(y-4.55+.04*x,.23)*hill(x,3.85)
 const bridge=hill(x,1.14)*hill(y-9.6,3.62)
 const nose=hill(x,1.54)*hill(y-7.87,1.03)
 const ala=hill(x-1.54,.79)*hill(y-7.26,.66)
 const crease=hill(x-2.27-(7-y)*.38,.69)*hill(y-5.8,2.5)
 const depth=2.49*bridge+1.85*nose+1.27*ala+1.05*brow-1.21*socket+
   .94*eye*hill(y-11.24,.74)+
   cheek*(1.07*hill(y-9.2,1.82)-.74*hill(y-5.3,2.62))-
   (aged?.92:.52)*crease-.48*lip-.8*hill(x-3.3,1.15)*hill(y-4.3,.89)
 return [depth,1-.34*socket-.49*lip-.17*crease+.09*brow]
}

const defaults={x:0,z:0,scale:1,width:1,depth:1,yaw:0,pitch:0,tilt:0,hair:'plain',aged:false}

export function likeness(s,options){
 const {x,y,z,scale,width,depth,yaw,pitch,tilt,hair,aged}={...defaults,...options}
 const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,tilt,'YXZ'))
 matrix.scale(new T.Vector3(scale*width,scale,scale*depth)).setPosition(x,y,z)
 s.pose(matrix,()=>{
  // Concentrate the angular samples around the narrow nose and mouth.
  s.sheet(rings.length,36,(i,j)=>{
   const [h,r,front,back]=rings[j]
   const a=P*i/18,t=a-.53*Math.sin(a),v=Math.cos(t)
   const u=r*Math.sin(t)
   const [d,k]=v>0?planes(Math.abs(u),h,aged):[0,1]
   return [u,h,(front+back+(front-back)*v)/2+v*d,k]
  },true)
  for(const a of [-1,1])features(s,a,aged)
  if(hair==='wave'||hair==='curl')locks(s,hair==='curl')
  if(hair==='plain')crop(s)
  if(hair==='fringe')temples(s)
 })
}

function features(s,a,aged){
 function edge(t,...rows){
  for(const row of rows)row[0]*=a
  s.roll(rows,t,6)
 }
 // Modelled lids, with the upper lid casting a thin shadow on the lower.
 edge(.62,[1.55,11.02,9.44,.14],[3.3,11.35,8.88,.21,.56],[4.8,11.28,8.31,.2,.52],[6,11.07,6.45,.15])
 edge(1.13,[1.59,11.24,9.43,.14],[3.33,11.84,8.88,.33,.68],[4.76,11.71,8.24,.31,.71],[6,11.12,6.51,.14])
 edge(.96,[1.74,11.08,9.37,.11],[3.64,10.91,8.72,.26,.56],[5.4,10.97,7.54,.14])
 edge(.49,[.71,7.07,11.09,.13],[1.39,7.04,11.42,.24],[2.1,7.25,10.42,.12])
 edge(.84,[8.04,11.84,-.35,.31],[9.14,12.38,-.88,1.01],[9.44,10.57,-.48,1.2],[8.5,7.02,.52,.78],[7.72,6.68,.64,.19])
 edge(1.04,[8.69,11.08,.59,.22],[9.16,12.14,.28,.44],[9.92,11.42,.19,.45],[9.61,9.21,.57,.37],[8.64,7.48,1,.25])
 if(aged){
  edge(.76,[1.9,10.17,9.44,.1],[4,9.73,9.12,.24,.53],[6.57,10.13,6.33,.1])
  edge(1.07,[2.27,7.53,10.24,.12],[3.74,6.29,9.03,.44,.77],[4.59,4.07,7.53,.18])
 }
}

function crop(s){
 s.form([[16,0,-3,8.7,8.5],[19.4,0,-1.9,9.34,10.1],
  [22.8,-.4,-1,7.8,8.8],[25.1,-.6,-1.2,5.22,5.97],[26,-.32,-1,.21,.23]],18,.84)
 for(let i=-2;i<=2;i++){
  const x=i*3,h=i*i
  s.roll([[x,17.4,9-.65*h,.22],[x-.87,20.2,8.76-.68*h,1.12],
   [x-1.1,24.26-h*.73,5.22,1.34],[x,25.15-.78*h,-2,1.32],[x,21,-7+.34*h,.32]],.91,6)
 }
}

function temples(s){
 for(const a of [-1,1])for(let i=0;i<3;i++){
  const x=a*(8.85-.24*i)
  s.roll([[x,11,-1-i*2,.24],[x,16,1-i*2.7,1],
   [x*.92,19,3-i*2.8,1.18],[x*.65,22,6-i*2,.18]],.78,6)
 }
}

// High forehead with a central forelock and loops at the temples on the
// draped portrait. The other profile shows long, flatter swept waves.
function locks(s,curled){
 temples(s)
 for(let i=-3;i<=3;i++){
  const x=i*2.4,h=i*i,lift=curled?1:0
  s.roll([[x,18.3+lift-.36*h,8.91-.55*h,.37],
   [x-1.37,21.5+lift-.4*h,8.18-.57*h,1.64,2.22],
   [x+.32,24.64-.42*h,4.87-.24*h,1.75,2.6],
   [x+1,25.09-.38*h,-1.35,1.84,3.65],[x,22.64-.32*h,-7.12+.34*h,1.84,3.16],
   [x,16.3,-10.68+.54*h,1.61],[x,9.9,-9.86+.46*h,.31]],.93,7)
 }
 for(const a of [-1,1]){
  for(let i=0;i<3;i++){
   const x=a*(7.56+i*.58),z=5.56-i*3.35
   s.roll([[x*.69,21.46,z,.42],[x*.91,20.36,z+1,1.47],[x*1.14,17.2,z,1.75],
    [x*1.05,14.95,z+1,1.51],[x*1.13,12.22,z+.45,1.34],[x,10.58,z,.34]],.85)
   if(curled)curl(s,x*1.17,14.7+i*1.88,z+1.6,a)
  }
  for(let i=0;i<3;i++){
   const z=2.7+i*1.52
   s.roll([[a*8.46,12.9,z,.32],[a*8.33,9.1,z+.42,1.08],[a*7.9,6.32,z,1.23],
    [a*7,3.77,z+.4,1.21],[a*5.96,2.75,z+.67,.21]],.81,6)
  }
  if(curled){
   curl(s,a*1.37,21.74,9.23,a)
   s.roll([[0,.18,8.22,.42],[a*3,.37,8.3,1.18],[a*5.62,1.89,6.24,1.22],
    [a*7.37,4.51,4.23,1.17],[a*8.55,7.25,2,.56]],.78)
  }else{
   s.roll([[0,6.39,10.23,.54],[a*1.83,6.01,10.82,.91],[a*3.42,5.23,10,.89],
    [a*4.58,4.85,8.72,.35]],.84)
  }
 }
}

function curl(s,x,y,z,a){
 const path=[]
 for(let j=0;j<=9;j++){
  const t=.79*j,r=2.23-.208*j
  path.push([x+a*r*Math.cos(t),y+r*Math.sin(t),z+.23*j,j===0?.34:.86])
 }
 s.roll(path,.94,6)
}

// A slight warm polish on exposed planes; cool oxide confined to pockets.
export function bronzeStudy(){
 return sculpture((rgb,n,i,t)=>{
  const up=n.getY(i),front=n.getZ(i),worn=Math.max(0,.82*up+.5*front)
  const k=t*(.72+.35*worn+.15*front+.06*Math.sin(i*17))
  const oxide=Math.max(0,.7-t*.5-up*.24)*.09
  rgb.push(.19*k+.12*worn**4,.135*k+oxide+.085*worn**4,.102*k+oxide+.057*worn**4)
 })
}
