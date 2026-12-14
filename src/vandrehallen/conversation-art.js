import * as T from 'three'

// Original miniature studies for Samtaleværelset. Design dimensions describe
// the image inside the slip; the room layout gives the outside of the frame.
const studies={
  vedel:    {paint:negotiations,w:1200,h:700,pixels:1024,rim:.038,key:true},
  samtalen: {paint:conversation,w:1200,h:750,pixels:1024,rim:.018,key:true},
  nielsen:  {paint:commission,w:800,h:480,pixels:640,rim:.038,key:true},
  hansen:   {paint:assembly,w:960,h:645,pixels:512,rim:.047},
  monrad:   {paint:monrad,w:360,h:470,pixels:256,rim:.083},
  lehmann:  {paint:lehmann,w:360,h:470,pixels:256,rim:.095},
}

export function buildConversationArt(geometry,timber,layout){
  for(const placement of layout)hang(geometry,timber,placement,studies[placement.subject])
}

function hang({face,box,paint},{walnut,brass},{x,y,z,rotation=0,width,height,subject},study){
  const u=Math.sin(rotation),v=Math.cos(rotation),depth=Math.min(.088,.035+width*.013)
  const wood=subject==='samtalen',rim=width*study.rim
  const map=paint(study.pixels,Math.round(study.pixels*height/width),c=>{
    const sx=c.canvas.width/width,sy=c.canvas.height/height
    c.scale(sx,sy)
    moulding(c,width,height,rim,wood)
    c.translate(rim,rim)
    c.scale((width-2*rim)/study.w,(height-2*rim)/study.h)
    c.beginPath();c.rect(0,0,study.w,study.h);c.clip()
    const brush=studio(c)
    study.paint(brush)
    scumble(brush,study.w,study.h)
  })
  map.anisotropy=4
  const oil=new T.MeshStandardMaterial({map,roughness:.88,emissiveMap:map,emissive:0x464646})
  box(walnut,x+depth*u/2,y,z+depth*v/2,width,height,depth,rotation)
  face(oil,x+(depth+.002)*u,y,z+(depth+.002)*v,width,height,rotation)
  // Seat the lip on the frame rather than crossing its end grain.
  const front=depth+.0055
  const lip=wood?.009:.014
  for(const sign of [-1,1]){
    const d=sign*(width-lip)/2,m=wood?walnut:brass
    box(m,x+front*u+d*v,y,z+front*v-d*u,lip,height,.011,rotation)
    box(m,x+front*u,y+sign*(height-lip)/2,z+front*v,width-2*lip,lip,.011,rotation)
  }
  if(study.key)pictureKey({face,box,paint},walnut,x-(width/2+.21)*v,y-height/2+.15,z+(width/2+.21)*u,rotation,study)
}

function pictureKey({face,box,paint},walnut,x,y,z,rotation,{paint:subject}){
  const map=paint(96,72,c=>{
    c.fillStyle='#efe6cf';c.fillRect(0,0,96,72)
    c.fillStyle='#48382e';c.fillRect(28,9,40,2)
    const n=subject===commission?12:30
    for(let i=0;i<n;i++){
      const a=i%(n/2),b=Math.floor(i/(n/2)),u=12+a*73/(n/2-1),v=23+b*8+Math.sin(i*3)*2
      c.fillRect(u-1,v,2,3);c.fillRect(u-2,v+3,4,4)
      c.fillRect(13+25*Math.floor(i/10),42+2*(i%10),12+i%8,.8)
    }
  })
  box(walnut,x,y,z,.32,.25,.048,rotation)
  face(new T.MeshStandardMaterial({map}),x+.026*Math.sin(rotation),y,z+.026*Math.cos(rotation),.29,.22,rotation)
}

function moulding(c,w,h,r,wood){
  const gold=['#684329','#f6d78b','#8e542c','#dc9f51','#ffda86','#9e5e2c','#603721','#f8cb70','#72452c']
  const bronze=['#39291e','#886347','#604631','#79543c','#664934','#573623','#2a1c16']
  const edges=[[0,0,w,0,w-r,r,r,r],[w,0,w,h,w-r,h-r,w-r,r],
    [w,h,0,h,r,h-r,w-r,h-r],[0,h,0,0,r,r,r,h-r]]
  c.fillStyle='#4b2c19';c.fillRect(0,0,w,h)
  for(const [i,[x,y,u,v,a,b,d,e]] of edges.entries()){
    const g=c.createLinearGradient(x,y,x+Math.sign(y-v)*r,y+Math.sign(u-x)*r)
    const colors=wood?bronze:gold
    colors.forEach((value,k)=>g.addColorStop(k/(colors.length-1),value))
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(a,b);c.lineTo(d,e)
    c.fillStyle=g;c.fill()
    c.fillStyle=['#31170d38','#46140010','#fff4bd22','#ffebb818'][i];c.fill()
  }
}

const ivory='#fff0ce',ink='#17131b',skin='#d69a72',ruby='#99463e'
function tone(color,f){
  const n=parseInt(color.slice(1),16)
  const channel=(s,light)=>Math.round((n>>s&255)*(1-Math.abs(f))+(f>0?light:16)*Math.abs(f))
  return `rgb(${channel(16,255)},${channel(8,238)},${channel(0,207)})`
}

