import * as T from 'three'
import {chapel} from './slotskirke-plan.js'

const P=Math.PI

// Christiansborg Slotskirke (view1, view9, view26). The longitudinal axis
// is parallel to the palace side wing, and only the portico crosses z=-78.5.
const {east,west,front,rear,portico}=chapel
const X=(west+east)/2,Z=(front+rear)/2,width=east-west,length=rear-front
const cut=0xd6cfc2,joint=0x8e877d
const lead=0x534e4b,seam=0x393735,patina=0x647972

export function buildSlotskirke(geometry,facades,{block,render}){
  buildWalls(geometry,facades,block)
  buildElevations(geometry,facades,block)
  buildPorticoSteps(geometry,facades,block)
  buildIonicColumns(geometry,facades)
  buildEntablature(geometry,facades)
  buildPediment(geometry,facades)
  buildRoof(geometry,render)
}

export function stoneGrain(w,h,grit){
  const field=new Float32Array(w*h)
  for(const size of [64,32,16,8,4,2]){
    const cols=w/size,rows=h/size
    const knots=Float32Array.from({length:cols*(rows+1)},grit)
    for(let j=0,i=0;j<h;j++){
      const row=Math.floor(j/size)*cols,v=j%size/size
      for(let l=0;l<cols;l++){
        const a=row+l,b=row+(l+1)%cols
        const left=knots[a]*(1-v)+knots[a+cols]*v,right=knots[b]*(1-v)+knots[b+cols]*v
        for(let k=0;k<size;k++)field[i++]+=left+(right-left)*k/size
      }
    }
  }
  return field
}

