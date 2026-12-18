// The leaves stand at right angles to the partition, in the reveal.
// Signed jamb offset goes into the opening; d goes into the owning room.
const ebony=0x28413e,bronze=0x926023,gilt=0xe0ac51,light=0xffdb83
const pivot=.21,thickness=.13

function leaf({point,wood,block},u,sign,width,head){
 const half=width/2,mid=pivot-half
 function p(x,y,z){
  const [a,b,c]=point(u+sign*z,y,mid-sign*x)
  return [a,b,c,x*.76,y*.55]
 }
 const [x,,z]=p(0,0,thickness/2),[a,,b]=p(half,0,thickness)
 block(x,z,2*Math.abs(a-x),2*Math.abs(b-z))

 function rect(l,r,b,t,d){
  return [p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d)]
 }
 function band(back,front,color){
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   wood(color,back[i],back[j],front[j],front[i])
  }
 }
 // The hinge shoes sit on the jamb and meet the back stile.
 for(const y of [.29,head/2,head-.29]){
  const shoe=d=>rect(sign*(half-.04)-.03,sign*(half-.04)+.03,y-.085,y+.085,d)
  band(shoe(0),shoe(.03),gilt)
 }
 const edge=d=>rect(-half,half,.025,head-.015,d)
 band(edge(.03),edge(.045),bronze)
 band(edge(.045),edge(.085),ebony)
 band(edge(.085),edge(.1),gilt)
 // A narrow gilt margin surrounds four stepped panels. Their folded
 // kite facets catch the light even when seen nearly edge-on.
 for(const face of [-1,1]){
  const depth=h=>thickness/2+face*(.035+h)
  const orient=corners=>face===1?corners:corners.reverse()
  function frame(b,t,inset,h){
   return orient(rect(inset-half,half-inset,b,t,depth(h)))
  }
  let margin=orient(edge(depth(0)))
  for(const [w,h,color] of [[.033,.001,ebony],[.05,.009,gilt],[.063,0,bronze]]){
   const inner=frame(.025+w,head-.015-w,w,h)
   band(margin,inner,color)
   margin=inner
  }
  wood(ebony,...margin)
  for(const [b,t] of [[.145,.79],[.89,1.625],[1.725,2.46],[2.56,head-.145]]){
   const ring=(w,h)=>frame(b+w,t-w,.133+w,h)
   let last=ring(0,0)
   for(const [w,h,color] of [
    [.012,.014,bronze],[.037,.018,light],[.062,.004,bronze],
    [.09,.006,ebony],[.108,.017,gilt],[.126,.009,bronze]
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
}

export function openDoors(run,l,r,head){
 const width=(r-l)/2-.02
 leaf(run,l,1,width,head)
 leaf(run,r,-1,width,head)
}
