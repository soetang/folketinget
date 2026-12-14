// Ved_Stranden, Ved_Stranden_aerialtower and Hojbro_Plads_corner. At the
// statue a bay can be ten pixels wide. Filter the joinery and baked shade
// together and reserve geometry for ledges and roof silhouettes.
export const washes=[0xe0dcd2,0xcebaa7,0xba795c,0x964f42,0xd3b789,0xb5b7af]

// A diffuse sky above the darker reflected eaves. Keep the break broad
// enough to survive the mip chain. Height increases down the facade;
// phase is a fixed bay variation, never camera or simulation time.
export function reflectedGlass(c,x,y,w,h,level,phase){
  const pale=phase<.38,edge=.68-.42*level+.18*(phase-.5)
  const wash=c.createLinearGradient(0,y,0,y+h)
  wash.addColorStop(0,pale?'#bacbd0':'#8fa6b6')
  wash.addColorStop(edge,pale?'#889da6':'#657d8d')
  wash.addColorStop(edge+.09,pale?'#646b6b':'#414d56')
  wash.addColorStop(1,pale?'#454e52':'#27333e')
  c.fillStyle=wash;c.fillRect(x,y,w,h)
  // Soft return at the jamb and a shadow cast by the top rail.
  c.fillStyle='#19232e63'
  c.fillRect(x,y,w,h*.085)
  c.fillRect(x,y,w*.085,h)
}

export function citySheet(c){
  const ivory='#f3eee1',lead='#333938'
  function rect(m,x,y,w,h){c.fillStyle=m;c.fillRect(x,y,w,h)}
  function fade(y,h,a,b){
    const g=c.createLinearGradient(0,y,0,y+h)
    g.addColorStop(0,a);g.addColorStop(1,b)
    return g
  }
  function shutter(x,y,h){
    rect('#283332',x,y,11,h)
    rect('#4a605b',x+1,y+1,9,h-2)
    for(let j=3;j<h-1;j+=4)rect('#92a49a',x+2,y+j,7,1)
  }
  function sash(x,y,h,k,i,j){
    const a=(17*i+7*j+5*k)%13,frame=k===4?lead:ivory
    rect('#573e3066',x-17,y-2,36,h+6)
    rect('#443c37',x-16,y-1,32,h+2)
    rect(frame,x-14,y,28,h)
    glazing(x,y,h,k,j,a)
    rect(frame,x-13,y+Math.round(h*.32),26,2.5)
    rect(frame,x-13,y+Math.round(h*.68),26,1)
    rect('#39251785',x-17,y+h+2,38,5)
    rect(ivory,x-18,y+h,36,2.5)
    if(j===2&&k%2===0){
      rect('#443123a6',x-17,y-5,37,5)
      rect(ivory,x-20,y-7,40,3)
    }
  }
  function glazing(x,y,h,k,j,a){
    for(const s of [-1,1]){
      const u=x+(s<0?-11:1.5)
      reflectedGlass(c,u,y+2,9.5,h-4,j/3,(a+.4*s+.5)/13)
      if((a+s)%4===0)rect('#fff4d59e',u,y+h*.39,6,h*.61-2)
      if(k===2&&j===1)shutter(x+(s<0?-28:17),y,h)
    }
  }
  function base(x,k,i){
    if(i===2){
      c.fillStyle='#25282a';c.beginPath();c.arc(x,215,19,Math.PI,2*Math.PI);c.fill()
      rect('#25282a',x-19,215,38,41)
      rect('#866f54',x-15,216,30,39)
      for(const u of [-13,1])rect('#3b3931',x+u,218,12,32)
    }else if(k%2){
      rect(lead,x-24,194,48,57)
      rect(fade(205,42,'#809097','#24292b'),x-21,205,42,42)
      for(let j=-2;j<=2;j++)rect('#d7b780',x+j*7-2,236,4,8)
      rect(lead,x-1,205,2,43)
      rect('#dbcdb0',x-12,198,24,2)
    }else{
      sash(x,196,33,k,i,3)
      rect('#424544',x-14,239,28,12)
      for(let j=-2;j<=2;j++)rect('#979690',x+5*j,239,1,12)
    }
  }
  washes.forEach((wash,k)=>{
    c.save();c.translate(0,256*k)
    rect('#'+wash.toString(16),0,0,512,256)
    rect('#48332833',0,188,512,68)
    for(let y=192;y<256;y+=9)rect('#4e382d70',0,y,512,1)
    for(let i=0;i<8;i++){
      const x=i*64+32
      // Højbro corner: some lots have full-height piers, others plain plaster.
      if(k===1||k===5){
        rect('#41281556',x-32,0,5,187)
        rect('#fff3dc86',x-27,0,4,187)
      }
      sash(x,17,k===1?20:30,k,i,0)
      sash(x,68,39,k,i,1)
      sash(x,131,41,k,i,2)
      base(x,k,i)
    }
    rect(fade(0,19,'#352620c9','#35262000'),0,0,512,19)
    for(const y of k===0||k===3?[3,55,184]:[3,184]){
      rect('#311e186b',0,y+2,512,9)
      rect(ivory,0,y,512,4)
    }
    rect('#483d38',0,251,512,5)
    c.restore()
  })
  rect('#fff',0,1536,512,256)
  for(let i=0;i<512;i+=8)rect('#291d215e',i,1536,2,153)
  for(let i=0;i<150;i+=9)rect('#594b414a',0,1536+i,512,1)
  for(let i=0;i<4;i++){
    const x=64+i*128,y=1600+[0,4,-3,4][i]
    rect('#291d21a6',x-18,y+28,36,17)
    rect('#343943',x-14,y,28,37)
    rect('#ebe8df',x-11,y+4,22,29)
    for(const j of [-9,1])rect('#414958',x+j,y+7,8,23)
    rect('#26272b',x-17,y-3,34,5)
  }
}

