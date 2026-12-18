import * as T from 'three'
import {sculpture} from '../../render/sculpture.js'

// For Danmarks frihed, Helge Christoffersen, 1948–50. Three separate
// oxblood-glazed stoneware reliefs. Centimetres as seen from the arm:
// right runs along +v, projection out of the plaster is towards −u.
export function buildLandingRelief({obj,paint,shadow},timber){
  const s=sculpture(glazeLight(new T.Color(timber.edge)))
  ground(s,[[2,-74,74],[3,-75,75],[21,-75,75],[22,-74,74],
    [120,-74,74],[125,-74,74],[126,-73,73]],23)
  ground(s,[[125,-72,72],[153,-72,72],[170,-65,73],[212,-51,53],
    [259,-32,37],[292,-20,23],[303,0,20],[319,4,17]],15.6)
  planting(s)
  kneeling(s)
  sapling(s)
  windowGroup(s)
  aisleGroup(s)
  const clay=s.cast(),p=clay.attributes.position,uv=[]
  for(let i=0;i<p.count;i++)uv.push(.5+p.getX(i)/480,p.getY(i)/400)
  clay.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const map=paint(1536,1280,firedTiles)
  map.anisotropy=4
  const glaze=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.31,
    bumpMap:map,bumpScale:.0018})
  // Retain the wall registration and full elevation; the moulded front
  // stops short of the walk limit at z=-53.41 by just over 24 cm.
  obj(clay,glaze,-34.44,0,-8.8,.01,.01,.00735,-Math.PI/2)
  shadow(-34.63,-8.8,.73,2.1,.033)
}

// Window reflections turn cool on the left cheeks; the lower facets
// pick up the oak below. Glaze pools dark in the undercuts.
function glazeLight(oak){
  return (rgb,n,i,t)=>{
    const x=n.getX(i),y=n.getY(i),z=n.getZ(i)
    const key=Math.max(0,.69*z-.62*x+.37*y)
    const glint=Math.max(0,.86*z-.47*x+.195*y)**22
    const base=t*(.25+.83*key+.16*y),rim=t*(.026*key**4+.27*glint)
    const bounce=Math.max(0,-y)*.055*t
    rgb.push(.165*base+rim+oak.r*bounce,.042*base+rim*.88+oak.g*bounce,
      .039*base+rim*.97+oak.b*bounce)
  }
}

function firedTiles(c){
  let seed=9341
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  c.fillStyle='#816c68';c.fillRect(0,0,1536,1280)
  c.translate(768,1280);c.scale(3.2,3.2)
  for(let j=0;j<23;j++)for(let i=-13;i<13;i++){
    const x=i*18.5,y=-j*18-18
    c.fillStyle='#fff4eb';c.fillRect(x+.13,y+.1,18.16,17.7)
    const l=202+Math.floor(next()*23)
    c.fillStyle=`rgb(${l},${l-7},${l-5})`
    c.fillRect(x+.28,y+.38,18,17.37)
  }
  for(let i=0;i<7200;i++){
    c.fillStyle=i%3?'#71383213':'#fffcf528'
    c.fillRect(next()*480-240,-next()*400,.18+next()**5*2,.24+next()**4*3)
  }
  // Lettering and the recessed double fillet on the tiled socle.
  c.textAlign='center'
  for(const [dy,col] of [[.48,'#553e39'],[-.32,'#fff9ef'],[0,'#c19988']]){
    c.fillStyle=c.strokeStyle=col;c.lineWidth=.53
    c.strokeRect(-70,-114+dy,140,45)
    c.strokeRect(-63,-110+dy,126,37)
    c.font='bold 9px serif'
    c.fillText('FOR DANMARKS FRIHED',0,-96+dy,111)
    c.font='bold 4.8px serif'
    c.fillText('TIL MINDE OM DE OFRE DANSKE MÆND OG KVINDER',0,-85+dy,117)
    c.fillText('BRAGTE I AARENE 1940–45',0,-78+dy,78)
  }
}

