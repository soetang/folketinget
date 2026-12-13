import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const P=Math.PI
const ash=0x897666,cap=0x695949,edge=0xac9985

export function buildChristianIX(geometry,facades,{out,block,addHerd}){
  // The cartouches and the bridle share the same rings.
  const ring=new T.TorusGeometry(1,.105,6,20)
  buildCourtyardScreen(geometry,facades.stones,block,ring)

  // Christian IX, facing the riding grounds.
  const finishes=castingFinishes()
  buildPedestal(geometry,facades,block,finishes)
  new GLTFLoader().load('assets/horse.glb',g=>{
    // Both the statue and the herd build new geometry from the same source.
    const source=g.scene.getObjectByProperty('isMesh',true).geometry
    const horse=new T.Mesh(sculptHorse(source),finishes.bronze)
    horse.scale.setScalar(.021);horse.position.set(0,4.12,61.53)
    horse.castShadow=horse.receiveShadow=true;out.add(horse)
    horse.updateMatrixWorld(true) // Static statue loaded after scene construction.
    addHerd(source)
  })
  castFigures(geometry,finishes,ring)
}

// Courtyard screen: the iron gate meets the narrow returns just before the step.
// Plan 94618610: ~16 m back from the Ridebanen ends of the wings (z=41).
function buildCourtyardScreen(geometry,stones,block,ring){
  const {obj,box,orb,cyl,square,shadow,trim,iron}=geometry
  const z=25,wall=18
  // Absolute offsets, from the carriageway to the wall; outer bays have wickets.
  const posts=[2.82,7.77,12.37,16.97],walk=(posts[2]+posts[3])/2,half=.73
  const dressed=[stones[1],stones[12],stones[15],stones[3]],carved=stones[14]
  const sides=[-1,1]
  function turned(rows){
    return new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),24)
  }
  const bowl=turned([[0,0],[.44,0],[.44,.07],[.39,.11],[.38,.16],[.24,.22],
    [.21,.32],[.27,.39],[.33,.41],[.33,.45],[.28,.47],[.39,.53],[.48,.65],
    [.51,.79],[.5,.87],[.43,.97],[.48,1],[.48,1.05],[.41,1.08],[.38,1.2],
    [.3,1.27],[.15,1.31],[.14,1.37],[0,1.37]])
  const crown=turned([[0,0],[.27,0],[.3,.04],[.28,.08],[.31,.14],[.32,.19],[.24,.19],[.23,.1],[0,.1]])
  const arch=new T.TubeGeometry(new T.CatmullRomCurve3([
    [.28,.14],[.34,.27],[.3,.39],[.19,.44],[.08,.42],[0,.46]
  ].map(([x,y])=>new T.Vector3(x,y,0))),12,.036,6)
  // A tapered ridge along each stroke. Four vertices per station give the
  // casting a highlight on both faces without a tube per individual curl.
  function relief(...strokes){
    const vertices=[],indices=[]
    for(const path of strokes){
      for(let j=0;j<path.length;j++){
        const [x,y,r,d=r]=path[j],a=path[j-1]??path[j],b=path[j+1]??path[j]
        const dx=b[0]-a[0],dy=b[1]-a[1],k=r/Math.hypot(dx,dy),i=vertices.length/3
        vertices.push(x+dy*k,y-dx*k,0,x,y,d,x-dy*k,y+dx*k,0,x,y,-d)
        if(!j)indices.push(i,i+1,i+2,i,i+2,i+3)
        else for(let q=0;q<4;q++){
          const u=i+q,v=i+(q+1)%4
          indices.push(u-4,u,v,v,v-4,u-4)
        }
        if(j===path.length-1)indices.push(i,i+2,i+1,i,i+3,i+2)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }
  // Q-picx-08: inward rolling stone ears, three lions passant on each face.
  const volute=relief([[.13,-.37,.018],[.02,-.26,.051],[-.077,-.09,.071],
    [-.114,.035,.065],[-.083,.134,.061],[.009,.17,.061],[.097,.136,.056],
    [.132,.055,.05],[.107,-.024,.049],[.045,-.046,.043],[.008,-.012,.041],[.03,.024,.027]])
  const lion=relief(
    [[-.244,.041,.016],[-.19,.052,.065],[-.148,.005,.067],[-.064,.004,.046],
      [.043,.021,.036],[.127,.011,.052],[.17,-.014,.028]],
    [[.114,.008,.021],[.174,.069,.018],[.244,.079,.016],[.283,.036,.015],
      [.257,-.006,.015],[.214,.003,.021],[.22,.034,.007]],
    [[-.14,.008,.026],[-.221,-.026,.018],[-.279,-.013,.018],[-.288,.018,.009]],
    [[-.107,.001,.031],[-.128,-.065,.017],[-.184,-.068,.022]],
    [[.108,.01,.034],[.049,-.054,.019],[.005,-.059,.02]],
    [[.136,.008,.027],[.188,-.056,.017],[.244,-.06,.021]])
  const flute=new T.SphereGeometry(1,8,5)
  function urn(x,y,i){
    box(carved,x,y+.08,z,.98,.16,.98)
    y+=.16
    obj(bowl,carved,x,y,z,1,1,1)
    // Lobed lower bowl and a swag slung between the bosses.
    for(let j=0;j<20;j++){
      const a=j*P/10,u=Math.sin(a),v=Math.cos(a)
      obj(flute,ash,x+.39*u,y+.62,z+.39*v,.081,.217,.078,a,.72)
      obj(flute,trim,x+.486*u,y+.96+.073*Math.cos(4*a),z+.486*v,.106,.094,.1,a)
      if(j%5===0)orb(carved,x+.49*u,y+1.04,z+.49*v,.134,.145,.116,a)
    }
    if(i===2)orb(trim,x,y+1.41,z,.19,.16,.19)
    else for(let j=-1;j<=1;j++)orb(carved,x+j*.093,y+1.42,z,.086,j===0?.194:.12,.119,0,0,-.42*j)
  }
  function cartouche(x,y){
    orb(carved,x,y+.77,z,.61,.8,.445)
    for(const s of sides){
      orb(carved,x+s*.47,y+.68,z,.224,.52,.33,0,0,-s*.43)
      for(const f of sides){
        for(const [u,h,r] of [[.54,.91,1],[.253,1.26,.63]]){
          orb(cap,x+s*u,y+h,z+f*.251,.152*r,.161*r,.079)
          obj(volute,trim,x+s*u,y+h,z+f*.32,r,r,r,s<0?P:0)
        }
        orb(ash,x+s*.29,y+1.16,z+f*.297,.115,.38,.102,0,0,s*.65)
      }
    }
    for(const f of sides){
      const v=z+f*.433
      orb(ash,x,y+.808,v,.396,.537,.077)
      obj(ring,trim,x,y+.808,v,.393,.539,.45)
      for(let j=0;j<3;j++){
        const h=y+.592+j*.21
        obj(lion,trim,x,h,v+f*(j===1?.069:.06),1,1,.84,f<0?P:0)
      }
    }
  }
  function arms(x,y){
    // Stepped socle, scrolled cartouche with three raised lions, open royal crown.
    box(carved,x,y+.095,z,1.62,.19,1.62)
    square(carved,x,y+.31,z,1.53,.24,1.03)
    box(trim,x,y+.49,z,1.09,.12,1.09)
    y+=.55
    cartouche(x,y)
    y+=1.46
    obj(crown,trim,x,y,z,1,1,1)
    for(let j=0;j<8;j++){
      const a=j*P/4
      obj(arch,carved,x,y,z,1,1,1,a)
      orb(trim,x+.302*Math.cos(a),y+.174,z-.302*Math.sin(a),.052,.065,.052)
    }
    orb(ash,x,y+.478,z,.085,.081,.085)
    box(trim,x,y+.629,z,.043,.202,.048)
    box(trim,x,y+.651,z,.155,.04,.05)
  }
  function pierShaft(x,i,w,h){
    // Recessed bed joints, alternating headers and rounded corner shafts.
    const bottom=.786,top=h-.452
    box(cap,x,(bottom+top)/2,z,w-.071,top-bottom,w-.071)
    const beds=[0,.211,.419,.567,.778,1]
    for(let j=0;j<5;j++){
      const height=(beds[j+1]-beds[j])*(top-bottom),y=bottom+beds[j]*(top-bottom)+height/2
      const m=dressed[(i+j)%4],n=j%2===0?1:2
      for(let k=0;k<n;k++)box(m,x+((k+.5)/n-.5)*w,y,z,w/n-.012,height-.019,w)
      for(const s of sides)for(const f of sides)
        cyl(m,x+s*(w/2-.091),y,z+f*(w/2-.091),.128,height-.015,.128,10)
    }
  }
  function pier(x,i){
    const principal=i===0,w=principal?1.8:1.19,foot=w+.24,h=principal?4.6:4.43
    block(x,z,foot,foot)
    shadow(x,z,foot*2.35,foot*2.35)
    box(cap,x,.094,z,foot,.188,foot)
    box(carved,x,.395,z,foot-.046,.414,foot-.046)
    square(trim,x,.654,z,foot-.046,.104,w+.046)
    box(ash,x,.746,z,w+.117,.08,w+.117)
    pierShaft(x,i,w,h)
    for(const [dy,b,t,m] of [[.412,.134,.08,trim],[.323,.073,.098,cap],[.216,.255,.116,ash],
      [.139,.357,.038,cap],[.06,.425,.12,carved]])box(m,x,h-dy,z,w+b,t,w+b)
    if(principal)arms(x,h)
    else urn(x,h,i)
  }

  // Ironwork in the screen plane, or swung inward 90 degrees on the open leaves.
  // P-12, Q-picx-08/09: pierced flame heads and paired scrolls on
  // the lower intermediate rail. The upper intermediate rail is plain.
  const cast=0x434342
  const flame=relief(
    [[0,-.031,.02],[0,.033,.021],[0,.062,.032],[0,.111,.015]],
    ...sides.map(s=>[[0,.106,.017],[s*.036,.139,.014],[s*.039,.17,.014],[0,.213,.019]]),
    [[0,.199,.021],[.012,.24,.033],[.005,.277,.024],[-.014,.314,.014],[-.006,.351,.002]])
  const scroll=relief(
    [[-.024,.083,.012],[-.048,.077,.01],[-.057,.05,.01],[-.034,.025,.012],
      [0,.022,.012],[.034,.025,.012],[.057,.05,.01],[.048,.077,.01],[.024,.083,.012]],
    [[0,.02,.014],[0,.086,.011],[0,.116,.022],[0,.153,.002]])
  const stud=new T.OctahedronGeometry(1),pin=new T.CylinderGeometry(1,1,1,12)
  function grille(x,v,width,lo,hi,open,spikes){
    const a=open?P/2:0,n=Math.max(2,Math.round(width/.151)),pitch=width/n
    const rails=[lo+.046,hi-.048]
    if(lo<1){
      rails.push(1.61)
      if(hi>3)rails.push(2.51)
    }
    for(const y of rails){
      box(iron,x,y,v,width,.061,.103,a)
      box(cast,x,y+.026,v,width,.014,.108,a)
    }
    function fittings(b,d,last){
      for(const y of rails){
        obj(stud,cast,b,y,d,.032,.032,.076,a)
        if(last||y===2.51)continue
        const bx=b+(open?0:pitch/2),dz=d-(open?pitch/2:0)
        if(y!==rails[1])obj(scroll,cast,bx,y,dz,pitch/.151,1,1,a)
        if(y!==rails[0])obj(scroll,cast,bx,y,dz,pitch/.151,1,1,a,P)
      }
    }
    function picket(j){
      const u=(j-n/2)*pitch,b=x+(open?0:u),d=v-(open?u:0),end=j===0||j===n
      const t=end?.056:.026
      box(iron,b,(lo+hi)/2,d,t,hi-lo,t,a)
      if(spikes)obj(flame,cast,b,hi,d,1,1,1,a)
      fittings(b,d,j===n)
    }
    for(let j=0;j<=n;j++)picket(j)
  }
  function fixed(s,left,right){
    const w=right-left,x=s*(right+left)/2
    block(x,z,w,.59)
    shadow(x,z,w*1.35,1.58)
    box(carved,x,.295,z,w,.59,.483)
    box(cap,x,.609,z,w,.038,.532)
    box(ash,x,.666,z,w,.076,.59)
    grille(x,z,w,.704,3.54,false,true)
  }
  function leaf(x,length,height){
    const v=z-length/2
    block(x,v,.11,length)
    grille(x,v,length,.095,height,true,height>3)
    // Rail-height straps return to the stone jambs (P-12). The knuckles,
    // pin collars and paired strap fasteners are modelled in relief.
    const s=Math.sign(x)
    for(const y of height>3?[.141,1.61,2.51,height-.048]:[.141,height-.048]){
      obj(pin,iron,x,y,z,.056,.17,.056)
      if(height>3){
        box(iron,x+s*.11,y,z,.22,.085,.084)
        box(cast,x+s*(y<.786?.072:.19),y,z,.031,.219,.146)
      }
      for(const f of sides){
        obj(pin,iron,x,y+f*.082,z,.072,.028,.072)
        box(cast,x+f*.047,y,z-.166,.016,.076,.305)
        for(const u of [.119,.273])obj(stud,iron,x+f*.054,y,z-u,.013,.017,.017)
      }
    }
    box(iron,x,height/2,z-length,.074,height,.074)
  }
  for(const s of sides){
    posts.forEach((u,i)=>pier(s*u,i))
    fixed(s,posts[0]+.88,posts[1]-.58)
    fixed(s,posts[1]+.58,posts[2]-.58)
    fixed(s,posts[2]+.58,walk-half)
    fixed(s,walk+half,posts[3]-.58)
    fixed(s,posts[3]+.58,wall)
    // Only the transom crosses the pedestrian path. Both thresholds stay level.
    grille(s*walk,z,2*half,2.51,3.54,false,true)
    for(const f of sides){
      const x=s*(walk+f*half)
      box(iron,x,1.255,z,.076,2.51,.107)
      block(x,z,.076,.107)
    }
    leaf(s*(walk+half),2*half,2.46)
    leaf(s*(posts[0]-1.092),posts[0]-1.092,3.54)
  }
}

// One tile of volume noise for the casting. Sampling in world space keeps
// oxidation continuous across welded seams, fittings and separate instances.
function castingFinishes(){
  let state=7391
  const grain=new Uint8Array(64**3*4)
  for(let i=0;i<grain.length;i++){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    grain[i]=state>>>24
  }
  const pits=new T.Data3DTexture(grain,64,64,64)
  pits.wrapS=pits.wrapT=pits.wrapR=T.RepeatWrapping
  pits.magFilter=T.LinearFilter;pits.minFilter=T.LinearMipmapLinearFilter
  pits.generateMipmaps=true;pits.needsUpdate=true
  return {
    bronze:casting(0xffffff,pits),relief:casting(0xc3b9ab,pits),
    recess:casting(0x887162,pits),highlight:casting(0xffecc8,pits)
  }
}

function casting(tone,pits){
  const m=new T.MeshStandardMaterial({color:tone,roughness:.65,metalness:.22})
  m.onBeforeCompile=shader=>{
    shader.uniforms.pits={value:pits}
    shader.vertexShader='varying vec3 castingPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 castPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        castPoint=instanceMatrix*castPoint;
      #endif
      castingPos=(modelMatrix*castPoint).xyz;
    `)
    shader.fragmentShader='uniform highp sampler3D pits;\nvarying vec3 castingPos;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 p=castingPos-vec3(0.,6.,61.);
      vec3 n=normalize(normal*mat3(viewMatrix));
      vec4 cloud=texture(pits,p*.044)-.5;
      vec4 scaleNoise=texture(pits,p*.183+cloud.xyz*.012)-.5;
      vec4 grainNoise=texture(pits,p*.83)-.5;
      vec4 pores=texture(pits,p*3.1)-.5;
      float rain=texture(pits,p*vec3(.69,.038,.69)+cloud.xyz*.021).r-.5;
      float wear=cloud.r*.56+scaleNoise.g*.42+grainNoise.b*.29+pores.a*.23+rain*.34;
      float exposure=n.y*.19+wear+.48;
      float oxide=smoothstep(.15,.55,exposure);
      float bloom=smoothstep(.43,.88,exposure+.17*cloud.g);
      float rim=smoothstep(.66,.99,n.y)*smoothstep(.05,.4,scaleNoise.r+grainNoise.g*.45);
      vec3 base=mix(vec3(.091,.047,.021),vec3(.044,.193,.158),oxide);
      base=mix(base,vec3(.268,.548,.455),bloom);
      base=mix(base,vec3(.39,.228,.085),rim);
      diffuseColor.rgb*=base*(.91+.32*grainNoise.r+.27*pores.r+.18*rain);
      roughnessFactor=clamp(.39+.32*oxide+.19*pores.g-.24*rim,.26,.87);
      metalnessFactor=.61-.44*oxide+.26*rim;
      normal=normalize(normal+mat3(viewMatrix)*(pores.rgb*.155+grainNoise.xyz*.077));
    `)
  }
  return m
}

