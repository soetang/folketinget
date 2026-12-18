import * as T from 'three'
import {texturedTriangles} from '../../render/mesh-surface.js'

// Drabantsalen, DKS cross-axis photograph and visitor guide pp.14–16,62.
// Face +X towards the aisle; rotate the whole carving on the opposite plinth.
// Keep the two hand positions independent of the shoulder bearing the abacus.
export function guardCarvings(g){
 const stone=g.lime.clone()
 stone.vertexColors=true
 stone.emissive.setHex(0x171415)
 const figures=[carve(false),carve(true)]
 return (x,z,side,i)=>g.obj(figures[(i+Number(side>0))%2],stone,x,0,z,1,1,1,side>0?0:Math.PI)
}

function carve(raised){
 const pos=[],uv=[],colors=[],idx=[]
 function vertex(x,y,z,shade){
  pos.push(x,y,z)
  uv.push(x*.37+z*.51,y*.53)
  colors.push(shade,shade*.97,shade*.92)
 }
 // Each contour shares normals with the next. Close the small end cuts,
 // including on the fingers and the cloth where it turns under the knee.
 function sweep(n,count,point){
  const first=pos.length/3
  for(let j=0;j<count;j++){
   const k=pos.length/3
   for(let i=0;i<n;i++){
    point(j,2*Math.PI*i/n)
    if(!j)continue
    const a=k+i,b=k+(i+1)%n
    idx.push(a-n,b-n,a,b-n,b,a)
   }
  }
  const last=first+(count-1)*n
  for(let i=1;i<n-1;i++)idx.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 // y, centre in depth and across, radii, local occlusion. Horizontal
 // sections allow the spine to bend forward without tilting the bearing.
 function form(rows,n=10){
  sweep(n,rows.length,(j,a)=>{
   const [y,x,z,w,d,k=1]=rows[j]
   vertex(x+w*Math.cos(a),y,z-d*Math.sin(a),k)
  })
 }
 function limb(rows,n=8){
  const path=rows.map(([x,y,z])=>new T.Vector3(x,y,z))
  const t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
  const ref=new T.Vector3(0,0,1)
  sweep(n,rows.length,(j,angle)=>{
   if(!angle){
    t.subVectors(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]).normalize()
    if(!j&&Math.abs(t.z)>.85)ref.set(0,1,0)
    a.crossVectors(ref,t).normalize()
    b.crossVectors(t,a).normalize()
    ref.copy(b)
   }
   const [x,y,z,r,h=r,k=1]=rows[j],u=r*Math.cos(angle),v=h*Math.sin(angle)
   vertex(x+u*a.x+v*b.x,y+u*a.y+v*b.y,z+u*a.z+v*b.z,k)
  })
 }
 torso(form)
 legs(form,limb)
 cloth(sweep,vertex,limb)
 arms(limb,raised)
 head(form,limb)
 return texturedTriangles(pos,uv,idx,colors)
}

function torso(form){
 form([[5.04,-.09,0,.24,.31,.52],[5.29,-.075,0,.328,.405,.68],
  [5.47,-.061,.012,.27,.33,.79],[5.61,-.024,.018,.3,.38],
  [5.79,.019,0,.33,.436,.78],[5.95,.067,0,.348,.474],
  [6.11,.066,0,.39,.513,.87],[6.24,-.02,0,.42,.487,.71],
  [6.33,-.046,0,.334,.347,.42]],14)
 for(const s of [-1,1]){
  form([[5.76,.248,s*.185,.05,.083,.46],[5.84,.267,s*.194,.129,.19,.92],
   [5.98,.253,s*.205,.175,.205],[6.105,.195,s*.244,.148,.156,.66]],9)
  form([[5.67,-.23,s*.175,.066,.094,.59],[5.98,-.19,s*.216,.148,.21],
   [6.18,-.204,s*.204,.187,.241,.91],[6.29,-.206,s*.158,.162,.178,.47]],9)
  for(const y of [5.48,5.63])form([[y-.095,.2,s*.086,.036,.048,.6],
   [y,.246+(y-5.48)*.3,s*.089,.069,.094,.97],[y+.1,.214,s*.08,.05,.076,.65]],7)
 }
}

function legs(form,limb){
 // A bent bare leg on one side, a weight-bearing heel under the long fold.
 form([[3.91,.094,-.264,.122,.11,.5],[4.13,.061,-.269,.096,.107],
  [4.38,.074,-.25,.148,.139],[4.62,.212,-.23,.136,.14,.78],
  [4.75,.263,-.22,.177,.155],[4.88,.18,-.197,.205,.187],
  [5.17,-.017,-.176,.224,.205,.86],[5.32,-.094,-.17,.142,.159,.64]])
 for(const s of [-1,1]){
  const x=s<0?.12:-.12,z=s*.25
  form([[3.855,x+.072,z,.224,.124,.42],[3.93,x+.082,z,.228,.151],
   [4.006,x,z,.164,.131],[4.159,x-.034,z,.076,.081,.63]],8)
  for(let i=0;i<5;i++){
   const u=z+(i-2)*.046
   limb([[x+.202,3.951,u,.038],[x+.328-.017*i,3.912,u,.029],
    [x+.338-.017*i,3.88,u,.018]],5)
  }
 }
}

