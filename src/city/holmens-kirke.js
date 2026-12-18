import {clockFace} from '../render/dial.js'
import * as T from 'three'

const P=Math.PI,stone=0xcab798,lead=0x323336,trim=0x807367,verdigris=0x547f74

// Commons: Holmens Kirke Copenhagen 2, plan, gable west, gable north and chapel.
// In the church frame the old west front faces +Z; the north
// portal faces the bridge. Only the former has three blind arches.
export function buildHolmensKirke({paint,cube,plane,sphere,gold,iron},part,pitch){
  const brick=finish(paint,512,512,c=>courses(c,false),.125)
  const granite=finish(paint,512,512,c=>courses(c,true),.125)
  // R-plazac: near-black slate contrasts with the copper lantern.
  const tile=finish(paint,512,512,roofTiles,3,0xb6b8bf)
  const glass=finish(paint,96,384,panes)
  const clock=finish(paint,192,192,dial)
  const bay=finish(paint,144,384,chapelBay)
  // Local origin is the crossing of the two ridges (OSM way 264362254).
  const rims=new Map()
  // Unequal reaches from the crossing, inset on the canal for the quay rail.
  const west=wallAt(0,25),north=wallAt(-23.4,0,-P/2)
  const draw=wallAt(0,0)
  crossing()
  gable(west,true)
  gable(north,false)
  lantern(draw,gold,sphere)
  waterfront()

  function wallAt(x,z,r=0){
    const a=Math.cos(r),b=Math.sin(r)
    return (m,u,y,v,w,h,d,g=cube,turn=0)=>
      part(m,x+u*a+v*b,y,z+v*a-u*b,w,h,d,g,r+turn)
  }

  function crossing(){
    // Set the roof ends inside the masonry caps. The two ridges meet
    // inside the octagonal foot of the lantern.
    for(const [x,z,len,r] of [[-.6,0,45.6,0],[0,.125,49.75,P/2]]){
      pitch(tile,x,10.96,z,len-1.08,8.48,15.46,r)
      draw(lead,x,19.44,z,len-1.08,.16,.24,cube,r)
    }
    for(const s of [-1,1]){
      const flank=wallAt(-15.45,s*7.5,s<0?P:0)
      const choir=wallAt(s*7.5,16.25,s*P/2)
      side(flank,15.9,3)
      side(choir,17.5,4)
    }
    // Close the far arms below the roof.
    draw(0x9e5942,0,5.48,-16.125,15,10.96,17.25)
    draw(0x98533d,14.85,5.46,0,14.7,10.92,15)
  }

  function side(put,w,n){
    const face=new T.Shape()
    face.moveTo(-w/2,1.64);face.lineTo(w/2,1.64)
    face.lineTo(w/2,11);face.lineTo(-w/2,11)
    for(let i=0;i<n;i++)opening(put,face,w*((i+.5)/n-.5),2,9.98,glass)
    masonry(put,face,w)
  }

  function masonry(put,face,w){
    put(brick,0,0,-.52,1,1,1,extrude(face,.52))
    const plinth=new T.Shape()
    plinth.moveTo(-w/2,-.1);plinth.lineTo(w/2,-.1)
    plinth.lineTo(w/2,1.64);plinth.lineTo(-w/2,1.64)
    put(granite,0,0,-.6,1,1,1,extrude(plinth,.64))
    put(stone,0,1.66,0,w,.14,.27)
    put(0x633f32,0,10.57,.026,w,.39,.066)
    put(stone,0,10.89,.02,w+.08,.39,.44)
    put(trim,0,11.12,.06,w+.2,.11,.52)
  }

  function opening(put,face,x,b,t,m){
    const h=t-b
    if(!rims.has(h)){
      const rim=arch(0,-.06,h+.16,.91)
      rim.holes.push(arch(0,0,h,.72))
      rims.set(h,extrude(rim,.15))
    }
    face.holes.push(arch(x,b,t,.72))
    put(stone,x,b,-.04,1,1,1,rims.get(h))
    put(m,x,(b+t)/2,-.38,1.63,t-b+.12,1,plane)
    put(trim,x,b,.01,1.86,.11,.36)
    put(stone,x,t+.1,.12,.27,.3,.16)
  }

  function gable(put,blind){
    const face=scrollGable(put,blind)
    const inset=blind?finish(paint,128,384,c=>courses(c,false),1,0xc49b85):glass
    for(const i of [-1,0,1]){
      opening(put,face,3.8*i,1.78,9.66,inset)
      if(!blind||!i)opening(put,face,3.8*i,11.32,14.32,blind?lead:glass)
    }
    masonry(put,face,15)
    dressGable(put,blind)
  }

  function dressGable(put,blind){
    for(const [w,y] of [[10.5,15.02],[blind?6.6:5.25,18.96]]){
      put(trim,0,y,.09,w,.45,.53)
      put(stone,0,y+.12,.14,w+.21,.16,.62)
      for(const s of [-1,1]){
        const u=(w/2-.62)*s
        put(trim,u,y-2,.12,.38,3.64,.36)
        put(stone,u-.06,y-2,.29,.19,3.55,.085)
        put(trim,u,y-3.62,.15,.57,.44,.49)
        put(trim,s*(w/2-.08),y+.38,.12,.16,.2,.16,sphere)
      }
    }
    for(const s of [-1,1]){
      put(stone,7.36*s,6.23,.035,.29,9,.22)
      put(trim,1.94*s,13,.1,.33,3.77,.32)
      if(blind)put(0x5d4034,3.73*s,13.71,.075,.94,1.52,.2)
    }
    put(lead,0,16.86,.13,2.4,2.4,.36)
    put(clock,0,16.86,.36,2.25,2.25,1,plane)
    put(iron,0,21.32,0,.108,2.45,.108)
    put(gold,0,21.75,0,.58,.21,.115)
    if(!blind)portal(put)
  }

  function portal(put){
    put(trim,0,1.99,.24,2.68,4,.72)
    put(0x452a20,0,1.63,.65,1.82,3.26,.16)
    for(const s of [-1,1]){
      put(0x76452c,.43*s,1.64,.76,.76,3.09,.12)
      put(stone,1.12*s,1.86,.64,.28,3.66,.35)
    }
    put(trim,0,3.68,.67,2.97,.28,.7)
    put(lead,0,4,.47,1.17,.76,.39,sphere)
    put(gold,0,4.14,.85,.39,.31,.095,sphere)
  }

  function waterfront(){
    // Short, hipped confession building and lower link to the choir.
    draw(granite,-15.25,.74,22.5,15.5,1.5,7.12)
    draw(0xa56650,-18,4.39,22.5,10,5.82,7)
    draw(0x985643,-10.25,3.72,23,5.5,4.49,6)
    pitch(tile,-10.25,5.95,23,5.6,1.67,6.38)
    const hip=new T.CylinderGeometry(.34,1,1,4,1,false,P/4)
    draw(tile,-18,8.24,22.5,7.4,1.75,5.3,hip)
    draw(stone,-18,7.18,22.5,10.38,.46,7.43)
    draw(verdigris,-18,9.54,22.5,.54,.97,.54,new T.CylinderGeometry(.8,1,1,8))
    draw(verdigris,-18,10.38,22.5,.65,.92,.65,new T.ConeGeometry(1,1,8))
    for(const [put,w,n] of [[wallAt(-18,26),10,3],[wallAt(-23,22.5,-P/2),7,2]]){
      for(let i=0;i<=n;i++)put(stone,w*(i/n-.5),4.34,.04,.39,5.78,.41)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        put(trim,x,4.68,.08,.82,1.35,.17)
        put(glass,x,4.68,.21,.98,1.72,1,plane)
      }
    }
    // 21 pilastered bays of the flat-roofed burial chapel.
    // Way 437978316 shares the canal edge. Keep its relief behind the rail.
    const bend=.208
    const chapel=wallAt(6.65+29.5*Math.cos(bend),24.75-29.5*Math.sin(bend),bend)
    chapel(granite,0,.79,-4.5,59,1.63,9.14)
    chapel(0xb28972,0,4.93,-4.5,59,6.65,9)
    chapel(stone,0,8.05,-4.5,59.24,.69,9.42)
    chapel(lead,0,8.48,-4.5,59.43,.2,9.59)
    for(let i=-10;i<=10;i++){
      const x=i*59/21
      chapel(bay,x,4.68,.074,2.8,6.13,1,plane)
      chapel(stone,x+1.4,4.69,.13,.34,6.14,.4)
      chapel(trim,x+1.4,7.59,.18,.56,.19,.53)
    }
    draw(trim,-28.5,.56,25.5,11,1.16,1)
    for(const y of [1.32,2.13])draw(iron,-28.5,y,25.52,11,.082,.08)
    for(let i=0;i<=8;i++)draw(iron,-34+i*11/8,1.69,25.52,.1,1.25,.1)
  }
}

