import {lowerSill,upperSill} from '../navigation/lobby-route.js'
import * as T from 'three'

const P=Math.PI

function paintControlPlate(c){
  c.fillStyle='#fff4c4';c.fillRect(0,0,3,510)
  c.fillStyle='#5e492c';c.fillRect(253,2,3,510)
  c.fillStyle='#231c16';c.textAlign='center'
  c.font='bold 21px serif'
  ;['Elevatoren må','kun anvendes','af medlemmer','og ansatte'].forEach((v,i)=>c.fillText(v,128,59+i*23))
  c.font='bold 52px serif';c.fillText('2',128,204)
  c.font='bold 16px sans-serif'
  ;['PERSONER','GODSTRANSPORT','FORBUDT'].forEach((v,i)=>c.fillText(v,128,227+i*23))
  c.fillText('NØDSTOP',128,333)
  for(const u of [16,240])for(const v of [17,495]){
    const head=c.createRadialGradient(u-2,v-2,0,u,v,6)
    head.addColorStop(0,'#ffffe8');head.addColorStop(.58,'#d7ad66');head.addColorStop(1,'#47331c')
    c.fillStyle=head;c.beginPath();c.arc(u,v,6,0,2*P);c.fill()
    c.fillStyle='#644c32';c.fillRect(u-4,v-1,8,1.5)
  }
}