// R-monument1/2: broad seat, staggered plain stone courses, bronze cap.
function buildPedestal({box,orb,cyl,shadow,tile},{dressedSheet,dressedBox},block,{bronze,relief,highlight}){
  const dieSheet=dressedSheet(3,5,.75,'plinth')
  const pedestal=[0xa09481,0xa09685,0x96917d,0x94897a].map(c=>dressedBox(dieSheet,c))
  block(0,61,4.8,7.6)
  box(tile,0,.026,61,11,.052,10.8)
  shadow(0,61,10,14,.061)
  for(let [y,w,h,d,m] of [[.45,4.8,.8,7.6,cap],[.9,4.33,.1,6.91,ash],
   [2.08,3.06,2.26,5.96,cap],[3.29,3.3,.16,6.2,cap],[3.47,3.58,.2,6.46,edge],
   [3.62,3.38,.1,6.27,ash],[3.81,3.16,.28,5.34,cap],[4.035,2.9,.17,5.22,bronze]])box(m,0,y,61,w,h,d)
  for(let row=0;row<3;row++){
    const n=row%2?6:5
    for(let i=0;i<n;i++)box(pedestal[(i+row)%4],
      0,1.325+.75*row,58+(i+.5)*6/n,3.1,.742,6/n-.009)
  }
  for(let s of [-1,1]){
    orb(relief,0,2.37,61+s*3,.44,.54,.09)
    for(let a of [-1,1]){
      for(let j=0;j<10;j++){
        let t=j*.218
        orb(bronze,a*.66*Math.sin(t),2.33-.73*Math.cos(t),61+s*3.06,.092,.183,.072,0,0,a*(1.12-t))
      }
      box(highlight,a*.17,2.37,61+s*3.092,.052,.56,.05,0,0,a*.48)
      orb(bronze,a*.19,2.98,61+s*3.05,.14,.16,.07)
    }
    cyl(bronze,0,2.91,61+s*3.05,.24,.14,.31)
    orb(bronze,0,3.09,61+s*3.05,.095,.135,.09)
  }
}

