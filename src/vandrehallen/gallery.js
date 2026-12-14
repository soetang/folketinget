import {tintedSurface} from '../render/mesh-surface.js'
import {readingBay} from './reading.js'
import {officeWings} from './office-plan.js'
import {buildOffices} from './offices.js'
import * as T from 'three'

// Five reveals between the chamber landing and the return beside the
// glass case. The paired pale studies occupy the second and fourth bays.
const [folketingSide,landstingSide]=officeWings
const chamber={start:-26.5,end:-8.2,v:-folketingSide.front,bays:[folketingSide.doors[0],-20.8,folketingSide.doors[1],-13.4,-9.7]}

// Keep the newspaper on its existing axis. The outer door belongs one
// pitch beyond its neighbour, leaving the long panel by the portrait arm.
const landsting={start:8.2,end:32.5,v:-landstingSide.front,bays:[9.6,landstingSide.doors[0],readingBay,...landstingSide.doors.slice(1)]}

// Carry the scroll around each corner and into each reveal. Restart
// only on the far jamb; never bridge the open mouth of a bay.
function border(run,{end,v,bays},left,phase){
  for(const x of bays){
    const a=x-.987,b=x+.987
    phase=run(left,v,a,v,phase,1.818)
    run(a,v,a,v-.615,phase,1.818)
    phase=run(b,v-.615,b,v,0,1.818)
    left=b
  }
  return run(left,v,end,v,phase,1.818)
}

export function galleryBorder(run,phase){
  border(run,chamber,-26.52,phase)
  const {start,v}=landsting
  // Match the straight calendar band (u=3, repeat=.99) at the corner.
  const corner=(start-.01-3)/.99
  const turn=run(start-.01,-6.83,start-.01,v,corner)
  border(run,landsting,start-.01,turn)
}

