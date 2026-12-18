import {line,oval} from '../../royal/decoration.js'

const ink='#201a20',bone='#f1ddba',gold='#c19858'
const palette=['#394052','#913b30','#baa47f','#514552','#242f42','#543330','#767564','#25414a']
const satin=['#e2d4b8','#a63332','#c7aa83','#777b8c','#455568','#63343d','#cbb9aa','#78877b']

function fold(c,colour,r){
 const g=c.createLinearGradient(-r,0,r,3)
 for(const [t,col] of [[0,ink],[.26,colour],[.5,colour],[.87,'#251d26'],[1,colour]])g.addColorStop(t,col)
 return g
}

function features(c,i,gown,hair){
 const turn=i%3
 oval(c,'#864e39',1,1,5.5,7.5,-.15)
 oval(c,['#edbc88','#d79868','#f1c99b','#c88863'][i%4],3,1,3.7,6.4,-.14)
 oval(c,'#ffdea6',3,-3,2.7,2)
 oval(c,'#b26f51',-3+turn,2,1.5,2)
 oval(c,'#bd654d99',3,3,2.4,1.6)
 line(c,'#64372a',1,1+turn,-1,5,-1)
 oval(c,ink,4+turn*.35,0,.8,.55)
 line(c,bone,.9,5,0,6+turn,2,5,2)
 line(c,'#8e483d',.95,4,5,6,4.6)
 if(!gown&&turn!==2){
  line(c,hair,2,6,3,3,3,1,5)
  if(!turn)line(c,hair,3,-2,4,1,8,4,9,5,7)
 }
}

function portrait(c,i,gown,pose){
 const hair=['#948575','#452b21','#271e20','#b6a48b','#654535'][i%5]
 c.save();c.translate(0,-91);c.rotate([-.14,.13,.23,-.09,-.22,.07][pose])
 oval(c,hair,-1,-1,6.6,8.2)
 if(gown)oval(c,hair,-6,-3,3.8,4.6)
 for(let j=0;j<6;j++)oval(c,'#f1cc924d',j-5,-7+j%2,.7,1.8,.7)
 if(pose!==5)features(c,i,gown,hair)
 if(gown){
  line(c,bone,1,-6,-5,-2,-8,3,-8)
  oval(c,bone,-2,4,1,1.5)
 }else if(i%4===0&&pose!==2){
  oval(c,ink,1,-6,9,2.8,-.08)
  oval(c,'#53505a',-1,-8,6.8,2)
  line(c,gold,.85,-4,-6,6,-6)
 }
 c.restore()
}

function train(c,colour,seated,rand){
 c.fillStyle=fold(c,colour,24)
 c.beginPath();c.moveTo(-8,-57)
 c.bezierCurveTo(-23,-44,-16,-19,-34,-3)
 c.quadraticCurveTo(-6,4,25,-4)
 c.quadraticCurveTo(seated?27:13,seated?-47:-36,8,-57)
 c.fill()
 for(let j=0;j<18;j++){
  const x=rand()*44-23
  line(c,j%3?'#fff1c94d':'#2918245c',.7+rand()*2,x*.32,-52+rand()*12,x*.65,-29,x,-4-rand()*12)
 }
 line(c,'#dec1909c',1.7,-28,-5,-14,-3,9,-4,21,-7)
}

function legs(c,pose,i){
 for(const s of [-1,1]){
  const foot=s*[5,9,7,11,7,8][pose]+(pose===4?10:0)
  const knee=pose===4?foot+7:foot*.78
  line(c,ink,9,4*s,-48,knee,-28,foot,-5)
  line(c,i%2?'#766150':'#515360',1.6,4*s-2,-44,knee-3,-28,foot-2,-6)
  oval(c,'#181519',foot+2,-3,6.7,2.6,-s*.09)
  line(c,'#b8a79780',1,foot,-4,foot+5,-4)
 }
}

// Elbow and cuff studies: folded, greeting, raised, striding, lap, turned.
const gestures=[
 [[-15,-59,3,-55],[14,-60,11,-55]],
 [[-15,-62,-8,-51],[18,-64,30,-67]],
 [[-14,-60,-12,-45],[19,-84,22,-99]],
 [[-17,-62,-21,-48],[14,-63,6,-69]],
 [[-14,-62,9,-53],[16,-62,17,-53]],
 [[-15,-61,-14,-46],[16,-60,12,-47]]
]

