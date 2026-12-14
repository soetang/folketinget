import * as T from 'three'

const {sin,cos,PI}=Math

function coiffure(c){
 const turn=new T.Matrix4().makeRotationFromEuler(new T.Euler(.042,-.438,.033,'YXZ'))
 c.pose(turn.setPosition(-1,165.7,2),()=>{
  c.head(0,0,0,0,0,.97)
  c.form([[-8,0,-6,3,2],[-4,0,-5,7,5],[1,0,-3,9.7,8],[7,0,-2,10,10],
   [11,0,-1,8.5,8],[13.7,0,0,4.6,4],[14,0,0,.05,.05]],14,.82)
  c.oval(0,-3,-10,5.7,6,4,.86)
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const h=k*1.6
    c.roll([[s,6+h,8,.45],[5*s,4.5+h,7.5,1.3],[8*s,2.6+h,5,1.5],[9*s,1+h,2,1.45],
     [9*s,-1+h,-3,1.3],[7*s,-4+h,-7,1.5],[3*s,-5+h,-11,1],[0,-4+h,-12,.2]],.94,5)
    c.roll([[s*(1+h),8,7,1],[s*(1.4+h),13-h*.3,3,1.35],[s*(2+h),12-h*.3,-5,1.3],
     [s*(3+h),8,-9,1.5],[s*(3+h),1,-11,.5]],.96,5)
   }
  }
  // The diadem peaks above the part and narrows behind the ears.
  c.sheet(4,20,(i,j)=>{
   const a=i*PI/10,b=(1+cos(a))/2,r=[9.4,10.25,10.8,8.4][j]
   return [r*sin(a),-3+9*b*b+[0,0,2+4*b,2+4*b][j],r*cos(a)-.45,1.08]
  },true)
 })
}

function bodice(c){
 c.form([[135,0,0,15,9],[143,0,0,15,10],[147,0,0,13,8],[150,0,0,7.6,6],
  [155,-.5,1,5.4,5.5],[162,-1,1,6.3,6.6]])
 // Tight fluting fans from the high girdle to the scooped collar.
 const rows=[[97,18,14,1.5],[110,16,12,1.45],[118,14,10,.5],[120,14,10,.35],
  [123,16,11,1],[129,18,12,1],[134,18.3,12,.9],[140,18,11,.75],[145,15,9,.35],[144,11,8,0]]
 c.sheet(rows.length,44,(i,j)=>{
  const [y,w,d,l]=rows[j],a=i*PI/22,s=sin(a),f=Math.max(cos(a),0)
  const fold=cos(17*a+sin(5*a)+.14*j),r=l*fold
  const drape=Math.exp(-((y-131)**2)/54)*f*(2+3.6*sin(3*a)**2)
  return [s*(w+r),y+s*1.1-5*f*f*Math.max(0,(j-6)/2),cos(a)*(d+r)+drape,.96+.14*r]
 },true)
 c.form([[117.8,0,0,14.2,10.3],[118,0,0,15.2,11],[120.6,0,0,15.1,11],[121,0,0,14,10]],20,1.09)
}

// A projecting knee pulls three layers of cloth off the vertical.
function skirt(c){
 c.foot(-18,0,6,-.87)
 c.foot(8,0,-1,.05)
 c.roll([[-18,4,6,4],[-18,11,6,5],[-15,33,8,8],[-13,54,10,9]],.81)
 const fall=[[0,2],[0,4],[3,1],[9,0],[22,0],[38,0],[54,0],[72,-1]]
 c.sheet(fall.length,52,(i,j)=>{
  const [y,flare]=fall[j],a=PI*i/26+.06*sin(j),s=sin(a),f=cos(a)
  const ridge=cos(14*a+.5*sin(5*a)+.15*j)
  const lift=7*Math.max(0,f)**3*(Math.exp(-((s-.42)**2)*20)+Math.exp(-((s+.82)**2)*10))
  const r=1.8*ridge+flare-lift*.54
  return [-1+(19.5+r)*s,y+lift*Math.max(0,1-y/12),1+(11+r)*f-4*s,.82+.23*ridge]
 },true)
 const hem=[[0,-2],[0,1],[.05,1.4],[.12,.1],[.29,1],[.55,.6],[.76,1],[1,-.5]]
 c.sheet(hem.length,44,(i,j)=>{
  const [t,inset]=hem[j],a=PI*i/22,s=sin(a),f=cos(a),edge=21+11*Math.tanh(3*s)
  const y=edge+(88-edge)*t,fold=cos(9*a-6*t+sin(3*a))
  const knee=Math.exp(-((y-53)**2)/390)*Math.max(0,f-s)*.7
  const r=inset+1.35*fold*(1-knee)
  return [-2+(23+r)*s,y+1.2*fold,(14+r)*f-4*s+3+4*knee,.97+.16*fold*(1-knee)]
 },true)
}

