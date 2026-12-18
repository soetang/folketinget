import {outerE,entryZ} from './palace-plan.js'
import * as T from 'three'

const P=Math.PI

export function buildMainEntrance(geometry,facades,{out,block}){
  const {rand,surface,cube,sphere,outdoorRingLevel,obj,flush,box,orb,face,cyl,paint,shade,sky,iron,gold,
    dark}=geometry
  const {stones,granite,mould,chalk,panes,scroll,maskStone,masks,maskKey,splitStone}=facades

  bicycleRacks()

  // Rigsdagsgården: u runs to the viewer's right, v out into the court.
  const B=(m,u,y,v,w,h,d,a=0)=>box(m,outerE+v,y,entryZ-u,w,h,d,P/2,0,a)
  const O=(m,u,y,v,w,h,d,a=0)=>orb(m,outerE+v,y,entryZ-u,w,h,d,P/2,0,a)
  const column=(m,u,y,v,r,h,t=r,n=12)=>cyl(m,outerE+v,y,entryZ-u,r,h,t,n)
  const ring=(m,u,y,v,w,h=w)=>obj(scroll,m,outerE+v,y,entryZ-u,w,h,1.3,P/2)
  const ash=stones[9],pale=stones[8],grey=stones[10],soot=0x514b47,bronze=0x735136
  const sides=[-1,1]

  stoneCourses()
  upperWindows()
  pilasters()
  stonePortal()

  const spindle=balusterGeometry()
  const turned=pale.clone()
  turned.vertexColors=true
  balconies()
  royalCartouche()

  const oak=surface('wood_table',1,1,0xffd5bd),walnut=0x512719,caramel=0x975236
  const brass=new T.MeshStandardMaterial({color:0xe1b365,metalness:.55,roughness:.29,envMap:sky,envMapIntensity:.68})
  transom()
  openDoors()

  terrace()

  function bicycleRacks(){
    // Rigsdagsgården: stagger the two banks of front wheels along a common rail.
    const tyre=new T.TorusGeometry(.33,.023,5,24)
    const rim=new T.TorusGeometry(.301,.01,3,24)
    const guard=new T.TorusGeometry(.365,.017,4,14,P*.96)
    outdoorRingLevel(tyre,16)
    outdoorRingLevel(rim,16)
    outdoorRingLevel(guard,9)
    const rubber=0x202021,steel=0x999e9b,wire=0x606666,red=0x992d27
    const colors=[iron,0x26394b,rubber,wire,iron,0x487068,steel,iron,red,rubber,0x26394b]
    // Rig24/30: the transverse rails reach past the middle door, stopping
    // short of the wicket. Keep a break between banks and the gallery lamps.
    // OSM 783969832 and 783969831: inside the two parking polygons,
    // beyond the footways and clear of the rear gallery and cycle lane.
    const racks=[[65,-43,0,18],[65.8,5.7,0,18]]
    // The break between groups in rig30 keeps the central door axis clear.
    for(const z of [14,20])racks.push([70,z,P/2,18],[81.6,z,P/2,9])

    function wireBasket(bar){
      bar(iron,.54,.827,0,.35,.018,.34)
      for(let k of [-1,1]){
        for(let j=-2;j<=2;j++){
          bar(iron,.57+j*.069,.94,k*.17,.01,.23,.01)
          bar(iron,.57+k*.14,.94,j*.083,.01,.23,.01)
        }
        for(let y of [.94,1.054]){
          bar(iron,.57,y,k*.17,.29,.014,.014)
          bar(iron,.57+k*.14,y,0,.014,.014,.35)
        }
      }
    }

    function parkedBicycle(id,X,Zb,a,c,s){
      const m=colors[(id*7+Math.floor(id/4))%colors.length],h=1.05+.064*Math.sin(id*1.6)
      function part(g,color,x,y,q,w,l,d,t=0){
        obj(g,color,X+c*x+s*q,y,Zb-s*x+c*q,w,l,d,a,0,t)
      }
      const bar=(...args)=>part(cube,...args)
      function tube(color,r,x,y,u,v,q=0){
        bar(color,(x+u)/2,(y+v)/2,q,Math.hypot(u-x,v-y)+.009,r,r,Math.atan2(v-y,u-x))
      }
      face(shade,X,.014,Zb,2.4,.74,a,-P/2)
      for(let k of [-1,1]){
        wheel(k)
        tube(m,.019,-.55,.353,-.19,.81,k*.052)
        tube(m,.019,-.55,.353,-.045,.3,k*.052)
        tube(m,.024,.55,.353,.4,.735,k*.052)
        tube(wire,.016,-.55,.353,-.72,.761,k*.065)
        tube(wire,.016,-.55,.353,-.37,.761,k*.065)
        bar(iron,-.55,.766,k*.065,.46,.023,.023)
        bar(rubber,.29,h,k*.219,.15,.035,.038)
        tube(steel,.021,-.045,.3,-.045+k*.12,.3+k*.12,k*.083)
        bar(rubber,-.045+k*.12,.3+k*.12,k*.13,.076,.025,.11)
      }
      tube(m,.037,-.045,.3,-.2,.84)
      tube(m,.043,-.045,.3,.4,.735)
      tube(m,.035,-.19,id%3?.52:.81,.36,.867)
      tube(m,.044,.41,.71,.35,.92)
      tube(steel,.026,.35,.92,.32,h)
      bar(steel,.34,h,0,.026,.026,.45)
      tube(steel,.029,-.2,.84,-.23,h-.1)
      part(sphere,id%6?rubber:dark,-.21,h-.08,0,.15,.043,.095)
      tube(iron,.068,-.55,.36,-.045,.36,.069)
      bar(iron,-.76,.764,0,.035,.026,.16)
      bar(red,-.79,.74,0,.029,.056,.091)
      if(id%3===1)wireBasket(bar)
      if(id%5===2)bar(id%4?iron:dark,-.57,.607,.152,.347,.326,.153)

      function wheel(k){
        let x=k*.55
        part(tyre,rubber,x,.353,0,1,1,1)
        part(rim,steel,x,.353,0,1,1,1)
        if(id%5)part(guard,wire,x,.353,0,1,1,1.65,k*.36+.06)
        bar(steel,x,.353,0,.048,.048,.145)
        for(let j=0;j<8;j++)bar(wire,x,.353,0,.6,.004,.004,j*P/8+id)
      }
    }

    function rackFrame(rail,cx,cz,yaw,count){
      const run=count*.61+.2,posts=Math.round(run/2.78)
      block(cx,cz,yaw?run+.22:3.54,yaw?3.54:run+.22)
      // Ground both banks in the asphalt, including gaps between cycles.
      geometry.shadow(cx,cz,yaw?run+1.2:4.2,yaw?4.2:run+1.2,.012)
      rail(wire,0,.46,0,.055,.055,run)
      for(let j=0;j<=posts;j++){
        const z=(j/posts-.5)*(run-.06)
        rail(wire,0,.23,z,.06,.46,.06)
        rail(steel,0,.025,z,.59,.05,.1)
      }
    }

    let next=0
    for(const [cx,cz,yaw,count] of racks){
      const C=Math.cos(yaw),S=Math.sin(yaw)
      const rail=(m,x,y,z,w,h,d,t=0)=>box(m,cx+C*x+S*z,y,cz-S*x+C*z,w,h,d,yaw,0,t)
      rackFrame(rail,cx,cz,yaw,count)
      for(let b of [-1,1])for(let i=0;i<count;i++){
        const id=next++,z=(i-(count-1)/2)*.61+b*.1525
        for(let k of [-1,1]){
          rail(steel,-b*.121,.36,z+k*.052,.32,.022,.022,b*.66)
          rail(steel,-b*.121,.18,z+k*.052,.32,.022,.022,-b*.66)
        }
        if(id%13===4||id%17===7)continue
        const a=yaw+(b<0?P:0)+.16*Math.sin(id*2.3),c=Math.cos(a),s=Math.sin(a)
        const x=-b*(.83+.044*Math.cos(id*4)),p=z+.68*Math.sin(a-yaw)
        const X=cx+C*x+S*p,Zb=cz-S*x+C*p
        parkedBicycle(id,X,Zb,a,c,s)
      }
    }
    flush()
  }

  function ledge(u,v,w,y,scale=1,extendFrom=0){
    for(let [dy,h,d,m] of [[-.19,.18,.12,mould],[-.07,.08,.23,soot],[.02,.12,.33,ash],[.12,.09,.46,grey]]){
      // A projecting centre continues each fillet from its dressed front edge.
      const back=extendFrom?extendFrom+d*scale/2:-d*scale/2,front=v+d*scale/2
      B(m,u,y+dy*scale,(back+front)/2,w+d*scale,h*scale,front-back)
    }
  }

  function stoneCourses(){
    // Leave an 80 mm rebate behind the first 120 mm stone reveal.
    const rough=1.63
    for(let s of sides)B(soot,s*(7+rough)/2,3.4,.02,7-rough,6.8,.14)
    B(soot,0,15.9,.02,14,18.2,.14)
    for(let j=0;j<36;j++){
      const [lo,h,start]=j<10?[j*.68,.68,rough]:[6.8+(j-10)*.7,.7,0]
      const n=j%2?4:5,w=(7-start)/n
      for(let s of sides)for(let k=0;k<n;k++){
        let v=.38+.035*rand()
        B(stones[(j<12?0:8)+Math.floor(rand()*(j<12?8:4))],s*(start+(k+.5)*w),lo+h/2,v/2,w-.014,h-.014,v)
      }
    }
  }

  function upperWindows(){
    function glazingBars(u,base,y,w,h,v){
      for(let i=-2;i<=2;i++)B(chalk,u+i*w*.245,y,v+.137,i%2?.037:.085,h,.084)
      let rows=Math.round(h/.52)
      for(let i=0;i<=rows;i++)B(chalk,u,base+i*h/rows,v+.146,w,i===0||i===rows||i===Math.round(rows*.62)?.091:.039,.085)
    }

    function windowCrown(u,top,v){
      for(let i=-7;i<=7;i++){
        let a=i*.131
        B(i%2?grey:ash,u+1.52*Math.sin(a),top-.85+1.52*Math.cos(a),v+.12,.23,.49,.39,-a)
        B(mould,u+1.78*Math.sin(a),top-.85+1.78*Math.cos(a),v+.22,.25,.13,.49,-a)
      }
      O(grey,u,top+.39,v+.37,.27,.31,.16)
      for(let s of sides){ring(mould,u+s*.43,top+.34,v+.38,1.4);B(grey,u+s*1.27,top+.16,v+.24,.44,.17,.48)}
    }

    function windowBay(u,base,top,w,v,crown){
      let y=(base+top)/2,h=top-base
      B(soot,u,y,v-.05,w+.48,h+.33,.15)
      B(panes[u===0?0:2],u,y,v+.04,w,h,.1)
      for(let s of sides){
        B(ash,u+s*(w/2+.14),y,v+.07,.23,h+.32,.33)
        B(mould,u+s*(w/2+.24),y,v+.23,.07,h+.45,.15)
      }
      glazingBars(u,base,y,w,h,v)
      ledge(u,v+.16,w+.44,base-.12,.72)
      B(ash,u,top+.15,v+.1,w+.6,.27,.39)
      if(crown)windowCrown(u,top,v)
    }

    for(let u of [-4.94,0,4.94]){
      let v=u===0?.81:.418
      if(!u)B(ash,0,16.3,.52,4.7,15.9,.55)
      windowBay(u,9.1,14.7,2.1,v,!!u)
      windowBay(u,16.1,17.5,1.58,v,false)
      windowBay(u,19.6,23.1,2.06,v,false)
    }
  }

  function pilasters(){
    for(let s of sides)for(let u of [s*2.03,s*2.91]){
      let v=Math.abs(u)>2.5?.6:.87
      B(ash,u,16.24,v,.75,15.6,.57)
      for(let i=-2;i<=2;i++)B(grey,u+i*.123,16.36,v+.29,.054,13.85,.052)
      for(let y of [8.78,9.12,23.56,23.88,24.14])B(y===9.12?mould:granite,u,y,v,.96,.26,.79)
      for(let a of sides)ring(mould,u+a*.24,23.67,v+.42,1.38)
    }
    ledge(0,1.1,13.6,24.83)
    ledge(0,1.52,6.72,24.83)
  }

  function stonePortal(){
    // Bowed bearers above the rusticated piers, with small shields at their feet.
    const shield=new T.Shape()
    shield.moveTo(-.5,.5)
    shield.lineTo(.5,.5)
    shield.bezierCurveTo(.47,-.15,.42,-.34,0,-.52)
    shield.bezierCurveTo(-.42,-.34,-.47,-.15,-.5,.5)
    const escutcheon=new T.ExtrudeGeometry(shield,{depth:.07,bevelSize:.034,bevelThickness:.03,bevelSegments:1,curveSegments:5})
    function arms(u,y,v,k){
      obj(escutcheon,mould,outerE+v,y,entryZ-u,.79*k,.84*k,1,P/2)
      obj(escutcheon,ash,outerE+0.1+v,y,entryZ-u,.65*k,.7*k,1,P/2)
      for(let s of sides)ring(grey,u+s*.41*k,y+.23*k,v+.09,1.02*k,1.4*k)
    }

    // One pierced scroll mirrored about the urn in each stone screen.
    const curl=new T.Shape()
    curl.moveTo(.04,.04)
    curl.bezierCurveTo(.24,.56,.68,.24,.53,-.05)
    curl.bezierCurveTo(.46,-.2,.27,-.11,.36,-.03)
    curl.bezierCurveTo(.41,-.09,.51,.09,.38,.13)
    curl.quadraticCurveTo(.27,.18,.13,-.04)
    curl.lineTo(.04,.04)
    const frond=new T.ExtrudeGeometry(curl,{depth:.082,bevelEnabled:false,curveSegments:6}).translate(0,0,-.041)

    function bearerPiers(s){
      for(let u of [3.02,6.39]){
        const x=s*u,a=u>4?s:-s
        for(let i=0;i<6;i++)B(stones[2+i%6],x,2.77+i*.59,.66,.91,.58,.88)
        for(let i=0;i<3;i++)obj(splitStone,mould,outerE+1.08,3.24+i*.955,entryZ-x,1.07,.39,.39,P/2)
        for(let y of [2.57,5.89,6.15,7.77])B(ash,x,y,.67,1.13,.185,1.21)
        B(grey,x,6.97,.85,.98,1.46,.65)
        arms(x,6.54,1.18,.88)
        O(mould,x,7.25,1.24,.57,.45,.36,a*.25)
        O(grey,x+a*.39,7.27,1.48,.152,.39,.162,-a*.22)
        O(ash,x-a*.28,7.1,1.49,.33,.13,.148,a*.39)
        obj(masks[u>4?1:0],maskStone,outerE+1.59,7.43,entryZ-x-a*.22,.68,.72,.72,P/2+a*.45,.45)
      }
    }

    function stoneScreens(s){
      for(let y of [4.57,6.79]){
        const u=s*4.71,k=y<5?1:.8
        B(grey,u,y,.485,2.37,1.88,.21)
        B(panes[2],u,y,.604,1.13,1.36*k,.06)
        for(let a of sides){
          B(ash,u+a*.62,y,.65,.14,1.51*k,.19)
          B(ash,u,y+a*.722*k,.65,1.39,.14*k,.21)
          // The lower curl passes behind the upper one where the tips cross.
          for(let b of sides)
            obj(frond,ash,b<0?outerE+0.658:outerE+0.67,y,entryZ-u,1,1.25*k,1,a*P/2,b<0?P:0)
        }
        O(ash,u,y-.22*k,.71,.18,.205*k,.095)
        // Fit each stem between its foot and cap.
        for(let [lo,hi,w] of [[-.645,-.535,.33],[-.535,-.395,.15],[-.1435,-.0765,.41],
          [.0255,.0945,.36],[.0945,.45,.115],[.45,.63,.28]])
          B(ash,u,y+(lo+hi)*k/2,.729,w,(hi-lo)*k,.126)
      }
      ledge(s*4.71,.89,2.42,5.82,.64)
    }

    function doorSurround(){
      for(let [u,d,w,m] of [[1.61,.704,.12,mould],[1.698,.89,.061,grey],[1.776,.956,.095,ash],
        [1.874,1.025,.102,mould],[1.971,1.185,.101,grey]]){
        // Set the stone returns just beyond the back of the oak transom.
        const head=6.8+u-1.55,top=head-w/2,back=.012
        for(let s of sides)B(m,s*u,(2.4+top)/2,(d+back)/2,w,top-2.4,d-back)
        B(m,0,head,(d+back)/2,2*u+w,w,d-back)
      }
      B(mould,0,7.51,.717,4.91,.73,.85)
      for(let s of sides)for(let u of [.696,1.57])
        obj(maskKey,granite,outerE+1.13,7.423,entryZ-s*u,.458,.943,.382,P/2,0,-s*.18)
      obj(maskKey,mould,outerE+1.31,7.53,entryZ,1.095,1.186,.47,P/2)
      arms(0,7.48,1.55,1.12)
      for(let i=-1;i<=1;i++){
        B(mould,0,7.47+i*.147,1.766,.39+i*.054,.048,.052)
        ring(grey,i*.194,7.91,1.668,.74,.9)
      }
      ledge(0,1.48,13.53,8.29)
      ledge(0,2.06,5.64,8.29,1,1.48)
      for(let i=-18;i<=18;i++)B(ash,i*.364,7.99,Math.abs(i)<8?1.97:1.39,.2,.222,.31)
    }

    for(let s of sides){
      bearerPiers(s)
      stoneScreens(s)
      // Deep, stepped stone reveal. Keep the rear fillet visible inside each course.
      for(let j=0;j<7;j++)B(j%2?granite:ash,s*2.274,2.72+j*.63,.65,j%2?.55:.468,.614,1.06)
      B(stones[14],s*1.86,2.534,.67,.614,.268,1.16)
    }
    doorSurround()
  }

  function railCourses(a,b,y,v,along){
    const u=along?a:(a+b)/2,z=along?(v+b)/2:v,len=along?b-v:Math.abs(b-a)
    for(let [m,dy,d,h] of [[ash,.054,.43,.108],[grey,.119,.366,.025],
      [mould,.88,.36,.065],[ash,.939,.432,.055],[pale,.992,.48,.052],[stones[14],1.036,.49,.036]])
      B(m,u,y+dy,z,along?d:len,h,along?len:d)
  }

  function rail(a,b,y,v,n,along=false){
    railCourses(a,b,y,v,along)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,x=along?a:a+(b-a)*t,d=along?v+(b-v)*t:v
      B(ash,x,y+.149,d,.294,.059,.294)
      obj(spindle,turned,outerE+d,y,entryZ-x,1,1,1)
      B(grey,x,y+.822,d,.287,.064,.287)
    }
  }

  function balconies(){
    rail(-2.51,2.51,8.44,1.95,13)
    ledge(0,1.33,4.91,23.15,.78)
    rail(-2.39,2.39,23.27,1.18,13)
    for(let s of sides){
      rail(s*3.35,s*6.03,8.44,1.36,7)
      for(let [u,v] of [[s*2.96,1.91],[s*6.41,1.36]]){
        B(grey,u,8.96,v,.86,1.06,.81)
        B(ash,u,9.51,v,1.04,.17,.96)
        column(mould,u,9.752,v,.284,.31,.47)
        O(grey,u,10.03,v,.53,.42,.5)
        for(let i=0;i<19;i++){
          let a=i*2.4,r=Math.sqrt(i/19)*.49
          O(i%3?mould:grey,u+r*Math.cos(a),10.02+r*Math.sin(a),v+.427-r*r,.14,.158,.15,a)
        }
      }
    }
  }

  function royalCartouche(){
    // Royal cartouche above the central French window
    ledge(0,1.38,4.51,15.41)
    ledge(0,1.35,4.56,18.41)
    for(let s of sides){
      for(let i=0;i<6;i++)O(grey,s*1.96,15.87+i*.402,1.26,.19,.28,.158,s*.41)
      ring(ash,s*.62,15.87,1.389,2.01,1.55)
      for(let j=0;j<6;j++)O(mould,s*(.39+j*.176),15.25+.038*j*j,1.33,.12,.213,.139,s*.68)
    }
    O(mould,0,15.42,1.43,.57,.79,.181)
    O(ash,0,15.42,1.56,.391,.538,.121)
    ring(grey,0,15.4,1.675,1.67,2.4)
    for(let i=-2;i<=2;i++)O(grey,i*.177,16.037,1.491,.093,.194,.091,-i*.21)
  }

  function transom(){
    // Flat transom: seven scallops across, with the half bays buried in the jambs.
    B(walnut,0,6.025,.225,3.12,1.56,.36)
    B(panes[1],0,6.035,.419,2.72,1.32,.048)
    const pitch=2.72/7
    const scallop=new T.TorusGeometry(pitch/2,.021,5,12,P)
    for(let row=0;row<6;row++){
      const n=7+row%2
      for(let j=0;j<n;j++)
        obj(scallop,walnut,outerE+0.467,5.405+row*.211,entryZ-(j-(n-1)/2)*pitch,1,1,1.24,P/2)
    }
    for(let s of sides){
      B(oak,s*1.467,4.59,.31,.208,4.4,.396)
      B(caramel,s*1.388,6.01,.514,.051,1.29,.061)
      B(walnut,s*1.536,4.61,.523,.088,4.39,.092)
    }
    // Build the two rails to the stepped profile, with one continuous back.
    for(let [m,lo,hi,d] of [[walnut,5.179,5.2235,.55],[oak,5.2235,5.3245,.61],[walnut,5.3245,5.373,.57],
      [caramel,5.373,5.407,.646],[walnut,6.642,6.7315,.58],[oak,6.7315,6.7965,.63]])
      B(m,0,(lo+hi)/2,d/2,3.12,hi-lo,d)
    for(let i=-21;i<=21;i++)B(oak,i*.067,5.347,.589,.034,.045,.048)
    // Hanging globe under a spun shade.
    column(iron,0,6.797,.85,.027,.32)
    column(iron,0,6.628,.85,.195,.074,.061)
    column(bronze,0,6.584,.85,.201,.018)
    O(new T.MeshBasicMaterial({color:0xffeed2}),0,6.506,.85,.096,.125,.096)
  }

  function openDoors(){
    // Open leaves: one tall field between block stiles, kick plate and brass furniture.
    // x runs from hinge to free edge; d is measured out from the leaf centreline.
    for(let s of sides){
      const leaf=(m,x,y,d,w,h,t)=>box(m,outerE+0.47+x,y,entryZ-s*(1.448+d),w,h,t)
      // Full-depth end stiles frame the panel, including the exposed end grain.
      leaf(oak,.707,3.803,0,.762,2.77,.126)
      for(let x of [.163,1.251])leaf(walnut,x,3.803,0,.326,2.77,.18)
      for(let f of sides){
        for(let x of [.163,1.251]){
          leaf(oak,x,3.803,f*.091,.294,2.747,.036)
          for(let i=0;i<4;i++)leaf(oak,x,2.625+i*.795,f*.108,.32,.322,.035)
        }
        leaf(walnut,.707,3.837,f*.071,.771,2.036,.035)
        leaf(oak,.707,3.837,f*.087,.692,1.916,.034)
        for(let a of sides){
          leaf(caramel,.707+a*.359,3.837,f*.101,.023,1.966,.025)
          leaf(caramel,.707,3.837+a*.979,f*.112,.745,.034,.027)
          leaf(oak,.707,3.837+a*1.049,f*.095,.76,.072,.054)
        }
        leaf(brass,.707,2.518,f*.076,.756,.183,.035)
      }
      for(let y of [2.69,3.82,4.917])column(bronze,s*1.524,y,.511,.034,.194)
      leaf(bronze,.98,3.494,-.115,.078,.204,.026)
      leaf(brass,.98,3.532,-.151,.046,.048,.077)
      leaf(brass,.918,3.535,-.18,.163,.032,.031)
      leaf(brass,1.097,3.538,-.129,.052,.477,.026)
      for(let y of [3.336,3.74])leaf(brass,1.097,y,-.149,.035,.038,.058)
      column(brass,s*1.268,3.538,1.567,.018,.455)
    }
  }

  function terrace(){
    // Broad terrace with a continuous dressed-stone plinth and recessed side doors.
    const run=7/16,span=3.36,front=3.62,edge=9.6,pole=6.71
    const bend=2+10*run

    function plinth(s){
      const mid=s*(span+edge)/2,width=edge-span
      B(stones[14],mid,1.158,front/2,width,2.316,front)
      for(let j=0;j<5;j++){
        const n=j%2?5:4,w=width/n,h=.404
        for(let i=0;i<n;i++)
          B(stones[8+(i*3+j)%4],s*(span+(i+.5)*w),.206+h*j,front+.004,w-.012,h-.01,.317)
      }
      for(let [y,h,e,m] of [[.183,.366,.214,ash],[.39,.052,.247,grey],[.441,.05,.202,mould],
        [2.075,.114,.206,ash],[2.157,.05,.229,mould],[2.245,.126,.31,grey],[2.354,.092,.35,pale]]){
        // Bed the projecting courses behind the cheek wall heel.
        B(m,mid,y,front+e/2-.01,width+.045,h,e+.02)
        if(y>2)B(m,s*(edge+e/2),y,(front+e)/2,e,h,front+e)
      }
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)
        B(stones[8+(i+j)%4],s*(span+(i+.5)*width/5),2.358,(j+.5)*front/3,width/5-.009,.084,front/3-.01)
    }

    function sideDoor(s){
      // Bronze-framed entrance on each short return of the platform.
      for(let a of sides)for(let j=0;j<5;j++)
        B(stones[8+j%4],s*(edge+.084),.202+j*.404,2.016+a*1.348,.235,.392,1.128)
      B(iron,s*(edge+.02),1.01,2.016,.063,2.02,1.61)
      for(let a of sides){
        B(panes[2],s*(edge+.058),1.014,2.016+a*.372,.028,1.936,.699)
        B(soot,s*(edge+.18),1.036,2.016+a*.788,.274,2.072,.095)
        B(bronze,s*(edge+.106),1.016,2.016+a*.039,.071,1.988,.044)
      }
      B(soot,s*(edge+.161),2.031,2.016,.316,.104,1.672)
      // Gilt bilingual lettering on the two short returns, facing along the court.
      B(grey,s*(edge+.291),2.189,2.016,.15,.208,1.685)
      const letters=paint(512,64,c=>{
        const label=s>0?'INDGANG  ENTRANCE':'UDGANG  EXIT'
        c.font='bold 44px "Times New Roman",serif'
        c.textAlign='center'
        c.fillStyle='#46362a';c.fillText(label,258,50,478)
        c.fillStyle='#e3be75';c.fillText(label,256,47,478)
      })
      letters.anisotropy=4
      const inscription=new T.MeshStandardMaterial({map:letters,alphaTest:.4,roughness:.47})
      face(inscription,outerE+2.016,2.189,entryZ-s*(edge+.371),1.68,.208,s>0?P:0)
      for(let a of sides)column(brass,s*(edge+.167),1.055,2.016+a*.104,.018,.55)
      if(s>0){
        const notice=paint(192,256,c=>{
          c.fillStyle='#95233b';c.fillRect(0,0,192,256)
          c.fillStyle='#fff4e3';c.textAlign='center'
          c.font='bold 31px Georgia,serif';c.fillText('Folketinget',96,77,166)
          c.font='19px Arial,sans-serif';c.fillText('Indgang',96,135);c.fillText('Entrance',96,161)
          c.fillRect(64,202,64,5)
          c.beginPath();c.moveTo(124,193);c.lineTo(140,204);c.lineTo(124,216);c.fill()
        })
        face(new T.MeshStandardMaterial({map:notice}),outerE+3.231,1.535,entryZ-edge-.208,.498,.664,P)
      }
    }

    function balustrade(s){
      rail(s*4.06,s*(pole-.43),2.4,front,6)
      rail(s*(pole+.43),s*(edge-.35),2.4,front,5)
      rail(s*edge,front-.35,2.4,.48,7,true)
      for(let [u,w] of [[3.71,.7],[pole,.86],[edge,.71]]){
        // Seat the pier on its projecting grey foot.
        B(ash,s*u,3.021,front,w,.838,.71)
        for(let [y,h,e,m] of [[2.501,.202,.084,grey],[2.619,.043,.039,mould],
          [3.311,.088,.063,grey],[3.38,.054,.123,pale],[3.443,.074,.171,stones[14]]])
          B(m,s*u,y,front,w+e,h,.72+e)
      }
    }

    B(mould,0,1.166,1,2*span,2.332,2)
    for(let i=-3;i<=3;i++)B(grey,i*.96,2.364,1,.955,.072,2)
    for(let s of sides){
      plinth(s)
      sideDoor(s)
      balustrade(s)
    }
    stairFlight()
    cheekWalls()
    courtyardFlags()

    function stairFlight(){
      // The walking surface falls 2.4 m over x=59.6..66.6. Sweep the same eased nosing
      // across each step and around the two quarter-circle returns of the bottom six.
      const positions=[],uv=[],colors=[],indices=[]
      function quad(a,b,c,d,light,grain){
        const base=positions.length/3
        for(let [u,y,v] of [a,b,c,d]){
          positions.push(u,y,v)
          uv.push(...grain(u,y,v))
          colors.push(light,light,light)
        }
        indices.push(base,base+1,base+2,base,base+2,base+3)
      }

      const rim=[[0,-.15,.62],[-.014,-.133,.83],[-.014,-.057,.86],[0,-.045,1],[0,-.012,1.08],
        [-.012,0,.98],[-run,0,.87]]
      // The front runs left to right, so a strip from the toe to the back winds up.
      function sweep(p,q,grain,tone){
        for(let j=0;j<rim.length-1;j++){
          const [r,h,t]=rim[j],[R,H]=rim[j+1]
          quad(p(r,h),q(r,h),q(R,H),p(R,H),t*tone,grain)
        }
      }

      // Keep every chord of the return on the same bed as the rise below.
      // Cut the joint strips out of the first and last chord, not a new arc.
      function inset(p,q,t){
        return (r,h)=>{
          const [u,y,v]=p(r,h),[x,,z]=q(r,h)
          return [u+t*(x-u),y,v+t*(z-v)]
        }
      }

      const pitch=1.76
      function stone(path,a,b,n,grain,k,scale=1){
        const step=(b-a)/n,joint=.006/(step*scale)
        const left=path(a),right=path(b)
        let p=inset(left,path(a+step),joint)
        sweep(left,p,grain,.39)
        for(let j=1;j<n;j++){
          const q=path(a+j*step)
          sweep(p,q,grain,1-.054*(k%3))
          p=q
        }
        const q=inset(right,path(b-step),joint)
        sweep(p,q,grain,1-.054*(k%3))
        sweep(q,right,grain,.39)
      }

      function curvedReturns(y,radius,i){
        const count=Math.ceil(radius*P/2/pitch),angle=P/2/count
        for(let s of sides){
          const arc=a=>(r,h)=>[s*span+(radius+r)*Math.sin(a),y+h,bend+(radius+r)*Math.cos(a)]
          for(let j=0;j<count;j++){
            const mid=s*(j+.5)*angle,cs=Math.cos(mid),sn=Math.sin(mid)
            const grain=(u,h,v)=>[.5+.51*((u-s*span)*cs-(v-bend)*sn),
              .72+.81*((u-s*span)*sn+(v-bend)*cs-radius+h-y)]
            stone(arc,mid-angle/2,mid+angle/2,24/count,grain,i+j,radius)
          }
          const end=arc(s*P/2),l=s>0?0:-run,r=s>0?-run:0
          quad(end(l,-y),end(r,-y),end(r,0),end(l,0),.73,(u,h)=>[.5+Math.abs(u)-span-radius,.05+.94*h])
        }
      }

      for(let i=0;i<16;i++){
        const y=2.4-.15*i,frontV=2+run*(i+1),radius=Math.max(0,frontV-bend)
        const straight=u=>(r,h)=>[u,y+h,frontV+r]
        // The last straight riser fits between the two wider terminal posts.
        const half=frontV===bend?span+.335-.776/2:span
        // A whole block straddles the axis on the lowest course. Alternate
        // half-pitch offsets above it, cutting the end stones to the piers.
        const count=4+i%2
        for(let j=0,a=-half;j<count;j++){
          const b=j===count-1?half:(j+1-count/2)*pitch
          const grain=(u,h,v)=>[.5+.48*(u-(a+b)/2),.58+.1*((i+j)%4)+.81*(v-frontV+h-y)]
          stone(straight,a,b,1,grain,i+j)
          a=b
        }
        if(radius)curvedReturns(y,radius,i)
      }
      const flight=new T.BufferGeometry()
      for(let [name,data,size] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
        flight.setAttribute(name,new T.Float32BufferAttribute(data,size))
      flight.setIndex(indices)
      flight.computeVertexNormals()
      obj(flight,turned,outerE,0,entryZ,1,1,1,P/2)
    }

    function cheekWalls(){
      // Granite cheek walls, canted coping and a slim continuous iron handrail.
      const cheek=new T.Shape()
      cheek.moveTo(front,0)
      // House the sloped wall in the terminal post, under its projecting cap.
      const endV=bend-.28
      cheek.lineTo(endV,0)
      cheek.lineTo(endV,1.37+1.15*(bend-endV)/(bend-front))
      cheek.lineTo(front,2.52)
      cheek.closePath()
      const wall=new T.ExtrudeGeometry(cheek,{depth:.67,bevelEnabled:false})
      const incline=2.4/7
      const handrail=new T.TubeGeometry(new T.CatmullRomCurve3([
        [2,3.027],[2,3.238],[2.12,3.293],[2.45,3.18],[5.98,1.971],[6.26,1.875],[6.33,1.79],[6.33,1.635]
      ].map(([v,y])=>new T.Vector3(v,y,0))),40,.034,8,false)
      for(let s of sides){
        const u=s*(span+.335)
        obj(wall,ash,outerE,0,entryZ-u-.335,1,1,1)
        for(let [dy,h,w,m] of [[-.08,.095,.705,mould],[.009,.12,.756,grey],[.084,.055,.806,pale]])
          box(m,outerE+(front+bend)/2,1.945+dy,entryZ-u,Math.hypot(bend-front,1.15),h,w,0,0,-Math.atan2(1.15,bend-front))
        B(grey,u,.769,bend-.28,.776,1.538,.56)
        B(ash,u,1.554,bend-.28,.835,.138,.65)
        for(let v of [2,3.37,4.76,6.33]){
          const y=2.4-incline*(v-2)
          column(iron,s*2.88,y+.453,v,.025,.906)
          // The grip follows the incline; each shoe beds on a level tread.
          const bed=2.4-.15*Math.floor((v-2)/run)-.006
          const cap=y+.169
          column(iron,s*2.88,(bed+cap)/2,v,.057,cap-bed,.038)
        }
        obj(handrail,iron,outerE,0,entryZ-s*2.88,1,1,1)
      }
    }

    function courtyardFlags(){
      // Civil Dannebrog: 12:4:21 along the fly, 12:4:12 down the hoist.
      // The cross, doubled edges and stitched seams share one two-sided surface.
      const flagMap=paint(592,448,c=>{
        c.fillStyle='#c60c30';c.fillRect(0,0,592,448)
        c.fillStyle='#fffaf1';c.fillRect(192,0,64,448);c.fillRect(0,192,592,64)
        c.fillStyle='#580a2026'
        for(const x of [190,256])c.fillRect(x,0,2,448)
        for(const y of [190,256])c.fillRect(0,y,592,2)
        c.lineWidth=12;c.strokeStyle='#4905162b';c.strokeRect(0,0,592,448)
        c.fillStyle='#eee4ce';c.fillRect(0,0,9,448)
        c.lineWidth=1.5;c.strokeStyle='#fff3d990';c.setLineDash([3,2])
        c.strokeRect(7,5,580,438)
        const shade=c.createLinearGradient(0,0,48,0)
        shade.addColorStop(0,'#35161b50');shade.addColorStop(1,'#35161b00')
        c.fillStyle=shade;c.fillRect(0,0,48,448)
      })
      flagMap.anisotropy=4
      const flagMat=new T.MeshStandardMaterial({map:flagMap,side:T.DoubleSide,roughness:.96})
      const hoist=1.68,fly=hoist*37/28,head=12.02,halyard=.096
      // Integrate unit tangents from the fixed hoist. A travelling fold shortens
      // the projected span rather than stretching the fabric and cross.
      function clothPose(phase){
        const cols=37,rows=14,cloth=new T.PlaneGeometry(fly,hoist,cols,rows)
        const points=cloth.attributes.position,step=fly/cols
        for(let j=0;j<=rows;j++){
          const h=.5-j/rows
          let x=0,y=h*hoist,z=0
          points.setXYZ(j*(cols+1),x,y,z)
          for(let i=1;i<=cols;i++){
            const t=(i-.5)/cols,wave=10*t-1.6*h-phase
            const drop=.23+.55*t+.095*Math.sin(wave)+.08*t*Math.cos(phase)
            const yaw=(.34+.42*t)*Math.sin(wave)+.22*Math.sin(19*t+2*h-2*phase)
            const run=step*Math.cos(drop)
            x+=run*Math.cos(yaw)
            y-=step*Math.sin(drop)
            z+=run*Math.sin(yaw)
            points.setXYZ(j*(cols+1)+i,x,y,z)
          }
        }
        cloth.computeVertexNormals()
        return cloth
      }
      // Share eight poses and their normals. Only blend weights change at draw time.
      const flag=clothPose(0),poses=8
      flag.morphAttributes.position=[]
      flag.morphAttributes.normal=[]
      for(let i=0;i<poses;i++){
        const pose=i?clothPose(2*P*i/poses):flag
        flag.morphAttributes.position.push(pose.attributes.position)
        flag.morphAttributes.normal.push(pose.attributes.normal)
      }
      const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
      function setBreeze(mesh,time){
        const phase=time*.32+.09*Math.sin(time*.91)+mesh.userData.windOffset
        const frame=phase*poses,i=Math.floor(frame),t=frame-i
        // Periodic quadratic spline: continuous speed and non-negative weights.
        const weights=mesh.morphTargetInfluences
        weights.fill(0)
        weights[i%poses]=.5*(1-t)*(1-t)
        weights[(i+1)%poses]=.5+t*(1-t)
        weights[(i+2)%poses]=.5*t*t
      }
      flagMat.onBeforeRender=(_renderer,_scene,_camera,_geometry,mesh)=>{
        setBreeze(mesh,reducedMotion.matches?0:performance.now()*.001)
      }

      function raiseFlag(s){
        const u=s*pole
        column(iron,u,3.742,front,.131,.56,.082)
        column(chalk,u,8.073,front,.061,8.22,.04)
        O(gold,u,12.213,front,.082,.109,.082)
        // Truck, return line, cleat and bronze snaps at the two hoist corners.
        B(iron,u,12.108,front,.218,.048,.077)
        B(iron,u,4.234,front,.219,.044,.058)
        for(let a of sides){
          B(chalk,u+a*halyard,8.171,front,.012,7.874,.012)
          O(brass,u+a*halyard,12.108,front,.028,.034,.033)
          O(iron,u+a*halyard,4.234,front,.026,.057,.032)
        }
        for(let y of [head,head-hoist])O(brass,u+halyard,y,front,.025,.042,.024)
        const cloth=new T.Mesh(flag,flagMat)
        cloth.position.set(outerE+front,head-hoist/2,entryZ-u-halyard)
        cloth.rotation.y=P/2
        cloth.userData.windOffset=s<0?.08:.39
        setBreeze(cloth,0)
        cloth.castShadow=cloth.receiveShadow=true
        out.add(cloth)
      }
      for(let s of sides)raiseFlag(s)
    }
  }
}

function balusterGeometry(){
  // Repeated lathe profile: square shoes, torus, bell, waist and flared neck.
  // Darken the recessed fillets where the large courtyard shadow map loses detail.
  const profile=[
    [.126,.158,.68],[.14,.176,.97],[.14,.199,1],[.119,.215,.83],
    [.084,.232,.67],[.081,.254,.78],[.11,.275,1],[.114,.294,.95],
    [.094,.312,.61],[.108,.325,.85],[.142,.365,.97],[.151,.411,1],
    [.144,.449,1],[.121,.493,.99],[.088,.541,.95],[.073,.589,.81],
    [.07,.626,.78],[.09,.638,1],[.091,.655,1],[.071,.665,.61],
    [.073,.69,.74],[.085,.721,.87],[.119,.748,.96],[.131,.76,1],
    [.133,.783,.89],[.106,.796,.64],[.119,.815,.8]
  ]
  const spindle=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16)
  const tone=[]
  for(let i=0;i<spindle.attributes.position.count;i++){
    const c=profile[i%profile.length][2]
    tone.push(c,c,c)
  }
  spindle.setAttribute('color',new T.Float32BufferAttribute(tone,3))
  return spindle
}