function studio(c){
  let seed=127
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const grad=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function mark(color,width,x,y,...points){
    c.beginPath();c.moveTo(x,y)
    for(let i=0;i<points.length;){
      const p=points[i++]
      if(Array.isArray(p))c.quadraticCurveTo(...p)
      else c.lineTo(p,points[i++])
    }
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else {c.fillStyle=color;c.fill()}
  }
  const fill=(color,...points)=>mark(color,0,...points)
  const oval=(color,x,y,a,b,angle=0)=>{
    c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  c.lineCap='round';c.lineJoin='round'
  return {c,random,grad,fill,line:mark,oval,rect}
}

// Broken strokes over a common ground, with no full-canvas pixel readback.
function scumble({c,grad,random,rect},w,h){
  for(const color of ['#ffedbc15','#34102916','#c4c6fb0d']){
    c.fillStyle=color
    for(let i=0;i<w;i++){
      const x=random()*w,y=random()*h,s=1+random()*w/89,d=(random()-.6)*s
      if(i%80===0)c.beginPath()
      c.moveTo(x,y);c.lineTo(x+s,y+d);c.lineTo(x+s*.6,y+d+s*.23);c.lineTo(x-s*.2,y+s*.28)
      if(i%80===79||i===w-1)c.fill()
    }
  }
  rect(grad(0,0,w,0,'#1c0d1745','#fdf7d60c','#240d211a','#110b1b42'),0,0,w,h)
  rect(grad(0,0,0,h,'#0f0b1a33','#e7dab606','#110b1b24'),0,0,w,h)
}

// Eyes at (0,0). Turn moves the features around the facial plane and
// foreshortens the far eye. With a full turn the nose breaks the silhouette.
function head(b,{turn,hair,style,glasses,beard,tilt,complexion=skin}){
  const {c,random}=b,t=Math.abs(turn)
  c.save();c.rotate(tilt);c.scale(turn<0?-1:1,1)
  c.scale(.89+.21*random(),.94+.14*random())
  const drop={bob:24,long:41,curls:14}[style]??0
  if(drop)b.oval(tone(hair,-.36),-6,drop*.35,24,drop*.48+15,-.18)
  if(style==='bun')b.oval(b.grad(-34,-9,-12,9,hair,tone(hair,-.55)),-21,-7,14,13)
  planes(b,complexion,t)
  coiffure(b,hair,style,drop)
  features(b,t,complexion,glasses)
  if(beard)whiskers(b,12*t,beard,hair)
  c.restore()
}

function planes({grad,fill,line,oval,random},complexion,t){
  const shade=tone(complexion,-.53),light=tone(complexion,.53),jaw=12+random()*5
  const mask=grad(-20,0,20,-7,shade,complexion,light,complexion,tone(complexion,-.26))
  fill(mask,-18,-6,[-18,-27,1,-26],[21,-25,19,-4],18,12,
    jaw,19,[jaw-1,27,7*t,26],[-15,25,-18,-6])
  fill('#8a392c55',-16,-2,5*t,4,2+8*t,11,12*t,24,-12,17)
  fill('#fef1bf69',-7+8*t,-19,[6,-25,14,-17],16,-11,11*t,-6,-10,-10)
  fill('#fff2d654',-8+10*t,4,2+9*t,3,-4+12*t,10)
  line('#6c372936',1,-5+10*t,-14,9,-14)
  line('#8749354f',1.3,7*t-3,10,9*t-6,15)
  oval(complexion,-16+6*t,4,4.7,7,-.32)
  line(shade,1.5,-18+6*t,3,[-14+6*t,-1,-15+6*t,8])
}

function features(b,t,complexion,glasses){
  const {fill,line,oval,random}=b,nose=15*t,lip=12*t,l=13+2*random()
  oval('#ba4c3b4d',nose-8,7,6,3,-.24)
  for(const side of [-1,1]){
    if(t>.79&&side===1)continue
    eye(b,nose+side*(8-side*t*3),1-side*t*.4,glasses)
  }
  fill(tone(complexion,-.18),nose-2,-2,[nose+1+2*t,2,nose+2+6*t,7],
    [nose+2,11,nose-4,9],nose-3,7)
  line('#fff0cebd',1.7,nose,-3,nose+1+5*t,7)
  oval('#683628',nose-2,9,1.5,.9)
  oval('#ffe6b7',nose+4*t,7,1.5,1.15)
  const corner=l+3*random()-2
  line(ruby,2.1,lip-6,corner,[lip,l+2,lip+6,l-.6])
  line('#571d20',.9,lip-5,corner,lip+5,l)
  line('#fff2d584',1.5,lip-3,20,lip+3,19)
}

function eye({oval,line,c,random},x,scale,glasses){
  c.save();c.translate(x,0);c.scale(scale,1)
  oval('#69373072',0,-2,6,4)
  line('#452723',1.7,-5,-3-random()*2,[-2,-8,4,-4])
  oval('#f3d9bd',0,0,4,1.5)
  oval('#2a2320',.7,0,1.8,1.75)
  line('#311c20',1,-4,0,[0,-3,4,0])
  line('#843b2866',.9,-4,2,[0,4,3,2])
  oval('#fffbee',1,-.4,.62,.62)
  if(glasses){
    line('#392d2b',1.3,-7,-2,[0,-4,6,-2],[6,7,0,6],[-7,6,-7,-2])
    line('#fff6deab',1,-5,2,-2,-1)
    line('#352321',1,-10,-2,-7,-2)
  }
  c.restore()
}

function coiffure({fill,grad,line,oval,random},hair,style,drop){
  const dark=tone(hair,-.42),sun=tone(hair,.38),sweep=grad(-19,4,12,-26,dark,hair,sun,hair)
  if(style==='bald'){
    fill(sweep,-18,2,[-25,-15,-9,-20],-13,-15,-14,0)
    line(sun,2,-18,-6,-16,-13)
    return
  }
  fill(sweep,-16,drop,[-32,-22,-9,-28],[19,-37,21,-10],12,-20,[7,-14,-8,-15],-14,0)
  if(drop)fill(sweep,-9,-17,[-23,-4,-12,drop-4],-21,drop+4,[-31,-8,-16,-21])
  if(style==='short')fill(dark,-20,-7,-11,-13,-13,4,-17,-1)
  for(let i=0;i<6;i++){
    const x=-19+i*5.7,y=-20-Math.sin(i*.62)*6+3*random()
    if(style==='curls')oval(sweep,x,y,6,5)
    line(i%2?dark:sun,1+random(),x-3,y+4,[x+2,y-3,x+8,y])
  }
  if(drop)line(sun,2,-20,-17,[-27,8,-17,drop])
}

function whiskers({fill,grad,line},x,beard,hair){
  const light=tone(hair,.52),dark=tone(hair,-.46)
  if(beard>1){
    fill(grad(-13,15,12,24,dark,hair,light,hair),-15,5,-4,18,x+7,17,17,10,
      [17,22,x+3,beard],[-14,beard-6,-15,5])
    line(light,1.6,-7,19,x,beard-6)
  }
  fill(grad(x-5,10,x+6,18,light,hair,dark),x-11,19,[x-7,7,x+2,11],[x+10,9,x+11,17],x+1,13)
}

function hand({c,fill,line,oval,grad},x,y,angle,complexion=skin){
  c.save();c.translate(x,y);c.rotate(angle)
  fill(grad(0,-8,3,7,ivory,complexion,'#844532'),-4,-6,9,-7,22,-4,23,1,16,5,7,7,-4,6)
  oval(complexion,8,-6,8,2.7,-.47)
  for(const v of [-3,0,3])line('#75372d99',.95,10,v,20,v-.5)
  line('#ffe4bb',1.2,3,-5,13,-9)
  c.restore()
}

function sleeve(b,color,side,[ex,ey,x,y,angle],complexion){
  const {grad,line,oval,fill}=b,s=side*33
  const cloth=grad(s-side*10,54,ex+side*13,ey,color,tone(color,-.42),color,tone(color,-.57))
  line('#17102172',28,s,49,ex,ey,x,y)
  line(cloth,25,s,49,ex,ey,x,y)
  line('#ffe9b521',5,s-3,45,[ex-8,ey-14,ex,ey],x-1,y-6)
  line('#17132840',3,s+2,61,[ex+8,ey+8,x,y])
  fill('#14132a49',ex-11,ey-9,ex+9,ey-5,ex-4,ey,ex+7,ey+4,ex-10,ey+4)
  line('#ffefcf38',2,ex-7,ey-6,ex+5,ey+3)
  oval('#fff1d2b0',x,y,4,9,angle)
  hand(b,x+Math.cos(angle)*2,y+Math.sin(angle)*2,angle,complexion)
}

function trousers({fill,line,oval,grad,random},color,stride,shoes){
  for(const side of [1,-1]){
    const x=side*stride,y=337+random()*11,k=x*.74+random()*10
    const fabric=grad(k-22,140,k+18,149,tone(color,-.58),color,tone(color,.12),tone(color,-.28))
    const toe=x+side*(shoes?15:9)
    oval(shoes?'#28232b':ink,toe,y+6,21,8,side*.18)
    line(shoes?ivory:'#bbb1a479',shoes?4:1.6,toe-side*18,y+9,toe+side*17,y+14)
    fill(fabric,side*40,132,side*46,186,k+side*18,240,[x+side*18,290,x+side*20,y-5],
      [x+side*14,y+3,x-side*14,y],k-side*16,239,-side*10,164)
    fill('#e0ecff14',side*21,174,k-4,226,k+8,236,k-8,231,x-6,y-11,k-12,236)
    fill('#1109173d',x+14,y-58,x+9,y-22,x-10,y-19,x+12,y-11,x+10,y-16,x+18,y-19)
    line('#eee7e31c',3,side*22,168,[k-7,222,x-6,y-9])
    line('#100c155a',3,k+9,233,k-8,247,x+4,y-8)
  }
}

function frock({fill,line,grad},color,seated){
  const hem=seated?335:320,flare=seated?128:49
  fill(grad(-43,160,79,180,tone(color,-.52),color,tone(color,.23),color,tone(color,-.55)),
    -38,121,34,120,[39,157,flare*.76,186],[flare,227,flare,hem],
    [0,hem+12,-63,hem-4],[-44,259,-48,193],[-51,151,-38,121])
  for(let i=-2;i<4;i++){
    const x=i*13
    line(i%2?'#0c0a2179':'#fff4c937',3+i%2,x,137,
      [x-22,170,x+flare*.27,198],[x+flare*.6,239,x*1.6+flare*.37,hem-5])
  }
}

function jacket({fill,grad,line,oval},color,turn,female){
  const dark=tone(color,-.47),lit=tone(color,female?.32:.16)
  const front=turn*19,hem=female?160:201
  fill(grad(-42,57,51,87,dark,lit,color,dark),-14,24,[-49,29,-46,53],
    [-46,91,-37,119],-47,hem,[-8,hem+2,front,hem-20],[22,hem,44,hem-5],
    38,127,[48,75,43,44],[38,31,13,24])
  fill(female?grad(0,20,0,58,'#875447',skin,'#f3c59b'):'#eee9dc',-16,15,12,16,18,32,front,female?49:66,-17,32)
  if(!female){
    fill(ink,-8+front*.65,32,9+front*.65,32,front*.8+3,42,front+4,65,front-3,77,front*.8-2,41)
    line(ivory,2,-14,23,front*.65,32,15,24)
  }
  for(const side of [-1,1]){
    fill(grad(side*17,29,front,105,lit,color,dark),side*15,23,side*31,41,side*23,44,side*32,50,front,111)
    line('#ffe7c32d',1.5,side*16,25,side*30,40,side*22,44,side*30,50,front,103)
    line('#150f273f',3,side*34,70,side*30,112,side*35,hem-10)
  }
  for(let y=97;y<hem-20;y+=25)oval(female?'#e7c882':'#100e14',front+2,y,2,2.5)
}

// Draw the figure from back to front so hands can rest on a table, cross
// lapels or disappear behind the person standing in front.
function figure(b,x,y,scale,p){
  const {c,oval}=b
  c.save();c.translate(x,y);c.scale(scale,scale)
  if(p.legs==='seat'||p.legs==='skirt')frock(b,p.lower,p.legs==='seat')
  if(p.legs==='trousers')trousers(b,p.lower,p.stride,p.shoes)
  jacket(b,p.coat,p.turn,p.female)
  if(p.trim)p.trim(b,p)
  if(p.left)sleeve(b,p.coat,-1,p.left,p.complexion)
  if(p.right)sleeve(b,p.coat,1,p.right,p.complexion)
  if(p.badge)oval(ivory,-22,50,4,3)
  head(b,p)
  c.restore()
}

const grey='#9b9182',silver='#dcd4c7',umber='#543728',ebony='#261d23'
const downL=[-43,103,-42,163,1.56],downR=[43,108,42,164,1.4]
const button=[-46,103,-6,119,-.4],lap=[44,112,10,120,3.2]
const explain=[-53,104,-55,67,-1.9],chin=[47,97,22,32,-2.14]
const foldL=[-42,101,15,99,-.29],foldR=[45,111,-17,105,3.39]
const suits=['#272731','#1e1e27','#343238','#21212a','#1a1b22']

function man(b,x,y,scale,turn,hair,beard,pose={}){
  const coat=pose.coat??suits[Math.floor(b.random()*suits.length)]
  const standing=pose.legs==='trousers'
  figure(b,x,y,scale,{
    turn,hair,beard,coat,lower:coat,style:'bald',tilt:b.random()*.22-.1,
    stride:24,complexion:'#c18c67',left:standing?downL:null,right:standing?downR:null,...pose,
  })
}

function fanlight({rect,oval,line,grad,fill}){
  oval('#554845',726,159,137,123)
  oval('#211d20',726,155,100,92)
  for(let i=1;i<6;i++){
    const a=i*Math.PI/6
    line('#5c4e46',5,723,161,726+100*Math.cos(a),154-89*Math.sin(a))
  }
  oval('#5c4e46',726,158,45,38);oval('#272125',726,158,39,33)
  rect('#51433d',589,157,275,296)
  rect(grad(655,184,738,350,'#493935','#796455','#302226'),617,182,214,278)
  fill('#8e7c6966',606,189,712,174,714,384,600,390)
  line('#231a2099',5,719,178,719,330)
  for(const x of [636,750])line('#aa988357',3,x,294,x,207,x+56,202,x+55,305)
}

function meetingRoom(b){
  const {rect,grad,fill,line,oval}=b
  rect(grad(0,0,30,587,'#1c191c','#30292a','#4e4038','#15151d'),0,0,1200,700)
  rect(grad(0,0,225,12,'#c7bab0','#58515a','#29262b','#756b61','#211d21'),0,0,252,455)
  fill('#e5dfc842',134,0,194,26,183,390,115,390)
  for(const y of [6,21,29,36])line('#ac998824',4,192,y,1200,y+6)
  fanlight(b)
  for(const x of [339,959]){
    rect('#46352b',x,170,140,188);rect('#1a181b',x+11,180,118,167)
    line('#c5a1654d',3,x+4,335,x+5,176,x+42,175,[x+65,143,x+88,175],x+134,175,x+134,292)
    oval('#52392966',x+70,222,16,23)
  }
  rect(grad(0,508,34,700,'#171318','#403437','#ab9184'),0,500,1200,200)
  oval('#1b101889',735,628,554,47)
  oval('#291c2599',211,607,279,45)
}

function redCloth({rect,fill,grad,line,oval}){
  for(const x of [174,420]){
    rect('#21161b',x-11,521,22,103)
    oval('#372c29',x,619,21,16)
    line('#b99c8666',3,x-16,614,x+15,614)
  }
  fill(grad(206,480,489,488,'#602723','#bd5037','#a64330','#7d3028','#42191d'),
    241,453,471,453,487,604,456,585,[302,574,206,580])
  fill('#7e2d23',177,471,322,438,542,432,473,475)
  fill('#e6cdaa',377,463,406,447,492,451,461,469)
  line('#e1b09c55',3,454,475,465,567)
  line('#4118207d',9,261,477,254,569)
}

function committeeTable(b){
  const {fill,line}=b
  man(b,300,362,.87,-.58,grey,1,{tilt:-.14})
  man(b,348,376,.86,.54,silver,31)
  man(b,452,383,.86,-.88,grey,33)
  man(b,241,373,.96,.93,silver,36)
  redCloth(b)
  fill('#796050',325,443,396,420,392,438,335,462)
  line(ivory,2,332,444,395,421)
  b.c.save();b.c.translate(241,373)
  sleeve(b,'#282630',1,[23,78,78,75,-.16])
  b.c.restore()
  fill('#1d1b25',463,486,524,482,551,619,482,607)
  man(b,483,366,1.02,.16,'#917458',65,{style:'short',left:[-57,96,-33,100,.07],glasses:true})
  fill('#222128',143,539,211,520,[273,509,250,577],230,630,197,624,189,571,151,581)
  line('#78707c77',4,218,532,239,547,215,614)
  man(b,202,392,1,.76,silver,34,{right:[46,60,28,37,-2.2],left:[-42,119,-18,120,-.3]})
  line('#15121b',17,210,629,243,640)
}

function delegates(b){
  const row=[
    [107,.9,grey,1],[134,-.25,umber,31],[186,-.55,'#875436',54],
    [218,.68,grey,0],[249,.17,ebony,1],[286,-.05,grey,0],[328,-.34,grey,1],
    [353,.54,umber,0],[394,-.92,umber,0],[448,.46,grey,1],
    [831,-.75,grey,34],[1022,.94,silver,0],[1051,-.28,silver,1],
    [1085,-.88,umber,1],[1127,-.23,grey,0],
  ]
  for(const [x,turn,hair,beard] of row){
    man(b,x,269+b.random()*42,.86,turn,hair,beard,{
      style:x%2?'short':'bald',legs:x>800?'trousers':null,glasses:x===1127,
    })
  }
  const stand={legs:'trousers'}
  man(b,84,271,1.06,.22,silver,1,{...stand,style:'short',right:[64,100,40,80,3.5]})
  man(b,33,276,1.1,.96,grey,1,{...stand,right:[46,117,72,109,-.1]})
  man(b,1160,306,.98,-.82,umber,0,stand)
  man(b,879,287,1.04,-.78,grey,0,{...stand,glasses:true,right:null,left:null})
  man(b,967,268,1.15,-.43,silver,38,{...stand,stride:16,tilt:.08,left:null,right:null})
}

function negotiations(b){
  meetingRoom(b)
  delegates(b)
  committeeTable(b)
  const legs='trousers'
  man(b,636,273,1.04,.42,umber,1,{legs,coat:'#39343a',stride:16,left:null,right:null})
  man(b,767,281,1.04,-.44,grey,1,{legs,style:'short',stride:18,right:null})
  man(b,579,276,1.11,.84,umber,1,{legs,style:'short',left:null,right:null})
  b.line('#22212c',27,541,332,524,407,549,435)
  b.line(ivory,6,545,441,554,429)
  man(b,716,307,1.01,-.87,umber,31,{legs,stride:29,left:null,right:null})
  b.fill('#30252a',693,444,749,424,770,477,711,500)
  b.line('#907f68',2,711,498,697,446,742,430)
  hand(b,756,474,2.88)
  b.rect(b.grad(0,321,0,680,'#190e1700','#0f0b183c','#10091256','#10091200'),0,321,1200,379)
}

const blonde='#e5b968',flax='#f3dfae',chestnut='#a1693c'
const marine='#113766',pine='#264132',rose='#cb3e44'
const clasp={left:button,right:lap},folded={left:foldL,right:foldR}
const listen={left:button,right:chin}

function woman(b,x,y,turn,hair,style,coat,pose={}){
  figure(b,x,y,pose.scale??1,{
    female:true,turn,hair,style,coat,lower:coat,tilt:b.random()*.32-.16,
    stride:26,legs:'skirt',left:downL,right:downR,...pose,
  })
}

function stripes({line}){
  for(let i=0;i<20;i++){
    const y=47+5.4*i
    line('#f7f5de',2.4,-32,y,[2,y+5,35,y-2])
  }
}

function diamonds({line,fill}){
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=-29+16*i,y=50+j*25+6*(i%2)
    fill('#e7d468',x,y,x+7,y+6,x+2,y+21,x-6,y+14)
    line(ink,1.5,x-6,y+15,x+1,y,x+7,y+6,x+1,y+21)
    line(ivory,2,x-3,y+12,x+1,y+3)
  }
}

