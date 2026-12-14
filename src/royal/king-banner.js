import * as T from 'three'

const gold='#e8b650',light='#ffe4a0',ink='#39232a',blue='#193c64',red='#aa2333'
const sides=[-1,1]

function motif(c,d,fill,edge=ink,width=2){
 const p=new Path2D(d)
 if(fill){
  c.fillStyle=fill
  c.fill(p)
 }
 c.strokeStyle=edge
 c.lineWidth=width
 c.stroke(p)
}
function bead(c,x,y,r,color){
 c.beginPath()
 c.arc(x,y,r,0,Math.PI*2)
 c.fillStyle=color
 c.fill()
}
function crown(c){
 motif(c,'M-49 61 Q-92 -1 0 11 Q92 -1 49 61Z',red)
 for(const s of sides){
  c.save()
  c.scale(s,1)
  for(const a of [23,45,68]){
   const arch='M'+a*.64+' 55 Q'+a*1.52+' -9 0 14'
   motif(c,arch,null,ink,11)
   motif(c,arch,null,gold,6)
  }
  c.restore()
 }
 motif(c,'M0 10V54M-11 -7H11M0 -18V3',null,gold,7)
 bead(c,0,5,9,ink)
 bead(c,0,4,6,gold)
 motif(c,'M-51 49L-33 57L-25 41L-14 56L0 38L14 56L25 41L33 57L51 49L44 79Q0 70 -44 79Z',gold)
 for(let i=-3;i<=3;i++){
  const y=64+i*i*.45
  bead(c,i*13,y,5,ink)
  bead(c,i*13-1,y-1,3,i%2?light:red)
 }
}
function lions(c,x,y,count){
 c.save()
 c.translate(x,y)
 for(let i=0;i<count;i++){
  motif(c,'M-25 7L-29 -6L-19 -3Q-14 5 5 1Q15 -4 20 3C37 1 17 -16 13 -7Q7 -4 9 -11C24 -24 42 5 21 8L25 15H16L12 8L5 16H-2L3 7H-12L-17 16H-26L-20 7L-32 12L-35 7Z',blue,blue,1)
  motif(c,'M-30 -5L-31 -13L-25 -9L-22 -15L-17 -9L-12 -12L-16 -5Z',red,ink,1)
  bead(c,-25,0,1.8,light)
  for(const u of [-34,-4,30])bead(c,u,18,3,red)
  c.translate(0,34)
 }
 c.restore()
}
// Christian X's standard: suggest the older composite arms at stair scale.
function shield(c){
 const outline='M-101 82Q0 65 101 82V252Q100 337 0 364Q-100 337 -101 252Z'
 motif(c,outline,gold,ink,12)
 c.save()
 c.clip(new Path2D(outline))
 lions(c,-52,104,3)
 lions(c,52,111,2)
 c.fillStyle=blue
 c.fillRect(-104,209,104,154)
 c.fillStyle=red
 c.fillRect(0,209,104,154)
 for(const [x,y] of [[-75,242],[-28,242],[-51,268]]){
  c.save()
  c.translate(x,y)
  motif(c,'M-14 -14L-7 -7L0 -16L7 -7L14 -14L10 0H-10Z',gold)
  c.restore()
 }
 motif(c,'M-73 304L-60 282L-52 297L-23 291L-16 308L-26 323L-32 306H-53L-51 321H-62Z',light)
 motif(c,'M17 228H90L76 247H32ZM25 271L51 253L83 271L70 306L51 330L32 306Z',gold)
 for(const [w,color] of [[24,ink],[18,'#fff0ce'],[7,red]])motif(c,'M0 72V365M-103 204H103',null,color,w)
 motif(c,'M-36 162H36V224Q33 253 0 261Q-33 253 -36 224Z',gold,ink,6)
 motif(c,'M-33 185H33M-33 218H33',null,red,13)
 c.restore()
 motif(c,outline,null,light,3)
}
function supporter(c){
 motif(c,'M165 38L143 348',null,'#62432a',10)
 motif(c,'M116 95L121 72Q99 47 128 32Q158 38 144 77L139 91Q170 99 159 168L148 213L160 255L152 329L173 344L141 344L133 245L119 224L115 284L124 336L104 341L96 277L99 194L112 155L105 128L88 91L98 84Z','#daae7d','#775134',3)
 motif(c,'M115 33Q140 3 154 52L140 47L135 75L113 88L106 64L117 67L126 47L106 52Z','#745039')
 motif(c,'M106 102Q134 111 125 142L113 169M149 109L140 142L155 167M112 54L120 55M129 225L138 249L144 306',null,'#865532',4)
 motif(c,'M105 170L145 174L154 211L140 201L133 216L122 198L110 209L97 201Z','#596037')
 for(let i=0;i<7;i++)bead(c,108+i*7,177+i%2*6,4,gold)
}
function arms(c){
 c.save()
 c.translate(384,225)
 c.lineJoin='round'
 for(const s of sides){
  c.save()
  c.scale(s,1)
  supporter(c)
  motif(c,'M0 384Q112 359 107 260M18 367Q72 332 167 354',null,ink,8)
  for(let i=0;i<14;i++){
   const a=i*.112
   bead(c,108*Math.cos(a),262+119*Math.sin(a),6,gold)
   bead(c,108*Math.cos(a),262+119*Math.sin(a),3,ink)
  }
  c.restore()
 }
 motif(c,'M0 375V416M-13 401H13',null,ink,14)
 motif(c,'M0 375V416M-13 401H13',null,gold,8)
 shield(c)
 crown(c)
 c.restore()
}
function silk(c){
 c.fillStyle='#b30f26'
 c.fillRect(0,0,768,1536)
 const cross='M333 0V345H0V449H333V1028H435V449H768V345H435V0Z'
 motif(c,cross,'#fff0d6','#69101e',4)
 motif(c,'M188 202H580V592H188Z','#f4e3bf','#b7885a',5)
 arms(c)
 for(let i=0;i<1536;i+=3){
  c.fillStyle='#42212913'
  c.fillRect(0,i,768,1)
  c.fillStyle='#fff7ce15'
  c.fillRect(i,0,1,1536)
 }
 const hem='M5 1536V6H763V1536L433 1023H335Z'
 motif(c,hem,null,'#570f2280',12)
 c.setLineDash([4,3])
 motif(c,hem,null,'#ffd7afaa',2)
 motif(c,cross,null,'#aa7d62',1.5)
}

