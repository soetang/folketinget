import * as T from 'three'
import {oval,line,wallFrame} from './decoration.js'
import {royalFloor as floor} from './plan.js'

const ivory=0xefe6d4,gilt=0xc89b51,bronze=0x866237,ink=0x292321
const half=Math.PI/2,sides=[-1,1],axis=-38.6

// Paired supports on 94618601, scaled across the hall. The fixed display
// link leaves a shorter run for the window-side doors and central glass.
export const pierZ=24.21,pierOffset=2.49,pierWidth=1.84,pierDepth=1.02
export const glassZ=36.79

// Small studies of the stone inlay, plaster bosses and mounted procession.
// Coordinates run from 0 to 256 within each tile.
function flower(c,x,y,r,light,dark){
 c.save()
 c.translate(x,y)
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4)
  oval(c,dark,2,r*.57,r*.2,r*.42)
  oval(c,light,0,r*.54,r*.16,r*.37)
 }
 oval(c,dark,0,0,r*.26,r*.26)
 oval(c,light,-1,-1,r*.19,r*.19)
 c.restore()
}

function door(c){
 c.fillStyle='#241f1d'
 c.fillRect(0,0,256,256)
 for(const [y,h] of [[6,174],[184,66]]){
  for(const [d,color] of [[0,'#e4d4b8'],[4,'#6e4426'],[7,'#c7a46a'],[11,'#211d1c']]){
   c.fillStyle=color
   c.fillRect(12+d,y+d/3,232-d*2,h-d*2/3)
  }
  for(const x of [44,212])for(const v of [y+13,y+h-13])oval(c,'#b3894a',x,v,9,3)
 }
 c.scale(1,.34)
 for(const y of [145,397,638]){
  line(c,'#bb955d',7,128,y-77,193,y,128,y+77,63,y,128,y-77)
  flower(c,128,y,56,'#e1d7c7','#997954')
 }
 line(c,'#c6af8e',9,46,271,210,271)
}

function coffer(c){
 for(const x of [0,128])for(const y of [0,128]){
  for(const [d,color] of [[0,'#f3eddf'],[6,'#a29481'],[9,'#fff9ec'],[14,'#bfb5a4'],[17,'#e3dbcf']]){
   c.fillStyle=color
   c.fillRect(x+d,y+d,128-2*d,128-2*d)
  }
  flower(c,x+64,y+64,30,'#fffaef','#ac9b86')
 }
}

function relief(c){
 c.fillStyle='#998878'
 c.fillRect(0,0,256,256)
 c.scale(.5,1)
 c.shadowColor='#443932'
 c.shadowOffsetX=4
 c.shadowOffsetY=5
 c.shadowBlur=4
 for(const x of [118,374]){
  const pale='#ded2c1',shade='#c3b39f'
  for(const d of [-1,1]){
   line(c,shade,11,x+d*57,138,x+d*73,182,x+d*58,227)
   line(c,pale,14,x+d*60,138,x+d*49,178,x+d*84,222)
  }
  oval(c,shade,x-100,157,12,56,.41)
  oval(c,pale,x,137,87,35)
  oval(c,pale,x+75,106,24,57,.53)
  oval(c,pale,x+111,78,32,14,.67)
  oval(c,shade,x-11,78,21,45,-.3)
  oval(c,pale,x-21,31,14,18)
  line(c,pale,12,x-14,57,x+14,84,x+55,94)
  line(c,shade,15,x-8,103,x+26,123,x+10,172)
 }
}

function ornaments(g){
 const map=g.paint(512,512,c=>{
  for(const [i,draw] of [door,coffer,relief].entries()){
   c.save()
   c.translate(i%2*256,i>1?256:0)
   c.beginPath();c.rect(0,0,256,256);c.clip()
   draw(c)
   c.restore()
  }
  c.fillStyle='#372920'
  c.fillRect(256,256,256,256)
  c.translate(256,256)
  c.scale(1,4)
  for(let i=0;i<5;i++){
   const x=26+i*51
   oval(c,'#b49567',x,32,24,24)
   oval(c,'#553c2b',x,32,21,21)
   flower(c,x,32,20,'#eee0c8','#ae864a')
  }
 })
 map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,roughness:.65})
 return [0,1,2,3].map(i=>{
  const plane=new T.PlaneGeometry(),uv=plane.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(i%2+.01+.98*uv.getX(j))/2,(1-Math.floor(i/2)+.01+.98*uv.getY(j))/2)
  return (point,w,h,r,tilt=0)=>g.obj(plane,material,...point,w,h,1,r,tilt)
 })
}

