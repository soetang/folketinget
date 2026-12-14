import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

// R-plan-94618613 (rounded end, dashed returns), fitted to the model's
// window wall and the head of the public gallery. The two short splits
// stop at the outer pendants. There is no beam across the three long fields.
export const pendantX=[-7.5,-2.5,2.5,7.5]
export const pendantZ=[-1.2,6.4]
const axis=(pendantZ[0]+pendantZ[1])/2
const soffit=12.26

// One open-backed casting for the foliage. Its edges sink into the
// underlying plaster; the raised midrib catches light on both folds.
function leafCasting(){
  const tone=[.61,.7,1,.7,.76,.98,.76,.64]
  return tintedSurface([
    0,0,-1,  -.86,0,-.48, 0,-1,-.48, .86,0,-.48,
    -1,0,.18, 0,-.8,.18, 1,0,.18,  0,0,1
  ],tone.flatMap(t=>[t,t*.97,t*.92]),[
    0,2,1, 0,3,2, 1,2,4, 2,5,4, 2,3,6, 2,6,5, 4,5,7, 5,6,7
  ])
}

function ellipse(w,d,steps){
  return inset=>Array.from({length:steps},(_,i)=>{
    const a=2*Math.PI*i/steps
    return [(w-inset)*Math.cos(a),(d-inset)*Math.sin(a)]
  })
}

