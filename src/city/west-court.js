import * as T from 'three'

const P=Math.PI

export function buildWestCourt(geometry,facades,{block}){
const {surface,obj,box,orb,face,cyl,square,paint,shadow,iron,copper,green,gold}=geometry
const {linkBed,linkBacking,stones,sandstone,mould,chalk,panes,scroll,archRing,maskStone,masks,seamBox}=facades

// West court. Palace wall x=-54.5; map calibration (x-8)/1.07, (z-19)/1.03.
{
const entryZ=-19 // centre of the palace doorway facing Prins Jørgens Gård
// Fine limewash; the extruded arch and box walls use different UV scales.
const render=new T.MeshStandardMaterial({color:0xd9d3c9,roughness:.96})
const granite=stones[0] // the surrounding square also has a local granite material
{
  box(mould,-55.16,7.23,entryZ,.39,.85,3.54)
  box(chalk,-55.38,7.23,entryZ,.105,.71,3.36)
  for(let j=0;j<4;j++)box(iron,-55.44,7.04+j*.13,entryZ,.022,.033,2.98-j%2*.34)
  const g=new T.Shape()
  g.moveTo(-1.86,0);g.lineTo(1.86,0);g.lineTo(0,.84);g.closePath()
  obj(new T.ExtrudeGeometry(g,{depth:.38,bevelEnabled:false}),sandstone,-55.02,15.46,entryZ,1,1,1,-P/2)
  for(const k of [-1,1])box(granite,-55.23,15.94,entryZ+k*.93,2.12,.16,.62,-P/2,0,-k*.424)
}
// Christiansborg Slotskirke (view1, view9, view26). The longitudinal axis
// is parallel to the palace side wing, and only the portico crosses z=-78.5.
{
  const X=-106,Z=-48.5,cut=0xd6cfc2,joint=0x8e877d
  const lead=0x534e4b,seam=0x393735,patina=0x647972
  // Faint runs beneath the limewash string courses. Exposed stone drums
  // are more mottled, especially near the foot (square and canal views).
  function limestone(shaft){
    const w=shaft?256:512,h=512
    const map=paint(w,h,c=>{
      let seed=shaft?391:827
      const grit=()=>((seed=seed*16807%2147483647)/2147483647)-.5
      const im=c.createImageData(w,h),p=im.data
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
      for(let j=0,i=0;j<h;j++){
        const v=1-j/h,y=v*20
        const ledge=Math.min(...[12.25,18.27,19.42].map(b=>y<b?b-y:20))
        const shade=shaft?30*Math.exp((v-1)*22)+15*Math.exp(-v*18)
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
  box(limestone(false),X,10,Z,27,20,60)
  block(X,Z,27.2,60.2)
  for(const s of [-1,1])for(const k of [-1,1])cyl(cut,X+s*13.53,6.53,Z+k*29.97,.077,11.38)
  for(const [y,h,e,m] of [[.38,.76,.14,sandstone],[.82,.1,.19,cut],[12.25,.13,.23,joint],
    [12.51,.42,.29,cut],[12.76,.11,.44,chalk],[18.27,.13,.27,chalk],[18.5,.23,.45,cut],
    [19.42,.15,.58,joint],[19.63,.29,1.08,chalk],[19.86,.19,1.32,cut],[20,.12,1.44,lead]]){
    box(m,X,y,Z,27+e,h,60+e)
  }

  // Jointed stone footing; set blocks slightly proud of the bedding.
  for(const k of [-1,1]){
    for(let i=0;i<30;i++)box(stones[8+i%3],X+k*13.56,.38,Z-29+2*i,.09,.69,1.987)
    for(let i=0;i<14;i++)box(stones[8+i%3],X+(i-6.5)*27/14,.38,Z+k*30.06,1.916,.69,.09)
  }
  const half=new T.CircleGeometry(1,48,0,P)
  function elevation(x,z,t,side,front=false){
    const c=Math.cos(t),s=Math.sin(t)
    function B(m,u,y,v,w,h,d,a=0){box(m,x+c*u+s*v,y,z-s*u+c*v,w,h,d,t,0,a)}
    const span=side?60:27
    for(let i=0;i<span*2;i++)B(cut,i*.5-span/2+.25,19.24,.19,.24,.31,.36)
    for(let i=0;i<span;i++)B(chalk,i-span/2+.5,12.5,.15,.35,.23,.05)
    function sash(u,b,h,w,lower=false){
      const y=b+h/2
      B(joint,u,y,.035,w+.32,h+.27,.1)
      B(panes[0],u,y,.097,w,h,.04)
      for(let j=-2;j<=2;j++)B(chalk,u+j*w/4,y,.14,j%2?.027:.078,h,.07)
      const rows=h<2?3:9
      for(let j=0;j<=rows;j++)B(chalk,u,b+h*j/rows,.145,w,j===0||j===rows||j===6?.084:.028,.07)
      if(h<2)return
      for(const k of [-1,1]){
        B(cut,u+k*(w/2+.12),y,.13,.18,h+.25,.22)
        if(lower){
          B(cut,u+k*w*.5,b-.26,.19,.23,.33,.32)
          B(joint,u+k*w*.5,b-.16,.23,.29,.081,.39)
          B(sandstone,u+k*w*.55,b+h-.19,.22,.21,.62,.35)
          B(cut,u+k*w*.55,b+h+.05,.29,.28,.18,.4)
        }
      }
      B(chalk,u,b-.07,.19,w+.56,.15,.46)
      B(cut,u,b+h+.23,.15,w+.51,.45,.32)
      B(chalk,u,b+h+.086,.29,w+.34,.079,.12)
      if(lower)B(sandstone,u,b+h+.16,.32,.36,.47,.12)
      B(joint,u,b+h+.47,.22,w+.71,.085,.48)
      B(sandstone,u,b+h+.57,.26,w+.82,.13,.56)
    }
    function fan(b,r,v=0){
      obj(half,panes[1],x+s*(v+.07),b,z+c*(v+.07),r,r,1,t)
      for(const [a,m] of [[r,chalk],[r+.18,cut],[r+.36,sandstone]])
        obj(archRing,m,x+s*(v+.16),b,z+c*(v+.16),a,a,1.65,t)
      // Clip diagonal glazing bars to the semicircle and its spring line.
      const count=r<2?3:8,bar=r<2?.045:.085
      for(const k of [-1,1])for(let i=1-count;i<count;i++){
        const d=r*i/count,q=Math.sqrt(r*r-d*d),lo=Math.max(-q,-d)
        if(lo>=q)continue
        const l=(q+lo)/2
        B(chalk,k*(l-d)*Math.SQRT1_2,b+(l+d)*Math.SQRT1_2,v+.14,bar,q-lo,.075,-k*P/4)
      }
      B(chalk,0,b,v+.16,r*2+.32,.14,.27)
    }
    if(side){
      // Paired upper and lower axes, with three lower bays under the fan.
      for(const k of [-1,1])for(const u of [9.5,14.25,19,23,26.65]){
        sash(k*u,12.86,4.14,1.91)
        if(t<0||k<0||u===9.5)sash(k*u,3.27,4.09,1.94,true)
      }
      fan(12.88,4.19)
      for(const u of [-4.75,0,4.75])sash(u,3.27,4.09,1.94,true)
    }else if(!front){
      for(const u of [-4.25,0,4.25]){
        sash(u,12.86,4.14,1.72)
        sash(u,9.25,1.25,1.59)
        if(u)sash(u,3.27,4.09,1.94,true)
      }
      fan(5.14,1.05)
    }
    if(!side){
      if(front){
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
          B(joint,u,3.88,.063,1.62,3.6,.12)
          B(cut,u,2.105,.22,1.72,.1,.47)
        }
        obj(new T.ExtrudeGeometry(panel,{depth:.33,bevelEnabled:false,curveSegments:12}),
          0xcac3b6,x,0,z,1,1,1,t)
        for(let j=1;j<26;j++){
          const y=.69+j*.424
          const gap=y<2.13||y>=5.644?0:Math.sqrt(.774**2-Math.max(0,y-4.87)**2)
          if(!gap){B(joint,0,y,.329,15.26,.019,.02);continue}
          B(joint,0,y,.329,2*(4.51-gap),.019,.02)
          for(const k of [-1,1])B(joint,k*(6.07+gap/2),y,.329,3.12-gap,.019,.02)
        }
        fan(9.14,1.35,.33)
      }
      // High dark leaves with stepped raised fields, transom and reveal.
      const w=front?3.14:2.17,h=front?5.67:3.85,v=front?.33:0
      const leaf=front?h-1.08:h,top=.68+h
      B(iron,0,.68+h/2,v+.037,w+.33,h+.085,.1)
      for(const k of [-1,1]){
        const u=k*w/4,y=.68+leaf/2
        B(sandstone,k*(w/2+.21),.68+h/2,v+.21,.34,h+.07,.49)
        B(cut,k*(w/2+.31),.68+h/2,v+.43,.13,h+.22,.15)
        B(joint,k*(w/2+.08),.68+h/2,v+.34,.095,h,.16)
        B(0x302724,u,y,v+.109,w/2-.032,leaf,.1)
        for(const [a,b] of [[.039,.26],[.304,.693],[.737,.961]]){
          const cy=.68+leaf*(a+b)/2,ph=leaf*(b-a)
          B(iron,u,cy,v+.161,w*.412,ph,.046)
          B(0x493935,u,cy,v+.184,w*.412-.112,ph-.11,.058)
          B(0x302724,u,cy,v+.221,w*.412-.2,ph-.205,.047)
        }
        B(0x493935,k*.044,y,v+.183,.058,leaf,.092)
        B(iron,k*.148,1.87,v+.198,.13,.43,.081)
        B(gold,k*.148,1.89,v+.25,.055,.28,.075)
        orb(gold,x+c*k*.148+s*(v+.319),1.97,z-s*k*.148+c*(v+.319),.073,.063,.078)
      }
      B(cut,0,top+.138,v+.23,w+.86,.28,.52)
      B(chalk,0,top+.285,v+.38,w+1.04,.071,.32)
      if(front){
        B(panes[2],0,top-.539,v+.1,w-.08,1.01,.066)
        B(0x302724,0,top-1.08,v+.17,w,.14,.22)
        for(let i=-2;i<=2;i++)B(iron,i*w/6,top-.54,v+.17,.043,1.02,.08)
        B(cut,0,top+.79,v+.14,w+.74,.95,.42)
        for(let i=-4;i<=4;i++)B(sandstone,i*.464,top+1.16,v+.408,.19,.31,.415)
        B(joint,0,top+1.345,v+.334,w+1.34,.12,.8)
        B(chalk,0,top+1.48,v+.335,w+1.49,.16,.91)
      }
      if(!front){
        for(const k of [-1,1]){
          B(cut,k*1.77,3.8,.18,.46,6.42,.43)
          for(const y of [.93,6.59,6.95])B(sandstone,k*1.77,y,.22,.68,.26,.56)
          B(joint,k*1.15,7.77,.32,2.52,.16,.71,-k*.357)
        }
        const g=new T.Shape()
        g.moveTo(-2.3,0);g.lineTo(2.3,0);g.lineTo(0,.86);g.closePath()
        obj(new T.ExtrudeGeometry(g,{depth:.47,bevelEnabled:false}),sandstone,x,7.31,z,1,1,1)
        B(cut,0,7.18,.26,4.76,.29,.68)
        shadow(x,z+.89,7,3.3)
        for(let i=0;i<4;i++){
          B(granite,0,.085+i*.17,.7-i*.145,4.3,.17,1.46-i*.29)
          B(sandstone,0,.145+i*.17,1.4-i*.29,4.306,.061,.101)
        }
        block(x,z+.69,4.3,1.42)
      }
    }
  }
  elevation(-92.5,Z,P/2,true)
  elevation(-119.5,Z,-P/2,true)
  elevation(X,-18.5,0,false)
  elevation(X,-78.5,P,false,true)

  // Ionic portico facing Slotspladsen. The granite end cheeks carry
  // the outer plinths; the upper landing supports the inner pair.
  block(X,-80.75,15.6,4.5)
  shadow(X,-81.4,22,6.6)
  for(let i=0;i<4;i++){
    const d=4.5-i*.264
    box(granite,X,.085+i*.17,-78.5-d/2,10.36,.17,d)
    box(sandstone,X,.142+i*.17,-78.5-d+.07,10.37,.067,.14)
  }
  for(const k of [-1,1]){
    for(let i=0;i<3;i++)box(stones[8+i],X+k*6.486,.306,-79.25-i*1.5,2.61,.612,1.493)
    box(granite,X+k*6.486,.645,-80.75,2.618,.07,4.5)
  }
  const shaft=limestone(true)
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
  for(const u of [-6.36,-2.12,2.12,6.36]){
    const x=X+u,z=-81.19
    shadow(x,z,3.5,3.5,.689)
    box(joint,x,.735,z,1.965,.11,1.965)
    box(cut,x,.875,z,1.936,.182,1.936)
    obj(foot,cut,x,0,z,1,1,1)
    cyl(shaft,x,6.05,z,.753,9.24,.64,40,u*1.7)
    obj(neck,chalk,x,0,z,1,1,1)
    box(cut,x,11.243,z,1.66,.25,1.537)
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

  // Recessed soffit between the wall and the beam over the capitals.
  box(joint,X,11.843,-79.416,15.54,.25,1.863)
  for(let i=-3;i<=3;i++){
    box(cut,X+i*2,11.716,-79.416,1.916,.115,1.34)
    box(0xcac3b6,X+i*2,11.647,-79.416,1.688,.053,1.107)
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

  const ped=new T.Shape()
  ped.moveTo(-8.24,0);ped.lineTo(8.24,0);ped.lineTo(0,2.72);ped.closePath()
  obj(new T.ExtrudeGeometry(ped,{depth:4.54,bevelEnabled:false}),0xcac3b6,X,13.18,-82.975,1,1,1)
  box(joint,X,13.247,-83.069,16.04,.065,.222)
  for(const k of [-1,1]){
    const tilt=-k*.319
    box(joint,X+k*4.12,14.379,-83.01,8.35,.105,.161,0,0,tilt)
    for(let j=1;j<=20;j++)box(cut,X+k*.382*j,15.623-.126*j,-83.123,.192,.157,.334,0,0,tilt)
    box(chalk,X+k*4.12,14.55,-83.181,8.94,.26,.68,0,0,tilt)
    box(lead,X+k*4.12,14.75,-80.98,8.98,.14,5.54,0,0,tilt)
    for(let j=0;j<9;j++)box(seam,X+k*4.12,14.836,-83.605+j*.624,8.95,.046,.054,0,0,tilt)
  }

  // Low hipped roof and shallow ribbed lead cap on a plain drum.
  const hip=new T.BoxGeometry(28,2.4,61),pos=hip.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
    pos.setX(i,pos.getX(i)*.07);pos.setZ(i,pos.getZ(i)*.55)
  }
  hip.computeVertexNormals()
  obj(hip,patina,X,21.2,Z,1,1,1)
  for(const [y,r,h,m] of [[22.41,10.64,4.82,render],[24.68,10.85,.24,cut],
    [24.92,11.12,.28,seam],[25.13,11.02,.18,lead],[25.25,10.85,.12,seam]])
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

// The low link, recessed 5 m from the square. A single opening, five bays
// per side and an eleventh attic window over the crown (view6).
{
  const cx=-73.5,cz=-67.25,r=2.53,spring=5.04,span=19-r
  const cut=0xbcb2a3,joint=0x8e867a,lead=0x454846
  for(const s of [-1,1]){
    const x=cx+s*(r+span/2)
    linkBacking(render,-s,x,6.51,cz,span,13.02,12.5)
    block(x-s*.08,cz,span+.16,13.02)
    for(let i=0;i<9;i++)box(linkBed,cx+s*(r+.01),.28+i*.56,cz,.05,.548,12.49)
    for(const z of [-73.23,-67.25,-61.27]){
      box(cut,cx+s*r,2.52,z,.15,5.04,.36)
      box(granite,cx+s*r,.48,z,.32,.96,.49)
    }
  }
  // Barrel vault: the curve is also the underside of the attic wall.
  const profile=new T.Shape()
  profile.moveTo(-r,spring)
  profile.absarc(0,spring,r,P,0,true)
  profile.lineTo(r,13.02);profile.lineTo(-r,13.02);profile.closePath()
  obj(new T.ExtrudeGeometry(profile,{depth:12.5,bevelEnabled:false,curveSegments:24}),render,cx,0,-73.5,1,1,1)
  for(const z of [-73.23,-67.25,-61.27])for(let i=0;i<30;i++){
    const a=(i+.5)*P/30
    box(cut,cx+r*Math.cos(a),spring+r*Math.sin(a),z,.142,.27,.36,0,0,a)
  }
  cyl(iron,cx,6.99,cz,.027,1.14)
  box(0xe4cf9f,cx,6.16,cz,.46,.54,.46)
  for(const s of [-1,1]){
    box(iron,cx,6.16+s*.29,cz,.56,.065,.56)
    for(const k of [-1,1])box(iron,cx+s*.23,6.16,cz+k*.23,.045,.58,.045)
  }
  face(surface('cobblestone_floor_01',1,3,0xaeaaa5),cx,.018,cz,2*r,12.5,0,-P/2)
  shadow(cx,cz,9,21)
  for(const side of [-1,1]){
    const B=(m,u,y,v,w,h,d,a=0)=>box(m,cx+u,y,cz+side*(6.25+v),w,h,d,0,0,a)
    function sash(u,y,w,h,rows){
      const bar=y<3?0x9c988e:chalk
      B(joint,u,y,.045,w+.21,h+.24,.12)
      B(panes[Math.round(Math.abs(u))%3],u,y,.118,w,h,.043)
      for(let j=-3;j<=3;j++)B(bar,u+j*w/6,y,.166,j%3?.027:.076,h+.04,.063)
      for(let j=0;j<=rows;j++)B(bar,u,y-h/2+h*j/rows,.169,w,j===0||j===rows||rows===8&&j===5?.077:.026,.069)
      B(sandstone,u,y-h/2-.078,.17,w+.33,.14,.4)
    }
    for(const s of [-1,1]){
      const mid=s*(r+span/2)
      for(let j=0;j<5;j++)for(let k=0;k<11;k++)
        B(stones[8+(j+k)%4],s*(r+(k+.5)*span/11),.28+j*.56,.024,span/11-.012,.551,.066)
      for(const [y,h,d] of [[.22,.44,.17],[2.84,.12,.19],[2.97,.14,.28]])
        B(sandstone,mid,y,.084,span,h,d)
      // The Slotspladsen elevation is coursed; the court is smooth render.
      if(side<0){
        for(let i=0;i<14;i++){
          const y=3.2+i*.57,start=y<=spring?r+.45:Math.sqrt(Math.max(0,(r+.45)**2-(y-spring)**2))
          B(joint,s*(19+start)/2,y,.009,19-start,.027,.02)
        }
        B(cut,s*(r+.22),spring/2,.095,.44,spring,.21)
        B(granite,s*(r+.22),spring,.14,.69,.19,.3)
      }
      for(let i=0;i<5;i++){
        const u=s*(4.32+i*3.23)
        if(i===4){
          B(iron,u,1.25,.094,1.86,2.5,.14)
          for(const k of [-1,1]){
            B(cut,u+k*1.01,1.31,.161,.18,2.62,.31)
            B(0x413b36,u+k*.45,1.22,.179,.86,2.32,.066)
            B(granite,u+k*.57,2.93,.19,1.24,.13,.43,-k*.216)
          }
          B(cut,u,2.65,.18,2.55,.24,.46)
        }else sash(u,1.47,1.76,1.19,3)
        sash(u,6.25,1.76,3.21,8)
        for(const k of [-1,1]){
          B(cut,u+k*.99,6.25,.11,.14,3.47,.22)
          B(cut,u+k*.89,4.37,.155,.23,.32,.29)
          B(sandstone,u+k*.98,7.77,.165,.22,.46,.32)
        }
        B(joint,u,4.51,.18,2.41,.12,.42)
        B(cut,u,8.02,.16,2.27,.28,.32)
        B(sandstone,u,8.14,.18,2.48,.093,.43)
        B(granite,u,8,.204,.35,.37,.31)
        sash(u,10.65,1.74,1.26,3)
      }
    }
    if(side<0)for(let i=0;i<29;i++){
      const a=(i+.5)*P/29
      B(i===14?granite:cut,(r+.22)*Math.cos(a),spring+(r+.22)*Math.sin(a),.106,i===14?.69:.45,.292,.249,a)
    }
    sash(0,10.65,1.74,1.26,3)
    for(const [y,h,d,m] of [[11.91,.12,.27,joint],[12.04,.16,.51,sandstone],[12.18,.13,.71,lead],
      [12.59,.73,.26,copper],[13.02,.14,.46,lead]])B(m,0,y,.1,38,h,d)
    for(let i=-16;i<=16;i++)B(lead,i*1.14,12.6,.24,.027,.72,.053)
  }
  box(green,cx,13.06,cz,38,.093,12.5)
  for(let i=-21;i<=21;i++)obj(seamBox,0x3e615b,cx+i*.89,13.12,cz,.046,.054,12.42)
  for(const s of [-1,1]){
    box(granite,cx+s*11.7,13.52,cz+2,1.31,.89,1.26)
    box(lead,cx+s*11.7,14,cz+2,1.48,.12,1.42)
  }
}

{
// Prins Jørgens Gård. Pale rectangular flags with dark setts marking out the square.
const paving=new T.MeshStandardMaterial({map:paint(1024,1024,c=>{
  c.fillStyle='#938e85';c.fillRect(0,0,1024,1024)
  for(let j=0;j<20;j++)for(let i=-1;i<12;i++){
    const v=179+Math.floor(10*Math.sin(i*15+j*28))
    c.fillStyle=`rgb(${v+8},${v+4},${v-4})`
    c.fillRect((i+j%2*.5)*1024/12+1,j*51.2+1,84,50)
  }
  for(let i=0;i<50000;i++){
    c.fillStyle=i%2?'#ffffff19':'#30251819'
    c.fillRect(i*67.207%1024,i*i*1.392%1024,1.7,1.7)
  }
})})
paving.map.wrapS=paving.map.wrapT=T.RepeatWrapping
paving.map.repeat.set(3,6);paving.map.anisotropy=8
face(paving,-73.5,0,-10,38,102,0,-P/2)
const setts=surface('cobblestone_floor_01',1,22,0x897f77)
for(let x of [-89.5,-79.5,-67.5,-57.5])face(setts,x,.031,-10,.36,102,0,-P/2)
for(let z=-55;z<=40;z+=12)face(setts,-73.5,.033,z,.36,38,P/2,-P/2)
const soot=0x323331
{
// Thorvaldsens Museum. Registered to the chapel lane and the west wall of
// Prins Jørgens Gård. The five doors look across Bertel Thorvaldsens Plads (+Z).
// Commons: Thorvaldsens Museum back 01, Murfrisen mod kanalen, Facade af
// Thorvaldens Museum, Museo Thorvaldsen cortile 01, and aerial view26.
const X=-110.25,half=17.75,back=-15.5,front=49.5,wing=39,H=13.65,F=14.55
const chalk=0xeee4d0,lead=0x494848,cut=0xab9981,stone=0x776a5d
block(X,17,35.9,65.2)
block(X,front+1.55,35.5,3.1)

// One folded, opaque mesh per elevation. The painted masonry, Sonne frieze,
// glazing bars and panel mouldings share UVs. Recess each window and door;
// the returns are shaded strips of the bordering paint, not floating planes.
const wall=(x,z,yaw,w,h,pixels,draw,step=0)=>{
  const pos=[],uv=[],rgb=[],idx=[],open=[]
  const map=paint(pixels,448,c=>{
    c.setTransform(pixels/w,0,0,-448/h,pixels/2,448)
    function rect(col,u,y,a,b){c.fillStyle=col;c.fillRect(u-a/2,y,a,b)}
    function line(col,d,...v){
      c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.moveTo(v[0],v[1])
      for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
      c.stroke()
    }
    function disk(col,u,y,r){c.fillStyle=col;c.beginPath();c.arc(u,y,r,0,2*P);c.fill()}
    const ivory='#fff3db',clay='#c5813a',red='#793f35'
    rect(clay,0,0,w,h)
    function frame(u,b,t,a){
      for(const [color,d] of [[red,.35],[ivory,.27],['#c8af97',.043]]){
        line(color,d,u-a-.12,b,u-a,t-.62,u-a-.16,t-.62,u-a-.16,t,
          u+a+.16,t,u+a+.16,t-.62,u+a,t-.62,u+a+.12,b)
      }
    }
    function glass(u,b,a,height,rows=5){
      rect('#29221c',u,b,a,height)
      for(let i=0;i<5;i++)for(let j=0;j<rows;j++){
        const hue=['#384048','#414954','#30373d','#4c5051','#33383b'][Math.abs(Math.floor(9*u+i*i+j*7))%5]
        rect(hue,u+(i-2)*(a-.16)/5,b+.1+j*(height-.15)/rows,(a-.16)/5-.036,(height-.15)/rows-.04)
      }
      rect('#19161488',u,b+height-.23,a,.23)
      rect('#ac966f',u,b,a,.081)
    }
    function portal(u,court=false){
      const wood=court?'#285b3e':'#483837',a=3.12
      frame(u,1.1,11.23,2.52)
      rect('#5b482e',u,1.1,4,9.43)
      rect(clay,u,1.1,3.9,9.35)
      rect('#485538',u,1.1,3.26,8.85)
      glass(u,7.02,a,2.85)
      rect('#ced199',u,6.91,a,.16)
      rect('#25211d',u,1.1,a,5.25)
      for(const s of [-1,1]){
        const v=u+s*.733
        rect(wood,v,1.12,1.421,5.04)
        for(const [b,r] of [[1.31,2.63],[4.15,1.8]]){
          rect('#211e1a',v,b,1.02,r)
          rect(court?'#437555':'#715950',v,b+.052,.92,r-.1)
          rect(wood,v,b+.114,.8,r-.215)
          rect('#1f2525',v,b+r*.29,.52,r*.56)
          rect('#54524b',v,b+r*.55,.52,.045)
        }
      }
      open.push([u,1.1,a,8.85,.54])
    }
    function base(){
      rect('#6b6056',0,0,w,1.17)
      rect('#8c5142',0,.76,w,.48)
      rect('#555454',0,1.24,w,2.87)
      rect('#728067',0,4.11,w,.16)
      rect('#eeddbd',0,4.27,w,.045)
      for(let j=-w/2;j<w/2;j+=1.02)rect('#40372d',j,0,.026,.76)
      for(const b of [6.68,8.07,11.62,12.77])rect(ivory,0,b,w,.074)
    }
    // Painted relief figures, rowing boats on the canal and sculpture carts
    // on the palace side. Vary their stride without consuming the scene RNG.
    function frieze(u,k,canal){
      if(canal){
        line('#995534',.24,u-2.27,1.98,u-1.6,1.51,u+1.7,1.51,u+2.25,1.88)
        line('#c49057',.1,u-2,1.92,u+2,1.92)
      }else if(k%3===0){
        rect('#ae854e',u,1.94,1.87,.69)
        for(const a of [-.61,.61]){
          disk('#332c28',u+a,1.66,.35);disk('#9f7e54',u+a,1.66,.25);disk('#39322a',u+a,1.66,.08)
        }
        line('#cfc8ad',.38,u-.61,2.84,u+.18,2.91,u+.62,2.68);disk('#dfd5ba',u+.76,3.02,.24)
      }
      for(let j=-2;j<=2;j++){
        if(!canal&&k%3===0&&Math.abs(j)<2)continue
        const a=u+j*.68,b=(canal?2:1.41),t=3.1+.14*Math.sin(k*3+j),skin='#c79872'
        const coat=['#a65d3f','#c6a066','#d5c9b0','#383538','#777566'][(5+k+j)%5]
        if(!canal)for(let s of [-1,1])line('#302f30',.133,a+s*.09,2.2,a+s*.24,b)
        line(coat,.405,a,b+.54,a+.08,t-.22)
        disk(skin,a,t,.153);disk('#463529',a+.057,t+.08,.139)
        line(coat,.113,a+.04,t-.25,a-.22,t-.53,a-.44,t-.4)
        if(canal)line('#bf935f',.061,a-.25,t-.5,a+.61,1.34)
      }
    }
    function pair(u,court=false){
      if(court){
        rect('#e6d9bf',u,1.1,3.95,6.96)
        rect('#374431',u,1.1,2.58,6.33)
        for(const s of [-1,1]){
          rect('#365344',u+s*.6,1.1,1.15,4.78)
          rect('#1f2c2a',u+s*.6,2.14,.76,2.98)
        }
        glass(u,6,2.58,1.43,3)
        open.push([u,1.1,2.58,6.33,.25])
      }else{
        rect('#211f20',u,.13,1.83,.52)
        for(let j=-7;j<=7;j++)rect('#544e45',u+j*.112,.13,.033,.52)
        rect(clay,u,4.29,3.36,3.65)
        frame(u,1.23,7.91,1.57)
        rect('#6b6660',u,4.26,2.06,.53)
        glass(u,4.78,2.06,2.48)
        open.push([u,4.78,2.06,2.48,.24])
      }
      rect(clay,u,8.45,3.17,4.21)
      frame(u,8.36,12.54,1.52)
      glass(u,9.36,1.94,2.31)
      open.push([u,9.36,1.94,2.31,.24])
    }
    function crown(u,width){
      rect('#ac6a36',u,11.48,width,2.57)
      for(let i=-width/2+.63;i<width/2;i+=1.58)disk(ivory,u+i,12.74,.146)
      rect('#56463f',u,13.07,width,.42)
      for(let i=-width/2+.12;i<width/2;i+=.3)rect(ivory,u+i,13.11,.19,.32)
      rect('#7e4f3d',u,14.06,width,.28)
      for(let i=-width/2+.18;i<width/2;i+=.58)disk('#b8a382',u+i,14.2,.113)
    }
    draw({rect,line,disk,frame,glass,portal,base,frieze,pair,crown,open,ivory,clay})
  })
  map.anisotropy=8
  function quad(a,b,c,d,shade=1){
    const i=pos.length/3
    for(const [u,y,v] of [a,b,c,d]){
      pos.push(u,y,v);uv.push(.5+u/w,y/h);rgb.push(shade,shade,shade)
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function flat(l,r,b,t,d=0){
    if(r>l&&t>b)quad([l,b,d],[r,b,d],[r,t,d],[l,t,d])
  }
  // Divide into horizontal courses, cutting out only the openings they meet.
  const ys=[...new Set([0,h,...(step?[H]:[]),...open.flatMap(([,b,,r])=>[b,b+r])])].sort((a,b)=>a-b)
  open.sort((a,b)=>a[0]-b[0])
  for(let i=1;i<ys.length;i++){
    const b=ys[i-1],t=ys[i];let l=-w/2
    if(step&&b>=H){flat(step>0?-w/2:22,step>0?-22:w/2,b,t);continue}
    for(const [u,y,a,r] of open)if(b>=y&&t<=y+r){flat(l,u-a/2,b,t);l=u+a/2}
    flat(l,w/2,b,t)
  }
  for(const [u,b,a,r,d] of open){
    const l=u-a/2,f=u+a/2,t=b+r
    flat(l,f,b,t,-d)
    quad([l,b,0],[l,b,-d],[l,t,-d],[l,t,0],.52)
    quad([f,b,-d],[f,b,0],[f,t,0],[f,t,-d],.52)
    quad([l,b,0],[f,b,0],[f,b,-d],[l,b,-d],1.2)
    quad([l,t,-d],[f,t,-d],[f,t,0],[l,t,0],.32)
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  for(const [attr,v,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(attr,new T.Float32BufferAttribute(v,n))
  geo.computeVertexNormals()
  const finish=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88})
  function put(x,z,t){obj(geo,finish,x,0,z,1,1,1,t)}
  put(x,z,yaw)
  return put
}

const pitch=4.78,first=back+3.46
for(const s of [-1,1]){
  const x=X+s*half
  wall(x,17,s*P/2,65,F,2048,({base,frieze,pair,rect,crown,ivory,clay})=>{
    base()
    for(let i=0;i<11;i++){
      const u=s*(17-first-i*pitch)
      frieze(u,i,s<0);pair(u)
    }
    for(const u of [24.9,29.3])frieze(-s*u,1,true)
    for(let i=0;i<2;i++)rect(clay,-s*(22.68+i*9.15),1.2,1.26,12.13)
    for(let i=0;i<=6;i++)rect(ivory,-s*(23.3+i*1.315),4.34,.04,7.19)
    crown(-s*27.25,10.5)
  },s)
  for(const z of [back+.09,first+5.5*pitch,wing-.18])box(lead,x+s*.087,6.53,z,.18,13.06,.17)
  for(let i=0;i<11;i++)for(const y of [4.78,9.36])box(cut,x+s*.063,y,first+i*pitch,.22,.11,2.19)
  for(const [y,h,d,m] of [[8.14,.12,.19,chalk],[8.29,.16,.29,cut],[12.92,.17,.37,cut],[13.17,.23,.56,stone],[13.46,.38,.9,lead]]){
    box(m,x,y,(back+wing)/2,d,h,wing-back)
  }
}
wall(X,back,P,35.5,H,1024,({base,rect,ivory,frieze,glass,frame,open})=>{
  base()
  for(let j=-3;j<=3;j++)frieze(j*4.8,j+3,false)
  for(let j=-8;j<=8;j++)rect(ivory,j*2.08,8.18,.047,4.54)
  for(const u of [-9.55,9.55]){
    frame(u,1,7.96,1.61);glass(u,4.34,2.09,2.98)
    open.push([u,4.34,2.09,2.98,.24])
  }
  frame(0,1,9.74,2.25)
  rect('#4d4942',0,.56,3.59,8.56)
  for(let i=0;i<21;i++)rect('#302e2c',0,5.18+i*.16,3.26,.092)
  open.push([0,.56,3.59,8.56,.31])
})
for(const [y,h,d,m] of [[12.92,.17,.37,cut],[13.17,.23,.56,stone],[13.46,.38,.9,lead]])box(m,X,y,back,35.5+d,h,d)

wall(X,front,0,35.5,F,1024,({portal,crown})=>{
  for(let i=-2;i<=2;i++)portal(i*6.37)
  crown(0,35.5)
})
for(let i=0;i<6;i++)box(stone,X,.093*(i+1),front+1.5-i*.218,35.5-i*.63,.186*(i+1),3.1-i*.436)
for(let i=-2;i<=2;i++){
  const u=X+i*6.37
  box(chalk,u,11.29,front+.075,5.77,.16,.23)
  box(cut,u,6.94,front-.19,3.13,.14,.56)
}
for(const s of [-1,1]){
  box(0xc1803c,X+s*16.98,6.32,front+.046,1.49,10.8,.24)
  for(const [y,h] of [[.84,.54],[1.27,.28],[11.28,.6]])box(cut,X+s*16.98,y,front+.15,1.71,h,.49)
}
for(const [y,h,d,m] of [[11.7,.15,.23,cut],[13.03,.092,.35,chalk],[13.56,.19,.5,stone],[13.84,.31,.81,cut],[14.43,.24,1.05,lead]]){
  box(m,X,y,front,35.5+d,h,d)
  for(const s of [-1,1])box(m,X+s*half,y,(front+wing)/2,d,h,front-wing)
}

// Internal galleries, green end doors, paved court and Thorvaldsen's ivy grave.
const again=wall(X-7.25,17.25,P/2,32.5,H,896,({pair,rect})=>{
  rect('#937960',0,0,32.5,8.32)
  for(let j=-3;j<=3;j++)pair(j*4.61,true)
})
again(X+7.25,17.25,-P/2)
const endWall=wall(X,1,0,14.5,H,448,({rect,portal,line})=>{
  rect('#ae9678',0,0,14.5,7.56)
  for(const s of [-1,1]){
    const u=s*5.22
    line('#808453',.19,u,1,u+.42,7,u,10.6)
    for(let j=-4;j<=4;j++)line('#919452',.116,u,10.6,u+j*.29,11.39-j*j*.091,u+j*.47,12.15-j*j*.18)
  }
  portal(0,true)
})
endWall(X,33.5,P)
box(cut,X,.55,17.25,14.52,1.1,32.52)
box(stone,X,1.11,17.25,4.4,.052,32.49)
box(lead,X,1.21,17.25,2.3,.19,4.35)
box(0x536132,X,1.4,17.25,2.06,.26,4.1)
for(const s of [-1,1]){
  for(const y of [8.21,13.48])box(cut,X+s*7.25,y,17.25,.42,.25,32.5)
  box(lead,X,13.52,17.25+s*16.25,14.5,.26,.45)
}

// Two pitched rings meet on a closed ridge, with no overlapping hip faces.
// The front hall steps above the two long galleries. Fold lines are mipmapped.
const seam=paint(192,192,c=>{
  for(let i=0;i<6;i++){
    c.fillStyle=['#57575a','#5d5c5b','#555457'][i%3];c.fillRect(i*32,0,32,192)
    c.fillStyle='#353536';c.fillRect(i*32,0,2,192)
    c.fillStyle='#818080';c.fillRect(i*32+2,0,1.3,192)
    c.fillStyle='#414143';c.fillRect(i*32,40+i%2*92,32,1.4)
  }
})
seam.wrapS=seam.wrapT=T.RepeatWrapping;seam.anisotropy=8
const sheet=new T.MeshStandardMaterial({map:seam,roughness:.72})
const pos=[],uv=[],index=[]
const ring=(w,y,a,b)=>[[-w,y,a],[-w,y,b],[w,y,b],[w,y,a]]
const outside=ring(half,H,back,front),crest=ring(12.5,15.6,-7.25,44.25),inside=ring(7.25,H,1,33.5)
for(const [a,b] of [[outside,crest],[crest,inside]])for(let j=0;j<4;j++){
  const k=(j+1)%4,v=pos.length/3
  for(const p of [a[j],a[k],b[k],b[j]]){
    pos.push(...p);uv.push(p[j%2?0:2]/4,p[j%2?2:0]/4)
  }
  index.push(v,v+1,v+2,v,v+2,v+3)
}
const g=new T.BufferGeometry()
g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
obj(g,sheet,X,0,0,1,1,1)
box(lead,X,14.07,front-1.33,35.42,.94,2.58)
for(const s of [-1,1]){
  box(lead,X+s*16.43,14.07,42.92,2.57,.94,7.84)
  for(const z of [-2,7,16,25,34]){
    box(cut,X+s*14.37,15.22,z,.45,.91,.51)
    box(lead,X+s*14.37,15.71,z,.58,.12,.65)
  }
}

// Bissen's winged Victory and four horses. Reuse two low-poly primitives.
const verdigris=0x508078,body=new T.SphereGeometry(1,7,5),limb=new T.CylinderGeometry(.76,1,1,6)
box(stone,X,14.93,47.48,6.85,.88,3.98)
box(cut,X,15.61,47.47,4.62,.65,3.74)
box(lead,X,15.98,47.47,4.83,.12,3.86)
const mass=(u,y,v,a,b,c,p=0,q=0)=>obj(body,verdigris,X+u,16.04+y,47.47+v,a,b,c,0,p,q)
const bar=(u,y,v,x,h,z,r)=>{
  const axis=new T.Vector3(x-u,h-y,z-v),len=axis.length()
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()),'YXZ')
  obj(limb,verdigris,X+(u+x)/2,16.04+(y+h)/2,47.47+(v+z)/2,r,len,r,e.y,e.x,e.z)
}
for(const u of [-1.57,-.52,.52,1.57]){
  const v=Math.abs(u)>1?-.22:.07
  mass(u,.93,v,.32,.38,.77,-.22)
  mass(u,1.4,v+.57,.24,.58,.26,.35)
  mass(u,1.73,v+.91,.17,.19,.38,.53)
  for(const s of [-1,1]){
    const a=u+s*.17
    bar(a,.9,v-.4,a,.03,v-.63+s*.13,.09)
    bar(a,.94,v+.47,a,.74+s*.14,v+1,.091)
    bar(a,.74+s*.14,v+1,a,.32+s*.13,v+1.12,.063)
    mass(u+s*.11,1.95,v+.78,.04,.116,.061)
  }
  bar(u,1.6,v+1.09,Math.sign(u)*.33,1.94,-.68,.02)
}
mass(0,.45,-1,.49,.42,.68)
mass(0,1.17,-1,.28,.96,.29)
mass(0,2.24,-1,.155,.224,.168)
for(const s of [-1,1]){
  bar(s*.21,1.83,-1,s*.33,1.94,-.68,.08)
  mass(s*.54,1.89,-1.15,.66,.23,.1,0,s*.58)
  mass(s*.45,1.74,-1.17,.54,.17,.09,0,s*.8)
}
}
// South end (views 0 and 7). The three-bay gallery meets the existing
// riding-ground loggia end to end at z=41, without covering its roof.
const plaster=0xd4cbbd,port=-73.5
box(plaster,-60.25,6.43,30,11.5,12.86,22)
box(plaster,port,6.7,28.5,15,13.4,25)
block(-60.25,30,11.5,22.4);block(port,28.5,15,25.4)
for(const [x,z,w] of [[-60.25,19,11.5],[port,16,15]]){
  for(const [y,h,m,d] of [[1.38,2.76,sandstone,.22],[2.83,.21,granite,.52],[11.68,.19,mould,.46],[11.88,.21,granite,.7],[12.48,1,copper,.35],[13.03,.15,soot,.6]])
    box(m,x,y,z,w,h,d)
  box(soot,x,x===port?13.5:13,(z+41)/2,w,.25,41-z)
}
for(const x of [-64,-60.25,-56.5]){
  for(let [y,h,w] of [[1.42,1.12,1.86],[6.26,3.68,2.14],[10.44,1.94,1.82]]){
    box(mould,x,y,18.86,w+.4,h+.35,.25)
    box(panes[0],x,y,18.7,w,h,.14)
    for(let j=-2;j<=2;j++)box(chalk,x+j*w/4,y,18.6,j%2?.04:.09,h,.1)
    const n=Math.round(h/.47)
    for(let j=0;j<=n;j++)box(chalk,x,y-h/2+j*h/n,18.59,w,j===0||j===n?.09:.048,.11)
    for(let s of [-1,1])box(granite,x,y+s*(h/2+.12),18.62,w+.55,.18,.55)
    if(y===6.26)box(sandstone,x,8.48,18.54,3.02,.18,.69)
  }
}
// Continue the gallery around the corner into the lane beside the museum.
for(const [y,h,m,d] of [[1.38,2.76,sandstone,.22],[2.83,.21,granite,.52],[11.68,.19,mould,.46],[11.88,.21,granite,.7],[12.48,1,copper,.35],[13.03,.15,soot,.6]])
  box(m,-81,y,28.5,d,h,25)
for(let i=0;i<6;i++)for(const [y,h] of [[1.42,1.12],[6.26,3.68],[10.44,1.94]]){
  const z=16+(i+.5)*25/6
  box(mould,-81.13,y,z,.29,h+.24,2.16)
  box(panes[i%3],-81.31,y,z,.1,h,1.85)
  for(let k=-2;k<=2;k++)box(chalk,-81.39,y,z+k*.46,.075,h,k%2?.033:.076)
  const n=Math.round(h/.47)
  for(let j=0;j<=n;j++)box(chalk,-81.39,y-h/2+h*j/n,z,.076,.05,1.88)
  box(granite,-81.28,y-h/2-.08,z,.54,.16,2.34)
}
// Fourteen treads and a level landing at the door.
for(let i=0;i<14;i++){
  const depth=5.25-i*.29,h=.178*(i+1)
  box(mould,port,h/2,16-depth/2,14.4-i*.38,h,depth)
}
block(port,13.375,14.4,5.25)
box(soot,port,5.72,15.73,4.55,6.48,.46)
for(let s of [-1,1]){
  const x=port+s*1.07
  box(0x413730,x,5.64,15.43,2.08,6.29,.19)
  for(let j=0;j<3;j++)for(let k of [-1,1]){
    box(0x261f1e,x+k*.47,3.56+j*2.08,15.322,.85,1.83,.065)
    box(0x39312b,x+k*.47,3.56+j*2.08,15.266,.68,1.64,.075)
  }
  orb(gold,port+s*.23,3.72,15.11,.066,.089,.092)
  for(let offset of [2.91,5.51]){
    const a=port+s*offset
    box(sandstone,a,1.62,15.22,1.43,3.24,1.55)
    cyl(sandstone,a,6.99,15.21,.52,7.42,.43)
    for(let [y,r,h] of [[3.26,.71,.18],[3.46,.63,.21],[10.49,.55,.19],[10.72,.69,.34]])
      cyl(granite,a,y,15.21,r,h)
    box(granite,a,11,15.2,1.55,.26,1.52)
    for(let k of [-1,1])obj(scroll,sandstone,a+k*.51,10.71,14.56,1.68,1.68,2)
  }
  obj(scroll,mould,port+s*4.23,9.81,15.74,3.5,3.5,1.8)
  obj(masks[1],maskStone,port+s*4.23,9.81,15.61,1,1,1,P)
}
obj(new T.CircleGeometry(2.14,36,0,P),panes[1],port,8.79,15.4,1,1,1,P)
for(let i=0;i<=10;i++){
  const a=i*P/10
  box(soot,port+1.06*Math.cos(a),8.79+1.06*Math.sin(a),15.32,2.14,.074,.094,0,0,a)
}
for(let r of [.86,2.15])obj(archRing,soot,port,8.79,15.28,r,r,r)
for(let [y,w,h] of [[8.81,4.88,.19],[11.22,12.64,.28],[11.57,13.06,.36],[11.88,13.48,.2]])
  box(granite,port,y,15.05,w,h,1.95)
const pediment=new T.Shape()
pediment.moveTo(-6.7,0);pediment.lineTo(0,1.77);pediment.lineTo(6.7,0)
obj(new T.ExtrudeGeometry(pediment,{depth:2,bevelEnabled:false}),sandstone,port,11.94,14.1,1,1,1)
for(let s of [-1,1])box(granite,port+s*3.35,12.9,14.92,7.08,.24,2.33,0,0,-s*.258)
// Freestanding bronze figures along the palace. Local forward is west.
const patina=new T.MeshStandardMaterial({color:0x48796e,roughness:.65,metalness:.27})
const aged=new T.MeshStandardMaterial({color:0x314d47,roughness:.62,metalness:.35})
const shaft=new T.CylinderGeometry(1,1,1,10)
function rod(m,a,b,r){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),length=v.length()
  const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),'YXZ')
  obj(shaft,m,...a.map((n,i)=>(n+b[i])/2),r,length,r,e.y,e.x,e.z)
}
for(let s of [-1,1])for(let i=0;i<3;i++){
  const x=i===0?-59:-57.9,z=entryZ+s*(6.4+11*i),m=i===2?aged:patina
  block(x,z,2.14,2.14);shadow(x,z,5,5,.048)
  for(let [y,h,w,c] of [[.23,.42,2.14,granite],[.5,.12,2,mould],[1.33,1.56,1.83,sandstone],[2.18,.16,2,granite],[2.33,.16,1.73,aged]])
    box(c,x,y,z,w,h,w)
  box(iron,x-1.08,.24,z,.038,.15,.46)
  const pt=(u,y,v)=>[x-v,y+2.42,z+u]
  const limb=(a,b,r,c=m)=>rod(c,pt(...a),pt(...b),r)
  const mass=(u,y,v,w,h,d,c=m,tilt=0)=>orb(c,...pt(u,y,v),d,h,w,0,tilt)
  mass(0,.01,0,.81,.105,.76)
  for(let k of [-1,1]){
    const f=k*s*.22
    mass(k*.265,.17,f+.08,.17,.13,.33)
    limb([k*.265,.19,f],[k*.21,1,f+.095],.148)
    mass(k*.21,1.02,f+.095,.174,.21,.17)
    limb([k*.21,1,f+.095],[k*.18,1.78,0],.198)
    mass(k*.44,2.56,0,.21,.22,.29)
    const elbow=[k*.64,2.07,k===s?.11:-.12],hand=k===s?[k*.29,2.15+i*.19,.39]:[k*.6,1.56,.21]
    limb([k*.45,2.59,0],elbow,.164);limb(elbow,hand,.125)
    mass(...elbow,.16,.17,.16);mass(...hand,.113,.171,.12)
  }
  cyl(m,x,1.58+2.42,z,i===1?.59:.51,.75,.39)
  mass(0,2.29,0,.48,.66,.33)
  mass(0,2.52,0,.567,.32,.328)
  mass(0,1.98,0,.441,.08,.329,aged)
  limb([0,2.63,0],[0,3.04,.024],.173)
  mass(0,3.15,.048,.224,.316,.242)
  mass(0,3.29,-.016,.246,.22,.259)
  mass(.035*s,3.14,.284,.045,.081,.072)
  mass(.026*s,3.009,.231,.117,.086,.07)
  for(let k of [-1,1]){
    mass(k*.093,3.188,.264,.063,.021,.023,aged)
    mass(k*.217,3.119,.008,.047,.077,.058)
    for(let n=0;n<5;n++)mass(k*(.21+.027*Math.sin(n)),3.31-.098*n,-.09,.081,.113,.109)
  }
  // Folded mantle, sash and clasps
  for(let j=-4;j<=4;j++){
    const u=j*.117
    limb([u,2.59,-.121],[u*1.35+s*.146,.19+.12*Math.cos(j),-.37-.083*Math.cos(3*j)],.123)
  }
  limb([s*.41,2.72,.17],[-s*.34,1.94,.26],.083,aged)
  mass(s*.4,2.69,.245,.097,.097,.044)
  if(i===0){
    cyl(aged,x,5.78,z,.259,.105)
    for(let j=0;j<8;j++)mass(.228*Math.cos(j*P/4),3.459,.228*Math.sin(j*P/4),.042,.089,.043)
  }
}
const glass=new T.MeshStandardMaterial({color:0xddd8bc,emissive:0x413c2c,roughness:.24})
function lantern(x,y,z){
  cyl(iron,x,y,z,.17,.15,.235,6)
  cyl(glass,x,y+.38,z,.18,.61,.318,6)
  for(let j=0;j<6;j++){
    const a=j*P/3,pt=(r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
    rod(iron,pt(.2,.06),pt(.337,.71),.022)
  }
  cyl(iron,x,y+.73,z,.385,.082,.39,6)
  cyl(green,x,y+.9,z,.381,.27,.078,6)
  orb(iron,x,y+1.09,z,.066,.104,.066)
}
for(const [x,z] of [[-84,-57],[-63,-57],[-87.6,-44],[-87.6,-27],[-87.6,-8],[-87.6,9],[-87.6,26]]){
  block(x,z,.67,.67);shadow(x,z,2,2,.047)
  square(mould,x,.59,z,.73,1.15,.59)
  cyl(iron,x,2.38,z,.104,2.55,.058)
  for(let y of [1.21,1.34,3.42])cyl(iron,x,y,z,.155,.095,.134)
  lantern(x,3.62,z)
}
for(let s of [-1,1]){
  const x=port+s*4.19
  for(let k of [-1,1])for(let j of [-1,1])
    rod(iron,[x+k*.28,2.53,14.94+j*.28],[x-k*.17,5.04,14.94-j*.17],.038)
  lantern(x,5.04,14.94)
}
for(let j=0;j<4;j++){
  const x=-90.7+j*2.39
  cyl(mould,x,.42,39.5,.19,.81,.152)
  block(x,39.5,.4,.4)
}
}

}
}
