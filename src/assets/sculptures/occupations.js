import * as T from 'three'
import {plasterCast} from '../../chamber/plaster.js'

// Just Nielsen-Sondrup, Statuerne (FT, Om Folketingssalen). R-audience3
// and F-aac9: seen from the dais, left to right is decreasing hall X.
// Sculpt in centimetres above the plinth, +Z out towards the chamber.
export function buildOccupations({obj,box},{white,cream}){
 const plaster=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const clay=plasterCast()
 const carving=pierCarving(clay)
 for(const [x,sculpt] of [[9.6,fisher],[3.2,merchant],[-3.2,farmer],[-9.6,craftsman]]){
  // The stepped foot projects past the lower rail, under both shoes.
  box(white,x,5.226,9.592,.67,.15,.38)
  box(cream,x,5.327,9.592,.63,.052,.377)
  box(white,x,5.377,9.592,.604,.048,.347)
  box(white,x,5.46,9.592,.55,.12,.324)
  obj(carving,plaster,x,5.52,9.754,.01,.01,.01,Math.PI)
  sculpt(clay)
  obj(clay.cast(),plaster,x,5.52,9.754,.01,.01,.01,Math.PI)
 }
}

function pierCarving({sheet,roll,cast}){
 // Ribbon of folded leaves inside the existing double fillet.
 for(const s of [-1,1]){
  sheet(151,3,(i,j)=>{
   const u=i-1,a=j*Math.PI*.67+u*s
   const ridge=(1-u*u)*(.5+.5*Math.cos(a))
   return [s*40.8+3*u+.63*s*Math.sin(a),j*4-10,.6+1.65*ridge,.78+.31*ridge]
  })
  const scroll=[]
  for(let j=0;j<=16;j++){
   const a=j*.34,r=11-.55*j
   scroll.push([s*(12+r*Math.sin(a)),569-r*Math.cos(a),2,2.9-.11*j])
  }
  roll(scroll,.97,5)
  for(let j=0;j<3;j++){
   const y=563-j*12,w=14-j*3
   roll([[0,y-9,1,1],[s*w*.49,y-3,3,3.8],[s*w,y+2,1,.6]],.96,6)
  }
 }
 for(let j=-2;j<=2;j++)roll([[0,560,2,1],[j*3,572,4,3.4],[j*5,581-j*j,1,.7]],1,6)
 return cast()
}

// A soft contact shadow against the panel. Envelope follows the stance,
// the projecting elbows and the head, tapering back into the pale field.
function contact({sheet},hip,left,right,head){
 sheet(29,15,(i,j)=>{
  const x=(i-7)*4.8,y=j===28?596:j*7.5
  const gap=Math.min(Math.hypot(x-head,y-169)-10,
   Math.max(Math.abs(x-hip)-15,Math.abs(y-54)-52),
   Math.hypot((x-(left+right)/2)*.86,y-125)-(right-left)*.46)
  const shade=Math.exp(-.105*Math.max(0,gap))*(1-(x/34)**6)
  return [x,y,0,1.11-.8*shade]
 })
 // Shade under the insteps on the projecting top of the plinth.
 sheet(6,9,(i,j)=>{
  const x=(i-4)*6,z=31-j*6
  return [x,.16,z,1-.74*Math.exp(-.008*((Math.abs(x)-10)**2+(z-17)**2))]
 })
}

