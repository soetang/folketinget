import * as T from 'three'

const P=Math.PI

// Straight oak strips in the corridor and across the photographed doorway.
// Stagger the end joints across the repeat, keeping the grain on each stave.
function stripOak(c){
 let seed=127
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<16;i++){
  const offset=Math.floor(rand()*256)
  for(let j=0;j<3;j++){
   const x=i*32,y=offset+256*j,v=Math.floor(rand()*43),phase=rand()*6
   for(const top of [y,y-768]){
    if(top<=-256)continue
    c.fillStyle=`rgb(${147+v},${104+v},${62+.78*v})`
    c.fillRect(x,top,32,256)
    grain(x,top,phase)
    c.fillStyle='#45261166';c.fillRect(x,top,1,256);c.fillRect(x,top,32,1)
    c.fillStyle='#ffe9be57';c.fillRect(x+31,top,1,256)
   }
  }
 }
 function grain(x,y,p){
  for(let i=2;i<30;i++){
   c.strokeStyle=i%3?'#71390b2e':'#fff3c92a'
   c.lineWidth=.68+.36*Math.sin(7*i+p)
   c.beginPath()
   for(let j=0;j<=256;j+=8){
    const curl=Math.sin(p+.026*j+.11*i)+.57*Math.cos(p+.059*j-.15*i)
    c.lineTo(x+i+curl,y+j)
   }
   c.stroke()
  }
 }
}

function diamondPile(c){
 c.fillStyle='#a49c8f';c.fillRect(0,0,256,256)
 for(const slope of [-1,1])for(let i=-256;i<=512;i+=64){
  c.beginPath();c.moveTo(i,0);c.lineTo(i+256*slope,256)
  c.strokeStyle='#e2d9c6';c.lineWidth=7;c.stroke()
  c.strokeStyle='#635b50';c.lineWidth=4.8;c.stroke()
 }
 for(let j=0;j<256;j+=2){
  c.fillStyle=j%4?'#faf8f01f':'#3e383126'
  c.fillRect(0,j,256,1)
 }
}

export function corridorFloor({paint,box,obj},Y){
 function material(w,h,draw,roughness){
  const map=paint(w,h,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness,vertexColors:true})
 }
 const oak=material(512,768,stripOak,.54),rug=material(256,256,diamondPile,.96)
 // Use local metres so the alcoves share the same boards. The grain
 // turns through the room threshold, under the folded leaves.
 function lay(m,x,z,w,d,y,across=false){
  const g=new T.PlaneGeometry(w,d,Math.ceil(w*8),Math.ceil(d*2))
  const {position,uv}=g.attributes,rgb=[]
  for(let i=0;i<position.count;i++){
   const u=x+position.getX(i),v=z-position.getY(i)
   const light=across?1.18:floorLight(u,v)
   rgb.push(light,light,light)
   if(m===rug)uv.setXY(i,u/.528,v/.528)
   else if(across)uv.setXY(i,v/1.6,u/2.4)
   else uv.setXY(i,u/1.6,v/2.4)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  obj(g,m,x,Y+y,z,1,1,1,0,-P/2)
 }
 function floorLight(x,z){
  const pier=Math.min(...[10,15.5,22.5,28].map(v=>Math.abs(v-z)))
  const jamb=Math.exp(-1.6*pier**2)
  const wall=x< -1.5&&Math.abs(z-19)>3.5&&Math.abs(z-19)<9?2.8:2
  const side=T.MathUtils.smoothstep(Math.abs(x),wall-.55,wall)
  return (1-.49*side)*(1-(.24+.19*side)*jamb)+.12*Math.cos((z-7)*P/3)
 }
 lay(oak,0,20,4,32,0)
 for(const z of [12.75,25.25])lay(oak,-2.4,z,.8,5.5,0)
 lay(oak,2.24,19,.49,2,.012,true)
 for(const [z,d] of [[7,5.35],[12.75,4.78],[19,6.32],[25.25,4.78],[32,7.26]]){
  box(0x71624e,0,Y+.008,z,2.66,.016,d+.022)
  lay(rug,0,z,2.64,d,.018)
 }
}
