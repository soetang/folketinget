import {line,oval} from '../../royal/decoration.js'

// Atlas-cell coordinates. Clip the uniform at the saddle and paint the
// rider's bent leg over the cloth, with reins running up to the bridle.
function mount(c,figure,x,y,scale,coat){
 c.save();c.translate(x,y);c.scale(scale,scale)
 const dark='#27212a',mane='#171720'
 oval(c,'#30262670',0,0,54,5)
 for(const s of [-1,1]){
  line(c,dark,6,-29,-48,-30+s*6,-24,-39+s*9,-3,-34+s*9,-2)
  line(c,dark,5,26,-43,36+s*8,-25,27+s*5,-4,33+s*5,-3)
 }
 line(c,mane,8,-35,-56,-46,-46,-52,-20)
 oval(c,coat,-4,-48,42,19)
 oval(c,coat,31,-65,16,34,.45)
 oval(c,'#58423566',21,-49,11,16,.22)
 oval(c,'#fff2c430',30,-64,6,26,.42)
 oval(c,coat,50,-82,9,20,-.73)
 oval(c,'#3b2924',61,-70,2.2,1.6)
 line(c,'#e2c29c',1.7,41,-96,51,-88,63,-74)
 line(c,mane,4,18,-65,31,-91,43,-99,44,-105)
 line(c,'#c7ab86',1,36,-91,49,-96,63,-74)
 oval(c,'#f6d69d',48,-90,1.3,1.3)
 oval(c,'#eee0ca44',-26,-56,11,5,-.4)
 c.fillStyle='#75342a';c.fillRect(-21,-64,30,24)
 line(c,'#d7ac63',2,-21,-62,-21,-40,9,-40,9,-62)
 c.save();c.beginPath();c.rect(-30,-144,61,83);c.clip()
 figure(-4,-25,97,4,false,1,1)
 c.restore()
 line(c,'#191a23',7,-7,-65,5,-53,1,-31,10,-31)
 line(c,'#e3bf81',1,-8,-64,3,-53,0,-34)
 line(c,mane,1.5,8,-78,37,-72,59,-77)
 c.restore()
}

// The light horse crosses in front of the massed crowd. Shape its neck,
// folded foreleg and cheek in reflected light from the foreground.
export function mountedCrossing(c,figure){
 const coat=c.createLinearGradient(0,-88,0,-28)
 coat.addColorStop(0,'#f9ead0')
 coat.addColorStop(.56,'#ddc7a6')
 coat.addColorStop(1,'#816c5a')
 mount(c,figure,109,232,1.28,coat)
}

export function procession(c,rand,figure){
 const stone=c.createLinearGradient(0,0,0,256)
 stone.addColorStop(0,'#a39078');stone.addColorStop(.52,'#dac6a8');stone.addColorStop(1,'#716154')
 c.fillStyle=stone;c.fillRect(0,0,256,256)
 for(let i=0;i<6;i++){
  const x=i*46-8,y=i*5
  c.fillStyle='#413e3a';c.fillRect(x,y,25,51)
  for(const dx of [0,12,24])line(c,'#bba888',2,x+dx,y,x+dx,y+51)
  for(const dy of [15,32,49])line(c,'#bba888',2,x,y+dy,x+25,y+dy)
  line(c,'#796854',5,x-4,y+54,x+29,y+54)
 }
 for(let i=0;i<24;i++)figure(rand()*256,151+rand()*12,38+rand()*18,i,i%5===1)
 for(let i=0;i<6;i++)line(c,'#f4dfbb55',3,0,176+i*15,256,166+i*15)
 mount(c,figure,192,194,.81,'#61564e')
 mount(c,figure,115,226,1.18,'#39363a')
 figure(32,235,134,0)
 figure(221,238,104,4)
}

export function reception(rand,figure){
 for(let i=0;i<19;i++)figure(8+i*14,166+rand()*18,51+rand()*20,i,i%4===1)
 for(const [x,y,h,color,gown] of [
  [15,207,104,0],[49,208,99,1],[82,212,90,2,true],
  [165,205,105,5],[192,207,96,1],[233,211,110,3],
  [123,223,127,1],[185,233,97,2,true],[36,238,121,0]
 ])figure(x,y,h,color,gown)
}