// Tuck the old galloping limbs up inside the new shoulders and thighs.
function tuckLimbs(v){
  const {x,y,z}=v
  if(z>25 && y<90){
    let w=T.MathUtils.smoothstep(90-y,0,17)
    v.lerp(new T.Vector3(x<0?-15:15,81,x<0?46:51),w)
  }else if(z< -51 && y<88){
    let w=T.MathUtils.smoothstep(88-y,0,19)
    v.lerp(new T.Vector3(x<0?-16:16,80,x<0?-92:-82),w)
  }
}

function weldHorse(src){
  let pts=[],idx=[],lookup=new Map(),remap=[]
  const pos=src.attributes.position
  for(let i=0;i<pos.count;i++){
    let v=new T.Vector3().fromBufferAttribute(pos,i),key=v.toArray().join()
    if(!lookup.has(key)){
      const {y,z}=v
      tuckLimbs(v)
      if(z< -116 && y>112){
        let d=-z-116
        v.z+=d*.61;v.y-=d*.69
      }
      if(z>88 && y>106)v.x*=1.13
      lookup.set(key,pts.length);pts.push(v)
    }
    remap.push(lookup.get(key))
  }
  for(let i=0;i<src.index.count;i+=3){
    let tri=[0,1,2].map(j=>src.index.getX(i+j))
    if(tri.every(j=>pos.getY(j)<71))continue
    idx.push(...tri.map(j=>remap[j]))
  }
  return {pts,idx}
}