// A stepped silhouette with rounded arrises. Turn the end rows back
// into the wall as well, so the hanging wings have visible undersides.
function ground(s,rows,depth){
  const cross=[[0,-1,.4],[0,depth-1,.64],[.01,depth,.95],[.5,depth,.68],
    [.99,depth,.92],[1,depth-1,.7],[1,-1,.45]]
  const path=[rows[0],...rows,rows.at(-1)]
  s.sheet(path.length,cross.length,(i,j)=>{
    const [y,l,r]=path[j],[t,d,light]=cross[i]
    const end=j===0||j===path.length-1
    return [l+(r-l)*(end?(i+.25)/6.5:t),y,end?-2:d,end?.46:light]
  })
}

// Broad folded planes between narrower rolled edges. Rows ascend from
// hem to shoulder; a moving crest keeps the folds following the pose.
function mantle(s,rows,tone=1){
  s.sheet(rows.length,23,(i,j)=>{
    const [y,x,w,z,phase]=rows[j],t=i/11-1
    const valley=Math.cos(12*t+phase)
    const fold=valley-.23*Math.cos(24*t+phase*2),round=1-t*t
    return [x+t*w,y,4+round*(z-4+2.3*fold),tone*(.52+.48*round+.21*fold)]
  })
}

function head(s,x,y,z,turn,tilt,size=1){
  const m=new T.Matrix4().makeRotationZ(tilt)
  m.multiply(new T.Matrix4().makeRotationY(turn))
  m.scale(new T.Vector3(size,size,size)).setPosition(x,y,z)
  s.pose(m,()=>{
    s.form([[-14,0,-4,4,4],[-11,0,1,4,6],[-8,0,1,6,6.8],[-3,0,0,8,7.7],
      [1,0,0,8.5,7.3],[4,0,0,8.6,8.1],[9,0,-1,7.6,7],[12,0,-2,3,4],
      [12.4,0,-2,.2,.3]],14,1.14)
    // Carry the cheek planes down into the jaw. Keep the brow and
    // eye cuts broad enough to catch the reflected window light.
    for(const a of [-1,1]){
      s.roll([[a*6,.3,4,.27],[a*5.25,-2,6.1,1.43],[a*3.2,-6,6,.41]],1.07,6)
      s.roll([[a*1.1,.38,6.73,.14],[a*3.2,1.12,7.23,.42],[a*6,.57,5,.11]],1.15,6)
    }
    s.roll([[0,4,7,1],[0,1,7.6,1.15],[0,-3,9,1.8],[0,-4,7,1]],1.24)
    s.roll([[-3,-6,6,.45],[-.4,-5.7,7.9,.8],[2.8,-6,6.1,.4]],1.05)
    for(const a of [-1,1]){
      s.roll([[a,2,7,.6],[3.6*a,2.6,7.6,1],[7*a,1.4,4,.6]],1.1)
      s.roll([[a,.5,6.7,.3],[3.5*a,.25,7,.59],[6*a,.7,5,.3]],.38)
      s.roll([[8*a,2,-1,.4],[8.4*a,1,0,1.6],[7*a,-4,1,.65]],1)
    }
    for(let i=-2;i<=2;i++){
      const u=i*3.3
      s.roll([[u-2,4.7-i,4,.9],[u,7.3-.45*i*i,7-i*i*.55,2.4],
        [u+1.6,11.4-i*i*.6,3,2.3],[u+2,11-i*i*.52,-4,2],
        [u,4,-8,.9]],.74+.05*i)
    }
  })
}

function hand(s,x,y,z,a){
  s.roll([[x-4*a,y+5,z-3,2],[x,y+1,z,4,2.7],[x+a,y-2,z,3.5,2]],1.1)
  s.roll([[x-2*a,y+2,z,1.1],[x-4*a,y,z+1,1.32],[x-5*a,y-2,z,.49]],1.09,6)
  for(const i of [-1.5,-.5,.5,1.5])s.roll([[x+1.79*i,y,z,1],[x+1.8*i+a,y-4,z+.9,.96],
    [x+i*1.6+3*a,y-6+i*i,z-.5,.56]],1.18,5)
}