function cloth(sweep,vertex,limb){
 // One continuous fall with a high hem at the projecting knee. Rotate
 // the creases from the hip to the floor, recess and darken each trough.
 const rows=[[3.864,.438,.424,.48],[4.02,.466,.411,.78],[4.35,.405,.395,.89],
  [4.71,.397,.407,.96],[5.02,.422,.452,.94],[5.25,.433,.464,.88],[5.39,.369,.41,.69]]
 sweep(36,rows.length,(j,a)=>{
  const [y,w,d,k]=rows[j],t=(y-3.864)/1.526
  const lift=Math.max(0,Math.cos(a-.69))**3
  const phase=8*a+3.4*t+.64*Math.sin(3*a+t)
  const fold=.5+.36*Math.cos(phase)+.14*Math.sin(2*phase)
  const r=.93+.18*fold+.026*Math.cos(5*a)
  vertex(-.1+w*r*Math.cos(a)+.11*lift,y+lift*1.14*(1-t)-.087*t*Math.cos(a+.48),
   -d*r*Math.sin(a),k*(.46+.64*fold))
 })
 // Diagonal selvage and the sash gathered high at the back.
 for(let i=0;i<2;i++){
  const path=[]
  for(let j=0;j<=12;j++){
   const a=j*Math.PI/6
   path.push([-.08+.428*Math.cos(a),5.31+i*.069-.108*Math.cos(a+.85),.446*Math.sin(a),.048,.065,.88])
  }
  limb(path,6)
 }
 limb([[-.21,5.29,.418,.078],[-.018,5.13,.45,.106],[.245,4.76,.351,.089],
  [.338,4.53,.157,.075],[.35,4.45,.031,.048],[.246,4.39,-.042,.029]],7)
}

function arms(limb,raised){
 for(const s of [-1,1]){
  const high=s>0||raised
  const elbow=high?[.255,5.82,.603*s]:[.176,5.58,-.54]
  limb([[-.204,6.105,.28*s,.09],[.006,6.104,.435*s,.218,.204,.82],
   [.128,6.031,.519*s,.184],[.172,(6.07+elbow[1])/2,.541*s,.162],
   [...elbow,.116,.127,.74]])
  const [x,y,z]=elbow
  if(high){
   limb([[x-.046,y,z,.099],[x+.035,y+.021,z,.14],[.397,5.946,.474*s,.14],
    [.505,6.088,.283*s,.085],[.524,6.121,.248*s,.072]])
   limb([[.469,6.058,.309*s,.073],[.522,6.141,.229*s,.097,.069],
    [.548,6.198,.194*s,.075,.05]],7)
   for(let i=0;i<4;i++){
    const u=.472+.046*i
    limb([[u,6.14,.239*s,.029],[u+.015,6.225,.187*s,.026],
     [u+.002,6.265,.137*s,.016]],5)
   }
  }else{
   limb([[x-.052,y+.047,z,.1],[.247,5.578,-.47,.139],[.361,5.583,-.309,.14],
    [.408,5.665,-.116,.081],[.405,5.689,-.018,.088]])
   for(let i=0;i<4;i++){
    const h=5.61+.042*i
    limb([[.396,h,-.108,.028],[.438,h+.029,.025,.026],[.411,h+.025,.082,.016]],5)
   }
  }
 }
}

function head(form,limb){
 form([[5.794,.527,0,.074,.094,.63],[5.864,.556,0,.134,.141],
  [5.96,.513,0,.2,.185,.88],[6.067,.49,0,.206,.198,.72],
  [6.185,.454,0,.203,.196,.86],[6.278,.417,0,.134,.138,.53]],12)
 form([[5.903,.69,0,.047,.044,.55],[5.94,.711,0,.062,.047],[6.036,.679,0,.038,.028]],7)
 for(const s of [-1,1]){
  limb([[.691,6.023,.008*s,.035],[.706,6.043,.076*s,.034],[.647,6.056,.144*s,.021]],6)
  limb([[.68,5.911,.011*s,.027],[.685,5.893,.085*s,.037],[.62,5.852,.125*s,.019]],6)
 }
 for(let i=-3;i<=3;i++){
  const z=i*.047,w=Math.abs(i)*.012
  limb([[.55,5.928,z,.053],[.633-w,5.824,z,.056,.046,.73],
   [.611-w,5.699+w,z*.83,.021,.022,.52]],6)
  limb([[.39,6.216,z,.056],[.53,6.228-w,z,.079],[.641-w,6.156,z,.066],
   [.677-w,6.066+.026*Math.sin(i),z+.025,.029,.03,.63]],6)
 }
}
