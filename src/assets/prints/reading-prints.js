import * as T from 'three'
import {texturedTriangles} from '../../render/mesh-surface.js'

// Original newsprint studies after the themes and page proportions in the
// 2017 Læseværelserne installation (Holgaard Arkitekter / Ulrik Heltoft).
// Type, illustrations and numerical series are illustrative, not transcripts.
const sheets={
  radio:[0,0,448,640,radio],
  airship:[448,0,448,640,airship],
  ice:[896,0,448,640,ice],
  columns:[0,640,336,480,columns],
  markets:[336,640,336,480,markets],
  culture:[672,640,336,480,culture],
  grid:[1008,640,336,480,grid]
}
const atlasWidth=1344,atlasHeight=1120
const paper='#f1eee8',ink='#252528',grey='#686867',light='#d1d0cc'
const serif='Georgia,"Liberation Serif",serif',sans='Arial,"Liberation Sans",sans-serif',bold='900'
const turn=Math.PI*2

// x,y,z is the centre on the finished plaster surface in hall coordinates.
// Batch the printed faces together. The narrow returns are the white board
// itself; the contact shade stretches the existing radial falloff at its core.
export function buildReadingPrints(geometry,{white},layout){
  const {obj,box,paint}=geometry
  if(!layout.length)return
  const map=paint(atlasWidth,atlasHeight,c=>{
    rect(c,paper,0,0,atlasWidth,atlasHeight)
    const type=typeset(c)
    for(const subject of new Set(layout.map(p=>p.subject))){
      const [x,y,w,h,draw]=sheets[subject]
      c.save()
      c.translate(x+4,y+4)
      c.scale((w-8)/448,(h-8)/640)
      draw(c,type)
      c.restore()
    }
  })
  map.anisotropy=4
  const front=mesh()
  for(const p of layout){
    const {x,y,z,rotation:r,width:w,height:h}=p
    const [u,v,a,b]=sheets[p.subject]
    box(white,x+.032*Math.sin(r),y,z+.032*Math.cos(r),w,h,.05,r)
    panel(front,p,.06,[-w/2,w/2],[-h/2,h/2],
      [(u+4)/atlasWidth,(u+a-4)/atlasWidth],[1-(v+b-4)/atlasHeight,1-(v+4)/atlasHeight])
  }
  obj(texturedTriangles(...front),new T.MeshStandardMaterial({map}),0,0,0,1,1,1)
  frameShadows(geometry,layout)
}

export function frameShadows({obj,shade},layout){
  const shadow=mesh()
  for(const p of layout){
    const {width:w,height:h}=p
    panel(shadow,p,.004,[-w/2-.078,-w/2+.033,w/2-.033,w/2+.078],
      [-h/2-.11,-h/2+.018,h/2-.064,h/2+.042],[0,.5,.5,1],[0,.5,.5,1])
  }
  obj(texturedTriangles(...shadow),shade,0,0,0,1,1,1)
}

function mesh(){
  return [[],[],[]]
}

function panel([points,uv,indices],{x,y,z,rotation:r},offset,xs,ys,us,vs){
  const s=Math.sin(r),c=Math.cos(r),n=xs.length
  for(let j=0;j<ys.length;j++)for(let i=0;i<n;i++){
    const k=points.length/3
    points.push(x+xs[i]*c+offset*s,y+ys[j],z-xs[i]*s+offset*c)
    uv.push(us[i],vs[j])
    if(i&&j)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
  }
}

function random(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647
}

function rect(c,color,x,y,w,h){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

function oval(c,color,x,y,w,h,angle=0){
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,turn)
  c.fillStyle=color
  c.fill()
}

function shape(c,color,d){
  c.fillStyle=color
  c.fill(new Path2D(d))
}

function pen(c,color,width,d){
  c.strokeStyle=color
  c.lineWidth=width
  c.stroke(new Path2D(d))
}

function wash(c,x,y,u,v,...tones){
  const g=c.createLinearGradient(x,y,u,v)
  tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone))
  return g
}

function grain(c,x,y,w,h,count){
  const rand=random(1967)
  for(const color of ['#ffffff42','#15151a33']){
    c.fillStyle=color
    for(let i=0;i<count/2;i++)c.fillRect(x+w*rand(),y+h*rand(),.5+rand()*1.8,rand()*2)
  }
}

