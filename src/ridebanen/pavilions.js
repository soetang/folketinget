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
  // B-6,9,43: one summit, offset towards the canal on the long vault.
  // B-44..48: carved stone cipher and figures, gold only on the regalia.
  const crestOffset=2.11, bench=2.94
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

export function buildPavilions(geometry,facades,{block,turnX,turnZ}){
  const {cube,obj,box,orb,shadow,trim}=geometry
  const {ashMaps,dressedSheet,dressedBox}=facades
  // The bridge pavilions have weathered grey limestone and darker plinths.
  // B-19 and B-2: pale, lightly jointed road flanks below the cornice.
  const flank=dressedBox(dressedSheet(12,6,2/3,'flank'),0xbeb9ac)
  const lime=(color,i)=>new T.MeshStandardMaterial({color,map:ashMaps[i],roughness:.93})
  const ash=lime(0xa6a39a,0), chalk=lime(0xbdb9ac,1), buff=lime(0x918e85,2), joint=lime(0x65645f,3)
  const slate=0x48484d, seam=0x36383c, bronze=0x42413b,pitch=(turnX-16)/5
  const vault=arch(pitch,1.62,4.2,7.26),portal=arch(10,1.86,4.36,8.13)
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
  const paving=new T.BoxGeometry(1,1,1,1,1,6),tints=[]
  const floorTint=new T.MeshStandardMaterial({color:trim,vertexColors:true,roughness:.96})
  const points=paving.attributes.position
  for(let i=0;i<points.count;i++){
    const v=points.getZ(i)+.5
    const light=.21+.79*Math.exp(-4.8*v)
    tints.push(light,light,light)
  }
  paving.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  const sideStone=voussoir(2.1,.37,.388)
  const profiles=[1.62,1.86].map(r=>[voussoir(r+.215,.46,.382),voussoir(r+.5,.105,.46)])
  // Local u follows the frontage, v points into the passage.
  function frontage(x,z,a,n,pav=false){
    const c=Math.cos(a),s=Math.sin(a),w=pav?10:pitch*n,d=pav?14:11
    const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v
    const [stone,rim]=profiles[pav?1:0]
    const B=(m,u,y,v,b,h,l,t=0,g=cube)=>obj(g,m,X(u,v),y,Z(u,v),b,h,l,a,0,t)
    const O=(m,u,y,v,b,h,l,t=0)=>orb(m,X(u,v),y,Z(u,v),b,h,l,a,0,t)
    const r=pav?1.86:1.62,H=pav?4.36:4.2,depth=pav?d:1.22
    openings()
    piers()
    const top=parapet()
    if(!pav)return canalFront()
    crown()
    pavilionSides()

    function openings(){
      for(let i=0;i<n;i++){
        const u=(i+.5)*w/n
        obj(pav?portal:vault,ash,X(u,0),0,Z(u,0),1,1,depth,a)
        shadow(X(u,d/2),Z(u,d/2),a?16:w/n*1.6,a?w/n*1.6:16)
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
      const pier=pav?5-r:pitch-2*r
      for(let i=0;i<=n;i++){
        const end=i===0||i===n,b=end&&!pav?pier/2:pier
        const u=i*w/n+(end?(i===0?1:-1)*b/2:0)
        buildPier(i,u,b)
      }
    }
    function buildPier(i,u,b){
      B(joint,u,H/2,depth/2,b,H,depth)
      block(X(u,depth/2),Z(u,depth/2),a?depth:b,a?b:depth)
      for(let j=0;j<8;j++)B(j%3?ash:buff,u,(j+.5)*H/8,depth/2,b+.028,H/8-.024,depth+.12)
      pierMouldings(u,i,b)
    }
    function pierMouldings(u,i,b){
      for(const [y,h,e,m] of [[.23,.46,.23,joint],[.51,.1,.29,chalk],[H-.35,.15,.15,buff],[H-.17,.13,.27,chalk],[H-.04,.12,.38,ash]]){
        // B-2: project outwards only on the two pavilions. Keep the
        // full-height lining clear between the dressed mouths.
        if(pav)B(m,u+(i?1:-1)*e/4,y,depth/2,b+e/2,h,depth+e)
        // The pavilion owns the shared corner; stop the loggia at its nosing.
        else if((x>0&&i===0)||(x<0&&i===n))B(m,u+Math.sign(x)*e/2,y,depth/2,b,h,depth+e)
        else B(m,u,y,depth/2,b+e,h,depth+e)
      }
    }
    function parapet(){
      if(!pav)B(ash,w/2,6.97,d/2,w,.58,d)
      const cap=pav?8.13:7.26
      for(let [y,h,e,m] of [[-.65,.12,.29,chalk],[-.32,.46,.19,buff],[-.07,.15,.41,joint],[.08,.16,.68,chalk],[.24,.17,.9,ash],[.36,.09,.96,seam]])
        B(m,w/2,cap+y,d/2,w+e,h,d+e)
      // Low parapet hides the roof behind the projecting cornice.
      B(slate,w/2,cap+.51,d/2,w,.23,d)
      for(const v of [0,d]){
        for(let [m,y,h,b] of [[buff,.89,1.06,.54],[chalk,1.38,.13,.68],[joint,1.48,.09,.75],[ash,1.55,.09,.8]])
          B(m,w/2,cap+y,v,w+.36,h,b)
        for(let j=0;j<=n;j++)B(ash,j*w/n,cap+.88,v,.25,1.03,.62)
      }
      if(pav)for(let u of [0,w])B(buff,u,cap+.95,d/2,.36,1.18,d)
      return cap+1.57
    }
    function canalFront(){
      // Five open bays face the court. The seven canal windows continue
      // past the last arch, across the solid return of the stable wing.
      const left=x<0?-46:16,span=30,step=span/7
      box(ash,left+15,3.6,z+d-.19,span,7.2,.93)
      block(left+15,z+d-.19,span,.93)
      canalWindows(left,step)
      for(let j=0;j<n;j++){
        const u=(j+.5)*pitch
        for(let k=-3;k<=3;k++)B(chalk,u+k*.59,7.19,-.18,.29,.19,.3)
        B(joint,u,6.91,-.11,3.54,.18,.06)
      }
      canalPiers(left,span,step)
    }
    function canalWindows(left,step){
      for(let j=0;j<7;j++){
        const X=left+(j+.5)*step
        sash(X,z+d+.275)
        if(Math.abs(X)>42)continue
        // Inner reveals seen through the arcade.
        box(joint,X,3.53,z+d-.67,step,6.82,.05)
        box(joint,X,4,z+d-.69,2.88,4.87,.15)
        box(glass,X,4,z+d-.79,2.45,4.41,.09)
        for(let k=-2;k<=2;k++)box(ash,X+k*.47,4,z+d-.86,k?.049:.14,4.52,.07)
        for(let k=-3;k<=3;k++)box(ash,X,4+k*.55,z+d-.86,2.51,k?.049:.14,.07)
        box(chalk,X,1.63,z+d-.8,2.99,.18,.44)
      }
    }
    function canalPiers(left,span,step){
      box(buff,left+15,.54,z+d+.31,span,1.08,.14)
      box(chalk,left+15,1.08,z+d+.33,span,.105,.23)
      for(let j=0;j<=7;j++){
        const X=left+j*step
        box(joint,X,3.9,z+d+.31,1.15,5.57,.14)
        for(let k=0;k<8;k++)box(ash,X,1.46+k*.693,z+d+.36,1.1,.653,.17)
        if(j===1||j===6){
          box(bronze,X,3.3,z+d+.55,.117,6.6,.12)
          box(bronze,X,6.47,z+d+.56,.61,.36,.33)
          for(let y of [1.22,3.6,5.7])box(seam,X,y,z+d+.56,.2,.08,.2)
        }
      }
    }
    function crown(){
      B(chalk,5,top-.06,d/2,10.74,.19,d+.65)
      const summit=z+d/2+crestOffset
      obj(plinth,carved,x+5,top,summit,1,1,1)
      obj(crest,carved,x+5,top,summit,1,1,1)
      obj(regalia,gilding,x+5,top,summit,.88,1,.88)
      if(x>0)obj(standard,gilding,x+5,top,summit,1,1,1,P)
      for(let f of [-1,1]){
        const v=f<0?0:d
        const panel=x<0?(f>0?0:1):(f>0?1:2)
        obj(groups[panel],carved,x+5,top,summit,1,1,1,f<0?P:0)
        flankPortal(v,f)
        O(ash,5,7.12,v+f*.38,.24,.31,.22)
      }
    }
    function flankPortal(v,f){
      for(let q of [-1,1]){
        const u=5+q*3.73
        // At hip height the moulding extends 78 cm beyond the pier.
        block(X(u,v+f*.39),Z(u,v+f*.39),2.22,.78)
        B(buff,u,4,v+f*.23,1.94,7.97,.64)
        B(chalk,u,4.01,v+f*.54,1.51,5.93,.105)
        B(ash,u,4.01,v+f*.6,1.34,5.74,.06)
        for(let [y,b,h,l] of [[.62,2.14,1.24,.71],[1.32,2.22,.16,.78],[7.54,2.13,.37,.75],[7.93,2.36,.41,.83],[8.29,2.49,.22,.93],[8.95,2.17,1.11,.61],[9.56,2.38,.13,.81]])
          B(y<1||y===7.54?joint:ash,u,y,v+f*l/2,b,h,l)
        B(buff,u,8.96,v+f*.63,1.65,.73,.11)
        B(ash,u,8.96,v+f*.7,1.49,.59,.08)
        for(let k=0;k<4;k++)O(chalk,5+q*(.28+.28*k),6.95-.079*k,v+f*.31,.148,.34,.19,-q*(.32+k*.26))
      }
    }
    function pedestrianVault(){
      // Bake the loss of daylight into the two pedestrian vaults. Light falls
      // off from both open ends, beyond the range of the palace shadow map.
      const radius=1.838,lining=new T.PlaneGeometry(14,4.36,28,8)
      const tunnel=new T.MeshStandardMaterial({map:ashMaps[3],vertexColors:true,roughness:.96,side:T.DoubleSide})
      function shadePassage(g){
        finishSurface(g,(x,y,z,n,uv,i)=>{
          const v=7+(g===lining?-x:z)
          const sky=passageLight(v,14,radius)
          const crown=g===lining?0:Math.max(0,y/radius)
          const a=sky*(.29+.48*sky)*(1-.34*crown)
          // Five repeats along the semicircle meet the same bed on both walls.
          const course=g===lining?y/1.2:2.18/1.2+5*uv.getX(i)
          uv.setXY(i,v/2,course)
          return new T.Color(a,a*.98,a*.93)
        })
      }
      const soffit=new T.CylinderGeometry(radius,radius,14,32,28,true,0,P)
      soffit.rotateZ(P/2)
      soffit.rotateY(P/2)
      shadePassage(lining)
      shadePassage(soffit)
      obj(soffit,tunnel,x+5,4.36,z+7,1,1,1)
      for(let q of [-1,1])obj(lining,tunnel,x+5+q*radius,2.18,z+7,1,1,1,P/2)
    }
    function pavilionSides(){
      pedestrianVault()
      // Side parapets and uninterrupted barrel-vaulted pedestrian passage.
      for(let q of [-1,1]){
        B(ash,5+q*5,8.98,7,.54,1.17,14)
        B(chalk,5+q*5,9.58,7,.78,.14,14)
        B(q*x<0?flank:buff,5+q*4.99,4,7,.12,7.97,13.8)
      }
    }
  }
  const start=turnZ+55-turnX,step=(182-start)/2
  // Carry the stone face past the end of the curved vault and up to
  // the top of its plaster band. Keep the 1.22 m inner reveal line.
  const facing=.06,sideArch=arch(step,1.92,4.2,7.145)
  for(let side of [-1,1]){
    frontage(side<0?-16:6,182,0,1,true)
    frontage(side<0?-turnX:16,182,0,5)
    shortLoggia(side)
    quayCorner(side)
  }

  function shortLoggia(side){
    // The short loggia shares the tangent pier with the swept wing.
    const X=side*turnX
    for(let i=0;i<2;i++){
      const z=start+(i+.5)*step
      obj(sideArch,ash,X-side*facing,0,z,1,1,1.22+facing,side*P/2)
      sideArchStones(side,X,z)
      const p=z+step/2
      box(ash,X+side*.61,2.1,p,1.22,4.2,1.69)
      block(X+side*.61,p,1.22,1.69)
      for(const [y,h,w] of [[.32,.64,1.99],[.71,.15,2.11],[3.94,.17,1.91],[4.12,.21,2.16]])
        box(chalk,X+side*.61,y,p,w-.4,h,w)
    }
    // Make up the difference between the two spring lines (3.76 to 4.20).
    box(ash,X+side*(.61-facing/2),3.98,start,1.22+facing,.44,1.69)
    box(trim,X+side*2,.09,start+step,4,.18,2*step)
  }
  function sideArchStones(side,X,z){
    for(let j=0;j<17;j++){
      const t=(j+.5)*P/17,r=j===8?2.19:2.1
      obj(j===8?cube:sideStone,j===8?chalk:j%3?ash:buff,X-side*.07,4.2+r*Math.sin(t),z-r*Math.cos(t),
        j===8?.7:.37,.388,j===8?.49:.29,P/2,0,t)
    }
  }
  function quayCorner(side){
    // Close the elbow behind the arches without extending a pier through
    // either passage. The cornice wraps round to the quay.
    const cx=side*42.25
    box(ash,side*44.22,3.59,187.63,3.56,7.18,9.74)
    block(side*44.22,187.63,3.56,9.74)
    box(trim,side*40.5,.09,187.25,4,.18,10.5)
    obj(paving,floorTint,side*27.25,.09,187.25,22.5,.18,10.5)
    box(ash,side*40.5,6.91,183.2,4,.46,1.6)
    for(const [y,h,e,m] of [[6.61,.12,.29,chalk],[6.94,.46,.19,buff],[7.19,.15,.41,joint],
        [7.34,.16,.68,chalk],[7.5,.17,.9,ash],[7.62,.09,.96,seam],[7.77,.23,0,slate]])
      // Butt the return against the projecting end of each straight course.
      box(m,cx+side*e/2,y,187.8,7.5,h,10.4+e)
    for(const [m,y,h,b] of [[buff,8.15,1.06,.54],[chalk,8.64,.13,.68],[joint,8.74,.09,.75],[ash,8.81,.09,.8]]){
      box(m,cx,y,193,7.5,h,b)
      box(m,46*side,y,187.8,b,h,10.4)
    }
    box(joint,side*46,.55,188.3,.28,1.1,9.7)
    box(chalk,side*46,1.09,188.3,.4,.12,9.7)
  }
}