function ruffle({fill,line}){
  fill('#f4f4ed',-17,21,17,23,11,45,24,94,5,87,-8,55)
  for(let i=0;i<4;i++)line('#787fa1',2,1+i*3,40+i*12,12+i*3,47+i*12)
}

function piping({line,oval}){
  line(ivory,2,-15,28,-35,70,-17,116,2,128,22,92,16,30)
  line(ivory,1.6,-40,137,-19,141,-15,120,-32,121)
  oval('#d6ba70',-22,53,6,3,-.67)
}

function backRow(b){
  woman(b,104,151,.56,silver,'curls','#a2271c',{glasses:true,left:[-42,89,-8,77,-.5],right:[41,88,32,126,.64]})
  woman(b,197,161,.28,flax,'bob','#492425',{glasses:true,left:explain,right:[36,90,6,55,-2.36]})
  woman(b,280,163,-.91,blonde,'curls','#185786',{lower:'#f2cf45',left:[-29,86,-20,42,-1.47],right:foldR,trim:ruffle})
  woman(b,381,148,.94,blonde,'long','#e7e9ed',{lower:ink,left:[-65,84,-27,99,.13],right:[41,76,71,35,-.67]})
  woman(b,483,143,-.63,grey,'short','#572536',{glasses:true,left:explain,right:[53,75,31,57,-2.74],badge:true})
  woman(b,579,156,-.85,silver,'bob','#346881',{right:[52,87,28,76,-2.3],trim:piping})
  woman(b,687,148,.9,ebony,'short','#b82720',{...listen,lower:ink})
  woman(b,775,146,-.12,chestnut,'long','#846447',{...folded,glasses:true,lower:'#412848'})
  woman(b,883,144,-.68,blonde,'long',marine,{...folded,trim:ruffle})
  woman(b,975,149,-.93,umber,'bun','#293637',{glasses:true,left:explain,right:[34,106,-26,107,3.54]})
  woman(b,1035,214,-.18,chestnut,'short','#e8d9be',{...folded,glasses:true,trim:piping,scale:.92})
  woman(b,1121,217,-.85,umber,'short','#bd4e17',{...listen,lower:'#7a2314'})
}

