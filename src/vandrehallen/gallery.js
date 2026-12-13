import * as T from 'three'

// From the chamber toward the hearth: door, bust, door, bust. The spacing
// is a fit between the existing returns (F-vand, Q-pict-stair-oblique).
const bays=[-24,-19.2,-14.4,-9.6]

// Carry the landing scroll around the corner and into each reveal.
// Restart only on the far jamb; never bridge the open mouth of a bay.
export function galleryBorder(run,phase){
  let left=-26.52
  for(const x of bays){
    const a=x-.987,b=x+.987
    phase=run(left,-4.2,a,-4.2,phase,1.818)
    run(a,-4.2,a,-4.815,phase,1.818)
    phase=run(b,-4.815,b,-4.2,0,1.818)
    left=b
  }
  run(left,-4.2,-8,-4.2,phase,1.818)
}

function archLining(){
  // A rounded arris softens the transition into the dark soffit. One
  // indexed lining follows the ellipse and both jambs on all four bays.
  // Multiply the plaster tone towards the back without adding maps/lights.
  const lining=new T.BufferGeometry(),points=[],colors=[],faces=[]
  for(const [z,inset,shade] of [[-4.209,.001,1],[-4.214,.015,.98],
    [-4.226,.025,.91],[-4.244,.029,.84],[-4.58,.029,.72],[-4.838,.029,.51]]){
    const row=points.length/3
    for(let i=-1;i<=41;i++){
      const a=Math.PI*(1-Math.max(0,Math.min(40,i))/40)
      const y=i<0||i>40?1.815:2.7+(1.01-inset)*Math.sin(a)
      points.push((1.02-inset)*Math.cos(a),y,z)
      colors.push(shade,shade,shade)
      if(row&&i>=0){
        const j=row+i
        faces.push(j-43,j,j-42,j-42,j,j+1)
      }
    }
  }
  lining.setAttribute('position',new T.Float32BufferAttribute(points,3))
  lining.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  lining.setIndex(faces);lining.computeVertexNormals()
  return lining
}

// Small anonymous stone study. Shape the brow, sockets, nose and beard
// in the head profile rather than repeating the detailed bronze casting.
function stoneBust(){
  const g=new T.BufferGeometry(),points=[],colors=[],faces=[]
  // Centimetres above the cap: height, half width, front and back.
  function loft(n,rows,detail){
    let previous
    for(const [y,w,front,back] of rows){
      const start=points.length/3
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n,x=Math.sin(a)*w,v=Math.cos(a)
        const offset=detail(Math.abs(x),y)*Math.max(0,v)
        points.push(x,y,(front+back+(front-back)*v)/2+offset)
        const k=1.05+Math.min(0,offset)*.17
        colors.push(k,k,k)
        if(previous!==undefined){
          const next=(j+1)%n
          faces.push(previous+j,previous+next,start+j,start+j,previous+next,start+next)
        }
      }
      previous=start
    }
  }
  loft(16,[[0,18,14,-14],[4,18,14,-14],[5,15,12,-12],[9,15,12,-12],
    [11,23,15,-14],[20,31,16,-14],[24,30,16,-14],[31,15,12,-12],
    [35,10,9,-10],[49,8,7,-9]],(x,y)=>y>10?-2*Math.exp(-((x-y*.38)**2)/5):0)
  loft(28,[[33,0,14,14],[36,5,16,6],[41,8,16,-3],[45,10,15,-9],
    [48,10,14,-11],[51,11,14,-12],[52,11,13,-12],[53,11,13,-12],
    [56,11,13,-13],[57,11,13,-13],[59,11,13,-13],[63,11,12,-12],
    [67,9,10,-10],[70,6,6,-6],[71,0,0,0]],(x,y)=>{
    const bump=(u,v,w,h)=>Math.exp(-(((x-u)/w)**2+((y-v)/h)**2))
    return 5*bump(0,53,2,2.7)+1.4*bump(4,59,5,1.6)-1.9*bump(4,56.5,2.6,1.6)
      +1.4*bump(7,53,3,2)-bump(0,48,4,1)
  })
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