// Fit display types by their actual advance. Keep the tall, condensed news
// mastheads and the broad grotesque headings distinct even with fallback fonts.
function title(c,text,x,y,w,size,font=serif,color=ink,weight=bold){
  c.save()
  c.font=`${weight} ${size}px ${font}`
  c.translate(x,y)
  c.scale(w/c.measureText(text).width,1)
  c.fillStyle=color
  c.fillText(text,0,0)
  c.restore()
}

const story='Efter regnen lå gaderne blanke. I gårdene blev der åbnet vinduer ud til den første sol. '+
  'En lille flok blev stående ved hegnet langs havnen for at se de sidste både komme ind. '+
  'Fra broen kunne man se tårnene og langt mod nord en stribe blå himmel over sundet. '+
  'På kajen blev dagens aviser bragt om bord. Om få timer ville bladene ligge hos læserne på den anden side. '

// Set small type once on a temporary strip, then compose columns from runs
// of lines. This saves shaping thousands of strings at texture creation.
function typeset(context){
  const strip=document.createElement('canvas')
  strip.width=180
  strip.height=320
  const t=strip.getContext('2d')
  t.font=`7px ${serif}`
  for(let i=0;i<40;i++){
    const start=i*53%story.length
    t.fillStyle=i%11?'#39393b':ink
    t.fillText((story+story).slice(start,start+64),0,i*8+6,180)
  }
  const type=context.createPattern(strip,'repeat')
  return function column(c,x,y,w,h,leading=4.5){
    const rand=random(31*x+17*y+1)
    const left=Math.floor(rand()*180),top=Math.floor(rand()*40)*8
    c.save()
    c.translate(x,y)
    c.scale(leading/8,leading/8)
    c.translate(-left,-top)
    rect(c,type,left,top,w*8/leading,Math.floor(h/leading)*8)
    c.restore()
    for(let i=3;i<Math.floor(h/leading);i+=4+Math.floor(rand()*9))
      rect(c,paper,x+w,y+i*leading,-rand()*w*.36,leading)
  }
}

function radio(c,column){
  rect(c,ink,27,24,404,15)
  title(c,'NYT  I  BILLEDER',173,35,111,12,sans,paper)
  title(c,'LF',46,44,32,31,serif,grey)
  title(c,'Mandag den 15. marts',361,20,69,6)
  telescope(c)
  title(c,'Det andet',312,75,120,25,sans)
  title(c,'vindue',325,101,94,25,sans)
  column(c,313,110,117,99,4.7)
  pen(c,grey,.8,'M314 217h116v39H314Z')
  oval(c,grey,332,236,10,10)
  oval(c,paper,336,233,10,10)
  title(c,'VEJRUDSIGTEN',350,229,68,7)
  column(c,350,232,72,19)
  receiver(c)
  title(c,'RADIOBØLGER FRA RUMMET',35,388,98,6)
  column(c,137,383,166,6)
  column(c,35,389,268,22)
  column(c,313,399,117,12)
  for(let i=0;i<3;i++){
    const x=35+i*133
    sky(c,x,i)
    title(c,['SOLEN','EN NY STJERNE','MÆLKEVEJEN'][i],x,556,58,6)
    column(c,x,559,71,61,4.6)
    graph(c,x+76,556,50,53,17+i)
    title(c,'↑',x+97,614,9,16)
  }
  rect(c,grey,35,624,394,.8)
  title(c,'K Ø B E N H A V N    •    R E D A K T I O N E N    O G    T R Y K K E R I E T',101,631,264,5)
}

function telescope(c){
  c.save()
  c.beginPath()
  c.rect(34,56,273,322)
  c.clip()
  rect(c,wash(c,0,55,0,378,light,paper,'#bdbdbc'),34,56,273,322)
  for(let i=0;i<8;i++){
    const x=141+i*22
    oval(c,grey,x,371,22,14+i%3*9)
    oval(c,light,x+5,370,19,13+i%3*9)
  }
  pen(c,ink,6,'M158 377L181 233L217 378M151 315H218')
  pen(c,grey,1.4,'M157 375l51-48-40-29 26-28-18-15M208 365l-47-37 40-30-28-27 12-19')
  c.translate(172,170)
  c.rotate(.44)
  dish(c)
  c.restore()
  observer(c,62,378,-.91)
  observer(c,112,378,1)
  grain(c,34,56,272,321,2400)
}