function pier(g,x,stone){
 const box=(m,y,w,h,t)=>g.box(m,x,floor+y,pierZ,w,h,t)
 box(ink,.07,pierWidth,.14,pierDepth)
 box(bronze,1.154,1.82,.043,1)
 box(ink,1.222,1.81,.094,.99)
 box(stone,1.32,1.78,.102,.96)
 box(ivory,1.399,1.72,.056,.9)
 box(stone,4.016,1.72,.13,.9)
 box(bronze,4.101,1.78,.049,.96)
 box(gilt,4.159,1.84,.069,1.02)
 for(const s of sides){
  const u=x+s*.436
  g.box(stone,u,floor+2.69,pierZ,.78,2.56,.81)
  g.box(stone,u,floor+6.16,pierZ,.78,.99,.81)
  for(const t of sides){
   g.box(ivory,u,floor+1.48,pierZ+t*.41,.795,.098,.065)
   g.box(bronze,u,floor+3.926,pierZ+t*.41,.795,.058,.065)
  }
 }
}

function crossBeam(g,art,stone){
 const beam=(m,y,h,d)=>g.box(m,axis,floor+y,pierZ,13.61,h,d)
 beam(ink,4.258,.19,1.51)
 beam(gilt,4.368,.036,1.55)
 beam(stone,4.927,1.1,1.34)
 beam(ink,5.55,.154,1.49)
 beam(bronze,5.65,.048,1.44)
 for(const s of sides){
  const r=s===1?0:Math.PI
  for(let j=-3;j<=3;j++)art[2]([axis+j*1.89,floor+4.93,pierZ+s*.68],1.89,1.065,r)
  pier(g,axis+s*pierOffset,stone)
  for(const [d,w] of [[.55,.235],[.906,.073]])
   g.box(0x653724,axis,floor+.005,pierZ+s*d,13.43,.01,w)
 }
 beam(ink,5.739,.146,1.52)
 beam(stone,6.17,.72,.72)
 beam(ink,6.531,.12,1.53)
 beam(ivory,6.635,.091,1.53)
}

function sideWall(g,art,s){
 const r=-s*half,{at}=wallFrame(axis+s*7,32,r)
 const point=(z,y,d)=>at(s*(z-32),y,d)
 const box=(m,z,y,d,w,h,t)=>g.box(m,...point(z,y,d),w,h,t,r)
 for(const z of [glassZ-2.25,glassZ+2.25]){
  box(ink,z,1.98,.239,1.66,3.96,.171)
  for(const k of sides){
   art[0](point(z+k*.355,1.424,.334),.69,2.78,r)
   box(gilt,z+k*.771,1.486,.316,.079,2.972,.086)
   box(bronze,z+k*.808,2.01,.336,.043,4.02,.054)
  }
  box(gilt,z,2.88,.349,1.625,.064,.057)
  art[3](point(z,3.107,.34),1.46,.37,r)
  box(bronze,z,3.352,.331,1.69,.105,.115)
  art[3](point(z,3.682,.344),1.46,.484,r)
  box(gilt,z,3.985,.322,1.68,.068,.107)
 }
 for(const k of sides){
  box(ink,32+k*1.174,1.941,.271,.242,3.882,.103)
  box(gilt,32+k*1.082,1.966,.323,.044,3.932,.04)
  box(bronze,32+k*1.272,2.034,.336,.062,4.068,.042)
 }
 box(ink,32,3.696,.272,2.51,.672,.098)
 art[3](point(32,3.638,.334),2.315,.443,r)
 box(gilt,32,3.396,.342,2.48,.058,.056)
 box(bronze,32,3.976,.329,2.61,.118,.128)
}

function ceiling(g,art){
 // Follow the existing beam grid, with a second, wider step in each reveal.
 for(let j=-3;j<=3;j++)g.box(0xdacdbb,axis+j*1.89,floor+6.793,29.75,.239,.088,20.73)
 for(let k=-5;k<=5;k++)g.box(0xdacdbb,axis,floor+6.799,29.75+k*1.83,13.24,.088,.229)
 for(let j=-2.5;j<3;j++)for(let k=-4.5;k<5;k++)
  art[1]([axis+j*1.89,floor+6.833,29.75+k*1.83],1.674,1.63,0,half)
 for(const s of sides){
  g.box(ivory,axis+s*6.28,floor+6.693,29.75,.985,.145,20.79)
  g.box(ivory,axis,floor+6.682,29.75+s*9.97,11.59,.152,1.48)
 }
}

export function buildAlexanderTrim(g){
 const art=ornaments(g)
 const stone=g.surface('marble_01',1,1,0xe3d3ce)
 crossBeam(g,art,stone)
 for(const s of sides)sideWall(g,art,s)
 ceiling(g,art)
}