// One continuous cut with the warp running down into both points.
// Hold the top under the rings; let the side pleats deepen below the arms.
function cloth(){
 const mesh=new T.PlaneGeometry(1,1,90,32)
 const {position,uv}=mesh.attributes,colors=[]
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i),a=2*u-1
  const depth=3.23+1.595*Math.max(0,(Math.abs(a)-1/7.5)/(1-1/7.5))
  const y=v*depth,t=y/4.825
  const phase=27*a+1.6*Math.sin(y*.95+a*4)+.48*Math.sin(13*a-y)
  const fold=Math.cos(phase)+.44*Math.sin(phase*1.83+y)+.32*Math.cos(8*a-y)
  const slack=(1-Math.exp(-4*y))*(.014+.033*t+.015*a*a)
  const x=1.19*a-.028*t*Math.sin(6*a+y)*Math.sin(Math.PI*a)
  const shade=.91+.115*fold-.21*Math.exp(-y*12)
  colors.push(shade,shade,shade)
  position.setXYZ(i,x,9.765-y,.108+slack*fold+.032*t*Math.sin(7*a))
  uv.setXY(i,u,1-t)
 }
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.computeVertexNormals()
 return mesh
}
function fringe(g,x,z){
 const cord=0x88602f
 for(const [dx,h] of [[-.043,1.08],[.041,1.34],[0,1.89]]){
  const u=x+dx,y=9.8-h
  g.rod(cord,[x,9.8,z],[u,y,z],.011)
  g.cyl(cord,u,y-.15,z,.068,.25,.045,12)
  for(let i=0;i<9;i++){
   const a=i*2*Math.PI/9
   g.rod(0xbe9050,[u+.042*Math.cos(a),y-.03,z+.042*Math.sin(a)],
    [u+.067*Math.cos(a),y-.276,z+.067*Math.sin(a)],.007)
  }
  g.orb(g.brass,u,y,z,.056,.073,.056)
  g.cyl(cord,u,y+.066,z,.038,.058,.018)
 }
}
function rigging(g,x,z){
 const bar=z+.108
 g.rod(0x483027,[x-1.325,9.8,bar],[x+1.325,9.8,bar],.03)
 const loop=new T.TorusGeometry(.049,.009,5,12)
 for(let i=-8;i<=8;i++)g.obj(loop,g.brass,x+i*.145,9.792,bar,1,1,1,Math.PI/2)
 for(const s of sides){
  const edge=x+s*1.253
  g.orb(g.brass,edge,9.85,bar,.067,.135,.059)
  fringe(g,edge,bar)
  const knot=(i,t)=>[x+s*.24*i*t,10.28-.48*t-.11*Math.sin(t*Math.PI)*i/5,z+.108*t]
  for(let i=1;i<=5;i++)for(let j=1;j<=4;j++){
   const p=knot(i,j/4)
   g.rod(0x60432a,knot(i,(j-1)/4),p,.008)
   if(j<4)g.rod(0x60432a,knot(i-1,j/4),p,.007)
  }
 }
}
export function kingBanner(g,x,z){
 const map=g.paint(768,1536,silk)
 map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.79})
 g.obj(cloth(),material,x,0,z,1,1,1)
 rigging(g,x,z)
}