function dish(c){
  // Foreshortened paraboloid: the feed stands above the focus and each
  // paired rib sweeps from the hub up to an elliptical lip.
  shape(c,grey,'M-151 0Q0 171 151 0Q0 93-151 0')
  for(let i=0;i<26;i++){
    const a=turn*i/26,x=151*Math.cos(a),y=55*Math.sin(a)
    const color=i<13?paper:ink
    pen(c,color,1,`M${x} ${y}Q${x*.64} ${78+y*.65} 0 83Q${x*.72} ${90+y*.66} ${x} ${y+5}`)
    pen(c,grey,.85,`M${x} ${y}l${151*Math.cos(a+.24)-x} ${55*Math.sin(a+.24)-y+6}`)
    for(let j=1;j<8;j++){
      const t=j/8
      const u=x*t*(1.28-.28*t),v=83*(1-t*t)+y*t*(1.3-.3*t)
      pen(c,color,.8,`M${u} ${v}l${x*.052+2} ${y*.064-t*8+3}`)
    }
  }
  for(const k of [1,.98,.84,.64,.42,.23]){
    c.beginPath()
    c.ellipse(0,83*(1-k*k),151*k,55*k,0,0,turn)
    c.lineWidth=1.1
    c.strokeStyle=k<.9?light:ink
    c.stroke()
  }
  pen(c,ink,1.1,'M-145 16L0 99L148 13M-125 33L0 109L131 35M-102 44L0-69L102 44')
  pen(c,ink,3,'M0 83V-77')
  rect(c,ink,-4,-74,8,13)
  oval(c,ink,0,55,12,5)
}

function observer(c,x,y,scale){
  c.save()
  c.translate(x,y)
  c.scale(scale,Math.abs(scale))
  shape(c,ink,'M-27 0L-23-127Q-20-140-8-142L-15-150Q-13-179 4-169L13-160L11-156L16-149L12-148L14-141Q32-138 29-112L34-50L25-48L22 0Z')
  shape(c,grey,'M-22-58L-13-119L-14-77L9-71L-10-69L-13-13L-16-67ZM17-132L25-97L23-55L19-108')
  shape(c,light,'M7-73L16-77L11-20Z')
  c.restore()
}

function receiver(c){
  rect(c,grey,313,264,117,132)
  for(let j=0;j<3;j++){
    rect(c,light,371,270+j*41,56,37)
    for(let i=0;i<3;i++){
      const x=381+i*18,y=284+j*41
      oval(c,ink,x,y,7,7)
      oval(c,light,x,y,4,4)
      pen(c,ink,2,`M${x} ${y}l4-6`)
      rect(c,grey,x-4,y+11,8,3)
    }
  }
  shape(c,ink,'M315 396V366L342 338L369 334L392 354L413 320L422 326L398 376L375 356L382 396')
  oval(c,ink,355,319,17,20,.42)
  oval(c,light,359,322,11,15,.41)
  shape(c,ink,'M345 319L348 301L374 312L357 310L356 324L363 325L355 327L353 317')
  shape(c,paper,'M346 343L365 340L365 379Z')
  pen(c,paper,6,'M330 285L414 321')
  oval(c,ink,331,285,8,18,-.34)
  grain(c,313,264,116,131,730)
}

function sky(c,x,i){
  const rand=random(997+i)
  rect(c,ink,x,417,129,127)
  c.save()
  c.translate(x+64,480)
  c.rotate([0,.27,-.67][i])
  const glow=c.createRadialGradient(0,0,0,0,0,61)
  glow.addColorStop(0,paper)
  glow.addColorStop(.58,'#eeeae8eb')
  glow.addColorStop(1,'#eeeae800')
  c.save()
  c.scale([1,.62,.34][i],.98)
  rect(c,glow,-62,-62,124,124)
  c.restore()
  for(let n=0;n<630;n++){
    const a=turn*rand(),r=13+rand()*46
    rect(c,n%3?'#ffffff82':'#10101464',Math.cos(a)*r*[1,.8,.42][i],Math.sin(a)*r,1+rand(),1+rand())
  }
  if(i===0)oval(c,'#373739',0,0,22,22)
  if(i===2)pen(c,ink,2,'M2-57Q-27 3-6 63')
  c.restore()
  grain(c,x,417,127,125,430)
}

