import * as T from 'three'

const P=Math.PI

export function buildNave(geometry,timber,rooms,{pmFrames,pmPrints,basket}){
const {rand,surface,shapes,obj,box,orb,face,cyl,paint,shadow,iron}=geometry
const {glow,edge,walnut,cream,white,leather,brass,panelFinish,oak}=timber
const {guardPier,hearthPier,chamberPortal,marble,blackMarble,plaque,wall,portalWall}=rooms

// The end bays stop half a metre short of the regular grid. Share
// their actual centres and half spans with the furniture clearances.
// The lift consumes the first bay of the Folketing flight.
const windowPlaces=[[-23.75,2.75],[-18,3],[12,3],[18,3],[23.75,2.75]]
// First-floor plan, Rigsdagen paa Christiansborg (1926): two square
// piers stand clear of the wall opposite the hearth. Set them back
// from the stair reveals to keep light visible along the arcade.
const revealFront=4.72,arcadeFront=5.38
const windowResponds=[
  [-26.265,.47],[-21,.94],[-15,.94],
  [-3,.94,arcadeFront],[3,.94,arcadeFront],
  [9,.94],[15,.94],[21,.94],[26.265,.47]
]
{
// Vandrehallen. The nave runs along local X. Each flight has a clear
// four-metre throat and both its landings are open.
// Fine aggregate terrazzo, independent of the scene's layout seed.
const grit=paint(768,768,c=>{
  c.fillStyle='#b8ad9e';c.fillRect(0,0,768,768)
  let seed=341
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<96000;i++){
    c.fillStyle=i%3?'#fff9e64d':'#473e3652'
    c.fillRect(next()*768,next()*768,next()*3,1+next()*2)
  }
})
grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.anisotropy=8;grit.repeat.set(2,2)
const paving=new T.MeshStandardMaterial({map:grit,roughness:.36})
// The window arcade is on +Z. One low-frequency field spans all the
// terrazzo slabs, including the narrow walk behind the lift at x=-12.
const navePaving=paving.clone()
{
  const w=256,h=72,data=new Uint8ClampedArray(w*h*4)
  const bell=t=>Math.exp(-t*t)
  for(let i=0;i<w;i++){
    const x=53*((i+.5)/w-.5),u=Math.abs(x)
    const bay=Math.round(x/6)*6
    const light=bay===-12?0:.5+.5*Math.cos((x-bay)*P/3)
    const end=T.MathUtils.smoothstep(u,24.5,26.4)
    for(let j=0;j<h;j++){
      const z=15.2*((j+.5)/h-.5),v=Math.abs(z)
      // Occlusion at the two long rails and the closed end of each well.
      // Let the light carry across the open threshold at the stair head.
      const rail=Math.min(Math.max(8.34-u,u-22.34,Math.abs(v-2.02)),
                          Math.max(Math.abs(u-8.34),v-2.02))
      const shade=(1-.48*bell(rail/.41))*(1-.56*bell((v-6.64)/.81))
      const base=.38+.1*bell(z/3.3)+.09*light
      const sky=(.38+.86*light)*bell((z-3.65)/3.46)
      const k=4*(j*w+i)
      data[k]=100*((base+.84*sky)*shade*(1-end)+end)
      data[k+1]=100*((base+1.12*sky)*shade*(1-end)+end)
      data[k+2]=100*((base+1.57*sky)*shade*(1-end)+end)
      data[k+3]=255
    }
  }
  const spill=new T.DataTexture(new Uint8Array(data.buffer),w,h)
  spill.magFilter=spill.minFilter=T.LinearFilter
  spill.needsUpdate=true
  navePaving.onBeforeCompile=shader=>{
    shader.uniforms.naveSpill={value:spill}
    shader.fragmentShader='uniform sampler2D naveSpill;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // The nave is turned -90 degrees about Y. Reflect the eye ray in
      // the stone, in hall metres; the grit UVs span the slab joints.
      vec2 stone=vMapUv*vec2(2.,-2.);
      vec3 eye=vViewPosition*mat3(viewMatrix);
      vec3 ray=normalize(vec3(-eye.z,eye.y,eye.x));
      vec3 spill=2.55*texture2D(naveSpill,.5+stone/vec2(53.,15.2)).rgb;
      float finish=1.-smoothstep(24.5,26.4,abs(stone.x));
      float grain=clamp(.65+.9*diffuseColor.g,.8,1.18);
      diffuseColor.rgb*=spill*mix(vec3(1.),vec3(.75,.79,.84),finish);

      // Soft image of the casements on +Z, except at the lift. Blur
      // across mullions at oblique angles rather than striping the floor.
      float reach=(6.724-stone.y)/max(ray.z,.06);
      vec2 glass=vec2(stone.x,.03)+reach*ray.xy;
      float dx=abs(mod(glass.x+3.,6.)-3.);
      float pane=1.-smoothstep(1.05,3.,dx);
      float sky=mix(.52,pane,smoothstep(.15,.55,ray.z));
      sky*=smoothstep(2.,4.,abs(glass.x+12.))*(1.-smoothstep(25.,27.,abs(glass.x)));
      sky*=smoothstep(.06,.32,ray.z)*(1.-smoothstep(.36,2.38,abs(glass.y-3.305)));
      sky*=1.-smoothstep(13.,29.,reach);

      // Intersect both opal heights. Fold the outer octagon onto the
      // nearest axial or diagonal bulb, with a wider glow for the centre.
      vec2 slope=ray.xz/max(ray.y,.08);
      vec2 high=stone+5.9*slope,low=stone+4.2*slope;
      high.x-=6.*clamp(floor(high.x/6.+.5),-2.,3.);
      low.x=min(abs(low.x+19.5),abs(abs(low.x)-24.));
      vec2 u=abs(vec2(high.x,low.x)),v=abs(vec2(high.y,low.y));
      vec2 r2=u*u+v*v;
      vec2 bulb2=r2+.81-1.8*max(max(u,v),.707107*(u+v));
      float lights=.26*exp2(-17.*min(bulb2.x,bulb2.y))+.09*exp2(-1.3*min(r2.x,r2.y));
      lights*=smoothstep(.14,.46,ray.y);
      totalEmissiveRadiance+=finish*grain*(
        vec3(.34,.39,.45)*sky+vec3(1.,.62,.26)*lights);
    `)
  }
}
function slab(a,b,c,d){
  const x=(a+b)/2,z=(c+d)/2,w=b-a,l=d-c
  box(marble,x,-.095,z,w,.24,l)
  const g=new T.PlaneGeometry(w,l),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(a+w*uv.getX(i))/4,(l*uv.getY(i)-d)/4)
  obj(g,a>=-26.5&&b<=26.5?navePaving:paving,x,.03,z,1,1,1,0,-P/2)
}
slab(-26.5,26.5,-7,-2)
slab(-26.5,-12.9,2,7)
slab(-12.9,-11,2,3.2)
slab(-11,26.5,2,7)
slab(-8.5,8.5,-2,2)
for(const a of [-1,1]){
  slab(a<0?-26.5:22.5,a<0?-22.5:26.5,-2,2)

}
// Burgundy floor bands and the narrow chequered tesserae just outside.
const borderMap=paint(512,64,c=>{
  c.fillStyle='#6a3431';c.fillRect(0,0,512,64)
  for(let j=0;j<4;j++)for(let i=0;i<128;i++){
    c.fillStyle=(i+j)%2?'#eadfc3':'#392827'
    c.fillRect(i*4,j*4+(j<2?0:48),4,4)
  }
})
borderMap.wrapS=T.RepeatWrapping;borderMap.repeat.x=14;borderMap.anisotropy=8
const mosaic=new T.MeshStandardMaterial({map:borderMap,roughness:.42})
{
  const strips=new T.BufferGeometry(),points=[],uv=[],faces=[]
  function inlay(x,z,w,t=0){
    const c=Math.cos(t),s=Math.sin(t),n=points.length/3
    for(const v of [-1,1])for(const u of [-1,1]){
      points.push(x+c*u*w/2+s*v*.086,t?.036:.035,z-s*u*w/2+c*v*.086)
      uv.push(u<0?0:Math.round(w/.0215)/64/14,v<0?1:0)
    }
    faces.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  for(const z of [-5.28,5.28]){
    for(const [a,b] of z<0?[[-26.5,26.5]]:[[-26.5,-13.18],[-10.99,26.5]])
      inlay((a+b)/2,z,b-a)
  }
  for(const x of [-8,8,25.7])inlay(x,0,10.39,P/2)
  strips.setAttribute('position',new T.Float32BufferAttribute(points,3))
  strips.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  strips.setIndex(faces);strips.computeVertexNormals()
  obj(strips,mosaic,0,0,0,1,1,1)
}
// The gallery wall stands inside the shell. At the top post the dado is
// 1.93 m clear; the step gap is 3.33 m (R-landing2 and F-vand).
// Return both ends and recess the bust rather than blocking the passage.
wall(-10.45,-7,14.9,10)
wall(-18.56,-4.35,15.88,6.65)
wall(-8.29,-4.35,.58,6.65)
wall(-9.6,-4.98,2.04,6.65)
for(const u of [-10.62,-8.58])wall(u,-4.665,.63,6.65,true)
box(cream,-9.6,5.32,-4.35,2.04,2.66,.28)
for(const u of [-26.37,-8.13])wall(u,-5.61,2.78,6.65,true)
// Terminate the exposed ends of the dado and rails inside oak stiles.
for(const u of [-26.37,-10.62])box(oak,u,.93,-4.35,.52,1.82,.52)
box(oak,-8.355,.93,-4.35,.97,1.82,.52)
face(mosaic,-17.25,.04,-4.02,18.48,.172,0,-P/2)
wall(14.75,-7,23.5,10)
box(cream,0,5,-7,6,10,.28)
for(const y of [9.67,9.85])box(white,0,y,-7,6,.135,.5)
// Leave the west-wall recess open to the two paternoster cabins.
wall(-15.4,7,5,10)
for(const side of [-1,1])wall(-22.2,side*7,8.6,7.1)
wall(8.35,7,36.3,10)
slab(-11,-9.8,7,7.58)
box(cream,-10.4,1.87,7.62,1.2,3.8,.18)
box(cream,-9.86,1.87,7.24,.15,3.8,.76)
box(cream,-10.4,6.87,7,1.2,6.26,.28)
box(cream,-10.4,3.754,7.28,1.2,.15,.86)
box(oak,-10.4,.84,7.51,1.2,1.68,.09)
box(oak,-9.955,.84,7.2,.073,1.68,.59)
for(const y of [.14,1.63,1.75]){
  box(edge,-10.4,y,7.45,1.2,.105,.069)
  box(edge,-10,y,7.12,.071,.105,.72)
}
// Box the projecting paternoster into the west wall. Hall-local X points
// along the nave; the two cabin openings face +X at -11. The front lintel
// in the ground scene reaches y=5.88 here, below the moving cars' return.
box(cream,-11.11,7.92,5.5,.22,4.16,4.2)
wall(-11.96,3.44,1.92,10)
// End the exposed oak courses against a single upright beside the lift.
box(oak,-10.984,.92,3.44,.032,1.84,.5)
box(cream,-11.96,5,7.46,1.92,10,.16)
box(cream,-11.12,1.46,7.335,.2,2.92,.33)
// The white lift head in ground already lines the front 174 mm.
box(cream,-11.197,4.4,7.25,.046,2.96,.5)
box(cream,-11.96,10.1,7.25,1.92,.2,.6)
for(const [y,h] of [[5.84,.17],[9.67,.135],[9.85,.135]])
  box(white,-10.98,y,5.28,.32,h,4.17)
// Thin rear cladding keeps the mouldings inside the landing footprint.
box(cream,-12.92,5,5.46,.08,10,4.14)
box(oak,-12.92,.84,5.46,.11,1.68,4.14)
for(const y of [.14,1.63,1.75,9.67,9.85])
  box(y<2?edge:white,-12.92,y,5.46,.16,.135,4.14)
// Fill the narrow strip between the shaft cheek and the marble floor.
slab(-12.9,-11,3.2,3.6)

const lime=0xf2eee6, ashlar=0xaba395, fillet=0x827a6e
// Return the high plaster ceiling behind the transverse colonnade.
box(fillet,4.3,10.1,0,44.4,.2,14)
box(ashlar,-17.84,8.31,0,.12,3.38,14)
{
  const x=chamberPortal
  portalWall(x,7,6.53)
  for(const b of [-1,1]){
    box(walnut,x,2,b*1.82,.57,4,.24)
    box(oak,x+.29,2,b*1.83,.08,4,.18)
    box(brass,x+.34,2,b*1.76,.03,4,.028)
  }
  box(walnut,x+.155,4.08,0,.31,.16,4.04)
  for(const [y,w,d] of [[4.19,4.18,.69],[4.99,4.38,.66],[5.12,4.54,.8]])
    box(marble,x+d/4,y,0,d/2,.12,w)
}
// F-aa1d: a projecting plaster band at the spring of the terminal
// vault, interrupted here by the taller marble overdoor in the model.
for(const side of [-1,1]){
  const inner=2.19,outer=6.86
  for(const [y,h,reach,m] of [[4.326,.048,.193,white],[4.51,.32,.174,lime],
    [4.69,.04,.205,white],[4.737,.054,.237,lime]])
    box(m,chamberPortal+.13+(reach-.13)/2,y,side*(inner+outer)/2,reach-.13,h,outer-inner)
}
// Back the inscription and name board on the hall side of the lintel.
box(cream,chamberPortal+.24,4.59,0,.22,.69,3.34)
box(walnut,chamberPortal+.24,5.62,0,.22,.51,3.48)
plaque('FOLKETINGSSALEN',chamberPortal+.36,5.62,0,3.45,P/2)

// Groined plaster vaults over both side aisles. The longitudinal and
// transverse half-ellipses share an arris running out to each impost.
const imposts=[-26.5,-21,-15,-9,-3,3,9,15,21,26.5,32.5]
const vault=new T.BufferGeometry(),vertices=[],indices=[],groinUV=[]
for(let side=0;side<4;side++){
  const start=vertices.length/3, a=side*P/2
  // Each sector opens at its outer edge. At the two diagonals the
  // neighboring barrel takes over; only the four corners spring low.
  for(let j=0;j<=32;j++){
    const v=Math.sin((j-16)*P/32),h=Math.cos((j-16)*P/32)
    for(let i=0;i<=4;i++){
      const u=Math.abs(v)+(1-Math.abs(v))*i/4
      // Distance from the arris, then angle along it. Adjacent sectors
      // meet at U=0, each carrying one half of the plaster leaf.
      groinUV.push(u-Math.abs(v),(16-Math.abs(j-16))*17/16)
      vertices.push(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a))
      if(i&&j){
        const k=start+j*5+i
        if(j>1)indices.push(k-6,k-5,k)
        if(j<32)indices.push(k-6,k,k-1)
      }
    }
  }
}
vault.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
vault.setAttribute('uv',new T.Float32BufferAttribute(groinUV,2))
vault.setIndex(indices);vault.computeVertexNormals()
// Along each well the groins rise from the wall corbels to a straight
// gallery edge. Split at the crown (v=0 is a row of vertices).
const halfVault=vault.clone(),halfFaces=[]
for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2]
  if(vertices[3*a+2]+vertices[3*b+2]+vertices[3*c+2]>0)halfFaces.push(a,b,c)
}
halfVault.setIndex(halfFaces)
const vaultPlaster=new T.MeshStandardMaterial({color:lime,side:T.DoubleSide})
// A single smooth archivolt instead of individually tiled stone wedges.
function head(r,rise,shoulder,depth,top,curveSegments=20){
  const s=new T.Shape()
  s.moveTo(-r-shoulder,top);s.lineTo(r+shoulder,top)
  s.lineTo(r+shoulder,0);s.lineTo(r,0)
  s.absellipse(0,0,r,rise,0,P,false,0)
  s.lineTo(-r-shoulder,0);s.closePath()
  return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments})
}
// Low white leaf relief follows the actual folds of the groins.
const rib=paint(512,64,c=>{
  c.fillStyle='#f9f7f3';c.fillRect(0,0,512,64)
  const g=c.createLinearGradient(0,0,42,0)
  for(const [p,col] of [[0,'#ddd7cc'],[.18,'#fffefa'],[.4,'#e1dbd2'],[1,'#f9f7f3']])
    g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,42,64)
  for(let i=-1;i<2;i++)for(const [dx,dy,col] of [[3,4,'#c6bdb0'],[0,0,'#fffefa']]){
    c.save();c.translate(dx,dy+64*i);c.beginPath()
    c.moveTo(0,52);c.bezierCurveTo(13,52,21,24,18,0)
    c.bezierCurveTo(12,21,1,18,0,45);c.fillStyle=col;c.fill();c.restore()
  }
})
rib.wrapT=T.RepeatWrapping;rib.anisotropy=8
const groins=new T.MeshStandardMaterial({map:rib,side:T.DoubleSide})

// Upright grey and umber veins, changing direction at the drum joint.
const drumMap=paint(512,768,c=>{
  c.fillStyle='#beb8ae';c.fillRect(0,0,512,768)
  let seed=3151
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  for(const [top,bottom] of [[0,455],[455,768]]){
    c.save();c.beginPath();c.rect(0,top,512,bottom-top);c.clip()
    for(let i=0;i<60;i++){
      const x=next()*512,y=top+next()*(bottom-top),r=15+next()*65
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%3?'#56443e36':'#fff8dd66');g.addColorStop(1,'#afa89c00')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<140;i++){
      let x=next()*512,slope=(next()-.5)*.37
      c.beginPath();c.moveTo(x,top)
      for(let y=top;y<bottom;y+=4){
        slope=slope*.85+(next()-.5)*.27
        x+=slope*5+(next()-.5)*3
        c.lineTo(x,y+4)
      }
      for(const [w,col] of [[12,'#8e623107'],[4,'#5e51440c'],[1.2,i%3?'#4942372d':'#fffdf550']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke()
      }
    }
    c.restore()
  }
  c.fillStyle='#6b6257';c.fillRect(0,454,512,1.4)
  c.fillStyle='#eee8db';c.fillRect(0,456,512,1)
})
drumMap.anisotropy=8
const shaft=new T.MeshStandardMaterial({map:drumMap,color:0xeff4ff,roughness:.31})
const carved=surface('marble_01',1,.6)
carved.color.setRGB(1.03,1.18,1.59);carved.normalScale.setScalar(.08)
// The marble drums rotate independently. Use the hall-local window
// direction for the reflected light, rather than baking it into the veins.
const bayPlaster=new T.MeshStandardMaterial({color:lime})
for(const m of [shaft,carved,groins,bayPlaster])m.onBeforeCompile=shader=>{
  const varying='varying vec3 naveWash;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    vec3 bayPoint=(instanceMatrix*vec4(position,1.)).xyz;
    float facing=(mat3(instanceMatrix)*normal).z;
    float opening=smoothstep(.6,3.8,abs(bayPoint.x+12.));
    float side=smoothstep(-5.,6.5,bayPoint.z);
    float crown=smoothstep(4.7,6.6,bayPoint.y);
    float sky=(.32+.68*opening)*(.26+.74*side);
    float falloff=.44+.16*crown;
    if(bayPoint.y<4.7){
      sky*=smoothstep(-.85,.9,facing);
      falloff=.41;
    }else{
      sky*=.28+.58*crown;
    }
    naveWash=vec3(falloff)+vec3(.69,.90,1.26)*sky;
    if(instanceMatrix[3].x>26.5)naveWash=vec3(1.);
  `)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb*=naveWash;
  `)
}
function moulding(profile){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
}
const foot=moulding([[.329,.238],[.353,.253],[.367,.266],[.364,.282],[.342,.301],
  [.336,.33],[.36,.342],[.369,.371],[.361,.401],[.335,.414],[.326,.467]])
const capital=moulding([[.278,4.154],[.316,4.168],[.318,4.198],[.296,4.215],
  [.306,4.254],[.355,4.328],[.382,4.453],[.419,4.503],[.417,4.57]])
// Continuous oak fields under the painted frieze, including its projecting
// sill. Keep a clean return beside the paternoster at the missing bay.
const panelOak=panelFinish(0x8e5736,.4)
for(const [a,b,side] of [[-26.49,-13.02,1],[-9.8,26.49,1],[-10.8,-3,-1],[3,10.8,-1]]){
  const front=side>0?6.48:6.744, w=b-a, count=Math.round(w/1.26)
  if(side>0)box(cream,(a+b)/2,1.97,6.67,w,.35,.39)
  for(const [y,h,off,m] of [[.135,.19,.015,walnut],[.269,.066,.03,edge],
    [1.587,.075,.015,edge],[1.68,.092,.032,panelOak],[1.777,.051,.035,edge],
    [2.148,.028,.013,white]])
    box(m,(a+b)/2,y,side*(front-off+.026),w,h,.072)
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*w/count, d=w/count
    box(panelOak,x,.922,side*(front+.172),d,1.32,.306)
    // Recessed line, raised field and the glint on the lower bevel.
    box(walnut,x,.922,side*(front+.006),d-.146,1.11,.039)
    box(edge,x,.922,side*front,d-.174,1.079,.034)
    box(panelOak,x,.922,side*front,d-.222,1.028,.044)
    box(edge,x,.386,side*(front-.02),d-.188,.022,.014)
  }
}
{
  // End the barrel at the shoulder on both axes. Across each pier a
  // short transverse arch joins the shaft to the matching wall corbel.
  const inside=2.99,outside=6.385,mid=(inside+outside)/2
  const cross=head((outside-inside)/2,1.88,.27,.62,1.9,16)
  const returnArch=head(2.41,1.88,.31,.54,1.9,16)
  const bays=new Map()
  const petal=new T.SphereGeometry(1,7,4)
  for(let i=1;i<imposts.length;i++){
    const left=imposts[i-1],right=imposts[i],r=(right-left)/2,x=left+r
    const open=right<=26.5
    if(!bays.has(r))bays.set(r,head(r-.31,1.88,.31,.54,1.9,16))
    const arch=bays.get(r)
    for(const a of [-1,1]){
      // Stop the groin at the mouth, then turn the arch all the
      // way back to the window. No shafts in the walk beside the well.
      const recess=a>0&&windowPlaces.some(([u])=>u===x)
      const art=a<0&&right<=-9
      const arcade=a>0&&Math.abs(x)<=6
      const jamb=art?3.92:arcade?arcadeFront:recess?revealFront:outside
      if(open){
        obj(halfVault,groins,x,4.73,a*2.72,r,1.88,jamb-2.72,a>0?0:P)
      }else{
        obj(vault,groins,x,4.73,a*mid,r-.31,1.88,(outside-inside)/2)
        obj(arch,bayPlaster,x,4.73,a*2.72-.27,1,1,1)
        for(const u of [left,right])obj(cross,bayPlaster,u-.31,4.73,a*mid,1,1,1,P/2)
      }
      // Return the arch to the wall; its crown meets the vault rather
      // than leaving a horizontal strip of sky behind the springers.
      const front=recess||arcade?jamb-.015:6.37
      obj(arch,bayPlaster,x,4.73,art?-4.21:a>0?front:-6.86,1,1,(art?.31:a>0?6.86-front:.475)/.54)
    }
  }
  function pier(x,z,raised=false){
    // Raised square dies at the hearth and high landing. Keep both
    // abaci at the same spring line as the guard piers.
    const lift=raised?.62:0
    if(raised){
      const die=surface('marble_01',1,1,x<0?0x5d5148:0x8e7168)
      box(die,x,.453,z,.788,.746,.788)
      box(fillet,x,.062,z,.82,.078,.82)
      box(carved,x,.832,z,.816,.072,.816)
    }else{
      box(fillet,x,.126,z,.67,.21,.67)
      box(carved,x,.234,z,.676,.048,.676)
    }
    obj(foot,carved,x,lift,z,1,1,1)
    cyl(shaft,x,2.31+lift/2,z,.327,3.8-lift,.278,24,x*(z<0?-1:1)*.43)
    obj(capital,carved,x,0,z,1,1,1)
    for(let j=0;j<8;j++){
      const t=j*P/4
      obj(petal,carved,x+.346*Math.sin(t),4.392,z+.346*Math.cos(t),.082,.141,.058,t,.31)
    }
    for(const [y,h,w,m] of [[4.59,.08,.865,carved],[4.651,.045,.921,fillet],
      [4.71,.078,.974,ashlar],[4.762,.03,1,lime]])box(m,x,y,z,w,h,w)
    shadow(x,z,1.49,1.49,.052)
  }
  // The colonnade above the lattice does not continue through the
  // walks. Keep the end pairs and fork each guard pier to the gallery.
  const fork=new T.Shape()
  fork.moveTo(-2.87,1.96);fork.lineTo(-2.87,1.88)
  fork.absellipse(-2.72,0,2.41,1.88,P/2,0,true)
  fork.lineTo(.31,0)
  fork.absellipse(2.72,0,2.41,1.88,P,P/2,true)
  fork.lineTo(2.87,1.88);fork.lineTo(2.87,1.96);fork.closePath()
  const springer=new T.ExtrudeGeometry(fork,{depth:.62,bevelEnabled:false,curveSegments:20})
  for(const x of [-guardPier,guardPier]){
    pier(x,0)
    obj(springer,bayPlaster,x-.31,4.73,0,1,1,1,P/2)
    box(ashlar,x,6.76,0,.68,.17,5.74)
    box(lime,x,6.86,0,.75,.06,5.74)
  }
  // One centreline shaft at the Landsting edge of Rigets midte.
  // The next fork towards the chamber is the far stair guard. Carry
  // both haunches all the way to the wall corbels: the outer quadrants
  // follow the half-vaults from the gallery edge to the springing line.
  pier(hearthPier,0,true)
  const span=new T.Shape()
  // Yaw +pi/2 turns negative shape X toward the courtyard.
  span.moveTo(-arcadeFront,1.96)
  span.lineTo(-arcadeFront,0)
  span.absellipse(-2.72,0,arcadeFront-2.72,1.88,P,P/2,true)
  span.absellipse(-2.72,0,2.41,1.88,P/2,0,true)
  span.lineTo(.31,0)
  span.absellipse(2.72,0,2.41,1.88,P,P/2,true)
  span.absellipse(2.72,0,outside-2.72,1.88,P/2,0,true)
  span.lineTo(outside,1.96);span.closePath()
  const transverse=new T.ExtrudeGeometry(span,{depth:.62,bevelEnabled:false,curveSegments:16})
  obj(transverse,bayPlaster,hearthPier-.31,4.73,0,1,1,1,P/2)
  box(ashlar,hearthPier,6.76,0,.68,.17,5.74)
  box(lime,hearthPier,6.86,0,.75,.06,5.74)
  // R-landing2, Q-pict-stair-oblique: a raised die and twin arches on
  // the transverse floor band, separate from the far guard support.
  pier(-26.5,0,true)
  pier(34,0,true)
  for(const a of [-1,1]){
    const reach=a<0?4.21:6.86
    obj(head(reach/2-.31,1.64,.31,.62,2),bayPlaster,-26.81,4.73,a*reach/2,1,1,1,P/2)
    for(const [h,w,d,y,m] of [[.08,.82,.39,4.38,fillet],[.24,.88,.47,4.54,ashlar],[.11,1,.62,4.71,carved]])
      box(m,-26.5,y,a*(reach-.12),w,h,d)
  }
  obj(returnArch,bayPlaster,26.5-.27,4.73,0,1,1,1,P/2)
  // Carry the last springer on a stepped corbel above the lift exit.
  for(const [y,h,front] of [[4.29,.12,6.08],[4.42,.14,5.77],[4.6,.22,5.45],[4.75,.08,arcadeFront-.09]])
    box(bayPlaster,-9,y,(front+6.89)/2,.89,h,6.89-front)
  for(const x of imposts.slice(1,-1)){
    for(const a of [-1,1]){
      if(x===26.5)pier(x,2.72*a)
      if(a>0&&(x===-9||windowResponds.some(([u])=>u===x)))continue
      for(const [y,h,w,d,m] of [[4.32,.052,.79,.43,fillet],[4.381,.07,.87,.55,ashlar],
        [4.54,.254,.87,.5,carved],[4.55,.21,.71,.575,ashlar],[4.691,.058,.94,.58,fillet],
        [4.748,.068,1,.64,carved]])box(m,x,y,a<0&&x<=-9?-4.16:a*6.71,w,h,d)
    }
  }
}
{
  // Rigets midte. The clock chimney faces the window arcade between
  // the two flights. Dimensions estimated from the oblique hall view.
  const stone=surface('marble_01',1,1)
  stone.color.setRGB(.69,.96,1.31)
  stone.normalScale.setScalar(.13);stone.roughness=.32
  const joint=0x5c5b51,soot=0x171719
  const oakLight=panelFinish(0xa87248,.41)
  const bronze=new T.MeshStandardMaterial({color:0x393631,metalness:.39,roughness:.43})
  const back=-6.86
  // Depth is measured from the plaster, with the opening left hollow.
  function course(m,x,w,y,top,depth,start=0){
    box(m,x,(y+top)/2,back+(start+depth)/2,w,top-y,depth-start)
  }
  for(const a of [-1,1]){
    const x=2.24*a
    course(oakLight,x,1.52,.03,1.167,.091)
    for(const [y,h,d,m] of [[.03,.115,.145,oak],[.145,.048,.155,edge],
      [1.124,.043,.144,oak],[1.167,.053,.17,oakLight],[1.55,.032,.066,lime]])
      course(m,x,1.52,y,y+h,d,y<1.17?.091:0)
    for(const u of [x-.374,x+.374]){
      course(oak,u,.651,.248,1.073,.108,.091)
      course(edge,u,.619,.264,1.057,.128,.108)
      course(oakLight,u,.56,.294,1.027,.136,.128)
    }
    // Stop the taller adjoining oak against a returned stile.
    course(oakLight,a*2.96,.08,.03,1.814,.183,.091)
    course(oakLight,a*2.96,.08,1.22,1.814,.091)
  }

  // Recessed iron back, dark inner cheeks and a stone threshold.
  course(blackMarble,0,2.96,.03,.146,1.13)
  course(soot,0,1.54,.146,1.36,.043)
  for(const a of [-1,1]){
    course(soot,a*.793,.046,.146,1.36,.592)
    course(stone,a*1.148,.664,.146,1.54,.592)
    course(stone,a*.856,.15,.146,1.36,.666,.592)
    course(joint,a*.855,.085,.146,1.36,.68,.666)
    course(stone,a*.848,.046,.146,1.36,.699,.68)
    course(stone,a*1.427,.106,.146,1.54,.646,.592)
  }
  course(soot,0,1.632,1.36,1.54,.592)
  course(stone,0,1.862,1.36,1.54,.666,.592)
  course(joint,0,1.795,1.36,1.44,.68,.666)
  course(stone,0,1.742,1.37,1.416,.699,.68)
  const jamb=moulding([[.215,.146],[.215,.19],[.19,.203],[.213,.226],
    [.214,.248],[.182,.272],[.178,.308],[.166,1.389],[.185,1.406],
    [.18,1.425],[.197,1.473],[.224,1.50],[.224,1.54]])
  for(const a of [-1,1])obj(jamb,stone,a*1.159,0,-6.064,1,1,1)

  // Sweep a stepped plan up the entablature, breaking the cornice
  // forward over each column. Cut the shadow lines into the profile.
  const p=[],uv=[],colors=[],idx=[]
  function close(row,upper){
    const n=p.length/3,outline=[]
    for(const [x,y,z] of row){
      p.push(x,y,z);uv.push(x*.56,z*.44);colors.push(1,1,1)
      outline.push(new T.Vector2(x,z))
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))
      idx.push(n+a,n+(upper?c:b),n+(upper?b:c))
  }
  let last
  for(const [y,d,k] of [[1.54,.064,.56],[1.582,.064,.86],[1.59,0,.49],
    [1.63,.022,.78],[1.648,0,.57],[1.692,0,1],[1.7,-.018,.69],
    [2.089,-.018,.98],[2.107,0,.6],[2.137,0,.93],[2.15,.048,.51],
    [2.19,.048,.88],[2.21,.029,.55],[2.234,.063,.76],[2.303,.143,.94],
    [2.322,.143,.58],[2.34,.194,.62],[2.387,.194,1.13]]){
    const l=1.56+d,r=.909-d*.34,z=-6.1+d
    const row=[[-l,y,back],[-l,y,z],[-1.408-d*.47,y,z],[-1.408-d*.47,y,z+.158],
      [-r,y,z+.158],[-r,y,z],[r,y,z],[r,y,z+.158],[1.408+d*.47,y,z+.158],
      [1.408+d*.47,y,z],[l,y,z],[l,y,back]]
    if(!last)close(row,false)
    else for(let i=1;i<row.length;i++){
      const n=p.length/3
      for(const [x,h,v] of [last[i-1],last[i],row[i],row[i-1]]){
        p.push(x,h,v);uv.push(x*.56+v*.28,h*.83+v*.44)
        colors.push(k,k,k)
      }
      idx.push(n,n+1,n+2,n,n+2,n+3)
    }
    last=row
  }
  close(last,true)
  const cap=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])
    cap.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  cap.setIndex(idx);cap.computeVertexNormals()
  const dressed=stone.clone();dressed.vertexColors=true
  obj(cap,dressed,0,0,0,1,1,1)

  // Arched clock housing, with a square pendulum aperture and dentils.
  for(const [y,h,w,d] of [[2.387,.102,2.78,.74],[2.489,.083,1.97,.691],
    [2.572,.083,1.61,.632],[2.655,.076,1.39,.578],[2.731,.857,1.24,.441],
    [3.588,.064,1.31,.542],[3.652,.052,1.43,.596]])
    course(stone,0,w,y,y+h,d)
  for(const a of [-1,1]){
    course(joint,a*.47,.185,2.731,3.588,.47,.441)
    course(stone,a*.47,.14,2.731,3.588,.538,.47)
    for(const j of [-1,1])course(ashlar,a*.47+j*.046,.016,2.754,3.561,.551,.538)
  }
  for(let i=-6;i<=6;i++)course(stone,i*.104,.061,3.561,3.588,.571,.51)
  const crown=new T.Shape()
  crown.moveTo(-.681,0);crown.bezierCurveTo(-.555,.47,.555,.47,.681,0);crown.closePath()
  obj(new T.ExtrudeGeometry(crown,{depth:.53,bevelEnabled:false,curveSegments:18}),
    stone,0,3.704,back,1,1,1)
  course(joint,0,.34,2.731,2.942,.454,.441)
  course(brass,0,.023,2.801,2.942,.48,.454)
  orb(brass,0,2.801,-6.39,.057,.057,.024)
  const dial=paint(320,320,c=>{
    c.translate(160,160)
    for(const [r,m] of [[160,'#39362d'],[154,'#b19e71'],[148,'#625947'],[143,'#eee8cf']]){
      c.fillStyle=m;c.beginPath();c.arc(0,0,r,0,2*P);c.fill()
    }
    c.fillStyle='#39362d';c.font='bold 32px Georgia, serif';c.textAlign='center'
    for(const t of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
      c.fillText(t,0,-96)
      for(let j=0;j<5;j++){c.fillRect(-1,-137,2,j?6:11);c.rotate(P/30)}
    }
    for(const [t,h] of [[-P/3,76],[P/3,115]]){
      c.save();c.rotate(t);c.fillRect(-4,-h,8,h+20);c.restore()
    }
    c.beginPath();c.arc(0,0,10,0,2*P);c.fill()
  })
  obj(new T.CircleGeometry(.291,40),new T.MeshStandardMaterial({map:dial}),0,3.237,-6.414,1,1,1)

  // Scrolled plaster cartouches. Indicate the rows of incised lettering
  // as strokes: the inscriptions are not legible in the wide view.
  const tablet=new T.MeshStandardMaterial({alphaTest:.5,map:paint(384,384,c=>{
    c.translate(192,192)
    for(const [r,col] of [[1,'#a49a85'],[.98,'#f8f2e5'],[.94,'#b5a78f'],[.926,'#ebe3d5']]){
      c.beginPath()
      for(let i=0;i<128;i++){
        const a=i*P/64,d=r*(160+9*Math.cos(a*4)+13*Math.cos(a*8))
        c.lineTo(d*Math.cos(a),d*Math.sin(a))
      }
      c.closePath();c.fillStyle=col;c.fill()
    }
    c.fillStyle='#998c76'
    for(const [i,n] of [8,17,22,20,19,16,8].entries())for(let j=0;j<n;j++){
      if(j%6===5)continue
      const x=(j-n/2)*11,y=(i-3)*22
      c.fillRect(x,y-7,2,13);c.fillRect(x+6,y-7,2,13)
      c.fillRect(x,y-7+(i*3+j*5)%12,7,2)
    }
    for(const a of [-1,1])for(let i=-1;i<=1;i++){
      c.beginPath();c.arc(i*14,a*107,5-Math.abs(i)*2,0,2*P);c.fill()
    }
  })})
  for(const a of [-1,1]){
    const x=2.12*a,z=-6.395
    face(tablet,a*2.254,2.922,-6.848,1.152,1.142)
    for(const [y,h,w,m] of [[.03,.177,.54,stone],[.207,.045,.505,ashlar],
      [.252,1.139,.457,stone],[1.391,.044,.48,stone],[1.435,.064,.311,bronze]])
      box(m,x,y+h/2,z,w,h,w)
    // Dark portrait silhouettes turned slightly into the bay. One
    // broader, one with the high swept hair and a closer collar.
    const turn=-a*.37
    function model(u,y,v,w,h,d,pitch=0,roll=0){
      orb(bronze,x+Math.cos(turn)*u+Math.sin(turn)*v,y,z+Math.cos(turn)*v-Math.sin(turn)*u,
        w,h,d,turn,pitch,roll)
    }
    model(0,1.558,0,.153,.102,.105)
    model(0,1.599,-.01,a<0?.247:.221,.097,.129,0,.034*a)
    model(0,1.677,-.007,.102,.146,.094,-.17)
    model(0,1.819,.018,.114,.152,.118,.074)
    model(0,1.755,.075,.08,.083,.073)
    model(0,1.821,.137,.025,.048,.033,-.31)
    model(0,1.895,-.012,.12,.099,.125,-.19)
    for(const b of [-1,1]){
      model(.111*b,1.815,.013,.024,.044,.031)
      model(.048*b,1.859,.121,.046,.014,.017,0,.12*b)
      model(.074*b,1.632,.099,.031,.088,.022,0,-.63*b)
    }
    if(a>0)model(0,1.955,.038,.113,.055,.084,.2,-.18)
    else model(0,1.723,.112,.084,.062,.047,.16)
  }
}
{
// Rigets midte: four separate chairs on a graphic wool rug. The end
// chairs are pulled slightly out of line, leaving a view of the low table.
const z0=-3.6, pile=.052
const chairs=[[1,.62,-P/2-.23],[-1,-.43,P/2-.19],[-.13,1.08,P-.11],[.13,-1.08,-.11]]
const wool=paint(880,740,c=>{
  c.fillStyle='#14141b';c.fillRect(0,0,880,740)
  c.strokeStyle='#4b4140';c.lineWidth=3;c.strokeRect(5,5,870,730)
  c.save();c.translate(440,370);c.scale(200,200)
  const ivory='#f3e8d1'
  function bar(x,z,w,d,a=0,color=ivory){
    c.save();c.translate(x,z);c.rotate(a)
    c.fillStyle=color;c.fillRect(-w/2,-d/2,w,d);c.restore()
  }
  // Broken combs around an asymmetric pinwheel of short weft blocks.
  for(const s of [-1,1]){
    for(let i=-6;i<=6;i++)
      bar(2*s,i*.253,i%3?.29:.328,.126)
    for(let i=-6;i<=6;i++)
      bar(i*.268,1.685*s,.147,i%4?.23:.275)
    for(let i=0;i<10;i++){
      const a=i*.314+.055*s
      bar(s*1.52*Math.cos(a),s*1.22*Math.sin(a),i%3?.374:.52,.171,a+.32)
    }
    for(let i=0;i<6;i++){
      const a=i*P/6+.19
      bar(s*.894*Math.cos(a),s*.706*Math.sin(a),.34,.154,a-.42,i===3&&s<0?'#c73c34':ivory)
    }
  }
  bar(.038,.03,.62,.48,-.17,'#b8242a')
  // Imprint the feet and soft shadows directly into the weave. Canvas
  // down is hall +Z on the horizontal plane.
  function shade(x,z,w,d){
    c.save();c.translate(x,z);c.scale(w,d)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'#090406bb');g.addColorStop(.52,'#09040662');g.addColorStop(1,'#09040600')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  shade(0,0,.68,.94)
  for(const s of [-1,1])for(const t of [-1,1])shade(.302*s,.51*t,.107,.107)
  for(const [x,z,r] of chairs){
    c.save();c.translate(x,z);c.rotate(-r);shade(0,0,.61,.58)
    for(const s of [-1,1]){
      shade(.31*s,.292,.092,.092);shade(.264*s,-.257,.092,.092)
    }
    c.restore()
  }
  c.restore()
  for(let i=0;i<740;i+=2){
    c.fillStyle=i%6?'#00000012':'#ebd7b613';c.fillRect(0,i,880,1)
  }
})
wool.anisotropy=8
box(0x201c1b,0,.04,z0,4.4,.02,3.7)
face(new T.MeshStandardMaterial({map:wool,roughness:1}),0,pile,z0,4.4,3.7,0,-P/2)

// Pale oak slab, recessed apron and four square legs.
const ash=panelFinish(0xe4c090,.45)
box(ash,0,pile+.493,z0,.74,.046,1.16)
for(const s of [-1,1]){
  box(ash,.302*s,pile+.438,z0,.03,.068,1.014)
  box(ash,0,pile+.438,z0+.51*s,.604,.068,.03)
  for(const t of [-1,1])box(ash,.302*s,pile+.235,z0+.51*t,.052,.47,.052)
}

// One instanced chair. Loft closed sections through the seat, rolled
// upholstered shell and bent oak rails; tint the seams in vertex colours.
const chair=new T.BufferGeometry(),pos=[],rgb=[],idx=[]
function loft(n,sections,at){
  const start=pos.length/3
  for(const [j,section] of sections.entries())for(let i=0;i<n;i++){
    const [x,y,z,tone]=at(section,i,2*P*i/n)
    pos.push(x,y,z);rgb.push(...new T.Color(tone).toArray())
    if(j){
      const a=start+(j-1)*n+i,b=start+(j-1)*n+(i+1)%n
      idx.push(a,b,b+n,a,b+n,a+n)
    }
  }
  const end=start+n*(sections.length-1)
  for(let i=1;i<n-1;i++)
    idx.push(start,start+i+1,start+i,end,end+i,end+i+1)
}
const wood=0xc99763,light=0xe3b983,ink=0x141b29
const soft=v=>Math.sign(v)*Math.abs(v)**.72
loft(16,[
  [.261,.944,0x96673f],[.302,.97,wood],[.306,.94,0x0b1019],
  [.325,.996,ink],[.404,1,0x202838],[.428,.946,ink],[.439,.765,0x1d2534]
],([y,r,m],i,t)=>[.31*r*soft(Math.sin(t)),y,.026+.304*r*soft(Math.cos(t)),m])
const roll=[
  [.287,0,ink],[.33,.06,0x101421],[.368,.85,0x1f2737],[.37,.933,0x131926],
  [.36,.985,0x283345],[.335,1,0x242d3e],[.299,.981,ink],[.283,.928,0x101520],
  [.269,.835,0x212b3c],[.236,.13,0x0e121f]
]
loft(roll.length,Array.from({length:17},(_,i)=>(i-8)*.215),(a,i)=>{
  const [r,h,m]=roll[i],u=Math.cos(a)
  return [r*Math.sin(a),.307+h*(.337+.158*u),-.912*r*u-.014*h,m]
})
// Transverse rails carry the cushion out to the legs at its rounded corners.
for(const [z,w] of [[.254,.306],[-.191,.247]])
  loft(8,[-w,w],(x,i,t)=>[x,.277-.024*soft(Math.sin(t)),z+.022*soft(Math.cos(t)),wood])
for(const s of [-1,1]){
  // Front leg curves into the armpiece; the rear stile joins the shell.
  const rail=([x,y,z,r,b,m],i,t)=>[
    s*x+r*Math.sin(t),y+r*Math.cos(t)*Math.sin(b),z+r*Math.cos(t)*Math.cos(b),m
  ]
  loft(8,[
    [.31,0,.292,.017,0,0x95623d],[.297,.291,.253,.026,0,wood],
    [.322,.546,.246,.021,.12,wood],[.325,.585,.241,.024,.49,wood],
    [.328,.605,.221,.026,1.12,light],[.328,.612,.194,.026,P/2,light],
    [.329,.622,.092,.024,P/2,wood],[.321,.632,.006,.023,P/2,wood]
  ],rail)
  loft(8,[
    [.264,0,-.257,.017,0,0x95623d],[.238,.28,-.189,.026,0,wood],
    [.244,.336,-.188,.024,0,light]
  ],rail)
}
chair.setAttribute('position',new T.Float32BufferAttribute(pos,3))
chair.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
chair.setIndex(idx);chair.computeVertexNormals()
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
for(const [x,z,r] of chairs)obj(chair,finish,x,pile,z0+z,1,1,1,r)
}
// The upper galleries have a solid floor returning across each end.
for(const a of [-1,1]){
  box(ashlar,0,6.795,a*4.89,53,.28,4.15)
  box(fillet,0,6.951,a*4.89,53,.04,4.15)
  const X=a<0?-17.5:22.2
  // Continuous soffit under the foyer, flush with the aisle vault crowns.
  const end=a*26.5
  box(ashlar,(end+X)/2,6.77,0,Math.abs(end-X),.31,5.7)
  for(const [y,h,w,m] of [[6.66,.15,.57,lime],[6.81,.12,.72,ashlar],[6.93,.11,.77,fillet],
    [7.985,.14,.67,ashlar],[8.11,.105,.79,0x514435],[9.8,.21,.58,ashlar]])
    box(m,X,y,0,w,h,5.52)
  box(ashlar,X,7.46,0,.62,1,.68)
  cyl(ashlar,X,8.94,0,.18,1.58,.143)
  for(const y of [8.26,9.61])box(ashlar,X,y,0,.49,.18,.49)
  for(const b of [-1,1]){
    box(0x454239,X,7.45,b*1.52,.23,.96,2.35)
    for(let j=-5;j<=5;j++)box(cream,X-a*.185,7.45,b*1.52+j*.229,.16,.96,.059)
    for(let j=-2;j<=2;j++)box(cream,X-a*.185,7.45+j*.226,b*1.52,.16,.063,2.36)
  }
}
// The carved diaper in the lunettes is low white relief, not glazing.
const lattice=paint(768,384,c=>{
  c.fillStyle='#eeeae4';c.fillRect(0,0,768,384)
  for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){
    c.save();c.translate(i*96+(j%2)*48,j*48);c.rotate(P/4)
    for(const [k,col] of [[2,'#b5aea2'],[-1,'#fffefa']]){
      c.strokeStyle=col;c.lineWidth=4;c.strokeRect(k-32,-32,64,64)
      for(let n=0;n<4;n++){
        c.rotate(P/2);c.beginPath();c.ellipse(k,14,6,12,0,0,2*P);c.stroke()
      }
    }
    c.restore()
  }
})
lattice.anisotropy=8
const relief=new T.MeshStandardMaterial({map:lattice})
const fanPlaster=new T.MeshStandardMaterial({map:lattice,emissiveMap:lattice,emissive:0xb8b8b2})
const daylight=new T.MeshBasicMaterial({color:0xf5f9ff,toneMapped:false})
const windowLight=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,128,c=>{
  const g=c.createRadialGradient(131,43,16,128,60,150)
  for(const [p,col] of [[0,'#ffffff'],[.7,'#f7faff'],[1,'#d7dce1']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,256,128)
})})
const fan=new T.CircleGeometry(1,40,0,P)
const shell=head(2.16,1.85,.32,.38,2.04)
const teal=0x19526a, piping=0x39687a, honey=0xa16a3d
for(const x of [-38,-30,-24,-18,-6,0,6,12,18,24,29.5]){
  obj(shell,lime,x,4.43,6.385,1,1,1)
  obj(fan,x< -26.5?relief:fanPlaster,x,4.43,6.719,2.16,1.85,1,P)
  if(x>=-26.5){
    // Close the recess above the lunette and carry the impost down
    // both cheeks. The plaster returns stop short of the oak cap.
    box(lime,x,6.54,6.656,4.96,.21,.36)
    for(const a of [-1,1]){
      const u=x+a*2.32
      for(const [y,h,d] of [[4.22,.056,.38],[4.36,.205,.35],[4.492,.048,.395]])
        box(white,u,y,6.578,.34,h,d)
    }
  }
  const centre=Math.abs(x)<=6
  const lightWidth=centre?3.56:4.33
  face(x< -26.5?daylight:windowLight,x,3.305,6.724,lightWidth,2.33,P)
  for(const a of [-1,1]){
    const u=x+a*2.32
    box(lime,u,3.09,6.605,.32,2.72,.34)
    if(centre){
      // Two steps from the broad plaster arch to the narrower sash.
      box(lime,x+a*2.065,3.177,6.501,.20,2.052,.382)
      box(white,x+a*1.86,3.18,6.579,.22,2.04,.276)
    }
    box(white,x+a*(centre?1.75:2.135),3.28,6.64,.081,2.39,.22)
    if(centre)box(cream,x+a*.593,3.17,6.656,.055,2.06,.094)
    else box(cream,x+a*.721,3.28,6.656,.055,2.35,.094)
    box(panelOak,u,.89,6.66,.35,1.72,.42)
    for(const y of [.12,1.63,1.74])box(edge,u,y,6.646,.43,.095,.428)
  }
  if(centre){
    box(white,x,2.161,6.472,4.34,.073,.416)
    box(lime,x,4.163,6.497,3.95,.092,.331)
  }
  for(const [y,w,h,d] of [[2.153,4.41,.055,.26],[3.77,4.36,.051,.14],[4.36,4.42,.19,.29],
    [4.222,4.47,.062,.36],[4.492,4.51,.055,.34]])
    box(white,x,y,6.64,w,h,d)
  if(x< -26.5||windowPlaces.some(([u])=>Math.abs(u-x)<.3))continue
  // Paired back pads, single seat, scrolled wooden arms. The existing
  // furniture exclusion covers the complete bench including both arms.
  box(panelOak,x,.42,5.88,3.19,.25,.89)
  box(honey,x,.538,5.87,3.23,.055,.92)
  box(teal,x,.652,5.84,2.95,.187,.846)
  box(piping,x,.694,5.413,2.935,.016,.017)
  for(const a of [-1,1]){
    const u=x+1.53*a
    box(teal,x+a*.738,1.055,6.17,1.459,.74,.223,0,.116)
    orb(teal,x+a*.738,1.39,6.199,.725,.099,.108,0,.116)
    box(honey,u,.69,5.89,.154,.72,.92)
    box(panelOak,u,.99,5.89,.19,.102,.946)
    box(panelOak,u,1.119,6.05,.18,.11,.616,0,-.405)
    obj(shapes.vandreArm??=new T.CylinderGeometry(.077,.077,.216,16),honey,u,1.018,5.46,1,1,1,0,0,P/2)
    for(const b of [-1,1]){
      box(edge,u,.207,5.89+b*.353,.138,.35,.15)
      box(honey,u,.099,5.89+b*.353,.177,.09,.19)
    }
  }
  shadow(x,5.8,4.8,2,.048)
}
// Q-pict-stair-oblique / Q-pict-stair-head. The stone courses and
// panelled dado turn back into each window seat under the springing.
for(const [x,w,front=revealFront] of windowResponds){
  const d=front===arcadeFront?w:6.53-front,z=front+d/2
  box(bayPlaster,x,3.226,z,w,2.216,d)
  if(front===arcadeFront)box(cream,x,1.951,z,w,.334,d)
  else box(cream,x,1.964,z,w,.36,d)
  box(panelOak,x,.935,z,w,1.38,d)
  for(const [m,y,h,t] of [
    [fillet,.099,.141,.057],[carved,.192,.056,.063],[ashlar,.243,.047,.034],
    [walnut,.296,.071,.016],[edge,.346,.033,.031],[edge,1.569,.059,.022],
    [panelOak,1.65,.105,.044],[honey,1.726,.05,.058],[edge,1.776,.05,.04],
    [white,2.153,.035,.027],[fillet,4.321,.052,.027],[ashlar,4.386,.08,.063],
    [carved,4.54,.236,.045],[fillet,4.679,.055,.062],[ashlar,4.746,.085,.091]
  ])box(m,x,y,z,w+2*t,h,d+2*t)
  // Recessed fields on the face and both deep cheeks.
  for(const [m,h,t,b] of [[walnut,1.042,.016,0],[edge,1,.024,.044],[panelOak,.931,.031,.104]]){
    box(m,x,.938,front,w-.19-b,h,2*t)
    for(const a of [-1,1])box(m,x+a*w/2,.938,z,2*t,h,d-.26-b)
  }
  box(fillet,x,4.54,front-.05,w-.09,.206,.025)
  box(ashlar,x,4.54,front-.068,w-.161,.158,.024)
  if(front===arcadeFront)shadow(x,z,w+1.04,2.4,.048)
  else shadow(x,5.41,w+1.04,3.27,.048)
}
{
  // End boards run out into a rolled hand rest. One profile serves
  // both hands; rotate about Y for the opposite side of the table.
  const s=new T.Shape()
  s.moveTo(.04,.31);s.lineTo(.9,.31);s.lineTo(.9,1.33)
  s.bezierCurveTo(.79,1.35,.76,1.09,.437,1.076)
  s.lineTo(.04,1.076);s.lineTo(.04,.31)
  const arm=new T.ExtrudeGeometry(s,{depth:.106,bevelSegments:2,bevelSize:.014,bevelThickness:.014})
  const roll=new T.CylinderGeometry(1,1,1,16)
  for(const [x,r] of windowPlaces){
    if(x===18)continue // Five reading places share the wider desk below.
    for(const a of [-1,1]){
      const u=x+a*(r-1.465),z=5.604
      box(panelOak,u+a*.456,.396,z,.854,.204,1.573)
      box(honey,u+a*.456,.51,z,.889,.049,1.578)
      box(teal,u+a*.399,.611,z,.773,.169,1.31)
      box(piping,u+.009*a,.652,z,.018,.02,1.31)
      for(const b of [-1,1]){
        const v=z+b*.333,end=z+b*.731
        box(teal,u+a*.745,1.052,v,.281,.824,.65,0,0,-a*.111)
        orb(teal,u+a*.789,1.432,v,.141,.099,.324)
        box(piping,u+a*.643,1.381,v,.016,.018,.635)
        obj(arm,panelOak,u,0,end-a*.053,1,1,1,a>0?0:P)
        // The blue cloth returns inside the raised oak frame. Keep
        // the scroll and top rail proud of the upholstered panel.
        box(edge,u+a*.479,.789,end,.674,.472,.143)
        box(teal,u+a*.479,.789,end,.621,.424,.151)
        box(honey,u+a*.237,1.071,end,.444,.052,.161)
        obj(roll,honey,u+a*.051,1.01,end,.084,.162,.084,0,P/2)
        obj(roll,edge,u+a*.051,1.01,end,.047,.17,.047,0,P/2)
        for(const t of [.128,.812]){
          box(edge,u+a*t,.193,end,.127,.326,.128)
          box(honey,u+a*t,.093,end,.161,.072,.162)
        }
      }
      shadow(u+.456*a,z,1.668,2.49,.051)
    }
    const z=5.52
    box(panelOak,x,.809,z,.88,.056,.88)
    box(honey,x,.776,z,.895,.019,.895)
    box(edge,x,.722,z,.78,.098,.78)
    box(panelOak,x,.25,z,.727,.036,.727)
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*.355,v=z+b*.355
      box(honey,u,.356,v,.06,.65,.06)
      box(edge,u,.286,v,.075,.05,.075)
      box(walnut,u,.074,v,.069,.086,.069)
    }
    shadow(x,z,1.61,1.61,.05)
  }
}
// Recessed portrait surrounds and the pale two-leaf joinery seen behind
// Grundloven. All trim stays within the wall zone behind the exhibits.
const niche=head(1.02,1.01,.22,.21,1.38)
{
// R-plan-94618610: a last hall bay to z=-52, then a separate square
// ceiling field before the chamber. The shared doorway axis and finishes
// are inferred from R-landing2, F-vand and R-audience3.
const start=-26.5, cross=chamberPortal, end=-42.5
slab(end,start,-7,7)
for(const a of [-1,1]){
  wall(-34.5,a*7,16,6.53)
  for(const [x,w] of [[-30,7],[-38,9]])face(mosaic,x,.035,a*5.28,w,.172,0,-P/2)
}
portalWall(end,7,6.53)
face(mosaic,-41.72,.036,0,10.39,.172,P/2,-P/2)
box(cream,-34.5,6.59,0,16,.16,14)

// The last vaulted bay belongs to the hall. The portal is one bay
// behind the shaft, leaving four metres of level floor to the stair.
obj(vault,vaultPlaster,-30,4.76,0,3.5,1.71,7)
// Grey transverse band and dark checked borders at the high landing.
box(0x696759,-26.5,.034,0,1.1,.004,7.8)
for(const u of [-27.05,-25.95])face(mosaic,u,.038,0,7.95,.172,P/2,-P/2)

// Stepped coving, framed plaster panels and a pendant rose.
for(const a of [-1,1]){
  for(const [y,h,t,m] of [[5.86,.08,.08,ashlar],[5.98,.17,.13,white],
    [6.12,.11,.23,cream],[6.26,.17,.34,lime],[6.42,.15,.46,white]]){
    box(m,-38,y,a*(6.85-t/2),8.65,h,t)
    box(m,-38+a*(4.28-t/2),y,0,t,h,13.7)
  }
  for(const [r,h,w,m] of [[3.41,6.45,.09,ashlar],[3.32,6.42,.105,white],
    [3.14,6.47,.05,lime]]){
    box(m,-38+a*r,h,0,w,.14,2*r+w)
    box(m,-38,h,a*r,2*r-w,.14,w)
  }
}
for(const [r,y,m] of [[.91,6.48,white],[.74,6.44,ashlar],[.68,6.4,cream],[.32,6.36,white]])
  cyl(m,-38,y,0,r,.067,r,48)
for(let i=0;i<16;i++){
  const t=i*P/8
  orb(white,-38+.47*Math.sin(t),6.36,.47*Math.cos(t),.063,.055,.15,t)
}
basket(-38,0,4.58,6.33)
basket(-30,0,4.58,6.47)

// Interpret the hall's pale mouldings and dark joinery at both thresholds.
// Turn a half-round plaster bead with a recessed step around each lunette.
// Radius runs from the opening to the shoulder; negative Y faces the lobby.
const lobbyHood=new T.LatheGeometry([
  [1.021,-.352],[1.021,-.383],[1.039,-.398],[1.062,-.397],
  [1.081,-.374],[1.138,-.374],[1.154,-.389],[1.19,-.389],[1.208,-.352]
].map(([r,y])=>new T.Vector2(r,y)),32,-P/2,P)

// Inset borders follow the floor and the existing slope into the chamber.
// Keep below the height of the adjacent terrazzo bands / sill caps.
for(const [x,y,pitch] of [[cross-.29,.03,0],[-43,.016,.03]]){
  for(const a of [-1,1]){
    const dx=a*.15, h=y+dx*Math.tan(pitch)
    box(blackMarble,x+dx,h,0,.059,.006,3.24,0,0,pitch)
    box(brass,x+dx,h+.002,0,.012,.004,3.21,0,0,pitch)
    box(blackMarble,x,y,a*1.6,.24,.006,.04,0,0,pitch)
  }
}

// Matching pairs of folded-back oak leaves, brass pulls and raised panels.
for(const [x,inward] of [[cross,-1],[end,1]]){
  const u=x+inward*1.14
  for(const a of [-1,1]){
    // Carry the return to the deep oak lining at the chamber end.
    box(walnut,x+inward*.2,2,a*1.85,.4,4,.32)
    box(edge,x+inward*.41,2,a*1.85,.065,4,.23)
    box(brass,x+inward*.45,2,a*1.765,.023,4,.026)
    // Stop the flutes at a stepped foot and a diamond-cut corner block.
    // The casing stays behind the existing brass bead on the jamb.
    const stile=a*1.898
    for(const [y,h,w,d,m] of [[.107,.154,.221,.46,walnut],[.32,.272,.19,.451,oak],
      [.475,.052,.22,.46,edge],[3.668,.064,.21,.458,edge],
      [3.845,.29,.219,.451,oak],[3.983,.034,.222,.46,walnut]])
      box(m,x+inward*(d-.032),y,stile,.064,h,w)
    for(const offset of [-.055,0,.055])
      box(walnut,x+inward*.444,2.067,stile+offset,.008,3.116,.021)
    box(walnut,x+inward*.453,3.841,stile,.01,.132,.132,0,P/4)
    box(edge,x+inward*.457,3.841,stile,.008,.095,.095,0,P/4)
    box(oak,u,1.995,a*1.64,1.61,3.88,.113)
    for(const [y,h] of [[.63,.88],[1.56,.68],[2.98,1.86]]){
      box(edge,u,y,a*1.575,1.33,h,.055)
      box(walnut,u,y,a*1.541,1.23,h-.095,.029)
      box(oak,u,y,a*1.521,1.17,h-.165,.028)
    }
    // Blackened straps seat on the flat rails between the raised panels.
    const hinge=u-inward*.795
    for(const y of [1.145,1.975]){
      box(iron,hinge+inward*.213,y,a*1.575,.426,.053,.022)
      box(iron,hinge+inward*.432,y,a*1.574,.086,.086,.024,0,0,P/4)
      cyl(brass,hinge,y,a*1.57,.026,.13)
      for(const d of [.094,.432])
        box(brass,hinge+inward*d,y,a*1.56,.024,.024,.012,0,0,P/4)
    }
    const pull=u+inward*.71
    box(iron,pull,1.19,a*1.571,.109,.409,.032)
    for(const y of [.987,1.393])
      box(iron,pull,y,a*1.57,.078,.078,.03,0,0,P/4)
    box(brass,pull,1.19,a*1.554,.086,.36,.058)
    cyl(brass,pull,1.19,a*1.41,.026,.26)
    for(const y of [1.06,1.32])box(brass,pull,y,a*1.47,.042,.044,.16)
    shadow(u,a*1.64,2.62,.75,.044)
    // Carved lunettes either side of the door, with paired wall lights.
    const z=a*4.24
    obj(niche,lime,x+inward*.15,3.56,z,1,1,1,inward*P/2)
    obj(fan,relief,x+inward*.22,3.56,z,1.02,1.01,1,inward*P/2)
    face(relief,x+inward*.22,2.7,z,2.04,1.72,inward*P/2)
    obj(lobbyHood,white,x,3.56,z,1,1,1,inward*P/2,-P/2)
    box(ashlar,x+inward*.305,1.839,z,.186,.059,2.52)
    box(white,x+inward*.314,1.886,z,.201,.06,2.57)
    for(const b of [-1,1]){
      const cheek=z+b*1.13
      for(const offset of [-.079,.041])
        box(white,x+inward*.371,2.714,cheek+b*offset,.04,1.604,.035)
      box(ashlar,x+inward*.312,3.486,cheek,.174,.046,.258)
      box(white,x+inward*.317,3.54,cheek,.203,.068,.302)
    }
    for(const b of [-1,1]){
      box(lime,x+inward*.255,2.7,z+b*1.13,.21,1.72,.22)
      box(brass,x+inward*.48,2.58,z+b*.14,.055,.047,.34)
      cyl(brass,x+inward*.48,2.68,z+b*.28,.076,.19,.107)
      orb(glow,x+inward*.48,2.89,z+b*.28,.119,.205,.119)
    }
    orb(brass,x+inward*.33,2.58,z,.17,.255,.16)
  }
  for(const [y,h,w,d,m] of [[4.08,.16,4.12,.48,walnut],[4.2,.09,4.27,.53,edge],
    [4.54,.59,4.04,.34,oak],[4.88,.11,4.24,.46,walnut],[5,.13,4.44,.55,marble]])
    box(m,x+inward*d/2,y,0,d,h,w)
}
plaque('FOLKETINGSSALEN',end+.35,4.54,0,3.36,P/2)
plaque('VANDREHALLEN',cross-.35,4.54,0,3.36,-P/2)

// The chamber's rear lining is at z=-62. Finish the deep reveal to its
// carpet with a gently falling sill, clear of the chamber's own jambs.
for(const a of [-1,1]){
  box(oak,-43,2,a*1.85,1,4,.32)
  for(const x of [-42.68,-43.27])box(edge,x,2,a*1.68,.055,4,.048)
}
box(oak,-43,4.12,0,1,.24,3.69)
box(walnut,-43,-.11,0,1,.21,3.5)
box(marble,-43,.001,0,1,.03,3.41,0,0,.03)
for(const x of [-43.46,-42.54])box(brass,x,.018+.03*(x+43),0,.05,.005,3.39)
box(walnut,-44,-.06,0,1,.1,3.5)
}
for(const x of [-38,-30,-9.6,9.6,-6,29.5]){
  const dz=x===-9.6?2.02:0 // back of the recessed gallery niche
  const portrait=Math.abs(x)===9.6
  obj(niche,lime,x,2.7,-6.84+dz,1,1,1)
  for(const a of [-1,1])box(lime,x+a*1.13,1.36,-6.735+dz,.22,2.69,.21)
  if(portrait){
    face(relief,x,1.95,-6.74+dz,2.06,1.5)
    obj(fan,relief,x,2.7,-6.74+dz,1.026,1.026,1)
    continue
  }
  box(walnut,x,1.484,-6.755,2.08,2.91,.145)
  for(const a of [-1,1]){
    const u=x+a*.496
    box(0xe4ddca,u,1.46,-6.657,.979,2.836,.052)
    for(const [y,h] of [[.57,.79],[1.38,.63],[2.25,.91]]){
      box(0xafa998,u,y,-6.621,.774,h,.024)
      box(cream,u,y,-6.601,.737,h-.041,.022)
      box(y>2?0x524940:0xd9d3c5,u,y,-6.584,.657,h-.129,.016)
    }
    box(brass,x+a*.09,1.165,-6.573,.066,.213,.061)
    orb(brass,x+a*.09,1.188,-6.509,.048,.048,.063)
  }
  box(cream,x,2.921,-6.66,2.08,.121,.154)
}
for(let j=-2;j<=2;j++){
  const x=-17.5+j*2.52
  box(brass,x,3.34,-4.05,2.29,2.69,.2)
  face('art'+(j+2),x,3.34,-3.93,2.09,2.48)
}
plaque('GALLERI',-17.5,5.85,-4.05,2.73)
// Læsesalen is an interpretation within the existing hall bays. Narrow
// cases of matched bindings, with the oak and blue seats of the hall.
const readingPaper=(()=>{
const newsprint=paint(600,800,c=>{
  const ink='#222933',red='#8a2330'
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(text,x,y,size,width,color=ink){
    c.fillStyle=color;c.font=`bold ${size}px Georgia,serif`
    c.textAlign='center';c.fillText(text,x,y,width)
  }
  rect('#f6f1df',0,0,600,800)
  line('K Ø B E N H A V N     •     S L O T S H O L M E N',300,29,14,546,red)
  line('Borgbladet',300,112,102,550)
  rect(ink,23,127,554,5)
  rect(ink,23,136,554,1)
  line('Tinget åbner igen',300,198,66,562)
  line('Den første tirsdag i oktober begynder et nyt folketingsår',300,230,21,555,red)
  // Two-colour cut of the tower, roofline and canal.
  rect('#adc1c1',25,248,550,220)
  rect('#759594',25,468,550,51)
  for(const a of [-1,1]){
    c.save();c.translate(300,468);c.scale(a,1)
    rect('#657579',30,-88,245,88)
    rect(ink,30,-90,245,23)
    for(let i=0;i<13;i++)for(let j=0;j<3;j++)
      rect('#f7ecd5',49+i*18,-58+j*20,7,12)
    rect(ink,0,-116,45,116)
    rect(ink,0,-135,29,20)
    rect(ink,0,-169,13,35)
    for(let i=0;i<6;i++)rect(ink,0,-182+i*10,3+i*5,10)
    rect('#eadbbc',10,-103,10,26)
    rect('#eadbbc',27,-103,10,26)
    for(let i=0;i<17;i++)rect(i%2?ink:'#e9e4ce',(i*43)%206,5+i*2.35,20+(i*17)%47,2)
    c.restore()
  }
  rect(ink,298,266,4,43)
  c.fillStyle='#b8c2b9';c.beginPath();c.arc(300,452,21,P,2*P);c.fill()
  rect('#b8c2b9',279,452,42,16)
  const copy=[
    ['Åbningsdagen','Når bladene skifter farve, begynder et nyt år på Christiansborg. I salen tager medlemmerne plads for at høre statsministerens tale.'],
    ['Fra talerstolen','I sin åbningstale fortæller statsministeren om rigets tilstand og om de opgaver, regeringen vil tage fat på i det kommende år.'],
    ['På tryk','Efter mødet kan man læse hele talen i Folketingstidende. Her finder man også de taler, som medlemmerne holder under åbningsdebatten.']
  ]
  for(let i=0;i<3;i++){
    const [title,text]=copy[i],x=26+i*187
    line(title,x+86,557,24,172)
    c.font='17px Georgia,serif';c.textAlign='left'
    let row='',y=583
    for(const word of text.split(' ')){
      if(c.measureText(row+word).width>173){c.fillText(row,x,y);row='';y+=20}
      row+=word+' '
    }
    c.fillText(row,x,y)
  }
  rect(red,24,778,552,3)
  const fold=c.createLinearGradient(0,387,0,418)
  fold.addColorStop(0,'#0000');fold.addColorStop(.4,'#27130234')
  fold.addColorStop(.45,'#fff6');fold.addColorStop(1,'#fff0')
  rect(fold,0,387,600,31)
})
newsprint.anisotropy=8
const paper=new T.MeshStandardMaterial({map:newsprint,roughness:1})

// One indexed mesh and one sheet of bindings for all five cases. A
// gathering of five shares the tooling, but each volume has its own
// shoulders, depth and head.
const bindings=paint(1024,1024,c=>{
  const cloth=['#6c2e26','#294448','#926044','#493838','#303a50','#584c30','#76383a','#3e5040']
  c.textAlign='center'
  for(let i=0;i<16;i++)for(let n=0;n<5;n++){
    c.save();c.translate(i%4*256+n*51,Math.floor(i/4)*256)
    c.fillStyle=cloth[i%8];c.fillRect(0,0,51,256)
    c.fillStyle=i%3?'#301e1a':'#521724';c.fillRect(2,42,47,63)
    c.fillStyle='#edca82';c.font='bold 9px Georgia,serif'
    c.fillText(i<8?'RIGSDAGS':'FOLKETINGS',26,62,43)
    c.fillText('TIDENDE',26,74,43)
    c.font='bold 13px Georgia,serif'
    c.fillText((i<8?1900:1955)+i*4,26,94)
    c.fillText(['I','II','III','IV','V'][n],26,141)
    for(const y of [12,38,103,166,224,242]){
      c.fillStyle='#22130692';c.fillRect(0,y,51,5)
      c.fillStyle='#e3ba70';c.fillRect(0,y,51,2)
    }
    const roll=c.createLinearGradient(0,0,51,0)
    for(const [p,col] of [[0,'#000b'],[.19,'#fff2'],[.46,'#fff0'],[.88,'#0003'],[1,'#000e']])roll.addColorStop(p,col)
    c.fillStyle=roll;c.fillRect(0,0,51,256);c.restore()
  }
  c.fillStyle='#c9ac78';c.fillRect(0,253,16,6)
})
const pos=[],uv=[],idx=[]
function row(x,y,k,r,start){
  const h=.318+.103*r[start]
  for(let n=0;n<5;n++){
    const left=x+(n-2.5)*.073,right=left+.072
    const top=y+h+.012*r[start+n+1],front=-5.69+.043*r[start+n+2],back=front-.26
    const u=(k%4*256+n*51+1)/1024,v=1-(Math.floor(k/4)*256+2)/1024
    function quad(a,b,c,d,s,t,w=0,l=0){
      const o=pos.length/3
      pos.push(...a,...b,...c,...d);idx.push(o,o+1,o+2,o,o+2,o+3)
      uv.push(s,t-l,s+w,t-l,s+w,t,s,t)
    }
    quad([left,y,front],[right,y,front],[right,top,front],[left,top,front],u,v,49/1024,252/1024)
    quad([left,top,front],[right,top,front],[right,top,back],[left,top,back],.008,.75)
    for(const side of [-1,1]){
      const a=side<0?back:front,b=side<0?front:back,X=side<0?left:right
      quad([X,y,a],[X,y,b],[X,top,b],[X,top,a],u+.036,v-.69)
    }
  }
}
for(let j=-2;j<=2;j++){
  const x=17.5+j*2.52
  box(walnut,x,2.41,-6.43,2.52,4.8,.72)
  box(panelOak,x,.43,-5.89,2.49,.78,.46)
  for(const a of [-1,0,1]){
    const u=x+a*.8
    box(walnut,u,.436,-5.652,.718,.581,.042)
    box(panelOak,u,.436,-5.626,.665,.521,.042)
    box(brass,u,.584,-5.596,.118,.043,.027)
    box(walnut,u,.584,-5.578,.076,.022,.015)
  }
  for(const y of [.119,.822,4.73])box(panelOak,x,y,-6,2.52,.125,.9)
  for(const a of [-1,1]){
    box(panelOak,x+a*1.216,2.774,-5.846,.088,3.83,.568)
    box(honey,x+a*1.216,2.774,-5.557,.046,3.82,.014)
    box(edge,x+a*.4,2.774,-5.86,.049,3.83,.564)
  }
  for(let k=0;k<7;k++){
    const y=.8845+.54*k
    if(k){
      if(j===0&&k===2){
        for(const a of [-1,1])box(edge,x+a*.8,y-.03,-5.86,.78,.06,.592)
      }else box(edge,x,y-.03,-5.86,2.43,.06,.592)
    }
    // Preserve 8 x 14 x 2 samples per case, including the news bay.
    const r=Array.from({length:32},()=>rand())
    for(let a=0;a<6;a++){
      if(j===0&&(k===1||k===2)&&(a===2||a===3))continue
      const u=x+.8*(Math.floor(a/2)-1)+(a%2?.1825:-.1825)
      row(u,y,(k*5+(j+2)*7+a)%16,r,5*a)
    }
  }
}
const books=new T.BufferGeometry()
books.setAttribute('position',new T.Float32BufferAttribute(pos,3))
books.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
books.setIndex(idx);books.computeVertexNormals()
obj(books,new T.MeshStandardMaterial({map:bindings}),0,0,0,1,1,1)

// The stop looks east at the middle bay. Face the current issue out
// on a raked board, above its retaining ledge and below the name rail.
const tilt=-.29
box(panelOak,17.5,2.333,-5.83,.75,.22,.38)
plaque('LÆSESALEN',17.5,2.333,-5.637,.727)
box(walnut,17.5,1.836,-5.84,.687,.792,.084,0,tilt)
box(honey,17.5,1.848,-5.795,.633,.748,.016,0,tilt)
box(cream,17.5,1.851,-5.777,.522,.696,.018,0,tilt)
face(paper,17.5,1.854,-5.766,.522,.696,0,tilt)
box(edge,17.5,1.475,-5.757,.742,.101,.334)
box(brass,17.5,1.539,-5.62,.686,.034,.021)
return paper
})()
// Plan 10 locates the end of the hall at +14 m. Carry the groined
// aisles, cross gallery and terrazzo one more bay beyond the landing.
slab(26.5,32.5,-7,7)
box(cream,29.5,10.1,0,6,.2,14)
box(lime,29.5,6.77,0,6,.31,5.5)
for(const a of [-1,1]){
  wall(29.5,7*a,6,10)
  box(ashlar,29.5,6.795,a*4.89,6,.28,4.15)
  box(fillet,29.5,6.951,a*4.89,6,.04,4.15)
  face(mosaic,29.5,.035,5.28*a,6,.172,0,-P/2)
}
face(mosaic,31.7,.036,0,10.39,.172,P/2,-P/2)

// Plan af 1ste Sal (1926), registered to the existing chamber threshold.
// The transverse bay opens to the left when approaching Landstingssalen.
// In the hall frame u=Z+18.5, v=41-X. The stair-end column at u=34
// is distinct from the square support between the two openings.
{
 const mid=38.4,post=-4.3
 slab(32.5,42.5,post,4.8)
 slab(32.5,34.32,-4.8,post)
 // Continue the hall terrazzo UVs across the joint. Carry cool, soft
 // pools from both casements across the floor to the warm arch line.
 const stone=paving.clone()
 stone.vertexColors=true
 const floor=new T.PlaneGeometry(8.18,9.06,36,32)
 const {position,uv}=floor.attributes,spill=[]
 for(let i=0;i<position.count;i++){
  const u=38.41+position.getX(i),v=-8.83-position.getY(i)
  uv.setXY(i,u/4,-v/4)
  const d=Math.max(0,post-v),du=Math.abs(u-mid)-1.99
  const sky=Math.exp(-((du/1.1)**2))*(d/9)**1.5
  const k=1-.39*Math.min(1,d/3)
  spill.push(k+.28*sky,k+.036*d+.62*sky,k+.087*d+1.39*sky)
 }
 floor.setAttribute('color',new T.Float32BufferAttribute(spill,3))
 box(marble,38.41,-.095,-8.83,8.18,.24,9.06)
 obj(floor,stone,38.41,.03,-8.83,1,1,1,0,-P/2)
 box(lime,37.5,6.68,0,10,.24,9.6)
 box(lime,38.41,6.68,-9.08,8.18,.24,8.56)
 box(cream,32.5,8.25,0,.28,3.5,14)
 const fork=head(1.81,1.65,.34,.94,1.86)
 for(const a of [-1,1]){
  wall(32.5,a*5.77,2.46,6.56,true)
  box(ashlar,34,4.59,a*4.354,.77,.32,.382)
  // Twin openings onto the stair landing, with no second doorway.
  obj(fork,bayPlaster,33.69,4.73,a*2.15,1,1,1,P/2)
  box(walnut,42.49,2,a*1.825,.54,4,.25)
  box(oak,42.18,2,a*1.83,.1,4,.22)
  box(brass,42.115,2,a*1.76,.033,4,.026)
 }
 box(cream,42.49,5.3,0,.28,2.52,3.48)
 box(walnut,42.44,4.09,0,.56,.18,4.12)
 for(const y of [4.23,4.99,5.12])box(marble,42.35,y,0,.62,.125,4.4)
 const inscription=paint(768,148,c=>{
  c.fillStyle='#80937e';c.fillRect(0,0,768,148)
  c.fillStyle='#eee2c9';c.fillRect(14,12,740,124)
  c.fillStyle='#695242';c.font='42px Georgia, serif';c.textAlign='center'
  c.fillText('LOGH SCAL GØRES ÆFTÆR ALLÆ',384,65,694)
  c.fillText('MENS GAFFN',384,115)
 })
 face(new T.MeshStandardMaterial({map:inscription}),42.12,4.61,0,3.45,.665,-P/2)
 box(brass,42.5,.035,0,.088,.012,3.4)

 // The two barrel soffits spring from a shared square abacus. One
 // groined vault on each side, with the ribs meeting at the corners.
 const span=head(1.5,1.54,.4,.72,3.02,16)
 for(const a of [-1,1]){
  const u=mid+a*1.9
  obj(span,bayPlaster,u,3.55,post-.36,1,1,1)
  face(0x747565,u,.035,post,2.94,.88,0,-P/2)
  for(const b of [-1,1]){
   face(mosaic,u,.036,post+b*.505,3.12,.15,0,-P/2)
   face(mosaic,u+b*1.485,.037,post,.86,.15,P/2,-P/2)
  }
  face(mosaic,mid+a*3.55,.036,-8.23,7.02,.148,P/2,-P/2)
 }
 // Along the mouth and window wall the vault divides into paired
 // lunettes. Sink the middle spring to the capital, letting the two
 // barrels merge back into the nave groin at the crown.
 function bayVault(windows){
  const g=vault.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=Math.abs(p.getX(i)),z=p.getZ(i)
   // Meet the taller marble-column arcade on the stair side.
   if(!windows&&p.getX(i)<-.73){
    const t=(Math.abs(.295+4.241*z)-2.15)/1.81
    const spring=1.18+1.65*Math.sqrt(Math.max(0,1-t*t))
    p.setY(i,T.MathUtils.lerp(p.getY(i),spring/2.35,(x-.73)/.27))
   }
   if(!windows&&z>=0)continue
   const rise=Math.sqrt(Math.max(0,4*x*(1-x)))
   const blend=Math.max(0,Math.abs(z)-x)/Math.max(.001,1-x)
   p.setY(i,T.MathUtils.lerp(p.getY(i),.68*rise,blend**3))
  }
  g.computeVertexNormals()
  return g
 }
 obj(bayVault(true),groins,mid,3.55,-8.33,3.815,2.35,3.677)
 obj(bayVault(false),groins,mid,3.55,.295,3.815,2.35,4.241)
 basket(mid,.295,4.03,5.9)
 basket(mid,-8.33,4.03,5.9)
 {
  const wash=paint(512,896,c=>{
   const g=c.createLinearGradient(0,0,0,896)
   g.addColorStop(0,'#c7beb0');g.addColorStop(.21,'#eeeae1')
   g.addColorStop(.73,'#fffdf7');g.addColorStop(1,'#e1d8ca')
   c.fillStyle=g;c.fillRect(0,0,512,896)
   // Painted brick through limewash; a rose and sage tendril above the oak.
   for(let j=0;j<52;j++)for(let i=-1;i<13;i++){
    const x=i*42+(j%2)*21,y=j*16
    c.fillStyle='#86766410';c.fillRect(x,y,41,1.3);c.fillRect(x,y,1,16)
    c.fillStyle='#ffffff38';c.fillRect(x,y+1.3,40,1)
   }
   c.fillStyle='#e4d7bf';c.fillRect(0,834,512,62)
   c.strokeStyle='#756454';c.lineWidth=1.3
   for(let j=0;j<8;j++){
    c.save();c.translate(j*64+32,864)
    for(let k=0;k<2;k++){
     c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(32,-46,47,18,19,12)
     c.bezierCurveTo(11,10,14,-4,22,1);c.stroke()
     for(const [x,y,a] of [[7,-22,-.7],[19,-13,.8],[5,11,-.85]]){
      c.beginPath();c.ellipse(x,y,8,2.4,a,0,2*P);c.fillStyle='#89917c';c.fill();c.stroke()
     }
     c.rotate(P)
    }
    for(let k=0;k<6;k++){
     c.rotate(P/3);c.beginPath();c.ellipse(6,0,5,3.8,0,0,2*P)
     c.fillStyle='#bb8478';c.fill();c.stroke()
    }
    c.restore()
   }
  })
  wash.anisotropy=4
  wash.wrapS=T.RepeatWrapping
  const plasterwork=new T.MeshStandardMaterial({map:wash,color:0xe9ecff})
  const fields=[],courses=[]
  const oakField=panelFinish(0xa97141,.46)
  // Each room-facing finish starts on its wall axis. Run the brick and
  // floral frieze at a fixed scale through the raised oak returns.
  function field(u,v,r,w){
   const s=Math.sin(r),c=Math.cos(r)
   function course(m,x,y,d,b,h,t){
    box(m,u+s*d+c*x,y,v+c*d-s*x,b,h,t,r)
   }
   course(lime,0,3.28,.13,w,6.56,.28)
   for(const i of [0,1,2,2,1,3]){
    const x=(i%2-.5)*w
    fields.push(u+s*.272+c*x,i<2?1.192:5.8,v+c*.272-s*x)
    courses.push((x+w/2)/2.54,i<2?0:1)
   }
   course(oakField,0,.61,.255,w,1.16,.077)
   for(const [m,y,h,d] of [[walnut,.107,.154,.344],[edge,.226,.084,.331],
    [panelOak,1.145,.096,.337],[edge,1.208,.035,.36],
    [lime,1.512,.035,.311],[ashlar,1.538,.016,.29]])
    course(m,0,y,d-.065,w,h,.13)
   const n=Math.max(1,Math.round(w/1.26)),step=w/n
   for(let j=0;j<n;j++){
    const x=(j+.5)*step-w/2
    course(oak,x,.675,.297,step-.13,.7,.021)
    course(honey,x,.675,.308,step-.17,.66,.019)
    course(oakField,x,.675,.317,step-.231,.599,.015)
   }
  }
  field(33.55,-4.8,0,2.1)
  field(34.32,-8.69,P/2,8.22)
  field(42.49,-5.885,-P/2,8.29)
  field(42.49,3.27,-P/2,3.06)
  field(34.875,4.8,P,4.75)
  field(40.875,4.8,P,3.25)
  function cap(u,v){
   for(const [m,y,h,w] of [[lime,3.235,.06,.795],[fillet,3.28,.035,.805],
    [ashlar,3.398,.202,.836],[carved,3.521,.062,.929]])
    box(m,u,y,v,w,h,w)
  }
  // Wrap the post on all four faces. The smaller projecting responds
  // return into the long walls with the same cap and dado.
  for(const [u,ends] of [[34.6,[P/2]],[mid,[P/2,-P/2]],[42.2,[-P/2]]]){
   for(const r of [0,P,...ends]){
    field(u+.085*Math.sin(r),post+.085*Math.cos(r),r,.72)
   }
   cap(u,post)
   shadow(u,post,1.8,1.8)
  }
  for(const v of [-12,4.53])for(const u of [34.6,42.2])cap(u,v)
  cap(mid,-12)
  for(const u of [37.17,39.33])cap(u,4.72)
  // The barrel and outer lunette meet behind the plane of the wash.
  const lunette=head(1.51,1.54,.39,.385,3.03)
  for(const a of [-1,1])obj(lunette,lime,mid+a*1.9,3.55,-12.39,1,1,1)
  // Narrow transverse passage on the desk side. The model ends at the
  // clock recess; no onward route into the former reading room.
  obj(head(1,1,.05,1.92,4.23),lime,38.25,2.34,4.53,1,1,1)
  for(const a of [-1,1]){
   box(ashlar,38.25+a*1.07,1.17,5.49,.14,2.34,1.92)
   box(oak,38.25+a*1.07,.6,5.49,.23,1.2,1.92)
   box(oak,38.25+a*.85,1.26,6.31,.33,2.52,.24)
   box(walnut,38.25+a*.85,1.26,6.17,.23,2.28,.05)
  }
  slab(37.25,39.25,4.8,6.45)
  box(ashlar,38.25,1.67,6.5,2.1,3.34,.16)
  face(windowLight,38.25,1.54,6.4,1.42,1.91,P)
  box(panelOak,38.25,.285,6.33,1.45,.57,.17)
  for(const y of [1.32,1.97,2.53])box(white,38.25,y,6.35,1.42,.041,.08)
  for(const u of [37.9,38.25,38.6])box(white,u,1.54,6.35,.04,1.91,.08)
  box(walnut,38.25,2.84,6.26,.456,.484,.2)
  obj(fan,white,38.25,2.84,6.15,.18,.18,1,P)
  obj(fan,white,38.25,2.84,6.15,.18,.18,1,P,0,P)
  for(const t of [.53,-1.47])box(iron,38.25-.063*Math.sin(t),2.84+.063*Math.cos(t),6.144,.017,.145,.009,0,0,t)

  // A single closed leaf toward Ridebanen, set back from the oak line.
  field(42.49,-12.05,-P/2,1.3)
  obj(head(.685,.78,.04,.45,4.08),lime,42.216,2.49,-10.715,1,1,1,P/2)
  box(lime,42.63,2.928,-10.715,.095,.945,1.394)
  box(oak,42.62,1.25,-10.715,.09,2.5,1.37)
  box(panelOak,42.41,2.47,-10.715,.41,.075,1.396)
  for(const a of [-1,1])box(panelOak,42.4,1.265,-10.715+a*.637,.38,2.53,.1)
  for(const [y,h] of [[.42,.54],[1.44,1.25]]){
   box(walnut,42.563,y,-10.715,.039,h,1)
   box(honey,42.54,y,-10.715,.03,h-.05,.95)
   box(panelOak,42.518,y,-10.715,.024,h-.123,.88)
  }
  plaque('TIL RIDEBANEN',42.53,2.257,-10.715,.926,-P/2)
  box(brass,42.51,1.11,-10.218,.08,.23,.065)
  orb(brass,42.432,1.14,-10.218,.061,.061,.052)
  // Four folding desks and the shorter pair across the pilaster.
  function shelves(v,n,w){
   for(let j=0;j<n;j++){
    const z=v+(j+.5)*w/n
    box(panelOak,41.943,.95,z,.42,.048,w/n-.013)
    box(honey,41.739,.943,z,.029,.054,w/n-.022)
    for(const a of [-1,1]){
     box(brass,41.975,.736,z+a*.28,.025,.493,.023,0,0,.68)
     box(brass,42.148,.69,z+a*.28,.023,.47,.036)
    }
   }
  }
  shelves(-9.96,4,5.13)
  shelves(-3.79,2,1.81)
  const proverb=paint(512,96,c=>{
   c.fillStyle='#e6d9bf';c.fillRect(0,0,512,96)
   c.strokeStyle='#967860';c.lineWidth=3;c.strokeRect(4,4,504,88)
   c.textAlign='center';c.font='28px Georgia, serif';c.fillStyle='#594634'
   c.fillText('GERNING VIL HAVE TID, MEN',256,40)
   c.fillText('TID VIL OGSAA HAVE GERNING',256,73)
  })
  // Arched light wells, backed independently of the exterior window grid.
  // Four lights across, eight up, heavy transom above the lower sash.
  field(mid,-12.272,0,1.8)
  face(new T.MeshStandardMaterial({map:proverb}),mid,1.36,-11.99,1.18,.228)
  const reveal=head(1.09,1,.015,1.265,2.96,16)
  const stoneGrey=surface('marble_01',1,1.7,0xa9a4a4)
  const sky=new T.MeshBasicMaterial({toneMapped:false,map:paint(256,448,c=>{
   const g=c.createLinearGradient(0,0,0,448)
   g.addColorStop(0,'#e1eeff');g.addColorStop(.52,'#ffffff')
   g.addColorStop(1,'#b5cadc')
   c.fillStyle=g;c.fillRect(0,0,256,448)
   c.fillStyle='#d5dfeb';c.fillRect(0,298,256,150)
   c.fillStyle='#bccfdf'
   for(let j=0;j<6;j++)c.fillRect(5+44*j,328,21,59)
  })})
  for(const a of [-1,1]){
   const u=mid+1.99*a,v=-12.386
   field(mid+3.525*a,-12.272,0,.89)
   obj(reveal,lime,u,3.61,-13.265,1,1,1)
   box(lime,u,2.325,-13.317,2.21,4.65,.105)
   box(panelOak,u,.55,-13.198,2.15,1.04,.158)
   for(const b of [-1,1]){
    const x=u+1.09*b
    box(lime,x,1.82,-12.63,.042,3.64,1.26)
    box(panelOak,x,.56,-12.63,.099,1.07,1.26)
    box(edge,x,1.093,-12.63,.123,.071,1.26)
    box(oak,u+.906*b,2.55,-13.15,.09,3.14,.161)
    box(panelOak,u+.52*b,.534,-13.095,.94,.717,.061)
    face(mosaic,x-.137*b,.036,-12.54,.999,.122,P/2,-P/2)
   }
   face(sky,u,2.57,-13.24,1.795,3.025)
   for(let j=-2;j<=2;j++)box(fillet,u+j*.435,2.57,-13.189,j?.028:.07,3.04,.078)
   for(let j=0;j<=8;j++)box(fillet,u,1.07+j*.375,-13.176,1.76,j===4?.082:.029,.072)
   box(oak,u,4.107,-13.169,1.91,.096,.198)
   box(panelOak,u,1.058,-13.116,2.106,.084,.267)
   // White busts stand inside the reveals, ahead of the low sills.
   for(const [y,h,w] of [[.132,.204,.407],[.26,.052,.37],[.883,1.194,.335],[1.505,.05,.36]])
    box(stoneGrey,u,y,v,w,h,w)
   cyl(white,u,1.552,v,.105,.05,.093)
   cyl(white,u,1.628,v,.072,.126,.118)
   orb(white,u,1.755,v,.222,.125,.129,-a*.21,0,a*.134)
   orb(white,u,1.865,v,.084,.144,.084)
   orb(white,u,2.008,v,.104,.15,.113)
   orb(white,u-a*.025,1.996,v+.11,.021,.039,.028,-a*.2,.2)
   orb(white,u,2.081,v-.022,.115,.098,.116)
   for(let j=-2;j<=2;j++)orb(white,u+.041*j,2.122-.012*j*j,v+.041,.04,.05,.05)
   if(a>0)for(let j=0;j<3;j++)orb(white,u,1.69+.043*j,v,.153+j*.021,.081,.132,0,0,-.34)
   shadow(u,v,.85,.66)
  }

  batch(fields,'uv',courses,2,plasterwork)

  // The grey curved counter turns towards the Buhl / Stauning corner.
  for(let j=0;j<10;j++){
   const r=.07+.085*j
   for(const [y,h,d,m] of [[.127,.18,0,fillet],[.679,.93,0,ashlar],
    [.505,.059,.009,fillet],[.875,.059,.009,fillet],[1.155,.044,.023,fillet]]){
    const radius=2.28+d
    box(m,40.07+radius*Math.sin(r),y,5.91-radius*Math.cos(r),.221,h,.388,-r)
   }
  }

  // Two portrait meshes: mitred rails with a dark rebate, sloping gilded
  // face and raised sight edge; and one set of UVs for art and labels.
  const rails=[],colours=[],prints=[],coords=[]
  const gold=0xe6b767,silver=0xe1dacf,champagne=0xe3caa3
  function hang(order,u,v,r,w,h,trim=.056,finish=gold){
   const i=order-1,s=Math.sin(r),c=Math.cos(r),base=1.755
   const point=(x,y,d)=>[u+c*x+s*d,y,v-s*x+c*d]
   const rect=(width,height,y,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(
    ([a,b])=>point(a*width/2,y+b*height/2,d))
   const [U,,V]=point(0,0,.316)
   pmFrames.push({i,x:41-V,z:U-18.5,nx:-c,nz:s,width:w,top:base+h})
   const colour=new T.Color(finish)
   // Profiles run from wall, across the mitre, down to the canvas.
   const profile=trim?[[0,.273],[0,.345,.36],[.12,.353,1.3],[.21,.34,.64],
    [.3,.34,.29],[.72,.317,.99],[.85,.327,1.37],[1,.324,.74],[1,.31,.22]]:
    [[0,.273],[0,.316,.48]]
   let prev
   for(const [inset,d,k] of profile){
    const edge=rect(w-2*inset*trim,h-2*inset*trim,base+h/2,d)
    if(prev)for(let a=0;a<4;a++){
     const b=(a+1)%4
     for(const p of [prev[a],prev[b],edge[b],prev[a],edge[b],edge[a]]){
      rails.push(...p);colours.push(colour.r*k,colour.g*k,colour.b*k)
     }
    }
    prev=edge
   }
   function print(points,x,y,width,height){
    for(const k of [0,1,2,0,2,3]){
     prints.push(...points[k])
     coords.push((i%4*256+x+(k===1||k===2?width:0))/1024,
      1-((i>>2)*384+y+(k<2?height:0))/1536)
    }
   }
   print(rect(w-2*trim,h-2*trim,base+h/2,.316),9,7,238,298)
   const label=Math.min(.836,w-.026)
   box(walnut,u+s*.287,1.643,v+c*.287,label,.171,.035,r)
   print(rect(label-.014,.156,1.643,.306),5,319,246,57)
  }

  // FT caption IDs. By 2018 Fogh had moved from the window
  // pier to the curved desk, leaving the newest slot for Thorning-Schmidt.
  hang(1,mid,-12.272,0,1.06,1.26,0,0x89796a)
  hang(2,40.81,4.8,P,1.056,1.306,.068)
  hang(3,34.5,4.8,P,1.059,1.334,.082,champagne)
  // Unbroken run on the stair side of the bay.
  hang(4,34.32,-5.43,P/2,.84,1.132,.048)
  hang(5,34.32,-6.49,P/2,.76,.93,.024,0x9b6242)
  hang(6,34.32,-7.53,P/2,.812,.982,.047)
  hang(7,34.32,-8.6,P/2,.81,.9,.037,champagne)
  hang(8,34.32,-9.69,P/2,.863,1.057,.039,silver)
  hang(9,34.32,-10.87,P/2,.812,1.004,.043,champagne)
  // Older photographic order above the folding desks; those five
  // positions are inferred for the later hang. The 2019 view shows
  // Buhl and Stauning on the desk side of the chamber door.
  hang(10,42.49,-8.1,-P/2,.89,1.11,.052)
  hang(11,42.49,-6.81,-P/2,.91,1.12,.041,champagne)
  hang(12,42.49,-5.48,-P/2,.97,1.181,.065)
  hang(13,42.49,-3.381,-P/2,.766,.969)
  hang(15,42.49,-2.424,-P/2,.781,.971,.058)
  hang(14,42.49,2.66,-P/2,.936,1.207)
  hang(16,42.49,3.82,-P/2,.975,1.176,.075,0xbe8d47)
  function batch(positions,attribute,values,size,material){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute(attribute,new T.Float32BufferAttribute(values,size))
   geo.computeVertexNormals()
   obj(geo,material,0,0,0,1,1,1)
  }
  batch(rails,'color',colours,3,new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.43}))
  batch(prints,'uv',coords,2,pmPrints)
 }

}

// Five window places on the existing desk footprint. The newspaper
// faces the seated reader (+v); the aisle sees the upholstered backs.
{
box(panelOak,18,.791,5.88,4.96,.078,1.25)
box(walnut,18,.732,5.88,4.91,.051,1.19)
for(const a of [-1,1]){
  const x=18+2.32*a
  for(const b of [-1,1]){
    const z=5.88+b*.46
    box(edge,x,.39,z,.14,.71,.14)
    box(walnut,x,.113,z,.166,.137,.166)
    box(honey,x,.638,z,.171,.051,.171)
  }
  box(panelOak,x,.21,5.88,.113,.108,.97)
  box(edge,18,.705,5.88+a*.556,4.77,.048,.048)
  const u=18+1.605*a
  cyl(brass,u,.858,6.226,.112,.053,.078)
  cyl(brass,u,1.061,6.226,.016,.372)
  orb(brass,u,1.235,6.226,.068,.059,.068)
  orb(teal,u,1.26,6.226,.239,.108,.187)
  orb(glow,u,1.218,6.226,.214,.075,.17)
  orb(brass,u,1.364,6.226,.032,.039,.032)
}
for(let j=-2;j<=2;j++){
  const x=18+j*1.01,z=j===1?4.827:4.936
  shadow(x,z,1.33,1.36,.051)
  box(walnut,x,.425,z,.571,.091,.532)
  box(teal,x,.497,z,.553,.096,.512)
  box(teal,x,.825,z-.243,.505,.425,.106,0,-.076)
  orb(teal,x,1.015,z-.26,.282,.088,.07)
  box(piping,x,.646,z-.287,.487,.014,.022)
  for(const a of [-1,1]){
    const u=x+a*.267
    box(edge,u,.537,z-.236,.052,.995,.058,0,-.063)
    box(edge,u,.366,z+.207,.051,.655,.053)
    box(honey,u,.698,z,.064,.046,.528)
    box(brass,u,.963,z-.296,.026,.026,.016)
    box(edge,u,.222,z,.033,.036,.444)
  }
  box(brass,x,.832,5.723,.848,.004,.801)
  box(leather,x,.835,5.723,.835,.005,.789)
  const t=P+(rand()-.5)*.116
  if(j===0||j===-2){
    box(cream,x,.844,5.72,.522,.012,.696,t)
    face(readingPaper,x,.851,5.72,.522,.696,t,-P/2)
  }else{
    for(let k=0;k<(j===2?3:1);k++){
      const y=.838+.052*k,u=x-.104+k*.01,a=t+.117*k
      box(k%2?walnut:teal,u,y+.025,5.76,.286,.05,.38,a)
      box(cream,u,y+.025,5.76,.29,.04,.366,a)
      box(brass,u,y+.051,5.76,.17,.003,.027,a)
    }
    box(cream,x+.208,.841,5.602,.199,.006,.278,t)
    box(honey,x+.247,.85,5.593,.009,.011,.182,-.287)
  }
}
shadow(18,5.62,7.8,2.69,.052)
}
}

for(let x of [-24,-18,-12,-6,0,6,12,18,24]){
  const low=x<=-18||x===24
  basket(x===-18?-19.5:x,0,low?4.65:6.35,low?6.615:10)
}
return {windowPlaces,windowResponds,revealFront,arcadeFront}
}
