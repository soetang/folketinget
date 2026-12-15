import * as T from 'three'

// Fitted cast-iron panels. The central recess leaves the five root flares
// in soil; keep the outer lip just above the surrounding setts.
function casting(c){
  c.translate(256,256)
  const soil=c.createRadialGradient(0,0,45,0,0,126)
  soil.addColorStop(0,'#2d241d')
  soil.addColorStop(.85,'#625346')
  soil.addColorStop(1,'#302c26')
  c.fillStyle=soil
  c.fillRect(-256,-256,512,512)
  function ring(radius,width,color){
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    c.arc(0,0,radius,0,2*Math.PI)
    c.stroke()
  }
  ring(189,134,'#595954')
  ring(125,5,'#88857a')
  ring(132,4,'#363734')
  ring(243,4,'#343634')
  ring(251,6,'#88877d')
  c.lineCap='round'
  for(let i=0;i<64;i++){
    c.rotate(Math.PI/32)
    if(i%16===0){
      c.fillStyle='#252623'
      c.fillRect(123,-1.6,130,3.2)
    }
    c.save()
    c.rotate(Math.PI/64)
    for(const [x,y] of [[143,181],[194,233]]){
      for(const [offset,width,color] of [[2,9,'#88877f'],[0,9,'#292a28'],[-1,5,'#181917']]){
        c.lineWidth=width
        c.strokeStyle=color
        c.beginPath()
        c.moveTo(x,offset)
        c.lineTo(y,offset)
        c.stroke()
      }
    }
    c.restore()
  }
  // Separate seed: wear and loose soil must not move any tree or vehicle.
  let seed=127
  for(let i=0;i<26000;i++){
    seed=seed*16807%2147483647
    const x=seed%512-256,y=Math.floor(seed/512)%512-256
    const d=x*x+y*y<14900?4:2
    c.fillStyle=seed%2?'#e7d4b333':'#120e0b40'
    c.fillRect(x,y,d,d)
  }
}

export function treeGrates({paint,obj}){
  const map=paint(512,512,casting)
  map.anisotropy=8
  const iron=new T.MeshStandardMaterial({map,roughness:.8,metalness:.12})
  function plate(radius,top,raised=false){
    const profile=[[radius,.001],[radius,top-.006],[radius-.009,top],
      [radius-.026,top],[radius-.033,top-.005],[.574,top-.005],
      [.56,top],[.545,top],[.537,raised?.064:.012],[0,raised?.064:.012]]
    const shape=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64)
    const {position,uv}=shape.attributes
    for(let i=0;i<position.count;i++){
      const t=[1,1,.985,.963,.946,.53,.49,.478,.47,0][i%profile.length]
      const a=2*Math.PI*Math.floor(i/profile.length)/64
      uv.setXY(i,.5+.5*t*Math.sin(a),.5+.5*t*Math.cos(a))
    }
    return shape
  }
  const square=plate(.85,.033),quay=plate(1.23,.033),bank=plate(.86,.101,true)
  return (x,z,formal,raised)=>{
    obj(formal?square:quay,iron,x,0,z,1,1,1)
    if(raised)obj(bank,iron,x,0,z,1,1,1)
  }
}