function salon({rect,grad,fill,line,oval,random}){
  rect(grad(0,0,10,285,'#346066','#6da3a0','#549498','#336974'),0,0,1200,750)
  for(let i=0;i<340;i++){
    const x=random()*1200,y=random()**2*155
    oval(i%2?'#f5e1a815':'#19364710',x,y,5+random()*54,3+random()*13,random()-.6)
  }
  fill(grad(0,160,20,512,'#2c1f1b','#4a3228','#291e1f'),0,262,1200,165,1200,555,0,555)
  line('#c4ddcb',2,0,266,1200,169)
  for(let x=14;x<1200;x+=114)line('#bfbb9b',1.2,x,268-x*.08,x,533)
  fill('#d0e6cd',0,536,1200,375,1200,750,0,750)
  for(let i=0;i<10;i++){
    const x=i*150-120,y=608+random()*125,lean=20+random()*86
    for(const [w,color] of [[85,'#e6dcb6'],[54,'#316978'],[48,'#92c4b8'],[16,'#985d53'],[11,'#ccad94']]){
      line(color,w,x,480,[x+lean,y+99,x+125,y],[x+178,y-lean,x+155,500])
    }
  }
}

function table({oval,rect,line,fill,grad,c},x,y,r){
  c.save();c.translate(x,y);c.scale(r/186,r/186)
  fill('#3e241e',-60,6,56,6,39,110,[86,105,126,180],-134,180,[-107,124,-43,111])
  line('#b0d7d1',1.4,-28,31,-28,86,-38,97,37,97,25,84,25,33)
  rect('#2b1818',-76,96,152,5)
  oval('#311e1c',0,16,188,38);oval('#b4dfcf',0,2,189,39)
  oval(grad(-168,-22,157,49,'#346078','#abd0aa','#efd898','#679398','#2b6982'),0,-1,187,39)
  fill('#f9e3a8',-83,-34,24,3,118,-30,[121,-1,168,15],[122,32,82,33],-19,9,-65,36,-130,26)
  fill('#f3f5e2',-21,0,99,31,20,37)
  c.restore()
}