function archLining(){
  // A rounded arris softens the transition into the dark soffit. One
  // indexed lining follows the ellipse and both jambs on both flights.
  // Multiply the plaster tone towards the back without adding maps/lights.
  const points=[],colors=[],faces=[]
  for(const [z,inset,shade] of [[-.009,.001,1],[-.014,.015,.98],
    [-.026,.025,.91],[-.044,.029,.84],[-.38,.029,.72],[-.638,.029,.51]]){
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
  return tintedSurface(points,colors,faces)
}

// Small anonymous stone study. Shape the brow, sockets, nose and beard
// in the head profile rather than repeating the detailed bronze casting.
function stoneBust(){
  const points=[],colors=[],faces=[]
  // Centimetres above the cap: height, half width, front and back.
  function loft(n,rows,detail){
    let previous
    for(const [y,w,front,back] of rows){
      const start=points.length/3
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n,x=Math.sin(a)*w,v=Math.cos(a)
        const offset=detail(Math.abs(x),y)*Math.max(0,v)
        points.push(x,y,(front+back+(front-back)*v)/2+offset)
        // Shade the turned foot, under the chin and across the far cheek.
        const neck=y>=31&&y<41&&w>=10
        const k=(neck?.56:y<10?.63:.79)+.14*Math.sin(a)+Math.min(0,offset)*.16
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
  return tintedSurface(points,colors,faces)
}

export function buildGalleryWall(geometry,timber,rooms,{panelOak,niche,fan,relief,windowLight}){
  const {box,face,obj,orb,shadow}=geometry
  const {cream,white,edge,walnut,oak,brass}=timber
  const {wall,marble}=rooms
  const lining=archLining(),portrait=stoneBust()
  const plaster=new T.MeshStandardMaterial({color:cream,vertexColors:true})

  function pier(start,end,v){
    const w=end-start,x=(start+end)/2
    box(cream,x,2.04,v-.15,w,4.08,.28)
  }

  function field(a,b,v){
    const w=b-a,mid=(a+b)/2,count=Math.max(1,Math.round(w/1.2))
    // Seat the applied rails on the face of the oak. The cap runs
    // through to the back of the board at the exposed aisle return.
    const front=.062
    box(panelOak,mid,.8475,v+.007,w,1.675,.11)
    box(edge,mid,1.75,v+.026,w,.13,.148)
    for(const [y,h,d] of [[.135,.19,.03],[.269,.066,.0225],[1.587,.075,.0225]])
      box(edge,mid,y,v+front+d/2,w,h,d)
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*w/count
      box(walnut,u,.92,v+front,w/count-.15,1.11,.028)
      box(panelOak,u,.92,v+.076,w/count-.21,1.04,.024)
    }
  }

  function reveal(x,v,open){
    obj(niche,cream,x,2.7,v-.64,1,1,3)
    obj(lining,plaster,x,0,v,1,1,1)
    if(open)box(cream,x,3.39,v-.78,2.48,1.38,.28)
    else box(cream,x,2.04,v-.78,2.48,4.08,.28)
    obj(fan,relief,x,2.7,v-.623,1.02,1.01,1)
    for(const s of [-1,1]){
      box(cream,x+s*1.13,1.35,v-.325,.22,2.7,.63)
      // The oak turns into each reveal, then dies into the back lining.
      box(panelOak,x+s*1.013,.917,v-.29,.056,1.774,.70)
      for(const [y,h] of [[.135,.19],[1.75,.13]])box(edge,x+s*.997,y,v-.27,.07,h,.72)
      box(oak,x+s*1.044,.918,v+.07,.098,1.792,.091)
    }
  }

  function recess(x,v){
    box(panelOak,x,.914,v-.586,2.04,1.776,.14)
    for(const y of [.14,1.75])box(edge,x,y,v-.507,2.04,.134,.088)
    face(relief,x,2.258,v-.623,2.04,.884)
    shadow(x,v-.198,1.82,.81,.039)
  }

  function doors(x,v){
    // Closed oak leaves in front of the two historic stair enclosures.
    box(walnut,x,1.354,v-.575,2.04,2.692,.139)
    box(edge,x,2.631,v-.478,1.946,.135,.122)
    box(oak,x,2.54,v-.487,1.84,.056,.103)
    for(const s of [-1,1]){
      const u=x+s*.423
      box(edge,x+s*.91,1.29,v-.472,.114,2.54,.126)
      box(panelOak,u,1.279,v-.496,.834,2.497,.057)
      for(const [y,h] of [[.47,.636],[1.696,1.40]]){
        box(walnut,u,y,v-.469,.672,h,.033)
        box(edge,u,y,v-.447,.634,h-.042,.036)
        box(panelOak,u,y,v-.451,.553,h-.128,.028)
      }
      box(brass,x+s*.087,1.142,v-.445,.062,.207,.059)
      orb(brass,x+s*.087,1.164,v-.37,.045,.045,.067)
    }
    box(walnut,x,.04,v-.332,1.945,.019,.34)
    shadow(x,v-.177,2.41,.63,.042)
  }

  function sculpture(u,turn){
    const v=chamber.v-.16
    for(const [y,h,w] of [[.098,.136,.55],[.193,.054,.494],[.756,1.072,.449],[1.325,.066,.493]])
      box(marble,u,y,v,w,h,w)
    shadow(u,v,.48,.41,1.359)
    obj(portrait,plaster,u,1.358,v,.01,.01,.01,turn)
  }

  function aisle({start,end,v,bays},blind,{doors:open}){
    const mid=(start+end)/2,w=end-start
    box(cream,mid,5.365,v-.15,w,2.57,.28)
    for(const y of [6.32,6.5])box(white,mid,y,v-.15,w,.135,.5)
    let left=start,edgeStart=start
    for(const x of bays){
      field(edgeStart,x-1.02,v)
      pier(left,x-1.24,v)
      reveal(x,v,open.includes(x))
      if(blind.includes(x))recess(x,v)
      else if(!open.includes(x))doors(x,v)
      edgeStart=x+1.02
      left=x+1.24
    }
    field(edgeStart,end,v)
    pier(left,end,v)
  }

  for(const u of [-26.37,chamber.end-.14]){
    wall(u,-5.61,2.78,6.65,true)
    box(oak,u,.93,-4.35,.52,1.82,.52)
  }
  const [,first,,second]=chamber.bays
  aisle(chamber,[first,second],folketingSide)
  sculpture(first,-.14)
  sculpture(second,.18)

  // The return keeps the calendar clear of the innermost door.
  box(cream,8.34,3.325,-6.42,.26,6.65,1.18)
  box(panelOak,8.21,.917,-6.28,.14,1.774,1.18)
  for(const y of [.14,1.75])box(edge,8.18,y,-6.28,.15,.13,1.22)
  aisle(landsting,[readingBay],landstingSide)
  buildOffices(geometry,timber,rooms,windowLight)
}
