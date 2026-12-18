import * as T from 'three'
import {eastGap,westGap} from './harbour-plan.js'
import {knippelsbro,bridgeSides,bridgeLanes,bridgeSection,crossing,along,across,
  westPier,eastPier,westTower,eastTower} from './knippelsbro-plan.js'
import {islandBank,cityBank,borsgade,vindebrogade} from './waterfront-plan.js'

const ash=0x79746e,chalk=0xe1d7bc,slate=0x40464a
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
const middle=([a,b])=>mix(a,b,.5)
const span=([x,z],[u,v])=>Math.hypot(u-x,v-z)
const band=([a,b],[c,d])=>[a,c,d,b]

function normal([x,z],[u,v]){
  const l=Math.hypot(u-x,v-z)
  return [(z-v)/l,(u-x)/l]
}

// Cut each skew bank five metres either side of the bridge axis.
function lane([a,b],[nx,nz]){
  const width=(b[0]-a[0])*nx+(b[1]-a[1])*nz
  return [mix(a,b,.5-5/width),mix(a,b,.5+5/width)]
}

function offset([x,z],[nx,nz],r){
  return [x+r*nx,z+r*nz]
}

function mitre([a,b],[c,d]){
  const k=1/(1+a*c+b*d)
  return [(a+c)*k,(b+d)*k]
}

// Follow the outside of each bend, lapping just under the through road.
// Vindebrogade widens from four to five metres at the Højbro junction.
function mouth(i,left,right){
  const a=borsgade[i-1]||vindebrogade.at(-1),b=borsgade[i],c=borsgade[i+1]
  const u=normal(a,b),v=normal(b,c)
  const t=(left-a[0])/(b[0]-a[0])
  const corner=offset(b,mitre(u,v),-4.95)
  const first=i===0?mitre(normal(vindebrogade.at(-2),a),u):u
  const p=mix(offset(a,first,i===0?-3.95:-4.95),corner,t)
  const q=mix(corner,offset(c,v,-4.95),(right-b[0])/(c[0]-b[0]))
  return [p,corner,q]
}

