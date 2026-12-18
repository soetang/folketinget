import {bridgeSection,crossing,halfRoad} from './knippelsbro-plan.js'
import {westLink,eastLink} from '../exterior/palace-links.js'
import {borsgade,vindebrogade} from './waterfront-plan.js'
import {layWaterfront} from './waterfront.js'
import {buildCanalBridges} from './canal-bridges.js'
import {squareKerb,frederikVII} from './square-plan.js'
import {buildBorsen} from './borsen.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {roadSurface} from '../exterior/asphalt.js'
import {buildMuseumSquare,museumLaneSections} from './museum-square.js'
import {reflectedGlass} from './skyline.js'
import {buildHolmensKirke} from './holmens-kirke.js'
import {carBuilder} from '../exterior/parking.js'
import {rodBuilder} from '../render/rod.js'
import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

const P=Math.PI

export function buildSlotspladsen(geometry,{block,lime,casting}){
  const {batch,rand,surface,cube,sphere,plane,outdoorBallLevel,obj,box,orb,face,cyl,paint,shadow,sky,
      iron,gold,dark,wood}=geometry
  const ash=0x79746e,chalk=0xe1d7bc,slate=0x40464a,enamel=0x202327
  buildMonument()

  const line=rodBuilder(obj,8)
  // The inset kerb follows the arc of granite balls on Slotspladsen.
  // Survey points in map metres, from the chapel to the Rigsdagsgården approach.
  const edge=[[-91,-71],[-80,-81],[-65,-91],[-45,-99],[-28,-106],[-8,-110],
    [14,-111],[30,-109],[48,-104],[61,-97],[71,-90],[78,-84],[99,-85]]
    .map(([x,z])=>[(x-8)/1.07,(z-14)/1.07])
  buildPaving()
  const glass=new T.MeshBasicMaterial({color:0xfff0ce})
  furnishSquare()

  // Street, quay and canal. The road continues past both ends of the frontage.
  const asphalt=streetFinish(paint,false)
  const markings=[]
  buildCanalRoad()
  const water=new T.MeshStandardMaterial({color:0x527775,roughness:.27,envMap:sky,envMapIntensity:.5})
  const museumWater=water.clone()
  buildQuays()
  obj(mergeGeometries(markings),streetFinish(paint,true),0,0,0,1,1,1)
  parkCars()
  buildWaterfront()
  buildBorsen(geometry)
  return museumWater

  function buildMonument(){
    const bronze=new T.MeshStandardMaterial({color:0x36554c,metalness:.29,roughness:.65})
    // Frederik VII, facing away from the palace
    const [X,Z]=frederikVII
    block(X,Z,5.6,7.6);shadow(X,Z,11,14)
    const level=buildPedestal(X,Z,bronze)
    castStatue(X,Z,level)
  }

  function buildPedestal(X,Z,bronze){
    // Pale steps, reddish stone die, recessed tablets and projecting cornice.
    const rock=surface('marble_01',1,1,0xc0adad),sand=surface('marble_01',1,1,0xfffcf4)
    let level=0
    function course(w,d,h,m=rock){
      box(m,X,level+h/2,Z,w,h,d)
      level+=h
    }
    course(5.6,7.6,.24,sand);course(4.65,6.65,.24,sand)
    course(3.64,5.64,.12,sand);course(3.49,5.49,.14,sand)
    course(3.61,5.61,.06,sand);course(3.74,5.74,.105,sand)
    course(2.84,4.84,.12,sand);course(2.6,4.6,.56)
    course(2.48,4.48,.085);course(2.38,4.38,.06);course(2.28,4.28,.32)
    const mid=level+.6
    course(2.17,4.17,1.2)
    for(const s of [-1,1])for(const t of [-1,1]){
      box(rock,X+1.105*s,mid,Z+t*1.595,.07,1.2,1.09)
      box(rock,X+.855*s,mid,Z+t*2.11,.43,1.2,.06)
    }
    course(2.28,4.28,.32);course(2.36,4.36,.044);course(2.3,4.3,.15)
    course(2.45,4.45,.065);course(2.69,4.69,.13);course(2.78,4.78,.054)
    course(2.17,4.17,.08);course(2.03,4.03,.095);course(1.86,3.86,.15,bronze)

    tablet(P,['5','IUNI','1849'],true)
    tablet(P/2,['FOLKETS KIÆRLIGHED','MIN STYRKE'])
    tablet(-P/2,['FREDERIK D: SYVENDE','GRUNDLOVENS GIVER.'])
    tablet(0,['FØDT 1808.','KONGE 1848.','DØD 1863.'])
    return level

    // Cast lettering and corner studs. Keep weathering independent of the scene seed.
    function tablet(angle,lines,wreath=false){
      const side=lines.length===2,W=side?528:320
      const map=paint(W,320,c=>{
        paintTablet(c,W)
        if(wreath)paintWreath(c)
        c.textAlign='center';c.textBaseline='middle'
        c.font=`bold ${wreath?40:side?38:34}px serif`
        lines.forEach((text,i)=>{
          const y=160+(i-(lines.length-1)/2)*(wreath?47:side?78:60)
          for(const [dy,col] of [[3,'#1d2925'],[-2,'#90af90'],[0,wreath?'#f0ca7c':'#243b33']]){
            c.fillStyle=col;c.fillText(text,W/2,y+dy,W-64)
          }
        })
      })
      map.anisotropy=4
      const r=side?1.091:2.091
      face(new T.MeshStandardMaterial({map,metalness:.24,roughness:.72}),
        X+r*Math.sin(angle),mid,Z+r*Math.cos(angle),side?2.1:1.28,1.2,angle)
    }
  }

  function castStatue(X,Z,level){
    // One static casting. Sections are [height,forward,half-width,half-depth,lateral]
    // in metres above the bronze slab. Longitudinal sections swap the first two axes.
    const vertices=[],colors=[],indices=[]
    // Q-frederik-ref1: cool exposed flanks, almost black under the saddle.
    // Relative tints over the same world-space oxidation as the court figures.
    const body=new T.Color(.89,1.03,1.15),cloth=new T.Color(.52,.63,.74),
      edge=new T.Color(1,1.14,1.18),recess=new T.Color(.18,.22,.26)
    castHorse()
    castRider()
    obj(tintedSurface(vertices,colors,indices),casting,X,level,Z,1,1,1)

    function vertex(x,y,z,color){
      vertices.push(x,y,z)
      const belly=T.MathUtils.smoothstep(y,1.08,1.69)
      const v=1-.6*(1-belly)*Math.max(0,1-Math.abs(z)/.85)
      colors.push(color.r*v,color.g*v,color.b*v)
    }
    function cast(color,rows,n=12,long=false){
      const base=vertices.length/3
      for(const [a,b,w,d,x=0] of rows){
        const start=vertices.length/3
        for(let j=0;j<n;j++){
          const angle=2*P*j/n,u=x+w*Math.sin(angle),v=d*Math.cos(angle)
          if(long)vertex(u,b+v,-a,color)
          else vertex(u,a,v-b,color)
          if(start>base){
            const p=start+j,q=start+(j+1)%n
            indices.push(p-n,q-n,p,q-n,q,p)
          }
        }
      }
      const last=vertices.length/3-n
      for(let i=1;i<n-1;i++)indices.push(base,base+i+1,base+i,last,last+i,last+i+1)
    }
    function curve(color,r,...points){
      const path=new T.CatmullRomCurve3(points.map(([x,y,f])=>new T.Vector3(x,y,-f)))
      const g=new T.TubeGeometry(path,points.length+1,r,5,false),start=vertices.length/3
      const p=g.attributes.position
      for(let i=0;i<p.count;i++)vertex(p.getX(i),p.getY(i),p.getZ(i),color)
      for(const i of g.index.array)indices.push(start+i)
    }

    function castHorse(){
      // Barrel, withers and the deeply flexed neck and jaw.
      cast(body,[[-1.54,1.77,.08,.14],[-1.51,1.78,.25,.31],[-1.42,1.78,.36,.427],[-1.22,1.79,.46,.51],
        [-.92,1.81,.49,.52],[-.65,1.81,.43,.45],[-.42,1.75,.41,.44],
        [-.12,1.7,.48,.54],[.28,1.71,.51,.59],[.64,1.75,.46,.57],
        [.86,1.75,.415,.57],[1.06,1.765,.342,.504],[1.19,1.8,.22,.396],[1.25,1.86,.064,.209]],18,true)
      cast(body,[[.5,2,.34,.33],[.82,2.01,.4,.43],[1.1,2.1,.35,.41],[1.36,2.15,.297,.398],
        [1.57,2.193,.272,.344],[1.72,2.19,.26,.321],[1.88,2.136,.235,.269],[2,2.06,.202,.215],[2.12,1.97,.13,.13]],16,true)
      cast(body,[[1.245,1.716,.068,.07],[1.28,1.735,.118,.123],[1.34,1.765,.148,.156],[1.42,1.79,.144,.16],
        [1.6,1.9,.13,.194],[1.76,1.936,.193,.26],[1.89,1.976,.179,.242],
        [2,2.02,.16,.17],[2.1,2.02,.089,.085]],14)
      // Three planted feet and a lifted near foreleg, with distinct hocks and fetlocks.
      cast(body,[[.1,1.19,.063,.071,.23],[.21,1.09,.092,.09,.23],[.34,1.06,.062,.07,.23],
        [.61,1,.065,.074,.23],[.71,.978,.094,.1,.23],[.8,.956,.084,.093,.23],
        [1.12,.9,.13,.15,.23],[1.32,.856,.16,.21,.23],[1.58,.81,.203,.27,.23],[1.78,.772,.21,.286,.22],[1.98,.724,.168,.224,.205],[2.13,.685,.082,.104,.18]])
      cast(body,[[.22,1.845,.061,.071,-.21],[.31,1.8,.092,.096,-.21],[.399,1.772,.072,.077,-.21],
        [.698,1.525,.08,.093,-.21],[.779,1.468,.106,.133,-.21],[.87,1.335,.118,.187,-.21],[1.028,1.071,.14,.205,-.21],
        [1.2,1,.143,.204,-.21],[1.53,.85,.196,.24,-.21],[1.94,.76,.14,.19,-.21]])
      for(const s of [-1,1])castHorseSide(s)
      cast(cloth,[[.83,-2.246,.017,.024],[.943,-2.218,.068,.095],[1.116,-2.163,.098,.133],[1.331,-2.018,.133,.16],[1.487,-1.936,.15,.19],
        [1.741,-1.85,.133,.172],[1.99,-1.764,.144,.186],[2.079,-1.649,.142,.26],[2.158,-1.609,.105,.224],[2.197,-1.611,.05,.106]])
      for(let i=-2;i<=2;i++){
        const x=i*.044
        curve(i%2?edge:cloth,.029,[x,2.074,-1.347],[x,2.181,-1.74],[x,1.98,-1.9],[x,1.56,-2.03],[x,1.21,-2.198],[x,.85+.028*i,-2.27])
        curve(i%2?cloth:body,.036,[x,2.318,.632],[x,2.48,1.192],[x,2.556,1.574],[x,2.496,1.787],[x,2.34,1.933])
      }
    }

    function plantedHoof(x,u){
      cast(cloth,[[-.004,u,.108,.13,x],[.048,u,.105,.121,x],
        [.12,u-.031,.087,.085,x],[.156,u-.05,.061,.071,x]],10)
    }

    function castHorseSide(s){
      const x=.235*s,f=s>0?-1.57:-.52,h=s>0?-1.6:-.79
      cast(body,[[.1,f+.074,.076,.08,x],[.2,f,.096,.095,x],[.3,f-.012,.067,.078,x],
        [.65,h,.085,.09,x],[.77,h,.11,.11,x],[.88,h+.02,.13,.145,x],
        [1.096,s>0?-1.356:-.794,.167,.232,x],[1.244,s>0?-1.238:-.86,.209,.307,x],[1.41,-1.051,.22,.37,x],
        [1.74,-1.082,.26,.409,x],[1.99,-1.105,.223,.368,x],[2.21,-1.07,.135,.194,x]])
      plantedHoof(x,f+.13)
      // The raised toe points down, almost touching the plate in profile.
      if(s>0)plantedHoof(x,1.24)
      else cast(cloth,[[.053,1.975,.047,.033,x],[.094,1.917,.094,.095,x],
        [.173,1.883,.111,.117,x],[.252,1.842,.083,.086,x],[.282,1.821,.059,.067,x]],10)
      cast(body,[[1.975,2.118,.068,.071,s*.1],[2.082,2.19,.058,.068,s*.116],[2.174,2.274,.01,.014,s*.145]],8)
      for(const [y,f,x,r] of [[1.823,2.066,.165,.035],[1.357,1.818,.133,.035]]){
        cast(recess,[[y-r,f,.012,.02,x*s],[y,f,r,r*1.28,x*s],[y+r,f,.01,.02,x*s]],8)
      }
      curve(cloth,.024,[s*.132,2.046,2.126],[s*.188,1.88,1.964],[s*.155,1.51,1.705])
      curve(edge,.019,[0,1.942,2.187],[s*.182,1.895,2.015],[s*.124,1.912,1.803])
      curve(body,.021,[s*.157,1.776,2.142],[s*.188,1.853,2.077],[s*.198,1.876,1.994])
      curve(body,.018,[s*.124,1.317,1.841],[s*.156,1.375,1.835],[s*.135,1.407,1.785])
      curve(recess,.012,[0,1.296,1.607],[s*.119,1.343,1.658],[s*.145,1.485,1.727])
      for(const drop of [0,.084])curve(cloth,.016,[s*.155,1.51,1.705],[s*.252,1.532-drop,1.427],
        [s*.366,1.804-drop,1.196],[s*.381,2.156-drop,.962],[s*.26,2.397,.746],[-.236,2.46,.601])
    }

    function castRider(){
      // Saddle blanket, long open coat, belt, turned head, beard and crested helmet.
      cast(cloth,[[1.667,0,.543,.403],[2.077,0,.547,.536],[2.295,0,.391,.562],[2.36,.029,.273,.412]])
      cast(cloth,[[1.758,-.31,.604,.328],[1.976,-.283,.579,.312],[2.242,-.208,.524,.338],
        [2.414,-.111,.395,.421],[2.654,-.018,.335,.363],[2.82,-.044,.331,.338],
        [3.11,-.129,.388,.292],[3.32,-.179,.408,.233],[3.435,-.192,.229,.167]],16)
      cast(edge,[[2.679,-.025,.348,.365],[2.726,-.031,.351,.361]])
      cast(body,[[3.337,-.171,.158,.146],[3.475,-.153,.15,.161],[3.539,-.108,.163,.16,.024],
        [3.667,-.106,.163,.18,.036],[3.784,-.132,.144,.158,.031],[3.82,-.139,.112,.129,.03]])
      cast(body,[[3.575,.066,.047,.061,.082],[3.608,.091,.043,.06,.086],[3.689,.038,.027,.039,.08]],8)
      cast(cloth,[[3.374,.122,.034,.033,.103],[3.438,.072,.103,.094,.078],[3.52,.012,.124,.104,.062],[3.571,.036,.097,.067,.075]])
      cast(cloth,[[3.669,-.138,.18,.18,.034],[3.728,-.09,.198,.269,.034],
        [3.752,-.123,.177,.176,.034],[3.872,-.151,.131,.137,.028],[3.902,-.172,.076,.086,.024]],16)
      cast(edge,[[3.801,-.211,.045,.099,.022],[3.931,-.216,.055,.076,.02],[3.996,-.218,.026,.046,.016]],10)
      for(const s of [-1,1]){
        const x=.077+s*.065,f=.047-s*.026
        curve(edge,.012,[.035,3.717,.161],[s*.137+.031,3.715,.057],[s*.182+.032,3.679,-.123],[s*.143+.03,3.638,-.224])
        curve(cloth,.02,[.072+s*.051,3.518,.109],[.091+s*.066,3.457,.153],[.11+s*.024,3.384,.13])
        curve(recess,.013,[x-.02,3.636,f+.012],[x,3.637,f+.018],[x+.024,3.634,f-.008])
        curve(body,.018,[.079,3.555,.102],[x,3.552,f+.03],[x+s*.032,3.515,f-.023])
        curve(body,.029,[s*.151,3.411,-.235],[s*.201,3.38,-.046],[s*.105,3.107,.145],[s*.239,2.744,.207])
        // Draped coat folds, bent knees and feet in the irons.
        for(let i=0;i<3;i++){
          const f=-.075-i*.155
          curve(i===1?body:cloth,.042,[s*.282,3.277,-.022],[s*.327,2.63,f*.45],
            [s*.515,2.241,f-.041],[s*(i===0?.493:.593),1.755,f-.059])
        }
        cast(body,[[1.373,.18,.107,.116,s*.611],[1.611,.199,.109,.137,s*.61],
          [1.863,.234,.14,.166,s*.605],[2.116,.275,.14,.174,s*.565],[2.246,.239,.159,.217,s*.496],
          [2.359,.113,.177,.259,s*.389],[2.476,.023,.129,.181,s*.263]])
        cast(cloth,[[1.297,.279,.124,.222,s*.608],[1.355,.285,.13,.216,s*.608],[1.443,.191,.103,.12,s*.611]],10)
        curve(edge,.021,[s*.575,2.152,.417],[s*.691,1.314,.415],[s*.571,1.276,.407],[s*.501,1.322,.404],[s*.513,2.161,.395])
      }
      // Short folds gather above the belt, with a deeper return behind the knee.
      curve(body,.031,[.382,3.16,-.228],[.391,2.942,-.246],[.343,2.734,-.153])
      // Right arm opens to the square; the other hand gathers the reins.
      cast(body,[[2.825,.154,.121,.133,.753],[2.906,.113,.139,.147,.679],
        [2.993,.026,.148,.163,.547],[3.076,-.056,.149,.171,.46],[3.279,-.121,.158,.173,.375],[3.386,-.171,.097,.145,.313]])
      cast(body,[[2.702,.214,.058,.081,.899],[2.785,.19,.09,.093,.847],[2.883,.131,.083,.091,.731]],10)
      for(let i=0;i<4;i++)curve(body,.024,[.879,2.756,.136+i*.044],[.946,2.701,.163+i*.044],[.971,2.642+i*.01,.185+i*.046])
      cast(cloth,[[2.494,.498,.102,.156,-.283],[2.591,.359,.099,.217,-.364],
        [2.745,.106,.13,.176,-.434],[3.019,-.041,.146,.138,-.402],
        [3.251,-.119,.16,.163,-.346],[3.384,-.161,.111,.114,-.303]])
      cast(body,[[2.418,.622,.058,.07,-.215],[2.495,.601,.102,.107,-.242],[2.561,.536,.079,.098,-.273]],10)
    }
  }

  function buildPaving(){
    // Q-picx-05 and R-plazac: small grey setts with occasional blue and
    // rose faces. Turn the bond at the arc, widening it at each crossing.
    let state=741
    const rnd=()=> (state=state*16807%2147483647)/2147483647
    // One indexed sheet per finish. Neighbouring panels can change their
    // grain direction without opening a seam in the underlying ground.
    const pos=[],uv=[],colors=[],index=[]
    laySetts()
    layTracks()
    placeBollards()

    function kerb(x,offset=0){
      const i=edge.findIndex(([a])=>a>=x)
      if(i<1)return edge[i<0?edge.length-1:0][1]
      const [a,b]=edge[i-1],[c,d]=edge[i]
      const slope=(d-b)/(c-a)
      return b+slope*(x-a)+offset*Math.hypot(1,slope)
    }
    function quad(points,coords,tone){
      const n=pos.length/3
      for(const [x,z] of points){
        pos.push(x,0,z)
        colors.push(tone,tone,tone)
      }
      uv.push(...coords)
      index.push(n,n+1,n+2,n,n+2,n+3)
    }
    function sheet(m,y){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.setIndex(index.slice());g.computeVertexNormals()
      m.vertexColors=true
      obj(g,m,0,y,0,1,1,1)
      pos.length=uv.length=colors.length=index.length=0
    }
    function streetEdge(x){
      const i=squareKerb.findIndex(([a])=>a>=x)
      if(i===0)return squareKerb[0][1]
      const [a,b]=squareKerb[i-1],[u,v]=squareKerb[i]
      return b+(x-a)*(v-b)/(u-a)
    }

    function laySetts(){
      const cuts=[...squareKerb.map(([x])=>x),...edge.map(([x])=>x),-16.4,-7.5,7.5,16.4].sort((a,b)=>a-b)
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],u=kerb(a),v=kerb(b),x=Math.abs((a+b)/2)
        const inner=[[a,-78.5],[b,-78.5],[b,v],[a,u]]
        const apron=[[a,u],[b,v],[b,streetEdge(b)],[a,streetEdge(a)]]
        quad(inner,inner.flatMap(([x,z])=>[x/2.95,-z/3.57]),1)
        const crossing=x>7.5&&x<16.4
        quad(apron,apron.flatMap(([x,z])=>crossing?[x/4.55,-z/4.24]:[-z/2.86,-x/3.48]),crossing?1.13:.88)
      }
      const setts=surface('cobblestone_floor_01',1,1,0xc0cef1)
      // Keep the varied stone bond, but soften the blue and ochre flecks
      // on the open square without retinting the shared cobble texture.
      setts.normalScale.setScalar(.78)
      setts.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.21,.72,.07))),.38);
        `)
      }
      setts.roughness=.91
      sheet(setts,0)
    }

    function layTracks(){
      // F-view8: paired dressed tracks and a continuous granite arc.
      // Three long blocks between two lines of dark, short edging stones.
      const joints=paint(1024,128,c=>paintJoints(c,rnd))
      joints.wrapS=T.RepeatWrapping
      joints.anisotropy=8
      band(edge,.56,0)
      for(const s of [-1,1]){
        for(const x of [4,23,42])for(const offset of [-.54,.54]){
          const u=s*(x*1.25+offset)
          band([[s*(x+offset),-79.2],[u,kerb(u,.28)]],.42,.28)
        }
        for(const x of [s*7.5,s*16.4])band([[x,kerb(x,-.28)],[x,streetEdge(x)]],.44,-.28)
      }
      sheet(new T.MeshStandardMaterial({map:joints,roughness:.87,polygonOffset:true,
        polygonOffsetFactor:-.25,polygonOffsetUnits:-1}),.0085)
    }

    // Bisect each turn so adjacent kerbstones share their mitred ends.
    function band(path,width,join){
      const normals=pathNormals(path),ends=[]
      let length=0
      for(let i=0;i<path.length;i++){
        const [x,z]=path[i],a=normals[i-1]||normals[0],b=normals[i]||a
        const k=width*.5/(1+a[0]*b[0]+a[1]*b[1])
        const dx=k*(a[0]+b[0]),dz=k*(a[1]+b[1])
        ends.push([[x+dx,z+dz],[x-dx,z-dz]])
        trimBand(ends[i],i,path.length-1,join)
        if(!i)continue
        const t=length
        length+=Math.hypot(x-path[i-1][0],z-path[i-1][1])/3.84
        quad([ends[i-1][0],ends[i][0],ends[i][1],ends[i-1][1]],[t,0,length,0,length,1,t,1],1)
      }
    }

    function trimBand(points,i,last,join){
      // A crossing terminates on two different oblique lines.
      if(join&&i===(join>0?last:0)){
        for(const p of points)p[1]=kerb(p[0],join)
      }else if(join<0&&i===last){
        for(const p of points)p[1]=streetEdge(p[0])
      }
    }

    function placeBollards(){
      // Warm-grey bush-hammered granite. Mineral patches span several grains;
      // the sheltered lower face is darker where it almost meets the paving.
      const grain=paint(1024,512,c=>{
        const im=c.createImageData(1024,512),data=im.data
        const cells=Float32Array.from({length:64*32},()=>rnd()-.5)
        for(let y=0;y<512;y++){
          const h=(1+Math.cos(P*y/512))*.5
          const shade=1-.19*(1-h)**3-.48*Math.exp(-h*17)
          const row=(y>>4)*64,next=(row+64)%cells.length,t=(y%16)/16
          for(let x=0;x<1024;x++){
            const i=4*(y*1024+x),a=x>>4,b=(a+1)%64,f=(x%16)/16
            const cloud=(cells[row+a]*(1-f)+cells[row+b]*f)*(1-t)+(cells[next+a]*(1-f)+cells[next+b]*f)*t
            const mineral=rnd()+cloud*.06
            const v=(160+cloud*41+(rnd()-.5)*54+(mineral<.14?-85:mineral>.86?53:0))*shade
            data[i]=v+6;data[i+1]=v+1;data[i+2]=v;data[i+3]=255
          }
        }
        c.putImageData(im,0,0)
      })
      grain.wrapS=T.RepeatWrapping
      const granite=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.21,roughness:.86})
      const contact=new T.MeshBasicMaterial({map:paint(64,64,c=>{
        const g=c.createRadialGradient(32,32,0,32,32,32)
        g.addColorStop(0,'#1b152184');g.addColorStop(.79,'#1b15216a');g.addColorStop(1,'#1b152100')
        c.fillStyle=g;c.fillRect(0,0,64,64)
      }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
      // R-plaza4: flat black posts with flush square sockets at the crossings.
      const post=new T.LatheGeometry([[.24,.018],[.24,.025],[.21,.032],[.174,.032],
        [.174,.046],[.17,.048],[.17,1.067],[.165,1.072],[.165,1.078],
        [.17,1.08],[.17,1.088],[.155,1.096],[0,1.096]].map(([r,h])=>new T.Vector2(r,h)),24)
      const black=new T.MeshStandardMaterial({color:enamel,metalness:.28,roughness:.52})
      const ball=new T.SphereGeometry(.56,32,20)
      outdoorBallLevel(ball,16,12)
      placeGraniteBalls(ball,granite,contact)
      for(let s of [-1,1]){
        for(let j=0;j<6;j++){
          const x=s*(8.2+j*1.5),z=streetEdge(x)+2.84
          box(slate,x,.009,z,.63,.018,.63)
          obj(post,black,x,0,z,1,1,1)
          block(x,z,.34,.34);shadow(x,z,.94,.94)
        }
      }
    }

    function atApproach(x){
      const link=x<0?westLink:eastLink
      return Math.abs(x-link.axis)<4||Math.abs(x-link.walk)<1.9
    }

    function placeGraniteBalls(ball,granite,contact){
      for(let i=1;i<edge.length;i++){
        let [a,b]=edge[i-1],[c,d]=edge[i],n=Math.round(Math.hypot(c-a,d-b)/2.35)
        for(let j=0;j<n;j++){
          let x=a+(c-a)*j/n,z=b+(d-b)*j/n,u=Math.abs(x)
          if(u<3.6||u>7.4&&u<16.8||atApproach(x))continue
          // Centre the innermost pair between the gate tracks and crossings.
          if(u<7.4){
            x=Math.sign(x)*6.5
            z=kerb(x)
          }
          obj(ball,granite,x,.54,z,1,1,1,j*2.4)
          block(x,z,1.08,1.08);shadow(x,z,1.8,1.8)
          // The square is beyond the main shadow camera. Short, soft sun shadow.
          face(contact,x+.41,.027,z-.15,1.55,1.23,.34,-P/2)
        }
      }
    }
  }

  function furnishSquare(){
    // Twin bowed arms and downward-facing shades, shared across the square.
    const arm=new T.TubeGeometry(new T.QuadraticBezierCurve3(
      new T.Vector3(0,4.78,0),new T.Vector3(.58,5.23,0),new T.Vector3(1.16,5.23,0)),12,.03,8)
    const dome=new T.SphereGeometry(1,20,8,0,2*P,0,P/2)
    // Map: the city-bank trees stop short of the bridge apron.
    const saved=batch.seed
    batch.seed=905
    for(const x of [-76,-64,-53,-42,-31,-18,18,30,43,56,68,76]){
      lime(x,227.56,false,1,true)
    }
    batch.seed=saved
    // Limes flank the two arch approaches; keep their axes open.
    // Match the ball shadows: sun at (-70,92,25) relative to its target.
    // OSM 10126899722–25 and 10123404418–21, west to east.
    for(const [x,z] of [[-91.03,-79.35],[-82.2,-79.29],[-73.05,-79.22],[-64.42,-79.15],
      [64.45,-77.9],[71.64,-78.03],[81.58,-78],[87.81,-78.1]]){
      lime(x,z,true)
      shadow(x+3.15,z-1.13,5.6,4.7,.027)
    }
    for(let s of [-1,1]){
      for(let [x,z] of [[24,-90],[28,-109],[51,-93],[51,s<0?-118:-123],[24,-128],[81,s<0?-105:-110]])lamp(s*x,z)
      for(const [u,z] of [[46,-96],[46,-119]])bench(s*u,z,s)
    }

    function bench(x,z,s){
      block(x,z,1,3);shadow(x,z,2.3,4)
      shadow(x+.36,z-.13,1.43,4.25,.027)
      shadow(x+s*.36+.68,z-.24,.82,4.13,.027)
      shadow(x+.36,z+2.22,1.64,1.27,.027)
      for(let j=0;j<5;j++){
        box(wood,x+s*(j-2)*.13,.47,z,.11,.075,2.8)
        box(wood,x+s*(.32+j*.02),.62+j*.116,z,.067,.1,2.8)
      }
      for(let a of [-1,1]){
        box(iron,x,.24,z+a,.62,.48,.08)
        box(iron,x+s*.33,.78,z+a,.07,.63,.08)
      }
      cyl(iron,x,.47,z+2.35,.32,.94);cyl(ash,x,.96,z+2.35,.34,.06);cyl(iron,x,.995,z+2.35,.24,.02)
      block(x,z+2.35,.64,.64)
    }

    function lamp(x,z){
      block(x,z,.32,.32);shadow(x,z,1.4,1.4)
      cyl(enamel,x,.045,z,.18,.09,.16)
      cyl(enamel,x,2.63,z,.095,5.18,.053)
      orb(enamel,x,5.28,z,.086,.086,.086)
      for(let s of [-1,1]){
        let u=x+s*1.16
        obj(arm,enamel,x,0,z,1,1,1,s<0?P:0)
        line(enamel,[x,5.13,z],[x+s*.43,5.052,z],.017)
        cyl(enamel,u,5.15,z,.052,.17)
        obj(dome,enamel,u,4.89,z,.224,.205,.224)
        cyl(enamel,u,4.867,z,.235,.05,.224)
        orb(glass,u,4.844,z,.207,.027,.207)
      }
    }
  }

  function quayLamp(x,z){
    const grey=0xa7aaac
    block(x,z,.25,.25);shadow(x,z,1.1,1.1)
    cyl(grey,x,3.55,z,.088,7.1,.048)
    box(grey,x,7.06,z+.29,.095,.085,.61)
    box(slate,x,7.01,z+.61,.3,.105,.48)
    box(glass,x,6.95,z+.61,.25,.02,.41)
  }

  function stripe(x,y,z,w,h,d,yaw){
    markings.push(streetBlock(x,y,z,w,h,d,yaw))
  }

  function buildCanalRoad(){
    // Match the museum street at z=55, four metres either side of the axis.
    // Widen at Højbro and again for the four lanes at Knippelsbro.
    const approach=vindebrogade
    const path=[...approach,...borsgade]
    // Split at the bridge throats before mitring so each opening ends
    // exactly on the same cross-section as its cycle-lane markings.
    const openings=[[approach.at(-1)[0],-110],[24,54],[187,217]]
    for(const x of [...openings.flat().slice(1),265]){
      const i=path.findIndex(([u])=>u>x)
      path.splice(i,0,roadPoint(x,0).slice(0,2))
    }
    const normals=pathNormals(path)
    const sections=path.map(([x,z],i)=>{
      // The museum road ends on a horizontal cut at z=55.
      if(i===0)return {x,z,r:4,at:d=>[x+d,z]}
      if(x>=crossing[0][0])return bridgeSection(path[i])
      const a=normals[i-1],b=normals[i]||a
      const k=1/(1+a[0]*b[0]+a[1]*b[1])
      // Taper after the last planted station on Børsgade.
      const taper=Math.min(1,Math.max(0,(x-265)/40))
      const r=i<approach.length?4:5+(halfRoad-5)*taper
      return {x,z,r,at:d=>[x+d*k*(a[0]+b[0]),z+d*k*(a[1]+b[1])]}
    })
    layThroughLanes(obj,asphalt,[...museumLaneSections(),...sections])
    const kerbs=[]
    const cycleInset=end=>Math.max(1.66,end.r-7.7)
    let distance=0
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i]
      const x=(a.x+b.x)/2
      const junction=openings.some(([lo,hi])=>x>lo&&x<hi)
      const length=Math.hypot(b.x-a.x,b.z-a.z)
      if(!junction){
        for(const s of [-1,1]){
          kerbs.push(roadBand(a,b,s,0,.3,0,.105))
          markings.push(roadBand(a,b,s,.48,.12,.014,.006))
          markings.push(roadBand(a,b,s,cycleInset(a),.09,.014,.006,cycleInset(b)))
          if(a.r===halfRoad)markings.push(roadBand(a,b,s,halfRoad-3.85,.09,.014,.006))
        }
        markCentre(a,b,distance,length)
      }
      distance+=length
    }
    obj(mergeGeometries(kerbs),ash,0,0,0,1,1,1)
    for(const s of [-1,1]){
      const [x,z,u,v]=roadPoint(s*10,0)
      for(let i=0;i<10;i++){
        const d=(i-4.5)*.87
        stripe(x+d*u,.018,z+d*v,.45,.008,9.5,Math.atan2(-v,u))
      }
    }
    lightCanalRoad()
    plantBank()

    function markCentre(a,b,start,length){
      // Keep the five-metre cadence across bends; clip dashes at the joints.
      const u=(b.x-a.x)/length,v=(b.z-a.z)/length
      for(let t=Math.floor(start/5)*5;t<start+length;t+=5){
        const lo=Math.max(t-start,0),hi=Math.min(t+2-start,length)
        const d=(lo+hi)/2,x=a.x+d*u
        if(hi>lo&&Math.abs(Math.abs(x)-10)>5.2)
          stripe(x,.017,a.z+d*v,hi-lo,.006,.13,Math.atan2(-v,u))
      }
    }

    function lightCanalRoad(){
      // Preserve the twelve original lime draws and their spread sequence.
      const stations=[-15,-37,-51,-69,-87,-100,13,59,77,93,109,128]
      const trees=[-20,-32,-44,231,247,263,17,66,82,98,114,5]
      stations.forEach((station,i)=>{
        const [x,z]=roadPoint(station,-6.25)
        quayLamp(x,z)
        const [u,v]=roadPoint(trees[i],trees[i]<0?-6.3:-7.7)
        const phase=(i<6?-1:1)*(12+i%6*18)
        lime(u,v,false,1+.16*Math.sin(phase*.43))
      })
    }
  }

  function plantBank(){
    const saved=batch.seed
    for(const station of [-104,-92,-8]){
      const [x,z]=roadPoint(station,-6.3)
      lime(x,z,false,.92)
    }
    batch.seed=saved
  }

  function buildQuays(){
    function shape(path){
      return new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
    }
    function lay(m,paths,y=0){
      obj(new T.ShapeGeometry(paths.map(shape)),m,0,y,0,1,1,1,0,-P/2)
    }
    // Mitre the kerbs and coping stones at the same vertices as the paving.
    function strip(path,r){
      const p=path.map(([x,z])=>new T.Vector2(x,-z))
      const normals=p.slice(1).map((v,i)=>{
        const d=v.clone().sub(p[i]).normalize()
        return new T.Vector2(-d.y,d.x)
      })
      const edge=s=>p.map((v,i)=>{
        const a=normals[i-1]||normals[0],b=normals[i]||a
        return v.clone().addScaledVector(a.clone().add(b),s*r/(1+a.dot(b)))
      })
      return new T.Shape([...edge(1),...edge(-1).reverse()])
    }
    function course(paths,r,bottom,top,m){
      const g=new T.ExtrudeGeometry(paths.map(path=>strip(path,r)),{depth:top-bottom,bevelEnabled:false})
      obj(g,m,0,bottom,0,1,1,1,0,-P/2)
    }
    layWaterfront({lay,course,water,ash,surface,buildBankRail})
    buildCanalBridges(geometry,{asphalt,line,lay,course,block})
    buildMuseumSquare(geometry,{lay,course,water:museumWater,quayLamp,block,lime})
  }

  function buildBankRail(path){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[x,z]=path[i],dx=x-a,dz=z-b
      const l=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),span=dz===0
      for(const y of [.66,1.19])box(iron,(a+x)/2,y,(b+z)/2,l,.066,.071,yaw)
      const n=Math.ceil(l/(span?.34:2.08))
      for(let j=0;j<n;j++)
        box(iron,a+dx*j/n,.74,b+dz*j/n,j?.064:.115,1.02,j?.064:.115,yaw)
    }
    const [x,z]=path.at(-1)
    box(iron,x,.74,z,.115,1.02,.115)
  }

  function parkCars(){
    const park=carBuilder(geometry)
    // Saloon, estate and hatchback. Keep the nose pointing down its lane.
    const cars=[
      [-45,1,2,0x7d3430],[-25,1,1,0xe5e1d9],[71,1,0,0x364252],
      [58,-1,2,0xc0c4c6],[-61,-1,0,iron],[22,-1,1,0x325565]
    ]
    cars.forEach(([station,lane,type,color],i)=>{
      const [x,z,u,v]=roadPoint(station,lane*1.98)
      block(x,z,4.5*u+1.92*Math.abs(v),4.5*Math.abs(v)+1.92*u)
      park([type,color,`DEMO ${201+i}`],i,x,z,lane*u,lane*v,{scale:1.02,ground:.014})
    })
  }

  // Ved Stranden from the palace: fit five unequal houses into the 80 m run.
  // Width, eave, bays, upper storeys, wash, joinery, roof finish, rise.
  // The second strip of the atlas supplies the cross streets and returns.
  function createQuay(){
    const ivory='#e9e4d7',ink='#393b39',lots=[
      [23,16.3,9,3,'#dad8cd',ivory,0,4.2],
      [13,16.8,4,3,'#d1c7b5',ink,1,4.7],
      [22,15.7,7,3,'#bca694',ivory,2,4.3],
      [11,11.9,4,2,'#b8755b',ivory,0,4],
      [11,12.4,4,2,'#90483d',ivory,0,5.6],
      [16,17,6,3,'#d6cec1',ivory],
      [16,18,5,4,'#af8169',ivory],
      [16,17,5,3,'#c7b388',ink],
      [16,17,6,3,'#974d3f',ivory],
      [16,18,5,3,'#a9aca3',ivory]
    ]
    // Same random budget as the old six sheets of 20 six-pane windows.
    const tones=Array.from({length:6*20*6},rand)
    const W=2048,H=1280
    let left=0
    const tiles=lots.map(([w,h],i)=>{
      if(i===5)left=0
      const tile=[left*25,i<5?0:512,w*25,h*25]
      left+=w
      return tile
    })
    const roofs=['#424347','#934d38','#7fa599']
    roofs.forEach((_,i)=>tiles.push([672*i,1024,672,256]))
    // Reuse the strip below the tallest first-row lot (420 px). Each
    // opening has a gutter so minification samples the frame, not its neighbour.
    const windows=tiles.length
    for(let i=0;i<8;i++)tiles.push([8+i*64,432,48,72])
    const map=paint(W,H,c=>{
      for(let i=0;i<8;i++)paintJoinery(c,tiles[windows+i],i)
      function rect(m,x,y,w,h){c.fillStyle=m;c.fillRect(x,y,w,h)}
      function fade(y,h,a,b){
        const g=c.createLinearGradient(0,y,0,y+h)
        g.addColorStop(0,a);g.addColorStop(1,b);return g
      }
      function tile([x,y,w,h],draw){
        c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
        c.scale(25,25);draw();c.restore()
      }
      lots.forEach(([w,h,n,f,base,frame],k)=>{
        tile(tiles[k],()=>{
          const bay=w/n,step=(h-4.4)/f,shop=[3,5,7,9].includes(k)
          paintWall()
          for(let i=0;i<n;i++){
            const x=(i+.5)*bay
            upperStoreys(x)
            groundFloor(x,i)
          }
          if(k===2){
            rect(fade(.36,h-4.8,'#453a33','#907768'),w/2-4.25,.36,8.5,h-4.8)
            for(let j=-14;j<=14;j++)rect('#c5ad94',w/2+j*.29,h-5.19,.12,.76)
          }
          for(const x of [.1,w-.21])rect('#5f5853',x,0,.11,h)

          function paintWall(){
            rect(base,0,0,w,h)
            for(let i=0;i<80;i++){
              const a=tones[k*60+i]
              rect(i%2?'#322a2010':'#fff4d60d',a*w,0,.03+a*.18,h)
            }
            rect(fade(0,1.3,'#36291eb0','#36291e00'),0,0,w,1.3)
            rect('#40383230',0,h-4.25,w,4.25)
            if(k===2||k===0||k===6)for(let y=h-4;y<h;y+=.42){
              rect('#544538a8',0,y,w,.048);rect('#fff4da99',0,y+.048,w,.046)
            }
            rect('#4a413977',0,h-.45,w,.45)
            rect('#41362d77',0,h-4.35,w,.34);rect(ivory,0,h-4.41,w,.15)
          }

          function sash(x,y,b,t,j){
            const a=tones[50*k+5*j+Math.round(x)],l=x-b/2
            // Ved Stranden: lit arris, shaded return and a darker head.
            rect('#554438ac',l-.1,y-.12,b+.18,t+.18)
            rect('#f6eddbb0',l+b,y,.065,t)
            rect(frame,l,y,b,t)
            reflectedGlass(c,l+.09,y+.09,b-.18,t-.18,j/f,a)
            if(a<.24)rect('#eadfc694',l+.1,y+.14,b*.26,t-.25)
            if(a>.86)rect('#dad7c7a6',l+.09,y+.09,b-.18,t*.24)
            rect(frame,x-.046,y,.092,t)
            if(t>1.3){
              rect(frame,l,y+t*.32,b,.095)
              if(k!==1&&k!==7)rect(frame,l,y+t*.67,b,.038)
            }
            rect(fade(y+t,.37,'#36291ed9','#36291e00'),l-.16,y+t,b+.32,.37)
            rect('#ede4d1',l-.13,y+t,b+.26,.09)
          }

          function upperStoreys(x){
            // Returned pilasters seen on the Højbro corner, kept to the
            // light, vertically divided street fronts.
            if([5,9].includes(k)){
              const edge=x-bay/2
              rect('#563b2d60',edge,0,.26,h-4.42)
              rect('#fff4e49c',edge,0,.18,h-4.42)
              rect('#fff4e4b0',edge,.21,.33,.31)
            }
            for(let j=0;j<f;j++){
              const t=k===2&&!j?1.06:step*(j===0?.52:.64),y=(j+.51)*step-t/2
              sash(x,y,Math.min(1.48,bay*.54),t,j)
              if((k===1||k===2)&&j===f-1){
                rect('#58443696',x-.91,y-.22,1.9,.26)
                rect(ivory,x-.98,y-.31,1.96,.14)
              }
            }
          }

          function groundFloor(x,i){
            if(i===(k===2?n-1:Math.floor(n/2))){
              const y=h-2.81
              c.fillStyle='#252321';c.beginPath();c.arc(x,y,1.04,P,2*P);c.fill()
              rect('#252321',x-1.04,y,2.08,2.82)
              rect('#433e35',x-.86,y+.08,1.72,2.72)
              for(const s of [-1,1])rect('#2e2f2c',x+s*.4-.32,y+.27,.64,1.83)
            }else if(shop){
              shopfront(x,i)
            }else{
              sash(x,h-3.69,1.42,2.04,f)
              rect('#383c3d',x-.6,h-1.15,1.2,.73)
              for(let j=-2;j<=2;j++)rect('#777673',x+j*.22,h-1.15,.048,.73)
            }
          }

          function shopfront(x,i){
            const l=x-bay*.39,b=bay*.78
            rect(k===7?'#453630':'#313e3a',l,h-3.85,b,3.8)
            reflectedGlass(c,l+.12,h-3.25,b-.24,2.8,1,tones[k*60+i])
            rect('#273134',x-.048,h-3.25,.096,2.8)
            rect('#202725',l,h-2.65,b,.11)
            for(let j=0;j<4;j++)rect('#e4c78d8c',l+.26+j*.4,h-.98,.24,.46)
            c.fillStyle=ivory;c.font='.26px serif';c.textAlign='center'
            if(i===1)c.fillText(k===7?'BØGER':'CAFÉ',x,h-3.45)
          }
        })
      })
      // Slate, pantiles and standing-seam copper.
      roofs.forEach((m,k)=>tile(tiles[lots.length+k],()=>{
        rect(m,0,0,27,11)
        for(let x=0;x<27;x+=k===1?.37:.89){
          rect('#29201d55',x,0,.067,11);rect('#fff0cb44',x+.07,0,.057,11)
        }
        if(k!==2)for(let y=0;y<11;y+=.43)rect('#211b1a55',0,y,27,.055)
        rect(fade(0,10,'#19141351','#19141300'),0,0,27,11)
      }))
    })
    map.anisotropy=4
    // One opaque batch, including the returns seen down Boldhusgade.
    const pos=[],uv=[],indices=[]
    function panel(k,a,b,c,d){
      const [x,y,w,h]=tiles[k],i=pos.length/3
      const l=(x+2)/W,r=(x+w-2)/W,t=1-(y+2)/H,v=1-(y+h-2)/H
      pos.push(...a,...b,...c);uv.push(l,v,r,v,d?r:(l+r)/2,t)
      indices.push(i,i+1,i+2)
      if(d){pos.push(...d);uv.push(l,t);indices.push(i,i+2,i+3)}
    }
    function wall(k,x,z,w,h,r=0){
      const a=w/2*Math.cos(r),b=w/2*Math.sin(r)
      panel(k,[x-a,0,z+b],[x+a,0,z-b],[x+a,h,z-b],[x-a,h,z+b])
      principalSills(k,x,z,w,h,r)
    }

    // Only the principal storey needs parallax. Use the same stone batch
    // as the projecting belt and match the lowest upper sash in the atlas.
    function principalSills(k,x,z,w,h,r){
      const [width,height,n,f]=lots[k],pitch=w/n
      const step=(height-4.4)/f,y=h*(4.4+.17*step)/height
      const span=(Math.min(1.48,.54*width/n)+.26)*w/width
      const dx=Math.cos(r),dz=Math.sin(r)
      for(let i=0;i<n;i++){
        const u=(i+.5)*pitch-w/2
        if(k===2&&Math.abs(u)<4.25)continue
        box(chalk,x+dx*u+dz*.11,y-.055,z-dz*u+dx*.11,span,.11,.26,r)
      }
    }

    function row(X,Z,r){
      const dx=Math.cos(r),dz=Math.sin(r)
      const at=(x,z)=>[X+x*dx+z*dz,Z-x*dz+z*dx]
      function blockAt(m,x,y,z,w,h,d,tilt=0){
        const [u,v]=at(x,z)
        box(m,u,y,v,w,h,d,r,tilt)
      }
      function roofPanel(k,...points){
        panel(k,...points.map(([x,y,z])=>{
          const [u,v]=at(x,z)
          return [u,y,v]
        }))
      }
      let left=0
      const z=0
      for(let k=0;k<5;k++){
        rand() // Retire one original seeded lot height.
        const [w,h,n,,,,metal,rise]=lots[k],x=left+w/2,right=left+w
        buildElevation(k,x,z,w,h)
        buildRoof(k,left,right,z,h,metal,rise)
        if(k===2)buildGallery(x,z,h)
        else buildDormers(k,left,z,w,h)
        if(k===3)buildAwnings(left,z,w,h,n)
        left=right
      }

      function buildElevation(k,x,z,w,h){
        blockAt(ash,x,h/2,z-8,w,h,15.84)
        wall(k,...at(x,z),w,h,r)
        const end=k===0?-1:k===4?1:0
        if(end)wall(k?4:5,...at(x+end*(w/2+.065),z-8),16,h,r+end*P/2)
        for(const [y,t,d,m] of [[4.32,.19,16.34,chalk],[h-.32,.17,16.3,ash],[h-.12,.25,16.66,chalk],[h+.06,.13,16.78,slate]])
          blockAt(m,x+end*.13,y,z-8,w+Math.abs(end)*.26,t,d)
      }

      function buildRoof(k,left,right,z,h,metal,rise){
        // A hip turns the corner on each end house.
        const a=[left,h,z+.28],b=[right,h,z+.28],c=[right,h,z-16.28],d=[left,h,z-16.28]
        const u=[left+(k===0?5:0),h+rise,z-8],v=[right-(k===4?4:0),h+rise,z-8]
        roofPanel(lots.length+metal,a,b,v,u);roofPanel(lots.length+metal,c,d,u,v)
        roofPanel(lots.length+metal,d,a,u);roofPanel(lots.length+metal,b,c,v)
        blockAt(slate,(u[0]+v[0])/2,h+rise,z-8,v[0]-u[0],.16,.27)
        for(const s of [-1,1]){
          const b=(u[0]+v[0])/2+s*(v[0]-u[0])*.31
          blockAt(ash,b,h+rise+.45,z-8,.77,2.1,.86)
          blockAt(chalk,b,h+rise+1.42,z-8,.98,.18,1.05)
        }
      }

      function buildGallery(x,z,h){
        // Deep shaded gallery over the rusticated storey.
        for(const dx of [-4.12,-1.37,1.37,4.12]){
          const [u,v]=at(x+dx,z+.32)
          cyl(ash,u,h/2+2,v,.33,h-4.52,.27,10)
          for(const y of [4.67,h-.55])blockAt(chalk,x+dx,y,z+.32,.92,.35,.85)
        }
        blockAt(chalk,x,5.23,z+.19,8.5,.14,.29)
        blockAt(chalk,x,h+.46,z-.14,9.3,.77,.47)
        // Low roof lights flank the gallery axis on the copper slope.
        for(const s of [-1,1])for(let i=0;i<4;i++){
          const b=x+s*(4.8+i*1.35)
          blockAt(slate,b,h+1.04,z-1.6,1.18,.16,1.49,.48)
        }
      }

      function buildDormers(k,left,z,w,h){
        // Ved_Stranden_aerialtower: three dormers on the red corner.
        const count=[5,3,0,2,3][k]
        for(let i=0;i<count;i++){
          const b=left+(i+.5)*(k===4?w-2:w)/count
          blockAt(slate,b,h+1.17,z-2.64,1.52,1.98,3.68)
          const [u,v]=at(b,z-.76)
          face('dorm',u,h+1.23,v,1.54,1.88,r)
          blockAt(slate,b,h+2.22,z-2.63,1.91,.16,4.28)
        }
      }

      function buildAwnings(left,z,w,h,n){
        for(let i=0;i<n;i++)for(let j=0;j<3;j++){
          const b=left+(i+.5)*w/n,y=j?4.4+(j-.29)*(h-4.4)/2:3.47
          if(j||i!==2)blockAt(chalk,b,y,z+.48,1.79,.075,1.27,.59)
        }
      }
    }

    function finish(){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(indices);geo.computeVertexNormals()
      obj(geo,new T.MeshStandardMaterial({map}),0,0,0,1,1,1)
    }
    return {row,wall,finish,panel,windows,belt:k=>4.32/lots[k][1]}
  }

  function buildWaterfront(){
    const quay=createQuay()
    // Palace-frame building lines, simplified from © OpenStreetMap
    // contributors (ODbL). Keep Boldhusgade open between the two runs.
    quay.row(-136,-175,.10)
    // Face the backs of the deep western lots onto Admiralgade, then
    // split its opposite side around Laksegade and Dybensgade.
    street(-68,-225,P,5,null,14.4)
    street(-128,-241,0,3,null,12.5)
    street(-34,-240,-.07,4,null,15.5)
    buildHolmen(quay)
    // Retire the duplicate lots' height draws. Gammel Strand bends
    // towards Højbro Plads on the city side of the western canal.
    rand();rand()
    street(-203,-52.5,P/2,1,null,12.5)
    street(-197,-68,1.25,4,null,12)
    street(144,1,-P/2,7)
    // Set the short return behind the Børsen ramp, clear of the long view.
    street(155,-69,-P/2,4,[13.7,16.9,15.2,17.4])
    // Nybrogade runs obliquely opposite the museum; leave the mapped
    // opening at Magstræde and frame Stormgade rather than blocking its axis.
    // Nybrogade seen from Vindebrogade: narrow fronts beside broader
    // runs. Leave room behind each end gable where the street turns.
    // Width, eave, atlas front, roof tile, rise.
    frontage(-171.5,121,P/2+.27,[
      [14,17,8,11,5.1],[12,16,5,10,4.4],[15,19,6,10,5.2],
      [13,15,7,11,4.1],[18,18,9,11,4.8],[17,17,5,11,4],[23,14,8,11,4.6]
    ])
    // Nybrogade turns away from the canal at 132489531. The last
    // gable ends on the north side of Frederiksholms Kanal (132489516).
    frontage(-152.03,186.1,P/2+.26,[
      [16,16,9,10,4.6],[18,18,8,10,5.3],[15,17,5,10,5]
    ])
    frontage(-151.81,231.38,P/2-.095,[
      [12,15,4,11,4.2],[14,19,6,11,5.4],[14,17,5,10,4.8]
    ])
    // The main row faces the quay, not Stormgade. Span the building
    // lines of 133041541, 133041573, 133041546 and 1225140182.
    // Allow for the atlas face projecting 8 cm. The first gable
    // continues the Stormgade line across the chamfered corner.
    frontage(-109.81,250.10,Math.atan2(-2.49,-83.75),[
      [24.42,15,6,11,4.7],[19.79,17,9,10,5],[21.31,16,8,11,4],[20.36,17,5,10,4.8]
    ])
    // Return down the west side of Stormgade (133041578/561/539).
    frontage(-100.22,306.8,P/2+.029,[
      [13,15,6,11,4.7],[18.3,17,9,10,5],[17.25,16,8,11,4]
    ])
    // Stormgade: follow the west wall of 25452046. The lot origin is
    // eight metres along the wall and the atlas face projects 8 cm.
    const turn=Math.atan2(5.264,179.491)
    frontage(-86.308,257.971,turn-P/2,[
      [16,15,7,10,4.1],[14,17,5,11,5],[19,16,6,10,4.7],[15,17,9,11,4]
    ])
    quay.finish()

    function street(x,z,r,n,heights,width=16){
      frontage(x,z,r,Array.from({length:n},(_,i)=>[
        width,heights?heights[i]:16+rand()*5,5+(i*3+n)%5,
        [10,11,10,12,11][i%5],[4.9,4.2,5.6,3.8][i%4]
      ]))
    }

    function frontage(x,z,r,lots){
      const dx=Math.cos(r),dz=-Math.sin(r),n=lots.length
      let edge=-8
      for(let i=0;i<n;i++){
        const [w,h,skin,metal,rise]=lots[i],half=w/2
        const b=x+dx*(edge+half),d=z+dz*(edge+half)
        edge+=w
        function part(m,y,f,W,H,D,u=0){box(m,b+u*dx-f*dz,y,d+u*dz+f*dx,W,H,D,r)}
        part(ash,h/2,-8,w,h,16)
        quay.wall(skin,b-.08*dz,d+.08*dx,w,h,r)
        for(const side of [-1,1])if(i===(side<0?0:n-1))
          quay.wall(skin,b+8*dz+side*(half+.08)*dx,d-8*dx+side*(half+.08)*dz,16,h,r+side*P/2)
        const belt=h*quay.belt(skin)
        part(chalk,belt,.15,w,.2,.44)
        part(ash,h-.37,.12,w,.19,.4)
        part(chalk,h-.14,.22,w,.28,.66)
        part(slate,h+.025,.23,w,.09,.75)
        for(const s of [-1,1])part(slate,h/2,.18,.13,h-.65,.15,s*(half-.2))
        roof(i,b,d,h,part,half,metal,rise)
        roofDetails(part,skin%5,h,rise,b,d,w)
      }

      function roof(i,b,d,h,part,half,metal,rise){
        const at=(u,y,f)=>[b+u*dx-f*dz,y,d+u*dz+f*dx]
        const a=at(-half,h,.41),c=at(half,h,.41),e=at(half,h,-16),g=at(-half,h,-16)
        const l=at(i?-half:4-half,h+rise,-8),q=at(i===n-1?half-4:half,h+rise,-8)
        // Broken slate slopes on the broad mid-row houses. Keep
        // hipped ends on the corners facing the cross streets.
        if(metal===10&&half>8&&i>0&&i<n-1){
          const u=at(-half,h+rise*.64,-2.4),v=at(half,h+rise*.64,-2.4)
          quay.panel(metal,a,c,v,u);quay.panel(metal,u,v,q,l)
          quay.panel(metal,a,u,l);quay.panel(metal,c,q,v)
        }else quay.panel(metal,a,c,q,l)
        quay.panel(metal,e,g,l,q)
        quay.panel(metal,g,a,l);quay.panel(metal,c,e,q)
        part(slate,h+rise,-8,Math.hypot(q[0]-l[0],q[2]-l[2]),.17,.33,
          (i===0?2:0)-(i===n-1?2:0))
      }

      // Højbro and the aerial: grouped dormers under short hoods, and
      // staggered stacks rather than an identical pair on every ridge.
      function roofDetails(part,type,h,rise,b,d,w){
        const stacks=[[-3,3],[2.5],[-3.4],[-2,3.2],[-2.8]][type]
        for(const u of n===1?[0]:stacks){
          const height=1.48+type*.13
          part(ash,h+rise+height/2-.6,-8,.9,height,1.08,u)
          part(chalk,h+rise+height-.6,-8,1.13,.18,1.29,u)
        }
        const count=[3,2,2,3,2][type]+Math.round((w-16)/8),width=[1.49,1.82,1.71,1.54,1.92][type]
        const top=[1.91,2.1,1.78,2.17,2.09][type],depth=(top+.1)*8.41/rise
        for(let j=0;j<count;j++){
          const u=(j-(count-1)/2)*4.3*w/16
          part(slate,h+top/2,-.56-depth/2,width,top,depth,u)
          face('dorm',b+dx*u+.49*dz,h+top*.55,d+dz*u-.49*dx,width,top*.89,r)
          part(slate,h+top,-.38-depth/2,width+.28,.15,depth+.46,u)
        }
      }
    }
  }

  function buildHolmen(quay){
    // R-plazac and R-taarn-2K519MT: a long brown brick elevation with
    // a stone base and copper roof fills the view straight through the arch.
    const cream=0xddd4c2, patina=0x79a694
    const ridge=new T.CylinderGeometry(1,1,1,3,1,false,P/2).toNonIndexed()
    ridge.computeVertexNormals()
    ridge.rotateZ(P/2)
    // The short house and the long range share a building line between
    // Boldhusgade and Holmens Kanal (OSM outer way 479459797).
    const angle=.30,dx=Math.cos(angle),dz=Math.sin(angle)
    const pitch=pitchFor(part)
    const at=(x,z)=>[-42+x*dx+z*dz,-187-x*dz+z*dx]
    front(5.5,11,14.6,4,cream,0x964f37,4.5)
    front(34.5,47,17.1,19,0x79594c,patina,5.6)
    for(const s of [-1,1])for(let i=0;i<5;i++)for(let j=0;j<4;j++)
      windowBay(i,j,s<0?-.06:58.06,2.32+j*(s<0?3.37:4.19),-1.4-i*2.8,1.45,2.28,s<0,s*P/2)
    // The transept has its own bearing, independent of the street.
    buildHolmensKirke({paint,cube,plane,sphere,gold,iron},church,pitchFor(church))

    function church(m,x,y,z,w,h,d,g=cube,r=0){
      const a=.224,c=Math.cos(a),s=Math.sin(a)
      obj(g,m,71.8+x*c+z*s,y,-246.6-x*s+z*c,w,h,d,a+r)
    }

    function part(m,x,y,z,w,h,d,g=cube,r=0){
      const [u,v]=at(x,z)
      obj(g,m,u,y,v,w,h,d,angle+r)
    }
    // All the sashes go into the existing quay batch, including the returns.
    function windowBay(i,j,x,y,z,w,h,small,r=0){
      const [u,v]=at(x,z)
      const a=w/2*Math.cos(angle+r),b=w/2*Math.sin(angle+r)
      const k=quay.windows+(small?4:0)+((i*3+j+Math.floor(i/3))%4)
      quay.panel(k,[u-a,y-h/2,v+b],[u+a,y-h/2,v-b],[u+a,y+h/2,v-b],[u-a,y+h/2,v+b])
    }
    function pitchFor(put){
      return (m,x,y,z,w,h,d,r=0)=>put(m,x,y+h/3,z,w,2*h/3,d/Math.sqrt(3),ridge,r)
    }
    function front(x,w,h,n,m,metal,rise){
      // Seat the wall on the stone storey; stop the bands short of the exposed ends.
      part(m,x,(h+4.1)/2,-7,w,h-4.1,14)
      part(cream,x,2.05,-7,w,4.1,14.18)
      for(const [y,t,k] of [[.45,.9,ash],[4.15,.22,cream],[h-.4,.18,dark],[h,.4,cream]])
        part(k,x,y,-7,w-.12,t,14.56)
      pitch(metal,x,h,-7,w,rise,14.48)
      // R-plazac: shadow line under the modillions, raised ridge and
      // occasional dressed window heads on the long brick frontage.
      part(metal,x,h+rise,-7,w-.12,.17,.28)
      part(ash,x,h-.55,.09,w-.18,.17,.24)
      for(let i=0;i<n*4;i++)part(cream,x+w*((i+.5)/(4*n)-.5),h-.33,.24,.28,.26,.26)
      for(let i=0;i<n;i++){
        const b=x+w*((i+.5)/n-.5)
        buildOpenings(b,i,n,h)
        if(n===4?i===1||i===2:i%2===0){
          part(slate,b,h+.8,-1.89,1.83,1.64,3)
          windowBay(i,3,b,h+.95,-.33,1.32,1.32,true)
          part(slate,b,h+1.62,-1.91,2.16,.13,3.7)
          part(metal,b,h+1.74,-1.91,2.24,.15,3.82)
        }
      }
    }

    function buildOpenings(b,i,n,h){
      for(let j=0;j<4;j++){
        const y=2.33+j*(h-4.48)/3
        if(!j&&i===n-1){
          part(dark,b,1.65,.18,1.68,3.3,.21)
          part(cream,b,3.47,.31,2.28,.26,.56)
          continue
        }
        const dressed=n>4&&j===2&&i%3===1
        if(dressed)part(cream,b,y+1.23,.16,1.86,.18,.4)
        part(j?dark:ash,b,y,.09,1.6,2.46,.1)
        windowBay(i,j,b,y,.2,1.43,2.28,n===4)
        part(cream,b,y-1.16,.17,1.64,.11,.34)
      }
    }
  }
}

// R-plazac: narrow divided lights on the brick range, broader casements
// at the pale corner. Four fixed variants of each, using the same reveals.
function paintJoinery(c,[x,y,w,h],i){
  const cols=i<4?4:2,rows=i<4?6:3,variant=i%4
  c.fillStyle='#594d42';c.fillRect(x-4,y-4,w+8,h+8)
  c.fillStyle='#ede8db';c.fillRect(x+3,y+3,w-6,h-6)
  reflectedGlass(c,x+5,y+5,w-10,h-10,.2+variant*.2,[.2,.72,.44,.32][variant])
  if(variant===3){
    c.fillStyle='#e3ded0a6';c.fillRect(x+5,y+5,w-10,15)
  }
  c.fillStyle='#eee9dd'
  for(let j=1;j<cols;j++)c.fillRect(x+5+j*(w-10)/cols-1,y+5,j===cols/2?2.5:1,h-10)
  for(let j=1;j<rows;j++)c.fillRect(x+5,y+5+j*(h-10)/rows-1,w-10,j===rows/3?2.5:1)
}

function paintTablet(c,W){
  let n=731
  const rnd=()=>(n=n*16807%2147483647)/2147483647
  const wash=c.createLinearGradient(0,0,0,320)
  wash.addColorStop(0,'#1c302c');wash.addColorStop(.24,'#48695c')
  wash.addColorStop(.86,'#527d6c');wash.addColorStop(1,'#699581')
  c.fillStyle=wash;c.fillRect(0,0,W,320)
  for(let i=0;i<2200;i++){
    c.fillStyle=i%2?'#b3d5ab12':'#16201c16'
    c.fillRect(rnd()*W,rnd()*320,rnd()*6,3+rnd()*56)
  }
  c.lineWidth=5;c.strokeStyle='#25352e';c.strokeRect(2,2,W-4,316)
  for(const x of [25,W-25])for(const y of [26,294]){
    for(const [dy,col] of [[3,'#1b2c26'],[0,'#967747'],[-2,'#b4a675']]){
      c.fillStyle=col;c.beginPath();c.arc(x,y+dy,8,0,2*P);c.fill()
    }
  }
}

function paintWreath(c){
  for(const s of [-1,1]){
    for(let i=0;i<25;i++){
      const a=.1+i*.122
      c.save();c.translate(160+s*102*Math.sin(a),160+123*Math.cos(a));c.rotate(s*a)
      for(const j of [-1,1]){
        c.fillStyle=j===1?'#bd9550':'#e0bc73'
        c.beginPath();c.ellipse(6*j,-6,5,13,j*.68,0,P*2);c.fill()
      }
      c.restore()
    }
  }
}

function paintJoints(c,rnd){
  const im=c.createImageData(1024,128),data=im.data
  for(let y=0;y<128;y++)for(let x=0;x<1024;x++){
    const j=4*(y*1024+x),side=Math.min(y,127-y),flag=side>=24
    const d=jointDistance(x,y,side,flag)
    const stone=flag?[150,141,157][Math.floor(x*3/1024)]:101+11*Math.sin(Math.floor((x+(y>64?18:0))/32)*41)
    const cut=d+rnd()*1.25
    const v=(cut<2.8?59:stone+(cut<4.2?17:0))+(rnd()-.5)*43+(rnd()<.055?-45:0)
    data[j]=v+2;data[j+1]=v;data[j+2]=v+(flag?-3:4);data[j+3]=255
  }
  c.putImageData(im,0,0)
}

function jointDistance(x,y,side,flag){
  const u=flag?x*3%1024/3:(x+(y>64?18:0))%32
  return Math.min(u,(flag?1024/3:32)-u,flag?side-24:Math.min(side,24-side))
}

function pathNormals(path){
  const normals=[]
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],l=Math.hypot(x-a,z-b)
    normals.push([(b-z)/l,(x-a)/l])
  }
  return normals
}

function roadPoint(x,offset){
  const i=borsgade.findIndex(([u])=>u>=x)
  const [a,b]=borsgade[i-1],[c,d]=borsgade[i]
  const length=Math.hypot(c-a,d-b),u=(c-a)/length,v=(d-b)/length
  return [x-offset*v,b+(x-a)*v/u+offset*u,u,v]
}

// Warp the four corners to the same mitred ends as the road surface.
// Local -X is the start section; local +Z always points to the right.
function roadBand(a,b,side,inset,width,y,height,finish=inset){
  const g=new T.BoxGeometry(1,height,width)
  const {position,uv,normal}=g.attributes
  for(let i=0;i<position.count;i++){
    const end=position.getX(i)<0?a:b
    const offset=end.r-(end===a?inset:finish)
    const [x,z]=end.at(side*offset+position.getZ(i))
    position.setXYZ(i,x,y+height/2+position.getY(i),z)
    if(normal.getY(i))uv.setXY(i,x,-z)
  }
  g.computeVertexNormals()
  return g
}

function layThroughLanes(obj,asphalt,sections){
  // A single indexed sweep keeps the wheel wear, UVs and road edges
  // continuous at every turn, including the narrower museum approach.
  const positions=[],uv=[],light=[],index=[]
  const n=96
  for(const end of sections){
    for(let j=0;j<=n;j++){
      const t=2*j/n-1,[x,z]=end.at(t*end.r)
      const d=Math.abs(t)*5
      const wear=1+.095*Math.exp(-8*(d-1.2)**2)+.12*Math.exp(-7*(d-2.85)**2)
      const i=positions.length/3
      positions.push(x,.014,z)
      uv.push(x,-z)
      light.push(wear,wear,wear)
      if(j&&i>n)index.push(i-n-2,i-n-1,i-1,i-1,i-n-1,i)
    }
  }
  const deck=new T.BufferGeometry()
  deck.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  deck.setAttribute('color',new T.Float32BufferAttribute(light,3))
  deck.setIndex(index)
  deck.computeVertexNormals()
  const lanes=asphalt.clone()
  lanes.vertexColors=true
  obj(deck,lanes,0,0,0,1,1,1)
}

// Match ShapeGeometry's (x,-z) metre coordinates through the throat.
// Project only the horizontal faces; keep the narrow returns uncollapsed.
function streetBlock(x,y,z,w,h,d,yaw=0,segments=1){
  const g=new T.BoxGeometry(w,h,d,1,1,segments).rotateY(yaw).translate(x,y,z)
  const {position,normal,uv}=g.attributes
  for(let i=0;i<position.count;i++){
    if(normal.getY(i))uv.setXY(i,position.getX(i),-position.getZ(i))
  }
  return g
}

// Periodic patches keep some tonal variation after the fine grit mips out.
// Local seed: road finishing must not move any street furniture or traffic.
function streetFinish(paint,marking){
  const size=marking?256:512
  const map=paint(size,size,c=>{
    let seed=48271
    const random=()=>(seed=seed*16807%2147483647)/2147483647
    function patches(n){
      const samples=Float32Array.from({length:n*n},()=>random()-.5)
      const at=(x,y)=>samples[(y%n)*n+x%n]
      return (x,y)=>{
        const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v)
        const row=k=>at(i,k)*(1-u+i)+at(i+1,k)*(u-i)
        return row(j)*(1-v+j)+row(j+1)*(v-j)
      }
    }
    const broad=patches(7),fine=patches(43)
    const image=c.createImageData(size,size)
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const tone=14*broad(x,y)+11*fine(x,y)+28*(random()-.5)
      const v=marking?219+tone-(random()<.09?83:0):64+tone
      const i=4*(y*size+x)
      image.data[i]=v
      image.data[i+1]=v+(marking?-9:6)
      image.data[i+2]=v+(marking?-33:10)
      image.data[i+3]=255
    }
    c.putImageData(image,0,0)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.setScalar(marking?1/3:1/12)
  const finish=roadSurface(map,1,1)
  if(marking)finish.normalScale.setScalar(.29)
  return finish
}
