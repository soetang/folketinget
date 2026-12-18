import {towerZ,towerHalf,courtZ} from './palace-plan.js'
import * as T from 'three'

const P=Math.PI

export function buildTower(geometry,facades,{out}){
  const {batch,box,flush,dark}=geometry
  const {stones,granite,mould}=facades
  courtyardFacade(geometry,facades)
  // Complete the back of the tower above the main roof, up to the lantern cornice.
  box(stones[9],0,30.5,-56.9,18,11,10.94)
  for(const [y,h,m] of [[31,.5,mould],[32.96,.26,granite],[33.5,.75,mould],[34.8,.26,dark],[35.8,.42,stones[7]]])
    box(m,0,y,-56.9,18.42,h,10.94)

  // The copper base starts at 27.78 in tower space. Seat it on the
  // widened shaft, including the newly exposed roof-side return.
  box(dark,0,36.29,-53.2,18.16,.82,18.14)
  box(mould,0,35.94,-53.2,18.5,.16,18.5)
  flush()
  batch.tower=true
  copperTower(geometry)
  flush()
  for(let o of out.children)if(o.isInstancedMesh&&o.userData.tower){o.scale.y=106/80.5;o.position.set(-.34,0,-53.2)}
  batch.tower=false
}

function courtyardFacade(geometry,facades){
  const {mat,cube,obj,box,orb,face,cyl,texturedTriangles,paint,green}=geometry
  const {ashMaps,courses,returns,chalk,panes,scroll,archRing,maskStone,masks,maskKey,splitStone}=facades
  // Indre Slotsgård, in metres. v is the projection from the courtyard wall.
  const Z=towerZ,depth=Z-courtZ,signs=[-1,1]
  const rock=[0x675e56,0x77716b,0x827b72,0x93887c,0xa79786,0x948e86,0x807b78,0x605e5a,0x56514e,0x413d3b,0xb7aea1,0xcac5bb]
    .map((color,i)=>new T.MeshStandardMaterial({color,map:ashMaps[i%4],roughness:.92}))
  const [umber,grey,ash,buff,cut,pearl,,lead,stain,soot,pale,bond]=rock
  let stoneSeed=7142
  const pick=()=>((stoneSeed=stoneSeed*16807%2147483647)/2147483647)
  const trim=returns(obj)
  const B=(m,x,y,v,w,h,d)=>box(m,x,y,Z+v,w,h,d)
  const ledge=(m,y,h,w,v,x=0)=>trim(m,x,y,Z+(v-.18)/2,w,h,v+.18)
  const bead=(m,x,y,v,w,h,d,a=0)=>orb(m,x,y,Z+v,w,h,d,0,0,a)
  const top=30.56,H=p=>top-p*(top-16.15)/575

  flankWalls()
  carvedPortal()
  jambWeathering()
  lowerPiers()
  panelledFacade()
  upperPiers()
  centralWindows()
  balcony(16.82,3.24,1.23,5)
  sideCorbels()
  escutcheon()
  attic()

  function belt(m,y,h,v){
    ledge(m,y,h,2*(towerHalf+v),v)
    for(const s of signs)trim(m,s*(towerHalf+v/2-.1),y,Z-(depth+.18)/2,depth-.18,h,v+.2,s*P/2)
  }

  function bondwork(a,b,lo,hi,n,side=0,v=0){
    const along=u=>side?side*(towerHalf+u):u
    const h=(hi-lo)/n
    const {shape,pitch,relief,material}=hi<=7.6
      ?{shape:splitStone,pitch:.78,relief:.069,material:courses.split}
      :{shape:cube,pitch:1.28,relief:.017,material:courses.shaft}
    for(let j=0;j<n;j++){
      const count=Math.max(2,Math.round((b-a)/pitch)+j%2)
      let l=a
      for(let i=0;i<count;i++){
        const r=i===count-1?b:a+(b-a)*(i+1+.53*(pick()-.5))/count
        const u=(l+r)/2,y=lo+(j+.5)*h
        const m=material(along(u),y,pick())
        const out=v-.14+relief*pick()
        obj(shape,m,side?side*(towerHalf+out):u,y,side?Z-u:Z+out,r-l-.013,h-.013,.28,side*P/2)
        l=r
      }
    }
  }

  function flankWalls(){
    // The flank walls close against the recessed range at the tower seam.
    for(const s of signs){
      B(stain,s*5.36,3.8,-.4,4.28,7.6,.57)
      // Wider shoulders, retaining the original carved opening and panel.
      B(stain,s*8.15,17.92,-depth/2,1.62,35.84,depth)
      const bounds=[s*7.5,s*towerHalf].sort((a,b)=>a-b)
      bondwork(...bounds,7.5,35.8,46)
      bondwork(0,depth,30.6,35.8,9,s)
      B(stain,s*(towerHalf-.24),15.45,-depth/2,.32,30.9,depth)
      const [left,right]=s<0?[-towerHalf,-3.21]:[3.21,towerHalf]
      bondwork(left,right,0,7.5,18)
      bondwork(.04,depth,0,7.5,18,s)
      bondwork(0,depth,7.5,30.6,42,s)
      for(const z of [-.87,.88-depth]){
        for(let j=0;j<39;j++){
          const y=9.15+.55*j
          B(j===2||j===21||j===34?bond:courses.shaft(s*(7.5-z),y,((j*3+2)%7+.5)/7),(towerHalf+.06)*s,y,z,.27,.54,1.56)
        }
      }
      // Light string course turning the corner behind the sentry boxes.
      for(const [y,h,v,m] of [[.105,.21,.115,lead],[1.73,.074,.112,grey],
        [1.894,.256,.139,bond],[2.043,.042,.154,pale],[2.08,.032,.092,lead]]){
        ledge(m,y,h,4.34+v,v,s*(5.33+v*.5))
        B(m,s*(towerHalf-.01+v*.5),y,-(depth+.18)/2,.02+v,h,depth-.18)
      }
    }
    B(stain,0,19.29,-4.14,14.61,22.42,7.72)
    B(soot,0,19.29,-.24,14.8,22.42,.2)
  }

  function carvedPortal(){
    // Recessed round throat. Outside it the cut stone turns back in two
    // concave quadrants, as on the courtyard side of Kongeporten (a30).
    function slab(shape,m,back,front){
      const mesh=new T.ExtrudeGeometry(shape,{depth:front-back,bevelEnabled:false,curveSegments:32})
      obj(mesh,m,0,0,Z+back,1,1,1)
    }
    const throat=new T.Shape()
    throat.moveTo(-3.31,0);throat.lineTo(-2.1,0);throat.lineTo(-2.1,3.75)
    throat.absarc(0,3.75,2.1,P,0,true)
    throat.lineTo(2.1,0);throat.lineTo(3.31,0);throat.lineTo(3.31,7.6);throat.lineTo(-3.31,7.6)
    slab(throat,soot,-.61,-.21)
    for(const [r,m] of [[2.215,umber],[2.389,lead]]){
      obj(archRing,m,0,3.75,Z-.173,r,r,1)
    }

    // The inner arris follows the fanlight: 4.2 m opening, two re-entrant
    // quadrants and a short flat head. The outer mouldings sweep with it.
    const xyz=[],texcoords=[],tint=[],indices=[]
    surroundField()
    for(const s of signs){
      gatePier(s*3.22)
      shoulder(s)
    }
    royalKeystone()
    bowedGallery()
    const carving=texturedTriangles(xyz,texcoords,indices,tint)
    const dressed=new T.MeshStandardMaterial({map:ashMaps[2],vertexColors:true,roughness:.94})
    obj(carving,dressed,0,0,Z,1,1,1)

    // Separate bands have sharp arrises; along each course the normals
    // follow the curve. Tone is linear light, darkened inside the rebates.
    function profile(sections,path){
      let prev
      for(const section of sections){
        const row=path(...section)
        if(prev)for(let i=0;i<row.length;i++){
          const j=xyz.length/3
          for(const [x,y,v,t] of [prev[i],row[i]]){
            xyz.push(x,y,v)
            texcoords.push(.81*x+.39*v,.83*y+.47*v)
            tint.push(t,t*.94,t*.84)
          }
          if(i)indices.push(j-2,j,j+1,j-2,j+1,j-1)
        }
        prev=row
      }
    }
    function surround(t,v,light){
      const x=2.1+t,y=5.85+t,r=.85+.08*t
      const side=[[0,.35],[.36,.63],[.87,.94],[1.99,.85],[3.52,1],
        [4.96,.89],[y-r,.87]].map(([p,k])=>[-x,p,v,light*k])
      for(let j=1;j<=16;j++){
        const a=j*P/32
        side.push([-x+r*Math.sin(a),y-r*Math.cos(a),v,light*(.87-.2*Math.sin(a))])
      }
      side.push([-.62,y,v,light*.63])
      for(let i=side.length-1;i>=0;i--){
        const [u,height,depth,shade]=side[i]
        side.push([-u,height,depth,shade])
      }
      return side
    }

    function surroundField(){
      // Deep soffit, rebated fascia, a rounded roll and the fine outside fillet.
      profile([[0,-.22,.045],[0,.115,.18],[.055,.217,.43],[.128,.217,.46],
        [.136,.198,.12],[.153,.198,.09],[.166,.259,.48],[.314,.259,.49],
        [.322,.282,.28],[.345,.282,.35],[.355,.234,.1],[.384,.234,.12],
        [.392,.347,.25],[.411,.393,.41],[.444,.415,.56],[.486,.413,.51],
        [.521,.387,.32],[.538,.337,.15],[.543,.283,.08],[.567,.283,.13],
        [.577,.346,.37],[.61,.346,.31],[.61,.254,.16]],surround)
      const field=surround(.609,.27,1).map(([x,y])=>new T.Vector2(x,y))
      for(const [x,y] of [[3.29,0],[3.29,7.53],[-3.29,7.53],[-3.29,0]])field.push(new T.Vector2(x,y))
      slab(new T.Shape(field),cut,-.22,.27)
    }

    // Carved stems share the stone batch. Shade the roots where the
    // relief meets the field, and bring up the bevel along each stem.
    function relief(path,v,r){
      const normals=path.map((_,i)=>{
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
        return [-Math.sin(angle),Math.cos(angle)]
      })
      // Bury both ends and both flanks, even over the curved boss.
      profile([[-1,-2,.09],[-.64,.66,.28],[.13,1,.61],[.82,.54,.36],[1,-2,.11]],
        (k,h,c)=>{
          const row=path.map(([x,y],i)=>[x+r*k*normals[i][0],y+r*k*normals[i][1],v+h*r,c])
          const end=(i,d)=>[row[i][0]+d*normals[i][1],row[i][1]-d*normals[i][0],v-r*2.1,c*.6]
          return [end(0,-r*.27),...row,end(row.length-1,r*.27)]
        })
    }
    function curl(x,y,v,hand,r){
      const path=[]
      for(let i=0;i<=17;i++){
        const a=i*.43-.6,d=r*(1-.046*i)
        path.push([x+hand*d*Math.cos(a),y+d*Math.sin(a)])
      }
      relief(path,v,r*.185)
    }

    function gatePier(x){
      // Three large dressed shaft stones above a darker continuous die.
      ledge(lead,3.8,7.46,1.028,.36,x)
      for(const [lo,hi,m] of [[2.075,3.52,pearl],[3.52,5.02,cut],[5.02,6.32,pale]]){
        const y=(lo+hi)/2
        ledge(m,y,hi-lo-.012,.826,.54,x)
        for(const k of signs){
          ledge(pearl,y,hi-lo-.014,.086,.51,x+k*.455)
          ledge(ash,y,hi-lo-.014,.042,.467,x+k*.51)
        }
      }
      for(const [y,h,w,v,m] of [[.17,.34,1.25,.736,stain],[.385,.066,1.2,.702,lead],
        [1.055,1.272,1.16,.66,grey],[1.73,.082,1.21,.716,lead],[1.826,.11,1.18,.696,stain],
        [1.935,.109,1.11,.639,lead],[2.029,.079,1.15,.69,grey],
        [6.337,.069,1.18,.603,lead],[6.399,.058,1.27,.69,pale],[6.46,.065,1.24,.67,stain],
        [6.747,.51,1.32,.762,ash],[7.055,.109,1.39,.816,buff],[7.15,.086,1.5,.871,lead],
        [7.28,.18,1.57,.95,grey]])ledge(m,y,h,w,v,x)
      for(const k of signs){
        curl(x+k*.385,6.756,.766,k,.209)
        relief([[x,6.59],[x+k*.147,6.615],[x+k*.31,6.744],[x+k*.383,6.762]],.775,.061)
        curl(x+k*.114,6.84,.77,k,.119)
      }
      bead(buff,x,6.602,.798,.143,.111,.103)
      bead(pearl,x,6.974,.785,.078,.115,.084)
    }

    function shoulder(s){
      // A fan of leaves inside each hollow shoulder, and stops on the roll.
      const cx=s*2.345,cy=6.136
      for(let j=0;j<7;j++){
        const a=.27+j*P/3.5
        relief([[cx,cy],[cx+.142*Math.cos(a-.43),cy+.142*Math.sin(a-.43)],
          [cx+.265*Math.cos(a),cy+.265*Math.sin(a)]],.285,.064)
      }
      curl(cx,cy,.332,s,.13)
      bead(ash,cx,cy,.294,.14,.14,.046)
      for(const y of [.64,2.14,3.655,5.163]){
        curl(s*2.56,y,.413,s,.073)
        curl(s*2.56,y-.144,.413,-s,.065)
      }
      for(const [y,h,w,v,m] of [[.178,.356,.526,.47,lead],[.388,.062,.51,.5,grey],
        [.472,.106,.483,.422,ash]])ledge(m,y,h,w,v,s*2.366)
      for(const y of [2.068,3.52,5.02])B(grey,s*2.56,y,.415,.132,.013,.008)
      ledge(ash,6.733,.457,1.95,.503,s*1.52)
      ledge(lead,7.087,.251,1.95,.628,s*1.52)
      obj(maskKey,buff,s*1.245,6.82,Z+.525,1.046,.508,.352)
    }

    function royalKeystone(){
      // Tapered key, crowned C and crossed strokes on a convex central boss.
      obj(maskKey,grey,0,6.59,Z+.514,1.283,1.264,.597)
      for(const [y,h,w,v,m] of [[6.01,.077,1.044,.847,ash],[6.771,.061,1.202,.868,lead],
        [6.827,.054,1.24,.912,buff],[7.185,.084,1.404,.99,ash]])ledge(m,y,h,w,v)
      bead(buff,0,6.389,.813,.4,.363,.156)
      for(const k of signs){
        curl(k*.464,6.63,.838,k,.125)
        relief([[k*.45,6.566],[k*.45,6.302],[k*.355,6.14],[k*.215,6.082]],.831,.066)
        relief([[k*.116,6.233],[0,6.39],[-k*.116,6.544]],.963,.023)
        relief([[k*.134,6.846],[k*.266,6.944],[k*.288,7.045],[k*.186,7.081],[0,7.057]],.843,.045)
        relief([[k*.067,6.848],[k*.119,6.966],[k*.075,7.056]],.857,.033)
        curl(k*.44,6.985,.818,k,.124)
      }
      const initial=[]
      for(let j=0;j<=22;j++){
        const a=.655+j*(2*P-1.31)/22
        initial.push([.245*Math.cos(a),6.39+.231*Math.sin(a)])
      }
      relief(initial,.941,.031)
      bead(pale,0,7.094,.891,.049,.058,.048)
      B(cut,0,6.872,.893,.39,.066,.094)
    }

    function bowedGallery(){
      // The apparent rise in the lower balcony in low views is a bow in plan.
      // A common projection keeps coping, square balusters and the continuous
      // mouldings on the underside in register.
      const bow=x=>.26*(1+Math.cos(P*Math.min(1,Math.abs(x)/2.54)))
      function gallery(w,section){
        profile(section,(y,v,t)=>Array.from({length:33},(_,i)=>{
          const x=w*(i/32-.5)
          return [x,y,v+bow(x),t]
        }))
      }
      gallery(7.68,[[7.157,.17,.073],[7.157,.996,.112],[7.21,1.051,.193],
        [7.49,1.051,.216],[7.506,1.107,.12],[7.549,1.116,.224],[7.586,1.064,.108],
        [7.616,1.121,.158],[7.68,1.154,.278],[7.775,1.167,.316],[7.839,1.149,.222],
        [7.891,1.096,.106],[7.916,1.193,.114],[7.971,1.194,.263],[8.217,1.166,.212],
        [8.263,1.211,.148],[8.311,1.221,.105],[8.436,1.19,.126],[8.436,.197,.133]])
      gallery(4.79,[[9.203,.763,.093],[9.203,1.155,.109],[9.264,1.187,.183],
        [9.381,1.187,.124],[9.417,1.219,.071],[9.495,1.219,.092],
        [9.495,.73,.11],[9.417,.73,.082],[9.381,.763,.115],[9.203,.763,.09]])
      for(const s of signs){
        const x=s*3.052
        ledge(lead,8.838,.824,1.576,1.092,x)
        B(grey,x,8.827,1.096,1.361,.696,.045)
        ledge(ash,9.295,.156,1.59,1.166,x)
        ledge(stain,9.434,.124,1.607,1.222,x)
        ledge(lead,7.806,1.258,.084,1.223,s*3.872)
      }
      // Twelve tapered square balusters. Only the centre gaps read bright
      // against the sash. Turn each pedestal with the tangent of the rail.
      for(let i=0;i<12;i++){
        const x=(i-5.5)*.371,v=.968+bow(x)
        const angle=Math.atan(.26*P/2.54*Math.sin(P*x/2.54))
        const c=Math.cos(angle),s=Math.sin(angle)
        for(let j=0;j<4;j++){
          profile([[8.427,.126,.112],[8.522,.12,.224],[8.571,.084,.144],[8.619,.085,.116],
            [8.693,.116,.241],[8.822,.136,.269],[8.852,.135,.197],[8.901,.096,.144],
            [9.044,.075,.22],[9.083,.134,.167],[9.15,.135,.262],[9.15,.136,.135],[9.213,.136,.11]],
          (y,r,t)=>signs.map(k=>{
            const a=[k,1,-k,-1][j]*r,b=[1,-k,-1,k][j]*r
            return [x+c*a+s*b,y,v-s*a+c*b,t]
          }))
        }
      }
    }
  }

  function jambWeathering(){
    // Soot collects under the capitals; rain carries it down the jambs.
    const runnels=paint(256,512,c=>{
      const fall=c.createLinearGradient(0,0,0,512)
      fall.addColorStop(0,'#1b1715bc');fall.addColorStop(.14,'#241e1a47')
      fall.addColorStop(.75,'#221e1a00');fall.addColorStop(1,'#211d1933')
      c.fillStyle=fall;c.fillRect(0,0,256,512)
      for(let i=0;i<240;i++){
        const x=pick()*256,h=26+pick()**2*470
        c.fillStyle=pick()<.85?'#221e1b10':'#ebd9b40b'
        c.fillRect(x,0,1+pick()*6,h)
      }
    })
    const runoff=new T.MeshBasicMaterial({map:runnels,transparent:true,depthWrite:false})
    for(const s of signs){
      face(runoff,s*3.22,4.185,Z+.544,.825,4.186)
      face(runoff,s*3.22,1.055,Z+.664,1.156,1.269)
    }
  }

  function lowerPiers(){
    // From the piano nobile up, the two pairs of piers frame a darker central bay.
    bondwork(-4,4,7.5,16.18,19)
    for(const s of signs){
      ledge(lead,11.86,8.75,3.55,.14,s*5.75)
      for(const u of [4.87,6.63]){
        const x=s*u
        for(let j=0;j<14;j++){
          const y=8.08+(j+.5)*.58
          ledge(j===3||j===4?bond:courses.shaft(x,y,pick()),y,.569,1.72,.29+pick()*.018,x)
        }
        for(const a of signs)ledge(ash,12.79,6.78,.086,.36,x+a*.81)
        for(const [y,h,w,v,m] of [[8.9,.45,1.73,.63,lead],[9.24,.24,1.8,.72,ash],[9.47,.24,1.7,.54,grey],
          [9.64,.12,1.8,.63,pearl],[10.61,.12,1.76,.41,pale]])
          ledge(m,y,h,w,v,x)
      }
    }
  }

  function panelledFacade(){
    // Register stepped panels in the original 616 x 575 tower photograph.
    // Keep its joint lines, fans and rain streaks continuous across the projections.
    const photo=mat('tower').clone()
    photo.color.setHex(0xe5ebf1)
    // The masonry texture is the front face. Meet it with the stone returns,
    // without a second +Z face competing at long viewing distances.
    const returns=cube.clone()
    returns.setIndex(Array.from(cube.index.array).filter(i=>cube.attributes.normal.getZ(i)!==1))
    returns.clearGroups()
    // Shadow falls down the stepped wall from the cornice and middle
    // belt. Keep the original photographic registration across all strips.
    const pos=[],uv=[],colors=[]
    photo.vertexColors=true
    const stops=[[575,1],[408,1],[384,.81],[368,.46],[362,1],[38,1],[16,.8],[0,.4]]
    for(const [l,r,d] of [[0,65,.32],[65,144,.29],[144,470,.025],[470,548,.29],[548,616,.32]]){
      const x=(l+r)*7.5/616-7.5,w=(r-l)*15/616
      obj(returns,lead,x,(top+16.15)/2,Z+(d-.18)/2,w,top-16.15,d+.18)
      for(let j=1;j<stops.length;j++){
        const [bottom,a]=stops[j-1],[ceiling,b]=stops[j]
        for(const [u,p,f] of [[l,bottom,a],[r,bottom,a],[r,ceiling,b],[l,bottom,a],[r,ceiling,b],[l,ceiling,b]]){
          pos.push(15*u/616-7.5,H(p),d);uv.push(u/616,1-p/575)
          colors.push(f,f,f)
        }
      }
    }
    const skin=texturedTriangles(pos,uv,null,colors)
    obj(skin,photo,0,0,Z,1,1,1)
    for(const [y,h,v,m] of [[7.57,.23,.46,lead],[7.77,.17,.66,grey],[7.94,.16,.74,stain],
      [8.11,.21,.89,pearl],[8.29,.16,.97,ash],[8.41,.09,.91,soot],
      [H(366),.16,.41,stain],[H(357),.22,.53,ash],[H(345),.23,.65,lead],[H(337),.1,.71,soot]])
      belt(m,y,h,v)
  }

  function upperPiers(){
    for(const s of signs){
      for(const u of [4.87,6.63]){
        const x=s*u
        for(const a of signs)ledge(grey,23.28,14.23,.067,.381,x+a*.794)
        for(const y of [H(421),H(107)])ledge(pale,y,.414,1.7,.378,x)
        for(const [y,h,w,v,m] of [[H(362),.27,1.75,.65,ash],[H(351),.18,1.82,.78,grey],
          [30.07,.19,1.74,.47,lead],[30.27,.25,1.83,.63,buff],[30.47,.16,1.89,.77,grey]])
          ledge(m,y,h,w,v,x)
        for(const a of signs){
          obj(scroll,umber,x+a*.43,29.52,Z+.43,1.87,1.74,2)
          for(let j=0;j<5;j++)bead(j%2?grey:lead,x+a*(.117+.065*j),28.04+.287*j,.435,.109+.02*j,.236,.13,-a*.59)
        }
        obj(masks[1],maskStone,x,29.49,Z+.49,1.03,1.04,.89)
        bead(lead,x,27.89,.45,.147,.207,.147)
      }
    }
  }

  // Deep splayed stone surrounds, with the sashes close to the back of the reveal.
  function sash(lo,hi,w,n,cols,frame){
    const h=hi-lo,y=(hi+lo)/2,r=w*.5
    B(soot,0,y,.054,w+.14,h+.16,.052)
    B(panes[0],0,y,.09,w,h,.036)
    for(const s of signs){
      for(const [off,b,v,m] of [[.05,.106,.39,lead],[.125,.067,.48,buff],[frame/2+.065,frame-.13,.45,ash],
        [frame-.032,.086,.52,grey]])
        ledge(m,y,h+.12,b,v,s*(r+off))
      for(const p of [lo+.11,hi-.11])ledge(grey,p,.22,frame+.12,.54,s*(r+frame/2))
    }
    glazingBars(lo,y,w,h,n,cols)
    const span=w+2*frame
    for(const [p,b,l,v,m] of [[lo-.13,.19,span+.18,.57,lead],[lo-.021,.105,span+.27,.67,buff],
      [hi+.08,.16,span,.53,grey],[hi+.227,.14,span+.08,.61,ash],
      [hi+.33,.09,span+.21,.69,stain],[hi+.45,.16,span+.38,.8,pearl],[hi+.58,.11,span+.48,.87,lead]])
      ledge(m,p,b,l,v)
  }

  function glazingBars(lo,y,w,h,n,cols){
    for(let i=0;i<=cols;i++){
      const heavy=i===0||i===cols||i===cols/2
      const [depth,width,thickness]=heavy?[.193,.09,.11]:[.152,.036,.056]
      B(chalk,(i/cols-.5)*(w-.075),y,depth,width,h,thickness)
    }
    for(let i=0;i<=n;i++){
      const heavy=i===0||i===n||i===n-3
      const [depth,height,thickness]=heavy?[.185,.092,.109]:[.15,.036,.05]
      B(chalk,0,lo+.045+(h-.09)*i/n,depth,w,height,thickness)
    }
  }

  function centralWindows(){
    sash(8.42,12.6,2.25,10,8,.61)
    sash(16.81,H(418),1.69,7,6,.29)
    sash(H(285),H(150),2.08,8,8,.56)

    ledge(lead,H(290),.15,7.96,.28)
    const tympanum=H(119)
    const hood=new T.Shape()
    hood.absarc(0,0,1.77,0,P,false)
    hood.lineTo(-1.04,0);hood.absarc(0,0,1.04,P,0,true)
    obj(new T.ExtrudeGeometry(hood,{depth:.157,bevelEnabled:false}),grey,0,tympanum,Z+.019,1,1,1)
    for(const [r,v,m] of [[1.07,.17,ash],[1.38,.22,grey],[1.55,.29,buff],[1.76,.23,lead]])
      obj(archRing,m,0,tympanum,Z+v,r,r,1.9)
    for(let j=-5;j<=5;j++){
      const a=j*.259
      bead(ash,.61*Math.sin(a),tympanum+.61*Math.cos(a),.142,.1,.39,.095,-a)
    }
    obj(masks[1],maskStone,0,tympanum+.34,Z+.21,.79,.69,.76)
  }

  // Only the five central stone balusters stand free on the upper balcony.
  function balcony(y,w,d,n){
    const span=1.99
    for(const [p,h,extra,v,m] of [[-.36,.16,-.21,d-.25,stain],[-.22,.16,0,d-.09,grey],
      [-.083,.13,.16,d+.04,ash],[.035,.112,.23,d+.12,lead]])
      ledge(m,y+p,h,w+extra,v)
    for(const s of signs){
      const l=(w-span)/2,x=s*(span+l)/2
      ledge(lead,y+.475,.77,l,d,x)
      B(grey,x,y+.47,d+.019,l-.12,.6,.06)
      ledge(ash,y+.92,.155,l+.08,d+.08,x)
      ledge(stain,y+1.045,.111,l+.13,d+.13,x)
      obj(maskKey,lead,s*(w/2-.29),y-.545,Z+d-.58,.39,.73,.85)
      obj(scroll,grey,s*(w/2-.29),y-.54,Z+d-.131,1.39,1.39,2.2)
    }
    for(let i=0;i<n;i++){
      const x=span*((i+.5)/n-.5),z=Z+d-.175
      for(const p of [.15,.791])box(grey,x,y+p,z,.232,.124,.232)
      cyl(ash,x,y+.387,z,.072,.37,.128,10)
      cyl(grey,x,y+.636,z,.129,.15,.068,10)
      orb(pearl,x,y+.521,z,.134,.14,.134)
      for(const p of [.247,.707])cyl(lead,x,y+p,z,.103,.057,.103,10)
    }
    B(grey,0,y+.923,d-.15,span+.06,.164,.39)
    B(stain,0,y+1.041,d-.15,span+.06,.096,.52)
  }

  function sideCorbels(){
    for(const s of signs){
      const x=s*5.77
      for(const [y,h,w,v,m] of [[8.71,.56,3.84,.84,grey],[9.07,.2,3.98,.96,lead],[9.24,.13,4.09,1.04,ash]])
        ledge(m,y,h,w,v,x)
      for(const a of signs){
        ledge(stain,9.42,.21,1.13,.98,x+a*.86)
        obj(scroll,grey,x+a*.87,9.59,Z+.72,1.76,1.64,2.1)
      }
    }
  }

  function escutcheon(){
    // Carved escutcheon and garlands in the weathered field between the balconies.
    const esc=new T.Shape()
    esc.moveTo(0,-.7);esc.quadraticCurveTo(-.64,-.39,-.64,.56)
    esc.quadraticCurveTo(0,.41,.64,.56);esc.quadraticCurveTo(.64,-.39,0,-.7)
    const shield=new T.ExtrudeGeometry(esc,{depth:.13,bevelSize:.054,bevelThickness:.063,bevelSegments:3})
    obj(shield,grey,0,13.94,Z+.23,1,1,2.15)
    obj(shield,stain,0,13.94,Z+.64,.83,.85,.67)
    for(const s of signs){
      obj(scroll,lead,s*1.09,13.55,Z+.42,2.51,2.31,3.3)
      obj(scroll,grey,s*.78,14.09,Z+.415,1.32,1.31,2.7)
      for(let j=0;j<4;j++)bead(ash,s*(.63+j*.179),13.97-.17*j,.31,.151,.338,.24,-s*.81)
      for(let j=0;j<7;j++)bead(umber,s*(.16+.183*j),15.85+.013*j*j,.24,.131,.16,.15,s*.74)
    }
    for(let j=-2;j<=2;j++)bead(ash,j*.197,14.62+.025*j*j,.5,.083,.167,.09,-.19*j)
    B(grey,0,14.49,.53,1.15,.109,.216)
    bead(grey,0,14.89,.5,.09,.11,.08)
    for(let j=0;j<3;j++){
      const y=14.16-.256*j,w=.305-.036*j
      bead(grey,0,y,.786,w,.056,.049)
      bead(ash,-w,y+.05,.788,.073,.092,.057)
      obj(scroll,grey,w,y+.055,Z+.791,.48,.49,.79)
    }
  }

  function attic(){
    // Dentilled stone cornice, dark attic and copper grille below the lantern.
    B(lead,0,32.09,-4,15,3.18,8)
    for(const [y,h,v,m] of [[30.56,.23,.54,stain],[30.79,.24,.67,ash],[30.99,.16,.74,grey],
      [31.43,.72,.23,buff],[31.86,.19,.42,lead],[32.04,.18,.52,grey],[32.55,.85,.32,stain],
      [33.01,.16,.77,grey],[33.2,.23,.92,ash],[33.39,.15,1.05,soot],[33.56,.22,1.18,lead]])
      belt(m,y,h,v)
    for(const s of [0,...signs]){
      const count=s?5:10
      for(let i=0;i<count;i++){
        const u=(i+.5)/count
        for(const [y,h,w,v,m] of [[32.13,.17,.54,.67,ash],[32.44,.46,.44,.77,grey],
          [32.75,.19,.62,.9,buff],[32.9,.12,.76,1,lead]]){
          if(s)B(m,s*(towerHalf+v/2),y,-depth*u,v,h,w)
          else ledge(m,y,h,w,v,(u-.5)*(2*towerHalf+.8))
        }
      }
    }
    B(lead,0,34.19,-3.82,15.55,1.1,8.36)
    B(soot,0,34.18,.41,8.01,.88,.18)
    for(let j=-7;j<=7;j++){
      const x=j*.52
      B(green,x,34.18,.55,.09,.83,.12)
      obj(scroll,green,x,34.18,Z+.61,1.58,1.91,1.51)
    }
    for(const [y,h,w,v,m] of [[33.79,.19,15.94,.68,grey],[34.72,.18,15.94,.63,ash],
      [34.89,.16,15.72,.54,stain],[35.21,.49,14.73,.23,grey],[35.54,.18,15.07,.39,lead],
      [35.82,.36,14.72,.22,stain]])
      B(m,0,y,(v-8)/2,w,h,8+v)
  }
}