function airship(c,column){
  rect(c,ink,10,7,3,625)
  title(c,'Dagens Nyheder.',76,47,275,47)
  title(c,'M O R G E N U D G A V E',171,64,96,6)
  title(c,'Kjøbenhavn  •  Torsdag',20,76,86,7)
  title(c,'Nr. 141',393,76,31,7)
  for(const y of [66,68,80,82])rect(c,ink,15,y,412,.8)
  for(const x of [83,152,221,290,359])rect(c,grey,x,x===359?263:83,.66,x===359?354:535)
  for(const [i,t] of ['Efterretninger','Silkehuset','Fra Rigsdagen'].entries())
    title(c,t,21+i*69,100,57,14)
  column(c,19,107,60,220)
  silkAd(c)
  title(c,'Højremøde.',27,357,114,27,sans)
  title(c,'Torsdag den 20. Maj Kl. 8',30,370,108,9)
  for(const x of [19,88])column(c,x,376,60,179)
  rect(c,grey,19,561,129,.8)
  title(c,'Sparekassen',21,577,61,13)
  title(c,'3½ pCt.',96,577,44,13)
  column(c,19,581,129,38)
  column(c,157,107,60,511)
  column(c,226,88,60,310)
  title(c,'BYENS LIV',227,415,56,11)
  column(c,226,422,60,196)
  title(c,'I Luften over Paris.',305,99,111,12)
  dirigible(c)
  title(c,'Over Byens Tage ved Aftenstid.',313,220,94,6)
  column(c,295,225,129,34)
  rect(c,grey,293,262,132,1)
  column(c,295,267,60,193)
  title(c,'RET OG DOM',296,476,57,10)
  column(c,295,482,60,136)
  column(c,364,267,60,351)
  rect(c,ink,15,623,412,1)
}

function silkAd(c){
  for(const [i,line] of ['Nye','Stoffer','og Gardiner','– • –','Billige','Silkevarer','– • –','5 Kr.','pr. Alen'].entries())
    title(c,line,91,121+i*18,53,12)
  oval(c,grey,117,302,17,21)
  oval(c,paper,117,302,15,19)
  title(c,'S',108,311,18,26,serif,ink,'italic bold')
  rect(c,ink,19,330,129,1)
}

function dirigible(c){
  const rand=random(6)
  rect(c,wash(c,0,105,0,211,light,paper,'#b1b1b0'),295,106,129,105)
  for(let i=0;i<60;i++){
    const h=7+rand()*12
    rect(c,i%2?grey:ink,295+rand()*123,211-h,6,h)
  }
  pen(c,ink,1.3,'M378 210L383 172L388 210M381 194H386M380 199H387')
  c.save()
  c.translate(358,148)
  c.rotate(-.08)
  const hull=wash(c,0,-23,0,20,'#a4a4a2',light,'#aaa9a8','#464648',ink)
  shape(c,hull,'M-60-3C-26-29 54-31 58-5Q61 19 13 19Q-30 20-60-3')
  for(let i=-3;i<=3;i++)
    pen(c,'#37373988',.55,`M-59-3Q5 ${i*13} 57-3`)
  for(let i=-4;i<=4;i++){
    const x=i*11,h=20-.0058*x*x
    pen(c,'#33333966',.68,`M${x} ${-h-2}q7 ${h} 0 ${2*h}`)
  }
  pen(c,grey,.8,'M-40 7L-29 28H24L46 13M-10 15L-6 28M25 14L21 28')
  rect(c,ink,-33,27,64,3)
  rect(c,ink,-24,29,12,4)
  c.restore()
  grain(c,295,106,128,104,660)
}

