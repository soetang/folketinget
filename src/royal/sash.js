import * as T from 'three'

// Only a soft band of reflected court light below the sky. The gallery
// above the hall looks out over it, not at a second copy of the facade.
function windowView(c,phase,high){
 const sky=c.createLinearGradient(0,0,0,256)
 sky.addColorStop(0,high?'#acc6df':'#bcd3e6')
 sky.addColorStop(.54,'#edf6ff')
 sky.addColorStop(.73,'#fffef7')
 sky.addColorStop(1,high?'#e1edf3':'#a8b8c5')
 c.fillStyle=sky
 c.fillRect(0,0,256,256)
 if(!high){
  const light=c.createLinearGradient(0,195,0,256)
  light.addColorStop(0,'#8da5bb00')
  light.addColorStop(.32,'#89a3bba6')
  light.addColorStop(.49,'#eff2f5aa')
  light.addColorStop(1,'#e1d6c860')
  c.fillStyle=light
  c.fillRect(0,195,256,61)
 }
 const wash=c.createLinearGradient(0,0,256,0)
 wash.addColorStop(0,'#7e79715e')
 wash.addColorStop(.36+.2*phase,'#fffcf364')
 wash.addColorStop(1,'#82776559')
 c.fillStyle=wash
 c.fillRect(0,0,256,256)
 // A slight difference in transmission at each putty edge.
 for(let j=0;j<8;j++)for(let i=0;i<4;i++){
  const x=i*64,y=j*32
  c.fillStyle=`rgba(92,118,138,${.033+.03*Math.sin(5*i+2*j+phase)})`
  c.fillRect(x,y,64,32)
  const edge=c.createLinearGradient(x,y,x+64,y)
  edge.addColorStop(0,'#55667570')
  edge.addColorStop(.09,'#93a4ae12')
  edge.addColorStop(.84,'#fffdf704')
  edge.addColorStop(1,'#66748154')
  c.fillStyle=edge
  c.fillRect(x,y,64,32)
  c.fillStyle='#74879542'
  c.fillRect(x,y,64,2)
  c.fillStyle='#fffef27a'
  c.fillRect(x,y+30,64,2)
 }
}

export function daylight(g,phase=0,high=false){
 const map=g.paint(256,256,c=>windowView(c,phase,high))
 map.anisotropy=6
 return new T.MeshBasicMaterial({map})
}

// Face the meeting stile and the transom separately, clear of the fine bars.
export function meetingBars(box,u,y,d,width,height,rail){
 box(0xb5aa98,u,y,d,.081,height,.043)
 box(0xfff6e2,u,y,d+.024,.052,height,.018)
 box(0xb5aa98,u,rail,d+.021,width,.104,.04)
 box(0xfff6e2,u,rail+.008,d+.046,width,.074,.022)
 for(const s of [-1,1]){
  box(0xe1d6c2,u+s*.04,y,d-.009,.024,height,.021)
  box(0xe1d6c2,u,rail+s*.053,d+.004,width,.023,.023)
 }
}
