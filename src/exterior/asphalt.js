import * as T from 'three'

// One shared 1.6 m tile, independent of lane markings or repairs.
// Finite differences wrap at both edges so the aggregate has no tile seams.
function crushedStone(){
  const n=256,stone=new Uint8Array(n*n),pixels=new Uint8Array(n*n*4)
  let seed=298741
  for(let i=0;i<stone.length;i++){
    seed=Math.imul(seed,1664525)+1013904223|0
    stone[i]=seed>>>25
  }
  const at=(x,y)=>stone[(y&255)*n+(x&255)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x)
    pixels[i]=128+(at(x-1,y)-at(x+1,y))*.59
    pixels[i+1]=128+(at(x,y-1)-at(x,y+1))*.59
    pixels[i+2]=pixels[i+3]=255
  }
  const grain=new T.DataTexture(pixels,n,n)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true
  grain.anisotropy=4
  grain.needsUpdate=true
  return grain
}

let aggregate
export function roadSurface(map,width,depth,roughness=.95){
  aggregate??=crushedStone()
  const normalMap=aggregate.clone()
  normalMap.repeat.set(width/1.6,depth/1.6)
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,normalMap,roughness,normalScale:new T.Vector2(.47,.47)})
}
