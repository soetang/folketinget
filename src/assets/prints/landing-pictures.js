import {frameShadows} from './reading-prints.js'
import * as T from 'three'
import {texturedTriangles} from '../../render/mesh-surface.js'

// Three frameless, near-monochrome prints opposite the cars. The subjects
// are interpretive; the curved rows are clearest in the lowest picture.
export function buildLandingPictures(geometry){
  const {paint,box,obj}=geometry,frames=[]
  const map=paint(512,864,c=>{
    for(const [i,draw] of [vault,tribune,rows].entries()){
      c.save()
      c.translate(0,i*288)
      c.beginPath();c.rect(0,0,512,288);c.clip()
      c.fillStyle='#35312f';c.fillRect(0,0,512,288)
      draw(c)
      // Broken highlights and speckle, independent of the scene seed.
      let seed=873+i
      const next=()=> (seed=seed*16807%2147483647)/2147483647
      for(let j=0;j<8000;j++){
        c.fillStyle=j%3?'#1a191731':'#f1e7db38'
        c.fillRect(next()*512,next()*288,next()*4,2)
      }
      c.restore()
    }
  })
  map.anisotropy=4
  const p=[],uv=[],indices=[]
  for(let i=0;i<3;i++){
    const y=2.982-i*1.082,k=i*4
    frames.push({x:-46.839,y,z:20.62,rotation:Math.PI/2,width:1.842,height:1.036})
    box(0x484441,-46.806,y,20.62,.067,1.036,1.842)
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      p.push(-46.77,y+(b-.5)*1.03,20.62-(a-.5)*1.832)
      uv.push(.005+.99*a,(2-i+.009+.982*b)/3)
    }
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  frameShadows(geometry,frames)
  obj(texturedTriangles(p,uv,indices),new T.MeshStandardMaterial({map}),0,0,0,1,1,1)
}

function vault(c){
  c.translate(242,48)
  c.scale(1,.68)
  for(let j=0;j<32;j++){
    c.rotate(Math.PI/16)
    c.fillStyle=j%2?'#736b63':'#514c48'
    c.fillRect(48,-6,350,13)
    for(let i=1;i<=5;i++){
      c.fillStyle='#a39987';c.fillRect(59*i,-5*i,4,10*i)
    }
  }
  for(const [r,color] of [[72,'#bfb39f'],[58,'#554f47'],[46,'#c7bdad']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()
  }
}

function tribune(c){
  for(let i=0;i<11;i++){
    const x=i*51-8
    c.fillStyle='#847c70';c.fillRect(x,0,39,216)
    c.fillStyle='#4b453f';c.fillRect(x+4,0,31,203)
    c.fillStyle='#b9ac96';c.fillRect(x,0,2,193)
  }
  c.fillStyle='#a7a094';c.fillRect(177,0,150,214)
  c.fillStyle='#554e49';c.fillRect(248,0,9,180)
  c.fillRect(177,42,150,5);c.fillRect(177,108,150,4)
  c.fillStyle='#272627';c.fillRect(139,160,230,128)
  for(const y of [162,172,226,240]){
    c.fillStyle='#827b70';c.fillRect(129,y,250,6)
  }
  for(let i=0;i<7;i++){
    c.fillStyle='#4d463f';c.fillRect(149+i*31,184,23,36)
  }
}

function rows(c){
  c.translate(474,439)
  c.scale(1.46,1)
  for(let j=0;j<8;j++){
    const r=158+j*53
    c.strokeStyle='#948b7f';c.lineWidth=7
    c.beginPath();c.arc(0,0,r,Math.PI,Math.PI*1.67);c.stroke()
    c.save()
    for(let i=0;i<42;i++){
      c.rotate(22/r)
      if(i%8===0)continue
      c.fillStyle='#69635e';c.fillRect(-r-24,-9,16,19)
      c.fillStyle='#b8ae9d';c.fillRect(-r-25,-8,3,14)
    }
    c.restore()
  }
}
