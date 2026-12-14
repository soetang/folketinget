import {line,oval} from './decoration.js'

// Small studies in the same 256-unit space as the architectural backgrounds.
// Split the lit and turned planes of the coat even at the scale of a crowd.
function cloth(c,color){
 const g=c.createLinearGradient(-13,0,14,0)
 g.addColorStop(0,'#1f171d')
 g.addColorStop(.28,color)
 g.addColorStop(.78,color)
 g.addColorStop(1,'#231b20')
 return g
}

function face(c,i){
 const silver=i%3===0
 oval(c,'#301e1a',0,-91,7.9,10.6)
 oval(c,'#955b41',1,-90,6.6,8.3)
 oval(c,'#e0ab78',-1,-90,4.6,7.4)
 oval(c,'#f9d29b',-2,-94,3.8,2.1)
 line(c,'#513224',1.5,-5,-92,-2,-92,2,-91)
 line(c,'#f6c491',1.4,-3,-91,-5,-88,-3,-88)
 line(c,'#803f30',1.2,-4,-86,0,-86)
 oval(c,'#d39066',6,-89,1.35,2.5)
 const hair=silver?'#958778':'#372825'
 oval(c,hair,2,-98,7,3.6,.24)
 oval(c,hair,5,-94,2.3,4.2,-.25)
 if(silver)line(c,'#c7ad88',2,3,-88,1,-84,-3,-83)
}

function skirt(c,silk,rand){
 c.fillStyle=silk
 c.beginPath()
 c.moveTo(-8,-57)
 c.bezierCurveTo(-14,-42,-23,-10,-27,-4)
 c.quadraticCurveTo(0,5,26,-4)
 c.lineTo(8,-57)
 c.fill()
 for(let j=0;j<12;j++)line(c,'#ffecb82c',rand()*3,rand()*12-6,-47,rand()*44-20,-4)
}

function trousers(c,i){
 for(const s of [-1,1]){
  const foot=s*(5+i%4)
  line(c,'#1b1921',8,4*s,-49,foot,-24,foot+s,-4)
  line(c,'#83725f',1,5*s-2,-44,foot-2,-25,foot+s-2,-6)
  oval(c,'#171219',foot+s-2,-2,6,2.6)
 }
}

export function paintGuest(c,color,i,gown,rand){
 const silk=cloth(c,color)
 oval(c,'#190e1177',5,0,24,3.7)
 if(gown)skirt(c,silk,rand)
 else trousers(c,i)
 c.fillStyle=silk
 c.beginPath()
 c.moveTo(-14,-77)
 for(const [x,y] of [[-4,-82],[7,-81],[14,-77],[9,-57],[13,-42],[-12,-44],[-9,-58]])c.lineTo(x,y)
 c.fill()
 const bend=i%4
 for(const s of [-1,1]){
  const wrist=s*(11+bend),h=-47-((i+s+2)%4)*3
  line(c,silk,7,s*11,-76,s*15,-61,wrist,h)
  line(c,'#eac39a5c',1.5,s*10-2,-77,s*15-2,-60,wrist-2,h)
  oval(c,'#c69669',wrist,h+2,2.7,4)
  oval(c,'#b99360',s*10,-78,4.9,1.55,-s*.21)
 }
 line(c,'#d6b987',2,-9,-79,9,-54)
 line(c,'#c09b61',1.5,-9,-56,10,-55)
 for(let j=0;j<4;j++)oval(c,'#f1ce8b',5+j%2*3,-73+Math.floor(j/2)*3,1.12,1.52)
 oval(c,'#eadac0',0,-81,7,2.7)
 face(c,i)
}