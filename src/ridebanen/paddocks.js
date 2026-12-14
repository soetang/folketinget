import * as T from 'three'

const P=Math.PI

// P-18/19 and F-aligned: paired turnout pens and one open schooling ground.
// Same outline for the sand, cobble cutout and bridge-facing rail.
const bow=i=>[37.7*Math.cos(i*P/48),149+15*Math.sin(i*P/48)]
export function buildPaddocks(geometry,{mobile,block,railBarrier}){
  buildGround(geometry,mobile)
  const steel=new T.MeshStandardMaterial({color:0x626267,metalness:.24,roughness:.5})
  const tube=new T.CylinderGeometry(1,1,1,8)
  const rail=paddockRails(geometry,railBarrier,steel,tube)
  const chainedStones=bridgeStones(geometry,block,steel,tube)
  const waterTubs=drinkingTubs(geometry,block)
  for(const s of [-1,1]){
    for(let z of [74,98]){
      const dir=z===74?1:-1
      rail(7.1*s,z,32.5*s,z)
      rail(7.1*s,z,4.6*s,z+dir*2.5)
      rail(32.5*s,z,35*s,z+dir*2.5)
    }
    for(let x of [4.6*s,35*s]){
      // Keep square clearance at the two gate stiles, not along the bends.
      for(const z of [84,88])block(x,z,.09,.09)
      rail(x,76.5,x,81.5);rail(x,81.5,x,84,true);rail(x,88,x,95.5)
    }
    rail(4.6*s,100,37.7*s,100)
    for(const z of [126,130])block(37.7*s,z,.09,.09)
    rail(37.7*s,100,37.7*s,126);rail(37.7*s,130,37.7*s,149)
    for(let i=0;i<23;i++){
      const [x,z]=bow(i),[u,v]=bow(i+1)
      rail(s*x,z,s*u,v)
    }
    // R-paddock-2018: double gate and a separate row of chained stones.
    // Show the leaves swung in so the bridge approach stays open.
    const [gx,gz]=bow(23)
    rail(s*gx,gz,s*gx,gz-2.37,true)
    chainedStones(s)
    waterTubs(s)
  }
}

function buildGround({surface,obj,paint},mobile){
  const edgePts=[[-37.7,100],[-35,97],[-35,77],[-32,74],[32,74],[35,77],[35,97],[37.7,100]]
  for(let i=0;i<=48;i++)edgePts.push(bow(i))
  const outline=edgePts.map(([x,z])=>new T.Vector2(x,-z))
  const bed=new T.ShapeGeometry(new T.Shape(outline))
  const {position,uv}=bed.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/76,(164+position.getY(i))/90)
  // Leave a narrow lip under the raised edge instead of paving the entire bed.
  const apron=new T.Shape()
  apron.moveTo(-38,-60);apron.lineTo(38,-60);apron.lineTo(38,-165);apron.lineTo(-38,-165);apron.closePath()
  apron.holes.push(new T.Path(outline.map(p=>new T.Vector2(p.x*.99,-119+(p.y+119)*.99))))
  const rim=new T.ShapeGeometry(apron)
  const rp=rim.attributes.position
  for(let i=0;i<rp.count;i++)rim.attributes.uv.setXY(i,.5+rp.getX(i)/76,(165+rp.getY(i))/105)
  obj(rim,surface('cobblestone_floor_01',76/4.5,105/4.5,0xe9e5e2),0,0,0,1,1,1,0,-P/2)

  const density=mobile?12:16
  const footing=paint(76*density,90*density,c=>paintFooting(c,density))
  footing.anisotropy=4
  // Keep the centimetre-scale gravel in a repeating tile. Modulate albedo
  // before lighting so paths receive the same sunlight and shadows as sand.
  const sand=surface('sandy_gravel',17,20)
  sand.normalScale.set(.94,.94);sand.roughness=.94
  const grit=sand.map
  grit.anisotropy=4;sand.map=footing
  sand.onBeforeCompile=shader=>{
 shader.uniforms.sandGrit={value:grit}
 shader.fragmentShader='uniform sampler2D sandGrit;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  float grain=texture2D(sandGrit,vNormalMapUv).g;
  float clumps=texture2D(sandGrit,mat2(.24,.18,-.18,.24)*vNormalMapUv).g;
  diffuseColor.rgb*=max(.25,1.+3.2*(grain-.37)+2.4*(clumps-.37));
 `).replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  // Low spots in the footing are darker. Recover the surface gradient
  // from that same filtered sample so prints soften with distance.
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 u=cross(dy,nonPerturbedNormal),v=cross(nonPerturbedNormal,dx);
  float area=dot(dx,u);
  float height=.055*sampledDiffuseColor.r;
  vec3 slope=(dFdx(height)*u+dFdy(height)*v)*sign(area)/max(abs(area),1e-8);
  normal=normalize(normal-slope*(1.-smoothstep(8.,24.,length(vViewPosition))));
 `)
}
  obj(bed,sand,0,.012,0,1,1,1,0,-P/2)
}

