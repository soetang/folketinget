import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI,ivory=0xf5ebd7,olive=0x757360,gold=0xd6a34d

// A pierced fan in front of the dark reveal. Work in units of the inner
// radius; the seven pairs of tendrils share one mesh across all four doors.
function scrolls(){
 const pieces=[]
 for(let j=-3;j<=3;j++)for(const s of [-1,1]){
  const points=[[0,.015],[.055,.33],[.137,.57],[.11,.75],[.021,.76],[.02,.66],[.072,.66]]
  const path=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(s*x,y,0)))
  const curl=new T.TubeGeometry(path,24,.017,5)
  const bud=new T.SphereGeometry(.032,7,5).translate(s*.072,.66,0)
  const leaf=new T.SphereGeometry(1,7,5).scale(.034,.095,.023).rotateZ(-s*.46).translate(s*.055,.878,0)
  for(const part of [curl,bud,leaf])pieces.push(part.rotateZ(j*pi/7))
 }
 return mergeGeometries(pieces)
}

// Binu 7–8: light, mid-tone and dark lozenges meet in threes.
// The shell supplies continuous floor UVs, including the door reveals.
export function abildgaardFloor(g){
 const wood=g.tex('wood_tablediff').image
 const map=g.paint(512,576,c=>{
  c.fillStyle='#56301f';c.fillRect(0,0,512,576)
  const axes=[[64,32],[-64,32],[0,-64]]
  const glaze=['#f6c58780','#a4663740','#391b1160']
  for(let j=0;j<=6;j++)for(let i=0;i<=4;i++){
   for(let k=0;k<3;k++){
    const [a,b]=axes[k],[d,e]=axes[(k+1)%3]
    c.save()
    c.transform(a,b,d,e,128*i+64*(j%2),96*j)
    c.drawImage(wood,(67*(i%4)+39*(j%6)+71*k)%240,0,144,384,0,0,1,1)
    c.fillStyle=glaze[k];c.fillRect(0,0,1,1)
    c.strokeStyle='#43231380';c.lineWidth=.014;c.strokeRect(0,0,1,1)
    c.restore()
   }
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.36})
}

function lattice(g){
 const map=g.paint(256,192,c=>{
  c.fillStyle='#913e35';c.fillRect(0,0,256,192)
  for(let x=0;x<=256;x+=8)for(let y=0;y<=192;y+=8){
   c.fillStyle='#ad5944';c.fillRect(x,y,8,.6);c.fillRect(x,y,.6,8)
   c.fillStyle='#d49359';c.fillRect(x+3.5,y+3.5,1.3,1.3)
  }
 })
 return new T.MeshStandardMaterial({map})
}

export function archedSurrounds(g){
 const field=lattice(g),plane=new T.PlaneGeometry()
 const reveal=new T.CircleGeometry(1,48,0,pi),fan=scrolls()
 const rim=new T.TorusGeometry(1,.018,6,48,pi)
 const boss=new T.TorusGeometry(.144,.034,6,24)
 const bands=[[1,.04,0x563f2a],[1.04,.115,olive],[1.155,.115,ivory]].map(([r,width,m])=>
  [new T.RingGeometry(r,r+width,48,1,0,pi),m])
 return function surround(w,u,r){
  // The shell crown projects .26 m. Start all spanning work above
  // its 3.35 m clear head, with the jambs outside the plan opening.
  const spring=3.55,extent=r+.5,rise=1.59
  w.mesh(plane,field,u,4.745,.274,extent*2,2.39)
  for(const s of [-1,1]){
   const post=(m,offset,width,d)=>w.box(m,u+s*(r+offset),1.775,d,width,3.55,.055)
   post(olive,.09,.16,.309)
   post(gold,.026,.03,.345)
   post(ivory,.23,.12,.305)
   w.box(0x913e35,u+s*(r+.395),2.29,.19,.21,2.41,.054)
   w.box(gold,u+s*(extent-.012),3.51,.281,.024,4.86,.023)
  }
  w.box(ivory,u,3.456,.305,2*r+.52,.198,.082)
  w.box(gold,u,3.536,.351,2*r+.34,.033,.036)
  w.mesh(reveal,0x37241a,u,spring,.286,r,rise)
  for(const [geo,m] of bands)w.mesh(geo,m,u,spring,.337,r,rise)
  for(const scale of [.775,.96,1.01,1.15,1.27])w.mesh(rim,scale===1.27?ivory:gold,u,spring,.343,r*scale,rise*scale,r)
  w.mesh(fan,gold,u,spring,.355,r,rise,r)
  w.mesh(boss,0xffd77e,u,spring+r*.235,.37,r,r,r)
 }
}
