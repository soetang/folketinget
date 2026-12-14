import * as T from 'three'
import {oval,line} from './decoration.js'
import {royalFloor} from './plan.js'

// Drawing 94618601, from Fløjlsgemakket towards Svenske Galleri.
// These are closed faces on the partition, not cuts in the walking plan.
const centres=[-17.8,-10,-4.2,4.2,10,17.8]
export const hallFields=centres.slice(1).map((right,i)=>{
 const left=centres[i]
 return {offset:(left+right)/2,width:right-left-2.32}
})

function scrolls(c){
 for(const sign of [-1,1]){
  c.save()
  c.scale(sign,1)
  for(const y of [-81,0,81]){
   const x=y?116:150
   for(const [shift,color] of [[4,'#938672'],[0,'#fff4dc']]){
    c.beginPath()
    c.moveTo(x-25,y-38+shift)
    c.bezierCurveTo(x+45,y-12+shift,x+15,y+41+shift,x-9,y+19+shift)
    c.bezierCurveTo(x-25,y+3+shift,x-3,y-14+shift,x+2,y+5+shift)
    c.strokeStyle=color
    c.lineWidth=7
    c.stroke()
   }
   for(let j=0;j<4;j++)oval(c,'#f1e4ce',x+14+j*6,y-22+j*11,5,14,.67)
  }
  c.restore()
 }
}

function cameo(c){
 c.fillStyle='#d2c4ae'
 c.fillRect(0,0,384,256)
 c.translate(192,128)
 scrolls(c)
 oval(c,'#968674',0,0,107,117)
 oval(c,'#fff4de',0,-2,103,114)
 oval(c,'#c7b9a2',0,0,95,107)
 oval(c,'#736557',0,0,87,100)
 oval(c,'#a9967f',1,5,83,94)
 c.clip()
 const light=c.createLinearGradient(-60,-55,50,59)
 light.addColorStop(0,'#fff4db')
 light.addColorStop(.52,'#d7c8ae')
 light.addColorStop(1,'#968773')
 // Turned profile, curled wig, high collar and sash.
 oval(c,'#756859',6,69,85,58,-.38)
 oval(c,light,4,62,81,55,-.38)
 oval(c,light,2,5,27,37)
 oval(c,light,-6,-37,32,41)
 line(c,'#f7ead2',7,-35,-48,-44,-29,-35,-27)
 line(c,'#897866',3,-33,-48,-24,-46,-31,-44)
 line(c,'#a48f78',3,-36,-20,-28,-20)
 for(let i=0;i<13;i++){
  const a=i*.225-1.08,x=8+25*Math.sin(a),y=-28-47*Math.cos(a)
  oval(c,'#a49480',x,y+4,12,11)
  oval(c,light,x,y,12,10)
 }
 for(let i=0;i<4;i++){
  line(c,'#91806c',6,-69,61+i*12,-8,43+i*12,43,9+i*12)
  line(c,'#f7ead2',4,-69,57+i*12,-8,39+i*12,43,5+i*12)
 }
}

// Carry the portrait across a recessed oval, a projecting lip and the
// rectangular spandrels. The same carved slab is instanced over all six pairs.
function portrait(g){
 const map=g.paint(384,256,cameo)
 map.anisotropy=6
 const xyz=[0,0,.047],uv=[.5,.5],indices=[],n=24
 for(const [r,d] of [[.48,.038],[.8,0],[.87,.047],[.94,.054],[1,.013],[0,.013]]){
  const first=xyz.length/3
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,x=Math.cos(a),y=Math.sin(a)
   const edge=1/Math.max(Math.abs(x),Math.abs(y))
   const u=!r?x*edge:x*r*.56,v=!r?y*edge:y*r*.91
   xyz.push(.85*u,.58*v,d)
   uv.push(.5+.5*u,.5+.5*v)
   const p=first+i,q=first+(i+1)%n
   if(first===1)indices.push(0,p,q)
   else indices.push(p-n,p,q,p-n,q,q-n)
  }
 }
 const mesh=g.texturedTriangles(xyz,uv,indices)
 const material=new T.MeshStandardMaterial({map,roughness:.65})
 return z=>g.obj(mesh,material,-45.29,royalFloor+3.54,z,1,1,1,Math.PI/2)
}

function leaf(w,m,u,s){
 const x=u+s*.355
 w.trim(0xddd8cc,x,1.31,.246,.694,2.54,.024)
 for(const [y,h] of [[.45,.56],[1.3,.91],[2.18,.56]]){
  w.panel(0x736858,x,y,.263,.562,h)
  w.panel(0xefe5d2,x,y,.269,.528,h-.034)
  w.panel(0xc9baa4,x,y,.275,.459,h-.104)
  w.panel(m.marble,x,y,.281,.395,h-.17)
 }
 w.trim(m.gilding,u+s*.064,1.08,.307,.034,.165,.058)
 w.trim(m.gilding,u+s*.102,1.12,.347,.116,.032,.035)
}

export function closedPair(w,m,u){
 w.trim(0x736858,u,1.325,.226,1.46,2.62,.012)
 for(const s of [-1,1]){
  leaf(w,m,u,s)
  w.trim(m.marble,u+s*.856,1.32,.219,.268,2.61,.19)
  w.trim(0xefe5d2,u+s*.768,1.32,.321,.054,2.61,.044)
 }
 w.trim(m.marble,u,2.73,.226,2.01,.22,.21)
 w.trim(0xc9baa4,u,2.81,.32,2.1,.051,.098)
 w.trim(0xefe5d2,u,2.862,.32,2.15,.053,.138)
}

// The opposite faces share the same centres. Only the hall has portrait reliefs.
export function galleryBacks(w,m){
 for(const u of centres)closedPair(w,m,u)
}

export function galleryDoors(g,w,m){
 const bust=portrait(g)
 for(const offset of centres){
  const u=-offset
  closedPair(w,m,u)
  w.trim(m.marble,u,3.54,.21,2.01,1.3,.185)
  bust(-45.4+offset)
 }
 for(const {offset,width} of hallFields){
  w.trim(m.marble,-offset,.504,.193,width+.34,.98,.11)
  w.trim(m.marble,-offset,1,.218,width+.34,.064,.136)
 }
}
