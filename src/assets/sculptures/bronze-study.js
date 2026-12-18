import * as T from 'three'
import {sculpture} from '../../render/sculpture.js'

// The four bronzes share the same scale: about 180 units from sole to
// crown. +Z points into the court and +X toward the Supreme Court.
export function bronzeStudy(tone){
 const clay=sculpture((rgb,n,i,tint)=>{
  const l=tint*(.94+.14*n.getY(i))
  rgb.push(l*tone[0],l*tone[1],l*tone[2])
 })
 function oval(x,y,z,rx,ry,rz,light=1,n=8){
  clay.sheet(6,n,(i,j)=>{
   const a=2*Math.PI*i/n,b=(j/5-.5)*3.13
   return [x+rx*Math.cos(b)*Math.sin(a),y+ry*Math.sin(b),z+rz*Math.cos(b)*Math.cos(a),light]
  },true)
 }
 function turn(x,y,z,yaw,pitch,roll,sx,sy,sz,draw){
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
  matrix.scale(new T.Vector3(sx,sy,sz))
  clay.pose(matrix.setPosition(x,y,z),draw)
 }
 function head(x,y,z,yaw=0,bow=0,width=1){
  turn(x,y,z,yaw,bow,0,width,1,1,()=>portrait(clay))
 }
 function hand(x,y,z,yaw=0,tilt=0,scale=1){
  turn(x,y,z,yaw,0,tilt,scale,scale,scale,()=>clasp(clay,oval))
 }
 function foot(x,y,z,yaw=0,scale=1){
  turn(x,y,z,yaw,0,0,scale,scale,scale,()=>instep(clay,oval))
 }
 return {...clay,oval,head,hand,foot}
}

function portrait({roll,form}){
 // Narrow the temples and recess the eye sockets under the brow ridge.
 form([[-11,0,5,.25,.3],[-10,0,5,3.2,4.6],[-8,0,3.3,5.4,6],[-5,0,1.3,7.2,8.4],
  [-2,0,0,8.2,9.9],[.3,0,-.8,8.2,9.4],[2,0,-.2,8.3,10],[5,0,-.4,8.3,10],
  [8,0,-.6,6.6,8.6],[10,0,-.9,3.1,4],[10.4,0,-1,.3,.3]],18)
 form([[-4.7,0,9,.6,1],[-4,0,10.15,1.65,2.25],[-3.2,0,10.35,1.4,2],
  [1.5,0,9.2,1.07,1.26],[3,0,9,.47,.47]],10,1.03)
 for(const s of [-1,1]){
  form([[-4,s*7.8,0,.4,.7],[-2,s*8.15,.22,1,1.48],[.5,s*8.26,0,1.13,1.78],[2,s*7.9,0,.45,.7]],7,.82)
  roll([[s*.7,1.35,9.55,.18],[s*3.2,2,9.1,.88],[s*5.2,1.6,7.72,.63],[s*7,.7,4.47,.15]],1.07)
  roll([[s*1.35,-.3,8.93,.12],[s*3.2,.36,8.55,.56],[s*5.73,-.03,6,.32]],.53)
  roll([[s*1.5,-.4,8.72,.14],[s*3.3,-.67,8.61,.62],[s*5.6,-.26,6.77,.16]],.88)
  roll([[s*.56,-4,10.38,.2],[s*1.4,-3.96,10.02,.68],[s*1.97,-4.36,9.04,.2]],.78)
 }
 roll([[-3,-6.5,8.29,.17],[-1,-6.2,9.55,.54],[0,-6.34,9.58,.53],[1,-6.2,9.55,.54],[3,-6.5,8.29,.17]],.78)
 roll([[-2.65,-6.6,8.53,.1],[0,-7.2,9.4,.62],[2.65,-6.6,8.53,.1]],1.05)
}

function clasp({roll},oval){
 oval(0,0,0,3.78,4.35,3.1,.87)
 for(let i=0;i<4;i++){
  const y=2.63-i*1.73,w=3.28-i*.2
  roll([[-w,y,1,.65],[-1.85,y,2.21,.97],[1,y-.26,2.59,.94],[w,y-.64,1,.68]],1,6)
 }
 roll([[3.1,2.5,-.21,1.09],[3,2.83,1.92,1.23],[1,1.73,3.35,1.12],[-.6,.37,3.29,.61]],1.05)
}

function instep({form},oval){
 form([[0,0,4.6,4.3,9.49],[1,0,4.63,4.61,9.59],[2.55,0,4,4.79,9],
  [4.57,0,1.5,4.13,6.4],[6.51,0,0,3.8,4.39],[7.38,0,0,3.46,3.51]],10)
 for(let j=0;j<5;j++)oval(j*1.81-3.59,1.24,13.62-j*.56,1.21-j*.082,1.19,2.61,1,6)
}