function subdivideHorse({pts,idx},weight){
  const count=pts.length,edges=new Map(),next=[],refined=pts.slice()
  const neighbors=pts.map(()=>new Set())
  function split(a,b,c){
    let key=Math.min(a,b)*count+Math.max(a,b)
    if(edges.has(key)){
      let [i,d]=edges.get(key)
      refined[i].multiplyScalar(.8).addScaledVector(pts[c],.1).addScaledVector(pts[d],.1)
      return i
    }
    neighbors[a].add(b);neighbors[b].add(a)
    let i=refined.length
    edges.set(key,[i,c]);refined.push(pts[a].clone().lerp(pts[b],.5))
    return i
  }
  for(let i=0;i<idx.length;i+=3){
    let a=idx[i],b=idx[i+1],c=idx[i+2],u=split(a,b,c),v=split(b,c,a),w=split(c,a,b)
    next.push(a,u,w,u,b,v,w,v,c,u,v,w)
  }
  neighbors.forEach((ns,i)=>{
    if(ns.size<3)return
    refined[i]=pts[i].clone().multiplyScalar(1-weight)
    for(let j of ns)refined[i].addScaledVector(pts[j],weight/ns.size)
  })
  return {pts:refined,idx:next}
}

// Weld UV splits before subdivision. A lightly weighted Loop stencil
// rounds triangle edges without shrinking the ears and the muzzle away.
function sculptHorse(src){
  const first=subdivideHorse(weldHorse(src),.26)
  const {pts,idx}=subdivideHorse(first,.23)
  let geo=new T.BufferGeometry().setFromPoints(pts)
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
}

