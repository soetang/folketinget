import {bronzeStudy,likeness} from '../vandrehallen/portrait-model.js'
import * as T from 'three'

// Original gouache studies, composed for the sightlines from each turn.
// No image downloads. Work in a common 200 x 200 painter's square.
function canvas(paint,draw){
 const map=paint(768,640,c=>{
  c.scale(3.84,3.2)
  let seed=119
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const slab=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h,t=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,t,0,Math.PI*2);c.fill()
  }
  function mark(color,...points){
   c.fillStyle=color;c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.fill()
  }
  draw({slab,oval,mark,rand,c})
  for(let i=0;i<13000;i++){
   slab(i%2?'#fff5bf12':'#1f151d14',rand()*200,rand()*200,.3+rand()*1.8,.12+rand()*.65)
  }
 })
 map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.72})
}

function debate({slab,oval,mark,rand}){
 slab('#354d54',0,0,200,200)
 for(let i=0;i<9;i++){
  const x=4+i*22
  slab('#66726a',x,9,16,75)
  slab('#a6a583',x+2,13,12,59)
  slab('#727f74',x+8,13,1,59)
  slab('#445456',x-3,4,3,80)
 }
 mark('#916548',0,89,200,89,200,200,0,200)
 mark('#cf9e61',91,89,113,89,145,200,53,200)
 for(let j=0;j<4;j++){
  const y=79+j*26
  for(const a of [-1,1]){
   const edge=100+a*(12+j*4)
   for(let i=0;i<6;i++){
    const x=edge+a*i*15,h=y+rand()*9
    oval(['#2f3441','#47413e','#575a50'][i%3],x,h,8+j,12+j*2)
    oval('#3b3031',x,h-12-j,4+j*.48,6+j*.4)
    oval('#cf9066',x-a*1.1,h-11-j,3+j*.38,4+j*.38)
    mark('#dfd1b3',x-3,h-6,x+2,h-6,x,h+1)
   }
   slab('#4e382e',a<0?0:edge,y+11,Math.abs(100-edge+100*a),9)
   slab('#c18e57',a<0?0:edge,y+11,Math.abs(100-edge+100*a),2)
  }
 }
 mark('#1f353e',87,118,93,76,108,76,114,119,108,171,94,172)
 oval('#e0b587',101,66,8,11)
 mark('#503732',92,67,92,55,106,52,111,62,99,59)
 mark('#fbefd1',93,79,107,76,99,99)
 mark('#efe1bf',89,106,118,95,120,115,91,121)
}

function reader({slab,oval,mark,c},reverse){
 if(reverse){c.translate(200,0);c.scale(-1,1)}
 slab(reverse?'#506761':'#875963',0,0,200,200)
 for(let i=0;i<6;i++){
  slab('#bf926a',11+i*32,8,1,136)
  slab('#deb28577',13+i*32,16,26,74)
 }
 const shade=reverse?'#242f39':'#463244',coat=reverse?'#526f83':'#92638a'
 mark(shade,9,198,26,104,75,79,110,93,135,139,164,144,157,200)
 mark(coat,19,182,32,104,71,87,109,98,93,146,101,194)
 mark('#edddbe',65,84,86,76,109,94,102,135)
 oval('#e2a36f',85,62,25,34,-.13)
 mark('#b66f4d',67,65,84,78,105,78,89,95,75,87)
 mark('#f6cb93',90,37,106,44,114,62,105,64,102,80,89,78)
 oval(shade,72,37,28,21,-.48)
 oval(shade,62,55,11,20,-.16)
 mark('#b9a184',46,49,56,25,86,17,100,24,70,29)
 oval('#473131',100,51,3.1,1.5)
 mark('#963f32',98,69,109,68,104,71)
 mark('#cca363',64,92,97,135,60,117,43,122)
 mark('#e5b284',62,136,105,149,134,124,145,127,116,169,66,165)
 mark('#f1e4c4',118,139,176,112,166,166,130,177)
 mark('#694331',0,177,200,165,200,200,0,200)
 slab('#c39865',0,183,200,3)
}

function orator({slab,oval,mark}){
 slab('#676454',0,0,200,200)
 for(let i=0;i<5;i++){
  slab('#857a64',4+i*41,10,30,118)
  slab('#a0967d',7+i*41,14,24,107)
 }
 mark('#252f38',12,200,30,102,77,78,130,86,174,157,184,200)
 mark('#ede2c9',66,80,99,69,117,92,107,148)
 mark('#8a493b',88,94,105,90,110,154,99,134)
 oval('#ae6951',92,58,27,34)
 oval('#eab080',103,54,23,29)
 mark('#ebba8d',110,44,124,39,132,63,121,59)
 mark('#ded3b6',63,65,58,39,72,17,101,12,123,27,92,27,77,55)
 oval('#36332c',114,47,3,1.5)
 mark('#894b42',111,67,125,65,115,70)
 mark('#354951',35,110,63,97,82,141,129,130,145,158,56,177)
 mark('#dda278',122,135,138,117,168,109,155,122,162,130,135,151)
 mark('#433132',0,192,200,158,200,200,0,200)
}

export function portraitWall({paint,box,face,orb,obj},{brass,walnut},oak){
 function frame(x,z,yaw,w,h,draw){
  const u=Math.sin(yaw),v=Math.cos(yaw)
  for(const [d,b,m] of [[.155,.155,walnut],[.191,.125,brass],[.211,.081,oak],[.23,.035,brass]])
   box(m,x+u*d,3.86,z+v*d,w+b,h+b,.044,yaw)
  face(canvas(paint,draw),x+u*.255,3.86,z+v*.255,w,h,yaw)
 }
 frame(26.16,-57.42,Math.PI/2,2.38,1.47,debate)
 frame(33.78,-58.15,0,1.59,1.25,g=>reader(g,false))
 frame(31.37,-55.35,Math.PI,1.31,1.29,g=>reader(g,true))
 frame(27.93,-65.5,0,1.48,1.32,orator)
 // Card drawers under the portrait; individually recessed brass pulls.
 box(walnut,33.78,1.972,-57.78,3.61,1.48,.33)
 box(oak,33.78,2.739,-57.761,3.69,.062,.409)
 for(let i=-1;i<=1;i++)for(let j=0;j<7;j++){
  const x=33.78+i*1.172,y=1.41+j*.195
  box(oak,x,y,-57.596,1.152,.18,.054)
  box(walnut,x,y,-57.56,.127,.072,.022)
  orb(brass,x,y,-57.534,.029,.026,.027)
 }
 // Dark patinated study on a stepped stone plinth at the dogleg.
 const x=26.87,z=-60.01
 box(0xc8b79c,x,1.773,z,.56,1.086,.56)
 box(walnut,x,2.357,z,.609,.082,.609)
 // The photograph shows a close crop at the coat, not a turned foot.
 const s=bronzeStudy()
 s.form([[0,0,0,24,15],[2,0,0,24,15],[5,0,-1,21,15],
  [10,0,-1,12,12],[14,0,-1,10,10],[23,0,-1,10,10]],26)
 for(const a of [-1,1]){
  s.roll([[a*11,12,0,.62],[a*13,9,7,1.6],[a*5,2,14,.56]],.9)
  s.roll([[a*8,13,4,.44],[a*9,8,10,1.4],[a*2,1,14,.61]],1.06)
 }
 likeness(s,{y:12,scale:1.63,z:1,hair:'bald',aged:true,width:1.04,pitch:.055})
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.56,roughness:.35})
 obj(s.cast(),metal,x,2.398,z,.01,.01,.01,Math.PI/2-.16)
}
