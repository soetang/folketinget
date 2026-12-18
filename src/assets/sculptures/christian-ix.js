import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const P=Math.PI
const ash=0x897666,cap=0x695949

export function buildChristianIX(geometry,facades,{out,block,addHerd,finishes}){
  // The cartouches and the bridle share the same rings.
  const ring=new T.TorusGeometry(1,.105,6,20)
  buildCourtyardScreen(geometry,facades.stones,block,ring)

  // Christian IX, facing the riding grounds.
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

// R-monument1/2: broad seat, staggered plain stone courses, bronze cap.
function buildPedestal({box,orb,cyl,shadow,tile},{dressedSheet,dressedBox},block,{bronze,relief,highlight}){
  // Map from the tile bed to the cap. The six seat blocks otherwise
  // sample below the die's first course and stretch a single row of texels.
  const dieSheet=dressedSheet(4,5,.79,'plinth')
  // Fold the runoff back over the projecting belt above the die.
  // Horizontal faces also need grain beyond the sheet's vertical range.
  dieSheet.wrapT=T.MirroredRepeatWrapping
  dieSheet.offset.y=-.05*dieSheet.repeat.y
  const pedestal=[0x99957f,0xa49e89,0x808672,0x877f70].map(c=>dressedBox(dieSheet,c))
  block(0,61,4.8,7.6)
  box(tile,0,.026,61,11,.052,10.8)
  // R-monument2 shows six blocks below the continuous projecting seat.
  box(0x454239,0,.45,61,4.76,.8,7.56)
  for(let i=0;i<6;i++)box(pedestal[i%4],0,.45,61+(i-2.5)*7.6/6,4.8,.8,7.6/6-.018)
  for(let [y,w,h,d,m] of [[.9,4.33,.1,6.91,pedestal[2]],
   [2.08,3.06,2.26,5.96,0x454239],[3.29,3.3,.16,6.2,0x514f44],[3.47,3.58,.2,6.46,pedestal[3]],
   [3.62,3.38,.1,6.27,ash],[3.81,3.16,.28,5.34,cap],[4.035,2.9,.17,5.22,bronze]])box(m,0,y,61,w,h,d)
  for(let row=0;row<3;row++){
    const n=row%2?6:5
    for(let i=0;i<n;i++)box(pedestal[(i+row)%4],
      0,1.325+.75*row,58+(i+.5)*6/n,3.1,.73,6/n-.014)
  }
  for(let s of [-1,1]){
    // Local contact follows the four edges inside the larger tile bed.
    shadow(s*2.35,61,1.42,9.4,.061)
    shadow(0,61+s*3.76,6.2,1.32,.061)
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

function shapeBody(v){
  const {y,z}=v
  tuckLimbs(v)
  // Extend the croup, deepen the barrel and bring the poll back over
  // the bit. Only welded copies change; the moving herd uses the source.
  const rise=T.MathUtils.smoothstep(y,68,135)
  v.y+=34*rise
  if(z< -45)v.z-=Math.min(24,(-45-z)*.44)
  if(z< -108&&y>112){
    // Keep the source tail inside the swept locks, not a second high tip.
    const tip=T.MathUtils.smoothstep(-z,111,161)
    v.y=160-9*tip+(y-136)*.52
    v.z=Math.max(v.z,-166)
    v.x*=.86-.43*tip
  }
  if(z< -90&&y<105)v.z=Math.max(v.z,-112)
  v.z-=16*T.MathUtils.smoothstep(z,25,90)*T.MathUtils.smoothstep(y,128,172)
  if(z>88&&y>106){
    v.x*=1.13
    v.y+=5*(1-rise)
  }
}

function weldHorse(src){
  let pts=[],idx=[],lookup=new Map(),remap=[]
  const pos=src.attributes.position
  for(let i=0;i<pos.count;i++){
    let v=new T.Vector3().fromBufferAttribute(pos,i),key=v.toArray().join()
    if(!lookup.has(key)){
      shapeBody(v)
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
    joinPart(m,new T.TubeGeometry(path,points.length*2+1,r,7,false))
  }
  // Horizontal sections, bottom to top: height, fore/aft, half width,
  // half depth, lateral offset. Measurements in the horse's native units.
  function form(m,rows){
    const curves=[0,1,2,3,4].map(k=>rows.map(r=>r[k]??0))
    let vertices=[],indices=[],n=16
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
    // Left foreleg leads, right foreleg trails. Only the left hind hoof
    // clears the bronze plate; its toe drops forward below the fetlock.
    const x=15*s,lead=s>0,front=lead?73:-16,back=lead?-78:-124
    const stride=(left,right)=>lead?left:right
    form(bronze,[
      [6,front,4,5,x],[15,front-3,5.1,5.8,x],[23,front-3,4,4.6,x],
      [48,stride(61,-4),4.9,5.2,x],[56,stride(59,0),6,6.6,x],
      [68,stride(53,7),6.7,8,x],[92,stride(46,17),11,12,x],
      [108,stride(44,23),13,16,x],[128,39,12,18,x],[151,31,5,11,x*.84],[157,30,1,1,x*.75]])
    form(bronze,[
      [stride(17,6),back,4,5,x],[stride(24,15),back-2,5.7,6,x],[30,back-2,4.3,4.4,x],
      [51,stride(-99,-124),5.1,5.5,x],[59,stride(-107,-122),6.3,7,x],
      [67,stride(-103,-120),7.3,8.5,x],[87,stride(-88,-116),11,14,x],
      [101,stride(-82,-110),15,21,x],[126,-102,16,23,x],[149,-103,13,21,x*.92],[162,-98,3,7,x*.61]])
    for(const z of [front,back]){
      // Flex the lifted hind foot at the coronet (R-monument1).
      if(z===back&&lead){
        form(recess,[[2,z+5,2,2,x],[5,z+2,5.9,5,x],[10,z,6.6,6,x],[16,z-1,5,5.8,x]])
        form(relief,[[14,z-1,5.3,6,x],[16,z-1,6.4,6.4,x],[19,z-1,5,5.2,x]])
        continue
      }
      form(recess,[[0,z+2,6.8,8.6,x],[1,z+2,7,8.7,x],[7,z,6,6.8,x],[9,z-1,5,5.8,x]])
      form(relief,[[7,z,6.1,7,x],[8,z-.4,6.4,6.9,x],[10,z-1,5,5.6,x]])
    }
  }
  function maneAndTail(){
    // R-monument1/2: a nearly level brush, with the dip confined to the tip.
    for(let j=0;j<12;j++){
      const a=j*2*P/12,x=Math.sin(a),y=Math.cos(a)
      cord(j%4?relief:bronze,.058,[.06*x,7.46+.067*y,59.27],[.132*x,7.524+.148*y,58.79],
        [.154*x,7.475+.165*y,58.48],[.108*x,7.394+.118*y,58.194],
        [.028*x,7.292+.032*y,58.003+.069*Math.sin(3*a)])
    }
    for(let j=0;j<16;j++){
      // Root each swept lock in the neck; overlap the next at the crest.
      const t=j/15,z=62.04+1.24*t,y=7.758+.751*Math.sin(t*1.62)
      const w=.31-.11*t,r=.051+.006*Math.cos(j*2.7)
      cord(j%3?bronze:relief,r,[.127,y-.159,z+.044],[.015,y,z],
        [-w*.58,y-.057,z-.081],[-w,y-.202,z-.14],[-w*1.06,y-.315-.043*Math.sin(j),z-.24])
    }
  }
  function uniformAndHead(){
    // Fitted tunic, belt, high collar and officer's cap.
    const coat=new T.LatheGeometry([[0,7.66],[.51,7.7],[.49,7.89],[.369,8.13],[.424,8.46],[.474,8.68],[.463,8.8],[.34,8.905],[.2,8.94],[0,8.94]].map(([r,y])=>new T.Vector2(r,y)),24)
    obj(coat,bronze,0,0,60.96,1,1,.76)
    orb(relief,0,8.14,60.96,.405,.1,.31)
    box(highlight,0,8.14,61.27,.14,.1,.037)
    cyl(relief,0,8.97,60.96,.235,.18,.21)
    // Squared jaw below the visor and receding temples under the cap.
    form(bronze,[[231,-20,2,3],[233,-21,6,7],[237,-24,9,10],
      [242,-26,10.8,11.8],[246,-26,10,11],[250,-26,10,11.6],[254,-27,8,9]])
    orb(bronze,0,9.105,61.103,.155,.14,.145)
    orb(bronze,0,9.224,61.234,.045,.089,.061)
    // Broad, sloping brim and folded crown.
    orb(recess,0,9.35,61.02,.301,.045,.468,0,.087)
    form(bronze,[[248,-26,12,15],[251,-27,15,17],[254,-27,14,16],[262,-27,9,10],[264,-27,3,4]])
    for(let i=0;i<12;i++){
      const a=i*P/6,x=Math.sin(a),z=Math.cos(a)
      cord(relief,.028,[.29*x,9.384+.023*Math.sin(3*a),60.963+.325*z],
        [.26*x,9.477,60.965+.301*z],[.165*x,9.615,60.962+.187*z],[.047*x,9.65,60.968+.054*z])
    }
  }
  function riderSide(s){
    orb(bronze,s*.222,9.21,60.976,.045,.081,.05)
    orb(recess,s*.094,9.272,61.211,.045,.015,.015)
    orb(relief,s*.098,9.318,61.212,.079,.026,.025,0,0,-s*.13)
    cord(relief,.029,[s*.006,9.152,61.263],[s*.066,9.145,61.274],[s*.128,9.12,61.236],[s*.164,9.144,61.187])
    cord(relief,.016,[s*.206,9.241,61.063],[s*.201,9.124,61.094],[s*.154,9.064,61.181])
    cord(recess,.009,[0,9.094,61.255],[s*.059,9.097,61.247],[s*.089,9.092,61.231])
    for(let j=0;j<5;j++)orb(highlight,s*.135,8.26+.135*j,61.234+.015*j,.028,.028,.023)
    orb(relief,s*.527,7.25,60.83,.15,.41,.69)
    tailor(bronze,s,[[7.06,61.57,.074,.11,.68],[7.21,61.56,.163,.208,.677],[7.35,61.44,.196,.269,.643],[7.54,61.23,.209,.352,.55],[7.7,61.016,.246,.375,.385],[7.87,60.95,.205,.28,.272],[7.96,60.93,.11,.18,.23]])
    tailor(relief,s,[[6.27,61.42,.099,.125,.69],[6.45,61.42,.101,.122,.69],[6.58,61.435,.095,.113,.691],[6.83,61.46,.136,.171,.693],[7.02,61.502,.126,.143,.689],[7.18,61.547,.143,.164,.68]])
    tailor(recess,s,[[7.084,61.54,.148,.175,.68],[7.115,61.548,.156,.19,.68],[7.178,61.551,.15,.178,.68]])
    tailor(relief,s,[[6.226,61.57,.124,.27,.69],[6.292,61.575,.134,.281,.69],[6.361,61.534,.123,.23,.69],[6.43,61.42,.1,.132,.69]])
    orb(recess,s*.69,6.233,61.57,.138,.049,.304)
    box(recess,s*.69,6.19,61.39,.205,.085,.175)
    cord(relief,.027,[s*.63,7.39,61.22],[s*.83,6.78,61.45],[s*.848,6.34,61.63],[s*.8,6.19,61.65],[s*.55,6.19,61.65],[s*.55,6.42,61.62])
    tailor(bronze,s,[[8.105,61.097,.041,.088,.531],[8.18,61.069,.14,.181,.537],[8.338,61.01,.154,.178,.529],[8.64,60.97,.167,.179,.488],[8.802,60.965,.167,.197,.438],[8.867,60.96,.122,.165,.4]])
    orb(relief,s*.437,8.83,60.964,.221,.079,.218)
    for(let i=0;i<8;i++){
      let t=i*P/7
      orb(highlight,s*(.441+.186*Math.sin(t)),8.774,60.964+.194*Math.cos(t),.022,.071,.024)
    }
    coatAndHands(s)
  }
  function coatAndHands(s){
    // Long split skirts fall over the saddle; the right hand rests at
    // the seam while the left takes both reins.
    tailor(bronze,s,[[6.88,60.8,.07,.29,.62],[7.07,60.83,.14,.41,.61],
      [7.56,60.87,.17,.36,.53],[8.02,60.94,.11,.26,.35],[8.16,60.95,.06,.17,.29]])
    // Turned lapel and a flared skirt with a separate rear corner.
    cord(relief,.034,[s*.171,8.941,61.083],[s*.289,8.767,61.199],
      [s*.204,8.69,61.27],[s*.247,8.645,61.242],[s*.066,8.338,61.267])
    for(const f of [-1,1])cord(relief,.038,[s*.368,8.03,60.937+f*.08],
      [s*.619,7.52,60.858+f*.189],[s*.71,7.122,60.84+f*.276],[s*.663,6.918,60.803+f*.205])
    if(s<0){
      tailor(bronze,s,[[7.61,60.79,.11,.12,.66],[7.77,60.76,.14,.16,.63],
        [8.14,60.79,.16,.2,.53],[8.36,60.96,.16,.17,.51]])
      orb(relief,-.66,7.61,60.79,.146,.084,.144)
      orb(bronze,-.665,7.46,60.81,.116,.174,.128)
      for(let i=0;i<4;i++)orb(bronze,-.73,7.38,60.73+.052*i,.052,.098,.032)
    }else{
      tailor(bronze,s,[[7.945,61.618,.069,.119,.294],[8.013,61.49,.129,.232,.365],
        [8.132,61.336,.146,.299,.432],[8.256,61.159,.137,.216,.486],[8.33,61.07,.098,.12,.513]])
      orb(relief,.283,8.02,61.614,.144,.145,.081,-.44,-.21)
      orb(bronze,.2,7.97,61.73,.131,.15,.155)
      for(let i=0;i<4;i++)orb(bronze,.21+.011*i,7.89+.039*i,61.84,.077,.027,.049)
    }
  }
  function bridledHeadSide(s){
    // Cheek straps, bit rings, double reins, throat lash.
    for(const a of [0,1])cord(recess,.021,[.2,7.97,61.76],[s*.44,7.83-a*.09,62.21],
      [s*.46,7.61-a*.16,62.83],[s*.32,7.46-a*.18,63.44],[s*.245,7.44-a*.075,63.85])
    cord(bronze,.037,[s*.193,7.466,63.985],[s*.24,7.648,63.851],
      [s*.267,7.822,63.653],[s*.226,7.878,63.501])
    cord(relief,.032,[s*.24,7.44,63.85],[s*.288,7.83,63.453],[s*.287,8.25,63.199],[s*.205,8.43,63.094],[0,8.476,63.094])
    cord(relief,.023,[s*.282,8.23,63.207],[s*.26,7.931,63.114],[s*.166,7.72,63.086],[0,7.62,63.125])
    obj(ring,highlight,s*.247,7.445,63.85,.08,.08,.08,P/2)
    // Orbital rim, tear duct, flared nostril and mobile upper lip.
    orb(bronze,s*.235,8.052,63.576,.067,.083,.127)
    orb(recess,s*.295,8.054,63.595,.031,.047,.075)
    cord(bronze,.023,[s*.266,8.031,63.707],[s*.305,8.094,63.583],[s*.287,8.094,63.503],[s*.258,8.063,63.442])
    orb(bronze,s*.144,7.453,64.099,.089,.092,.073)
    orb(recess,s*.172,7.454,64.148,.047,.061,.022,s*.64,.22,-s*.27)
    cord(recess,.012,[s*.201,7.408,63.873],[s*.178,7.348,64.007],[s*.09,7.34,64.132],[0,7.339,64.15])
    tailor(bronze,s,[[8.34,63.481,.078,.115,.149],[8.51,63.497,.087,.089,.192],[8.647,63.517,.057,.048,.224],[8.746,63.55,.009,.009,.245]])
    orb(relief,s*.214,8.613,63.574,.039,.102,.018,0,.17,-s*.185)
  }

  for(const s of [-1,1])legs(s)
  maneAndTail()
  orb(recess,0,7.52,60.95,.62,.22,.88)
  orb(relief,0,7.69,60.93,.55,.24,.63)
  uniformAndHead()
  for(const s of [-1,1]){
    riderSide(s)
    bridledHeadSide(s)
  }
  orb(bronze,0,7.337,63.999,.201,.089,.172)
  cord(relief,.035,[-.236,7.527,63.85],[-.186,7.57,64.030],[0,7.59,64.124],[.186,7.57,64.030],[.236,7.527,63.85])
  cord(relief,.033,[-.273,8.236,63.226],[-.233,8.303,63.538],[0,8.31,63.731],[.233,8.303,63.538],[.273,8.236,63.226])
  for(let i=-3;i<=3;i++)cord(relief,.034,[i*.027,8.464,63.401],[i*.036,8.44,63.581],[i*.037+.042,8.309,63.719],[i*.03+.071,8.18+.034*Math.sin(i),63.76])
  for(let [m,{vertices,triangles}] of contours){
    let geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geom.setIndex(triangles);geom.computeVertexNormals()
    obj(geom,m,0,0,0,1,1,1)
  }
  contours.clear()
}
