// Five small landscapes built up in translucent strokes, from sky to foreground.
export function landscape(index) {
  const canvas=document.createElement('canvas')
  canvas.width=640
  canvas.height=760
  const c=canvas.getContext('2d')
  let seed=9421+371*index
  const r=()=>((seed=seed*16807%2147483647)/2147483647)
  const [sky,haze,hill,wood,light]=[
    ['#7696ae','#fae0b5','#8b9b8a','#344c45','#dabb78'],
    ['#83aab8','#ffedc8','#929765','#394f2e','#d1b351'],
    ['#78939c','#ebe1cb','#849577','#233c34','#b99c59'],
    ['#638998','#ffc584','#758e92','#354c4d','#e0924e'],
    ['#517ea1','#fff6e3','#789395','#324d4d','#d5b674']
  ][index]
  const wash=c.createLinearGradient(0,0,0,760)
  wash.addColorStop(0,sky); wash.addColorStop(.51,haze); wash.addColorStop(1,hill)
  c.fillStyle=wash;c.fillRect(0,0,640,760)
  function dab(x,y,a,b,color,alpha,tilt=0) {
    c.globalAlpha=alpha
    c.fillStyle=color
    c.beginPath();c.ellipse(x,y,a,b,tilt,0,2*Math.PI);c.fill()
  }
  dab(170+index*63,294,46,46,'#fff6ca',.8)
  for(let i=0;i<32;i++){
    const x=r()*750-70,y=60+r()*260
    for(let j=0;j<90;j++)dab(x+150*r(),y+15*r(),10+r()*50,r()*9,haze,.055,-.05)
  }
  for(let k=0;k<4;k++){
    c.beginPath();c.moveTo(0,760)
    for(let x=0;x<=645;x+=5)c.lineTo(x,363+31*k+26*Math.sin(x*.009+index+2*k)+8*Math.sin(.033*x+k)+7*r())
    c.lineTo(645,760);c.fillStyle=k===3?wood:hill;c.globalAlpha=.4+.09*k;c.fill()
  }
  for(let i=0;i<9100;i++){
    const y=476+r()*284,x=r()*640,bank=180+Math.sin(y*.025+index)*102
    const water=index!==1&&x>bank&&x<bank+(y-465)*1.3
    dab(x,y,r()*16,r()*2+.45,water?(r()<.32?haze:sky):r()<.6?hill:light,.16+r()*.4,water?0:-.16)
  }
  for(let i=0;i<7;i++){
    let x=i%2?560+60*r():140*r(),y=500+180*r(),h=(110+340*r())*(index===4?.36:1)
    c.fillStyle=wood;c.globalAlpha=.92;c.fillRect(x,y-h,h*.03,h)
    for(let j=0;j<1400;j++){
      const a=6.28*r(),d=Math.sqrt(r()),dx=Math.cos(a)*d,dy=Math.sin(a)*d
      dab(x+dx*h*.26,y-h*.86+dy*h*.47,2+9*r(),1+5*r(),r()>.88+dx*.13?light:wood,.19+r()*.54,-.54)
    }
  }
  for(let i=0;i<12000;i++)dab(r()*640,r()*760,r()*3,.7,r()<.5?'white':wood,.09,-.5)
  return canvas
}