// Paint in metres. The compacted approach is pinker and finer than the
// loose sand inside the pens; the schooling circuit darkens at the turns.
function paintFooting(c,density){
  let seed=1753
  const roll=()=>((seed=seed*16807%2147483647)/2147483647)
  c.scale(density,density);c.translate(38,-74)
  c.lineJoin=c.lineCap='round'
  c.fillStyle='#a89280';c.fillRect(-38,74,76,90)
  function patch(x,z,r,color){
    const g=c.createRadialGradient(x,z,0,x,z,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
  }
  function stroke(width,color,path){
    c.lineWidth=width;c.strokeStyle=color
    if(path)c.stroke(path);else c.stroke()
  }
  function turnoutPens(){
    c.beginPath();c.moveTo(0,73);c.bezierCurveTo(-.45,86,.65,95,0,103)
    for(const w of [9,8,7.3,6.6,5.6,4])stroke(w,'#744f4d24')
    for(const s of [-1,1]){
      c.beginPath();c.roundRect(s*4.6,74,s*30.4,24,2.5)
      c.fillStyle='#b49b82';c.fill()
      stroke(1.6,'#eed7b622');stroke(.48,'#80614929')
      c.beginPath();c.moveTo(s*5,99);c.lineTo(s*37,99)
      stroke(2,'#705a4c73')
      for(const [x,z] of [[8.1,81-.32*s],[32,94],[35,105]]){
        patch(s*x,z,2.6,'#674b39a0');patch(s*x,z,.83,'#302219cf')
      }
      patch(s*5,86,3.8,'#8463507c')
    }
  }

  // Sample by distance so successive hoof impressions turn with the
  // track. Lateral wander breaks up the paired wheel lines and hoof rows.
  function run(points,width,closed=false,wheels=false){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed)
    const path=curve.getSpacedPoints(Math.ceil(curve.getLength()/.66))
    const line=path.map(({x,z},i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      return {x,z,angle:Math.atan2(b.z-a.z,b.x-a.x)}
    })
    for(let j=0;j<9;j++){
      const shift=(roll()+roll()-1)*width*.59
      c.beginPath()
      for(const {x,z,angle} of line){
        const d=shift+width*(roll()-.5)*.1
        c.lineTo(x-d*Math.sin(angle),z+d*Math.cos(angle))
      }
      if(closed)c.closePath()
      stroke(width*(.12+roll()*.76),'#513f3510')
      if(j%3===0){
        c.setLineDash([.38,.21,1.19,.06,.47,.72])
        stroke(.17,'#efd5ae50');stroke(.08,'#59433389')
        c.setLineDash([])
      }
    }
    if(wheels)wheelTracks(line)
    hoofprints(line,width)
  }
  function wheelTracks(line){
    for(const d of [-.74,.74]){
      c.beginPath()
      for(const {x,z,angle} of line)c.lineTo(x-d*Math.sin(angle),z+d*Math.cos(angle))
      c.setLineDash([2.4,.28,5,.9,1.3,.32])
      stroke(.155,'#e7d2b968');stroke(.082,'#5d443995')
      c.setLineDash([])
    }
  }
  function hoofprints(line,width){
    for(let row=0;row<4;row++){
      const offset=(roll()-.5)*width
      let i=0
      const prints=new Path2D()
      for(const {x,z,angle} of line){
        const d=offset+(i++%2?.15:-.15)+(roll()-.5)*.23
        if(roll()<.24)continue
        const t=(roll()-.5)*.55
        const u=x-d*Math.sin(angle)+t*Math.cos(angle),v=z+d*Math.cos(angle)+t*Math.sin(angle)
        prints.moveTo(u+.08*Math.cos(angle-2),v+.08*Math.sin(angle-2))
        prints.arc(u,v,.08,angle-2,angle+2)
      }
      c.save();c.translate(.035,-.045)
      stroke(.065,'#f1debf92',prints);c.restore()
      stroke(.084,'#493528d4',prints)
    }
  }
  // Mottled damp and dry patches carry across the wheel marks.
  function mottleSand(){
    for(let i=0;i<890;i++){
      const r=i<230?3+roll()*8:.4+roll()*3
      patch(roll()*76-38,74+roll()*90,r,i%2?'#f7e6cb29':'#593e3324')
    }
  }
  // Scatter loose clods most densely in the two turnout pens.
  function scatterClods(){
    for(let i=0;i<11500;i++){
      const x=roll()*76-38,z=74+roll()*(i<6000?24:90)
      if(Math.abs(x)<4.4&&z<99&&i<6000)continue
      const r=.045+.12*roll()**3
      c.fillStyle=i%3?'#59433779':'#fff3da77'
      c.fillRect(x,z,r,r*.65)
    }
  }

  turnoutPens()
  run([[-34,115],[-29,105],[-7,103],[23,103],[34,110],[34,142],[27,154],[0,160],
       [-26,155],[-34,144]],5.8,true,true)
  run([[-36,128],[-22,116],[-7,107],[2,109],[14,134],[23,144],[32,140],[37,127]],2.6,false,true)
  run([[0,164],[-2,151],[-15,143],[-26,130],[-20,118],[3,112],[0,96]],2.3)
  for(const s of [-1,1]){
    run([[4*s,86],[12*s,80],[23*s,79],[31*s,84],[26*s,92],[15*s,92],[9*s,87]],1.65)
    run([[8*s,129],[17*s,108],[30*s,114],[32*s,133],[24*s,149],[13*s,145]],2.2,true)
  }
  // The crossing through the centre survives the texture mip levels at
  // standing eye height. Paint after the broad washes, beneath loose clods.
  mottleSand()
  run([[0,164],[3,147],[1,127],[-2,111],[0,98]],1.8,false,true)
  // Overlapping schooling arcs leave broken ridges in the loose surface.
  run([[-27,128],[-24,142],[-14,148],[-4,145],[1,135],[-6,124],[-18,121]],2.1,true)
  run([[-31,142],[-19,146],[-11,143],[2,129],[17,125],[26,130]],1.35)
  scatterClods()
}

