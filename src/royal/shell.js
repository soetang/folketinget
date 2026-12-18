import * as T from 'three'
import {openDoors} from './open-doors.js'
import {stateCove,stateField} from './state-ceilings.js'
import {stairCeiling} from './queens-stair.js'
import {abildgaardFloor} from './abildgaard.js'
import {royalRooms,royalDoors,royalFloor} from './plan.js'

const ivory=0xefe6d5,shade=0xb6a58e,leaf=0xd6a552,glint=0xffdb85,bronze=0x936528
const trim=.24,head=3.35,top=3.84

// Draw only the visible side of the joinery. Duplicate vertices across
// mitres for crisp normals; coordinates at both sides of a joint coincide.
function sheet(geometry,material){
 const xyz=[],uv=[],rgb=[],indices=[],color=new T.Color()
 function vertex([x,y,z,u,v,gain=1]){
  xyz.push(x,royalFloor+y,z)
  uv.push(u,v)
  rgb.push(color.r*gain,color.g*gain,color.b*gain)
 }
 function polygon(tint,...points){
  const first=xyz.length/3
  color.setHex(tint)
  for(const p of points)vertex(p)
  for(let i=2;i<points.length;i++)indices.push(first,first+i-1,first+i)
 }
 // Only flat fields can share vertices across courses.
 function grid(tint,columns,rows,sample){
  const n=columns.length
  color.setHex(tint)
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
   const k=xyz.length/3
   vertex(sample(columns[i],rows[j]))
   if(i&&j)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
  }
 }
 function submit(){
  geometry.obj(geometry.texturedTriangles(xyz,uv,indices,rgb),material,0,0,0,1,1,1)
 }
 return {polygon,grid,submit}
}

// Local axes: along the wall to the viewer's right, up, into the room.
// The plan line is the centre of a partition, including inside the reveal.
function wallRun(room,x,z,dx,dz,length){
 const point=(u,y,d,gain=1)=>[x+dx*u-dz*d,y,z+dz*u+dx*d,u*.65,y*.55,gain]
 const openings=[]
 for(const [px,pz,width] of royalDoors){
  const u=(px-x)*dx+(pz-z)*dz
  if((px-x)*dz!==(pz-z)*dx||u<=0||u>=length)continue
  openings.push([u-width/2,u+width/2])
 }
 openings.sort(([a],[b])=>a-b)
 const cuts=[0,...openings.flatMap(([l,r])=>[l-trim,r+trim]),length]
 return {...room,point,length,cuts,openings}
}

function edge(run,a,b,y,d){
 const l=a===0?d:a,r=b===run.length?b-d:b
 return [run.point(l,y,d),run.point(r,y,d)]
}

function course(run,a,b,profile){
 let last
 for(const [y,d,color] of profile){
  const pair=edge(run,a,b,y,d)
  if(last)run.wood(color,...last,pair[1],pair[0])
  last=pair
 }
}

// Mitred bolection, gilt slip, shadow groove, then the raised centre.
function panel({point,wood},left,right){
 function frame(inset,depth){
  const l=left+inset,r=right-inset,b=.19+inset,t=.85-inset
  return [point(l,b,depth),point(r,b,depth),point(r,t,depth),point(l,t,depth)]
 }
 let outer=frame(0,.17)
 for(const [inset,d,color] of [
  [.063,.17,ivory],[.084,.19,0xfff6df],[.098,.192,leaf],
  [.115,.156,shade],[.145,.176,0xdaceb9]
 ]){
  const inner=frame(inset,d)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   wood(color,outer[i],outer[j],inner[j],inner[i])
  }
  outer=inner
 }
 wood(0xe7ddcb,...outer)
}

const plinth=[[0,.22],[.085,.22,0x675044],[.1,.204,bronze],[.15,.204,shade],
 [.166,.21,ivory],[.19,.17,0xf9eed8]]
const rail=[[.85,.17],[.874,.185,shade],[.891,.185,leaf],[.91,.198,ivory],
 [.928,.22,shade],[.966,.22,ivory],[.98,.207,leaf],[1,.12,0xfff8ea]]

function wainscot(run,a,b){
 const left=a||.17,right=b===run.length?b-.17:b
 const count=Math.max(1,Math.round((right-left)/1.65))
 let start=a
 for(let i=1;i<=count;i++){
  const stop=i===count?b:left+(right-left)*i/count
  course(run,start,stop,plinth)
  panel(run,start||left,stop===run.length?right:stop)
  course(run,start,stop,rail)
  start=stop
 }
}