function liftMetals({paint,sky}){
  // Reflect broad ivory reveals, dark cars and ceiling lights in the pulls.
  // One small studio panorama for every fitting, including the moving ones.
  const reflections=paint(512,256,c=>{
    const g=c.createLinearGradient(0,0,0,256)
    for(const [t,col] of [[0,'#fff4de'],[.28,'#b09f8b'],[.54,'#3c2b21'],[.66,'#1b1512'],[1,'#856955']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,512,256)
    for(const u of [0,256]){
      c.fillStyle='#281e18';c.fillRect(u+9,43,91,134)
      c.fillStyle='#fffaf1';c.fillRect(u+23,52,10,104);c.fillRect(u+99,58,43,109)
      c.fillStyle='#8c4931';c.fillRect(u+143,59,48,100)
      c.fillStyle='#fff';c.fillRect(u+53,38,64,14);c.fillRect(u+198,71,13,108)
    }
  })
  reflections.mapping=T.EquirectangularReflectionMapping
  const brass=new T.MeshStandardMaterial({color:0xf2cc87,metalness:.94,roughness:.155,envMap:reflections,envMapIntensity:2.35})
  const brush=(panel=false)=>new T.MeshStandardMaterial({
    metalness:panel ? .71 : .66,roughness:panel ? .24 : .36,envMap:reflections,envMapIntensity:1.55,
    map:paint(256,512,c=>{
      const g=c.createLinearGradient(0,0,256,panel?-64:14)
      for(const [u,v] of [[0,'#9b7951'],[.14,'#f1d59a'],[.23,'#b59a72'],[.31,'#dfc593'],[.6,'#ad8f63'],[.83,'#ffecbb'],[1,'#bc9d67']])g.addColorStop(u,v)
      c.fillStyle=g;c.fillRect(0,0,256,512)
      for(let i=0;i<1900;i++){
        c.fillStyle=i%2?'#fff9e414':'#23191114'
        c.fillRect((i*73%361)-105,i*137%512,35+i%121,1)
      }
      c.fillStyle='#fff7e6ac';c.fillRect(0,0,256,panel?3:12)
      c.fillStyle='#36270e8c';c.fillRect(0,panel?509:496,256,16)
      if(panel)paintControlPlate(c)
    })})
  const satin=brush(),plate=brush(true),ruby=new T.MeshStandardMaterial({color:0xa71408,roughness:.24,envMap:sky,envMapIntensity:.35})
  satin.color.set(0xf8e8cc)
  return {brass,satin,plate,ruby}
}

function paintOakLeaves(c,h,apron){
  c.fillStyle=apron?'#c79350':'#a37540';c.fillRect(0,0,768,h)
  for(let i=0;i<6;i++){
    const u=i*128
    c.save();c.beginPath();c.rect(u,0,128,h);c.clip()
    c.fillStyle=['#673a1212','#ffe5ae0a','#fff2c616'][i%3];c.fillRect(u,0,128,h)
    for(let j=0;j<39;j++){
      const y=(apron?-980:42)+j*31+52*Math.sin(i*.8)+6*Math.cos(j*.8+i)
      const x=u+64+6*Math.sin(j*.27+i)
      const w=30+5*Math.sin(j*.31)
      c.beginPath()
      c.moveTo(x-72,y+850)
      c.bezierCurveTo(x-64,y+570,x-59,y+273,x-48,y+161)
      c.bezierCurveTo(x-w,y+26,x-5,y,x,y)
      c.bezierCurveTo(x+7,y,x+w,y+39,x+46,y+151)
      c.bezierCurveTo(x+61,y+278,x+52,y+512,x+73,y+850)
      c.lineWidth=3.1+j%4*.7;c.strokeStyle=apron?'#582c0920':'#532b0b44';c.stroke()
      c.lineWidth=1;c.strokeStyle='#ffdd9c55';c.stroke()
    }
    c.restore()
  }
}

function paintOakGrain(c,h){
  // Long vessels and small broken flecks, without drawing from the scene RNG.
  for(let i=0;i<768;i++){
    const y=(i*173)%h
    c.fillStyle=i%3?'#54250817':'#ffedbc29'
    c.fillRect(i,y-160,1,238+i%93)
    c.fillStyle='#47230d36'
    for(let j=0;j<h/112;j++)c.fillRect(i,(y+109*j+17*Math.sin(j+i))%h,1,2+(i*j)%12)
  }
}

// F-press4: slip-matched oak leaves. The crown lines die out into long
// straight fibres at the edges; the lighter apron is a separate cut.
function veneer({paint,rand},h,apron){
  return paint(768,h,c=>{
    paintOakLeaves(c,h,apron)
    paintOakGrain(c,h)
    if(!apron){
      // Preserve six shared random draws per fibre.
      for(let i=0;i<1800;i++){
        const u=rand()*768,v=rand()*h
        c.strokeStyle=rand()<.52?'#54250817':'#ffedbc20'
        c.lineWidth=.25+rand()*1.7;c.beginPath();c.moveTo(u,v-225)
        c.bezierCurveTo(u+rand()*7,v-94,u-5,v+90,u+rand()*4,v+222);c.stroke()
      }
    }else{
      // Faint curved scuffs below the nosing, visible in Q-pict-paternoster.
      c.strokeStyle='#57341030';c.lineWidth=1.6
      c.beginPath();c.moveTo(41,103);c.quadraticCurveTo(297,258,668,133);c.stroke()
      c.beginPath();c.moveTo(117,251);c.quadraticCurveTo(304,338,497,289);c.stroke()
    }
    for(const [w,v] of [[768,0],[0,h]]){
      const g=c.createLinearGradient(0,0,w,v)
      g.addColorStop(0,v?'#311704b0':'#31170469');g.addColorStop(apron ? .055 : .16,'#31170400')
      g.addColorStop(.91,'#31170400');g.addColorStop(1,'#31170466')
      c.fillStyle=g;c.fillRect(0,0,768,h)
    }
  })
}

function cabinWood(geometry){
  const {sky}=geometry
  const panelWood=new T.MeshStandardMaterial({map:veneer(geometry,1280,false),roughness:.44,envMap:sky,envMapIntensity:.22})
  const apronWood=panelWood.clone()
  apronWood.map=veneer(geometry,332,true)
  // F-press1 and Q-pict-paternoster: the oak inside the shaft reads
  // darker than the apron exposed to the landing.
  panelWood.color.setScalar(.71)
  // Chamfer just the lower corners of the apron. The black guides show through there.
  const apron=new T.BoxGeometry(1,1,1,1,3,1)
  const ap=apron.attributes.position
  for(let i=0;i<ap.count;i++)if(ap.getY(i)<-.49){
    ap.setX(i,ap.getX(i)*.76)
    // Cut the veneer with the corner instead of bending the grain to follow it.
    if(apron.attributes.normal.getZ(i)>.9)apron.attributes.uv.setX(i,ap.getX(i)+.5)
  }
  apron.computeVertexNormals()
  return {panelWood,apronWood,apron}
}

// Origin at the middle of the sill. Local +u is right when facing the
// doors; +v points out to the landing (+Z at yaw 0).
export function buildLifts(geometry,timber,rooms,{ground,x,z,yaw=0}){
  const {mat,cube,sphere,plane,paint,iron}=geometry
  const {glow,cream,white}=timber
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const worldX=(u,v)=>x+c*u+s*v,worldZ=(u,v)=>z-s*u+c*v
  const point=(u,y,v)=>[worldX(u,v),y,worldZ(u,v)]
  const bank={
    x,z,yaw,worldX,worldZ,
    side:(dx,dz)=>c*dx-s*dz,
    out:(dx,dz)=>s*dx+c*dz,
    lanes:[
      {u:-.91,dir:1,label:'↑   1. SAL',cars:[]},
      {u:.91,dir:-1,label:'↓   STUEN',cars:[]}
    ]
  }
  function obj(g,m,u,y,v,w,h,d,ry=0,rx=0,rz=0){
    geometry.obj(g,m,...point(u,y,v),w,h,d,yaw+ry,rx,rz)
  }
  const box=(...args)=>obj(cube,...args)
  const face=(m,u,y,v,w,h,r=0)=>obj(plane,m,u,y,v,w,h,1,r)

  const {brass,satin,plate,ruby}=liftMetals(geometry)
  const grip=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,-.214],[.05,-.214],[.084,-.205],[.105,-.18],[.111,-.145],
  [.111,.145],[.105,.18],[.084,.205],[.05,.214],[0,.214]
  ].map(([u,v])=>new T.Vector3(u,v,0))),44,.014,12,false)
  // Turned rose with a rolled edge and a short neck behind the tube.
  const foot=new T.LatheGeometry([[.031,-.009],[.031,-.005],[.029,-.003],[.019,.001],[.018,.008],[.014,.009]]
    .map(([r,y])=>new T.Vector2(r,y)),20)
  const rim=new T.TorusGeometry(.042,.008,10,32)

  function fittings(put,half,y,z){
    for(let k of [-1,1]){
      put(grip,brass,k*half,y,z,1,1,1,k>0?P:0)
      for(let j of [-1,1])put(foot,brass,k*(half-.009),y+j*.214,z,1,1,1,0,0,k*P/2)
    }
  }

  function controls(put,y,z,s){
    put(cube,0x382f25,0,y,z+.006*s,.188*s,.337*s,.016*s)
    put(cube,plate,0,y,z+.016*s,.18*s,.33*s,.01*s)
    put(rim,brass,0,y-.095*s,z+.029*s,.79*s,.79*s,s)
    put(rim,satin,0,y-.095*s,z+.032*s,.61*s,.61*s,.69*s)
    put(sphere,ruby,0,y-.095*s,z+.029*s,.019*s,.019*s,.012*s)
  }

  function landingHardware(){
    for(let level of [lowerSill,upperSill]){
      for(let a of [-1,1])fittings((g,m,u,...args)=>obj(g,m,.925*a+u,...args),.72,level+1.12,-.092)
      controls(obj,level+1.172,0,1)
    }
  }

  // Build once; moving cars share the trim geometry and materials.
  function cabinTrim(){
    const {panelWood,apronWood,apron}=cabinWood(geometry)
    const trimKit=new T.Group()
    const groups=new Map(),tmp=new T.Object3D()
    function put(g,m,u,v,w,s,h,d,ry=0,rx=0,rz=0){
      m=mat(m)
      let key=g.uuid+m.uuid
      if(!groups.has(key))groups.set(key,{g,m,list:[]})
      tmp.position.set(u,v,w);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(s,h,d);tmp.updateMatrix()
      groups.get(key).list.push(tmp.matrix.clone())
    }
    // Three-metre car pitch. The apron belongs to the car above the shallow canopy.
    put(cube,panelWood,0,1.16,-.72,1.36,2.32,.06)
    put(cube,panelWood,0,2.343,0,1.404,.06,1.425)
    put(cube,glow,0,2.31,0,.68,.027,.41)
    for(const k of [-1,1]){
      put(cube,panelWood,.691*k,1.16,0,.042,2.32,1.44)
      put(cube,satin,k*.662,.066,.015,.018,.126,1.39)
    }
    put(cube,0x523c2a,0,-.021,0,1.386,.052,1.45)
    put(cube,iron,0,-.335,.66,1.397,.575,.053)
    put(apron,apronWood,0,-.328,.706,1.337,.576,.035)
    put(cube,satin,0,.066,-.68,1.34,.126,.024)
    put(cube,satin,0,-.016,.724,1.38,.043,.018)
    put(cube,brass,0,.006,.704,1.38,.006,.048)
    put(cube,brass,0,.006,.08,1.31,.003,.012)
    kickPlateStuds(put)
    fittings(put,.67,1.08,.59)
    controls(put,1.32,-.69,.55)
    for(let {g,m,list} of groups.values()){
      let mesh=new T.InstancedMesh(g,m,list.length)
      list.forEach((v,i)=>mesh.setMatrixAt(i,v))
      trimKit.add(mesh)
    }
    return trimKit
  }

  function kickPlateStuds(put){
    // F-press4: one sparse row in the nosing, two finer rows in the kick
    // plates. Shallow domes share one instance batch around all four edges.
    const stud=new T.SphereGeometry(1,4,9,0,P)
    for(let i=-3;i<=3;i++)put(stud,brass,i*.197,-.016,.733,.004,.004,.002)
    for(let i=-4;i<=4;i++)for(const y of [.019,.117]){
      put(stud,brass,i*.151,y,-.668,.0034,.0034,.0015)
      for(const k of [-1,1])put(stud,brass,k*.653,y,.015+i*.158,.0034,.0034,.0015,-k*P/2)
    }
  }

  function shaft(){
    // Close the pit under the first threshold and the joint at the upper sill.
    // The rear and sides of the iron shaft already descend to y=-3.5.
    box(iron,0,-3.49,-.95,4,.12,1.9)
    box(iron,0,(lowerSill-3.5)/2,-.07,4,3.5+lowerSill,.14)
    box(iron,0,5.94,-.07,4,.16,.14)

    box(iron,0,6,-1.83,4,19,.14)
    for(const a of [-1,1])box(iron,1.86*a,6,-.96,.11,19,1.69)
  }

  function landings(){
    const darkOak=0x392b24
    const lettering=paint(600,280,c=>{
      c.font='bold 54px Georgia, serif';c.fillStyle='#49392d';c.textAlign='center'
      ;['KUN FOR','MEDLEMMER','OG ANSATTE'].forEach((v,i)=>c.fillText(v,300,85+i*65))
    })
    const letters=new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false})
    // Inferred flush lining: the joints are visible as the rider turns toward the landing.
    const lining=new T.MeshStandardMaterial({roughness:.58,map:paint(512,1024,c=>{
      const g=c.createLinearGradient(0,0,512,0)
      for(const [u,v] of [[0,'#4d3e2e'],[.15,'#866d51'],[.68,'#a58c6d'],[1,'#594837']])g.addColorStop(u,v)
      c.fillStyle=g;c.fillRect(0,0,512,1024)
      for(let i=0;i<512;i++){
        c.fillStyle=i%3?'#3e2b190a':'#ffe6c619'
        c.fillRect(i,0,1,1024)
      }
      for(const y of [0,205,410,615,820,1023]){
        c.fillStyle='#382a20';c.fillRect(0,y-1,512,3)
        c.fillStyle='#d3b88f';c.fillRect(0,y+2,512,1)
        for(const u of [18,494])for(const v of [-10,10]){
          c.beginPath();c.arc(u,y+v,2.4,0,2*P);c.fillStyle='#423522';c.fill()
          c.fillStyle='#d8bb88';c.fillRect(u-1,y+v-2,2,1)
        }
      }
    })})
    for(const a of [-1,1])face(lining,.925*a,4.4+lowerSill/2,-.176,1.44,2.96-lowerSill,P)
    // Dark landing mat with a fine transverse joint at each threshold.
    const matting=new T.MeshStandardMaterial({roughness:.91,map:paint(1024,256,c=>{
      const g=c.createLinearGradient(0,0,0,256)
      for(const [t,col] of [[0,'#35281f'],[.21,'#544237'],[.87,'#645043'],[1,'#524133']])g.addColorStop(t,col)
      c.fillStyle=g;c.fillRect(0,0,1024,256)
      for(let i=0;i<1024;i+=2){
        c.fillStyle=i%6?'#301d151c':'#ad88631a';c.fillRect(i,0,1,256)
      }
      for(const u of [54,569]){
        c.fillStyle='#261f1b';c.fillRect(u,77,401,3)
        c.fillStyle='#b2956b';c.fillRect(u,78,401,1.5)
      }
      c.strokeStyle='#39281d';c.lineWidth=7;c.strokeRect(0,0,1024,256)
    })})
    // Q-pict-paternoster / F-press1: vermilion field, stepped ivory returns,
    // and two flush opal drums. Keep the rear edge clear of the moving nose.
    const vermilion=0xb34b34,drum=new T.CylinderGeometry(1,1,1,36)
    for(const level of [lowerSill,upperSill]){
      for(const a of [-1,1]){
        box(white,1.91*a,level+1.46,-.32,.53,2.92,.64)
        box(cream,1.748*a,level+1.46,.018,.2,2.92,.036)
        box(white,1.757*a,level+1.46,.123,.179,2.92,.174)
        box(white,1.842*a,level+1.46,.133,.024,2.92,.178)
        box(vermilion,2.007*a,level+1.46,.1,.306,2.92,.2)
        box(white,1.906*a,level+.106,.211,.508,.16,.042)
        box(cream,1.906*a,level+.2,.208,.508,.028,.042)
        const u=.925*a
        obj(drum,satin,u,level+2.908,.019,.171,.025,.171)
        obj(drum,iron,u,level+2.876,.019,.18,.042,.18)
        obj(drum,glow,u,level+2.849,.019,.171,.016,.171)
      }
      box(white,0,level+1.46,-.087,.41,2.92,.174)
      box(iron,0,level+1.46,-.835,.38,2.92,1.32)
      const cut=level===lowerSill?lowerSill:0
      box(white,0,level+4.4-cut/2,-.087,4.32,2.96-cut,.174)
      box(vermilion,0,level+4.44-cut/2,.024,4.32,2.88-cut,.048)
      box(cream,0,level+2.957,.105,4.32,.074,.21)
      box(white,0,level+2.997,.111,4.32,.012,.222)
      box(darkOak,0,level+.015,.24,3.68,.041,.816)
      box(matting,0,level+.036,.24,3.67,.005,.81)
      box(satin,0,level+.037,.646,3.68,.004,.013)
      face(letters,0,level+1.467,.003,.367,.17)
      for(const {u,label} of bank.lanes)rooms.plaque(label,...point(u,level+3.16,.06),1.45,yaw)
    }
  }

  function landingLights(){
    const gl=new T.PointLight(0xffedc4,5,4);gl.position.set(...point(0,lowerSill+2.97,.76));ground.add(gl)
    const gl2=gl.clone();gl2.position.y+=upperSill-lowerSill;ground.add(gl2)
  }

  landingHardware()
  const trimKit=cabinTrim()
  shaft()
  landings()
  landingLights()
  for(const {u,dir,cars} of bank.lanes)for(let idx=0;idx<6;idx++){
    const cabin=new T.Group()
    cabin.position.set(...point(u,0,-.92))
    cabin.rotation.y=yaw
    ground.add(cabin)
    cabin.add(trimKit.clone())
    cars.push({bank,cabin,height:0,u,dir,idx})
  }
  return bank
}
