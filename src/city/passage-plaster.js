import {stoneGrain} from './slotskirke.js'

// View6: pale, uneven lime. Unroll each interior face in metres, reserving
// a white corner for the exterior and mortar faces of the same solid.
export function passagePlaster(paint,render,length,width,kind){
  const barrel=kind==='barrel',wall=kind==='wall'
  const scale=barrel?64:128
  const pixels=m=>64*Math.ceil((m*scale+32)/64)
  const w=pixels(length),h=pixels(width)
  const material=render.clone()
  material.map=paint(w,h,c=>{
    let seed=wall?932:614
    const grit=()=>((seed=seed*16807%2147483647)/2147483647)-.5
    const grain=stoneGrain(w,h,grit)
    const image=c.createImageData(w,h),p=image.data
    for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){
      const z=Math.abs((k+.5-w/2)/scale),y=width/2+(h/2-j-.5)/scale
      const end=barrel?Math.min(z,length/2-.27-z)-.18:length/2-z
      const edge=Math.max(0,Math.min(end,y,width-y))
      const contact=36/(1+(edge/.078)**2)
      const tone=245+13*grain[i]+22*grit()-contact
      p[i*4]=tone
      p[i*4+1]=tone
      p[i*4+2]=tone
      p[i*4+3]=255
    }
    c.putImageData(image,0,0)
    c.fillStyle='#fff'
    c.fillRect(0,0,12,12)
  })
  material.map.anisotropy=4
  function project(g,point){
    const {position,normal,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const at=point(position,normal,i)
      if(at)uv.setXY(i,.5+at[0]*scale/w,.5+(at[1]-width/2)*scale/h)
      else uv.setXY(i,0,1)
    }
  }
  return {material,project}
}