function head(clay,x,y,z,yaw,bow,hat=false){
 const {form,roll,pose}=clay
 form([[145,x*.4,15,9,8],[151,x*.6,16,8,7.5],[157,x*.76,16,6,7],[y,x,z,6.8,7]],10,.91)
 const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(bow,yaw,0,'YXZ'))
 pose(matrix.setPosition(x,y,z),()=>{
  // Hollow at the eyes between cheekbones and brow, narrowing to the jaw.
  form([[-11,0,5,.3,.3],[-10,0,5,3.8,4],[-9,0,3,5.5,6],[-5,0,1,7.3,8.5],[-2,0,0,8.1,10],
   [1,0,0,8.2,9],[3,0,0,8.3,10],[8,0,-1,7.9,9],[11,0,-1,5,6],[12,0,-1,.3,.3]],16)
  form([[-4,0,9,.3,.3],[-3,0,10,1.8,2.6],[2,0,9,1.2,1.1]],8)
  roll([[-3,-6,9,.2],[0,-5.7,9.7,.67],[3,-6,9,.2]],.78,5)
  for(const s of [-1,1]){
   roll([[s*1,1,9,.2],[s*3.6,.6,8.6,.58],[s*6,1,6.3,.24]],.62,5)
   roll([[s*.6,2,9.7,.4],[s*3,2.6,9.3,.82],[s*6,2.3,6.9,.45]],1,5)
   form([[-4,s*8,0,.4,.7],[0,s*8,0,1.3,2],[2,s*8,0,.6,1]],7,.92)
  }
  if(hat)return souwester(clay)
  form([[0,0,-4,8,6.7],[6,0,-1.7,8.7,10],[10,0,-1,7.3,8],
   [12,0,-1,4,5],[12.6,0,-1,.2,.2]],13,.9)
  roll([[-8,4,3,.4],[-6,7,6,1.3],[-3,8,8,2],[2,7,8.7,1.5],[6,7,6,.45]],.94)
 })
}

function souwester({sheet,form}){
 form([[4,0,-1,10.6,12.7],[11,0,-2,9,10],[15,0,-2,5,6],[16,0,-2,.1,.1]],16)
 // Undercut, dipped brim extended over the nape.
 sheet(4,20,(i,j)=>{
  const a=i*Math.PI/10,c=Math.cos(a),r=[10,16,16,10.5][j]
  return [r*Math.sin(a),[4,0,1,7][j]+c*5.7,c*(r+3)-3,j<2?.65:1]
 },true)
}

function creases(a,phase){
 return .65*Math.cos(6*a+phase)+.35*Math.cos(9*a-phase*.42)
}

// Tailored sections: stagger the ridges diagonally from the held waist
// across the hips, and lift one corner of the apron over the forward leg.
function cloth({sheet},rows,lift=0){
 // Turn the low edge under: the most frequent view is from below.
 const [base,cx,cz]=rows[0]
 sheet(2,24,(i,j)=>{
  const a=i*Math.PI/12,u=Math.sin(a),[,,,w,d,phase]=rows[0]
  if(!j)return [cx+u,base+1,cz+Math.cos(a),.58]
  const fold=creases(a,phase)
  return [cx+w*u,base+lift*(u+.27*fold),cz+(d+fold*1.55)*Math.cos(a),.8]
 },true)
 sheet(rows.length,24,(i,j)=>{
  const [y,x,z,w,d,phase]=rows[j],a=i*Math.PI/12
  const u=Math.sin(a),v=Math.cos(a)
  const fold=creases(a,phase)
  const hem=lift*Math.max(0,1-j*.4)*(u+.27*fold)
  return [x+w*u,y+hem,z+(d+fold*1.55)*v,.965+.19*fold]
 },true)
}

// A free knee moves out and forward, while the other leg carries
// the weight. Shape the trouser creases into the calf and ankle.
function legs({form},hip,bent,step,boots=false){
 for(const s of [-1,1]){
  const free=s===bent,foot=s*10+(free?step:0),z=free?17:13
  const knee=s*9+hip*.6+(free?step*.45:0),k=free?22:14
  form([[0,foot,z+6,.2,.3],[0,foot,z+6,6,13],[3,foot+s,z+6,6.8,13.2],[6,foot+s,z+4,6.5,11.5],
   [10,foot,z,5.8,7.4],[14,foot,z,5.5,6]],10,.88)
  const calf=boots?[[9,foot,z,6,7],[28,knee,k-2,8.6,10],[38,knee,k,8.8,9.7],
   [40,knee,k,9.3,10],[41,knee,k,7,8]]:
   [[7,foot,z,6,7],[10,foot,z,7.8,8],[13,foot+s,z,6.8,7.6],
    [16,foot,z,7.4,8],[29,knee,k-2,8,9]]
  form([...calf,[42,knee,k,7.4,8],[46,knee,k+.6,8.3,9],[49,knee-s,k,7.7,8],
   [56,knee,k-1,8.6,10],[77,s*9+hip,15,10,12],[91,s*8+hip,14,10.8,13],
   [102,s*7+hip,14,9,11]],12,boots?.91:1)
 }
}

