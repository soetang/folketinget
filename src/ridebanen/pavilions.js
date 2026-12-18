import {pavilions,gateRadius} from './pavilion-plan.js'
import * as T from 'three'
import {finishSurface,passageLight} from '../exterior/vaults.js'

const P=Math.PI

// Shared open vaults, extending from court to bridge side.
function arch(w,r,h,top){
  const g=new T.Shape()
  g.moveTo(-w/2,h);g.lineTo(-r,h);g.absarc(0,h,r,P,0,true)
  g.lineTo(w/2,h);g.lineTo(w/2,top);g.lineTo(-w/2,top);g.closePath()
  return new T.ExtrudeGeometry(g,{depth:1,bevelEnabled:false,curveSegments:12})
}

function pavilionSculpture(ashMaps){
  // B-6,9,43: one summit, centred over the surveyed gate footprint.
  // B-44..48: carved stone cipher and figures, gold only on the regalia.
  const crestOffset=0, bench=2.94
  const carved=new T.MeshStandardMaterial({map:ashMaps[2],color:0xaba595,vertexColors:true,roughness:.94})
  const gilding=new T.MeshStandardMaterial({color:0xffbc38,metalness:.49,roughness:.29,vertexColors:true})
  // Bake the small reliefs together once, retaining normals and undercut tones.
  const bead=new T.SphereGeometry(1,8,6)
  function carving(draw){
    const xyz=[],rgb=[],uv=[],indices=[],normals=[],p=new T.Vector3(),n=new T.Vector3()
    function add(g,tone,x,y,z,w=1,h=1,d=1,a=0){
      const base=xyz.length/3,cs=Math.cos(a),sn=Math.sin(a)
      for(let i=0;i<g.attributes.position.count;i++){
        p.fromBufferAttribute(g.attributes.position,i)
        n.fromBufferAttribute(g.attributes.normal,i)
        n.set(n.x/w,n.y/h,n.z/d).normalize()
        const u=x+cs*p.x*w-sn*p.y*h,v=y+sn*p.x*w+cs*p.y*h,l=z+p.z*d
        xyz.push(u,v,l)
        normals.push(cs*n.x-sn*n.y,sn*n.x+cs*n.y,n.z)
        uv.push((u+.42*l)*.33,(v+.31*l)*.33)
        const t=tone*(.83+.17*(sn*n.x+cs*n.y))
        rgb.push(t,t,t)
      }
      for(let i of g.index.array)indices.push(i+base)
    }
    const oval=(...args)=>add(bead,...args)
    const stroke=(tone,r,pts,segments=pts.length*2)=>{
      const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
      add(new T.TubeGeometry(path,segments,r,6,false),tone,0,0,0)
    }
    draw(oval,stroke,add)
    const g=new T.BufferGeometry()
    g.setIndex(indices)
    for(const [key,data,size] of [['position',xyz,3],['normal',normals,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,size))
    return g
  }
  // A continuous cove with a longer court slope. Each corner rib follows
  // the actual loft, rather than a straight diagonal between its endpoints.
  function eave(t,q,f){
    const k=(1-t)**3*.82+.18*(1-t)
    return [q*(2.33+2.56*k),bench*t,f*(1.46+(5.48-f*crestOffset)*k)]
  }
  function flowerChain(oval,stroke,f){
    const chain=[]
    for(let i=-4;i<=4;i++){
      const t=.77+.21*(i/4)**2,[,y,z]=eave(t,1,f),x=.37*i
      chain.push([x,y,z])
      for(let j=0;j<6;j++){
        const a=j*P/3,r=i===0?.19:.121
        oval(1.03,x-r*Math.sin(a),y+r*Math.cos(a),z+f*.15,r*.56,r,r*.79,a)
      }
      oval(.61,x,y,z+f*.23,.103,.106,.11)
    }
    stroke(.51,.153,chain)
  }
  const plinth=carving((oval,stroke,add)=>{
    const body=new T.BoxGeometry(1,1,1,1,24,1),p=body.attributes.position
    for(let i=0;i<p.count;i++)p.setXYZ(i,...eave(p.getY(i)+.5,Math.sign(p.getX(i)),Math.sign(p.getZ(i))))
    body.computeVertexNormals()
    add(body,.88,0,0,0)
    for(const f of [-1,1]){
      for(const t of [.22,.48,.75])stroke(.65,.012,[eave(t,-1,f),eave(t,1,f)],1)
      flowerChain(oval,stroke,f)
    }
    for(const f of [-1,1])for(const q of [-1,1]){
      const edge=Array.from({length:17},(_,j)=>eave(j/16,q,f))
      stroke(.55,.15,edge,20)
      const border=edge.slice(0,14).map(([u,y,v])=>[u-q*.44,y,v+f*.02])
      border.push([q*1.21,border[13][1],border[13][2]])
      stroke(1.16,.04,border,24)
      for(const [t,s] of [[.12,.17],[.18,.24],[.26,.32],[.36,.42],[.5,.51],[.67,.58]]){
        const [u,y,v]=eave(t,q,f)
        const leaf=(b,h,l)=>[u+q*b*s,y+h*s,v+f*l*s]
        const curl=[leaf(-.25,.04,0),leaf(.15,.43,.14),leaf(.23,1,.32),leaf(.66,1.34,.46),leaf(.97,1.19,.53)]
        stroke(.86,s*.235,curl)
        stroke(1.31,s*.08,curl.map(([x,h,z])=>[x,h,z+f*s*.21]))
        oval(1.02,...leaf(.34,.96,.29),s*.32,s*.55,s*.3,-q*.43)
      }
    }
    // Paired side swags on the returns.
    for(const q of [-1,1]){
      const points=[]
      for(let i=-6;i<=6;i++){
        const t=.64+.3*(i/6)**2,[u,y]=eave(t,q,1)
        points.push([u,y,i*.24])
        oval(.85,u,y,i*.24,.15,.23,.17,i*.13)
      }
      stroke(.53,.13,points)
    }
  })
  const crest=carving((oval,stroke,add)=>{
    // Central block rises from behind the scrolls to the cushion.
    const g=new T.BoxGeometry(1,1,1,1,16,1),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const t=p.getY(i)+.5
      p.setXYZ(i,p.getX(i)*(2.84-1.42*t**4),bench+3.19*t,p.getZ(i)*(2.64-1.49*t**4))
    }
    g.computeVertexNormals()
    add(g,.71,0,0,0)
    const step=new T.BoxGeometry()
    add(step,.83,0,2.96,0,4.7,.24,3.47)
    add(step,1.1,0,3.1,0,4.53,.1,3.39)
    oval(.59,0,6.03,0,.91,.21,.85)
    oval(1.1,0,6.2,0,.8,.18,.77)
  })

  // Face coordinates: outwards is +Z, heights are above the coping.
  function tableau(reaching,helmet=false){
    return carving((oval,stroke)=>{
      oval(.46,0,4.52,1.31,1.38,1.54,.25)
      oval(1,0,4.52,1.44,1.24,1.39,.24)
      for(const q of [-1,1]){
        const line=(tone,r,...pts)=>stroke(tone,r,pts.map(([b,y,v])=>[q*b,y,v]))
        const form=(tone,b,y,v,w,h,d,a=0)=>oval(tone,q*b,y,v,w,h,d,q*a)
        carveCipher(line)
        const reach=reaching&&q<0,crossed=!reaching&&!helmet&&q<0,armed=helmet&&q<0
        carveFigure(line,form,{reach,crossed,armed},!reaching&&!helmet)
      }
      oval(.9,0,5.83,1.42,.39,.2,.26)
      oval(.91,0,3.13,1.63,.88,.15,.24)
      for(let i=-2;i<=2;i++)oval(1.11,i*.104,5.71,1.61,.079,.185,.082,-i*.25)
    })
  }
  const groups=[tableau(false),tableau(true),tableau(false,true)]
  const standard=carving((oval,stroke)=>{
    stroke(.84,.024,[[-2.56,2.61,1.67],[-2.98,6.6,1.67]],1)
    oval(1.1,-2.98,6.6,1.67,.069,.211,.059,.105)
  })
  const regalia=carving((oval,stroke,add)=>{
    const band=new T.TorusGeometry(1,.085,6,32).rotateX(P/2)
    for(const [h,r] of [[6.36,.51],[6.51,.57],[6.61,.59]])add(band,1,0,h,0,r,.71,r)
    for(let j=0;j<8;j++){
      const a=P*j/4,radial=(r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
      const bow=[[.55,6.49],[.705,6.88],[.61,7.04],[.32,7.09],[0,7.24]]
      stroke(1.14,.063,bow.map(([r,y])=>radial(r,y)),12)
      for(const [r,h] of bow.slice(1,4))oval(1.44,...radial(r,h),.085,.087,.085)
      oval(.83,...radial(.59,6.66),.102,.164,.102)
      oval(1.24,...radial(.59,6.85),.072,.081,.072)
    }
    oval(1.15,0,7.32,0,.158,.155,.158)
    const cross=new T.BoxGeometry()
    add(cross,1.21,0,7.56,0,.052,.32,.052)
    add(cross,1.21,0,7.613,0,.224,.051,.056)
  })
  return {crestOffset,carved,gilding,plinth,crest,groups,standard,regalia}
}

function carveCipher(line){
  line(1.12,.13,[.06,3.06,1.64],[.83,3.29,1.62],[1.24,3.98,1.56],
    [1.13,4.56,1.57],[1.23,5.25,1.48],[.96,5.4,1.55],[.87,5.2,1.64])
  line(.93,.09,[1.09,5.33,1.49],[.67,5.56,1.47],[.38,5.91,1.21],[0,5.98,1.14])
  // Interlaced, raised stone Cs over a recessed shadow line.
  const cypher=[[.52,5.03],[.72,5.12],[.4,5.21],[-.09,4.93],[-.23,4.34],
    [.08,3.95],[.58,3.98],[.81,4.35],[.64,4.73],[.39,4.69],[.36,4.44]]
  for(const [tone,r,z] of [[.49,.051,1.671],[1.18,.042,1.707]])
    line(tone,r,...cypher.map(([b,y])=>[b,y,z-.063*(b*b+(y-4.52)**2)]))
  line(1.17,.04,[.41,5.18,1.62],[.25,4.74,1.72],[.29,4.32,1.72],[.51,4.08,1.67])
  line(.88,.105,[.78,3.49,1.76],[1.01,3.58,1.81],[.96,3.92,1.76],[1.23,4.13,1.64])
  line(1.1,.08,[.05,3.13,1.75],[.56,3.15,1.68],[.54,3.36,1.72],[.31,3.3,1.79])
}

// Each figure sits on a stone return. Model bent limbs as connected
// sweeps so the wrists and ankles read against the open sky.
function carveFigure(line,form,pose,withPedestal){
  const {reach,crossed}=pose
  form(.56,1.85,3.26,.94,.62,.48,.62)
  form(.73,1.86,3.42,1.45,.53,.42,.37)
  form(.82,1.85,3.79,1.14,.55,.44,.55)
  form(.96,1.86,4.43,1.12,.415,.73,.37,reach?-.22:.1)
  form(1.09,1.88,4.81,1.14,.53,.36,.38)
  for(const k of [-1,1])form(.99,1.86+k*.21,4.76,1.42,.235,.174,.111,-k*.12)
  carveHead(form,pose)
  if(withPedestal){
    form(.78,2.34,3.52,1.36,.209,.58,.25)
    form(1.08,2.34,3.9,1.36,.245,.101,.31)
  }
  for(const k of [-1,1]){
    carveLeg(line,form,crossed,k)
    carveArm(line,form,pose,k)
  }
  for(let i=-2;i<=2;i++)line(i%2?.63:1.08,.071,
    [1.87+i*.16,4.16,1.4],[1.82+i*.16,4.04,1.82],[1.84+i*.115,3.68+.043*i*i,1.99],
    [1.8+i*.074,(crossed?3.6:3.17)+.058*i*i,1.93])
}

function carveHead(form,{reach,crossed,armed}){
  form(.78,1.86,5.18,1.13,.185,.31,.2)
  form(.65,1.85,5.6,1.09,.312,.36,.31)
  form(1.12,1.85,5.52,1.26,.246,.31,.215,.1)
  form(1.16,1.83,5.5,1.46,.05,.101,.063)
  for(const k of [-1,1]){
    form(.38,1.83+k*.097,5.56,1.454,.059,.028,.021)
    form(1.12,1.83+k*.101,5.61,1.441,.086,.036,.034,k*.1)
  }
  form(.47,1.83,5.39,1.458,.082,.021,.022)
  if(armed){
    form(1.04,1.85,5.75,1.16,.321,.3,.34)
    form(1.22,1.85,5.69,1.33,.35,.069,.29,-.19)
    form(.83,1.85,5.98,1.09,.085,.244,.24)
  }else{
    for(let i=-2;i<=2;i++)form(.72+i*.06,1.85+i*.119,5.79-.025*i*i,1.26,.117,.127,.148,i*.35)
    if(!reach)for(let k=-1;k<=1;k++)form(.75,1.84+k*.092,5.23,1.397,.084,crossed?.308:.15,.096,k*.15)
  }
}

function carveLeg(line,form,crossed,k){
  const knee=1.86+k*(crossed?.29:.31),foot=1.86+k*(crossed?-.27:.36)
  form(.86,1.86+k*.24,3.86,1.57,.264,.251,.53)
  form(1.09,knee,3.88,1.94,.212,.226,.237)
  const toe=2.06+(crossed?k*.19:0)
  line(1,.161,[knee,3.87,1.94],[(knee+foot)/2,3.42,toe-.08],[foot,2.95,toe])
  form(.94,foot,2.89,toe+.09,.145,.116,.266,-k*.19)
}

function carveArm(line,form,{reach,crossed,armed},k){
  const raised=reach&&k<0
  const hand=armed&&k>0?[2.78,4.7,1.67]:raised?[.97,5.18,1.68]:
    crossed&&k>0?[2.2,4.09,1.91]:[1.86+k*.53,4.07,1.72]
  line(.91,.133,[1.86+k*.38,4.82,1.16],raised?[1.23,4.91,1.68]:[1.86+k*.65,4.44,1.32],hand)
  form(1.04,...hand,.122,.157,.128)
}

// Fit each stone between the two radial joints of its 1/17 arch.
// Allow 4 mm of mortar per edge and retain the narrower outer cuts.
function voussoir(radius,w,h){
  const g=new T.BoxGeometry(),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const half=(radius+w*p.getX(i))*Math.tan(P/34)-.004
    p.setY(i,Math.sign(p.getY(i))*Math.min(.5,half/h))
  }
  g.computeVertexNormals()
  return g
}