function copperTower(geometry){
  const {mat,obj,box,texturedTriangles,green,iron}=geometry
  // Keep all heights in tower space; the common transform puts the cross at 106 m.
  const copper=0x6a5246,ridge=0x95745d,oxide=0x513f38,soot=0x281e21,dark=0x3e3531
  const verdigris=0x52947f,mint=0x93c6a0,bronze=0x254942
  const gilt=new T.MeshStandardMaterial({color:0xffc457,metalness:.29,roughness:.32})
  const small=new T.SphereGeometry(1,8,5)
  const pos=[],colors=[]

  belfry()

  const Y=(80.5-42.6)/299,H=p=>42.6+(369-p)*Y,A=P/8,D=Math.cos(A)
  let X=.121/D
  const dome=[[369,48],[367,48,soot],[366,46,ridge],[361,45,copper,4],[360,46,ridge],
    [359,44],[357,42,copper,4],[353,40,copper,4],[348,39,copper,4],[346,42,soot],
    [344,42,ridge],[343,41,dark],[335,42,copper,4],[327,43,copper,4],[322,42.6,copper,4],
    [318,41.4,copper,4],[315,39,copper,4],[312,35,copper,4],[309,33,copper,4],
    [304,32,copper,4],[301,32.6,ridge],[300,32,dark],[296,31.5],[294,33],
    [292,33,ridge],[291,32,soot],[290,30],[290,0,dark]]
  const cap=[[255,0],[255,26,soot],[253,27],[252,28,ridge],[250,28,dark],[249,29],
    [245,29.5,soot],[244,28,ridge],[242,26],[239,25,copper,3],[232,25,copper,3],
    [229,24,copper,3],[226,21,copper,3],[224,21],[222,23,soot],[219,23],[218,22,ridge],
    [216,19],[207,18],[205,19,ridge],[203,18,dark],[193,17,soot],[192,19],[188,19,dark],
    [187,18,ridge],[183,17,copper,2],[180,14,copper,2],[178,12],[177,0,soot]]
  course(dome);course(cap)
  const hoop=new T.TorusGeometry(1,.125,4,14)
  for(let i=0;i<8;i++){
    const a=i*2*A,b=a+A
    domeDetails(i,a,b)
    lanternBay(a,b)
  }

  X=.121
  spire()

  const folded=new T.BufferGeometry()
  folded.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  folded.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  folded.computeVertexNormals()
  obj(folded,new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.1}),0,0,0,1,1,1)

  function facet(m,a,b,c,d){
    const tone=new T.Color(m)
    for(const v of d?[a,b,c,a,c,d]:[a,b,c]){
      pos.push(...v)
      colors.push(tone.r,tone.g,tone.b)
    }
  }
  function at(a,u,y,v){
    const c=Math.cos(a),s=Math.sin(a)
    return [u*c+v*s,y,v*c-u*s]
  }

  // A continuous arch moulding. Sweep the same section up the jambs and over
  // the head so the rolled edges throw a shadow all the way to the sill.
  function surround(a,y,spring,profile,n=16){
    function point(j,[r,v]){
      if(j<0||j>n)return at(a,j<0?r:-r,y,v)
      return at(a,r*Math.cos(j*P/n),spring+r*Math.sin(j*P/n),v)
    }
    for(let i=1;i<profile.length;i++)for(let j=-1;j<=n;j++){
      const l=profile[i-1],r=profile[i]
      facet(r[2],point(j,l),point(j,r),point(j+1,r),point(j+1,l))
    }
  }

  function belfry(){
    const low=31.12,high=41.1,h=high-low,w=11.3,r=1.25,spring=h*(1-144/403),sill=h*(1-371/403)
    const wall=new T.Shape(),opening=new T.Path()
    wall.moveTo(-4.52,0);wall.lineTo(4.52,0);wall.lineTo(4.52,h);wall.lineTo(-4.52,h);wall.closePath()
    opening.moveTo(-r,sill);opening.lineTo(-r,spring)
    opening.absarc(0,spring,r,P,0,true)
    opening.lineTo(r,sill);opening.closePath()
    wall.holes.push(opening)
    const cheek=new T.ExtrudeGeometry(wall,{depth:1.11,bevelEnabled:false,curveSegments:8})
    const skin=new T.ShapeGeometry(wall,8),{position,uv}=skin.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/w,position.getY(i)/h)
    const cladding=mat('bell').clone()
    cladding.color.setRGB(1.37,1.56,1.48)
    cladding.roughness=.69
    const wraps=pilasterWrap()

    // Deep bronze reveals stay dark even when the sun reaches the far arch.
    box(soot,0,30.96,0,11.02,.32,11.02)
    box(soot,0,41.31,0,11.02,.42,11.02)
    box(green,0,28.01,0,13.4,.46,13.4)
    for(let i=0;i<4;i++)belfryFace(i*P/2)

    // The four corners scoop inwards between the projecting bays.
    function corner(j,z){
      const t=j*P/8
      return [z-1.13*Math.cos(t),z-1.13*Math.sin(t)]
    }

    function pilasterWrap(){
      // The paired pilasters stand proud of the bay. Return the sheet around
      // each shaft, retaining the procedural bell material's course registration.
      const strips=[],coords=[]
      function strip(x,z,u,v,l,t){
        for(const [a,b,p,f] of [[x,z,l,0],[u,v,t,0],[u,v,t,1],[x,z,l,0],[u,v,t,1],[x,z,l,1]]){
          strips.push(a,f*h,b)
          coords.push(p/459,f)
        }
      }
      for(const l of [47,101,315,369]){
        const x=w*(l/459-.5),u=x+w*44/459
        strip(x,5.65,x,5.87,l,l+1)
        strip(x,5.87,u,5.87,l+1,l+43)
        strip(u,5.87,u,5.65,l+43,l+44)
      }
      for(let j=0;j<4;j++)strip(...corner(j,5.65),...corner(j+1,5.65),413+11*j,424+11*j)
      return texturedTriangles(strips,coords)
    }

    function belfryFace(a){
      const block=(m,u,y,v,b,k,d)=>box(m,...at(a,u,y,v),b,k,d,a)
      obj(cheek,0x211c1e,...at(a,0,low,4.52),1,1,1,a)
      obj(skin,cladding,...at(a,0,low,5.65),1,1,1,a)
      obj(wraps,cladding,0,low,0,1,1,1,a)
      for(const s of [-1,1]){
        for(const x of [2.62,3.95]){
          block(oxide,s*x,31.43,5.79,1.2,.37,.45)
          block(ridge,s*x,31.65,5.84,1.23,.1,.48)
          block(oxide,s*x,39.58,5.82,1.16,.16,.37)
          block(ridge,s*x,40.86,5.82,1.27,.13,.56)
        }
        block(copper,s*1.48,low+sill+.61,5.81,.43,1.22,.42)
        block(ridge,s*1.48,low+sill+1.23,5.84,.59,.16,.57)
      }
      surround(a,low+sill+1.28,low+spring,[[r,5.64],[r,5.83,soot],[1.3,5.91,ridge],
        [1.4,5.87,oxide],[1.45,5.76,dark],[1.58,5.79,copper],[1.64,5.9,ridge],[1.69,5.64,oxide]])
      // Crown and scrolls over the cartouche, just below the cornice shadow.
      block(dark,0,40.31,5.8,1.04,.16,.4)
      for(let j=-1;j<=1;j++){
        obj(small,copper,...at(a,j*.43,40.57,5.8),.2,.3,.2)
        if(j)obj(small,oxide,...at(a,j*.79,39.52,5.68),.3,.28,.16)
      }
      block(oxide,0,low+sill-.14,5.69,3.56,.29,.85)
      block(ridge,0,low+sill-.02,5.78,3.6,.09,.83)
      for(let j=-4;j<=4;j++)block(iron,j*.27,low+sill+.56,5.57,.078,1.13,.09)
      for(const y of [.15,.98,1.12])block(y===1.12?ridge:dark,0,low+sill+y,5.57,2*r,.088,.14)
      // Layer the cornice returns over the same hollow corners as the shaft.
      function belt(rows){
        function ring([y,z]){
          const points=[at(a,1.13-z,y,z)]
          for(let j=0;j<=4;j++){
            const [u,v]=corner(j,z)
            points.push(at(a,u,y,v))
          }
          return points
        }
        let prev=ring(rows[0])
        for(const row of rows.slice(1)){
          const next=ring(row)
          for(let j=1;j<next.length;j++)facet(row[2],prev[j-1],prev[j],next[j],next[j-1])
          prev=next
        }
      }
      belt([[28.22,6.7],[28.42,6.68,soot],[28.62,6.86,copper],[28.95,6.86,ridge],
        [29.21,6.56,copper],[29.24,6.24,oxide],[29.46,6.19,ridge],[29.55,5.94,soot],
        [29.83,6.09,oxide],[30.39,6.09,copper],[30.61,5.84,ridge],[30.78,5.93,dark],
        [30.94,6.03,ridge],[31.12,6.03,copper],[31.12,5.43,oxide]])
      belt([[high,5.43],[high,6.07,soot],[41.22,6.07,dark],[41.32,6.06,copper],[41.53,5.96,oxide],
        [41.66,6.22,ridge],[41.81,6.27,soot],[42.05,6.49,oxide],[42.26,6.55,ridge],
        [42.43,6.55,dark],[42.6,6.65,ridge],[42.6,4.8,copper]])
      obj(small,dark,...at(a,5.79,29.99,5.79),.81,.68,.81)
    }
  }

  function panel(a,m,u,p,r,w,h,d,rx=0,rz=0){
    box(m,...at(a,X*u,H(p),X*r),X*w,Y*h,X*d,a,rx,rz)
  }
  function bead(a,m,r,p,w,h=w,d=w){
    obj(small,m,...at(a,0,H(p),X*r),X*w,Y*h,X*d,a)
  }

  // Eight folded faces. Standing seams are integral to the sheet instead of
  // thousands of individual rods. Keep the wide raised folds at the arrises.
  function course(rows,n=8){
    for(let j=1;j<rows.length;j++){
      const b=P/n
      for(let i=0;i<n;i++)foldedFace(i*2*b,b,rows[j-1],rows[j])
    }
  }

  function foldedFace(a,b,[p,r],[q,s,m=copper,seams=0]){
    function point(k,t,u,d=0){
      return at(a,X*k*Math.sin(b)*u,H(t),X*(k*Math.cos(b)+d))
    }
    function band(l,v,h,d,color){
      facet(color,point(r,p,l,v),point(r,p,h,d),point(s,q,h,d),point(s,q,l,v))
    }
    if(!r){facet(m,point(0,p,0),point(s,q,1),point(s,q,-1));return}
    if(!s){facet(m,point(r,p,-1),point(r,p,1),point(0,q,0));return}
    if(!seams){band(-1,0,1,0,m);return}
    const count=seams*2
    for(let k=0;k<count;k++){
      const l=-1+2*k/count,h=l+2/count
      band(l,0,h-.024,0,k%2?m:0x896957)
      band(h-.024,0,h-.012,.24,ridge)
      band(h-.012,.24,h,0,oxide)
    }
  }

  function domeDetails(i,a,b){
    for(let j=1;j<dome.length;j++){
      const [p,r]=dome[j-1],[q,s]=dome[j]
      if(q<301||q>343)continue
      const dy=(p-q)*Y,dr=(s-r)*X
      panel(b,oxide,0,(p+q)/2,(r+s)/2,3.7,Math.hypot(dr,dy)/Y+.12,1.26,Math.atan2(dr,dy))
      panel(b,ridge,0,(p+q)/2,(r+s)/2+.61,.73,Math.hypot(dr,dy)/Y+.15,.52,Math.atan2(dr,dy))
    }
    // Hooded oculi on the swelling roof; smaller dormers on the four axes.
    function eye(p,r,w,h){
      bead(a,soot,r+.46,p,w,h,1)
      obj(hoop,ridge,...at(a,0,H(p),X*(r+1)),X*w,Y*h,X*w,a)
      surround(a,H(p+1),H(p-1),[[w*1.16,r+.3],[w*1.24,r+2,oxide],
        [w*1.47,r+2,ridge],[w*1.52,r-.5,dark]].map(([k,z,m])=>[k*X,z*X,m]),8)
      panel(a,ridge,0,p+h+1,r+1,2*w+2,1.15,3)
      panel(a,oxide,0,p,r+1.5,.51,h*1.85,.54)
      panel(a,oxide,0,p,r+1.5,w*1.85,.51,.54)
    }
    eye(322,40,2.77,3.24)
    if(i%2===0){
      eye(354,39.7,3.14,3.42)
      // Four urns on the lower square ledge.
      const t=a+P/4
      panel(t,oxide,0,367,57,7,5,7)
      bead(t,copper,57,362,4.3,4)
      bead(t,dark,57,358,5.1,1.35)
      bead(t,ridge,57,356,3.7,1.63)
      bead(t,oxide,57,353,1.51,2.1)
    }
  }

  function lanternBay(a,b){
    // Open lantern. The shaded back edge of each curved soffit is visible
    // through the next arch, especially from the riding grounds.
    panel(b,dark,0,272,23.5,7.8,37,6)
    for(const u of [-1,1]){
      panel(a,copper,u*7.7,272,22,5.05,36,6.1)
      panel(a,ridge,u*5.42,272,25,.66,36,.57)
      panel(a,oxide,u*7.7,263,22,5.55,1.45,6.7)
    }
    for(const [p,w,h,m] of [[289,10,2,soot],[286,9,4,copper],[283,9.5,1.2,ridge],
      [259,9.6,2,copper],[256,11,4,dark]])panel(b,m,0,p,23.5,w,h,8)
    surround(a,H(264),H(263),[[5.13*X,18.9*X],[5.13*X,25*X,soot],[5.66*X,25.5*X,ridge],
      [8.52*X,25.5*X,copper],[8.52*X,18.9*X,oxide]],10)
    panel(a,copper,0,256,22,20,3.9,6)
    for(const [p,r,w,h] of [[287,24,10.6,6],[213,22,18,6]]){
      for(const s of [-1,1])panel(a,dark,0,p+s*h/2,r,w,.75,.9)
      for(let j=-3;j<=3;j++)panel(a,iron,j*w/7,p,r,.5,h,.54)
    }
    // Draped silhouettes on projecting gallery plinths.
    panel(b,oxide,0,295,32,6,13,6)
    panel(b,ridge,0,288,32,6.7,1.8,6.7)
    bead(b,oxide,32,281,2.35,6.75)
    bead(b,copper,32,275,2.12,4.15)
    bead(b,copper,32,270.2,1.57,1.94)
    for(const s of [-1,1])panel(b,oxide,2*s,276,33,1.38,6,1.57,.2,s*.21)
    bead(b,gilt,17.4,199,4.23,4.48)
    bead(b,gilt,17.4,194.4,1.4,1)
  }

  function spire(){
    // The two upper circlets are open underneath. Radial stays connect them
    // to the staff, leaving daylight between the broad, bowed copper straps.
    course([[180,3],[151,2.2,bronze],[120,1.6,verdigris],[101,1,bronze],[71,.63,bronze]],12)
    crown(177,1);crown(142,.59);crown(118,.445)
    // Cross and vane, with the tapered fly raked away from the staff.
    panel(0,verdigris,0,75,0,10,.88,.86)
    for(const u of [-1,1])panel(0,mint,u*4.8,75,0,1.3,1.6,.85,0,P/4)
    bead(0,mint,0,71,1)
    panel(0,bronze,0,88,0,23,.88,.85,0,-.55)
    panel(0,verdigris,5.5,91,0,11,7.7,.74,0,-.55)
    for(const v of [-1,1])panel(0,mint,5.5+v*1.96,91-v*3.2,0,11.5,.66,.9,0,-.55)
    obj(small,verdigris,-10*X,H(82),0,.22,.21,.21)
  }

  function crown(p,s){
    const y=v=>p-v*s
    course([[0,10,bronze],[0,12,bronze],[1.6,13,mint],[3,12,bronze],[6,13.4,verdigris],
      [7,14.4,mint],[8,14,bronze],[8,11,verdigris],[6,10,bronze],[0,10,bronze]]
      .map(([v,r,m])=>[y(v),r*s,m]),16)
    for(let i=0;i<8;i++){
      const a=2*A*i
      const gem=(m,r,v,w,h=w,d=w)=>bead(a,m,r*s,y(v),w*s,h*s,d*s)
      panel(a,bronze,0,y(2),6*s,1.18*s,1.4*s,12*s)
      gem(mint,12.6,4.6,1.48,1.38,.86)
      bead(a+A,verdigris,14*s,y(9),1.5*s,2.6*s)
      const bow=[[13,7],[15,11],[15.4,15],[14,18],[11,20],[7.5,20.5],[3,19],[0,19]]
      for(let j=1;j<bow.length;j++){
        const [r,v]=bow[j-1],[t,w]=bow[j],dr=(t-r)*X,dy=(w-v)*Y
        panel(a,j===4?mint:verdigris,0,y((v+w)/2),s*(r+t)/2,2.7*s,
          s*(Math.hypot(dr,dy)/Y+.45),1.55*s,Math.atan2(dr,dy))
      }
      gem(verdigris,16,14,1.58,4.44,1.53)
      for(const u of [-1,1]){
        panel(a,verdigris,u*2*s,y(12.2),16*s,1.6*s,5.8*s,1.7*s,0,-u*.78)
        bead(a+u*.205,mint,16*s,y(14),1.45*s,1.86*s)
      }
    }
    bead(0,bronze,0,y(20),3.7*s,1.5*s)
    bead(0,verdigris,0,y(24),3.4*s,3.6*s)
    bead(0,mint,0,y(27.5),1.85*s,.85*s)
  }
}