function cornice(run){
 const {h,length}=run
 course(run,0,length,[
  [h-.4,.12],[h-.385,.161,bronze],[h-.36,.161,leaf],[h-.336,.185,ivory],
  [h-.30,.174,shade],[h-.26,.18,0xe4d6be],[h-.207,.207,ivory],
  [h-.18,.246,0xfff8e9],[h-.16,.246,leaf],[h-.146,.29,shade],
  [h-.102,.29,ivory],[h-.076,.314,0xd8c6a9],[h-.06,.34,leaf],
  [h-.024,.34,ivory],[h,.38,0xe6d6bc]
 ])
}

// Each contour traces an inverted U. Its two upper corners are cut on
// the diagonal, so the profile continues from jamb to lintel without caps.
const lining=[
 [0,0],[0,.077,0xcdbb9e],[0,.096,bronze],[0,.113,leaf],
 [0,.205,ivory],[0,.23,glint]
]
const casing=[
 [.017,.249,leaf],[.034,.249,glint],[.046,.228,bronze],
 [.063,.228,shade],[.076,.24,ivory],[.105,.24,0xfff5dd],
 [.116,.246,leaf],[.124,.246,glint],[.136,.24,bronze],[.173,.24,ivory],
 [.19,.26,leaf],[.214,.26,glint],[.228,.25,bronze],[trim,.23,ivory]
]
const crown=[[head+trim,.23],[3.61,.25,bronze],[3.637,.25,leaf],
 [3.657,.216,ivory],[3.748,.216,0xe1d1b3],[3.764,.24,bronze],
 [3.782,.24,glint],[3.797,.26,shade],[3.827,.26,ivory],[top,.12,leaf]]

// Outer returns butt directly to skirting and chair rail, then to plaster.
function returns({point,wood},u,left){
 function cap(y0,y1,d0,d1,e0,e1){
  const corners=[point(u,y0,d0),point(u,y0,e0),point(u,y1,e1),point(u,y1,d1)]
  wood(shade,...(left?corners:corners.reverse()))
 }
 let last
 for(const [y,d] of [...plinth,...rail,[head+trim,.12]]){
  if(last)cap(last[0],y,last[1],d,.23,.23)
  last=[y,d]
 }
 for(let i=1;i<crown.length;i++){
  const [y,d]=crown[i-1],[t,e]=crown[i]
  if(t===top){
   const end=[point(u,y,.12),point(u,y,d),point(u,t,e)]
   wood(shade,...(left?end:end.reverse()))
  }else cap(y,t,.12,.12,d,e)
 }
}

function portal(run,l,r){
 const {point,wood}=run
 let last
 for(const [w,d,color] of [...lining,...casing]){
  const path=[point(l-w,0,d),point(l-w,head+w,d),point(r+w,head+w,d),point(r+w,0,d)]
  if(last)for(let i=0;i<3;i++)wood(color,last[i],last[i+1],path[i+1],path[i])
  last=path
 }
 returns(run,l-trim,true)
 returns(run,r+trim,false)
 course(run,l-trim,r+trim,crown)
 // Only the velvet room owns these pairs, including the hall threshold.
 if(run.id==='velvet')openDoors(run,l,r,head)
}

// Cut the floor to the mouldings rather than placing a second sill over it.
// Use world coordinates for both texture maps right through every threshold.
function floorPoint([x,y,z],gain=1){
 return [x,y,z,x/2.5,-z/2.5,gain]
}

// Use the last 8 cm of the floor itself for the skirting contact.
// Fade the ends of the casing out towards the clear opening.
const skirting=.65
function floorStrip(run,l,r,d0,d1,left=skirting,right=skirting){
 const {point,floor,centre,length}=run
 const a=floorPoint(point(l,0,d0),left),b=floorPoint(point(r,0,d1),right)
 const c=floorPoint(point(r===length-.22?length-.3:r,0,.3))
 const d=floorPoint(point(l===.22?.3:l,0,.3))
 floor(0xffffff,a,d,c,b)
 // The stair builder fills the inner rectangle around the open well.
 if(run.id!=='queen')floor(0xffffff,d,centre,c)
}

function threshold(run,l,r){
 const {floor,point}=run
 for(let i=1;i<lining.length;i++){
  const a=lining[i-1][1],b=lining[i][1]
  floor(0xffffff,...[point(l,0,a),point(l,0,b),point(r,0,b),point(r,0,a)].map(p=>floorPoint(p)))
 }
 floorStrip(run,l,r,.23,.23,1,1)
 const fade=u=>1-(1-skirting)*u/trim
 let w=0,d=.23
 for(const [u,e] of casing){
  floorStrip(run,l-u,l-w,e,d,fade(u),fade(w))
  floorStrip(run,r+w,r+u,d,e,fade(w),fade(u))
  w=u;d=e
 }
}

