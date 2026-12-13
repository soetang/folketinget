// Original landscapes for the virtual gallery. Coordinates are in the art viewer's
// native canvas space; all of the paint, including the grain, is made here.
// The three studies shared with other rooms are still built synchronously.
// The dialog advances the other two in small groups of complete paint calls.
export function landscape(index) {
  const steps=landscapeSteps(index)
  let result
  do { result=steps.next() } while(!result.done)
  return result.value
}

export function* landscapeSteps(index) {
  const canvas=document.createElement('canvas')
  const W=canvas.width=640, H=canvas.height=760
  const c=canvas.getContext('2d')
  let seed=9421+371*index
  const r=()=>((seed=seed*16807%2147483647)/2147483647)
  const jitter=a=>(r()*2-1)*a
  const pick=a=>a[Math.floor(r()*a.length)]
  const {sin,cos,PI}=Math

  function wash(top,bottom,...colors) {
    const g=c.createLinearGradient(0,top,0,bottom)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function fill(color,opacity=1) {
    c.globalAlpha=opacity
    c.fillStyle=color
    c.fill()
  }
  function shape(color,points,opacity=1) {
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    fill(color,opacity)
  }
  function disc(x,y,radius,color,opacity=1) {
    c.beginPath()
    c.arc(x,y,radius,0,PI*2)
    fill(color,opacity)
  }
  function glow(x,y,radius,color) {
    const g=c.createRadialGradient(x,y,0,x,y,radius)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    disc(x,y,radius,g)
  }

  // Pull the brush through (x,y) along (u,v). Irregular flat tips let the
  // underpainting show. Batch marks by pigment and limit path complexity.
  function mark(x,y,u,v,width) {
    const k=width/(Math.abs(u)+Math.abs(v)+.01), a=-v*k,b=u*k
    c.moveTo(x-u+a*.5,y-v+b*.5)
    c.lineTo(x-u*.8-a*.7,y-v*.8-b*.7)
    c.lineTo(x+u*.36-a,y+v*.36-b)
    c.lineTo(x+u,y+v)
    c.lineTo(x+u*.7+a*.6,y+v*.7+b*.6)
    c.lineTo(x-u*.4+a,y-v*.4+b)
    c.closePath()
  }
  function paint(n,color,alpha,stroke) {
    for(let i=0;i<n;){
      const end=Math.min(n,i+96)
      c.beginPath()
      for(;i<end;i++)stroke(i)
      fill(color,alpha)
    }
  }
  function twig(color,x,y,X,Y,w,t=.1) {
    const k=w/Math.max(1,Math.hypot(X-x,Y-y)),a=(Y-y)*k,b=(x-X)*k
    shape(color,[x-a,y-b,x+a,y+b,X+a*t,Y+b*t,X-a*t,Y-b*t])
  }
  function* sky(h,colors) {
    c.fillStyle=wash(0,h,...colors)
    c.fillRect(0,0,W,H)
    for(const color of [colors[0],colors.at(-1),'#fff7dd']){
      yield
      paint(235,color,.054,()=>mark(r()*W,r()*h,8+r()*55,jitter(3)-2,1+r()*7))
    }
  }

  // Wind shears the tops of the clouds; sunlit edges sit above a cool belly.
  function cloud(x,y,w,h,shade,light) {
    const tufts=Array.from({length:10},(_,i)=>{
      const s=i/9,d=(.25+.75*sin(s*PI))*(.38+r()*.7)
      return [x+s*w,y-h*d*.46-w*s*.055,w*(.09+.13*r()),h*d*.56]
    })
    for(const [color,alpha,lift,size] of [[shade,.28,0,1.2],[light,.43,.45,.96],[light,.56,.87,.61]]){
      paint(185,color,alpha,()=>{
        const [X,Y,a,b]=pick(tufts),u=jitter(1),v=jitter(.78*(1-u*u))
        const len=(.16+r()*.62)*a*size
        mark(X+u*a,Y+(v*size-lift*.77)*b-u*a*.05,len,-len*.055+jitter(1),b*(.08+.17*r())*size+1)
      })
    }
  }
  function hills(h,top,color,rough=3) {
    const points=[0,h]
    for(let x=0;x<=W;x+=4)points.push(x,top(x)+jitter(rough))
    shape(color,[...points,W,h])
    paint(220,color,.65,()=>{
      const x=r()*W
      mark(x,top(x)+jitter(rough),2+r()*9,jitter(2),r()*rough*1.6)
    })
  }
  function gulls(x,y,s,color) {
    for(const [dx,dy,k] of [[0,0,1],[32,-23,.72],[-55,20,.62],[-83,11,.42]]){
      c.save()
      c.translate(x+dx*s,y+dy*s)
      c.rotate(jitter(.46))
      c.scale(k*s,k*s)
      shape(color,[-17,-6,-8,-6,0,-1,7,-6,16,-7,8,-4,0,3,-8,-3])
      c.restore()
    }
  }

  // Turn the actual shore upside down before glazing the lake. Small
  // horizontal strokes break the reflection, broadening towards the viewer.
  function* water(h,colors,reflection=0,sun=null) {
    c.save()
    c.translate(0,h*2)
    c.scale(1,-1)
    c.globalAlpha=1
    if(reflection)c.drawImage(canvas,0,0,W,h,0,0,W,h)
    c.restore()
    shape(wash(h,H,...colors),[0,h,W,h,W,H,0,H],1-reflection)
    for(const color of [colors[0],colors.at(-1),'#fff3d4','#294659']){
      yield
      paint(365,color,color==='#fff3d4'?.26:.19,()=>{
        const d=r()
        mark(r()*W,h+2+d*(H-h),1+r()*(8+20*d),jitter(d),.35+r()*(.65+d*2.7))
      })
    }
    if(sun){
      const [x,tint]=sun
      for(const color of [tint,'#fffada']){
        yield
        paint(172,color,color===tint?.46:.78,()=>{
          const d=r(),spread=(color===tint?1:.5)*(32+d*97)
          mark(x+jitter(spread)*r(),h+2+d*(H-h),r()*(8+19*d),0,.4+r()*d*3)
        })
      }
    }
  }

  // Loose clusters, with a bias towards one lit edge. Varying both leaf
  // and branch scale keeps a line of distant trees from reading as a hedge.
  function crown(x,y,w,h,colors,light=1,n=42) {
    const [dark,mid,bright]=colors
    const points=[]
    for(let i=0;i<16;i++){
      const a=i*PI/8,d=.68+jitter(.22)
      points.push(x+w*d*cos(a),y+h*d*sin(a))
    }
    shape(dark,points,.93)
    for(const [color,offset,alpha] of [[dark,0,.91],[mid,.34,.82],[bright,.65,.79]]){
      paint(color===bright?n*.55:n,color,alpha,()=>{
        const a=r()*PI*2,d=Math.sqrt(r())*(1-.48*offset)
        const u=d*cos(a)+light*offset*.55,v=d*sin(a)-offset*.62
        mark(x+u*w,y+v*h,w*(.05+.23*r()),h*jitter(.13),Math.min(w,h)*(.06+r()*.22))
      })
    }
  }
  function* tree(x,y,h,w,colors,lean=0,light=1) {
    const dark=colors[0],X=x+lean
    twig(dark,x,y,X,y-h*.79,h*.035,.35)
    twig(colors[1],x+light*h*.019,y,X+light*h*.007,y-h*.79,h*.008)
    const boughs=[],count=h>130?11:7
    for(let i=0;i<count;i++){
      const pos=i/count,a=(i%2?1:-1)*(.46+r()*.42)*Math.sqrt(1-pos)
      const u=X+a*w,v=y-h*(.46+.49*pos+jitter(.074))
      const q=.24+pos*.48+jitter(.08),k=x+a*w*.43+jitter(w*.17),l=y-q*h-h*r()*.18
      twig(dark,x+lean*q/.79,y-q*h,k,l,h*.018,.62)
      twig(dark,k,l,u,v,h*.012,.16)
      boughs.push([u,v,w*(.34+.31*r()),h*(.111+.092*r())])
    }
    for(const [u,v,a,b] of boughs){
      yield
      crown(u,v,a,b,colors,light,h>130?30:10)
    }
  }
  function pine(x,y,h,ink,light) {
    const bend=jitter(.08)
    twig(ink,x,y,x+bend*h,y-h,h*.012)
    for(let i=0;i<20;i++){
      const v=.24+.74*i/20,dir=i%2?1:-1,w=h*(1.15-v)*(.1+r()*.17)*dir
      const u=x+bend*h*v,t=y-h*v
      twig(ink,u,t,u+w,t+.047*h,h*.008)
      paint(14,ink,.91,()=>{
        const d=r()
        mark(u+d*w,t+.041*h*d+jitter(h*.033),w*(.06+r()*.28),h*jitter(.021),h*(.009+.02*r()))
      })
      paint(5,light,.52,()=>mark(u+w*r(),t+jitter(.024*h),w*.22,-.003*h,.01*h))
    }
  }

  function rock(x,y,s,dark,face,light) {
    const h=(.38+r()*.48)*s,u=jitter(s*.36)
    shape(dark,[x-s,y,x-.83*s,y-.67*h,x+u,y-h,x+.68*s,y-.81*h,x+s,y,x-.35*s,y+h*.09])
    shape(face,[x-s,y,x-.83*s,y-.67*h,x+u,y-h,x+.48*s,y-.62*h,x+u,y-h*.12],.89)
    shape(light,[x-.86*s,y-.61*h,x+u,y-h,x+.64*s,y-.8*h,x+.09*s,y-.69*h],.9)
  }
  function grass(x,w,base,height,colors,n=160,wind=0) {
    for(const color of colors){
      paint(n,color,.85,()=>{
        const u=x+r()*w,y=base(u),h=height*(.13+r()**2)
        const dx=h*(wind+jitter(.58))
        c.moveTo(u-h*.046,y)
        c.lineTo(u+dx*.32,y-h*.58)
        c.lineTo(u+dx,y-h)
        c.lineTo(u+dx*.42,y-h*.58)
        c.lineTo(u+h*.048,y)
        c.closePath()
      })
    }
  }

  // Morgendis — a dark skerry below banks of evaporating mist.
  function* mist() {
    const h=414
    yield* sky(h,['#63869b','#c4cbd0','#ffdfb6'])
    yield
    cloud(-50,157,505,39,'#b1b5bc','#ffe5c9')
    yield
    cloud(332,233,355,20,'#bdbabe','#fff1d2')
    glow(409,295,231,'#ffdea2c9')
    glow(409,295,99,'#fff1c7d4')
    disc(409,295,25,'#fffbe1')
    yield
    for(let i=0;i<3;i++){
      const top=x=>320+i*32+24*sin(x*.008+i*2)+7*sin(x*.027+i)
      hills(h,top,['#9da8ac','#768f95','#587779'][i],3+i)
      shape(wash(290+i*29,384+i*15,'#f8dfc400','#f5e1ccec'),[0,265,W,265,W,h,0,h])
    }
    yield
    const bank=x=>397-18*cos(x*.011)+8*sin(x*.026)
    hills(h,bank,'#6a8083',4)
    for(const [x,t] of [[573,55],[587,35],[609,82],[631,63]]){
      yield
      pine(x,bank(x)+7,t,'#627b7d','#899795')
    }
    shape(wash(349,h,'#faeacc00','#fbe9d2cf'),[0,349,W,349,W,h,0,h])
    for(const [x,t] of [[12,168],[49,130],[89,233],[115,116],[151,183],[178,105],[208,67]]){
      yield
      pine(x,405,t,'#2d4d52','#637576')
    }
    shape('#29454a',[0,375,93,382,174,391,208,403,250,409,287,h,0,h])
    for(let i=0;i<33;i++){
      const x=r()*255
      rock(x,400+x*.047+jitter(4),4+r()*16,'#263f45','#40595b','#917f68')
    }
    paint(70,'#4c6059',.77,()=>mark(r()*156,388+jitter(8),r()*14,jitter(2),r()*4))
    glow(400,370,142,'#ffe7be8c')
    yield
    yield* water(h,['#ffdcb7','#92a9ad','#365d6a'],.44,[409,'#ffc681'])
    yield
    gulls(490,258,.58,'#506370')
    yield* rockyShore()

    function* rockyShore() {
      shape('#1d3740',[180,H,388,714,488,659,532,637,589,634,640,594,640,H])
      for(let i=0;i<25;i++){
        const x=246+415*r()
        rock(x,891-x*.43+jitter(13),7+r()*28,'#192f37','#375054','#97836c')
      }
      yield
      grass(325,340,x=>897-x*.4+jitter(23),117,['#213c40','#414f43','#907650'],130,-.25)
      for(let i=0;i<21;i++){
        const x=415+235*r(),y=905-x*.39,dx=jitter(34)-32,t=91+r()*126
        twig('#43392f',x,y,x+dx,y-t,1.6,.4)
        twig('#573e32',x+dx,y-t,x+dx*1.13,y-t*1.13,3,.78)
      }
      yield
      grass(362,294,()=>784+r()*21,122,['#152d34','#243f3d','#445147'],84,.13)
      for(const [x,y,a] of [[292,757,47],[347,741,30],[409,724,36],[397,744,20],[542,696,44],[589,675,34]])
        rock(x,y,a,'#172d33','#354546','#ab926b')
    }
  }

  // Engen — the two wheel ruts and the fence meet below the farmhouse.
  function* meadow() {
    yield* sky(378,['#497caa','#89b7ca','#fff2c9'])
    cloud(-70,248,405,135,'#96a4b0','#fff3db')
    cloud(213,169,435,118,'#acb8bf','#fffced')
    cloud(376,283,390,56,'#b1b6b5','#fff5dc')
    hills(398,x=>347+11*sin(.015*x),'#829a93',4)
    hills(415,x=>371+12*cos(.021*x),'#566f5b',7)
    const distant=['#384f40','#5a7043','#94a257']
    for(const [x,t] of [[327,62],[342,81],[355,55],[489,42],[514,51]])
      yield* tree(x,384,t,t*.19,distant,3,-1)
    shape('#eee0b9',[366,381,366,360,382,344,455,349,472,361,472,385])
    shape('#a54e35',[359,363,377,343,455,346,441,364])
    shape('#6d4332',[441,364,455,346,473,362,469,364,456,352,445,365])
    shape('#ab9c79',[444,364,456,352,469,364,469,384,444,384])
    for(const x of [371,386,401,419,432,453])shape('#47493d',[x,369,x+5,369,x+5,375,x,375])
    shape('#9b573d',[395,349,395,336,402,336,402,349])
    const ridge=x=>388+9*sin(x*.012)
    hills(H,ridge,wash(380,H,'#ccbd60','#959939','#404f2e'),1)
    shape('#788635',[0,398,313,414,531,402,640,383,640,444,0,472],.81)
    shape('#daba46',[0,432,278,417,467,449,640,457,640,532,0,600],.67)
    for(const color of ['#586526','#f8db6b','#8b933d','#ecba59']){
      paint(377,color,.54,()=>{
        const x=W*r(),d=r(),y=ridge(x)+d*374
        mark(x,y,4+r()*21,1-4*d+jitter(2),1+r()*5*d)
      })
    }
    paint(95,'#3b5229',.68,()=>mark(160+jitter(137),467+jitter(11),r()*34,jitter(2),6*r()))
    yield* tree(137,467,209,124,['#273f2e','#51662e','#95a03a'],-12,1)
    paint(230,'#b3b74e',.67,()=>{
      const u=jitter(1),v=jitter(1)
      if(u*u+v*v<1)mark(146+u*130,306+v*80,2+r()*5,jitter(3),1+r()*2)
    })
    const trail=d=>402+102*sin(4.7*d)-148*d
    for(const dir of [-1,1]){
      paint(490,'#ead48a',.67,()=>{
        const d=r(),w=1+31*d*d
        mark(trail(d)+dir*(5+d*d*68)+jitter(w),390+d*380,w*r()+3,d*jitter(8),1+r()*5*d)
      })
    }
    pastureFence()
    for(let i=0;i<7;i++){
      const d=(i+1)/7
      grass(0,W,()=>477+d*302+jitter(26),13+d*d*77,['#55632c','#8d932f','#e3c157'],110,.23)
    }
    for(const color of ['#fdf1bc','#b73822','#ff6730','#f4e3b2']){
      paint(114,color,.94,()=>{
        const d=r(),x=r()*W,w=(.7+4.4*d*d)*(.5+r())
        if(Math.abs(x-trail(d))>82*d)mark(x,476+d*290,w,jitter(w*.7),w*.68)
      })
    }

    function pastureFence() {
      let prev
      for(const d of [.02,.06,.12,.205,.33,.52,.79]){
        const x=422+192*d+41*sin(4*d),y=394+342*d,s=9+123*d,top=x+jitter(s*.09)
        if(prev){
          for(const v of [.37,.76])twig('#705236',prev.x,prev.y-v*prev.s,x,y-v*s,prev.s*.044,1.4)
        }
        twig('#4d3924',x,y,top,y-s,.066*s,.9)
        twig('#b38851',x-s*.048,y,top-s*.048,y-s,.021*s,.86)
        prev={x,y,s}
      }
    }
  }

  // Skovbrynet — light through a gap in tall beeches.
  function* forest() {
    yield* sky(470,['#698c99','#b9cac2','#ffe8ab'])
    yield
    glow(467,309,260,'#fff5b4db')
    hills(503,x=>383+32*sin(x*.018),'#9aa576',8)
    for(let i=0;i<19;i++){
      yield
      const x=75+r()*556,h=60+r()*151,dx=jitter(18)
      twig('#786d46',x,474,x+dx,470-h,h*.03,.3)
      crown(x+dx,470-h,h*.35,h*.42,['#76855f','#949e5e','#b9b252'],1,23)
    }
    glow(454,392,216,'#ffebb0ad')
    hills(H,x=>465+10*sin(x*.012),wash(450,H,'#d7c45e','#72803a','#2a3927'),2)
    yield
    const track=d=>413+65*sin(6.6*d)-242*d*d
    yield* forestPath()
    const leaves=['#293e29','#506326','#99a03b']
    for(const [x,y,t] of [[314,491,281],[259,512,390],[213,519,311],[561,487,309],[621,526,450],[55,543,510]]){
      yield
      yield* tree(x,y,t,.245*t,leaves,jitter(40),x>400?-1:1)
    }
    for(let i=0;i<6;i++){
      const y=537+41*i
      paint(73,'#283035',.29,()=>{
        const x=r()*W
        mark(x,y-.15*x+jitter(9),23+r()*57,-7,4+r()*8)
      })
    }
    function beech(x,y,h,w,lean) {
      const trunk=t=>x+t*lean+w*.34*sin(t*11)
      const radius=t=>w*(.98-.61*t+1.6*Math.exp(-52*t))
      for(let j=0;j<7;j++){
        const d=(j-3)*w
        twig('#302e21',x,y-27,x+d*.61,y+13+jitter(16),w*.52)
      }
      for(let i=0;i<8;i++){
        const t=.31+r()*.64,u=trunk(t),v=y-t*h
        const dx=(i%2?1:-1)*h*(.12+r()*.22)
        twig('#36362a',u,v,u+dx*.54,v-h*.08,w*.43,.56)
        twig('#36362a',u+dx*.54,v-h*.08,u+dx,v-h*.26,w*.24,.14)
        twig('#36362a',u+dx*.54,v-h*.08,u+dx*1.33,v-h*.14,w*.15)
      }
      const bark=['#242b24','#37372c','#56503e','#7c7151','#a18e62']
      for(let i=0;i<bark.length;i++){
        const edge=[]
        for(let j=0;j<=36;j++){
          const t=j/36
          edge.push(trunk(t)-radius(t)*[1,.49,.06,-.57,-.85][i]+jitter(w*.05),y-t*h)
        }
        for(let j=36;j>=0;j--){
          const t=j/36
          edge.push(trunk(t)+radius(t),y-t*h)
        }
        shape(bark[i],edge)
      }
      for(const color of ['#2b2b25','#b2996c']){
        paint(94,color,.42,()=>{
          const t=r()
          mark(trunk(t)+jitter(radius(t)),y-h*t,jitter(3),3+r()*w*.56,1+r()*w*.14)
        })
      }
    }
    yield
    beech(196,554,620,19,-34)
    beech(42,593,653,34,11)
    yield
    beech(127,654,701,46,-82)
    beech(620,551,625,27,67)
    yield* forestFoliage()

    function* forestPath() {
      const path=[]
      for(let i=0;i<=60;i++){
        const d=i/60
        path.push(track(d)-6-d*d*143,457+d*308)
      }
      for(let i=60;i>=0;i--){
        const d=i/60
        path.push(track(d)+6+d*d*135,457+d*308)
      }
      shape(wash(457,H,'#f3db8e','#bf9356','#7c5e40'),path)
      yield
      for(const color of ['#eece83','#59472f','#c3965a']){
        paint(290,color,.4,()=>{
          const d=r()
          mark(track(d)+jitter(8+d*d*155),457+d*308,2+r()*d*30,jitter(4),1+r()*d*4)
        })
      }
    }

    function* forestFoliage() {
      for(let i=0;i<27;i++){
        yield
        const x=r()*W,y=r()*(x<330?296:140)
        crown(x,y,51+r()*89,38+r()*47,leaves,1,39)
      }
      for(let i=0;i<16;i++){
        yield
        const x=pick([r()*179,511+r()*142])
        crown(x,470+r()*226,24+r()*54,24+r()*35,leaves,x>400?-1:1,23)
      }
      yield
      for(const color of ['#344022','#81872a','#c8bc48']){
        paint(240,color,.84,()=>{
          const d=r(),x=r()*W
          if(Math.abs(x-track(d))>31+150*d*d)mark(x,458+d*308,jitter(10),-6+jitter(7),1+r()*3)
        })
      }
      for(let i=0;i<24;i++){
        yield
        const x=r()*W,y=480+r()*270
        paint(16,'#ffe087',.47,()=>mark(x+jitter(35),y+jitter(12),5+r()*14,-r()*3,1+3*r()))
      }
      yield
      for(const color of ['#293e25','#c1be53']){
        paint(348,color,.64,()=>{
          const x=r()*W,y=r()*(x<341?303:125)
          mark(x,y,1+r()*6,-2+jitter(4),1+r()*3)
        })
      }
      glow(470,292,190,'#fff6b05e')
    }
  }

  // Ved vandet — evening, a clinker dinghy and a weathered timber landing.
  function* harbour() {
    const h=365
    yield* sky(h,['#485979','#a5818a','#f7a16e','#ffdb84'])
    cloud(-100,135,486,64,'#4e4b66','#ab7881')
    cloud(297,204,413,49,'#875969','#e38d6b')
    cloud(-100,276,360,28,'#945e67','#ffc076')
    glow(233,309,211,'#ffb541c7')
    glow(233,309,89,'#ffdf67b8')
    disc(233,309,27,'#fff8c5')
    hills(h,x=>351+6*sin(x*.019),'#b77665',1.5)
    hills(h,x=>353+22*sin(x*.008),'#765461',2)
    hills(h,x=>317+78*sin(x*.006),'#433c4d',3)
    for(const color of ['#805461','#342f42']){
      paint(167,color,.57,()=>{
        const x=463+r()*188,y=317+78*sin(x*.006)
        mark(x,y+3+r()*(360-y),4+r()*14,jitter(3),1+r()*5)
      })
    }
    glow(227,345,126,'#ff9b4ea8')
    disc(233,309,26,'#fff7bd',.96)
    yield* water(h,['#ef9851','#ad6b61','#594258','#222e47'],.28,[233,'#ffb335'])
    gulls(424,251,.9,'#503f46')
    dinghy()
    timberLanding()
    shape('#252236',[371,H,515,734,602,706,W,672,W,H])
    grass(425,240,x=>802-(x-425)*.38+jitter(22),115,['#272331','#42303b','#734030'],105,-.42)
    for(let i=0;i<16;i++){
      const x=405+239*r()
      rock(x,901-x*.35+jitter(10),7+r()*25,'#171c2c','#3c3042','#b77350')
    }

    function dinghy() {
      // Reflected hull and dark underside, with a bright line on the gunwale.
      paint(158,'#382f3e',.69,()=>{
        const x=327+r()*237
        mark(x,564-.22*(x-327)+jitter(18),10+r()*28,0,2+r()*5)
      })
      shape('#1e2631',[315,515,370,497,459,480,555,471,536,513,476,541,386,555,340,553])
      shape('#805040',[319,516,364,495,483,478,555,471,495,498,414,518,351,527])
      shape('#3b3240',[328,517,390,497,518,478,459,501,366,522])
      shape('#bc7c49',[379,502,395,497,424,510,411,516])
      shape('#b57b4e',[444,486,457,484,479,496,467,502])
      shape('#536067',[337,528,414,521,493,501,555,472,538,499,469,526,387,543,344,543])
      shape('#ffd898',[314,513,345,523,409,518,501,495,557,468,555,475,501,501,413,523,342,529])
      twig('#f1b676',345,544,463,527,1.7)
      twig('#e7ab68',463,527,542,495,1.3)
      twig('#2c2831',318,518,284,539,1.6,1)
      twig('#2c2831',284,539,212,528,1.6,1)
    }

    function timberLanding() {
      shape('#27212c',[0,H,0,668,189,517,287,517,292,542,221,H])
      const left=d=>194-351*d,right=d=>287-78*d
      for(let i=0;i<15;i++){
        const d=(i/15)**1.85,e=((i+1)/15)**1.85,y=517+255*d,Y=517+255*e
        shape(pick(['#805546','#72504b','#684848']),[left(d),y,right(d),y,right(e),Y-2,left(e),Y-2])
        twig('#f1ad6c',left(d),y,right(d),y,.75+d,.5)
        paint(15,'#e6a764',.4,()=>mark(left(d)+10+r()*(right(d)-left(d)-20),y+r()*(Y-y),r()*13,0,.8))
        paint(7,'#3b2c37',.56,()=>mark(right(d)-14-r()*55,y+r()*(Y-y),1+r()*12,0,1.3))
      }
      for(const d of [0,.31,.89]){
        for(const x of [left(d),right(d)]){
          const y=520+254*d,a=7+11*d,t=47+82*d
          const end=x===left(d)?y:y+33
          twig('#271f28',x,end,x-3,y-t,a,1)
          twig('#9e6643',x-a*.77,end,x-a*.77-3,y-t,a*.22,1)
          paint(11,'#503238',.82,()=>mark(x+jitter(a*.7),y-r()*t,0,r()*10,.8))
          shape('#e6a064',[x-3-a,y-t,x-4,y-t-3,x-3+a,y-t,x-2,y-t+2])
        }
      }
    }
  }

  // Kystlys — chalk bluffs, green shallows and scudding Baltic clouds.
  function* coast() {
    const h=342
    yield* sky(h,['#296791','#539dc0','#abd4dc','#fff2cb'])
    cloud(-83,235,365,136,'#a1b7c3','#fffdf0')
    cloud(140,292,258,54,'#a4b6bb','#fff9ec')
    cloud(355,125,373,99,'#93b7c7','#fff8e6')
    yield* water(h,['#40718b','#418f9b','#80bba9','#c5cfa5'])
    shape('#eee8ca',[74,392,100,352,100,392,104,348,119,392])
    shape('#433f42',[72,394,124,394,112,400,79,399])
    twig('#675044',101,395,102,346,1)
    gulls(252,182,1.14,'#465766')
    chalkBluffs()
    const beach=d=>589-566*d+62*sin(d*5)
    const sand=[W,489]
    for(let i=0;i<=70;i++)sand.push(beach(i/70),489+i*4)
    shape(wash(490,H,'#b2a287','#fee6b5','#b19373'),[...sand,W,769])
    for(let i=0;i<7;i++){
      const y=387+41*i
      paint(93,'#fff8e2',.63,()=>{
        const x=r()*W
        if(x<(y<505?181+(y-375)*2.8:beach((y-489)/280)-50))mark(x,y+sin(x*.027+i)*5+jitter(4),3+r()*14,jitter(2),r()*2.2)
      })
    }
    for(const color of ['#789d95','#fff6db','#fffdf0']){
      paint(442,color,.84,()=>{
        const d=r(),x=beach(d)-r()*(color==='#789d95'?75:43)
        mark(x,489+d*280+jitter(6),r()*21,-2-r()*5,1+r()*4)
      })
    }
    for(let i=0;i<137;i++){
      const d=r()
      rock(beach(d)+r()*288,490+d*279,2+d*r()**3*23,'#554f4a','#978974','#fff0cd')
    }
    for(const [x,y,a] of [[152,652,24],[187,661,16],[104,683,13],[320,619,32],[357,608,15],[382,580,11],[39,544,13]]){
      rock(x,y,a,'#384449','#777673','#d7c6ae')
      paint(12,'#fff6dc',.88,()=>mark(x+jitter(a),y+jitter(4),r()*a,0,1.3))
    }
    shape('#636239',[172,H,345,673,437,624,566,599,640,571,640,H])
    for(let i=0;i<6;i++){
      grass(188,492,x=>833-x*.41+32*i+jitter(23),64+i*9,['#42492d','#8c893d','#d5b658','#f5d490'],64,-.67)
    }

    function chalkBluffs() {
      const trees=['#254644','#46633c','#8a963d']
      for(const [x,y,w,t] of [[208,375,207,81],[309,403,208,137],[402,440,291,206],[532,492,198,311]]){
        const base=u=>y+(u-x)*.12,top=u=>y-t-(u-x)*.19+8*sin(.054*u)
        const foot=x+t*.16
        shape('#677e88',[x,y,foot,top(foot),x+w,top(x+w),x+w,base(x+w)])
        for(let i=0;i<12;i++){
          const u=foot+i*w/12,v=top(u),b=base(u),a=w*(.09+r()*.2)
          const color=pick(['#ded7be','#ffefcc','#a9aba4','#f4e4c4','#b9bbb2'])
          const edge=[u,v,u+a,v-jitter(7),u+a*.8,v+t*.67,u+a,b,u-t*.14,b]
          for(let j=1;j<=9;j++)edge.push(u-t*.14*(1-j/10)**3+jitter(a*.17),b-(b-v)*j/10)
          shape(color,edge)
          for(const tint of ['#695f55','#ffefd0']){
            paint(18,tint,.31,()=>{
              const d=.06+.84*r()
              mark(u+a*r()-.1*t*d**3,v+d*(b-v),jitter(4)-2,r()*t*.11,1+r()*5)
            })
          }
        }
        for(let u=foot;u<x+w+30;u+=14)crown(u,top(u),16+t*.053,9+r()*t*.1,trees,-1,17)
        for(let i=0;i<32;i++){
          const u=x+r()*w
          rock(u,base(u)+jitter(4),3+t*r()*.091,'#444f51','#85847a','#d6cbb1')
        }
        if(t<200)glow(foot,y-58,163,t<100?'#9ab6cadb':'#a7c3d17a')
      }
    }
  }

  const scenes=[mist,meadow,forest,harbour,coast]
  yield* scenes[index]()
  // Dry brush flecks across the washes and a little tooth in the shadows.
  for(const color of ['#fff8de','#252234']){
    yield
    paint(610,color,.066,()=>mark(r()*W,r()*H,1+r()*6,-r()*2,.5+r()*1.8))
  }
  c.globalAlpha=1
  return canvas
}