export function buildCanalBridges(geometry,{asphalt,line,lay,course,block}){
  const {obj,iron,box,cyl,green,orb}=geometry
  const glass=new T.MeshBasicMaterial({color:0xfff0ce})
  const slabs=[],walks=[],roads=[],aprons=[],paint=[],plinths=[],sills=[]
  // Paired bank stations in palace metres, simplified from
  // © OpenStreetMap contributors (ODbL). Keep the quay rail gaps identical.
  canal(4,5,mouth(0,-135,-121),[[-161,-134]],true) // Højbro
  canal(10,10,mouth(8,34,50),[[28,-204],[30.6,-226]]) // Holmens Bro
  canal(14,16,mouth(13,189,205),[[145.8,-278.8]]) // Børsbroen
  harbourBridge()

  solid(slate,slabs,-.76,-.025)
  solid(0xb7afa2,walks,-.025,.135)
  solid(asphalt,roads,-.025,.014)
  lay(asphalt,aprons,.013)
  lay(chalk,paint,.028)
  course(plinths,.23,.135,.355,ash)
  course(sills,.54,-2.16,-.76,ash)

  function solid(m,paths,bottom,top){
    const shapes=paths.map(path=>new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z))))
    const g=new T.ExtrudeGeometry(shapes,{depth:top-bottom,bevelEnabled:false})
    obj(g,m,0,bottom,0,1,1,1,0,-Math.PI/2)
  }

  function canal(i,j,join,exit,lamps=false){
    const near=islandBank.slice(i,i+2),far=cityBank.slice(j,j+2)
    const a=middle(near),b=middle(far),axis=normal(a,b)
    const start=lane(near,axis),finish=lane(far,axis)
    deck([near,far],[start,finish])
    roads.push(band(start,finish))
    aprons.push([...join,start[1],start[0]])
    continuation(finish,b,exit)
    for(const d of [-4.45,0,4.45]){
      const mark=([p,q])=>[-.065,.065].map(r=>mix(p,q,.5+(d+r)/10))
      paint.push(band(mark(start),mark(finish)))
    }
    if(lamps)for(const side of [0,1]){
      const p=mix(near[side],start[side],.44),q=mix(far[side],finish[side],.44)
      for(const t of [.06,.94])lightBridge(mix(p,q,t),Math.atan2(axis[0],axis[1]))
    }
  }

  function continuation(first,centre,path){
    let section=first
    for(const [i,p] of path.entries()){
      const n=normal(centre,p),next=path[i+1]
      const direction=next?mitre(n,normal(p,next)):n
      const end=[-5,5].map(r=>offset(p,direction,r))
      aprons.push(band(section,end))
      centre=p
      section=end
    }
  }

  function deck(edges,lanes){
    const strip=sections=>[...sections.map(p=>p[0]),...sections.map(p=>p[1]).reverse()]
    slabs.push(strip(edges))
    for(const side of [0,1]){
      walks.push(strip(edges.map((p,i)=>[p[side],lanes[i][side]])))
      parapet(edges.map(p=>p[side]),false)
    }
    for(const [a,b] of [[edges[0],edges[1]],[edges.at(-1),edges.at(-2)]]){
      const ends=a.map((p,i)=>mix(p,b[i],.7/span(p,b[i])))
      sills.push([mix(...ends,.025),mix(...ends,.975)])
    }
  }

  function parapet(path,harbour){
    plinths.push(path)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],length=span(a,b)
      const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),[x,z]=mix(a,b,.5)
      const n=Math.ceil(length/(harbour?3.4:3))
      for(const h of [.46,1.27])box(iron,x,h,z,length,.077,.077,yaw)
      for(let j=0;j<n;j++){
        const [u,v]=mix(a,b,j/n)
        if(j||i>1)box(iron,u,.83,v,.09,.96,.095,yaw)
        if(harbour)continue
        const [p,q]=mix(a,b,(j+1)/n)
        line(iron,[u,.46,v],[p,1.27,q],.029)
        line(iron,[u,1.27,v],[p,.46,q],.029)
      }
    }
    for(const [u,v] of [path[0],path.at(-1)]){
      box(0xa79682,u,.8,v,.57,1.09,.57)
      box(0xc5b6a2,u,1.36,v,.62,.09,.62)
    }
  }

  function lightBridge([x,z],yaw){
    block(x,z,.52,.52)
    cyl(iron,x,.475,z,.26,.68,.18)
    cyl(iron,x,2.235,z,.115,3.35,.078)
    box(iron,x,3.745,z,.7,.08,.08,yaw)
    for(const s of [-1,1]){
      const u=x+s*.32*Math.cos(yaw),v=z-s*.32*Math.sin(yaw)
      cyl(iron,u,3.925,v,.065,.37)
      cyl(glass,u,4.295,v,.145,.49,.21,6)
      cyl(green,u,4.645,v,.27,.25,.06,6)
      orb(iron,u,4.795,v,.057,.091,.057)
    }
  }

  function harbourBridge(){
    slabs.push(knippelsbro)
    solid(ash,[westPier,eastPier],-2.16,-.76)
    // Keep the entire swept road open. End seams run through the
    // sidewalk survey nodes, independently of the skewed axis.
    for(const [side,edge] of bridgeSides.entries()){
      const lane=bridgeLanes.map(pair=>pair[side])
      const a=knippelsbro[side?1:4],b=knippelsbro[side?13:10]
      walks.push([...edge,b,...lane.slice().reverse(),a])
      approach(side,[edge[0],a,lane[0]],crossing[0])
      approach(side,[edge.at(-1),b,lane.at(-1)],borsgade.at(-2))
      parapet(handrail(edge,side),true)
    }
    // Seat both ends 1.15 m into the water. Follow the actual corner
    // beneath the south walk rather than flattening the east wall.
    for(const [i,gap] of [westGap,eastGap].entries()){
      const inset=gap.map(p=>along(p,i?-1.15:1.15))
      inset[0]=mix(inset[0],inset[1],.045)
      inset[inset.length-1]=mix(inset.at(-1),inset.at(-2),.045)
      sills.push(inset)
    }
    tower(westTower)
    tower(eastTower)
  }

  function approach(side,end,p){
    const {at,r}=bridgeSection(p),s=side?1:-1
    walks.push([...end,at(s*r),at(s*(r+2.8))])
  }

  // The western tower intrudes slightly over the deck edge. Return the
  // railing around its landward face; there is no corresponding east jog.
  function handrail(edge,side){
    if(side)return edge
    const a=edge.at(-2),b=edge.at(-1)
    const at=(x,d)=>across(mix(a,b,(x-a[0])/(b[0]-a[0])),d)
    return [...edge.slice(0,-1),at(341,0),at(342.5,1.05),at(352,1.05),at(353.5,0),b]
  }

  // The two metal houses have different plans. The platform and roof
  // project beyond the walls; the heights retain the old skyline.
  function tower(outline){
    const [x,z]=outline.reduce(([x,z],[a,b])=>[x+a/outline.length,z+b/outline.length],[0,0])
    const ring=k=>outline.map(([u,v])=>[x+k*(u-x),z+k*(v-z)])
    solid(ash,[ring(1.05)],-.76,.2)
    solid(0x53847b,[outline],.2,7.32)
    solid(chalk,[ring(1.12)],7.32,7.64)
    solid(0x3c5357,[ring(.94)],7.64,9.4)
    solid(0x41665e,[ring(1.12)],9.4,9.64)
  }
}