function extrude(shape,depth){
  return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:8})
}

function arch(x,b,t,r){
  const a=new T.Shape()
  a.moveTo(x-r,b);a.lineTo(x+r,b);a.lineTo(x+r,t-.42)
  a.quadraticCurveTo(x+r,t,x,t);a.quadraticCurveTo(x-r,t,x-r,t-.42)
  a.closePath()
  return a
}

function scrollGable(put,blind){
  const face=new T.Shape(),w=blind?3.11:2.46
  const side=[[7.5,1.64],[7.5,11.44],[6.88,11.93],[6.47,12.58],[6.3,13.2],
    [5.65,13.48],[5.16,14.04],[4.99,15.17]]
  for(let i=1;i<=8;i++){
    const t=i*P/16
    side.push([5-(5-w)*Math.sin(t),15.17+3.86*(1-Math.cos(t))])
  }
  if(blind)side.push([0,20.72])
  else for(let i=0;i<=8;i++)side.push([1.76*Math.cos(i*P/16),19.03+1.76*Math.sin(i*P/16)])
  face.moveTo(-7.5,1.64)
  for(const [x,y] of side)face.lineTo(-x,y)
  for(const [x,y] of side.slice().reverse())face.lineTo(x,y)
  copingStones(put,side)
  return face
}