// p maps metres along the frontage, height and depth into the sheared lot.
export function streetRelief(panel,p,l,r,h,depth,bays){
  const stone=0xe6dbca,slate=0x383c43
  function ledge(a,b,y,t,d){
    const u=p(a,y,d),v=p(b,y,d),s=p(a,y+t,d),q=p(b,y+t,d)
    panel(u,v,q,s,stone,.93)
    panel(s,q,p(b,y+t,depth),p(a,y+t,depth),stone,1.18)
    panel(p(a,y,depth),p(b,y,depth),v,u,stone,.41)
  }
  ledge(l,r,h*.273,.22,depth+.33)
  ledge(l,r,h-.38,.35,depth+.54)
  const pitch=(r-l)/bays
  for(let i=0;i<bays;i++){
    const x=l+(i+.5)*pitch
    ledge(x-.31*pitch,x+.31*pitch,h*.32,.13,depth+.24)
    if(i%2!==1||x>r-2.6)continue
    const front=depth-1.05,y=h+.44,top=h+2.03
    const a=p(x-.81,y,front),b=p(x+.81,y,front)
    const c=p(x+.81,top,front),d=p(x-.81,top,front)
    panel(a,b,c,d,slate)
    panel(p(x-.81,y,front-3),a,d,p(x-.81,top,front-3),slate,.63)
    panel(b,p(x+.81,y,front-3),p(x+.81,top,front-3),c,slate,.74)
    for(const s of [-1,1]){
      const u=x+s*.32
      panel(p(u-.25,y+.33,front+.09),p(u+.25,y+.33,front+.09),
        p(u+.25,top-.14,front+.09),p(u-.25,top-.14,front+.09),0xaabac2)
    }
    panel(p(x-1,top,front+.2),p(x+1,top,front+.2),p(x+1,top,front-3),p(x-1,top,front-3),slate,1.4)
    panel(p(x-1,top-.1,front+.2),p(x+1,top-.1,front+.2),p(x+1,top,front+.2),p(x-1,top,front+.2),stone)
  }
}
