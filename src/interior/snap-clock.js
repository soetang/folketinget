import * as T from 'three'

// Frames 40 and 54: square dial over two calendar panes.
export function snapClock(paint){
 const map=paint(192,256,c=>{
  c.fillStyle='#efece1';c.fillRect(0,0,192,256)
  c.fillStyle='#393534';c.fillRect(15,15,162,162)
  c.beginPath();c.arc(96,96,77,0,2*Math.PI)
  c.fillStyle='#dadcd4';c.fill()
  c.fillStyle='#302c28'
  for(const x of [38,116])c.fillRect(x,199,38,34)
  c.translate(96,96)
  for(let i=0;i<60;i++){
   if(i%5)c.fillRect(-1,-74,2,6)
   else c.fillRect(-3,-74,6,14)
   c.rotate(Math.PI/30)
  }
  c.fillRect(-3,-60,6,68);c.fillRect(-7,-4,51,8)
 })
 return new T.MeshBasicMaterial({map})
}
