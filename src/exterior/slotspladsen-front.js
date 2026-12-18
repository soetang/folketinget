import {outerW,outerE,innerW,innerE,courtZ,towerHalf,towerZ} from './palace-plan.js'
import {streetFanlight} from './transoms.js'
import * as T from 'three'

const P=Math.PI

export function buildSlotspladsenFront(geometry,facades,{out}){
  const {batch,obj,box,orb,texturedTriangles,paint,iron,dark}=geometry
  const {stones,granite,mould,chalk,panes,scroll,archRing,glazing,bayGlass,palaceSeam,palace,courtAxes,westAxes,
    eastAxes}=facades

  // Slotspladsen — positive relief projects towards the square.
  const Z=-78.5,sides=[-1,1]
  const B=(m,x,y,v,w,h,d,a=0)=>box(m,x,y,Z-v,w,h,d,0,0,a)
  const O=(m,x,y,v,w,h,d,a=0)=>orb(m,x,y,Z-v,w,h,d,0,0,a)
  const curl=(x,y,v,k)=>obj(scroll,mould,x,y,Z-v,k,k,2)
  const ash=stones[9],grey=stones[10],pale=stones[8],soot=0x5c514c
  const oak=0x39211b

  stoneCourses()
  entranceArch()
  windowBays()
  glazing.submit()

  const grain=shaftMap(false)
  const pink=new T.MeshStandardMaterial({map:grain,color:0xcfb7ae,roughness:.73,vertexColors:true})
  const graphite=new T.MeshStandardMaterial({map:shaftMap(true),color:0xf0f3ff,roughness:.39,vertexColors:true})
  const lower=shaft(false),upper=shaft(true)
  lowerColonnade()
  balconyCornice()
  balconyBalustrade()
  frenchDoors()
  upperColonnade()
  carvedPediment()

  batch.scene=out
  mansard()

  function relief(shape,m,x,y,v,d){
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:24})
    obj(g,m,x,y,Z-v,1,1,1)
  }

  function arch(m,x,y,v,r,h,t,d,start=0,end=P){
    const a=new T.Shape()
    a.absellipse(0,0,r+t,h+t,start,end,false)
    a.absellipse(0,0,r,h,end,start,true)
    a.closePath()
    relief(a,m,x,y,v,d)
  }

  function stoneCourses(){
    B(soot,0,16.5,-.4,15,17,.8)
    for(let s of sides){
      B(soot,s*5.1,4,-.4,4.8,8,.8)
      for(let [y,h,d,m] of [[.28,.56,.63,mould],[.61,.12,.74,granite],[7.54,.26,.62,mould],[7.87,.4,.8,granite]])
        B(m,s*5,y,.21,5,h,d)
    }
    for(let j=0;j<36;j++){
      const [a,first,count]=j<12?[2.5,0,8]:[0,8,4]
      const lo=j*.7,h=Math.min(.7,25-lo),n=j%2?4:5,w=(7.5-a)/n
      for(let s of sides)for(let k=0;k<n;k++){
        let d=.37+.022*Math.sin(13*j+7*k+s)
        B(stones[first+(3*j+k+s+1)%count],s*(a+(k+.5)*w),lo+h/2,d/2,w-.014,h-.014,d)
      }
    }
  }

  function entranceArch(){
    // Square-side springers and round head below the projecting balcony.
    const R=2.5,H=2.31,Y=4.81
    const spandrel=new T.Shape()
    spandrel.moveTo(-R,8.4-Y);spandrel.lineTo(-R,0)
    spandrel.absellipse(0,0,R,H,P,0,true);spandrel.lineTo(R,8.4-Y);spandrel.closePath()
    relief(spandrel,ash,0,Y,.39,1.19)
    streetFanlight(geometry,Z-.23,Y,R,H)
    arch(oak,0,Y,.38,R-.14,H-.14,.14,.27)
    arch(granite,0,Y,.58,R,H,.28,.25)
    arch(mould,0,Y,.65,R+.22,H+.22,.09,.16)
    for(const s of sides){
      B(granite,s*2.65,Y/2,.32,.46,Y,.58)
      B(mould,s*2.65,Y-.12,.41,.61,.24,.71)
    }
  }

  function windowBays(){
    // The exposed face here points towards -Z, unlike the unrotated boxes.
    function bar(x,y,v,w,h,d){
      obj(glazing.profile,glazing.paint,x,y,Z-v,w,h,d,P)
    }

    function roundWindowHead(x,top,hi,r,v){
      const cap=new T.Shape()
      cap.absarc(0,0,r,0,P,false);cap.closePath()
      // The extruded cap UVs are in metres. Stay inside this room's
      // atlas tile and continue the upper part of the window behind the arch.
      const fan=new T.ExtrudeGeometry(cap,{depth:.16,bevelEnabled:false,curveSegments:24})
      const {uv,position}=fan.attributes
      for(let i=0;i<position.count;i++)
        uv.setXY(i,.5-position.getX(i)/(2*r),1-position.getY(i)/(2*r))
      obj(fan,bayGlass[1],x,top,Z-v-.072,1,1,1)
      arch(chalk,x,top,v+.2,r-.07,r-.07,.08,.14)
      arch(granite,x,top,v+.24,r,r,.28,.44)
      for(let j=-1;j<=1;j++){
        let l=Math.sqrt(1-j*j/4)*r
        bar(x+j*r/2,top+l/2,v+.12,.052,l,.1)
      }
      B(ash,x,hi+.09,v+.27,.39,.47,.23)
    }

    function windowBay(x,lo,hi,w,round=false){
      const r=w/2,top=hi-(round?r:0),h=top-lo,y=lo+h/2,v=.49
      B(soot,x,y,v-.08,w+.28,h+.18,.22)
      const n=Math.round(h/.54)
      glazing.glaze(bayGlass[1],x,Z,P,lo,top,w,n,{depth:v+.072})
      for(let s of sides){
        B(ash,x+s*(r+.14),y,v,.28,h+.16,.48)
        B(mould,x+s*(r+.24),y,v+.25,.065,h+.08,.09)
        bar(x+s*(r-.04),y,v+.14,.094,h,.14)
        bar(x+s*r*.5,y,v+.11,.036,h,.085)
      }
      glazingBars()
      if(round)roundWindowHead(x,top,hi,r,v)
      else B(granite,x,hi+.12,v+.04,w+.6,.24,.52)
      B(mould,x,lo-.12,v+.04,w+.7,.22,.59)
      B(pale,x,lo-.035,v+.1,w+.78,.095,.69)

      function glazingBars(){
        bar(x,y,v+.14,.098,h,.13)
        for(let j=0;j<=n;j++){
          const frame=j===0||j===n||j===Math.round(n*.6)
          bar(x,lo+h*j/n,v+.12,w,frame?.105:.036,.1)
        }
      }
    }

    function atticSash(x){
      // The little two-light attic sashes have dark joinery.
      B(mould,x,16.94,.45,1.81,1.21,.22)
      B(panes[0],x,16.94,.59,1.58,.91,.08)
      for(let j=-2;j<=2;j++)B(iron,x+.39*j,16.94,.66,j%2?.035:.078,.98,.08)
      for(let j=-1;j<=1;j++)B(iron,x,16.94+.46*j,.66,1.62,j?.074:.039,.08)
      B(granite,x,16.37,.59,1.98,.09,.38)
    }

    for(let s of sides){
      let x=s*5.42
      windowBay(x,2.1,5.6,2.05,true)
      windowBay(x,9.1,14.7,2.15)
      atticSash(x)
      const shell=new T.Shape()
      shell.absellipse(0,0,1.37,1.231,0,P,false);shell.closePath()
      relief(shell,stones[12],x,14.82,.687,.373)
      B(mould,x,14.884,.623,3.018,.12,.554)
      O(ash,x,15.395,.692,.409,.429,.083)
    }
    for(let x of [-5.42,0,5.42]){
      windowBay(x,19.6,23.1,2.04)
      if(!x)continue
      for(let s of sides)curl(x+s*.87,19.29,.69,1.55)
      for(let j=-4;j<=4;j++)O(grey,x+j*.19,19.04+.014*j*j,.62,.135,.13,.12)
    }
    for(let [y,h,d,m] of [[24.4,.32,.82,mould],[24.8,.33,1.03,granite],[25.16,.19,1.22,dark]])B(m,0,y,.21,15,h,d)
  }

  // Monolithic shafts: uninterrupted grain up the rose granite and white
  // quartz running through the dark pair. Keep the two maps periodic in azimuth.
  function shaftMap(veined){
    const map=paint(256,512,c=>{
      const image=c.createImageData(256,512),p=image.data
      let seed=1471
      const noise=()=>((seed=seed*16807%2147483647)/2147483647)-.5
      for(let y=0,i=0;y<512;y++)for(let x=0;x<256;x++,i+=4){
        const a=x*P/128,b=y*P/256
        const warp=Math.cos(3*a+5*b)+.43*Math.sin(9*a-17*b)+.19*Math.sin(29*a+39*b)
        const grain=noise(),cloud=Math.sin(a+7*b+warp)+.6*Math.cos(4*a-3*b+warp)
        let f=220+cloud*5+grain*43-49*(grain<-.43)
        if(veined){
          const seam=Math.abs(Math.sin(3*b+1.63*Math.cos(a)+.21*warp+.095*cloud+.15*grain))
          f=68+cloud*7+grain*19+Math.max(0,1-4*seam)**2*(52+grain*58)
        }
        p[i]=f;p[i+1]=f;p[i+2]=f;p[i+3]=255
      }
      c.putImageData(image,0,0)
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    return map
  }

  function lowerColonnade(){
    for(let s of sides){
      for(let u of [3.05,3.98]){
        const x=s*u
        facades.footprints.push([x,Z-1.62,.925,1.065])
        for(let [y,w,h,m] of [[.075,.925,.15,mould],[.464,.898,.628,ash],[.81,.92,.064,grey],[.881,.925,.08,granite],
          [7.119,.916,.082,mould],[7.29,.924,.117,grey]])
          B(m,x,y,1.62,w,h,w+.14)
        obj(lower,pink,x,.92,Z-1.62,1,1,1)
        B(ash,x,7.194,1.62,.83,.135,.89)
        for(let j=-3;j<=3;j++)B(granite,x+j*.122,7.193,2.095,.079,.13,.098)
      }
      facades.footprints.push([s*7.04,Z-.56,.9,.56])
      B(grey,s*7.04,3.66,.56,.9,7.32,.56)
      B(ash,s*7.04,7.13,.77,.91,.38,.84)
    }
  }

  function balconyCornice(){
    // The projecting middle bay steps forward again over each pair.
    for(let [y,h,d,m] of [[7.4,.14,2.21,grey],[7.5,.06,2.15,mould],[7.59,.12,2.26,granite],
      [7.83,.36,2.13,ash],[8.055,.09,2.25,mould],[8.18,.16,2.43,grey],[8.33,.14,2.55,pale],[8.435,.07,2.48,mould]]){
      B(m,0,y,d/2,15,h,d)
      B(m,0,y,d+.26,9.24,h,.52)
      for(let s of sides)B(m,s*3.55,y,d+.59,1.98,h,.14)
    }
    for(let j=-31;j<=31;j++){
      const u=Math.abs(j*.234)
      B(granite,j*.234,8.068,u>4.62?2.27:u>2.56?2.93:2.79,.124,.135,.18)
    }
    B(ash,0,7.22,.74,.52,.36,.41)
    O(grey,0,7.19,.98,.15,.16,.12)
  }

  function balconyBalustrade(){
    // Faceted double balusters and six gadrooned vases. Carve the ribs into
    // the silhouette rather than hanging a ring of spheres on each belly.
    const spindle=turned([[.163,0],[.163,.126],[.101,.185],[.089,.265],[.16,.33],[.165,.41],
      [.111,.48],[.085,.572],[.119,.607],[.119,.65],[.16,.675],[.16,.8]],8)
    const vase=flutedVase()
    const aged=new T.MeshStandardMaterial({map:grain,color:0x9b9686,vertexColors:true,roughness:.94})
    function balustrade(x,v,w,n){
      B(grey,x,8.56,v,w,.19,.43)
      B(mould,x,9.451,v,w,.078,.49)
      B(pale,x,9.56,v,w,.182,.55)
      for(let i=0;i<n;i++)obj(spindle,granite,x+w*((i+.5)/n-.5),8.65,Z-v,1,1,1,P/8)
    }

    balustrade(0,2.8,5.18,11)
    for(let s of sides){
      balustrade(s*5.58,2.22,2.08,5)
      B(grey,s*7.02,8.56,1.14,.42,.19,1.82)
      B(pale,s*7.02,9.56,1.14,.51,.182,1.82)
      for(let j=0;j<3;j++)obj(spindle,granite,s*7.02,8.65,Z-.65-j*.45,1,1,1,P/8)
      for(let u of [3.05,4.05,7.02]){
        const x=s*u,v=u>5?2.2:2.59,w=u>5?.85:.985
        B(mould,x,8.555,v,w,.17,.89)
        B(ash,x,9.037,v,w-.042,.794,.827)
        B(grey,x,9.012,v+.399,w-.176,.57,.091)
        B(mould,x,9.432,v,w,.093,.886)
        B(pale,x,9.56,v,w,.182,.95)
        obj(vase,aged,x,9.65,Z-v,1,1,1)
      }
    }
  }

  function frenchDoors(){
    // Tall painted French doors set back in the shadow of the lintel.
    B(mould,0,11.67,.556,3.34,6.42,.579)
    B(soot,0,11.56,.848,2.75,6.12,.079)
    B(bayGlass[1],0,11.53,.902,2.55,5.96,.07)
    for(let s of sides){
      B(ash,s*1.41,11.56,.925,.144,6.17,.225)
      B(chalk,s*1.256,11.53,.982,.123,6.03,.106)
      B(chalk,s*.647,11.53,.974,.042,5.96,.082)
      B(chalk,s*.051,11.53,.994,.087,6.03,.124)
      B(chalk,s*.647,8.65,.988,1.226,.23,.112)
    }
    for(let j=0;j<=10;j++){
      const frame=j===0||j===5||j===10
      B(chalk,0,8.59+.59*j,frame?1.005:.979,2.54,frame?.139:.045,frame?.106:.083)
    }
    B(granite,0,14.67,.88,2.97,.176,.51)
    B(mould,0,14.805,.957,3.05,.094,.556)
    B(stones[12],0,15.024,.671,3.41,.349,.825)
  }

  function upperColonnade(){
    for(let s of sides){
      B(soot,s*2.28,11.83,.604,1.56,6.71,.56)
      B(stones[3],s*2.81,11.83,.955,.62,6.71,.55)
      // Outer piers are square, with a second, narrower return.
      for(let j=0;j<4;j++)B(stones[13],s*2.544,9.385+1.51*j,1.136,.637,1.503,.704)
      for(let [y,h,w,m] of [[8.564,.184,.754,mould],[8.705,.101,.708,ash],[14.68,.125,.76,mould],
        [14.904,.345,.739,ash],[15.134,.135,.86,grey]]){
        B(m,s*2.545,y,1.16,w,h,w+.04)
      }
      B(mould,s*1.761,8.551,1.369,.789,.16,.827)
      obj(upper,graphite,s*1.761,8.631,Z-1.369,.912,.953,.912,s*.92)
      B(mould,s*1.761,14.863,1.369,.738,.491,.764)
      B(grey,s*1.761,15.135,1.369,.85,.132,.858)
    }
    for(let [y,w,h,d,m] of [[15.269,6.46,.14,1.75,ash],[15.384,6.32,.09,1.67,mould],
      [15.632,6.16,.406,1.523,granite],[15.9,6.32,.13,1.65,grey],[16.002,6.52,.084,1.71,mould],
      [16.1,6.74,.116,1.832,ash],[16.211,6.86,.107,1.91,mould]]){
      B(m,0,y,d/2,w,h,d)
      B(m,0,y,d+.128,2.43,h,.256)
      for(let s of sides)B(m,s*2.26,y,d+.063,1.633,h,.126)
    }
  }

  function carvedPediment(){
    // A single indexed relief for the raking cornice, scroll capitals, fronds
    // and crown. Sweep a moulding along each stroke, tinting its undercuts.
    const pos=[],uv=[],rgb=[],idx=[]
    const leaf=[[-1,-1,.29],[-1,0,.34],[-.64,.52,.76],[0,1,1.16],[.52,.43,.63],[1,0,.29],[1,-1,.29]]
    function carve(s,v,points,section=leaf,steps=points.length*2){
      const line=new T.CatmullRomCurve3(points.map(([x,y,r])=>new T.Vector3(x,y,r))).getPoints(steps)
      const n=section.length
      for(let i=0;i<=steps;i++){
        const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(steps,i+1)]
        const dx=b.x-a.x,dy=b.y-a.y,k=p.z/Math.hypot(dx,dy)
        for(let j=0;j<n;j++){
          const [u,h,t]=section[j],x=s*(p.x+dy*k*u),y=p.y-dx*k*u,id=pos.length/3
          pos.push(x,y,-v-h*p.z)
          uv.push(x*.61,y*.31)
          rgb.push(.435*t,.39*t,.342*t)
          if(i&&j){
            const l=id-n-1,r=id-n,prev=id-1
            if(s<0)idx.push(l,r,id,l,id,prev)
            else idx.push(l,id,r,l,prev,id)
          }
        }
      }
    }

    function crestBacking(){
      const field=new T.Shape()
      field.absellipse(0,0,2.99,1.853,0,P,false);field.closePath()
      relief(field,stones[12],0,16.24,1.295,.96)
      // The dark cut-back edges beneath the foliage also join the crest to the wall.
      const mantle=new T.Shape()
      mantle.moveTo(-1.18,16.246)
      mantle.lineTo(1.18,16.246)
      mantle.bezierCurveTo(1.43,16.72,.877,16.975,1.283,17.713)
      mantle.bezierCurveTo(1.483,18.016,.583,18.364,.406,18.461)
      mantle.lineTo(-.406,18.461)
      mantle.bezierCurveTo(-.583,18.364,-1.483,18.016,-1.283,17.713)
      mantle.bezierCurveTo(-.877,16.975,-1.43,16.72,-1.18,16.246)
      relief(mantle,mould,0,0,1.624,1.325)
    }

    function corniceAndFoliage(s){
      const arc=[]
      for(let i=0;i<=12;i++){
        const a=.029+i*.101
        arc.push([2.987*Math.cos(a),16.188+1.891*Math.sin(a),.219])
      }
      carve(s,1.551,arc,cornice)
      shellPediment(s)
      for(let x of [1.761,2.545]){
        const v=x<2?1.747:1.55
        for(let k of sides){
          carve(s,v,[[x,14.659,.035],[x+.142*k,14.739,.091],[x+.29*k,14.933,.093],
            [x+.354*k,15.014,.06],[x+.239*k,15.025,.042],[x+.275*k,14.962,.024]])
          carve(s,v+.035,[[x,14.716,.04],[x+.077*k,14.903,.093],[x+.097*k,15.06,.023]])
        }
      }
      // The acanthus climbs from a broad lower volute into a smaller reversed one.
      carve(s,1.625,[[.96,16.742,.074],[1.125,16.645,.081],[.959,16.466,.14],[.721,16.652,.131],
        [.825,17.043,.161],[1.04,17.471,.129],[1.086,17.943,.156],[.862,18.181,.11],[.756,18.024,.058],[.871,17.999,.042]],leaf,34)
      carve(s,1.729,[[.922,16.51,.021],[.724,16.694,.043],[.846,17.058,.067],[1.014,17.535,.039],[1.126,17.913,.016]])
      for(let j=0;j<3;j++){
        const x=.796+j*.111
        carve(s,1.619,[[.772,16.786,.07],[x+.18,17.164,.093],[x+.279,17.55+.134*j,.024]])
        carve(s,1.699,[[.29,16.334,.029],[.486+.16*j,16.417,.092],[.59+.174*j,16.591+.105*j,.026]])
      }
    }

    function shellPediment(s){
      // Smaller shell pediments on the flanking lights.
      const hood=[]
      for(let i=0;i<=16;i++)hood.push([5.42+1.339*Math.cos(i*P/16),14.88+1.205*Math.sin(i*P/16),.132])
      carve(s,.783,hood,cornice)
      for(let k of sides){
        const shell=[[0,.028,.06],[.388,.162,.083],[.461,.541,.067],[.262,.836,.079],[0,.86,.036]]
        carve(s,.769,shell.map(([u,y,r])=>[5.42+u*k,14.95+y,r]))
        for(let j=0;j<3;j++){
          const u=.585+.176*j
          carve(s,.698,[[5.42+.353*k,14.974,.043],[5.42+u*k,15.13,.094],[5.42+(u+.097)*k,15.719-.171*j,.027]])
        }
      }
    }

    function royalArms(){
      // Quartered escutcheon; taper the lip to a point below the central inlay.
      const shield=new T.Shape()
      shield.moveTo(0,16.456)
      shield.bezierCurveTo(.83,16.791,.585,17.315,.676,17.979)
      shield.quadraticCurveTo(0,18.275,-.676,17.979)
      shield.bezierCurveTo(-.585,17.315,-.83,16.791,0,16.456)
      relief(shield,stones[14],0,0,1.854,.618)
      for(let s of sides){
        carve(s,1.824,[[0,16.473,.051],[.401,16.753,.059],[.587,17.151,.064],[.663,17.967,.081],[0,18.125,.054]])
        carve(s,1.734,[[.073,17.924,.061],[.311,18.187,.092],[.659,18.414,.102],
          [.747,18.228,.069],[.613,18.227,.042]])
        carve(s,1.687,[[.386,18.441,.072],[.525,18.788,.087],[.367,18.934,.078],[0,18.907,.056]])
        carve(s,1.819,[[.174,18.45,.052],[.248,18.846,.066],[0,18.98,.042]])
      }
      // Small running folds and a fluted boss suggest the much finer shield relief.
      for(let s of sides)for(let j=0;j<3;j++){
        const y=17.521+.145*j
        carve(s,1.86,[[.128,y,.018],[.259,y+.02,.042],[.404,y,.035],[.5,y+.059,.021]])
        const x=.223+.096*j
        carve(s,1.86,[[x,16.824+.075*j,.023],[x+.017,17.05+.037*j,.042],[x+.05,17.269,.022]])
      }
      B(granite,0,17.292,1.879,.075,1.557,.076)
      B(granite,0,17.363,1.881,1.196,.08,.074)
      O(ash,0,17.345,1.935,.225,.303,.074)
      for(let j=-1;j<=1;j++)B(mould,0,17.349+.096*j,2.006,.308,.038,.033)
      O(mould,0,18.714,1.577,.506,.273,.272)
      carve(1,1.855,[[0,18.449,.065],[0,18.748,.049],[0,18.977,.039]])
      B(mould,0,18.418,1.59,.931,.136,.53)
      for(let j=-3;j<=3;j++)O(grey,j*.131,18.42,1.857,.057,.063,.048)
      O(ash,0,19.017,1.735,.111,.103,.106)
      B(mould,0,19.182,1.735,.064,.209,.081)
      B(mould,0,19.207,1.736,.19,.056,.083)
    }

    crestBacking()
    const cornice=[[-1,-1.7,.32],[-1,.35,.77],[-.73,.63,1],[-.35,.67,.67],[-.18,.96,1.07],
      [.34,.96,.96],[.47,.66,.42],[.61,1.1,.65],[.77,1.32,1.06],[1,1.32,.9],[1,-1.8,.4]]
    for(let s of sides)corniceAndFoliage(s)
    royalArms()

    const carving=new T.BufferGeometry()
    carving.setIndex(idx)
    for(let [name,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
      carving.setAttribute(name,new T.Float32BufferAttribute(data,size))
    carving.computeVertexNormals()
    obj(carving,new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.93}),0,0,Z,1,1,1)
  }

  function mansard(){
    // Fold one continuous U-shaped mansard. The six eaves project beyond the cornices.
    const over=.86,F=-78.5-over,R=courtZ+over,W=(outerE-outerW)/2+over,I=(innerE-innerW)/2-over
    const Z=(F+R)/2,M=(W+I)/2,D=Z-F,L=W-M,end=7.1
    const fold=0x423e3e,lip=0x81796f,oxide=0x645d59,bronze=0x45473c,edge=0x716b56
    const sheet=palace.sheet
    const pos=[],uv=[],pitch=.73
    // At each height the three runs meet on the same pair of hips and valleys.
    // The short return at z=22 dies inside the taller palace() pavilion.
    const profile=[[0,25.22],[.42,25.52],[.79,26.01],[1.08,26.68],[1.78,29.42],[1.78,29.79],[D,38.6]]
    const sideRun=r=>r<=1.78?r:1.78+(r-1.78)*(L-1.78)/(D-1.78)
    const returnRun=r=>r<=1.78?-2.5*r:-4.45-9.31*(r-1.78)/(D-1.78)
    const bands=[[0,25.23,.14,.21,fold],[.08,25.34,.08,.23,lip],
      [1.78,29.47,.17,.29,fold],[1.78,29.62,.13,.36,oxide],[1.78,29.73,.09,.43,lip],[1.78,29.8,.07,.39,fold]]

    roofSheet()
    dormers()
    ventsAndStacks()

    function roofSheet(){
      box(fold,0,25.105,Z,2*W,.23,2*D)
      for(const k of [-1,1])box(fold,k*M,25.105,(R+end)/2,2*L,.23,end-R)
      slope(0,F,0,r=>r,r=>[-W+sideRun(r),W-sideRun(r)],true)
      // Tuck the sheet into the 15 m tower where the portal meets the court wall.
      const cheek=towerHalf-.05,towerCut=R-(towerZ-8)-.05
      slope(0,R,P,r=>r,()=>[-cheek,cheek],false,towerCut)
      for(const k of [-1,1]){
        const ordered=(u,v)=>k>0?[u,v]:[-v,-u]
        slope(0,R,P,r=>r,r=>ordered(cheek,I+sideRun(r)))
        slope(k*W,0,-k*P/2,sideRun,r=>ordered(F+r,end-returnRun(r)))
        slope(k*I,0,k*P/2,sideRun,r=>ordered(returnRun(r)-end,r-R))
        slope(k*M,end,P,returnRun,r=>[sideRun(r)-L,L-sideRun(r)],true)
        // Two valley flashings from the court corners to the ridge junctions.
        for(let i=1;i<profile.length;i++){
          const [r,y]=profile[i-1],[t,b]=profile[i]
          if(t===r)continue
          const u=sideRun(r),v=sideRun(t),diagonal=Math.hypot(v-u,t-r)
          box(fold,k*(I+(u+v)/2),(y+b)/2,R-(r+t)/2,.26,Math.hypot(diagonal,b-y)+.04,.105,
            Math.atan2(k*(v-u),r-t),Math.atan2(diagonal,b-y))
        }
      }
      const shell=texturedTriangles(pos,uv)
      obj(shell,sheet,0,0,0,1,1,1)
      for(const [m,y,h,d] of [[fold,38.6,.16,.28],[oxide,38.69,.09,.19]]){
        box(m,0,y,Z,2*M+d,h,d)
        for(const k of [-1,1])box(m,k*M,y,(Z+22)/2,d,h,22-Z)
      }
    }

    // Local u follows the gutter, depth points into the building.
    function slope(x,z,a,run,span,cap=false,start=0){
      const c=Math.cos(a),s=Math.sin(a)
      const point=(u,y,r)=>[x+c*u+s*r,y,z-s*u+c*r]
      for(const [r,y,h,d,m] of bands){
        if(r<start)continue
        const [l,hEnd]=span(r)
        box(m,...point((l+hEnd)/2,y,run(r)),hEnd-l+d,h,d,a)
      }
      for(let i=1;i<profile.length;i++){
        const [r,y]=profile[i-1],[t,b]=profile[i]
        if(t===r||t<=start)continue
        const q=Math.max(start,r),v=y+(b-y)*(q-r)/(t-r)
        const [l,h]=span(q),[left,right]=span(t),d=run(q),e=run(t)
        roofPanel(point,a,cap,[l,h,v,d],[left,right,b,e])
      }
    }

    function roofPanel(point,a,cap,[l,h,v,d],[left,right,b,e]){
      const corners=[[l,v,d],[h,v,d],[right,b,e],[left,b,e]]
      for(const k of (right-left<.001?[0,2,1]:[0,2,1,0,3,2])){
        const [u,Y,f]=corners[k]
        pos.push(...point(u,Y,f))
        uv.push(u/(pitch*8),(Y-25.22)/13.38)
      }
      standingSeams()
      if(cap)for(const [u,w] of [[l,left],[h,right]]){
        const diagonal=Math.hypot(e-d,w-u)
        box(oxide,...point((u+w)/2,(v+b)/2,(d+e)/2),.2,Math.hypot(diagonal,b-v)+.04,.16,
          a+Math.atan2(w-u,e-d),Math.atan2(diagonal,b-v))
      }

      // Intersect each standing seam with both moving edges, including widening valleys.
      function standingSeams(){
        const length=Math.hypot(e-d,b-v),angle=Math.atan2(e-d,b-v)
        for(let n=Math.ceil(Math.min(l,left)/pitch);n*pitch<Math.max(h,right);n++){
          const u=n*pitch
          let lo=0,hi=1
          if(left>l)hi=Math.min(hi,(u-l)/(left-l))
          if(left<l)lo=Math.max(lo,(u-l)/(left-l))
          if(right<h)hi=Math.min(hi,(h-u)/(h-right))
          if(right>h)lo=Math.max(lo,(u-h)/(right-h))
          if((hi-lo)*length<.02)continue
          const f=(lo+hi)/2
          obj(palaceSeam,fold,...point(u,v+(b-v)*f,d+(e-d)*f),.034,length*(hi-lo),.083,a,angle)
        }
      }
    }

    // Pressed copper hoods: a sprung crown swept out to a pair of flared ears.
    // Extrusions start at the street face and run back into the slope.
    function press(shape,depth,bevel=0){
      return new T.ExtrudeGeometry(shape,{depth,curveSegments:10,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
    }
    function roundHead(w,h,leg,depth){
      const shape=new T.Shape()
      shape.absellipse(0,0,w,h,0,P,false)
      if(leg){shape.lineTo(-w,-leg);shape.lineTo(w,-leg)}
      shape.closePath()
      return press(shape,depth)
    }

    function dormers(){
      const crown=new T.Shape()
      crown.moveTo(-1.22,-.035)
      crown.bezierCurveTo(-.95,.015,-.84,.77,0,.8)
      crown.bezierCurveTo(.84,.77,.95,.015,1.22,-.035)
      const roll=new T.TubeGeometry(new T.CatmullRomCurve3(crown.getPoints(16).map(p=>new T.Vector3(p.x,p.y,0))),24,.048,6,false)
      crown.lineTo(1.22,-.135);crown.lineTo(.92,-.135);crown.lineTo(.92,-1.58)
      crown.lineTo(-.92,-1.58);crown.lineTo(-.92,-.135);crown.lineTo(-1.22,-.135);crown.closePath()
      const hood=press(crown,1.47,.025),reveal=roundHead(.743,.475,1.52,.11),glass=roundHead(.63,.355,1.44,.07)

      function dormer(x,z,a,i){
        const y=27.58,c=Math.cos(a),s=Math.sin(a)
        const at=(u,v,q)=>[x+c*u+s*q,y+v,z-s*u+c*q]
        const B=(m,u,v,q,w,h,d)=>box(m,...at(u,v,q),w,h,d,a)
        obj(hood,bronze,x,y,z,1,1,1,a)
        obj(roll,edge,...at(0,0,-.045),1,1,1,a)
        obj(roll,iron,...at(0,-.088,-.044),1,.95,1,a)
        obj(reveal,iron,...at(0,0,-.082),1,1,1,a)
        obj(glass,panes[Math.abs(i)%4],...at(0,0,-.108),1,1,1,a)
        obj(archRing,edge,...at(0,0,-.171),.749,.489,.88,a)
        obj(archRing,chalk,...at(0,0,-.145),.619,.354,.72,a)
        for(const k of [-1,1]){
          B(bronze,k*.835,-.83,-.088,.19,1.47,.22)
          B(edge,k*.805,-.83,-.206,.044,1.39,.043)
          B(edge,k*.863,-.148,-.125,.39,.09,.31)
          B(chalk,k*.606,-.737,-.143,.053,1.46,.06)
          B(chalk,k*.31,-.58,-.142,.028,1.73,.047)
          obj(scroll,edge,...at(k*.976,-.055,-.167),.68,.68,1.55,a)
        }
        B(chalk,0,-.55,-.155,.067,1.81,.062)
        for(const v of [-1.43,-.95,-.47,0])B(chalk,0,v,-.15,1.25,v===0?.077:.047,.057)
        B(fold,0,-1.62,.19,2.18,.15,.98)
        B(edge,0,-1.515,.03,2.07,.083,.69)
        orb(edge,...at(0,.596,-.057),.086,.102,.056)
      }

      for(let i=-10;i<=10;i++)dormer(i*(outerE-outerW)/21,F+.59,0,i)
      for(const k of [-1,1]){
        for(let i=0;i<5;i++)dormer(k*(towerHalf+(i+.5)*(I+over-towerHalf)/5),R-.59,P,i)
        for(const z of courtAxes(k))dormer(k*(I+.59),z,k*P/2,Math.round(z))
      }
      for(const z of westAxes)dormer(-W+.59,z,P/2,Math.round(z))
      for(const z of eastAxes)dormer(W-.59,z,-P/2,Math.round(z))
    }

    function ventsAndStacks(){
      // Half-round louvres sit just above the sheet, beneath the covered stacks.
      const vent=roundHead(1.02,.79,0,2.43),throat=roundHead(.89,.665,0,.11)

      function stack(x,z,a){
        const c=Math.cos(a),s=Math.sin(a)
        const B=(m,u,y,q,w,h,d)=>box(m,x+u*c+s*q,y+2.82,z-u*s+c*q,w,h,d,a)
        B(oxide,0,33.47,0,2.05,5,1.72)
        B(lip,0,34.66,0,2.31,.16,2.01)
        for(const k of [-1,1]){
          for(const u of [-.94,0,.94])B(fold,u,35.34,k*.86,.048,1.21,.062)
          B(oxide,k*.96,36.29,0,.16,.63,1.72)
        }
        B(fold,0,35.98,0,2.2,.15,1.87)
        B(iron,0,36.29,0,1.84,.58,1.24)
        for(const u of [-.9,-.3,.3,.9])B(mould,u,36.29,0,.105,.55,1.79)
        B(iron,0,36.61,0,2.39,.145,2.06)
        B(fold,0,36.73,0,2.22,.105,1.92)
      }

      function louvre(x,z,a){
        const y=31.92,c=Math.cos(a),s=Math.sin(a)
        const at=(v,q)=>[x+s*q,y+v,z+c*q]
        obj(vent,oxide,x,y,z,1,1,1,a)
        obj(throat,iron,...at(0,-.073),1,1,1,a)
        obj(archRing,fold,...at(0,-.089),1,.79,1.46,a)
        for(let j=1;j<=5;j++){
          const v=j*.114
          box(bronze,...at(v,-.097),1.74*Math.sqrt(1-(v/.665)**2),.044,.092,a,.24)
        }
        box(fold,...at(-.018,.14),2.17,.094,.52,a)
      }

      for(let i=0;i<8;i++){
        const x=(i-3.5)*10.92
        louvre(x,F+4.87,0)
        stack(x,Z,0)
      }
      for(const k of [-1,1])for(let i=0;i<5;i++){
        const z=-56+11.5*i
        louvre(k*(W-sideRun(4.87)),z,-k*P/2)
        stack(k*M,z,P/2)
      }
    }
  }
}

function turned(profile,n=16){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
}

// Turn the scotia, paired rolls and neck rings with the shaft. Map by
// height rather than ring number; the last value is the recess shadow.
function shaft(upper){
  const h=upper?6.28:6.16
  const profile=[
    [.458,0,.49],[.458,.07,.87],[.409,.093,.43],[.452,.12,.87],[.46,.162,1],
    [.44,.2,.96],[.388,.226,.44],[.39,.265,.75],[.425,.285,.96],[.416,.32,.94],
    [.386,.337,.48],[.38,.378,.83],[.377,.66,1],[.376,1.76,1],[.37,3.2,1],
    [.355,h-.74,.95],[.348,h-.32,.73],[.349,h-.28,.54],[.38,h-.27,.93],
    [.38,h-.22,.92],[.356,h-.21,.57],[.36,h-.14,.75],[.422,h-.104,.96],
    [.445,h-.049,1],[.45,h,.53]]
  const g=turned(profile,28),rgb=[]
  for(let i=0;i<=28;i++)for(let [j,[,y,t]] of profile.entries()){
    const l=t*(.84-.16*Math.cos(i*P/14))
    rgb.push(l,l,l)
    g.attributes.uv.setY(i*profile.length+j,y/h)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return g
}

function flutedVase(){
  const vaseProfile=[[.382,0],[.382,.078],[.289,.112],[.269,.17],[.181,.23],[.206,.35],
    [.32,.4,.042],[.371,.51,.063],[.38,.647,.077],[.32,.746,.05],[.296,.827],[.342,.886],
    [.435,.945,.044],[.434,1.07,.04],[.382,1.121],[.287,1.152],[.26,1.209],[.169,1.237],
    [.162,1.294,.037],[.19,1.363,.045],[.125,1.477,.029],[0,1.566]]
  const vase=turned(vaseProfile,32),vaseColor=[]
  for(let i=0;i<=32;i++)for(let [j,[r,y,flute=0]] of vaseProfile.entries()){
    const a=i*P/16,lobe=Math.cos(8*a+3*y),radius=r+flute*lobe
    const l=(.82+.19*lobe*(flute>0))*(j===5||j===10||j===17?.49:1)
    vaseColor.push(l,l,l)
    vase.attributes.position.setXYZ(i*vaseProfile.length+j,radius*Math.sin(a),y,radius*Math.cos(a))
  }
  vase.setAttribute('color',new T.Float32BufferAttribute(vaseColor,3))
  vase.computeVertexNormals()
  return vase
}