// R-paddock-2021: flat paired cheeks with a round head, through tubes,
// and a much heavier handrail. Project the fittings in post-local metres.
function paddockRails({obj,box,paint,shadow,iron},railBarrier,steel,tube){
  const posts=new Set(),levels=[.27,.65,1.04,1.49]
  const cheek=new T.Shape()
  cheek.moveTo(-.05,0);cheek.lineTo(.05,0);cheek.lineTo(.05,1.502)
  cheek.absarc(0,1.502,.05,0,P);cheek.closePath()
  const upright=new T.ExtrudeGeometry(cheek,{depth:.038,curveSegments:3,bevelSegments:1,bevelThickness:.004,bevelSize:.004})
  upright.translate(0,0,-.019)
  const {position:p,normal,uv}=upright.attributes
  for(let i=0;i<p.count;i++){
    const side=Math.abs(normal.getX(i))>.85
    uv.setXY(i,side?.75+p.getZ(i)*9:.25+p.getX(i)*4.45,p.getY(i)/1.56)
  }
  const enamel=new T.MeshStandardMaterial({metalness:.18,roughness:.62,map:paint(160,1024,c=>{
    const wash=c.createLinearGradient(0,0,0,1024)
    ;[[0,'#747377'],[.07,'#555459'],[.9,'#48484d'],[.974,'#625952'],[1,'#312c29']].forEach(([y,col])=>wash.addColorStop(y,col))
    c.fillStyle=wash;c.fillRect(0,0,160,1024)
    c.fillStyle='#242123';c.fillRect(118,0,4,1024)
    c.fillStyle='#969492';c.fillRect(122,0,2,1024)
    for(const y of levels){
      const v=1024*(1-y/1.56),r=y>1.4?24:15
      const g=c.createRadialGradient(40,v,0,40,v,r)
      g.addColorStop(0,'#100d0b');g.addColorStop(.7,'#191718aa');g.addColorStop(1,'#19171800')
      c.fillStyle=g;c.fillRect(40-r,v-r,2*r,2*r)
    }
    for(const y of [.36,.76,1.14,1.41]){
      const v=1024*(1-y/1.56)
      c.fillStyle='#858384';c.beginPath();c.arc(40,v+1,4,0,2*P);c.fill()
      c.fillStyle='#29262a';c.beginPath();c.arc(40,v,3,0,2*P);c.fill()
    }
  })})

  function railPosts(x,z,dx,dz,n,yaw,gate){
    for(let i=0;i<=n;i++){
      const X=x+dx*i/n,Z=z+dz*i/n,key=X.toFixed(2)+':'+Z.toFixed(2)
      if(posts.has(key))continue
      posts.add(key)
      if(gate&&i===n){
        // The free stile ends at the lower rail; a narrow drop bolt meets the ground.
        box(steel,X,.89,Z,.066,1.28,.046,yaw)
        obj(tube,steel,X,.149,Z,.012,.298,.012)
      }else obj(upright,enamel,X,0,Z,1,1,i===0||i===n?1.55:1,yaw)
      shadow(X,Z,.61,.53,.019)
      shadow(X,Z,.22,.21,.021)
    }
  }
  return function rail(x,z,u,v,gate=false){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.ceil(len/2.6)
    railBarrier(x,z,u,v)
    railPosts(x,z,dx,dz,n,yaw,gate)
    for(const y of levels){
      const r=y>1.4?.027:.015
      obj(tube,steel,(x+u)/2,y,(z+v)/2,r,len,r,yaw,P/2)
    }
    if(gate){
      const a=dx/len,b=dz/len
      const hingeX=x+a*.091,hingeZ=z+b*.091
      obj(tube,steel,hingeX,.88,hingeZ,.016,1.23,.016)
      obj(tube,steel,(hingeX+u)/2,.88,(hingeZ+v)/2,.017,Math.hypot(len-.091,1.22),.017,yaw,P/2+Math.atan2(1.22,len-.091))
      for(const y of [.36,1.14,1.4]){
        box(iron,x+a*.064,y,z+b*.064,.045,.045,.095,yaw)
        obj(tube,steel,hingeX,y,hingeZ,.031,.102,.031)
      }
      box(iron,u,1.16,v,.087,.092,.084,yaw)
      obj(tube,steel,u-a*.062,1.17,v-b*.062,.015,.19,.015,yaw,P/2)
      obj(tube,steel,u-a*.15,1.15,v-b*.15,.021,.063,.021)
    }
  }
}

