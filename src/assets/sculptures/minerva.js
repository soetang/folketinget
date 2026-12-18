import * as T from 'three'

const {sin,cos,PI,abs,exp}=Math
const sides=[-1,1]

export function minerva(clay){
 const {foot,form,pose}=clay
 foot(-6,0,3,-.12,.91)
 foot(19,0,-3,.82,.92)
 peplos(clay)
 sleeves(clay)
 aegis(clay)
 form([[131,0,0,12,10],[137,0,0,8.5,8],[141,0,0,5.6,6],[150,0,1,5.7,6]])
 pose(new T.Matrix4().makeRotationFromEuler(new T.Euler(.056,-.056,0,'YXZ')).setPosition(0,154,1),()=>helmet(clay))
 pose(new T.Matrix4().makeRotationY(-.22).scale(new T.Vector3(1.13,1.06,1.09)).setPosition(-26,0,12),()=>owl(clay))
}

// The pressed folds open over the advancing knee and pool at the ankle.
// A second, shorter fall fans out from the high waist, lifting at centre.
function peplos({sheet}){
 function drape(rows,n,over){
  sheet(rows.length,n,(i,j)=>{
   const [y,x,w,d,lean,amp,pull=0]=rows[j],t=2*PI*i/n
   const a=t+lean+.045*sin(3*t+lean*5),s=sin(a),c=cos(a)
   const ridge=cos(t*n/4+.68*sin(t*5))
   const knee=exp(-5*(1-cos(a-.81)))
   const fold=amp*(ridge+.42*cos(7*t+lean*3))*(1-.83*knee)
   const lift=over?pull*(Math.max(0,c)**6+.17*cos(3*a)):pull*knee
   const hem=over?0:Math.max(c,0)**5*exp(-9*(s+.46)**2)*Math.max(0,5-y)
   return [x+s*(w+fold),y+lift+hem,c*(d+fold)+knee*(over?3:6),.95+.135*ridge*(1-knee)]
  },true)
 }
 drape([[0,3,22,14,.18,2.4],[4,3,22,14,.1,2.5],[10,3,20,13,.02,2,4],
  [16,3,21,15,-.06,2.3,1],[22,3,20,13,-.1,2.3,2],[34,2,21,15,-.21,2.7,-5],
  [40,1,21,13,-.24,2.6,-7],[52,0,22,14,-.16,2.2,-4],[70,0,21,14,-.08,2.6],
  [87,0,18,12,0,1.8],[111,0,14,9,0,1]],56,false)
 drape([[56,-1,19,12,-.11,2,24],[56,-1,22.5,17,-.11,2.7,24],
  [61,-1,22,17,-.08,2.7,22],[82,-1,21,16,0,2.2,9],[94,0,18,14,0,2.1,4],
  [107,0,15,11,.02,1.9],[121,0,14,9,0,1.1]],48,true)
}

// Staggered scallops under a rolled edge, with paired lobes at the hem.
function aegis({sheet,oval,form,roll}){
 const profiles=[[13,9],[17,13],[17.6,13],[18,14],[18.6,15],[19,15],[19,14.4],[19,13],[18,11],[13,10],[6,5]]
 sheet(profiles.length,48,(i,j)=>{
  const a=i*PI/24,s=sin(a),c=cos(a),u=j/10
  const [w,d]=profiles[j],lobe=abs(sin(3*a))*Math.max(c,0)
  const scallop=cos(i*PI/2+Math.floor(j/2)*PI)
  const scale=j%2 ? .72*scallop : 0
  const lip=j===1||j===9
  const low=117-9*lobe,high=139-6*Math.max(0,c)**3
  const y=low+(high-low)*u-(j%2||j===0||j===10?0:.78*scallop)
  return [s*(w+scale),y,c*(d+scale)-Math.min(c,0)*2,lip?1.13:.95+.21*scale+.07*(j%2)]
 },true)
 form([[112,0,0,11,8],[119,0,0,15,10],[124,0,0,15,10]],12,.8)
 oval(0,127.5,14.2,3.8,3.6,1.25,.78)
 form([[125,0,15,.3,.4],[126.8,0,15,2,1.5],[129,0,15,2.5,1.6],[130,0,14.5,1.5,1]],8,1.1)
 roll([[0,127,16,.47],[0,128.8,16,.25]],.92,5)
 for(const s of sides){
  roll([[0,129,15.6,.5],[s*2,129.8,15.4,.85],[s*4,128.8,14.7,.64],[s*5,129,13,.15]],1.12,5)
  roll([[s*.25,128.3,16.3,.16],[s*1.6,128.4,16,.4]],.53,5)
 }
}

