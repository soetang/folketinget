import {tintedSurface} from '../render/mesh-surface.js'
import * as T from 'three'

// R-plan-94618613 (rounded end, dashed returns), fitted to the model's
// window wall and the head of the public gallery. The two short splits
// stop at the outer pendants. There is no beam across the three long fields.
export const pendantX=[-7.5,-2.5,2.5,7.5]
export const pendantZ=[-1.2,6.4]
const axis=(pendantZ[0]+pendantZ[1])/2
const soffit=12.26

export function buildSoffit({obj,box},{cream,white}){
  box(cream,0,13,3,27,.3,17)
  // Close the back of the last beam into the gallery lintel.
  box(cream,0,12.56,10.4,26,.64,.54)
  const leaf=new T.SphereGeometry(1,6,4)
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
  obj(plaster,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0,1,1,1)

  // Sweep from the outside in. Duplicate vertices across arrises to keep
  // a crisp normal on the beam cheeks. A little shade under each lip:
  // the chamber's directional shadow does not reach into these returns.
  function mould(x,z,outline,profile){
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
        obj(leaf,white,x+u+(a-u)*t,12.75,z+v+(b-v)*t,.085,.068,.123,Math.atan2(a-u,b-v)+.52)
      }
    }
    for(const s of [-1,1])for(let i=-4;i<=4;i++){
      const a=i*.26
      obj(leaf,white,x+s*.23*Math.sin(a),12.77,z+s*(2.47+.23*Math.cos(a)),.088,.123,.305,a)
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

  // The smaller fields carry oval wreaths, not more copies of the centre.
  // Leave their individual territorial devices unresolved.
  function medallion(x,z){
    function oval(inset){
      return Array.from({length:36},(_,i)=>{
        const a=i*Math.PI/18
        return [(1.52-inset)*Math.cos(a),(1.15-inset)*Math.sin(a)]
      })
    }
    mould(x,z,oval,[
      [0,12.86,.7],[.06,12.73,.97],[.12,12.73,1],[.17,12.78,.65],
      [.38,12.78,.72],[.42,12.71,.97],[.5,12.71,1],[.54,12.86,.59]
    ])
    oval(.275).forEach(([u,v],i)=>{
      obj(leaf,white,x+u,12.744,z+v,.083,.086,.165,-i*Math.PI/18+(i%2?.54:-.54))
    })
  }

  // Paired tapering swags on the beam faces, meeting at a small boss.
  function garland(x,z,length,a){
    const dx=Math.sin(a),dz=Math.cos(a)
    const n=length>6?4:2
    for(let i=1;i<n;i++){
      const t=length*(i/n-.5)
      obj(leaf,white,x+t*dx,soffit,z+t*dz,.179,.093,.179)
    }
    for(let i=0;i<n;i++){
      const span=length/n,count=Math.round((span-.5)/.17)
      const mid=length*((i+.5)/n-.5)
      for(let j=0;j<count;j++){
        const f=(j+.5)/count
        const t=mid+(f-.5)*(span-.5),r=.053+.085*Math.sin(Math.PI*f)
        for(const s of [-1,1])
          obj(leaf,white,x+t*dx+s*r*.5*dz,soffit,z+t*dz-s*r*.5*dx,r*.68,.079,.157,a+(i%2?-s:s)*.54)
      }
    }
  }
}