function shirt(clay,hip,lean,open=false){
 cloth(clay,[[92,hip,15,17,13,1],[103,hip,15,16,12,2],[108,hip,16,17,13,2.4],
  [111,hip,16,20,14,3],[116,hip,15,19,14,3.9],[132,lean,15,21,15,5.1],
  [143,lean,14,23,13,5],[149,lean,14,18,11,5.6],[153,lean,15,8,8,6]])
 // The pulled edge gathers on the high side of the hip.
 clay.roll([[hip-16,115,22,.3],[hip-9,110,27,1.3],[hip-1,109,29,1.8],
  [hip+7,111,28,1.1],[hip+15,118,22,.3]],.93)
 if(!open)return
 for(const s of [-1,1])clay.roll([[lean+s*8,152,17,1.5],[lean+s*8,149,23,2],
  [lean+s*5,144,26,1.6],[lean,135,30,.4]],.86)
}

function fisher(clay){
 const {roll}=clay
 contact(clay,-3,-27,25,5)
 legs(clay,-3,1,3,true)
 shirt(clay,-3,1)
 head(clay,5,165,18,.52,.16,true)
 // Open thigh-length reefer with turned lapels over the jersey.
 for(const s of [-1,1]){
  roll([[s*18-3,71,12,.5,1],[s*18-3,72,12,4,12],[s*18-3,76,13,6,14],[s*15-2,101,14,6,15],
   [s*17,132,14,7,15],[s*16,147,14,7,12],[s*8,153,16,3]],.94,10)
  roll([[s*8,154,16,2],[s*13,149,24,4],[s*12,140,28,3.7],[s*10,115,29,1.4],[s*11,91,28,.5]])
 }
 roll([[-16,145,14,5],[-23,137,14,8],[-29,115,16,7],[-28,107,20,7],
  [-25,91,28,6],[-24,86,30,4],[-24,81,31,5],[-22,77,32,1]],1,10)
 roll([[18,146,14,5],[23,138,14,8],[26,118,16,7],[24,111,21,7],
  [17,107,29,6],[12,104,32,4],[8,103,34,5],[4,101,34,1]],1,10)
 // Slack line between unequal hands, coils hanging below the lower fist.
 roll([[-24,81,33,1],[-18,78,34,1],[-11,76,35,1],[-6,76,36,1],[-3,78,36,1],[1,84,36,1],[8,104,35,1]],.87,5)
 for(let j=0;j<3;j++){
  const y=41+5*j
  roll([[-27,82,30,1],[-31+j,y+10,29,1],[-30,y+3,29,1],[-28,y,29,1],[-25,y-1,30,1],[-22,y,30,1],
   [-19,y+6,31,1],[-18,68,31,1],[-22,82,31,1]],.93,5)
 }
}

function merchant(clay){
 const {form,roll}=clay
 contact(clay,1,-29,24,1)
 legs(clay,1,1,-1)
 shirt(clay,1,-1)
 cloth(clay,[[37,1,17,22,18,.4],[41,1,17,22,18,.6],[65,1,17,21,18,1.8],
  [86,1,15,20,16,2.7],[103,1,15,17,14,3.6],[108,1,15,17,14,4]],-1.6)
 head(clay,1,166,21,.14,.49)
 roll([[-17,145,14,5],[-23,138,14,8],[-32,119,18,7],[-32,114,21,6],
  [-25,111,27,6],[-13,108,32,5],[-5,105,35,4],[-1,102,36,5],[4,100,36,1]],1,10)
 roll([[16,145,14,5],[22,136,14,8],[24,115,17,6.5],[22,109,23,6],
  [16,105,30,5],[12,102,35,4],[10,100,36,5],[7,96,36,1]],1,10)
 // Narrow straps rise from the apron and turn over the shoulders.
 for(const s of [-1,1])roll([[s*15,108,23,.4],[s*15,126,25,1.1],
  [s*12,146,24,1.5],[s*11,151,17,1]],.94,5)
 // Steelyard tucked under the elbow, bob weight and long folded sling.
 roll([[-32,108,25,1.4],[-20,104,30,1.6],[1,98,37,1.6],[18,93,37,1.4]],.83,6)
 form([[87,-3,36,1,1],[89,-3,36,4,4],[93,-3,36,4.6,4.6],[97,-3,36,1.3,1.3],[101,-3,36,1,1]],9,.9)
 roll([[11,101,37,1],[17,93,37,1.7],[15,87,37,1.5],[11,87,37,1.5],[8,98,37,1]],.87)
 roll([[13,90,36,1.7],[15,81,35,3.6],[12,72,34,2.7],[15,54,34,5],
  [15,43,33,6],[12,39,33,2]],.94,9)
 roll([[14,85,38,.5],[12,66,37,1],[10,48,38,1.5],[12,41,38,.5]])
}