function copingStones(put,side){
  const coping=[]
  for(const s of [-1,1]){
    const strip=new T.Shape()
    strip.moveTo(s*7.5,11.34)
    for(const [x,y] of side.slice(2))strip.lineTo(s*x,y-.1)
    for(const [x,y] of side.slice(1).reverse())strip.lineTo(s*(x+.13),y+.1)
    coping.push(strip)
  }
  put(trim,0,0,-.55,1,1,1,extrude(coping,.77))
}

function lantern(put,gold,sphere){
  // Turned copper roofs separated by two open lanterns.
  const profile=[[17,1.85],[19.65,1.85],[19.75,2.1],[19.91,2.1],
    [21.54,2.04],[21.69,2.24],[21.88,2],[22.08,2.17],[22.37,1.95],
    [23.38,2.08],[23.97,1.91],[24.46,1.48],[24.76,1.12],[25.26,1.07],
    [25.43,1.24],[25.56,1.2],[27.31,1.17],[27.44,1.33],[27.57,1.29],
    [28.21,.85],[28.68,.64],[32.96,.09]]
  for(const [i,end] of [[0,4],[4,16],[16,profile.length]]){
    const path=profile.slice(i,end).map(([y,r])=>new T.Vector2(r,y))
    const shell=new T.LatheGeometry(path,8).toNonIndexed()
    shell.computeVertexNormals()
    put(verdigris,0,0,0,1,1,1,shell)
  }
  for(const i of [4,16]){
    const [b,r]=profile[i-1],h=profile[i][0]-b
    for(let j=0;j<8;j++){
      const a=j*P/4
      put(verdigris,r*.91*Math.sin(a),b+h/2,r*.91*Math.cos(a),.25,h+.11,.25,undefined,a)
    }
  }
  put(lead,0,20.86,0,.93,.9,.93,sphere)
  put(lead,0,33.48,0,.105,2.73,.105)
  put(gold,0,33.12,0,.23,.25,.23,sphere)
  put(gold,.28,34.36,0,.82,.22,.11)
}

function finish(paint,w,h,draw,repeat=1,color=0xffffff){
  const map=paint(w,h,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(repeat,repeat)
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,color,roughness:.86})
}

function courses(c,stone){
  const w=stone?64:16,h=stone?32:8
  c.fillStyle=stone?'#b8aa98':'#ce9572';c.fillRect(0,0,512,512)
  for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){
    const x=(i+j%2*.5)*w,y=j*h
    const n=Math.floor(13*Math.sin(13*i+34*j*j)+7*Math.cos(j*.8+i*.55))
    c.fillStyle=stone?`rgb(${118+n},${108+n},${99+n})`:`rgb(${173+n},${88+n},${62+n})`
    c.fillRect(x,y,w-1,h-.85)
    c.fillStyle='#23170e33';c.fillRect(x,y,w-1,1)
  }
}

function roofTiles(c){
  c.fillStyle='#232329';c.fillRect(0,0,512,512)
  for(let i=0;i<32;i++)for(let j=0;j<64;j++){
    c.fillStyle=(i+j*3)%5?'#414046':'#514e4c'
    c.fillRect(i*16,j*8,15,7)
    c.fillStyle='#ffffff22';c.fillRect(i*16,j*8,15,1.4)
  }
}

function panes(c){
  const wash=c.createLinearGradient(0,0,0,384)
  wash.addColorStop(0,'#506571');wash.addColorStop(.6,'#293338');wash.addColorStop(1,'#181f22')
  c.fillStyle=wash;c.fillRect(0,0,96,384)
  c.fillStyle='#96938a'
  for(let x=12;x<96;x+=12)c.fillRect(x,0,x===48?4:1,384)
  for(let y=22;y<384;y+=18)c.fillRect(0,y,96,2)
  c.fillStyle='#14161188';c.fillRect(0,0,18,384);c.fillRect(0,0,96,32)
}

function dial(c){
  const rings=[[91,'#efca75'],[86,'#131929'],[58,'#b0904e'],[55,'#1c355a']]
  clockFace(c,96,'#c9bbab',rings,'#ffd887',84,21)
  c.rotate(.31);c.fillRect(-4,-79,8,90);c.rotate(-1.39);c.fillRect(-5,-52,10,64)
}

function chapelBay(c){
  courses(c,false)
  c.fillStyle='#c99b7688';c.fillRect(0,0,144,384)
  c.fillStyle='#584839';c.fillRect(23,51,98,189);c.fillRect(39,323,66,42)
  c.save();c.translate(30,60);c.scale(.875,.445);panes(c);c.restore()
  c.fillStyle='#c7b499';c.beginPath();c.ellipse(72,280,29,25,0,0,2*P);c.fill()
  c.strokeStyle='#594432';c.lineWidth=5;c.stroke()
  c.fillStyle='#443829';c.fillRect(69,255,5,50);c.fillRect(43,278,58,4)
}