function ice(c){
  rect(c,wash(c,0,10,411,610,ink,'#454549',ink,'#18181d'),12,11,424,617)
  for(let i=0;i<17;i++)
    pen(c,'#efeee821',1.8,`M${113+i*9} 30Q-73 ${346-i*6} 436 ${475-i*5}`)
  title(c,'I år er vores is',35,66,325,45,sans,'#0e0e10')
  title(c,'blevet federe…',35,112,334,45,sans,'#0e0e10')
  title(c,'I år er vores is',31,62,325,45,sans,paper)
  title(c,'blevet federe…',31,108,334,45,sans,paper)
  c.save()
  c.translate(417,169)
  c.rotate(-Math.PI/2)
  title(c,'I S  •  K Ø B E N H A V N',0,0,135,12,sans,paper,'italic bold')
  c.restore()
  cone(c)
  lolly(c,103,330,-.55,'Royal',false)
  lolly(c,336,223,.61,'CITRON',true)
  lolly(c,279,510,.58,'Drys',true)
  sandwich(c)
  oval(c,light,371,353,49,47)
  oval(c,ink,371,353,45,43)
  title(c,'NY',343,358,54,30,sans,paper,'italic bold')
  title(c,'SMAG!',347,376,46,15,sans,paper)
  rect(c,light,359,486,52,71)
  c.save()
  c.translate(385,512)
  for(let i=0;i<6;i++){
    pen(c,ink,2.4,'M0 0V-21M-6-15L0-10L6-15')
    c.rotate(turn/6)
  }
  c.restore()
  title(c,'FLØDEIS',364,550,42,10,sans)
  title(c,'Den fedeste is',325,605,91,19,sans,paper,'italic bold')
  grain(c,12,11,422,616,5200)
}

function cone(c){
  c.save()
  c.translate(207,200)
  c.rotate(-.1)
  const waffle='M-53 13L0 216L53 13Z'
  pen(c,light,6,waffle)
  shape(c,wash(c,-54,0,52,0,grey,ink,grey,light),waffle)
  for(let j=0;j<2;j++){
    c.scale(-1,1)
    for(let i=0;i<13;i++){
      const y=25+i*14,w=(216-y)*.262
      pen(c,light,1.7,`M${-w} ${y}l${w*1.7} ${w*.97}`)
    }
  }
  oval(c,paper,0,-2,61,67)
  oval(c,ink,0,-1,58,65)
  const rand=random(843)
  for(let i=0;i<9;i++){
    const y=16-i*8,w=49-i*3
    for(let j=0;j<23;j++){
      const x=w*(j/11-1)
      const color=[grey,light,paper,grey,ink][Math.floor(rand()*5)]
      oval(c,color,x,y+Math.cos(j*.31)*6+rand()*6,4+rand()*5,8,1)
    }
  }
  shape(c,ink,'M-53 23Q0 42 53 23L38 85Q0 102-38 85Z')
  title(c,'VAFFEL',-39,58,78,22,serif,paper)
  title(c,'KRONE',-34,81,68,22,serif,paper)
  c.restore()
}

function lolly(c,x,y,angle,name,pale){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(pale?.8:1,pale?.83:1)
  const stick='M-9 60V121Q0 136 9 121V60Z'
  pen(c,paper,4,stick)
  shape(c,grey,stick)
  const shell='M-42 53V-45C-42-102 42-102 42-45V53C42 98-42 98-42 53Z'
  pen(c,light,7,shell)
  shape(c,pale?wash(c,-42,0,42,0,grey,light,paper,light):wash(c,-42,0,42,0,grey,ink,'#131315'),shell)
  oval(c,pale?paper:light,-14,-56,11,22,.55)
  if(pale)for(let i=-1;i<2;i++)rect(c,'#4646494d',i*19-3,-48,5,111)
  c.rotate(-angle*.79)
  title(c,name,-44,11,88,29,serif,pale?ink:paper,'italic bold')
  if(!pale)title(c,'T R I P P E L',-30,31,60,10,sans,paper)
  c.restore()
}

function sandwich(c){
  c.save()
  c.translate(116,528)
  c.rotate(-.31)
  for(let i=0;i<5;i++){
    oval(c,light,0,-40+i*18,65,41)
    oval(c,i===4?ink:grey,0,-40+i*18,62,39)
    if(i<4)oval(c,paper,0,-34+i*18,61,39)
  }
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)
    oval(c,grey,i*11,31+j*10,2.1,2.1)
  rect(c,paper,-49,-59,98,37)
  rect(c,ink,-46,-56,92,31)
  title(c,'BRIS',-39,-31,78,27,serif,paper,'italic bold')
  c.restore()
}