function farmer(clay){
 const {roll}=clay
 contact(clay,-3,-24,27,-1)
 legs(clay,-3,1,-4)
 shirt(clay,-3,-1)
 head(clay,-1,168,18,-.21,.04)
 // Short open waistcoat, lower hand across chest, other elbow raised.
 for(const s of [-1,1])roll([[s*13-3,99,26,1],[s*14-3,108,26,4],
  [s*13,128,26,5],[s*13,146,23,4],[s*9,151,18,2]],.96,8)
 roll([[-16,144,14,6],[-21,137,14,8],[-23,117,18,7],[-19,110,24,7],
  [-11,110,30,6],[6,119,36,4],[12,122,37,5],[17,125,37,2]],1,10)
 roll([[14,145,13,6],[22,141,16,8],[29,137,21,7],[31,134,26,6.5],
  [26,134,32,6],[20,134,36,4],[15,132,37,5],[10,128,38,2]],1,10)
 for(let j=0;j<3;j++){
  roll([[11,128+j*2,39,.7],[14,129+j*2,42,1.2],[18,131+j*2,40,.5]],.94,5)
  roll([[10,119+j*2,39,.7],[14,120+j*2,41,1.2],[17,121+j*2,39,.6]],.94,5)
 }
 // Upright scythe, short transverse grip and low, swept foot.
 roll([[15,1,32,2],[15,70,33,2],[15,129,35,2],[15,134,35,1]],.91,8)
 roll([[14,77,33,1.7],[22,78,32,1.6],[28,79,29,1.6]],.89)
 roll([[15,2,32,2],[18,3,30,2.5],[24,5,21,2],[26,7,6,.4]],.86)
}

function craftsman(clay){
 const {roll}=clay
 contact(clay,2,-25,27,-4)
 legs(clay,2,-1,5)
 shirt(clay,2,-3,true)
 head(clay,-4,169,18,-.24,-.08)
 // Broad asymmetric apron, folded-over waistband, sleeves pushed up.
 cloth(clay,[[28,3,17,22,18,1],[34,3,17,23,18,1.4],[52,2,18,23,18,2.6],[68,2,16,22,18,4],
  [88,2,15,20,16,5.2],[106,2,15,17,14,6]],4)
 cloth(clay,[[99,1,16,20,16,1],[106,2,16,19,16,1.4],[110,2,16,18,15,2]],3)
 roll([[-18,145,14,5],[-24,139,14,8],[-26,120,15,7],[-26,117,15,8],
  [-27,114,16,6],[-29,104,19,5.6],[-29,90,22,3.7],[-28,84,24,5],[-26,79,25,2]],1,10)
 roll([[12,146,14,5],[20,143,14,8],[29,134,15,7],[31,131,16,8],
  [34,129,19,6],[30,124,25,5.7],[17,115,31,4],[11,111,32,4.4],[1,106,32,1]],1,10)
 for(let j=0;j<3;j++){
  roll([[2+j,105+j*1.5,33,.3],[7,107+j*1.5,35,1],[12,111+j*1.5,34,.6]],.95,5)
  roll([[24+j*2,132-j,21,.4],[28+j*2,135-j,22,1.8],[29+j*2,139-j,16,.6]],.93,6)
 }
 // The tool in the lowered hand runs down beside the shin (F-aac9).
 roll([[-28,86,24,1.8],[-24,49,26,1.9],[-14,1,30,1.4]],.91)
 roll([[-25,51,26,2],[-24,45,28,3.5],[-20,40,28,2],[-18,38,28,.6]],.86)
}
