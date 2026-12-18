import {line,oval} from '../../royal/decoration.js'

const gold='#dfb575',cream='#efd5a2',blue='#456585',wine='#893d51'
const sides=[-1,1]

function panel(c,color,d){
 c.fillStyle=color
 c.fill(new Path2D(d))
}

// Christian IX room: the photograph resolves the broad coral band,
// corner streamers and crowned quarters, not the individual stitches.
function ground(c){
 c.fillStyle='#294668';c.fillRect(-512,-512,1024,1024)
 c.fillStyle='#c69c76';c.fillRect(-434,-434,868,868)
 for(let i=0;i<4;i++){
  panel(c,'#b96358','M-434 -405 Q-354 -416 -367 -358 T-275 -304 L-306 -271 Q-401 -308 -391 -353 Q-378 -399 -434 -405')
  panel(c,blue,'M-434 -433 L-383 -415 L-345 -431 L-381 -401 Z M-430 -342 L-379 -328 L-413 -318 Z')
  c.rotate(Math.PI/2)
 }
 for(const [r,color] of [[435,gold],[432,'#ba635d'],[354,gold],[351,'#a25573']])
  oval(c,color,0,0,r,r)
 c.save()
 c.beginPath();c.arc(0,0,351,0,2*Math.PI);c.clip()
 field(c)
 c.restore()
}

function arms(c){
 const shield=new Path2D('M-132 -114 H132 V37 Q132 127 0 174 Q-132 127 -132 37 Z')
 c.save()
 c.clip(shield)
 c.fillStyle=gold;c.fillRect(-134,-115,268,292)
 for(const s of sides){
  c.fillStyle=blue;c.fillRect(s*68-63,-s*72-67,126,134)
 }
 quarters(c)
 for(const [w,color] of [[23,wine],[16,cream]]){
  line(c,color,w,-135,0,135,0)
  line(c,color,w,0,-117,0,178)
 }
 c.restore()
 oval(c,cream,0,144,6,6)
 c.lineWidth=7;c.strokeStyle=cream;c.stroke(shield)
 c.lineWidth=2;c.strokeStyle=wine;c.stroke(shield)
}

// Local thread variation must not advance the salon paintings' seed.
function wool(c){
 let seed=937
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<1024;i++){
  c.fillStyle=rand()<.5?'#45233806':'#f9dca409'
  c.fillRect(0,i,1024,1)
  c.fillRect(i,0,1,1024)
  c.fillStyle=rand()<.5?'#48243f11':'#ffeecc1b'
  for(let j=0;j<12;j++)c.fillRect(rand()*1024,i,3+rand()*13,1)
 }
}

export function christianRug(c){
 c.save()
 c.translate(512,512)
 ground(c)
 c.rotate(Math.PI/2)
 regalia(c)
 arms(c)
 c.restore()
 wool(c)
}
function field(c){
 const dyes=['#cb8079','#96465e','#c36a68','#84445d','#b96279','#cd8785','#99435c']
 for(let i=0;i<7;i++){
  panel(c,dyes[i],'M-365 -85 Q-258 -254 -76 -312 Q22 -352 -31 -396 Q55 -336 -43 -284 Q-204 -209 -365 -85')
  panel(c,i%2?'#784157':'#536b89','M-317 -170 L-218 -218 L-27 -186 L-218 -197 Z')
  panel(c,dyes[(i+3)%7],'M-299 -324 Q-170 -343 -125 -246 L-214 -113 Q-131 -271 -299 -324')
  c.rotate(2*Math.PI/7)
 }
 for(const s of sides){
  c.save();c.scale(s,s)
  panel(c,'#cb796a','M-330 119 Q-204 291 176 114 Q-212 332 -330 119')
  panel(c,'#526686','M-317 -150 Q-185 -30 -104 215 L-136 208 Q-164 1 -317 -150')
  panel(c,'#ba6c77','M-275 203 Q-187 144 -199 -59 Q-166 148 -275 203')
  c.restore()
 }
}

function quarters(c){
 for(const [x,y] of [[-71,-59],[66,57]]){
  for(const dy of [-30,0,30]){
   c.save();c.translate(x,y+dy)
   panel(c,blue,'M-38 -5 L-39 -14 L-25 -9 L-16 0 H17 Q45 0 26 -11 Q47 -12 35 1 L22 6 L31 14 H16 L9 6 H-12 L-19 14 H-35 L-23 5 L-26 0 L-42 2 Z')
   oval(c,cream,-32,-6,2,2)
   for(const dx of [-8,7]){
    oval(c,wine,dx,-8,4,5,-.6)
    oval(c,wine,dx+5,-8,4,5,.6)
   }
   c.restore()
  }
 }
 for(const [x,y] of [[67,-58],[-67,58]]){
  for(const s of sides){
   for(const dy of [-24,21]){
    c.save();c.translate(x+s*24,y+dy)
    panel(c,gold,'M0 -19 Q22 -6 5 1 L19 -3 L15 12 L4 7 L0 21 L-4 7 L-15 12 L-19 -3 L-5 1 Q-22 -6 0 -19')
    c.restore()
   }
  }
 }
}

function regalia(c){
 for(const s of sides){
  c.save();c.scale(s,1)
  for(let i=0;i<21;i++){
   const t=.4+i*.135,x=178*Math.sin(t),y=-211*Math.cos(t)
   oval(c,gold,x,y,15,10,t)
   oval(c,i%2?wine:blue,x,y,8,5,t)
   oval(c,cream,x-9*Math.cos(t),y-9*Math.sin(t),4,4)
  }
  c.restore()
 }
 panel(c,wine,'M-77 -125 Q-151 -222 0 -215 Q151 -222 77 -125 Z')
 for(const w of [116,62,12]){
  c.beginPath();c.moveTo(-73,-132);c.bezierCurveTo(-w,-196,-w,-205,0,-219)
  c.bezierCurveTo(w,-205,w,-196,73,-132)
  c.strokeStyle=gold;c.lineWidth=7;c.stroke()
 }
 line(c,gold,18,-77,-136,77,-136)
 for(let i=-3;i<=3;i++){
  oval(c,i%2?blue:wine,i*22,-136,7,6)
  oval(c,cream,i*24,-154,6,9)
 }
 oval(c,gold,0,-220,13,12)
 line(c,cream,6,0,-252,0,-223)
 line(c,cream,6,-10,-242,10,-242)
}
