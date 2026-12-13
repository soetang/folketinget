// Original panoramic study for the passage behind the paternoster.
export function paintHarbour(c){
  let state=297
  const rnd=()=>((state=state*16807%2147483647)/2147483647)
  const rect=(col,...p)=>{c.fillStyle=col;c.fillRect(...p)}
  function shape(col,x,y,...p){
   c.fillStyle=col;c.beginPath();c.moveTo(x,y)
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.fill()
  }
  sunset()
  quay()
  reflections()
  boats()
  for(let i=0;i<26000;i++)rect(i%2?'#fff7dd19':'#412b2114',rnd()*1728,rnd()*480,2+rnd()*6,1+rnd()*3)

  function sunset(){
    const sky=c.createLinearGradient(0,0,0,480)
    for(const [k,col] of [[0,'#677f8d'],[.28,'#c1c0b3'],[.51,'#f9d79c'],[.62,'#d59d70'],[.63,'#acaba0'],[1,'#455866']])sky.addColorStop(k,col)
    rect(sky,0,0,1728,480)
    const light=c.createRadialGradient(1034,216,15,1034,216,211)
    light.addColorStop(0,'#fff5b4');light.addColorStop(1,'#ffeaa300')
    rect(light,794,0,473,295)
    for(let i=0;i<850;i++){
     const x=rnd()*1728,y=110+44*Math.sin(x*.012)+rnd()*69
     rect(i%3?'#fff5df1f':'#74666416',x,y,6+96*rnd(),1+6*rnd())
    }
  }

  function quay(){
    // Opposite quay, gables and oxidised copper spires.
    for(let x=0;x<1728;x+=16)rect('#87746685',x,254+rnd()*23,17,48)
    for(let x=0;x<1728;){
     const w=33+Math.floor(43*rnd()),y=218+42*rnd()
     rect(['#a25e45','#c49462','#876050','#cfac7f','#886352'][Math.floor(rnd()*5)],x,y,w,302-y)
     shape('#604743',x-2,y,x+8,y-15,x+w-7,y-15,x+w+2,y)
     rect('#674844',x+8,y-22,5,12)
     for(let j=x+6;j<x+w-5;j+=12)for(let k=y+7;k<293;k+=15){
      rect('#e7cfa288',j-1,k-1,7,10);rect('#4e4644',j,k,5,9)
     }
     x+=w
    }
    for(const [x,h] of [[132,101],[727,153],[807,83],[1549,130]]){
     rect('#766158',x-12,252-h*.42,24,h*.42+44)
     for(const a of [1,.69,.45]){
      const y=238-h*a*.4
      shape('#405353',x-17*a,y,x-5*a,y-16*a,x,y-h*a*.61,x+6*a,y-16*a,x+17*a,y)
     }
     rect('#57483d',x,221-h,1,32)
    }
    rect('#413934',0,296,1728,9)
  }

  function reflections(){
    // Pull the painted shore down into broken reflections.
    c.save();c.translate(0,610);c.scale(1,-1);c.globalAlpha=.31
    c.drawImage(c.canvas,0,131,1728,174,0,131,1728,174)
    c.restore()
    for(let i=0;i<3400;i++){
     const x=rnd()*1728
     rect(Math.abs(x-1034)<rnd()*103?'#ffe49698':i%2?'#fff3ca55':'#23334644',x,305+rnd()*175,3+rnd()*41,1+rnd()*2)
    }
  }

  function boats(){
    for(const [x,y,w] of [[362,393,143],[184,351,61],[917,338,53],[1341,380,104],[1597,431,114]]){
     c.save();c.translate(x,y);c.scale(w/100,w/100)
     shape('#372e2c',-96,-10,0,-4,102,-14,74,7,-73,8)
     rect('#513630',0,-199,2,193)
     shape('#903c30',1,-198,-42,-193,1,-189)
     shape('#f1d7ad',5,-171,77,-27,4,-21)
     shape('#bd7956',-4,-144,-7,-20,-83,-17)
     for(let i=0;i<72;i++)rect(i%2?'#39262255':'#ffe1a751',rnd()*148-74,9+rnd()*35,2+rnd()*22,2)
     c.restore()
    }
  }
}