// Faint runs beneath the limewash string courses. Exposed stone drums
// are more mottled, especially near the foot (square and canal views).
function limestone(paint,shaft){
  const w=shaft?256:512,h=512
  const map=paint(w,h,c=>{
    let seed=shaft?391:827
    const grit=()=>((seed=seed*16807%2147483647)/2147483647)-.5
    const im=c.createImageData(w,h),p=im.data
    const field=stoneGrain(w,h,grit)
    for(let j=0,i=0;j<h;j++){
      const v=1-j/h,y=v*20
      const ledge=Math.min(...[12.25,18.27,19.42].map(b=>y<b?b-y:20))
      const shade=shaft?54*Math.exp((v-1)*13)+21*Math.exp(-v*18)
        :25*Math.exp(-ledge*4)+35*Math.exp(-y*.99)
      for(let k=0;k<w;k++,i++){
        const n=field[i],stain=Math.max(0,-n-.23)
        const light=shaft?211+13*n+21*grit()-stain*(51-24*v):227+6*n+7*grit()-stain*(6+shade)
        p[4*i]=light-shade;p[4*i+1]=light-5-shade;p[4*i+2]=light-14-shade+stain*6;p[4*i+3]=255
      }
    }
    c.putImageData(im,0,0)
    if(shaft)for(const y of [81,166,251,337,422]){
      c.fillStyle='#50483d70';c.fillRect(0,y,w,1)
      c.fillStyle='#fff9e644';c.fillRect(0,y+1,w,1)
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.94})
}

function buildWalls({box,cyl,paint},{stones,sandstone,chalk},block){
  box(limestone(paint,false),X,10,Z,width,20,length)
  block(X,Z,width+.2,length+.2)
  for(const s of [-1,1])for(const k of [-1,1])
    cyl(cut,X+s*(width/2+.03),6.53,Z+k*(length/2-.03),.077,11.38)
  for(const [y,h,e,m] of [[.38,.76,.14,sandstone],[.82,.1,.19,cut],[12.25,.13,.23,joint],
    [12.51,.42,.29,cut],[12.76,.11,.44,chalk],[18.27,.13,.27,chalk],[18.5,.23,.45,cut],
    [19.42,.15,.58,joint],[19.63,.29,1.08,chalk],[19.86,.19,1.32,cut],[20,.12,1.44,lead]]){
    box(m,X,y,Z,width+e,h,length+e)
  }

  // Jointed stone footing; set blocks slightly proud of the bedding.
  for(const k of [-1,1]){
    for(let i=0;i<30;i++)box(stones[8+i%3],X+k*(width/2+.06),.38,Z+(i-14.5)*length/30,.09,.69,length/30-.013)
    for(let i=0;i<14;i++)box(stones[8+i%3],X+(i-6.5)*width/14,.38,Z+k*(length/2+.06),width/14-.013,.69,.09)
  }
}

function buildElevations(geometry,facades,block){
  const {box,obj,orb,iron,gold,shadow}=geometry
  const {stones,sandstone,chalk,panes,archRing}=facades
  // Local glass finish: sheltered under the head, cooler in the sky reflection.
  const reflection=geometry.paint(16,128,c=>{
    const tint=c.createLinearGradient(0,0,0,128)
    tint.addColorStop(0,'#7c7976');tint.addColorStop(.14,'#f3f8ff')
    tint.addColorStop(.87,'#b3bfce');tint.addColorStop(1,'#858889')
    c.fillStyle=tint;c.fillRect(0,0,16,128)
  })
  const glass=panes.slice(0,2).map(pane=>{
    const m=pane.clone()
    m.map=reflection;m.color.lerp(new T.Color(0x8493a0),.32);m.roughness=.29
    return m
  })
  const granite=stones[0]
  const half=new T.CircleGeometry(1,48,0,P)
  elevation(east,Z,P/2,'side')
  elevation(west,Z,-P/2,'side')
  elevation(X,rear,0,'rear')
  elevation(X,front,P,'front')

  function elevation(x,z,t,wall){
    const c=Math.cos(t),s=Math.sin(t)
    function B(m,u,y,v,w,h,d,a=0){box(m,x+c*u+s*v,y,z-s*u+c*v,w,h,d,t,0,a)}
    const span=wall==='side'?length:width,bays=Math.round(span)
    for(let i=0;i<bays*2;i++)B(cut,(i+.5-bays)*span/(2*bays),19.24,.19,.24,.31,.36)
    // F-view1: a narrow dark bead and inset squares run below the fan.
    B(joint,0,12.68,.17,span,.055,.1)
    for(let i=0;i<bays;i++)B(0xb1a99c,(i+.5-bays/2)*span/bays,12.5,.15,.28,.23,.05)

    function sash(u,b,h,w,lower=false){
      glazing(B,u,b,h,w)
      if(h>=2)surround(B,u,b,h,w,lower)
    }

    function fan(b,r,v=0){
      obj(half,glass[1],x+s*(v+.07),b,z+c*(v+.07),r,r,1,t)
      for(const [a,m] of [[r,chalk],[r+.18,cut],[r+.36,sandstone]])
        obj(archRing,m,x+s*(v+.16),b,z+c*(v+.16),a,a,1.65,t)
      // Clip diagonal glazing bars to the semicircle and its spring line.
      const count=r<2?3:8,bar=r<2?.045:.085
      for(const k of [-1,1])for(let i=1-count;i<count;i++){
        const d=r*i/count,q=Math.sqrt(r*r-d*d),lo=Math.max(-q,-d)
        if(lo>=q)continue
        const l=(q+lo)/2
        B(chalk,k*(l-d)*Math.SQRT1_2,b+(l+d)*Math.SQRT1_2,v+.19,bar,q-lo,.12,-k*P/4)
      }
      B(chalk,0,b,v+.16,r*2+.32,.14,.27)
    }

    if(wall==='side'){
      sideWindows(sash,fan,t)
      return
    }
    const front=wall==='front'
    if(front){
      recessedNiches(B,x,z,t)
      fan(9.14,1.35,.33)
    }else{
      rearWindows(sash,fan)
    }
    doubleDoor(B,x,z,c,s,front)
    if(!front)rearStepsAndPediment(B,x,z)
  }

  function glazing(B,u,b,h,w){
    const y=b+h/2
    B(joint,u,y,.035,w+.32,h+.27,.1)
    B(glass[(Math.round(Math.abs(u)/4.75)+(b>10?1:0))%2],u,y,.097,w,h,.04)
    for(let j=-2;j<=2;j++)B(cut,u+j*w/4,y,.17,j%2?.027:.078,h,.11)
    const rows=h<2?3:9
    for(let j=0;j<=rows;j++)B(cut,u,b+h*j/rows,.178,w,j===0||j===rows||j===6?.084:.028,.123)
  }

  function surround(B,u,b,h,w,lower){
    const y=b+h/2
    for(const k of [-1,1]){
      B(cut,u+k*(w/2+.12),y,.13,.18,h+.25,.22)
      if(lower){
        B(cut,u+k*w*.5,b-.26,.19,.23,.33,.32)
        B(joint,u+k*w*.5,b-.16,.23,.29,.081,.39)
        B(sandstone,u+k*w*.55,b+h-.19,.22,.21,.62,.35)
        B(cut,u+k*w*.55,b+h+.05,.29,.28,.18,.4)
      }
    }
    B(joint,u,b-.19,.092,w+.49,.09,.2)
    B(chalk,u,b-.07,.23,w+.56,.15,.54)
    B(cut,u,b+h+.23,.15,w+.51,.45,.32)
    B(chalk,u,b+h+.086,.29,w+.34,.079,.12)
    if(lower)B(sandstone,u,b+h+.16,.32,.36,.47,.12)
    B(joint,u,b+h+.47,.22,w+.71,.085,.48)
    B(sandstone,u,b+h+.57,.31,w+.82,.13,.66)
  }

  function sideWindows(sash,fan,t){
    // Paired upper and lower axes, with three lower bays under the fan.
    const end=length/2-3.35
    for(const k of [-1,1])for(const u of [9.5,14.25,19,23,end]){
      // The copper hip over the court passage meets both storeys here.
      if(t>0&&k>0&&u>9.5&&u<end)continue
      sash(k*u,12.86,4.14,1.91)
      sash(k*u,3.27,4.09,1.94,true)
    }
    // Q-picx-06-link: the last bay stands clear of the link on the square.
    if(t>0)sash(end,9.25,1.25,1.59)
    fan(12.88,4.19)
    for(const u of [-4.75,0,4.75])sash(u,3.27,4.09,1.94,true)
  }

  function rearWindows(sash,fan){
    for(const u of [-4.25,0,4.25]){
      sash(u,12.86,4.14,1.72)
      sash(u,9.25,1.25,1.59)
      if(u)sash(u,3.27,4.09,1.94,true)
    }
    fan(5.14,1.05)
  }

  function recessedNiches(B,x,z,t){
    // Rustication behind the colonnade. Cut both blind niches through
    // the facing so the recessed backs read in raking views as well.
    const panel=new T.Shape()
    panel.moveTo(-7.63,.69);panel.lineTo(7.63,.69)
    panel.lineTo(7.63,11.72);panel.lineTo(-7.63,11.72);panel.closePath()
    for(const k of [-1,1]){
      const u=k*4.51,hole=new T.Path()
      hole.moveTo(u-.774,2.13);hole.lineTo(u-.774,4.87)
      hole.absarc(u,4.87,.774,P,0,true);hole.lineTo(u+.774,2.13);hole.closePath()
      panel.holes.push(hole)
      B(0x736d65,u,3.88,.063,1.62,3.6,.12)
      B(cut,u,2.105,.22,1.72,.1,.47)
    }
    obj(new T.ExtrudeGeometry(panel,{depth:.33,bevelEnabled:false,curveSegments:12}),
      0x8c867d,x,0,z,1,1,1,t)
    for(let j=1;j<26;j++){
      const y=.69+j*.424
      const gap=y<2.13||y>=5.644?0:Math.sqrt(.774**2-Math.max(0,y-4.87)**2)
      if(!gap){B(joint,0,y,.329,15.26,.019,.02);continue}
      B(joint,0,y,.329,2*(4.51-gap),.019,.02)
      for(const k of [-1,1])B(joint,k*(6.07+gap/2),y,.329,3.12-gap,.019,.02)
    }
  }

  // High dark leaves with stepped raised fields, transom and reveal.
  function doubleDoor(B,x,z,c,s,front){
    const w=front?3.14:2.17,h=front?5.67:3.85,v=front?.33:0
    const leaf=front?h-1.08:h,top=.68+h
    const [wood,edge]=front?[0x443832,0x645249]:[0x302724,0x493935]
    B(iron,0,.68+h/2,v+.037,w+.33,h+.085,.1)
    for(const k of [-1,1]){
      const u=k*w/4,y=.68+leaf/2
      B(sandstone,k*(w/2+.21),.68+h/2,v+.21,.34,h+.07,.49)
      B(cut,k*(w/2+.31),.68+h/2,v+.43,.13,h+.22,.15)
      B(joint,k*(w/2+.08),.68+h/2,v+.34,.095,h,.16)
      B(wood,u,y,v+.109,w/2-.032,leaf,.1)
      for(const [a,b] of [[.039,.26],[.304,.693],[.737,.961]]){
        const cy=.68+leaf*(a+b)/2,ph=leaf*(b-a)
        B(iron,u,cy,v+.161,w*.412,ph,.046)
        B(edge,u,cy,v+.184,w*.412-.112,ph-.11,.058)
        B(wood,u,cy,v+.221,w*.412-.2,ph-.205,.047)
      }
      B(edge,k*.044,y,v+.183,.058,leaf,.092)
      B(iron,k*.148,1.87,v+.198,.13,.43,.081)
      B(gold,k*.148,1.89,v+.25,.055,.28,.075)
      orb(gold,x+c*k*.148+s*(v+.319),1.97,z-s*k*.148+c*(v+.319),.073,.063,.078)
    }
    B(cut,0,top+.138,v+.23,w+.86,.28,.52)
    B(chalk,0,top+.285,v+.38,w+1.04,.071,.32)
    if(front)transom(B,w,top,v)
  }

  function transom(B,w,top,v){
    B(panes[2],0,top-.539,v+.1,w-.08,1.01,.066)
    B(0x302724,0,top-1.08,v+.17,w,.14,.22)
    for(let i=-2;i<=2;i++)B(iron,i*w/6,top-.54,v+.17,.043,1.02,.08)
    B(cut,0,top+.79,v+.14,w+.74,.95,.42)
    for(let i=-4;i<=4;i++)B(sandstone,i*.464,top+1.16,v+.408,.19,.31,.415)
    B(joint,0,top+1.345,v+.334,w+1.34,.12,.8)
    B(chalk,0,top+1.48,v+.335,w+1.49,.16,.91)
  }

  function rearStepsAndPediment(B,x,z){
    for(const k of [-1,1]){
      B(cut,k*1.77,3.8,.18,.46,6.42,.43)
      for(const y of [.93,6.59,6.95])B(sandstone,k*1.77,y,.22,.68,.26,.56)
      B(joint,k*1.15,7.77,.32,2.52,.16,.71,-k*.357)
    }
    const g=new T.Shape()
    g.moveTo(-2.3,0);g.lineTo(2.3,0);g.lineTo(0,.86);g.closePath()
    obj(new T.ExtrudeGeometry(g,{depth:.47,bevelEnabled:false}),sandstone,x,7.31,z,1,1,1)
    B(cut,0,7.18,.26,4.76,.29,.68)
    // Use the portico going so the padded toe clears footway 23790354.
    const toe=1.18
    shadow(x,z+.78,7,3.08)
    for(let i=0;i<4;i++){
      const end=toe-i*.264
      B(granite,0,.085+i*.17,(end-.03)/2,4.3,.17,end+.03)
      B(sandstone,0,.145+i*.17,end-.03,4.306,.061,.101)
    }
    block(x,z+toe/2,4.31,toe+.05)
  }
}

// Ionic portico facing Slotspladsen. The granite end cheeks carry
// the outer plinths; the upper landing supports the inner pair.
function buildPorticoSteps({shadow,box},{stones,sandstone},block){
  const granite=stones[0]
  block(X,-80.75,portico,4.5)
  shadow(X,-81.4,22,6.6)
  for(let i=0;i<4;i++){
    const d=4.5-i*.264
    box(granite,X,.085+i*.17,front-d/2,10.36,.17,d)
    box(sandstone,X,.142+i*.17,front-d+.04,10.37,.067,.14)
  }
  for(const k of [-1,1]){
    for(let i=0;i<3;i++)box(stones[8+i],X+k*6.205,.306,-79.25-i*1.5,2.042,.612,1.493)
    box(granite,X+k*6.205,.645,-80.75,2.05,.07,4.5)
  }
}

function buildIonicColumns({paint,box,obj,cyl,orb,shadow},{chalk}){
  const shaft=limestone(paint,true)
  function turning(profile){
    return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
  }
  const foot=turning([[.832,.965],[.891,.99],[.922,1.038],[.89,1.1],[.804,1.128],
    [.778,1.19],[.792,1.244],[.852,1.269],[.866,1.308],[.844,1.357],[.764,1.382],[.764,1.452]])
  const neck=turning([[.641,10.65],[.698,10.681],[.698,10.738],[.649,10.76],[.663,10.835],
    [.747,10.879],[.805,10.977],[.805,11.046],[.843,11.08],[.843,11.19]])
  // A bolster spans the capital. The spiral rolls inwards on each end face.
  const path=[]
  for(let j=0;j<=36;j++){
    const a=3.45*P*j/36,r=.245-.213*j/36
    path.push(new T.Vector3(r*Math.sin(a),r*Math.cos(a),0))
  }
  const spiral=new T.TubeGeometry(new T.CatmullRomCurve3(path),28,.035,4,false)
  const roll=new T.CylinderGeometry(.278,.278,1.57,16)
  const egg=new T.SphereGeometry(1,7,4)
  for(const u of [-6.205,-2.12,2.12,6.205]){
    const x=X+u,z=-81.19
    shadow(x,z,3.5,3.5,.689)
    box(joint,x,.735,z,1.965,.11,1.965)
    box(cut,x,.875,z,1.936,.182,1.936)
    obj(foot,cut,x,0,z,1,1,1)
    cyl(shaft,x,6.05,z,.753,9.24,.64,40,u*1.7)
    obj(neck,0xb7ac9a,x,0,z,1,1,1)
    box(0xa09788,x,11.243,z,1.66,.25,1.537)
    for(const k of [-1,1]){
      obj(roll,cut,x+k*.769,11.19,z,1,1,1,0,P/2)
      for(const side of [-1,1]){
        orb(joint,x+k*.769,11.19,z+side*.783,.254,.254,.028)
        obj(spiral,chalk,x+k*.769,11.19,z+side*.82,1,1,1,k<0?P:0)
      }
      box(chalk,x,11.429,z+k*.79,1.58,.075,.119)
      for(let j=-3;j<=3;j++)obj(egg,chalk,x+j*.14,11.015,z+k*Math.sqrt(.78**2-(j*.14)**2),.061,.09,.066)
    }
    box(chalk,x,11.505,z,2.07,.121,1.79)
    box(cut,x,11.627,z,2.133,.135,1.888)
  }
}

function buildEntablature({box},{chalk}){
  // Recessed soffit between the wall and the beam over the capitals.
  box(joint,X,11.843,-79.416,15.54,.25,1.863)
  for(let i=-3;i<=3;i++){
    box(cut,X+i*2,11.716,-79.416,1.916,.115,1.34)
    box(0x9d9587,X+i*2,11.647,-79.416,1.688,.053,1.107)
  }
  for(let i=-4;i<4;i++)box(cut,X+2*i+1,11.66,-79.416,.143,.211,1.863)
  box(cut,X,11.815,-81.306,15.6,.25,2.095)
  for(const k of [-1,1])box(cut,X+7.37*k,11.813,-79.406,.861,.251,1.885)
  for(const [y,h,w,d,m] of [[12.031,.19,15.72,4.018,chalk],[12.157,.068,15.81,4.14,joint],
    [12.259,.14,15.909,4.217,cut],[12.369,.081,15.98,4.285,chalk],
    [12.665,.52,15.794,4.15,cut],[12.961,.084,16.104,4.483,joint],
    [13.112,.229,16.64,4.964,chalk]]){
    box(m,X,y,-78.38-d/2,w,h,d)
  }
  for(let i=-20;i<=20;i++)box(cut,X+i*.393,12.905,-82.913,.207,.19,.29)
  for(const k of [-1,1])for(let j=0;j<11;j++)box(cut,X+k*8.01,12.905,-78.798-j*.39,.265,.19,.199)
}

function buildPediment({obj,box},{chalk}){
  const ped=new T.Shape()
  ped.moveTo(-8.24,0);ped.lineTo(8.24,0);ped.lineTo(0,2.72);ped.closePath()
  obj(new T.ExtrudeGeometry(ped,{depth:4.54,bevelEnabled:false}),0xb6aea1,X,13.18,-82.975,1,1,1)
  box(joint,X,13.247,-83.069,16.04,.065,.222)
  for(const k of [-1,1]){
    const tilt=-k*.319
    box(0x736b60,X+k*4.12,14.365,-83.01,8.35,.137,.161,0,0,tilt)
    for(let j=1;j<=20;j++)box(cut,X+k*.382*j,15.623-.126*j,-83.123,.192,.157,.334,0,0,tilt)
    box(chalk,X+k*4.12,14.55,-83.181,8.94,.26,.68,0,0,tilt)
    box(lead,X+k*4.12,14.75,-80.98,8.98,.14,5.54,0,0,tilt)
    for(let j=0;j<9;j++)box(seam,X+k*4.12,14.836,-83.605+j*.624,8.95,.046,.054,0,0,tilt)
  }
}

function buildRoof({obj,cyl,box,orb},render){
  // Low hipped roof and shallow ribbed lead cap on a plain drum.
  const hip=new T.BoxGeometry(width+1,2.4,length+1),pos=hip.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
    pos.setX(i,pos.getX(i)*.07);pos.setZ(i,pos.getZ(i)*.55)
  }
  hip.computeVertexNormals()
  obj(hip,patina,X,21.2,Z,1,1,1)
  for(const [y,r,h,m] of [[22.41,10.64,4.82,render],[24.50,10.71,.12,joint],[24.68,10.85,.24,cut],
    [24.92,11.12,.28,0x67605a],[25.13,11.02,.18,lead],[25.25,10.85,.12,seam]])
    cyl(m,X,y,Z,r,h,r,64)
  for(let i=0;i<48;i++){
    const a=i*P/24
    box(cut,X+10.62*Math.sin(a),24.42,Z+10.62*Math.cos(a),.31,.32,.38,a)
  }

  // Spherical segment: the lead ribs meet the broad rim on a slope.
  const radius=10.62,rise=5.8,top=25.3+rise
  const R=(radius*radius+rise*rise)/(2*rise),angle=2*Math.atan(rise/radius)
  const cap=new T.SphereGeometry(R,96,16,0,2*P,0,angle)
  obj(cap,lead,X,top-R,Z,1,1,1)
  const curve=new T.EllipseCurve(0,0,R,R,P/2-angle,P/2)
  const rib=new T.TubeGeometry(new T.CatmullRomCurve3(curve.getPoints(16).map(p=>new T.Vector3(p.x,p.y,0))),16,.046,5,false)
  for(let i=0;i<48;i++)obj(rib,seam,X,top-R,Z,1,1,1,i*P/24)
  cyl(seam,X,top,Z,.73,.22,.52,32)
  orb(lead,X,top+.2,Z,.47,.23,.47)
}