function columns(c,column){
  for(const x of [118,224,330])rect(c,grey,x,15,.9,601)
  for(const x of [17,123]){
    column(c,x,14,96,x===17?384:144,6.45)
    column(c,x,414,96,201,6.45)
    rect(c,ink,x,403,96,1.3)
    rect(c,grey,x,407,96,.8)
  }
  title(c,'Meddelelser fra Havnen',126,171,91,9)
  title(c,'I den tidlige Morgen',134,184,75,8,serif,ink,'italic')
  column(c,123,192,96,204,6.45)
  column(c,229,14,96,602,6.45)
  column(c,335,14,96,306,6.45)
  rect(c,ink,335,323,96,1)
  title(c,'KJØBENHAVNS BØRS',338,336,90,8)
  column(c,335,341,96,46,6)
  title(c,'Noteringer',355,401,56,10)
  prices(c,335,407,96,147,ink)
  rect(c,ink,335,557,96,.8)
  title(c,'Nyt fra Landet',345,570,76,9)
  column(c,335,576,96,40,6.45)
}

function graph(c,x,y,w,h,seed){
  const rand=random(149*seed)
  const curve=new Path2D()
  let value=.72
  for(let i=0;i<32;i++){
    const trend=seed<10?-.016:.003
    value=Math.max(.08,Math.min(.92,value+trend+(rand()-.5)*.24))
    const peak=seed>10?.43*Math.exp(-((i-16)**2)/3):0
    curve.lineTo(x+i*w/31,y+h*Math.max(.02,value-peak))
  }
  c.strokeStyle=ink
  c.lineWidth=1.6
  c.stroke(curve)
}

function prices(c,x,y,w,h,color){
  const rand=random(23*x+y)
  const quote=()=>(rand()*90+10).toFixed(2).replace('.',',')
  const listings=['Atlas','Baltica','Værftet','Lys & Kraft','Spinderiet','Øernes Bank','Union','Kabelværket','Havnemøllen','Færgerne']
  c.fillStyle=color
  c.font=`6px ${serif}`
  for(let i=0;i<h-6;i+=6.5){
    const name=listings[Math.floor(rand()*listings.length)]
    c.fillText(name,x,y+i+5,w*.43)
    c.fillText(`${quote()}   ${quote()}   ${quote()}`,x+w*.46,y+i+5,w*.53)
  }
}

function markets(c){
  title(c,'Erhverv',21,30,37,10,sans)
  title(c,'Børsservice    23',348,30,82,11,sans)
  const sections=[
    ['London',36,425],['Oslo',425,619],
    ['Amsterdam',200,584],['Paris',36,420],['Tokyo',420,619],
    ['Zürich',36,235],['Hong Kong',235,420],['Singapore',420,565]
  ]
  prices(c,124,44,96,150,'#89898a')
  sections.forEach(([name,y,bottom],i)=>{
    const x=20+[0,0,1,2,2,3,3,3][i]*103
    rect(c,ink,x,y,53,13)
    title(c,name,x+3,y+10,46,10,sans,paper)
    graph(c,x+10,y+17,84,40,i+1)
    title(c,'100',x,y+27,8,5)
    title(c,'80',x,y+53,7,5)
    title(c,'Kursliste                    Køb         Salg        Ændr.',x,y+65,95,6,sans)
    prices(c,x,y+68,96,bottom-y-72,'#89898a')
  })
  rect(c,grey,345,594,7,7)
  rect(c,ink,353,602,8,8)
  title(c,'MARKEDSDATA',364,607,60,8,sans,grey)
}

