import * as T from 'three'

let parquet
// Guide p.44: square baskets of parallel staves, alternating by 90°.
// Eight half-metre blocks per 4 m repeat. Every stave gets a different
// cut across the existing timber source, with a fine, dark butt joint.
function basketWeave(g){
 const wood=g.tex('wood_tablediff').image
 const map=g.paint(768,768,c=>{
  c.fillStyle='#63422b';c.fillRect(0,0,768,768)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   c.save()
   c.translate(96*i+48,96*j+48)
   if((i+j)%2)c.rotate(Math.PI/2)
   for(let k=0;k<6;k++){
    const id=(8*j+i)*6+k,x=k*16-48
    c.drawImage(wood,id*137%320,id*89%128,62,256,x,-48,16,96)
    c.fillStyle=`rgba(216,166,107,${.31+.075*Math.sin(id*13.8)+.05*((i+j)%2)})`
    c.fillRect(x,-48,16,96)
    c.fillStyle='#49261067';c.fillRect(x,-48,.8,96)
   }
   c.fillStyle='#40200f88';c.fillRect(-48,-48,96,.86)
   c.restore()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping

 map.anisotropy=8
 return map
}

export function parquetMap(g,width,length){
 parquet??=basketWeave(g)
 const tile=parquet.clone()
 tile.repeat.set(width/4,length/4)
 return tile
}