// Keep the falloff in metres, not in fractions of a wall. Only real
// room corners shade the field; cuts above jambs share the same profile.
function plasterField({length,h,wall,grid,point},a,b,base){
 const l=a||.12,r=b===length?b-.12:b,cap=h-.4
 if(cap<=base)return
 const columns=[l,...[.25,.78,length-.78,length-.25].filter(x=>x>l&&x<r),r]
 const rows=[[base,base===1?.79:1]]
 if(base===1)rows.push([1.13,.96],[1.39,1])
 for(const [y,gain] of [[cap-.53,1],[cap-.13,.9],[cap,.7]]){
  if(y>base)rows.push([y,gain])
 }
 grid(wall,columns,rows,(u,[y,gain])=>{
  const distance=Math.min(u,length-u)-.12
  const corner=1-.19*Math.max(0,1-distance/.66)**2
  return point(u,y,.12,gain*corner)
 })
}

// The plaster turns from the outermost cornice bead onto the ceiling.
// Nested mitred bands keep all four edges continuous at the corners.
function ceilingField({x0,x1,z0,z1,h,plaster}){
 let outer
 for(const [inset,gain] of [[.38,.72],[.5,.9],[.91,1]]){
  const inner=[[x0+inset,z0+inset],[x1-inset,z0+inset],
   [x1-inset,z1-inset],[x0+inset,z1-inset]].map(([x,z])=>[x,h,z,0,0,gain])
  if(outer)for(let i=0;i<4;i++){
   const j=(i+1)%4
   plaster(0xf6efdf,outer[i],outer[j],inner[j],inner[i])
  }
  outer=inner
 }
 plaster(0xf6efdf,...outer)
}

// The return overlooks the stair well. Its rail and soffit are built
// from the stair side; keep the two short wall ends and the floor here.
function overlook(run,a,b){
 const {x1}=run
 const l=x1+22.9,r=x1+31
 for(const [u,v] of [[a,l],[r,b]]){
  plasterField(run,u,v,1)
  wainscot(run,u,v)
 }
 plasterField(run,l,r,5.8)
 floorStrip(run,a,l,.22,.22)
 floorStrip(run,l,r,.22,.22,1,1)
 floorStrip(run,r,b-.22,.22,.22)
}

function side(run,stair){
 const {cuts,length,openings}=run
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i]
  if(stair&&b===length){
   overlook(run,a,b)
   continue
  }
  plasterField(run,a,b,i%2?1:top)
  if(i%2){
   wainscot(run,a,b)
   floorStrip(run,a||.22,b===length?b-.22:b,.22,.22)
  }
 }
 for(const [l,r] of openings){
  portal(run,l,r)
  threshold(run,l,r)
 }
 run.crownFinish(run)
}

function shellRoom(geometry,materials,room,block){
 const {x0,x1,z0,z1}=room
 const plaster=sheet(geometry,materials.plaster),wood=sheet(geometry,materials.wood)
 const floor=sheet(geometry,materials.floor)
 const centre=floorPoint([(x0+x1)/2,0,(z0+z1)/2])
 // Only the stair enclosure rises above the upper threshold.
 const h=room.id==='queen'?stairCeiling:room.h
 const decorated=room.id==='table'||room.id==='abildgaard'
 const crownFinish=decorated?stateCove:cornice
 const base={...room,block,h,centre,crownFinish,grid:plaster.grid,plaster:plaster.polygon,wood:wood.polygon,floor:floor.polygon}
 const width=x1-x0,depth=z1-z0
 side(wallRun(base,x0,z0,1,0,width))
 side(wallRun(base,x1,z0,0,1,depth))
 side(wallRun(base,x1,z1,-1,0,width),room.id==='return')
 side(wallRun(base,x0,z1,0,-1,depth))
 if(decorated)stateField(base,geometry)
 else ceilingField(base)
 plaster.submit()
 wood.submit()
 floor.submit()
}

export function buildRoyalShell(geometry,timber,block){
 const floor=geometry.surface('herringbone_parquet',1,1)
 floor.roughness=.38
 floor.normalScale.setScalar(.6)
 const plaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 const wood=new T.MeshStandardMaterial({vertexColors:true,map:timber.chamberFinish.oak.map,roughness:.42})
 const marble=geometry.surface('marble_01',1,1,0xfff9ef)
 const inlay=abildgaardFloor(geometry)
 for(const surface of [floor,marble,inlay])surface.vertexColors=true
 const finishes={abildgaard:inlay,return:marble,queen:geometry.mat(0x80212a)}
 for(const room of royalRooms)shellRoom(geometry,{floor:finishes[room.id]??floor,plaster,wood},room,block)
}