function mantle(c){
 const bands=[[0,-1],[0,2],[.12,2],[.17,-.3],[.23,2.3],[.35,.2],[.43,2.7],
  [.52,-.8],[.59,2.4],[.7,0],[.76,2],[.82,.1],[.91,2],[1,1.5],[1,-2]]
 c.sheet(bands.length,32,(i,j)=>{
  const [t,roll]=bands[j],a=PI*i/16,s=sin(a),f=cos(a)
  const y=68-24*s+(40+26*s-7*f)*t+2*sin(3*a+t*6)
  const gather=Math.max(0,(y-91)/16),r=roll+.8*cos(4*a+4*t)-4*gather
  return [(21.8+r)*s,y,3-3*s+(15.5+r)*f+2*Math.max(f,0)*(1-t),.86+.095*roll]
 },true)
 // A doubled, bunched return of the mantle at the waist.
 c.sheet(9,25,(i,j)=>{
  const t=i/24,a=-PI*j/4,r=cos(31*t+1.7*sin(a)),end=Math.min(1,i+.025,24.025-i)
  return [-12+30*t,106+3*t-3*sin(PI*t)+(5.6+r)*cos(a)*end,
   18+sin(a)*(4+r)*end-12*t**3,.97+.15*r]
 })
 c.roll([[-19,111,3,1],[-17,105,12,2],[-12,101,17,2],[-5,98,19,1]],1.03)
 // Pinched tail over her shoulder; descend behind the elbow on the far side.
 const tail=[[93,19,10,1],[98,21,11,4],[117,21,12,4],[133,20,13,3],
  [141,18,11,2],[147,14,4,3],[147,13,-3,4],[140,14,-10,5],[118,14,-12,6],[103,12,-11,6]]
 c.sheet(tail.length,16,(i,j)=>{
  const [y,x,z,w]=tail[j],a=PI*i/8,r=cos(4*a+j*.61),b=(j-1)*PI/7
  const depth=j===0?0:3+r
  return [x+(w+r)*sin(a),y+cos(a)*3*sin(b),z+cos(a)*depth*cos(b),.92+.19*r]
 },true)
}

function arms(c){
 c.roll([[-11,143,0,1],[-16,139,0,5.8],[-18,134,0,6.2],[-20,125,1,5.2],
  [-22,116,2,4.5],[-25,110,4,5.1],[-28,102,7,5.4],[-34,92,12,3.8],[-38,88,14,3]],1,10)
 c.hand(-39,87,14,-.4,-.9,1.1)
 c.roll([[12,143,0,2],[17,139,0,5.9],[20,132,0,6.1],[23,120,1,5.7],
  [27,112,4,4.6],[29,110,7,3],[30,113,10,4.6],[30,120,13,5],
  [27,132,16,3.7],[24,137,16,3.1],[21,140,15,3]],1,10)
 c.hand(20,140,15,.3,.3,1.1)
}

function rudder(c){
 c.form([[0,-32,7,.6,.7],[1,-32,7,2,1.7],[38,-35,10,9,3],[53,-36,11,10.4,3],
  [58,-38,11,8.6,2.5],[60,-38,11,6,1.7],[60.5,-38,11,.05,.05]],12,.95)
 for(const side of [-1,1]){
  c.roll([[-38+8*side,55,11,.75],[-38+7*side,59,11,1.45],[-38+5*side,61,11,1.6],
   [-38+3*side,61.2,11,1.1],[-38+side,59,11,.4]],1.03,6)
 }
 c.roll([[-32,1,7,.7],[-36,54,13,2.2],[-39,86,15,1.7],[-40,92,15,1.7],
  [-40,93,15,2.25],[-40,94,15,1.8],[-40,94.3,15,.05]],1.07,9)
}

function wheel(c){
 c.pose(new T.Matrix4().makeRotationY(-.46).setPosition(26,11,-4),()=>{
  const section=[[11,-2],[11,1.6],[10.5,2.1],[8.8,2.1],[8.8,-2],[11,-2]]
  c.sheet(section.length,24,(i,j)=>{
   const [r,z]=section[j],a=-i*PI/12
   return [r*sin(a),r*cos(a),z,1.06]
  },true)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   c.roll([[0,0,0,1.8],[6*sin(a),6*cos(a),0,.87],[9.4*sin(a),9.4*cos(a),0,1.38]],.95,6)
  }
  c.oval(0,0,0,3.6,3.6,3.4,1.1)
 })
}

export function nemesis(clay){
 skirt(clay)
 mantle(clay)
 bodice(clay)
 arms(clay)
 coiffure(clay)
 wheel(clay)
 rudder(clay)
}