// The bridge-side stones have a pale, chipped shoulder and an iron eye.
// Rotate the speckled finish at each stone without consuming scene RNG.
function bridgeStones({obj,box,paint,shadow},block,steel,tube){
  const tetherStone=new T.LatheGeometry([[.263,0],[.27,.04],[.243,.89],[.238,.914],
    [.216,.922],[.201,.955],[.15,1.004],[.079,1.033],[0,1.042]].map(([r,y])=>new T.Vector2(r,y)),20)
  for(let i=0;i<tetherStone.attributes.position.count;i++)
    tetherStone.attributes.uv.setY(i,tetherStone.attributes.position.getY(i)/1.042)
  const flecked=new T.MeshStandardMaterial({roughness:.94,map:paint(384,256,c=>{
    let n=1357
    const rnd=()=>((n=n*16807%2147483647)/2147483647)
    const g=c.createLinearGradient(0,0,0,256)
    ;[[0,'#c7bfad'],[.11,'#d5cebc'],[.16,'#938c7c'],[.38,'#a69f90'],[.72,'#d5cebf'],[.94,'#c5bca8'],[1,'#625647']].forEach(([y,col])=>g.addColorStop(y,col))
    c.fillStyle=g;c.fillRect(0,0,384,256)
    for(let i=0;i<13000;i++){
      c.fillStyle=i%2?'#fff9e854':'#43392f48'
      const r=.5+rnd()**4*3
      c.fillRect(rnd()*384,rnd()*256,r,r*(.5+rnd()))
    }
  })})
  const rust=new T.MeshStandardMaterial({color:0x603e30,metalness:.32,roughness:.69})
  const coupling=new T.TorusGeometry(.023,.007,5,8)
  const longLink=new T.TorusGeometry(.026,.006,5,10)
  const p=longLink.attributes.position
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+Math.sign(p.getX(i))*.034)
  longLink.rotateX(.39)
  const crossLink=coupling.clone().rotateX(.39+P/2)
  function tether(x,z,s){
    // Long oval links alternate with small transverse rings. Fit each oval
    // to its chord so the eyes stay engaged all the way up the slope.
    // The end links leave the eyes at a shallower angle to clear the domes.
    const count=21,height=j=>j===0||j===count?1.11:.46+.59*((2*j-count)/(count-2))**2
    for(let j=0;j<count;j++){
      const a=j/count,b=(j+1)/count,h=height(j),dy=height(j+1)-h
      const span=Math.hypot(3/count,dy)
      obj(longLink,j%5===1?steel:rust,x+s*1.5*(a+b),h+dy/2,z,(span-.026)/.12,1,1,0,0,s*Math.atan2(dy,3/count))
      if(j)obj(crossLink,rust,x+s*3*a,h,z,1,1,1)
    }
  }
  return function chainedStones(s){
    for(let i=0;i<4;i++){
      const x=s*(2.9+i*3),z=167.1
      shadow(x,z,1.16,1.12,.007)
      box(0xb7af9e,x,.012,z,.55,.024,.55)
      obj(tetherStone,flecked,x,0,z,1,1,1,i*1.71+s)
      obj(tube,rust,x,1.064,z,.024,.08,.024)
      obj(crossLink,rust,x,1.11,z,1.25,1.25,1.25)
      block(x,z,.51,.51)
      if(i===3)continue
      block(x+s*1.5,z,3,.028)
      tether(x,z,s)
    }
  }
}