export function buildSoffit({obj,box},{cream}){
  box(cream,0,13,3,27,.3,17)
  // Close the back of the last beam into the gallery lintel.
  box(cream,0,12.56,10.4,26,.64,.54)
  const leaf=leafCasting()
  const white=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
  const position=[],color=[],index=[]
  const edges=[-13,...pendantX,13]
  const bays=[-5,...pendantZ,10.2]
  for(const x of pendantX)for(let i=1;i<bays.length;i++){
    const a=bays[i-1],b=bays[i]
    garland(x,(a+b)/2,b-a,0)
  }
  const endBays=[bays[0],pendantZ[0],axis,pendantZ[1],bays[3]]
  for(let i=1;i<edges.length;i++){
    const end=i===1||i===edges.length-1
    fieldStrip(edges[i-1],edges[i],end?endBays:bays)
  }
  function fieldStrip(left,right,divisions){
    for(let j=1;j<divisions.length;j++){
      const front=divisions[j-1],rear=divisions[j]
      const x=(left+right)/2,z=(front+rear)/2
      reveal(x,z,(right-left)/2,(rear-front)/2)
      if(front===pendantZ[0]&&rear===pendantZ[1])longField(x,z)
      else medallion(x,z)
      if(j>1)garland(x,front,right-left,Math.PI/2)
    }
  }
  const plaster=tintedSurface(position,color,index)
  obj(plaster,white,0,0,0,1,1,1)

  // Sweep from the outside in. Duplicate vertices across arrises to keep
  // a crisp normal on the beam cheeks. A little shade under each lip:
  // the chamber's directional shadow does not reach into these returns.
  function mould(x,z,outline,profile,centre){
    let last
    for(const [inset,y,tone] of profile){
      const ring=outline(inset).map(([u,v])=>[x+u,y,z+v,tone])
      if(last){
        const start=position.length/3
        for(let i=0;i<ring.length;i++){
          for(const [a,b,c,t] of [last[i],ring[i]]){
            position.push(a,b,c)
            color.push(t,t*.97,t*.92)
          }
          const p=start+2*i,q=start+2*((i+1)%ring.length)
          index.push(p,q,q+1,p,q+1,p+1)
        }
      }
      last=ring
    }
    if(centre){
      const k=position.length/3,start=k-2*last.length+1
      position.push(x,centre,z)
      color.push(1,.97,.92)
      for(let i=0;i<last.length;i++)index.push(k,start+2*i,start+2*((i+1)%last.length))
    }
  }

  // Each bay owns half the beam face. The square outside corners meet
  // exactly on the beam axes; the stepped inside corners return all the
  // way up the vertical face and through the narrower upper mouldings.
  function reveal(x,z,w,d){
    function outline(inset){
      const a=w-inset,b=d-inset,u=a-.26,v=b-.26
      const corners=[]
      for(const s of [1,-1]){
        corners.push([-s*u,-s*b],[s*u,-s*b])
        corners.push(inset?[s*u,-s*v]:[s*a,-s*b])
        corners.push([s*a,-s*v],[s*a,s*v])
        corners.push(inset?[s*u,s*v]:[s*a,s*b])
      }
      return corners
    }
    mould(x,z,outline,[
      [0,soffit,.98],[.27,soffit,.98],[.31,12.29,.87],[.31,12.58,.65],
      [.35,12.61,.96],[.41,12.61,1],[.41,12.66,.58],[.45,12.68,.94],
      [.52,12.68,1],[.54,12.74,.64],[.58,12.76,.94],[.64,12.76,1],[.65,12.86,.68]
    ])
  }

  // F-aa6a: clipped octagons within the square returns, with a fan
  // at either end. Keep the long straight sides between the diagonals.
  function longField(x,z){
    function octagon(inset){
      const a=1.65-inset,b=2.45-inset,c=.82-(2-Math.SQRT2)*inset
      return [[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]]
    }
    mould(x,z,octagon,[
      [0,12.86,.62],[.035,12.72,.94],[.09,12.72,1],[.12,12.77,.67],
      [.28,12.77,.8],[.31,12.7,1],[.36,12.7,.98],[.39,12.86,.68]
    ])
    relief(x,z)
    const path=octagon(.2)
    for(let i=0;i<path.length;i++){
      const [u,v]=path[i],[a,b]=path[(i+1)%path.length]
      const n=Math.round(Math.hypot(a-u,b-v)/.16)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        obj(leaf,white,x+u+(a-u)*t,12.78,z+v+(b-v)*t,.103,.105,.148,Math.atan2(a-u,b-v)+.52)
      }
    }
    for(const s of [-1,1]){
      for(let i=-5;i<=5;i++){
        const a=i*.23
        obj(leaf,white,x+.32*Math.sin(a),12.86,z+s*(2.36+.32*Math.cos(a)),.116,.18,.39,s>0?a:Math.PI-a)
      }
      for(const side of [-1,1])foliage(x,z,side,s,1.21,2.52)
    }
  }

  // Swept acanthus returns fill the spandrels between the inner frame
  // and the stepped corners. Mirror at both axes.
  function foliage(x,z,side,end,u,v){
    for(const [a,b,c,d,w] of [
      [-.54,.21,.03,.12,.078],[-.37,.14,.12,.26,.095],[-.19,.06,.24,.14,.12],
      [-.08,.12,.22,-.13,.14],[.04,.13,.34,-.03,.095],[.13,.05,.29,-.34,.1],
      [.15,-.09,.36,-.22,.079]
    ]){
      const angle=Math.atan2(side*(c-a),end*(d-b))
      obj(leaf,white,x+side*(u+(a+c)/2),12.86,z+end*(v+(b+d)/2),w,.13,Math.hypot(c-a,d-b)/2,angle)
    }
  }

  // F-aa6a, seen from below with the windows at the foot. Block in only
  // the visible masses: upright fork, outstretched arm, fanned sheaf.
  // The rods hide much of the outer two figures.
  function relief(x,z){
    function fold(height,...controls){
      const curve=new T.CatmullRomCurve3(controls.map(p=>new T.Vector3(...p)))
      const path=curve.getPoints(controls.length*3).map(p=>p.toArray())
      for(let j=0;j<path.length;j++){
        const [u,v,r]=path[j],a=path[j-1]||path[j],b=path[j+1]||path[j]
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
        for(let i=-2;i<=2;i++){
          const t=i*.5,k=position.length/3,light=.98-.29*t*t
          position.push(x+u-t*r*Math.sin(angle),12.86-height*(1-t*t),z+v+t*r*Math.cos(angle))
          color.push(light,.97*light,.92*light)
          if(j&&i>-2)index.push(k-6,k-1,k,k-6,k,k-5)
        }
      }
    }
    if(x<0){
      fold(.086,[-.54,-.27,.032],[-.54,1.44,.032])
      for(const s of [-1,1])fold(.078,[-.54,1.16,.024],[-.54+s*.106,1.26,.027],[-.54+s*.106,1.41,.016])
      fold(.111,[.11,1.12,.048],[.11,.96,.157],[.1,.77,.1],[.13,.37,.352],[.19,-.02,.291])
      fold(.134,[-.44,.02,.055],[-.12,.04,.173],[.26,-.148,.168],[.338,-.48,.174],[.13,-1.03,.04])
      fold(.101,[-.55,.47,.063],[-.23,.33,.109],[.21,.45,.133],[.66,.72,.035])
    }else if(x===0){
      fold(.113,[.23,1.17,.052],[.166,1.02,.16],[.09,.86,.116],[-.069,.611,.307],[-.21,.05,.212])
      fold(.125,[-.016,.807,.132],[-.45,.681,.09],[-.78,.876,.041])
      fold(.097,[.167,.847,.085],[.419,.563,.095],[.488,.23,.041])
      fold(.144,[-.448,.187,.041],[-.144,.095,.152],[.334,-.057,.154],[.471,-.258,.032])
      fold(.102,[-.18,.129,.24],[-.068,-.39,.297],[.34,-.688,.189],[.486,-1.046,.048])
      fold(.084,[-.876,-.923,.063],[-.577,-.812,.158],[-.23,-.976,.105],[.149,-1.033,.125],[.53,-1.182,.018])
    }else{
      fold(.107,[.197,1.208,.062],[.196,1.052,.169],[.201,.86,.112],[.019,.586,.32],[-.209,.083,.277])
      fold(.101,[-.213,.093,.239],[-.434,-.26,.343],[-.51,-.712,.27],[-.709,-1.13,.049])
      for(let i=-1;i<=1;i++)
        fold(.132+i*.009,[-.135,.3,.052],[-.469+i*.105,.823,.109],[-.791+i*.139,1.115+i*.085,.027])
      fold(.148,[.456,.61,.077],[.274,.35,.122],[-.253,.312,.106],[-.537,.494,.04])
    }
  }

  // Two ranks of overlapping laurel following the tangent of the oval.
  function medallion(x,z){
    const oval=ellipse(1.52,1.15,40)
    mould(x,z,oval,[
      [0,12.86,.7],[.05,12.73,.97],[.10,12.73,1],[.13,12.78,.65],
      [.42,12.78,.72],[.45,12.71,.97],[.49,12.71,1],[.52,12.86,.59]
    ])
    oval(.275).forEach(([u,v],i)=>{
      const a=i*Math.PI/20
      const t=Math.atan2(-1.245*Math.sin(a),.875*Math.cos(a))
      for(const s of [-1,1])
        obj(leaf,white,x+u+s*.058*Math.cos(t),12.79,z+v-s*.058*Math.sin(t),.089,.125,.166,t+s*.46)
    })
    for(const s of [-1,1]){
      for(const end of [-1,1])foliage(x,z,s,end,1.28,.84)
      for(let i=-3;i<=3;i++)
        obj(leaf,white,x+.074*i,12.787,z+s*(1.076-.009*i*i),.086,.16,.17,Math.atan2(.51*i,s))
    }
    shield(x,z)
  }

  // F-aa6a: rolled oval cartouche, inset tablet and small scrolls at the
  // ends. Keep less legible devices abstract, without assigning territories.
  function shield(x,z){
    mould(x,z,ellipse(.948,.605,28),[
      [0,12.86,.55],[.048,12.714,.83],[.108,12.678,1],[.193,12.69,.93],
      [.226,12.727,.67],[.25,12.71,1],[.274,12.728,.84]
    ],12.728)
    for(const s of [-1,1]){
      mould(x+s*.87,z,ellipse(.119,.127,10),[
        [0,12.76,.6],[.029,12.638,1],[.063,12.65,.78]
      ],12.63)
      for(const t of [-1,1])
        obj(leaf,white,x+s*.836,12.738,z+t*.165,.077,.102,.127,Math.atan2(-s*.34,t))
    }
    device(x,z)
  }

  function device(x,z){
    if(x===5&&z>pendantZ[1]){
      const cross=[[-.17,-.28],[.17,-.28],[.094,-.067],[.54,-.103],[.54,.103],[.094,.067],
        [.17,.28],[-.17,.28],[-.094,.067],[-.54,.103],[-.54,-.103],[-.094,-.067]]
      mould(x,z,k=>cross.map(([u,v])=>[k*u,k*v]),[[1,12.735,.56],[.96,12.681,.98]],12.681)
    }else if(x>pendantX[3]&&z<pendantZ[0]){
      for(const u of [-.24,0,.24])
        mould(x+u,z,ellipse(.081,.265,12),[[0,12.734,.61],[.022,12.69,.96]],12.69)
    }else{
      // Block in the broad, uneven silhouettes on the gallery side and
      // the taller return. The smaller contours are lost in foreshortening.
      const upright=Math.abs(x)>pendantX[3]&&z<axis
      const outline=ellipse(.48,.192,24)(0).map(([u,v],i)=>{
        const a=i*Math.PI/12
        const r=1+.14*Math.cos(4*a)+.08*Math.sin(7*a+x)
        return upright?[-v*r,u*r*.51]:[u*r,v*r+.064*Math.sin(3*a+x)]
      })
      mould(x,z,k=>outline.map(([u,v])=>[k*u,k*v]),[[1,12.74,.59],[.89,12.692,.94]],12.665)
    }
  }

  // Paired tapering swags on the beam faces, meeting at a small boss.
  function garland(x,z,length,a){
    const dx=Math.sin(a),dz=Math.cos(a)
    const n=length>6?4:2
    for(let i=1;i<n;i++){
      const t=length*(i/n-.5)
      mould(x+t*dx,z+t*dz,ellipse(.193,.193,16),[
        [0,soffit+.01,.62],[.022,soffit-.05,1],[.05,soffit-.052,.95],
        [.064,soffit-.026,.58],[.09,soffit-.066,.93]
      ],soffit-.106)
    }
    for(let i=0;i<n;i++){
      const span=length/n,count=Math.round((span-.5)/.17)
      const mid=length*((i+.5)/n-.5)
      for(let j=0;j<count;j++){
        const f=(j+.5)/count
        const t=mid+(f-.5)*(span-.5),r=.053+.105*Math.sin(Math.PI*f)
        for(const s of [-1,1])
          obj(leaf,white,x+t*dx+s*r*.5*dz,soffit+.006,z+t*dz-s*r*.5*dx,r*.71,.067+r*.43,.182,a+(i%2?Math.PI-s*.54:s*.54))
      }
    }
  }
}
