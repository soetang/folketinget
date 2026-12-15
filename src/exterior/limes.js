import * as T from 'three'
import {treeGrates} from './tree-grates.js'

const P=Math.PI

export function createLimes(geometry,{block}){
  const {rand,obj,paint,shadow}=geometry

  // Shared lime textures and geometry, with a private seed for the foliage.
  let seedL=3917
  const rnd=()=> (seedL=seedL*16807%2147483647)/2147483647
  const V=T.Vector3,tau=2*P
  const bark=new T.MeshStandardMaterial({roughness:1,map:paint(256,512,c=>{
    c.fillStyle='#594f40';c.fillRect(0,0,256,512)
    for(let i=0;i<3200;i++){
      let x=rnd()*256,y=rnd()*610-98,h=5+rnd()*93
      c.strokeStyle=['#251f19a0','#998b7355','#38372bab','#afa18a45'][i%4]
      c.lineWidth=.4+rnd()*2.6
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*5-2,y+h*.6);c.lineTo(x+rnd()*6-3,y+h);c.stroke()
    }
  })})
  // Two differently lit halves, a heart-shaped base and a pointed tip.
  function leaf(c,x,y,angle,size,tone){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size*(.48+rnd()*.6))
    const hue=77+23*rnd(),sat=25+18*rnd()
    for(let s of [-1,1]){
      c.fillStyle=`hsl(${hue} ${sat}% ${tone+s*3}%)`
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.18,s*.47,.45,s*.53,1,0);c.fill()
    }
    c.restore()
  }
  const cover=paint(512,512,c=>{
    c.fillStyle='#14200e';c.fillRect(0,0,512,512)
    for(let i=0;i<620;i++){
      const u=rnd()*512,v=rnd()*512,light=10+19*rnd(),a=tau*rnd()
      for(let j=0;j<20;j++){
        let x=(u+rnd()*57)%512,y=(v+rnd()*57)%512
        const r=a+4*rnd()-2,l=11+13*rnd(),t=light+12*rnd()
        leaf(c,x,y,r,l,t)
        if(x<24||x>488)leaf(c,x+(x<24?512:-512),y,r,l,t)
        if(y<24||y>488)leaf(c,x,y+(y<24?512:-512),r,l,t)
      }
    }
  })
  cover.wrapS=cover.wrapT=T.RepeatWrapping;cover.anisotropy=4
  // One cutout of uneven shoots for both kinds of lime. The attachment
  // is low in the tile so a spray can grow out past the solid leaf mass.
  const spray=paint(256,256,c=>{
    for(let i=0;i<7;i++){
      const a=(i-3)*.2+rnd()*.12,l=130+rnd()*65
      c.save();c.translate(120,224);c.rotate(a)
      c.strokeStyle='#62592e';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);c.stroke()
      for(let j=0;j<12;j++){
        const s=j%2?1:-1
        leaf(c,0,-l*j/12,-P/2+s*(.42+rnd()*1.55),20+rnd()*16,15+j*1.35+rnd()*13)
      }
      c.restore()
    }
  })
  const dense=new T.MeshLambertMaterial({map:cover,vertexColors:true})
  const shoots=new T.MeshLambertMaterial({map:spray,vertexColors:true,side:T.DoubleSide,alphaTest:.36})

  // Make a single reusable bough, not a solid shell around the whole tree.
  // The clipped ones spread just under the cut; leave room for loose sprays on the street trees.
  function bough(clipped,formal=false){
    const rings=formal?
      [[1,0],[1,.56],[.98,.93],[.91,1],[.6,1],[.26,1],[-.12,1],[-.49,1],[-.87,.99],[-.97,.94],[-1,.54],[-1,0]]:
      clipped?
      [[1,0],[.97,.78],[.82,.97],[.27,1],[-.21,1],[-.74,.99],[-.94,.83],[-1,0]]:
      [[1,0],[.65,.58],[.24,.63],[-.19,.57],[-.6,.33],[-1,0]]
    const sides=formal?32:clipped?12:8
    const core=new T.SphereGeometry(1,sides,rings.length-1)
    const {position,normal,uv}=core.attributes
    const colors=[],points=[],normals=[],tints=[],coords=[],indices=[]

    function addShoot(p,n,dx,dz,light,extension=1){
      // Fan out from the normal, with some shoots hanging below the skirt.
      const side=new V(dz,0,-dx).applyAxisAngle(n,tau*rnd()).normalize()
      const up=new V().crossVectors(n,side).normalize().addScaledVector(n,.55+rnd()).normalize()
      const scale=formal?.36:extension,w=(.19+rnd()*.14)*scale,h=(.23+rnd()*.11)*scale,k=points.length/3
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const q=p.clone().addScaledVector(side,s*w).addScaledVector(up,(t+.14)*h)
        points.push(q.x,q.y,q.z);normals.push(n.x,n.y,n.z)
        const v=light*(1.16+.31*t)
        tints.push(v*.97,v,v*1.04);coords.push((s+1)/2,(t+1)/2)
      }
      indices.push(k,k+1,k+2,k,k+2,k+3)
    }

    function shapeVertex(i){
      const row=Math.floor(i/(sides+1)),col=i%(sides+1),[y,r]=rings[row]
      const a=tau*(col%sides)/sides,dx=-Math.cos(a),dz=Math.sin(a)
      // Sample by position, including the duplicate UV seam and poles.
      const ripple=Math.sin(9*r*dx+5*y-17*r*dz),fold=Math.cos(5*r*dz+7*y+3*r*dx)
      const radius=r*(1+(.064*ripple+.083*fold)*(clipped?.53:1.55))
      const spread=t=>clipped?Math.sign(t)*Math.abs(t)**.55:t
      const p=new V(radius*spread(dx),y+r*(.059*ripple-.043*fold),radius*spread(dz))
      const n=new V(r*dx+.15*ripple,y*(clipped?Math.abs(y):1)+.21*fold,r*dz-.13*fold).normalize()
      if(formal){
        // Crown cut along four planes. Ease the corners and ruffle only
        // the outer few centimetres; let the lower forks show below it.
        // Q-picx-06-link: flat sides roll into rounded corners.
        const m=(dx**6+dz**6)**(1/6),k=r*(.99+.014*ripple+.012*fold)/m
        p.set(k*dx,y+r*.014*fold,k*dz)
        n.set((dx/m)**5,.53*y**9,(dz/m)**5)
        if(r<.95)n.set(0,y,0)
        n.normalize()
      }
      position.setXYZ(i,p.x,p.y,p.z);normal.setXYZ(i,n.x,n.y,n.z)
      uv.setXY(i,col/sides*4,(1-row/(rings.length-1))*2)
      const light=.82+.29*y+.13*fold+.1*ripple
      colors.push(light*(.9+.08*y),light,light*(1.09-.12*y))
      if(!r||col===sides||rnd()<(clipped?.3:.42))return
      addShoot(p,n,dx,dz,light)
    }

    // Put open forks of leaves around the narrow leafy cores.
    // The pair grows from one attachment but fans out on different planes.
    function feather(){
      if(clipped)return
      const saved=seedL
      for(let row=1;row<rings.length-1;row++)for(let col=0;col<sides;col++){
        const i=row*(sides+1)+col
        const p=new V().fromBufferAttribute(position,i)
        const radial=new V(p.x,0,p.z).normalize()
        const reach=row===1?.13:.17
        const light=.97+.21*p.y+.17*rnd()
        const fork=p.clone().addScaledVector(radial,reach)
        for(const side of [-1,1]){
          const n=radial.clone().applyAxisAngle(new V(0,1,0),side*.56)
          n.y=row===1?.04:p.y*.77
          addShoot(fork,n.normalize(),n.x,n.z,light,row===1?.75:1.48)
        }
      }
      seedL=saved
    }

    for(let i=0;i<position.count;i++)shapeVertex(i)
    feather()
    // Looking up between the trunks exposes the bottom of the clipped
    // canopy. Map its two caps in plan instead of stretching every leaf
    // towards the pole of a sphere. The side skirts keep their own UVs.
    mapCaps(core,colors,sides,rings.length)
    core.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const fringe=new T.BufferGeometry()
    for(const [name,data] of Object.entries({position:points,normal:normals,color:tints,uv:coords}))
      fringe.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3))
    fringe.setIndex(indices)
    return (x,y,z,w,h,d,yaw,tilt)=>{
      obj(core,dense,x,y,z,w,h,d,yaw,tilt)
      obj(fringe,shoots,x,y,z,w,h,d,yaw,tilt)
    }
  }
  function mapCaps(core,colors,sides,rows){
    const {position,normal,uv}=core.attributes
    const xyz=Array.from(position.array),n=Array.from(normal.array),st=Array.from(uv.array)
    const stride=sides+1,duplicates=new Map()
    const index=core.index.array
    for(let i=0;i<index.length;i+=3){
      const row=Math.floor(Math.min(index[i],index[i+1],index[i+2])/stride)
      if(row>0&&row<rows-2)continue
      for(let j=i;j<i+3;j++){
        const k=index[j]
        if(!duplicates.has(k)){
          duplicates.set(k,xyz.length/3)
          xyz.push(position.getX(k),position.getY(k),position.getZ(k))
          n.push(normal.getX(k),normal.getY(k),normal.getZ(k))
          st.push(.83*position.getX(k),.83*position.getZ(k))
          colors.push(colors[k*3],colors[k*3+1],colors[k*3+2])
        }
        index[j]=duplicates.get(k)
      }
    }
    core.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    core.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    core.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  }
  const clipped=bough(true),free=bough(false)
  const resume=seedL,pleached=bough(true,true)
  seedL=resume
  const trunk=new T.CylinderGeometry(.18,.31,1,11)
  const limb=new T.CylinderGeometry(.56,1,1,5,1,true)
  function wood(x,y,z,u,v,w,r){
    const dx=u-x,dy=v-y,dz=w-z
    obj(limb,bark,(x+u)/2,(y+v)/2,(z+w)/2,r,Math.hypot(dx,dy,dz)+.065,r,
        Math.atan2(dx,dz),Math.atan2(Math.hypot(dx,dz),dy))
  }
  function stem(x,z,h){
    const a=tau*rnd(),r=.87+.23*rnd()
    obj(trunk,bark,x,h/2,z,r,h,r,a)
    for(let i=0;i<5;i++){
      const b=a+i*tau/5+.3*rnd()
      wood(x+.41*Math.sin(b),-.06,z+.41*Math.cos(b),x,.45+.41*rnd(),z,.13+rnd()*.08)
    }
  }
  // Ridebanen: low spreading forks under a shared pruning line. Stagger
  // the six heads so daylight can enter between them, especially from below.
  for(const x of [-42,42])for(const z of [84,95,106,117,128,139,150,161]){
    block(x,z,.68,.68)
    shadow(x,z,10,13);shadow(x,z,2.7,2.7,.016);shadow(x,z,1.5,1.5,.018)
    stem(x,z,4.9)
    const cut=6.75+.39*rnd(),breadth=.93+.13*rnd()
    for(const s of [-1,1])for(const j of [-1,0,1]){
      const dx=s*(1.29+.41*rnd())*breadth,dz=j*2.88+rnd()*.4-.2
      const u=x+.46*dx+.35*rnd()-.175,v=2.62+.49*rnd(),w=z+.51*dz
      wood(x,2.23+.27*rnd(),z,u,v,w,.165)
      wood(u,v,w,x+dx,3.8,z+dz,.106)
      wood(u,v,w,x+dx*.74,3.54,z+dz*.82+(rnd()<.5?-.92:.92),.072)
      const low=3.04+.37*rnd(),high=cut+.34*rnd()-.17
      clipped(x+dx,(low+high)/2,z+dz,(1.93+.26*rnd())*breadth,(high-low)/2,
              1.84+.21*rnd(),Math.floor(4*rnd())*P/2+.38*rnd()-.19,.13*rnd()-.065)
    }
  }

  function branchHeight(i,lift,height,formal){
    if(formal)return 3.4+lift
    if(i<6)return (5.48+lift*1.15)*height
    return (i===8?8.78+lift:7.25+lift)*height
  }

  const grate=treeGrates(geometry)
  function lime(x,z,formal=false,spread=1,raised=false){
    shadow(x,z,formal?6:13,formal?6:12);block(x,z,.76,.76)
    grate(x,z,formal,raised)
    stem(x,z,formal?3.1:5.95)
    const phase=tau*rnd(),height=.9+.18*rnd()
    if(formal){
      const size=1.86+.08*Math.sin(phase)
      pleached(x,4.14,z,size,1.86*height**.25,1.74,Math.round(phase*2/P)*P/2,0)
    }

    function growBranch(i){
      const lower=i<6,start=lower?(formal?1.87+.34*rand():2.7+rand()):4.5
      const lift=rand(),width=rand(),length=rand()
      const a=phase+i*2.4,r=lower?1.69+.67*rnd():i===8?.29:1.22
      const reach=formal?r*.53:r*spread,dx=reach*Math.sin(a),dz=reach*Math.cos(a)
      const y=branchHeight(i,lift,height,formal)
      growWood(i,start,dx,y,dz)
      const depth=1.55+.58*rnd(),tilt=.13+rnd()*.28
      if(formal)return
      const breadth=spread*(1+.19*Math.sin(phase*3+i*1.7))
      free(x+dx,y,z+dz,(1.54+.7*width)*breadth,(1.89+.83*length)*height*spread,depth*spread,a,tilt)
    }

    function growWood(i,start,dx,y,dz){
      if(i<6){
        const u=x+.61*dx+.22*rnd(),v=start+.47+rnd()*.48,w=z+.52*dz
        if(!formal){
          // Round the elbow through a rising fork; carry its finer side
          // shoot out under the leaves rather than through the centre.
          const bx=.61*x+.39*u,bz=.61*z+.39*w,by=start+.32*(v-start)
          const cx=.66*u+.34*(x+dx),cz=.66*w+.34*(z+dz),cy=.73*v+.27*y
          wood(x,start,z,bx,by,bz,.14)
          wood(bx,by,bz,cx,cy,cz,.108)
          wood(cx,cy,cz,x+dx,y,z+dz,.076)
          const s=i%2?.37:-.37
          wood(cx,cy,cz,x+dx-dz*s,.4*cy+.6*y,z+dz+dx*s,.046)
          return
        }
        wood(x,start,z,u,v,w,.14)
        wood(u,v,w,x+dx,y,z+dz,.091)
        if(i%2)wood(u,v,w,x+dx*.72-dz*.43,y+.14,z+dz*.72+dx*.43,.057)
      }else if(!formal)wood(x,start,z,x+dx,y,z+dz,.12)
    }

    // Preserve the street seed: six four-draw boughs and three three-draw tips.
    for(let i=0;i<9;i++)growBranch(i)
  }
  return {lime,dense}
}