// Tapered black tubs with a returned rim and a recessed water line.
// Sweep a chamfered rectangle around the profile, including the inside.
function drinkingTubs({obj,face,paint,shadow},block){
  const tub=new T.BufferGeometry()
  const vertices=[],colors=[]
  function ring(w,y,col){
    const d=w*.82,b=.038
    return [[-w+b,d],[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b]]
      .map(([x,z])=>({p:[x,y,z],c:new T.Color(col)}))
  }
  let last
  for(const row of [[.391,0,0x151515],[.406,.066,0x373635],[.451,.38,0x272728],[.495,.38,0x191819],
    [.5,.39,0x464447],[.5,.436,0x48474a],[.49,.447,0x777579],[.425,.447,0x545256],
    [.415,.437,0x303033],[.41,.38,0x111112]]){
    const next=ring(...row)
    if(last)for(let i=0;i<8;i++){
      const j=(i+1)%8
      for(const v of [last[i],last[j],next[j],last[i],next[j],next[i]]){
        vertices.push(...v.p);colors.push(v.c.r,v.c.g,v.c.b)
      }
    }
    last=next
  }
  tub.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  tub.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  tub.computeVertexNormals()
  const rubber=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
  const drinkWater=new T.MeshStandardMaterial({roughness:.18,map:paint(256,192,c=>{
    const g=c.createRadialGradient(112,81,8,128,96,129)
    g.addColorStop(0,'#72878b');g.addColorStop(.68,'#435556');g.addColorStop(1,'#1e2b2b')
    c.fillStyle=g;c.fillRect(0,0,256,192)
    for(const r of [23,29,52,55,77]){
      c.beginPath();c.arc(120,98,r,r*.18,r*.18+1.9);c.strokeStyle='#c2dae475';c.stroke()
    }
  })})
  return function waterTubs(s){
    for(const [x,z] of [[8.1*s,81-.32*s],[32*s,94],[35*s,105]]){
      shadow(x,z,2,1.8,.02)
      shadow(x,z,1.38,1.16,.021)
      obj(tub,rubber,x,0,z,1,1,1)
      face(drinkWater,x,.406,z,.84,.69,0,-P/2)
      block(x,z,.85,.85)
    }
  }
}