function sunVase({c,fill,line,grad,oval},x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  const blue=grad(0,-75,0,0,'#83bfd0','#4599b4','#2e799d','#183e68','#628656')
  fill(blue,-18,0,[-54,-51,-20,-62],-21,-73,21,-73,19,-62,[55,-47,17,0])
  line('#f2e3bf',2,-18,0,[-54,-51,-20,-62],-21,-73,21,-73,19,-62,[55,-47,17,0],-18,0)
  oval('#69b0b9',0,-73,20,4)
  oval(grad(-13,-49,17,-32,'#ef7a2c','#f7a622','#ffcd24'),0,-44,17,17)
  line('#ddd09c',2,-25,-14,23,-12)
  line('#d6672b',3,-16,-4,17,-4)
  c.restore()
}

function middleRow(b){
  woman(b,421,253,.92,umber,'bun','#386581',{...clasp,badge:true})
  woman(b,345,283,.32,ebony,'bob','#a4583b',{left:[-38,91,20,64,-.25],lower:'#454177',legs:'trousers',shoes:true,stride:16,scale:.91})
  woman(b,515,251,-.8,blonde,'bun','#278367',{...clasp,lower:pine})
  woman(b,632,303,.92,grey,'bun','#e7eaec',{...listen,lower:'#2d303a',trim:({fill})=>fill('#436781',-21,39,11,45,29,133,-29,139)})
  woman(b,723,306,.1,silver,'bob','#3073aa',{...listen,glasses:true,lower:marine})
  woman(b,801,301,-.36,ebony,'short','#cd9b17',{left:[-32,109,-23,151,1.53],trim:piping})
  woman(b,918,295,-.87,'#826634','curls','#b59724',{...clasp,trim:diamonds})
  woman(b,996,299,-.98,ebony,'short','#757486',{left:[-32,83,-50,45,-1.85],trim:fleckedSilk,lower:ink,scale:.9})
  woman(b,1069,335,-.55,grey,'curls','#142f2b',{trim:stripes,tilt:-.24})
}