// The taller figure leans over the young tree, one heel raised.
function planting(s){
  s.roll([[-43,130,13,1],[-51,133,18,5],[-60,141,16,6],
    [-48,172,17,9],[-42,192,15,7]],.87,10)
  s.roll([[-44,183,12,5],[-40,197,17,11],[-33,221,16,14],
    [-24,229,14,9]],.98,10)
  s.roll([[6,128,20,1],[-6,130,22,5],[-11,136,21,6],[-10,167,20,9],
    [-9,187,17,8],[-15,205,15,6]],1.02,11)
  mantle(s,[[184,-22,27,17,0],[192,-24,28,25,.3],[204,-24,26,27,.8],
    [218,-23,20,23,1.6],[226,-21,16,19,2]],.94)
  mantle(s,[[211,-20,22,16,3],[221,-20,23,24,2.8],[233,-20,21,24,1.8],
    [251,-13,22,27,1],[270,-6,24,26,.1],[282,0,21,22,-.6],
    [291,5,11,18,-1],[304,7,7,13,-1.7]],1.07)
  s.roll([[-36,225,12,1],[-20,218,25,2.3],[-1,216,20,1]],.68)
  s.roll([[3,277,12,3],[-9,273,20,10],[-13,253,23,8],[-9,244,24,7],
    [4,236,25,5],[11,230,25,3]],1.16,11)
  s.roll([[8,288,12,4],[19,274,16,8],[30,261,17,7],
    [26,247,20,5],[21,232,23,3]],.96,9)
  // Rolled cuffs, turned collar and the deep pleats above the boot.
  s.roll([[-26,268,12,1],[-13,266,28,2.1],[-3,267,23,.6]],1.2)
  s.roll([[21,270,16,1],[27,266,23,2.1],[34,265,14,.5]],1.17)
  s.roll([[-4,291,15,1],[5,281,24,3],[15,288,14,1]],1.14)
  for(let i=0;i<3;i++){
    const y=188+5*i
    s.roll([[-49,y+6,15,1],[-42,y,24,2.6],[-34,y+1,19,.7]],1.1)
    s.roll([[-19,y+7,17,1],[-10,y,25,2.7],[-2,y+2,18,.9]],1.1)
  }
  hand(s,11,229,25,1)
  hand(s,21,231,23,-1)
  // Bent forward over the crown of the tree, eyes turned down.
  s.roll([[-26,257,17,.47],[-23,243,24,2.4],[-14,230,25,2.1],[-3,223,21,.55]],1.05)
  s.roll([[-21,223,22,.58],[-7,222,25,2.36],[1,227,19,1]],.77)
  head(s,9,304,16,.83,-.47,1.06)
}

function kneeling(s){
  mantle(s,[[125,46,22,12,0],[133,46,23,19,.3],[146,46,24,23,1.3],
    [169,48,21,23,2.7],[185,49,15,22,3.2],[205,42,13,20,3.7],[214,39,7,13,4]])
  s.roll([[65,130,11,2],[53,132,19,6],[36,135,19,9],[32,144,17,9],
    [27,167,18,10],[30,178,17,7],[45,162,15,5]],1,10)
  s.roll([[45,207,14,4],[54,196,18,8],[55,177,22,7],
    [51,165,25,6],[29,154,27,4],[21,149,27,3]],1.12,10)
  s.roll([[35,205,14,2],[31,190,17,5],[18,177,18,4],[13,175,18,2]],.87)
  hand(s,21,149,27,-1)
  s.roll([[36,211,15,1],[43,199,22,2],[49,205,15,.8]],1.14)
  for(let i=0;i<3;i++){
    const y=131+i*5
    s.roll([[36,y-2,16,.6],[49,y,22,3],[61,y+8,15,.7]],1.12)
  }
  head(s,38,217,16,-.54,-.1,.94)
}

function sapling(s){
  s.roll([[12,126,15,1],[13,144,21,4],[17,162,22,2.8],[14,188,23,2.4],
    [14,207,25,1.7],[18,222,25,1]],.8)
  for(let i=0;i<5;i++){
    const a=i%2?1:-1,y=167+i*10,x=15+a*(14-i)
    s.roll([[15,y,22,1],[x,y+8,25,1.6],[x+a,y+13,24,.4]],.96)
    for(const b of [-1,1])s.roll([[x,y+9,24,.3],[x+3*b,y+13,26,2.3,1.4],
      [x+6*b,y+16,24,.28]],1.14,6)
  }
}