function helmet({head,form,roll,sheet,oval}){
 head(0,0,0,0,0,.91)
 oval(0,-2,-7,8,9,5,.76)
 for(const s of sides){
  for(let j=0;j<3;j++)roll([[s*6,4,5-j*2,1],[s*(8+j*.42),.5-j,3-j*2,1.65],
   [s*8,-3-j,1-j*2,1.8],[s*6,-6-j,-6,1.1],[s*3,-9,-9,.45]],.88+.06*j,6)
  form([[0,s*8,0,1.2,5],[5,s*9,-1,1.3,5.8],[12,s*11,0,.15,.2]],6,1.1)
 }
 sheet(8,16,(i,j)=>{
  const [y,w,d]=[[2,8,10],[2,9.7,11.4],[3,9.4,11],[7,9.7,11.2],[8,9.4,11],
   [11,8.4,9],[13.5,5,6],[14,.8,1]][j],a=PI*i/8
  return [w*sin(a),y+(3*cos(a)-.9)*Math.max(0,1-j/5),d*cos(a)-.4,j===1||j===3?1.14:.99]
 },true)
 form([[12,0,0,3,6],[16,0,1,2,3],[19,0,1,3,6]],8,.86)
 // Fluted horsehair fan swept from the brow to the nape.
 sheet(23,8,(i,j)=>{
  const a=j*.104-.53,b=i*PI/4,rim=j%2 ? .74 : 1
  const size=j===0||j===22 ? .05 : rim
  const r=16+4*size*cos(b)
  return [3.16*size*sin(b),6+r*cos(a),-r*sin(a),rim]
 },true)
}

function sleeves({sheet,roll,hand,form}){
 for(const s of sides){
  const elbow=s<0?27:24
  const sections=[[s<0?92:91,elbow,.2,.2],[96,elbow,6.6,6],[102,elbow,7.5,9],
   [105,elbow-1,6.6,8],[108,22,7,8],[114,20,6,7],[126,17.6,7,7],[133,15,5.6,6],[137,11,2,3]]
  sheet(sections.length,16,(i,j)=>{
   const [y,x,w,d]=sections[j],a=i*PI/8,r=cos(7*a+j*.24)
   return [s*x+(w+.6*r)*sin(a),y+(j>0&&j<4?3*sin(a)*s:0),(d+.8*r)*cos(a),.94+r*.1]
  },true)
 }
 roll([[-26,101,2,4.3],[-30,109,6,5.8],[-32,119,10,5.1],[-33,129,16,3.3],[-32,132,17,3]],1,10)
 roll([[24,102,2,4],[25,98,4,5.3],[26,91,7,5],[27,84,11,3.4],[29,79,14,3],[31,76,16,3]],1,10)
 hand(-32,132,17,.15,.12,.98)
 hand(31,74,16,-.6,.63,.94)
 roll([[-19,0,12,.86],[-32,132,17,.89],[-33.5,149,18,.9]],.92,8)
 form([[148,-33.5,18,1.4,1.4],[150,-33.7,18,2.1,1.2],[158,-35,19,.1,.1]],6,1.1)
 olive(roll)
}

function olive(roll){
 roll([[29,75,16,.75],[35,72,17,.66],[40,70,17,.47],[44,66,16,.14]],.87,5)
 for(const [x,y,dx,dy] of [[35,72,3,3],[38,71,-1,-5],[40,70,5,1],[42,68,1,-3]]){
  roll([[x,y,17,.45],[x+dx,y+dy,17,.26]],.9,5)
  for(const s of sides)roll([[x+dx*.7,y+dy*.7,17,.19],[x+dx+s*1.2,y+dy+.5,17,1,.44],
   [x+dx+s*3,y+dy+1.6,16,.05]],1.12,5)
 }
}

function owl({oval,form,sheet,roll}){
 form([[1,0,0,3,3],[5,0,0,6,6],[11,0,0,7,7],[15,0,0,5,5],[18,0,0,3,3]],10)
 oval(0,18,1,5.8,5.6,5.4,.91,10)
 for(const x of [-2,0,2])roll([[x,5,4.8,.15],[x,10,6.6,.7],[x,14,5.5,.1]],1.08,5)
 for(const s of sides){
  form([[2,s*5,-3,.6,1],[6,s*6,-1,2,5],[11,s*6,0,2.5,5],[16,s*4,0,1,2]],7,.86)
  oval(s*3,.85,3,2.5,.9,3,.83,6)
  sheet(5,10,(i,j)=>{
   const a=PI*i/5,[r,z,l]=[[3,4,.83],[2.65,5.9,1.11],[1.55,6,.59],[1,6.5,.74],[.06,6.8,.53]][j]
   return [s*2.35+r*cos(a),19+r*sin(a),z-.36*s*r*cos(a),l]
  },true)
 }
 roll([[0,19,6,1.2],[0,17,7,1],[0,15,6,.1]],1.15,6)
}