function skirtAndStockings(b){
  const {grad,fill,line,oval}=b
  for(const s of [-1,1]){
    const x=83+s*10,y=s<0?684:710
    fill(grad(x-12,0,x+12,0,'#49302a','#ac855e','#56322e'),x-14,588,x+12,588,
      [x+17,606,x+5,y],x-6,y,[x-15,635,x-14,588])
    oval('#201822',x+2,y,9,17,-.37)
  }
  fill(grad(19,500,118,508,'#17192e','#474661','#22202f','#171827'),
    44,478,123,478,130,570,[159,623,35,612],[4,606,44,478])
  line('#9391be',3,63,492,[57,582,32,596])
  line('#99a4b7',5,104,490,[131,569,86,607])
}

function fleckedSilk({line,oval}){
  for(let i=0;i<36;i++){
    const x=(i*41)%63-32,y=(i*37)%95+52
    oval('#f5ededcc',x,y,4,2.4,i)
    line('#393442',1.8,x,y,x+1,y+4)
  }
}

function standingWomen(b){
  const legs='trousers'
  woman(b,169,308,-.3,flax,'bob','#134c98',{legs,trim:ruffle,stride:34})
  woman(b,84,332,.69,chestnut,'curls','#153733',{trim:stripes,glasses:true,legs:null})
  skirtAndStockings(b)
  woman(b,272,316,.42,ebony,'bob','#34513c',{...folded,legs,lower:'#8ca88b',trim:piping})
  woman(b,429,314,-.75,blonde,'bun',rose,{...clasp,legs,lower:'#15204b',stride:39,scale:1.04})
  woman(b,562,351,.12,grey,'bob','#382721',{glasses:true,lower:'#35361b',trim:ruffle,right:[39,104,45,138,.4]})
  for(const x of [540,585]){
    b.line('#c69468',14,x,670,x,689)
    b.oval('#38251e',x,693,13,16,-.25)
    b.oval('#b7b36f',x,684,9,4)
  }
}

