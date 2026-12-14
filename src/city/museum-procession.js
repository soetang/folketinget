// Sonne frieze facing Prins Jørgens Gård. The oblique museum views show
// groups transporting pale stone, interspersed with crates. These silhouettes
// suggest the procession; the photographs do not resolve individual works.
const groups=[
 // load, centre, porters (signed by position across the panel)
 ['seat',.08,[-1.42,-.97,.91,1.35]],
 ['slab',-.23,[-1.23,-.76,.49,1.19]],
 ['cart',.14,[-1.5,-1.02,1.24]],
 ['pole',.23,[-1.32,-.53,.39,1.15]],
 ['bust',-.35,[-1.35,.67,1.18,1.52]],
 ['slab',.36,[-1.46,-.98,-.38,1.22]],
 ['seat',-.04,[-1.42,-.85,.94,1.46]],
 ['pole',-.12,[-1.47,-.79,.02,.89,1.43]],
 ['cart',-.23,[-1.44,.85,1.29]],
 ['bust',.17,[-1.35,-.84,.93,1.38]]
]
const coats=['#856951','#a99878','#824f43','#696658','#b0966a','#958d7c','#6a5050']
const dark='#433d3b',skin='#a87b5c',stone='#bbb4a1',shade='#81796e'

function polygon(c,color,...points){
  c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
}

function porter(c,{disk,line},x,seed,dir,lift){
  c.save()
  const t=Math.sin(4.21*seed),stride=.18+.115*Math.cos(2.17*seed)
  c.translate(x,1.35)
  c.scale(dir*(.9+.08*t),.91+.065*Math.sin(seed*3.3))
  const coat=coats[seed%coats.length],lean=.11+.135*t
  for(const s of [-1,1]){
    const foot=s*stride
    line(dark,.13,s*.077,.79,foot+.035,.41,foot,.062,foot+.155,.056)
    line('#89735e',.054,s*.092,.73,foot+.058,.41,foot+.011,.16)
  }
  polygon(c,coat,-.27,.53,-.18,.99,lean-.225,1.49,lean-.09,1.61,
    lean+.165,1.52,.194,1.03,.3,.62,.06,.69)
  polygon(c,'#35293268',-.27,.53,-.11,1.07,lean-.16,1.5,.015,1.02,.08,.68)
  line('#ebd8b15e',.047,lean+.095,1.49,.117,1.05,.203,.72)
  line(dark,.048,-.18,1.02,.197,1.04)
  disk(skin,lean,1.695,.131)
  disk(dark,lean-.035,1.766,.132)
  polygon(c,skin,lean+.089,1.748,lean+.179,1.669,lean+.11,1.66)
  line('#d0b48b',.046,lean-.117,1.54,lean+.061,1.46,lean+.111,1.54)
  if(seed%3===0)line(dark,.061,lean-.201,1.79,lean+.19,1.785)
  const hand=lift?1.9+.12*t:1.04+.24*t
  line(dark,.148,lean-.094,1.43,.12,1.2+.22*Number(lift),.426,hand)
  line(coat,.114,lean-.094,1.455,.12,1.235+.22*Number(lift),.426,hand+.024)
  disk(skin,.446,hand+.03,.072)
  c.restore()
}

function wagon({line,disk,rect},u){
  for(const x of [u-.52,u+.52]){
    disk(dark,x,1.614,.289)
    disk('#816349',x,1.614,.227)
    for(let i=0;i<5;i++){
      const dx=.221*Math.cos(i*.628),dy=.221*Math.sin(i*.628)
      line(dark,.031,x-dx,1.614-dy,x+dx,1.614+dy)
    }
    disk('#b18b5d',x,1.614,.067)
  }
  rect('#72513e',u,1.88,1.75,.365)
  for(const y of [1.907,2.067,2.211])rect('#a88356',u,y,1.75,.044)
  line('#72513e',.067,u-.81,1.98,u-1.42,2.28)
}

function load(c,brush,kind,x,k){
  const {disk,line,rect}=brush
  if(kind==='pole'){
    line('#ab8761',.079,-1.69,2.32,1.63,3.54)
    line('#d0af82',.037,-1.66,2.37,1.64,3.58)
    return
  }
  c.save()
  c.translate(x,0)
  c.scale(k%2?-1:1,1)
  if(kind==='slab'){
    c.translate(0,3.09);c.rotate(-.43)
    rect(shade,0,-.105,1.26,.69)
    rect(stone,0,-.035,1.25,.592)
    for(let j=-1;j<2;j++)line('#8b8274',.052,j*.31-.12,.048,j*.31+.086,.429)
  }else if(kind==='cart'){
    polygon(c,shade,-.809,2.25,-.64,2.56,.57,2.8,.74,2.26)
    polygon(c,stone,-.79,2.35,-.61,2.62,-.13,2.74,.215,2.59,.48,2.84,.71,2.37)
    disk(stone,.53,2.89,.156)
  }else{
    polygon(c,shade,-.55,2.26,-.401,2.83,.38,2.85,.54,2.26)
    polygon(c,stone,-.44,2.31,-.23,2.91,-.32,3.16,.22,3.28,.376,2.37)
    disk(stone,.022,3.453,.184)
    line(shade,.058,-.29,3.06,.049,2.75,.266,2.95)
    line('#d4c8b3',.063,.177,3.145,.097,2.45)
    if(kind==='seat')polygon(c,'#aaa292',-.15,2.77,-.644,2.72,-.721,2.29,-.543,2.29,-.44,2.536,.027,2.44)
  }
  c.restore()
}

export function paintProcession(c,brush,u,k){
  const [kind,x,people]=groups[k]
  c.save()
  c.translate(u,0)
  c.lineJoin='round';c.lineCap='round'
  brush.rect('#514742',0,1.24,3.36,.121)
  if(kind!=='slab'&&kind!=='pole')wagon(brush,x)
  else if(kind==='pole')load(c,brush,kind,x,k)
  people.forEach((v,j)=>porter(c,brush,v,7*k+j,v<x?1:-1,kind==='slab'||kind==='pole'&&j>1))
  if(kind!=='pole')load(c,brush,kind,x,k)
  c.restore()
}