// Batch the cast contours, locks of hair and tack by finish.
function castFigures({obj,orb,box,cyl},{bronze,relief,recess,highlight},ring){
  const contours=new Map()
  function joinPart(m,geo){
    if(!contours.has(m))contours.set(m,{vertices:[],triangles:[]})
    const {vertices,triangles}=contours.get(m),start=vertices.length/3
    for(let x of geo.attributes.position.array)vertices.push(x)
    for(let i of geo.index.array)triangles.push(i+start)
  }
  function cord(m,r,...points){
    let path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
    joinPart(m,new T.TubeGeometry(path,points.length*3,r,7,false))
  }
  // Horizontal sections, bottom to top: height, fore/aft, half width,
  // half depth, lateral offset. Measurements in the horse's native units.
  function form(m,rows){
    const curves=[0,1,2,3,4].map(k=>rows.map(r=>r[k]??0))
    let vertices=[],indices=[],n=18
    for(let i=0;i<=3*(rows.length-1);i++){
      let j=Math.floor(i/3),t=i/3-j
      let [y,z,w,d,x]=curves.map(a=>{
        let b=a[j],c=a[j+1]??b,p=(c-(a[j-1]??b))*.5,q=((a[j+2]??c)-b)*.5
        return b+t*(p+t*(3*(c-b)-2*p-q+t*(2*(b-c)+p+q)))
      })
      for(let k=0;k<n;k++){
        let a=k*2*P/n,u=i*n+k,v=i*n+(k+1)%n
        vertices.push(.021*(x+w*Math.sin(a)),4.12+.021*y,61.53+.021*(z+d*Math.cos(a)))
        if(i)indices.push(u-n,v-n,u,v-n,v,u)
      }
    }
    let top=vertices.length/3-n
    for(let k=1;k<n-1;k++)indices.push(0,k+1,k,top,top+k,top+k+1)
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(indices)
    joinPart(m,geom)
  }
  function tailor(m,s,rows){
    form(m,rows.map(([y,z,w,d,x])=>[(y-4.12)/.021,(z-61.53)/.021,w/.021,d/.021,s*x/.021]))
  }

  function legs(s){
    const x=15*s,[lift,front,back]=s>0?[13,69,-68]:[0,41,-106]
    // Cannon, carpus and muscular forearm, then shoulder.
    form(bronze,[
      [6+lift,front,4,4,x],[13+lift,front-4,5.1,5.6,x],[20+lift,front-4,3.8,4.1,x],
      [39+lift,front+2,4.6,5,x],[46+lift,front+3,6,6.6,x],
      [57+lift*.7,front+1,6.5,8,x],[76,s>0?59:44,10,12,x],
      [88,s>0?51:45,12,17,x],[103,41,11,19,x],[119,31,5,11,x*.84],[127,30,1,1,x*.75]])
    // Hindquarters, angled stifle, point of hock and fetlock.
    form(bronze,[
      [6,back,4,4,x],[14,back-5,5.7,6,x],[21,back-5,4.3,4.4,x],
      [41,back-10,5.1,5.5,x],[49,back-12,6.3,7,x],
      [57,back-9,7.3,8.5,x],[74,s>0?-73:-100,10,13,x],
      [86,s>0?-76:-92,14,20,x],[102,-83,15,21,x],[119,-87,12,19,x*.92],[136,-89,2,5,x*.61]])
    for(let [z,y] of [[front,lift],[back,0]]){
      form(recess,[[y,z+2,6.8,8.6,x],[y+1,z+2,7,8.7,x],[y+7,z,6,6.8,x],[y+9,z-1,5,5.8,x]])
      form(relief,[[y+7,z,6.1,7,x],[y+8,z-.4,6.4,6.9,x],[y+10,z-1,5,5.6,x]])
      cord(relief,.021,[x*.021,4.12+.021*(y+16),61.53+.021*(z-8)],[x*.021,4.12+.021*(y+23),61.53+.021*(z-7.5)],[x*.021,4.12+.021*(y+37),61.53+.021*(z+(z>0?-4:-14))])
    }
  }
  function maneAndTail(){
    // Full tail with a slight sideways sweep; layered crest and forelock.
    form(relief,[[16,-125,1,1,-7],[30,-131,6,5,-4],[51,-134,8,6,2],[77,-130,9,7,4],[108,-124,10,9,1],[126,-117,9,10],[138,-104,5,8]])
    for(let j=0;j<15;j++){
      let a=j*2*P/15,x=Math.sin(a),z=Math.cos(a)
      cord(j%4?relief:bronze,.031,[.14*x,6.92,59.26+.13*z],[.2*x,6.47,58.94+.186*z],[.09+.18*x,5.78,58.8+.14*z],[.016+.164*x,5.18,58.71+.12*z],[-.14+.09*x,4.52+.18*Math.cos(3*a),58.85+.075*z])
    }
    for(let j=0;j<19;j++){
      let t=j/18,z=62.02+1.57*t,y=7.22+.56*Math.sin(t*1.68)
      let w=.31-.11*t
      cord(j%3?bronze:relief,.063,[.12,y-.14,z],[.02,y+.025,z],[-w*.57,y-.045,z-.08],[-w,y-.24,z-.16],[-w*1.1,y-.39-.055*Math.sin(j),z-.29])
    }
  }
  function uniformAndHead(){
    // Fitted tunic, belt, high collar and officer's cap.
    const coat=new T.LatheGeometry([[0,6.96],[.51,7],[.49,7.19],[.369,7.43],[.46,7.99],[.48,8.13],[.34,8.21],[.2,8.24],[0,8.24]].map(([r,y])=>new T.Vector2(r,y)),24)
    obj(coat,bronze,0,0,60.96,1,1,.76)
    orb(relief,0,7.44,60.96,.405,.1,.31)
    box(highlight,0,7.44,61.27,.14,.1,.037)
    cyl(relief,0,8.27,60.96,.235,.18,.21)
    orb(bronze,0,8.54,60.99,.23,.318,.248)
    orb(bronze,0,8.43,61.095,.185,.191,.162)
    orb(bronze,0,8.524,61.234,.045,.089,.061)
    cyl(relief,0,8.76,60.97,.245,.11,.257)
    cyl(bronze,0,8.85,60.95,.258,.108,.313)
    orb(bronze,0,8.909,60.95,.314,.048,.314)
    orb(recess,0,8.718,61.19,.229,.031,.186,0,.14)
    orb(highlight,0,8.806,61.234,.051,.056,.025)
  }
  function riderSide(s){
    orb(bronze,s*.222,8.51,60.976,.045,.081,.05)
    orb(recess,s*.094,8.572,61.211,.045,.015,.015)
    orb(relief,s*.098,8.618,61.212,.079,.026,.025,0,0,-s*.13)
    cord(relief,.029,[s*.006,8.452,61.263],[s*.066,8.445,61.274],[s*.128,8.42,61.236],[s*.164,8.444,61.187])
    cord(relief,.016,[s*.206,8.541,61.063],[s*.201,8.424,61.094],[s*.154,8.364,61.181])
    cord(recess,.009,[0,8.394,61.255],[s*.059,8.397,61.247],[s*.089,8.392,61.231])
    for(let j=0;j<5;j++)orb(highlight,s*.135,7.56+.135*j,61.234+.015*j,.028,.028,.023)
    orb(relief,s*.527,6.55,60.83,.15,.41,.69)
    tailor(bronze,s,[[6.36,61.57,.074,.11,.68],[6.51,61.56,.163,.208,.677],[6.65,61.44,.196,.269,.643],[6.84,61.23,.209,.352,.55],[7,61.016,.246,.375,.385],[7.17,60.95,.205,.28,.272],[7.26,60.93,.11,.18,.23]])
    tailor(relief,s,[[5.57,61.42,.099,.125,.69],[5.75,61.42,.101,.122,.69],[5.88,61.435,.095,.113,.691],[6.13,61.46,.136,.171,.693],[6.32,61.502,.126,.143,.689],[6.48,61.547,.143,.164,.68]])
    tailor(recess,s,[[6.384,61.54,.148,.175,.68],[6.415,61.548,.156,.19,.68],[6.478,61.551,.15,.178,.68]])
    tailor(relief,s,[[5.526,61.57,.124,.27,.69],[5.592,61.575,.134,.281,.69],[5.661,61.534,.123,.23,.69],[5.73,61.42,.1,.132,.69]])
    orb(recess,s*.69,5.533,61.57,.138,.049,.304)
    box(recess,s*.69,5.49,61.39,.205,.085,.175)
    cord(relief,.027,[s*.63,6.69,61.22],[s*.83,6.08,61.45],[s*.848,5.64,61.63],[s*.8,5.49,61.65],[s*.55,5.49,61.65],[s*.55,5.72,61.62])
    tailor(bronze,s,[[7.405,61.097,.041,.088,.531],[7.48,61.069,.14,.181,.537],[7.638,61.01,.154,.178,.529],[7.94,60.97,.167,.179,.488],[8.102,60.965,.167,.197,.438],[8.167,60.96,.122,.165,.4]])
    orb(relief,s*.437,8.13,60.964,.221,.079,.218)
    for(let i=0;i<8;i++){
      let t=i*P/7
      orb(highlight,s*(.441+.186*Math.sin(t)),8.074,60.964+.194*Math.cos(t),.022,.071,.024)
    }
    orb(bronze,s*.405,7.54,61.365,.143,.147,.405,-s*.44,-.21)
    orb(relief,s*.283,7.598,61.614,.144,.145,.081,-s*.44,-.21)
    orb(bronze,s*.212,7.628,61.75,.121,.121,.155)
    for(let i=0;i<4;i++)orb(bronze,s*(.21+.011*i),7.56+.039*i,61.857,.077,.027,.049)
  }
  function bridledHeadSide(s){
    // Cheek straps, bit rings, double reins, throat lash.
    for(let a of [0,1])cord(recess,.017,[s*.206,7.61,61.81],[s*.407,7.346-a*.12,62.48],[s*.327,7.11-a*.115,63.25],[s*.245,6.74,63.85])
    cord(relief,.032,[s*.24,6.74,63.85],[s*.288,7.13,63.57],[s*.287,7.55,63.48],[s*.205,7.73,63.43],[0,7.776,63.43])
    cord(relief,.023,[s*.282,7.53,63.48],[s*.26,7.231,63.27],[s*.166,7.02,63.16],[0,6.92,63.16])
    obj(ring,highlight,s*.247,6.745,63.85,.08,.08,.08,P/2)
    // Orbital rim, tear duct, flared nostril and mobile upper lip.
    orb(bronze,s*.235,7.352,63.78,.067,.083,.127)
    orb(recess,s*.295,7.354,63.799,.031,.047,.075)
    cord(bronze,.023,[s*.266,7.331,63.902],[s*.305,7.394,63.803],[s*.287,7.394,63.723],[s*.258,7.363,63.65])
    orb(bronze,s*.144,6.753,64.099,.089,.092,.073)
    orb(recess,s*.172,6.754,64.148,.047,.061,.022,s*.64,.22,-s*.27)
    cord(recess,.012,[s*.201,6.708,63.873],[s*.178,6.648,64.007],[s*.09,6.64,64.132],[0,6.639,64.15])
    tailor(bronze,s,[[7.64,63.797,.078,.115,.149],[7.81,63.833,.087,.089,.192],[7.947,63.853,.057,.048,.224],[8.046,63.886,.009,.009,.245]])
    orb(relief,s*.214,7.913,63.91,.039,.102,.018,0,.17,-s*.185)
  }

  for(const s of [-1,1])legs(s)
  maneAndTail()
  orb(recess,0,6.82,60.95,.62,.22,.88)
  orb(relief,0,6.99,60.93,.55,.24,.63)
  uniformAndHead()
  for(const s of [-1,1]){
    riderSide(s)
    bridledHeadSide(s)
  }
  orb(bronze,0,6.637,63.999,.201,.089,.172)
  cord(relief,.035,[-.236,6.827,63.85],[-.186,6.87,64.046],[0,6.89,64.147],[.186,6.87,64.046],[.236,6.827,63.85])
  cord(relief,.033,[-.273,7.536,63.501],[-.233,7.603,63.84],[0,7.61,64.035],[.233,7.603,63.84],[.273,7.536,63.501])
  for(let i=-3;i<=3;i++)cord(relief,.034,[i*.027,7.764,63.737],[i*.036,7.74,63.917],[i*.037+.042,7.609,64.023],[i*.03+.071,7.48+.034*Math.sin(i),64.017])
  for(let [m,{vertices,triangles}] of contours){
    let geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geom.setIndex(triangles);geom.computeVertexNormals()
    obj(geom,m,0,0,0,1,1,1)
  }
  contours.clear()
}
