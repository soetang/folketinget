import * as T from 'three'

// A virtual reading display within one blind arch. Two narrow banks flank
// the tilted newspaper; only the bottom two shelves cross beneath it.
export const readingBay=17.5
const series=[
  // year, volumes, cloth, spine label, binding pattern
  [1902,7,'#6e3c2c','#381e1f',0],[1938,8,'#414839','#58271c',1],
  [1957,6,'#384150','#262532',2],[1974,7,'#5d2928','#271d16',0],
  [1916,8,'#755433','#63241c',1],[1948,6,'#422a25','#643223',0],
  [1963,7,'#304748','#202820',2],[1982,8,'#393b4e','#373441',2],
  [1925,10,'#4e3026','#5b1d1b',0],[1968,10,'#315157','#271d1a',1]
]

function binding(c,[year,,cloth,label,style],n){
  const bands=[[9,32,89,145,185],[14,20,110,161,176,182],[7,96,189]][style]
  c.fillStyle=cloth;c.fillRect(0,0,50,200)
  const top=[37,29,17][style]
  c.fillStyle=label;c.fillRect(2,top,46,48)
  c.textAlign='center';c.fillStyle='#edca82';c.font='bold 10px Georgia,serif'
  c.fillText(year<1953?'RIGSDAGS':'FOLKETINGS',25,top+13,42)
  c.fillText('TIDENDE',25,top+24,42)
  c.font='bold 14px Georgia,serif';c.fillText(year,25,top+41)
  c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X'][n],25,style===2?84:132)
  for(const y of bands){
    c.fillStyle='#22130692';c.fillRect(0,y,50,5)
    c.fillStyle=style===2?'#b99662':'#e3ba70';c.fillRect(0,y,50,2)
  }
  const roll=c.createLinearGradient(0,0,50,0)
  for(const [p,col] of [[0,'#000b'],[.19,'#fff2'],[.46,'#fff0'],[.88,'#0003'],[1,'#000e']])roll.addColorStop(p,col)
  c.fillStyle=roll;c.fillRect(0,0,50,200)
}

function bindings(c){
  for(const [i,set] of series.entries()){
    for(let n=0;n<set[1];n++){
      c.save();c.translate(i%2*512+n*50,Math.floor(i/2)*204)
      binding(c,set,n)
      c.restore()
    }
  }
  c.fillStyle='#c9ac78';c.fillRect(452,6,36,36)
}

function joinery({box},{walnut,brass,edge},panelOak){
  const center=readingBay
  box(walnut,center,1.24,-6.14,1.85,2.4,.08)
  box(panelOak,center,.286,-5.945,1.84,.49,.35)
  for(const s of [-1,1]){
    const x=center+s*.45
    box(walnut,x,.285,-5.76,.86,.325,.048)
    box(panelOak,x,.285,-5.736,.816,.281,.03)
    box(brass,x,.321,-5.705,.124,.057,.044)
    box(walnut,x,.321,-5.68,.083,.026,.014)
    box(panelOak,center+s*.9,1.497,-5.914,.062,1.89,.457)
    box(edge,center+s*.385,1.497,-5.924,.047,1.89,.436)
    box(edge,center+s*.64,1.91,-5.925,.475,.044,.427)
  }
  for(const y of [.087,.531,2.449])box(panelOak,center,y,-5.914,1.9,.084,.49)
  for(const y of [1.01,1.46])box(edge,center,y,-5.925,1.78,.044,.427)
}

export function buildReadingCase(geometry,timber,panelOak){
  const {paint,obj,rand}=geometry
  joinery(geometry,timber,panelOak)
  const map=paint(1024,1024,bindings)
  map.anisotropy=4
  // Keep the five original cases' seed budget for the desk and actors.
  let remaining=5*7*32
  function sample(){remaining--;return rand()}
  const points=[],uv=[],faces=[]
  for(const [i,[,count]] of series.entries()){
    const x=readingBay+(i>=8?0:i<4?-.639:.639)
    const y=[.573,1.032,1.482,1.932][i%4]
    const width=i>=8?.698:.444
    const height=.297+.062*sample()
    let left=x-width/2
    for(let n=0;n<count;n++){
      const right=x+width*((n+1)/count-.5)+(n===count-1?0:.012*(sample()-.5))
      const top=y+height+.012*sample(),z=-5.84+.047*sample()
      book(left,right-.002,y,top,z,i,n)
      left=right
    }
  }
  for(let i=0;i<remaining;i++)rand()
  const books=new T.BufferGeometry()
  books.setAttribute('position',new T.Float32BufferAttribute(points,3))
  books.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  books.setIndex(faces);books.computeVertexNormals()
  obj(books,new T.MeshStandardMaterial({map}),0,0,0,1,1,1)

  function quad(a,b,c,d,s,t,w=0,h=0){
    const o=points.length/3
    points.push(...a,...b,...c,...d)
    faces.push(o,o+1,o+2,o,o+2,o+3)
    uv.push(s,t-h,s+w,t-h,s+w,t,s,t)
  }

  function book(l,r,y,h,z,i,n){
    const u=(i%2*512+n*50+1)/1024,v=1-(Math.floor(i/2)*204+2)/1024
    const back=z-.24
    quad([l,y,z],[r,y,z],[r,h,z],[l,h,z],u,v,48/1024,196/1024)
    quad([l,h,z],[r,h,z],[r,h,back],[l,h,back],.46,.98)
    quad([l,y,back],[l,y,z],[l,h,z],[l,h,back],u+.036,v-.14)
    quad([r,y,z],[r,y,back],[r,h,back],[r,h,z],u+.036,v-.14)
  }
}
