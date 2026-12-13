import * as T from 'three'

const P=Math.PI

export function plasterCast(){
 const pos=[],tint=[],index=[]
 function sheet(rows,cols,point,round=false){
  const first=tint.length
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const [x,y,z,light=1]=point(i,j)
   const a=tint.length
   pos.push(x,y,z);tint.push(light)
   if(j&&(i||round)){
    const b=i?a-1:first+j*cols+cols-1
    index.push(b-cols,a-cols,a,b-cols,a,b)
   }
  }
 }
 // Bake a soft raking light into the cast: the hall has no shadow maps
 // from its windows, and the incised detail needs to read from the aisle.
 function cast(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index.slice())
  g.computeVertexNormals()
  const n=g.attributes.normal,rgb=[]
  for(let i=0;i<tint.length;i++){
   const l=tint[i]*(.61-.194*n.getX(i)+.326*n.getY(i)+.115*n.getZ(i))
   rgb.push(l,l*.937,l*.858)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  pos.length=tint.length=index.length=0
  return g
 }
 // A rounded fillet, limb or lifted hem with a varying section.
 function roll(path,light=1,n=7){
  sheet(path.length,n,(i,j)=>{
   const [x,y,z,r,d=r]=path[j],a=2*P*i/n
   const p=path[j-1]||path[j],q=path[j+1]||path[j]
   const dx=q[0]-p[0],dy=q[1]-p[1],u=r*Math.sin(a)/Math.hypot(dx,dy)
   return [x+dy*u,y-dx*u,z+d*Math.cos(a),light]
  },true)
 }
 // Vertical sections of the casting. A shifting flute phase carries the
 // long folds across the bent knee, then gathers them up under the belt.
 function form(rows,n=12,light=1){
  sheet(rows.length,n,(i,j)=>{
   const [y,x,z,w,d,phase]=rows[j],a=2*P*i/n
   const fold=phase===undefined?0:Math.cos(7*a+phase)
   return [x+w*Math.sin(a),y,z+(d+.032*fold)*Math.cos(a),light*(1+.14*fold)]
  },true)
 }
 // Pose a detail before computing normals and baking the light.
 function pose(matrix,draw){
  const first=pos.length,v=new T.Vector3()
  draw()
  for(let i=first;i<pos.length;i+=3)v.fromArray(pos,i).applyMatrix4(matrix).toArray(pos,i)
 }
 return {sheet,cast,roll,form,pose}
}