function sleeve(c,colour,pose,s,gown){
 const [x,y,u,v]=gestures[pose][s>0?1:0]
 const angle=Math.atan2(v-y,u-x)
 const dx=Math.cos(angle),dy=Math.sin(angle)
 line(c,'#211923ae',7.9,s*10,-75,x,y,u,v)
 oval(c,colour,s*10,-74,gown?5.4:4,6,-s*.2)
 line(c,colour,6.4,s*10,-75,x,y,u,v)
 line(c,'#ebd4b54a',1.5,s*10-2,-76,x-2,y,u-2,v)
 line(c,'#21142468',1.2,x-2,y+2,x+2,y-2)
 line(c,'#ffdea352',1,x-2,y+3,x+2,y)
 oval(c,gown?bone:gold,u,v,1.7,3.7,angle)
 oval(c,'#dca475',u+dx*4,v+dy*4,4,2.3,angle)
 line(c,'#ffdcac',1,u+dx,v+dy-1,u+dx*6,v+dy*6-1)
}

function bodice(c,i,gown){
 if(gown){
  oval(c,'#cc906b',1,-79,8,5)
  line(c,bone,2,-10,-78,-6,-74,3,-72,10,-78)
  for(let j=0;j<7;j++)oval(c,bone,j*2-5,-75-Math.abs(j-3)*.65,.85,.85)
  line(c,gold,2,-8,-57,8,-58)
 }else{
  line(c,bone,3,-4,-82,3,-75,6,-82)
  line(c,'#ffffff3b',1,-6,-80,1,-66,7,-78)
  if(i%3!==1){
   line(c,i%2?'#ad4734':'#7594af',4.2,-9,-79,10,-56)
   line(c,gold,1,-11,-79,8,-56)
   oval(c,gold,-10,-77,4.9,1.8,-.27)
   for(let j=0;j<3;j++)oval(c,j===1?bone:gold,3+j*2,-70+j%2,1,1.9)
  }
  for(let j=0;j<5;j++)oval(c,gold,3,-66+j*3,.75,.75)
 }
}

function tailoring(c,i,gown,pose){
 // Broken reflected light along the seams and pleats below the waist.
 for(let j=0;j<7;j++){
  const x=j*3-9
  line(c,j%2?'#160f1d4d':'#fff0c52d',1.6,x*.8,-57,x,-49,x*1.14,-44-j%3)
 }
 line(c,'#25131e66',1.4,-9,-56,0,-55,9,-56)
 if(pose===5){
  line(c,'#ebcb9b4a',1,-10,-77,0,-73,10,-77)
  line(c,'#24192580',1,0,-73,0,-44)
 }else bodice(c,i,gown)
}

export function paintGuest(c,i,gown,rand,pose){
 const colour=(gown?satin:palette)[i%8]
 c.lineJoin='round';c.lineCap='round'
 oval(c,'#190e1177',7,0,24,3.7)
 if(gown)train(c,colour,pose===4,rand)
 else legs(c,pose,i)
 c.translate(0,pose===4?12:0)
 c.rotate([0,.045,-.04,.09,.07,-.06][pose])
 if(pose!==0)sleeve(c,colour,pose,1,gown)
 c.fillStyle=fold(c,colour,13)
 c.beginPath();c.moveTo(-12,-77)
 c.quadraticCurveTo(0,-86,12,-77)
 c.quadraticCurveTo(8,-59,13,-44)
 c.quadraticCurveTo(1,-40,-14,-42);c.quadraticCurveTo(-7,-59,-12,-77);c.fill()
 oval(c,'#ad7456',0,-83,4.4,6)
 tailoring(c,i,gown,pose)
 if(pose===0)sleeve(c,colour,pose,1,gown)
 sleeve(c,colour,pose,-1,gown)
 portrait(c,i,gown,pose)
 if(pose===2){
  oval(c,ink,19,-105,9,1.7,.32)
  oval(c,'#443939',20,-108,6,3,.32)
  line(c,gold,1.4,14,-108,24,-105)
 }
}