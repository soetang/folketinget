import {innerW} from './palace-plan.js'
import * as T from 'three'
import {westAxis} from '../city/west-approach.js'

// From Indre Slotsgård, left of the opening and ahead of the granite cheek.
export function addRoyalSign({box,face,paint,shadow},block){
  const x=innerW+4.04,z=westAxis+2.46,width=.72,height=width*720/512
  const metal=0x817e75,y=.39+height/2
  for(const s of [-1,1]){
    const leg=z+s*.231
    box(metal,x,.013,leg,.46,.026,.031)
    box(metal,x,.209,leg,.023,.386,.023)
    box(metal,x,.343,leg,.033,.084,.057)
  }
  box(metal,x,.391,z,.029,.02,.51)
  box(0xc3b89f,x,y,z,.026,height,width)
  const map=paint(512,720,poster)
  map.anisotropy=4
  face(new T.MeshStandardMaterial({map,roughness:.82}),x+.015,y,z,width,height,Math.PI/2)
  shadow(x,z,.85,1.08,.008)
  block(x,z,.46,width)
}

function poster(c){
  c.fillStyle='#aa8544';c.fillRect(0,0,512,216)
  c.strokeStyle=c.fillStyle='#fffdf2';c.lineWidth=4
  c.beginPath()
  for(const x of [242,256,270]){
    c.moveTo(x,49);c.bezierCurveTo(x-25,24,x+25,24,x,49)
  }
  c.stroke()
  c.fillRect(238,47,36,6);c.fillRect(254,16,4,16);c.fillRect(249,21,14,4)
  c.textAlign='center'
  c.font='bold 16px Arial, sans-serif'
  c.fillText('CHRISTIANSBORG SLOT',256,77)
  c.shadowColor='#674523';c.shadowBlur=3;c.shadowOffsetY=2
  c.font='bold 34px Arial, sans-serif'
  c.fillText('De Kgl. Repræsentationslokaler',256,145,456)
  c.font='33px Arial, sans-serif'
  c.fillText('The Royal Reception Rooms',256,182,444)
  c.shadowColor='transparent'
  greatHall(c)
}

// A miniature perspective print of the hall, with paired tapestries and lights.
function greatHall(c){
  c.fillStyle='#f6e5d6';c.fillRect(0,216,512,504)
  c.translate(256,584)
  c.fillStyle='#8c5c44';c.fillRect(-78,-110,156,110)
  c.fillStyle='#452e2c';c.fillRect(-17,-62,34,62)
  for(const scale of [1,.62,.4]){
    c.save();c.scale(scale,scale)
    c.fillStyle='#b87348';c.beginPath()
    c.ellipse(0,-322,99,44,0,0,Math.PI*2);c.fill()
    c.restore()
  }
  marbleFloor(c)
  for(const s of [-1,1])for(const scale of [.4,.54,.73,1]){
    c.save();c.scale(s*scale,scale)
    c.fillStyle='#ad6943';c.fillRect(181,-240,75,64)
    c.fillStyle='#c39959';c.fillRect(187,-146,66,156)
    c.fillStyle='#79413a';c.fillRect(192,-141,56,146)
    c.fillStyle='#424152';c.fillRect(192,-76,56,81)
    c.fillStyle='#f9d590';c.fillRect(157,-270,3,118)
    c.fillStyle='#fffefa'
    for(let i=-2;i<=2;i++)c.fillRect(153+i*12,-164-i*i*3,11,45-i*i*3)
    c.restore()
  }
}

function marbleFloor(c){
  c.fillStyle='#654437'
  for(let i=0;i<8;i++){
    const a=136/(1+i*.36),b=136/(1+(i+1)*.36)
    for(let j=-16+i%2;j<16;j+=2){
      c.beginPath();c.moveTo(j*a/2,a);c.lineTo((j+1)*a/2,a)
      c.lineTo((j+1)*b/2,b);c.lineTo(j*b/2,b);c.fill()
    }
  }
}