function culture(c,column){
  title(c,'Dagens Meddelelser',28,42,81,10)
  title(c,'Dagen',129,75,52,18,serif,ink,'italic')
  for(const y of [26,88])rect(c,grey,20,y,110,1)
  column(c,21,48,105,34)
  column(c,136,25,48,29)
  column(c,191,25,53,99)
  column(c,21,96,106,108)
  column(c,135,81,50,43)
  title(c,'Nye døbefonte',260,47,159,23,sans,ink,'italic bold')
  title(c,'til danske landsbykirker',260,71,159,19,sans,ink,'italic bold')
  pen(c,ink,1.2,'M256 24H426V78H256Z')
  column(c,255,86,51,169)
  sculpture(c)
  column(c,313,227,111,28)
  column(c,20,211,51,397)
  column(c,77,211,50,216)
  column(c,77,479,50,129)
  landscape(c)
  rect(c,ink,136,239,60,17)
  title(c,'FRIHED',140,252,52,13,sans,paper)
  title(c,'i luften',199,253,45,17,serif,ink,'italic')
  column(c,135,263,109,164)
  pen(c,grey,1,'M77 434H244V473H77Z')
  title(c,'En hilsen fra landet',98,458,119,15,serif,ink,'italic bold')
  column(c,135,479,109,128)
  rect(c,ink,254,262,170,15)
  title(c,'STREJFTOG  I  DØGNET',263,274,152,12,serif,paper)
  title(c,'Sagt og hørt',259,305,113,26,serif,ink,'italic')
  column(c,380,284,44,27)
  for(const x of [255,314,373])column(c,x,316,51,291)
  rect(c,ink,432,25,2,592)
}

function sculpture(c){
  rect(c,wash(c,316,90,424,215,ink,grey,ink),313,86,112,134)
  shape(c,grey,'M331 197L343 186L350 136L332 123V104H409V123L391 136L398 186L414 197V205H331Z')
  shape(c,ink,'M369 203V135L400 128L395 185L410 202Z')
  for(const [x,y,w,h] of [[370,106,41,12],[370,126,37,9],[370,194,41,9],[370,201,44,8]]){
    oval(c,light,x,y,w,h)
    oval(c,grey,x,y-1,w-2,h-1)
    oval(c,ink,x,y-2,w-5,h-3)
  }
  for(let i=0;i<6;i++)oval(c,light,339+i*12,116,3,6,.45)
  for(let i=0;i<4;i++){
    const x=351+i*12
    oval(c,light,x,145,4,5)
    pen(c,light,2,`M${x} 149l-5 30 9 2-4-31 6 13-15-3`)
  }
  grain(c,313,86,111,132,880)
}

function landscape(c){
  rect(c,wash(c,0,133,0,232,grey,paper,light,ink),136,134,108,99)
  const rand=random(137)
  for(let i=0;i<107;i++)rect(c,ink,136+i,217-i*.21-13*rand(),1.3,15+i*.21)
  shape(c,ink,'M146 173L183 169L197 157L192 169L206 170L177 174L168 182L171 174Z')
  grain(c,136,134,106,97,510)
}

// Only part of a large ruled page is visible beside the foursomes.
function grid(c,column){
  title(c,'KØREPLANER',25,38,172,18,sans)
  title(c,'Afgang fra København',281,38,142,13)
  const rand=random(872)
  for(let i=0;i<4;i++){
    const y=49+i*138,w=i===2?271:405
    rect(c,ink,22,y,w,1.7)
    title(c,['Helsingør','Roskilde','Korsør','Gedser'][i],25,y+14,63,11)
    for(let j=0;j<10;j++)rect(c,grey,22,y+19+j*12,w,.7)
    for(let j=0;j<=(w-60)/22;j++){
      const x=82+j*22
      rect(c,grey,x,y+2,.85,135)
      c.font=`6px ${sans}`
      c.fillStyle=ink
      for(let k=0;k<9;k++){
        if(rand()<.38)continue
        c.fillText(`${j+6}.${Math.floor(rand()*12)*5}`,x+3,y+27+k*12,16)
      }
    }
    for(let k=0;k<9;k++)column(c,25,y+22+k*12,53,7,5)
  }
  rect(c,ink,301,325,126,133)
  rect(c,light,304,329,120,125)
  shape(c,ink,'M310 419L335 373L355 396L383 348L419 420Z')
  shape(c,paper,'M345 414L384 350L403 396L385 379L376 392L372 383Z')
  title(c,'TIL FJELDS',312,445,104,23,sans)
  title(c,'S Ø N D A G    O G    H E L L I G D A G',110,618,222,10)
}
