// Fold away from the owning room. The velvet pairs pivot inside the
// reveal; splayed pairs pivot at the opposite lip to clear the casing.
const velvet={field:0x28413e,bronze:0x926023,gilt:0xe0ac51,light:0xffdb83}
const ivory={field:0xefe6d5,bronze:0x926023,gilt:0xe0ac51,light:0xffdb83}
const pearl={field:0xd9d8d1,bronze:0x675a50,gilt:0xaba197,light:0xfff8ea}
const thickness=.13

function leaf({point,wood,block},u,sign,width,head,finish,angle){
 const {field,bronze,gilt}=finish
 const pivot=finish===velvet ? .21 : -.21
 const half=width/2,s=Math.sin(angle),c=Math.cos(angle)
 function p(x,y,z){
  const t=half+sign*x
  const [a,b,d]=point(u+sign*(z*c-t*s),y,pivot-t*c-z*s)
  return [a,b,d,x*.76,y*.55]
 }
 blockLeaf(block,p,half)

 function rect(l,r,b,t,d){
  return [p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d)]
 }
 function band(back,front,color){
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   wood(color,back[i],back[j],front[j],front[i])
  }
 }
 // The back stile bears on the jamb at the pivot, not the free edge.
 const hinge=sign*(.03-half)
 for(const y of [.29,head/2,head-.29]){
  const shoe=d=>rect(hinge-.03,hinge+.03,y-.085,y+.085,d)
  band(shoe(0),shoe(.03),gilt)
 }
 const edge=d=>rect(-half,half,.025,head-.015,d)
 band(edge(.03),edge(.045),bronze)
 band(edge(.045),edge(.085),field)
 band(edge(.085),edge(.1),gilt)
 // Finish both faces; the return is visible from the adjoining room.
 for(const face of [-1,1]){
  const depth=h=>thickness/2+face*(.035+h)
  const orient=corners=>face===1?corners:corners.reverse()
  function frame(b,t,inset,h){
   return orient(rect(inset-half,half-inset,b,t,depth(h)))
  }
  let margin=orient(edge(depth(0)))
  for(const [w,h,color] of [[.033,.001,field],[.05,.009,gilt],[.063,0,bronze]]){
   const inner=frame(.025+w,head-.015-w,w,h)
   band(margin,inner,color)
   margin=inner
  }
  wood(field,...margin)
  if(finish===velvet)kitePanels({frame,band,wood,head,half,p,depth,orient,face})
  else fields(frame,band,wood,finish,head)
 }
}

function blockLeaf(block,p,half){
 // Enclose the angled slab and raised panels in one walk blocker.
 const corners=[-half,half].flatMap(x=>[p(x,0,0),p(x,0,thickness)])
 const bounds=i=>{
  const values=corners.map(v=>v[i])
  return [Math.min(...values),Math.max(...values)]
 }
 const [x0,x1]=bounds(0),[z0,z1]=bounds(2)
 block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0)
}

function kitePanels({frame,band,wood,head,half,p,depth,orient,face}){
 const {field,bronze,gilt,light}=velvet
 for(const [b,t] of [[.145,.79],[.89,1.625],[1.725,2.46],[2.56,head-.145]]){
  const ring=(w,h)=>frame(b+w,t-w,.133+w,h)
  let last=ring(0,0)
  for(const [w,h,color] of [
   [.012,.014,bronze],[.037,.018,light],[.062,.004,bronze],
   [.09,.006,field],[.108,.017,gilt],[.126,.009,bronze]
  ]){
   const inner=ring(w,h)
   band(last,inner,color)
   last=inner
  }
  const y=(b+t)/2,w=half-.133-.126,h=(t-b)/2-.126
  const tips=orient([[-w,0],[0,-h],[w,0],[0,h]].map(([x,v])=>p(x,y+v,depth(.009))))
  const peak=p(0,y,depth(.029))
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   wood(0x86501d,tips[i],last[face===1?i:j],tips[j])
   wood(i%2?gilt:light,tips[i],tips[j],peak)
  }
 }
}

// Raised mouldings around a short lower and tall upper field.
function fields(frame,band,wood,{field,bronze,gilt,light},head){
 for(const [b,t] of [[.16,1.04],[1.16,head-.16]]){
  let edge=frame(b,t,.126,0)
  for(const [w,h,color] of [[.018,.014,bronze],[.036,.022,gilt],[.059,.019,light],
      [.082,.006,bronze],[.11,.013,field],[.127,.016,gilt]]){
   const next=frame(b+w,t-w,.126+w,h)
   band(edge,next,color)
   edge=next
  }
  wood(field,...edge)
 }
}

function pair(run,l,r,head,finish,degrees){
 const width=(r-l)/2-.02,angle=degrees*Math.PI/180
 leaf(run,l,1,width,head,finish,angle)
 leaf(run,r,-1,width,head,finish,angle)
}

// One owner per crossing. Use the room boundary, not the ordinal in
// the plan: several rooms also have unconfirmed side openings.
const folds={
 throne:['z1',ivory,18],
 tower:['z0',pearl,0],
 return:['x0',ivory,12],
 abildgaard:['z1',ivory,10],
 books:['x0',ivory,12]
}

export function openDoors(run,l,r,head){
 if(run.id==='velvet')return pair(run,l,r,head,velvet,0)
 const fold=folds[run.id]
 if(!fold)return
 const [side,finish,degrees]=fold
 const [x,,z]=run.point((l+r)/2,0,0)
 if((side[0]==='x'?x:z)===run[side])pair(run,l,r,head,finish,degrees)
}