function conversation(b){
  salon(b)
  backRow(b)
  table(b,95,307,166);sunVase(b,55,300,.84)
  table(b,811,279,158);sunVase(b,838,277,.74)
  middleRow(b)
  standingWomen(b)
  const legs='seat'
  woman(b,771,426,.31,chestnut,'short','#44221e',{...clasp,legs,lower:pine,trim:piping})
  woman(b,964,433,-.28,grey,'bun','#21202b',{left:[-53,95,-32,128,2.7],legs,trim:ruffle})
  table(b,884,580,198);sunVase(b,883,579,1.04)
  b.line('#44221e',19,806,525,798,550)
  b.line('#21202b',22,920,502,920,540,949,565)
  hand(b,949,565,2.97);hand(b,798,549,3.01)
  woman(b,677,453,.46,'#786140','curls','#115469',{legs,glasses:true,left:[-33,94,46,129,-.14],right:[43,93,85,101,.26]})
  b.c.save();b.c.translate(1200,0);b.c.scale(-1,1)
  woman(b,97,451,.72,umber,'bun',pine,{legs,left:button,right:[42,97,54,130,1.13]})
  b.c.restore()
}

// Nielsen's 1954 commission: twelve around a green table, with a much
// higher key than the Vedel and a single study sheet linking the two groups.
function commission(b){
  const {grad,rect,line,fill}=b
  rect(grad(0,0,10,480,'#e1c4a4','#f2dabe','#867669'),0,0,800,480)
  for(const x of [88,390,701])line('#67463f42',3,x,0,x,293)
  const coat='#4d4650',blue='#464961'
  man(b,193,65,1.08,.94,grey,0,{coat,tilt:-.14})
  man(b,299,69,1.05,.34,umber,0,{coat:blue,style:'short',left:button})
  man(b,562,56,1.08,-.9,grey,0,{coat})
  man(b,500,78,1.08,-.45,umber,0,{coat:blue,left:explain})
  man(b,639,113,1.12,-.36,umber,0,{coat,style:'short',tilt:-.26})
  man(b,383,163,1.25,-.41,grey,0,{coat:blue,right:lap,tilt:-.2})
  man(b,174,184,1.12,.53,grey,0,{coat:'#625866',left:explain})
  man(b,275,191,1.16,.83,silver,0,{coat:'#655864',glasses:true})
  fill(grad(272,300,323,476,'#7f8468','#465541','#293837'),178,326,500,295,673,324,661,480,127,480)
  fill('#fbebd9',353,324,412,322,449,348,391,364)
  line(blue,24,423,223,445,269,488,225)
  line(blue,26,336,222,333,281,377,296)
  fill('#d2bda3',391,307,475,206,498,224,416,305)
  hand(b,377,296,.52);hand(b,492,227,-2.62)
  man(b,69,91,1.37,.93,silver,0,{legs:'trousers',coat:'#54454a',left:[-46,109,-36,159,.47]})
  man(b,739,108,1.36,-.59,grey,0,{legs:'trousers',style:'short',coat:'#493d40',right:[49,110,24,151,3.54]})
  seatedMen(b)
}

function seatedMen(b){
  const {fill,line}=b
  for(const x of [53,631]){
    line('#683c33',16,x-44,307,x+42,320,x+14,484)
    line('#8d5342',11,x+3,315,x-30,473)
    line('#663b36',12,x-41,394,x+27,413)
  }
  fill('#3b3544',155,393,277,348,398,478,159,500)
  fill('#50485a',438,480,544,320,654,399,596,533)
  man(b,219,239,1.21,.39,silver,0,{coat:'#3b3948',glasses:true,left:[-53,103,-17,134,.37],right:chin,tilt:-.13})
  man(b,541,193,1.15,.22,grey,0,{coat:'#494658',left:[-48,86,-66,129,1.39],right:[50,91,44,142,1.75]})
  fill('#913b32',539,233,548,233,554,299,543,288)
  fill('#332f3b',463,479,489,403,536,373,510,427,531,480)
  line('#c5a89788',3,535,375,483,437,506,472)
  fill('#231f2b',228,428,317,446,350,480,306,480)
  line('#bbb3bc55',3,285,416,330,447)
}