function windowGroup(s){
  ground(s,[[193,-125,-110],[201,-158,-104],[216,-211,-97],[226,-221,-103],
    [286,-212,-109],[333,-194,-112],[372,-187,-125],[389,-161,-126]],6)
  for(const a of [-1,1]){
    const x=-158+a*24,y=a<0?352:369
    for(const b of [-1,1]){
      const foot=x+b*11,h=223-a*6+b*2
      s.roll([[foot+8,h,6,1],[foot,h+1,12,5],[foot-3,h+8,10,5],
        [x+b*8,253,11,7],[x+b*7,282,9,9],[x,297,7,4]],.97,9)
    }
    mantle(s,[[269,x,20,12,1],[282,x,22,18,2],[308,x+1,17,17,3],
      [y-34,x,22,20,4],[y-21,x+1,21,18,4.5],[y-12,x,9,14,5],[y-5,x,6,8,6]])
    s.roll([[x+15*a,y-19,7,3],[x+19*a,y-26,12,7],[x+20*a,y-52,14,6],
      [x+14*a,y-74,17,4],[x+10*a,y-84,16,3]],.97,9)
    s.roll([[x-12*a,y-21,6,2],[x-17*a,y-27,14,6],[x-18*a,y-47,15,6],
      [x-12*a,y-58,19,4],[x+2*a,y-62,19,3]],1,9)
    hand(s,x+4*a,y-63,19,a)
    s.roll([[x-11,y-15,11,.8],[x-1,y-22,20,2],[x+10,y-15,11,.8]],1.18)
    s.roll([[x-16,y-65,8,1],[x,y-68,19,1.8],[x+16,y-65,8,1]],.68)
    hand(s,x+10*a,y-84,16,-a)
    head(s,x+1,y,11,.34+.3*a,.09*a,1.04)
  }
  s.roll([[-205,228,5,3],[-185,222,11,9],[-165,225,13,6],
    [-137,216,11,10],[-114,211,8,4]],.86,9)
  for(let i=0;i<6;i++)s.roll([[-170,214,6,1],[-159+i*7,216-i,14,3],
    [-149+i*7,208-i,7,1]],.9,6)
}

function aisleGroup(s){
  ground(s,[[193,210,217],[199,191,221],[226,146,224],[248,104,210],
    [255,98,206],[285,99,186],[310,118,184],[363,133,180],[389,145,172]],6)
  mantle(s,[[235,158,26,11,3],[250,159,30,17,2],[280,152,32,16,1.8],
    [310,152,31,18,.5],[335,155,25,19,0],[351,156,25,18,-.3],
    [360,157,13,14,.2],[371,158,9,7,.6]])
  s.roll([[169,354,7,3],[174,345,12,7],[175,317,13,6],
    [167,299,14,4],[153,289,17,3]],1.03,9)
  s.roll([[139,347,7,3],[133,330,12,6],[134,306,14,5],[119,290,13,3]],.98)
  hand(s,152,289,17,-1)
  hand(s,119,290,13,-1)
  s.roll([[135,348,8,1],[156,342,20,2.5],[174,347,10,1]],1.19)
  for(let i=0;i<3;i++){
    s.roll([[132+i*7,333,10,.5],[143+i*8,313,20,2],
      [140+i*7,278,18,3],[139+i*7,268,13,1]],1.06)
  }
  head(s,158,373,11,-.78,.08,1.03)
  for(let i=0;i<4;i++)s.roll([[160+i*2,380,10,1],[168+i*2,368,11,2.6],
    [164+i*3,348,15,2.3],[170+i*2,341,9,.6]],.8)
  // Low diagonal across the upright robe on the aisle side.
  mantle(s,[[199,210,7,9,0],[210,202,18,13,1],[226,183,29,17,2],
    [245,158,43,19,2.4],[267,147,32,18,3],[275,130,17,11,3.5]])
  s.roll([[214,200,7,2],[211,207,12,5],[200,220,16,7],[175,246,15,10],
    [152,253,14,7]],.92,9)
  s.roll([[168,256,11,4],[154,254,19,6],[133,264,20,5],
    [114,256,17,4],[105,255,12,2]],1.1,9)
  for(let i=0;i<3;i++)s.roll([[139+i*7,264,10,1],[150+i*7,247,20,3],
    [177+i*7,231,17,3],[190+i*6,227,11,.6]],.96)
  head(s,116,272,13,-.25,1.25,.94)
}