export function buildGalleryWall(geometry,timber,rooms,{panelOak,niche,fan,relief}){
  const {box,face,obj,orb,shadow}=geometry
  const {cream,white,edge,walnut,oak,brass}=timber
  const {wall,marble}=rooms
  const lining=archLining()
  const plaster=new T.MeshStandardMaterial({color:cream,vertexColors:true})

  function pier(start,end){
    const w=end-start,x=(start+end)/2
    box(cream,x,2.04,-4.35,w,4.08,.28)
  }

  function field(a,b){
    const w=b-a,mid=(a+b)/2,count=Math.max(1,Math.round(w/1.2))
    box(panelOak,mid,.91,-4.193,w,1.8,.11)
    for(const [y,h,d] of [[.135,.19,.09],[.269,.066,.075],[1.587,.075,.075],[1.75,.13,.106]])
      box(edge,mid,y,-4.153,w,h,d)
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*w/count
      box(walnut,u,.92,-4.138,w/count-.15,1.11,.028)
      box(panelOak,u,.92,-4.124,w/count-.21,1.04,.024)
    }
  }

  function reveal(x){
    obj(niche,cream,x,2.7,-4.84,1,1,3)
    obj(lining,plaster,x,0,0,1,1,1)
    box(cream,x,2.04,-4.98,2.48,4.08,.28)
    obj(fan,relief,x,2.7,-4.823,1.02,1.01,1)
    for(const s of [-1,1]){
      box(cream,x+s*1.13,1.35,-4.525,.22,2.7,.63)
      // The oak turns into each reveal, then dies into the back lining.
      box(panelOak,x+s*1.013,.917,-4.49,.056,1.774,.70)
      for(const [y,h] of [[.135,.19],[1.75,.13]])box(edge,x+s*.997,y,-4.47,.07,h,.72)
      box(oak,x+s*1.044,.918,-4.13,.098,1.792,.091)
    }
  }

  function recess(x){
    box(panelOak,x,.914,-4.786,2.04,1.776,.14)
    for(const y of [.14,1.75])box(edge,x,y,-4.707,2.04,.134,.088)
    face(relief,x,2.258,-4.823,2.04,.884)
    shadow(x,-4.398,1.82,.81,.039)
  }

  function doors(x){
    // Closed oak leaves. The same collision line crosses every opening.
    box(walnut,x,1.354,-4.775,2.04,2.692,.139)
    box(edge,x,2.631,-4.678,1.946,.135,.122)
    box(oak,x,2.54,-4.687,1.84,.056,.103)
    for(const s of [-1,1]){
      const u=x+s*.423
      box(edge,x+s*.91,1.29,-4.672,.114,2.54,.126)
      box(panelOak,u,1.279,-4.696,.834,2.497,.057)
      for(const [y,h] of [[.47,.636],[1.696,1.40]]){
        box(walnut,u,y,-4.669,.672,h,.033)
        box(edge,u,y,-4.647,.634,h-.042,.036)
        box(panelOak,u,y,-4.651,.553,h-.128,.028)
      }
      box(brass,x+s*.087,1.142,-4.645,.062,.207,.059)
      orb(brass,x+s*.087,1.164,-4.57,.045,.045,.067)
    }
    box(walnut,x,.04,-4.532,1.945,.019,.34)
    shadow(x,-4.377,2.41,.63,.042)
  }

  function sculpture(u){
    const v=-4.394
    for(const [y,h,w] of [[.098,.136,.55],[.193,.054,.494],[.839,1.238,.449],[1.491,.066,.493]])
      box(marble,u,y,v,w,h,w)
    obj(stoneBust(),plaster,u,1.524,v,.01,.01,.01,-.14)
  }

  box(cream,-17.25,5.365,-4.35,18.5,2.57,.28)
  for(const y of [6.32,6.5])box(white,-17.25,y,-4.35,18.5,.135,.5)
  for(const u of [-26.37,-8.13]){
    wall(u,-5.61,2.78,6.65,true)
    box(oak,u,.93,-4.35,.52,1.82,.52)
  }
  let start=-26.5,edgeStart=start
  for(const [index,x] of bays.entries()){
    field(edgeStart,x-1.02)
    edgeStart=x+1.02
    pier(start,x-1.24)
    start=x+1.24
    reveal(x)
    if(index%2)recess(x)
    else doors(x)
  }
  field(edgeStart,-8)
  pier(start,-8)
  // The existing bronze beside Grundloven occupies the last recess.
  sculpture(bays[1])
}