function arches({grad,rect,oval,line}){
  for(let i=4;i>=0;i--){
    const scale=.735**i,x=527-419*scale,r=55*scale,y=309-228*scale
    rect('#77492f',x-r-33*scale,0,(r+34*scale)*2,365)
    oval('#eec385',x,y,r,121*scale)
    rect(grad(x-r,y,x+r,y,'#b67e50','#fff0b8','#efcb8b'),x-r,y,r*2,344-y)
    line('#efd19d',8*scale,x-r-9*scale,y,[x,y-260*scale,x+r+8*scale,y])
    rect('#ffe1a3',x-r-8*scale,y,2*r+16*scale,14*scale)
    line('#563421',6*scale,x-r-15*scale,y,x-r-15*scale,363)
  }
}

function chandeliers({line,oval},x,y,r){
  for(let i=-1;i<=1;i++)line('#4c291e',2,x+i*11,0,x+i*r*.85,y)
  oval('#694228',x,y,r,11)
  for(let i=-10;i<=10;i++)line('#eed7a9',2,x+i*r/11,y-6,x+i*r/11,y+22)
  line('#a46934',5,x-r,y,x+r,y)
}

function galleryCrowd({random,oval,fill,line},x,y,n,gap){
  for(let i=0;i<n;i++){
    const u=x+i*gap,v=y+14*random(),s=gap*.41
    fill(i%9?'#362728':'#863a28',u-s*1.6,v+4*s,u-s,v+s,u+s,v+s,u+s*1.6,v+4*s)
    oval('#4b3023',u,v,s,s*1.33)
    oval(i%3?'#d18b53':'#f1bc86',u-1,v+1,s*.69,s)
    line('#f3d9bd',2,u-s,v+s,u,v+2*s)
  }
}

// A sketch after Hansen's composition: receding window arches, gallery,
// central empty chair and the blue sash against the delegates' black coats.
function assembly(b){
  const {grad,rect,line}=b
  rect(grad(670,0,540,650,'#967056','#d8b484','#6b4631'),0,0,960,645)
  arches(b)
  rect('#50312a',537,135,423,97)
  galleryCrowd(b,550,187,23,18)
  rect('#96382a',537,211,423,17)
  for(const x of [629,816]){
    rect('#bd906c',x,120,33,185);rect('#f3cf96',x-6,124,44,10)
  }
  chandeliers(b,559,130,91);chandeliers(b,720,218,49)
  for(let j=0;j<3;j++)galleryCrowd(b,458-j*40,269+23*j,33+j*3,16)
  galleryCrowd(b,8,309,20,22)
  rect(grad(0,423,0,640,'#573723','#ae7f51'),0,414,960,238)
  for(let i=-12;i<9;i++){
    const x=665+i*56
    line('#332725',6,595+i*22,413,x,650)
    line('#d9b879',3,600+i*22,413,x+10,650)
  }
  rect('#3d4833',0,424,960,19);rect('#6f3823',0,441,960,65)
  assemblyFloor(b)
}

function assemblyFloor(b){
  const {line,fill}=b
  for(const [x,coat] of [[37,ink],[229,'#8e2921'],[303,ink],[353,'#29222b'],[711,'#64251e'],[756,'#882a21'],[900,'#362628']]){
    man(b,x,318,.69,x<500?.54:-.52,grey,0,{legs:'trousers',coat})
  }
  man(b,454,380,.55,.3,grey,0,{coat:'#742523'})
  for(const x of [412,474])line('#59291d',10,x,453,x+12,534,x,579)
  line('#672f1c',14,411,455,474,455);line('#441d18',15,419,523,484,523)
  const front={legs:'trousers',coat:'#20191e'}
  man(b,405,318,.73,.96,umber,0,{...front,style:'short',right:[28,118,36,176,1.6]})
  man(b,531,327,.74,-.54,silver,0,front)
  line('#667e97',14,559,351,507,421)
  fill('#e0cb9c',468,450,501,441,511,490,483,499)
  man(b,644,325,.85,.27,grey,0,{...front,stride:18})
  man(b,807,330,.86,-.57,umber,0,{...front,style:'short',left:[-51,110,-83,130,3]})
  man(b,90,332,.8,.93,silver,0,{...front,right:[42,133,67,87,-1.7]})
  man(b,184,319,.86,-.73,umber,0,{...front,style:'short',left:explain})
}

function monrad(b){
  const {rect,grad,fill}=b
  rect(grad(0,80,330,60,'#2c2026','#583a30','#1f1316'),0,0,360,470)
  man(b,192,132,2.88,-.12,ebony,0,{coat:'#161724',style:'short',tilt:-.04,complexion:'#d39564'})
  rect('#312626',0,431,360,44)
  fill('#e4d8c3',109,439,180,434,236,460,151,465)
  b.c.save();b.c.translate(84,401);b.c.scale(2.6,2.6)
  hand(b,0,5,2.87);hand(b,16,-7,2.8)
  b.c.restore()
}

function lehmann(b){
  const {rect,grad,fill,line}=b
  rect(grad(25,0,310,149,'#2a1812','#543423','#291617'),0,0,360,470)
  man(b,174,154,3.17,-.55,'#39211b',30,{style:'curls',coat:'#1b1721',tilt:.1})
  fill('#f7debd',102,235,147,257,235,230,217,264,156,277,117,287)
  line('#281d1d',22,123,271,156,263,211,272)
}