export function buildPavilions(geometry,facades,{block}){
  const {cube,obj,box,orb,shadow,trim}=geometry
  const {ashMaps,dressedSheet,dressedBox}=facades
  // The bridge pavilions have weathered grey limestone and darker plinths.
  // B-19 and B-2: pale, lightly jointed road flanks below the cornice.
  const flank=dressedBox(dressedSheet(12,6,2/3,'flank'),0xbeb9ac)
  const lime=(color,i)=>new T.MeshStandardMaterial({color,map:ashMaps[i],roughness:.93})
  const ash=lime(0xa6a39a,0), chalk=lime(0xbdb9ac,1), buff=lime(0x918e85,2), joint=lime(0x65645f,3)
  const seam=0x36383c, bronze=0x42413b
  const {crestOffset,carved,gilding,plinth,crest,groups,standard,regalia}=pavilionSculpture(ashMaps)
  const ivory=0xf9f6ec,glass=0x30404c
  function sash(x,z){
    // Deep stepped stone reveal and six lights across two side-by-side sashes.
    for(const [m,w,h,e] of [[joint,3.1,5.12,.045],[chalk,3,5.02,.09],[buff,2.86,4.88,.12],[bronze,2.59,4.6,.14],[ivory,2.44,4.48,.16],[glass,2.24,4.28,.17]])
      box(m,x,4,z+e,w,h,e*2)
    for(let i=-2;i<=2;i++)box(ivory,x+i*.38,4,z+.37,i?.041:.145,4.35,.085)
    for(let i=-3;i<=3;i++)box(ivory,x,4+i*.54,z+.377,2.29,i===0?.14:.042,.08)
    box(chalk,x,1.47,z+.21,3.16,.13,.48)
    box(joint,x,.49,z+.13,.53,.42,.04)
  }
  // Daylight falls away behind the five open bays on either side.
  const floorTint=geometry.surface('cobblestone_floor_01',1/3.25,1/3.25,0xb7ada0)
  floorTint.vertexColors=true
  const profiles=[1.62,1.86].map(r=>[voussoir(r+.215,.46,.382),voussoir(r+.5,.105,.46)])
  // Local u follows the frontage, v points into the passage.
  function section(p,pav){
    if(pav){
      const w=2*(p.axis-p.road)
      return {x:p.side*p.axis-w/2,z:p.gate,a:0,w,n:1,d:p.rear-p.gate}
    }
    const w=Math.hypot(p.corner-p.inner,p.end-p.front)
    const a=p.side*Math.atan2(p.end-p.front,p.corner-p.inner)
    return {x:p.side>0?p.inner:-p.corner,z:p.side>0?p.end:p.front,a,w,n:5,d:4.7}
  }
  function frontage(p,pav){
    const {x,z,a,w,n,d}=section(p,pav)
    const pitch=w/n,c=Math.cos(a),s=Math.sin(a)
    const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
    const [stone,rim]=profiles[pav?1:0]
    const B=(m,u,y,v,b,h,l,t=0,g=cube)=>obj(g,m,X(u,v),y,Z(u,v),b,h,l,a,0,t)
    const O=(m,u,y,v,b,h,l,t=0)=>orb(m,X(u,v),y,Z(u,v),b,h,l,a,0,t)
    const r=pav?gateRadius:1.62,H=pav?4.36:4.2,depth=pav?d:.94
    const vault=arch(pitch,r,H,pav?7.22:6.6)
    openings()
    piers()
    const top=parapet()
    if(!pav)return canalFront()
    crown()
    pavilionSides()

    function openings(){
      for(let i=0;i<n;i++){
        const u=(i+.5)*w/n
        obj(vault,ash,X(u,0),0,Z(u,0),1,1,depth,a)
        shadow(X(u,d/2),Z(u,d/2),pitch*1.6,d+2)
        for(let f of (pav?[-1,1]:[-1]))archFace(u,f)
      }
    }
    function archFace(u,f){
      const v=f<0?0:d
      archStones(u,v,f)
      B(chalk,u,H+r+.7,v+f*.2,.59,.14,.49)
      for(let q of [-1,1]){
        const b=u+q*(r+.18)
        B(buff,b,H/2,v,.39,H,.26)
        B(chalk,b,H-.05,v,.65,.18,.55)
        if(!pav)B(joint,u+q*1.95,5.84,v,.45,.45,.16,P/4)
      }
    }
    function archStones(u,v,f){
      for(let j=0;j<17;j++){
        const t=(j+.5)*P/17,k=j===8,R=r+(k?.36:.215)
        B(k?chalk:j%3?ash:buff,u+R*Math.cos(t),H+R*Math.sin(t),v+f*(k?.14:.06),k?.8:.46,.382,k?.46:.26,t,k?cube:stone)
        const b=r+.5
        B(chalk,u+b*Math.cos(t),H+b*Math.sin(t),v+f*.115,.105,.46,.17,t,rim)
      }
    }
    function piers(){
      const pier=pav?w/2-r:pitch-2*r
      for(let i=0;i<=n;i++){
        const end=i===0||i===n,b=end&&!pav?pier/2:pier
        const u=i*w/n+(end?(i===0?1:-1)*b/2:0)
        buildPier(i,u,b)
      }
    }
    function buildPier(i,u,b){
      // Recess the end shaft to clear the return of 610202876.
      B(joint,u,H/2,depth/2,b,H,depth)
      block(X(u,depth/2),Z(u,depth/2),b+.3,depth+Math.abs(s)*b+.3)
      for(let j=0;j<8;j++)B(j%3?ash:buff,u,(j+.5)*H/8,depth/2,b+.028,H/8-.024,depth+.12)
      pierMouldings(u,i,b)
    }
    function pierMouldings(u,i,b){
      for(const [y,h,e,m] of [[.23,.46,.23,joint],[.51,.1,.29,chalk],[H-.35,.15,.15,buff],[H-.17,.13,.27,chalk],[H-.04,.12,.38,ash]]){
        // B-2: project outwards only on the two pavilions. Keep the
        // full-height lining clear between the dressed mouths.
        if(pav)B(m,u+(i?1:-1)*e/4,y,depth/2,b+e/2,h,depth+e)
        // The pavilion owns the shared corner; stop the loggia at its nosing.
        else if((x>0&&i===0)||(x<0&&i===n))B(m,u+Math.sign(x)*e/2,y,(depth-e)/2,b,h,depth+e)
        else B(m,u,y,depth/2,b+e,h,depth+e)
      }
    }
    function parapet(){
      const cap=pav?7.22:6.6
      const length=pav?d:.5
      for(const [y,h,e,m] of [[-.31,.13,.16,buff],[-.12,.24,.25,joint],[.06,.12,.43,chalk],[.17,.1,.54,ash]])
        B(m,w/2,cap+y,length/2,w+e,h,length+e)
      for(const v of pav?[0,d]:[.25]){
        B(buff,w/2,(cap+7.7)/2,v,w,7.7-cap,.5)
        B(chalk,w/2,7.64,v,w+.15,.12,.67)
        for(let j=0;j<=n;j++)B(ash,j*pitch,7.25,v,.24,.72,.56)
      }
      return 7.7
    }
    function canalFront(){
      // Seven windows continue across the quay return.
      const left=p.side>0?p.axis*2-p.road:-p.outer
      const span=p.outer-(p.axis*2-p.road),step=span/7
      canalWindows(left,step)
      for(let j=0;j<n;j++){
        const u=(j+.5)*pitch
        for(let k=-3;k<=3;k++)B(chalk,u+k*.59,6.53,-.18,.29,.19,.3)
        B(joint,u,6.28,-.11,3.54,.18,.06)
      }
      canalPiers(left,span,step)
    }
    function canalWindows(left,step){
      for(let j=0;j<7;j++){
        const X=left+(j+.5)*step
        sash(X,p.rear)
      }
    }
    function canalPiers(left,span,step){
      box(buff,left+span/2,.54,p.rear+.01,span,1.08,.14)
      box(chalk,left+span/2,1.08,p.rear+.03,span,.105,.23)
      for(let j=0;j<=7;j++){
        const X=left+j*step
        box(joint,X,3.9,p.rear+.01,1.15,5.57,.14)
        for(let k=0;k<8;k++)box(ash,X,1.46+k*.693,p.rear+.06,1.1,.653,.17)
        if(j===1||j===6){
          box(bronze,X,3.3,p.rear+.25,.117,6.6,.12)
          box(bronze,X,6.47,p.rear+.26,.61,.36,.33)
          for(let y of [1.22,3.6,5.7])box(seam,X,y,p.rear+.26,.2,.08,.2)
        }
      }
    }
    function crown(){
      B(chalk,w/2,top-.06,d/2,w+.42,.12,d+.42)
      const summit=z+d/2+crestOffset,cx=x+w/2
      // Fit the existing assembled carving to this gate's coping.
      const place=(g,m,a=0)=>obj(g,m,cx,top,summit,w/10,4.9/7.72,d/14,a)
      place(plinth,carved)
      place(crest,carved)
      place(regalia,gilding)
      if(x>0)place(standard,gilding,P)
      for(let f of [-1,1]){
        const v=f<0?0:d
        const panel=x<0?(f>0?0:1):(f>0?1:2)
        place(groups[panel],carved,f<0?P:0)
        flankPortal(v,f)
        O(ash,w/2,7.12,v+f*.38,.24,.31,.22)
      }
    }
    function flankPortal(v,f){
      for(let q of [-1,1]){
        const width=w/2-r,u=w/2+q*(r+width/2)
        block(X(u,v+f*.39),Z(u,v+f*.39),width,.78)
        B(buff,u,3.59,v+f*.23,width*.92,7.18,.64)
        B(chalk,u,3.98,v+f*.54,width*.74,5.23,.105)
        B(ash,u,3.98,v+f*.6,width*.66,5.04,.06)
        for(const [y,h,l] of [[.62,1.24,.71],[1.32,.16,.78],[6.88,.37,.75],[7.24,.35,.83],[7.57,.26,.93]])
          B(y<1?joint:ash,u,y,v+f*l/2,width,h,l)
        for(let k=0;k<4;k++)O(chalk,w/2+q*(.28+.28*k),6.95-.079*k,v+f*.31,.148,.34,.19,-q*(.32+k*.26))
      }
    }
    function pedestrianVault(){
      // Bake the loss of daylight into the two pedestrian vaults. Light falls
      // off from both open ends, beyond the range of the palace shadow map.
      const radius=1.838,lining=new T.PlaneGeometry(d,4.36,28,8)
      const tunnel=new T.MeshStandardMaterial({map:ashMaps[3],vertexColors:true,roughness:.96,side:T.DoubleSide})
      function shadePassage(g){
        finishSurface(g,(x,y,z,n,uv,i)=>{
          const v=d/2+(g===lining?-x:z)
          const sky=passageLight(v,d,radius)
          const crown=g===lining?0:Math.max(0,y/radius)
          const a=sky*(.29+.48*sky)*(1-.34*crown)
          // Five repeats along the semicircle meet the same bed on both walls.
          const course=g===lining?y/1.2:2.18/1.2+5*uv.getX(i)
          uv.setXY(i,v/2,course)
          return new T.Color(a,a*.98,a*.93)
        })
      }
      const soffit=new T.CylinderGeometry(radius,radius,d,32,28,true,0,P)
      soffit.rotateZ(P/2)
      soffit.rotateY(P/2)
      shadePassage(lining)
      shadePassage(soffit)
      obj(soffit,tunnel,x+w/2,4.36,z+d/2,1,1,1)
      for(let q of [-1,1])obj(lining,tunnel,x+w/2+q*radius,2.18,z+d/2,1,1,1,P/2)
    }
    function pavilionSides(){
      pedestrianVault()
      // Side parapets and uninterrupted barrel-vaulted pedestrian passage.
      for(let q of [-1,1]){
        B(ash,w/2+q*w/2,7.42,d/2,.34,.45,d)
        B(chalk,w/2+q*w/2,7.64,d/2,.45,.12,d)
        B(q*x<0?flank:buff,w/2+q*(w/2-.03),3.6,d/2,.12,7.2,d)
      }
      B(trim,w/2,.09,d/2,2*r,.18,d)
    }
  }

  // Local plan coordinates run out from the road on both sides.
  function slab(p,outline,lo,hi,material){
    const path=new T.Shape(outline.map(([x,z])=>new T.Vector2(p.side*x,-z)))
    const g=new T.ExtrudeGeometry(path,{depth:hi-lo,bevelEnabled:false})
    g.rotateX(-P/2)
    if(material===floorTint){
      finishSurface(g,(x,y,z)=>{
        const light=.21+.79*Math.exp(-Math.max(0,z-p.front))
        return new T.Color(light,light,light)
      })
    }
    obj(g,material,0,lo,0,1,1,1)
  }

  function run(p,[u,z],[v,t],width,y,h,m,solid=false){
    const dx=p.side*(v-u),dz=t-z,length=Math.hypot(dx,dz)
    const x=p.side*(u+v)/2,mid=(z+t)/2
    obj(cube,m,x,y,mid,length+.012,h,width,Math.atan2(-dz,dx))
    if(solid)block(x,mid,Math.abs(dx)+width*Math.abs(dz)/length,Math.abs(dz)+width*Math.abs(dx)/length)
  }

  function dressReturn(p,X,z,r,stone){
    for(let j=0;j<17;j++){
      const t=(j+.5)*P/17,b=r+(j===8?.27:.18)
      obj(j===8?cube:stone,j===8?chalk:j%3?ash:buff,X-p.side*.07,4.2+b*Math.sin(t),z-b*Math.cos(t),
        j===8?.7:.37,.388,j===8?.49:.29,P/2,0,t)
    }
  }

  function returnBays(p){
    const pitch=(p.front-p.start)/2,r=(pitch-1.6)/2
    const vault=arch(pitch,r,4.2,7.145),stone=voussoir(r+.18,.37,.388)
    // A shallow reveal leaves the west shoulder of 610202876 clear.
    const X=p.side*p.turn
    for(let i=0;i<2;i++){
      const z=p.start+(i+.5)*pitch
      obj(vault,ash,X-p.side*.06,0,z,1,1,.86,p.side*P/2)
      dressReturn(p,X,z,r,stone)
      const pier=X+p.side*.4,end=z+pitch/2
      box(ash,pier,2.1,end,.8,4.2,1.6)
      block(pier,end,1.08,2)
      for(const [y,h,w] of [[.32,.64,1.91],[.71,.15,2],[3.94,.17,1.81],[4.12,.21,2.06]])
        box(chalk,pier,y,end,w-.93,h,w)
    }
    // Ride owns the tangent pier. Continue its spring and band only.
    box(ash,X+p.side*.58,3.98,p.start,1.28,.44,1.69)
    for(const [y,h,w,m] of [[6.82,.65,1.33,ash],[7.24,.2,.77,joint],[7.54,.4,.5,buff],[7.875,.27,.68,chalk]])
      box(m,X+p.side*.25,y,(p.start+p.front)/2,w,h,p.front-p.start)
  }

  function loggia(p){
    const {corner,front,inner,end,back,landing,hip}=p
    const lip=Math.abs(p.exit[0])-.5
    const edge=[[p.turn,landing],[back,landing],[p.wall,hip[1][1]],hip[1],hip[0]]
    slab(p,[...edge,[lip,hip[0][1]],[lip,end],[inner,end],[corner,front]],0,.18,floorTint)
    slab(p,[...edge,[inner,hip[0][1]],[inner,end],[corner,front]],6.29,6.6,buff)
    const a=hip[0],b=hip[1]
    block(p.side*(a[0]+p.wall)/2,Math.min(a[1],b[1])+.24,p.wall-a[0],.48)
    for(let j=0;j<5;j++){
      const t=(j+.5)/5
      const x=p.side*(a[0]+t*(b[0]-a[0])),z=a[1]+t*(b[1]-a[1])
      box(joint,x,3.4,z-.04,2.88,4.87,.15)
      box(glass,x,3.4,z-.14,2.45,4.41,.09)
      for(let k=-2;k<=2;k++)box(ash,x+k*.47,3.4,z-.21,k?.049:.14,4.52,.07)
      for(let k=-3;k<=3;k++)box(ash,x,3.4+k*.55,z-.21,2.51,k?.049:.14,.07)
      box(chalk,x,1.03,z-.27,2.99,.18,.44)
      block(x,z-.16,2.99,.65)
    }
  }

  function quay(p){
    const {axis,road,rear,outer,arris,join,neck,hip}=p
    const start=axis*2-road
    const [a,b]=hip
    const boundary=[...neck,[start,rear],[outer,rear],[arris,join],[p.wallEnd,p.wallZ],[p.wall,b[1]],b,a]
    slab(p,boundary,-.04,6.6,ash)
    slab(p,[[p.inner,a[1]],neck[0],a],6.3,6.59,ash)
    block(p.side*(start+outer)/2,rear-.5,outer-start,1)
    block(p.side*(a[0]+p.back)/2,(rear+a[1])/2,p.back-a[0],rear-a[1])
    block(p.side*(p.back+outer)/2,(join+rear)/2,outer-p.back,rear-join)
    block(p.side*(start+a[0])/2,(rear+p.gate)/2,a[0]-start,rear-p.gate)
    for(let i=1;i<neck.length;i++){
      const u=neck[i-1],v=neck[i]
      run(p,u,v,.24,3.3,6.6,buff,true)
      run(p,u,v,.5,7.1,1.2,chalk)
      run(p,u,v,.38,.45,.9,joint)
    }
    // Open side mouth under the parapet at the footway endpoint.
    const tip=[p.inner,p.end]
    run(p,tip,neck[0],.5,6.97,1.46,ash)
    run(p,neck[0],a,.48,3.3,6.6,ash,true)
    run(p,[arris,join],[outer,rear],.43,6.56,.29,chalk)
    run(p,[start,rear],[outer,rear],.52,6.61,.26,chalk)
  }

  function copper(p){
    // Four hipped planes over the measured 381447998/999 eave polygon.
    slab(p,p.hip,6.56,7,buff)
    const [a,b,c,d]=p.hip
    const ridge=([x,z],[u,v],k)=>[(x+u)/2+k*Math.hypot(x-u,z-v)/2,8,(z+v)/2]
    const l=ridge(a,d,1),r=ridge(b,c,-1)
    const [A,B,C,D]=p.hip.map(([x,z])=>[x,7,z])
    const vertices=[]
    for(const tri of [[A,B,r],[A,r,l],[B,C,r],[C,D,l],[C,l,r],[D,A,l]]){
      for(const [x,y,z] of p.side>0?tri.reverse():tri)vertices.push(p.side*x,y,z)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.computeVertexNormals()
    obj(g,0x829e92,0,0,0,1,1,1)
    run(p,[l[0],l[2]],[r[0],r[2]],.14,8,.08,seam)
  }

  for(const p of pavilions){
    frontage(p,true)
    frontage(p,false)
    returnBays(p)
    loggia(p)
    quay(p)
    copper(p)
  }
}
