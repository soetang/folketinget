import * as T from 'three'
import {buildReadingCase,readingBay} from './reading.js'
import {buildConversationRoom} from './conversation-room.js'
import {lawBay} from './constitution.js'
import {buildGalleryWall} from './gallery.js'
import {buildChamberLanding} from './chamber-landing.js'
import {buildLandingColumns} from './landing-columns.js'
import {buildPortraitBay} from './portrait-bay.js'
import {courtArcade,vaultRecesses,buildConversationBays,makeCheek} from './conversation-bays.js'

const P=Math.PI
const lime=0xf2eee6, ashlar=0xaba395, fillet=0x827a6e
const teal=0x19526a, piping=0x39687a, honey=0xa16a3d

// Two drops per stair, measured back from
// the existing lips. Keep the opal reflection and suspension in register.
const stairLights=[-19.5,-11,12,20],stairHoop=4.23
const hearthLight={z:-3.6,hoop:3.53,scale:.72}

export function buildNave(geometry,timber,rooms,{pmFrames,pmPrints,basket}){
  const windows=courtArcade()
  const floor=layTerrazzo(geometry,rooms,windows)
  buildGalleryBacking(geometry,timber,rooms)
  buildLiftRecess(geometry,timber,rooms,floor)
  buildChamberPortal(geometry,timber,rooms)

  const vaults=makeVaults()
  const arcade=buildColonnade(geometry,timber,rooms,vaults,windows)
  buildClockChimney(geometry,timber,rooms)
  furnishHearth(geometry,timber)
  buildUpperGalleries(geometry,rooms,arcade)
  const lunettes=buildWindowArcade(geometry,timber,arcade,windows)

  buildChamberLanding(geometry,timber,rooms,{floor,arcade,basket})
  buildGalleryDoor(geometry,timber,lunettes,-30)
  // The pale paired panels behind the book are separate from the
  // dark timber doors leading into Samtaleværelset.
  buildGalleryDoor(geometry,timber,lunettes,lawBay)
  buildConversationRoom(geometry,timber,rooms,lunettes)
  buildGalleryWall(geometry,timber,rooms,{panelOak:arcade.panelOak,...lunettes})
  buildReadingRoom(geometry,timber,rooms,arcade.panelOak)
  buildLandstingBay(geometry,timber,rooms,floor)
  buildPortraitBay(geometry,timber,rooms,{floor,arcade,lunettes,basket,pmFrames,pmPrints})

  for(const x of stairLights)basket(x,0,stairHoop,10)
  basket(0,hearthLight.z,hearthLight.hoop,6.61,hearthLight.scale)
  return windows
}

// Vandrehallen. The nave runs along local X. Each flight has a clear
// four-metre throat and both its landings are open.
function layTerrazzo({paint,box,obj,face},{marble},windows){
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
  lightTerrazzo(navePaving,windows.windowPlaces)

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
  layMosaicBands({obj,face},mosaic,windows.revealFront)
  return {slab,mosaic,paving}
}

function lightTerrazzo(navePaving,windowPlaces){
  // The alpha strip records the projected glazing, including the
  // interruption at the lift. The floor and its reflection share it.
  const panes=[...windowPlaces,...[-6,0,6].map(x=>({x,pitch:6,light:1.78}))]
  function daylight(x){
    const pane=panes.find(p=>Math.abs(p.x-x)<p.pitch/2)
    if(!pane)return [0,0]
    const dx=Math.abs(pane.x-x)
    return [.5+.5*Math.cos(2*P*dx/pane.pitch),
      1-T.MathUtils.smoothstep(dx,pane.light*.52,pane.pitch/2)]
  }
  const w=256,h=72,data=new Uint8ClampedArray(w*h*4)
  const bell=t=>Math.exp(-t*t)
  for(let i=0;i<w;i++){
    const x=53*((i+.5)/w-.5),u=Math.abs(x)
    const [light,reflection]=daylight(x)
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
      data[k+3]=255*reflection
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
      float sky=texture2D(naveSpill,vec2(.5+glass.x/53.,.5)).a;
      sky*=smoothstep(.06,.32,ray.z)*(1.-smoothstep(.36,2.38,abs(glass.y-3.305)));
      sky*=1.-smoothstep(13.,29.,reach);

      // Reflect the stair octagons and the smaller hearth bowl at
      // their own opal centres. Distances are relative to the terrazzo.
      vec2 slope=ray.xz/max(ray.y,.08);
      vec2 well=stone+${(stairHoop-.45).toFixed(3)}*slope;
      vec4 dx=abs(well.x-vec4(${stairLights.map(x=>x.toFixed(1)).join(',')}));
      well.x=min(min(dx.x,dx.y),min(dx.z,dx.w));
      vec2 rug=stone+${(hearthLight.hoop-.42*hearthLight.scale-.03).toFixed(3)}*slope;
      rug.y-=${hearthLight.z};
      vec2 u=abs(vec2(well.x,rug.x)),v=abs(vec2(well.y,rug.y));
      vec2 r=vec2(.9,${.9*hearthLight.scale}),r2=u*u+v*v;
      vec2 bulb2=r2+r*r-2.*r*max(max(u,v),.707107*(u+v));
      float lights=.26*exp2(-17.*min(bulb2.x,bulb2.y))+.09*exp2(-1.3*min(r2.x,r2.y));
      lights*=smoothstep(.14,.46,ray.y);
      totalEmissiveRadiance+=finish*grain*(
        vec3(.34,.39,.45)*sky+vec3(1.,.62,.26)*lights);
    `)
  }
}

function finishIndexedGeometry(geometry,points,indices,{uv,color}){
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  if(uv)geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(color)geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
}

function layMosaicBands({obj,face},mosaic,revealFront){
  const strips=new T.BufferGeometry(),points=[],uv=[],faces=[]
  // All strips butt at their endpoints. One texture repeat spans 128
  // checks; use the plain centre of the claret for the stair aprons.
  function strip(x,z,length,width,across,lo=0,hi=1){
    const n=points.length/3,repeat=Math.round(length/.011)/128/14
    for(const v of [-1,1])for(const u of [-1,1]){
      const along=u*length/2,offset=v*width/2
      points.push(x+(across?offset:along),.0365,z+(across?-along:offset))
      uv.push(u<0?0:repeat,v<0?hi:lo)
    }
    faces.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  function run(a,b,z,width=.172){
    strip((a+b)/2,z,b-a,width,false)
  }
  function turn(x,a,b,width=.172){
    strip(x,(a+b)/2,Math.abs(b-a),width,true)
  }
  const toes=revealFront-.11
  run(-8.086,32.2,-5.28)
  run(-25.875,-8.086,-4.02)
  run(-25.875,-13.18,toes)
  run(-10.99,8.279,5.28)
  run(8.451,23.799,toes)
  run(23.971,26.328,4.61)
  run(26.5,32.2,5.28)
  turn(-8,-5.194,5.194)
  turn(8,-5.194,5.194)
  turn(8.365,toes-.086,5.366)
  turn(23.885,toes-.086,4.696)
  turn(26.414,4.524,5.366)
  for(const side of [-1,1]){
    // Follow the stepped wall returns up to the two landing borders.
    run(-34.3,-26.975,side*5.28)
    turn(-27.05,side*5.194,side<0?-4.095:toes+.075,.15)
    const end=side<0?-3.795:3.97
    turn(32.125,side*5.194,end+side*.075,.15)
    run(32.05,33.375,end,.15)
  }
  // The portrait arm starts at 38.4 - 1.9 - 1.56, v=-4.3+.505.
  run(34.625,34.94,-3.795,.15)
  landingBorder(face,run,turn,-26.5,-4.02,toes)
  landingBorder(face,run,turn,34,-3.795,3.97)
  stairApron(strip,turn,-1,-3.934,toes-.086)
  stairApron(strip,turn,1,-5.194,toes-.086)
  finishIndexedGeometry(strips,points,faces,{uv})
  obj(strips,mosaic,0,0,0,1,1,1)
}

// The two sage fields stop against separate red returns at the .92 m
// pedestal. Carry both long borders past the die to close all four corners.
function landingBorder(face,run,turn,x,left,right){
  for(const side of [-1,1]){
    turn(x+side*.55,left-.075,right+.075,.15)
    const end=side<0?left:right
    run(x-.475,x+.475,side*.535,.15)
    run(x-.475,x+.475,end,.15)
    const outer=Math.abs(end)-.075
    face(0x747565,x,.0365,side*(outer+.61)/2,.95,outer-.61,0,-P/2)
  }
}

function stairApron(strip,turn,side,left,right){
  // grand-stair guards own 22.61–22.75 and the longitudinal rails
  // outside |v|=2.15. Complete the apron flush with their top face.
  strip(side*22.555,0,4.3,.11,true,.5,.5)
  strip(side*22.77,0,4.58,.04,true,.5,.5)
  strip(side*22.8,0,4.58,.02,true,0,.125)
  turn(side*22.735,left,-2.29,.15)
  turn(side*22.735,2.29,right,.15)
}

function buildGalleryBacking({box},{cream,white},{wall}){
  // Behind the projecting gallery wall; keep the passage to the hearth.
  // The rear of each rail stops behind the lining of Samtaleværelset.
  wall(-8.15,-7,6.5,10,false,.215)
  wall(8,-7,6.2,10,false,.215)
  // The new backing below the gallery is the pierced office wall.
  // Above the vaults retain the full nave height and white cornice.
  for(const [a,b] of [[-17.9,-11.4],[11.1,26.5]]){
    box(cream,(a+b)/2,7.5,-7,b-a,5,.28)
    for(const y of [9.67,9.85])box(white,(a+b)/2,y,-7,b-a,.135,.5)
  }
  box(cream,-22.2,6.05,-7,8.6,2.1,.28)
  // Stop the solid backing at both jambs. Only plaster crosses the heads.
  for(const x of [-3.95,3.95]){
    box(cream,x,6.45,-7,1.9,7.1,.28)
    for(const y of [9.67,9.85])box(white,x,y,-7,1.9,.135,.5)
  }
  box(cream,0,5,-7,6,10,.28)
  for(const y of [9.67,9.85])box(white,0,y,-7,6,.135,.5)
}

function buildLiftRecess({box},{cream,oak,edge,white},{wall,wallCourses},{slab}){
  // Leave the west-wall recess open to the two paternoster cabins.
  wall(-15.4,7,5,10)
  wall(-22.2,7,8.6,7.1)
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
  wallCourses(10,(m,lo,hi,w)=>{
    box(m,-12.92,(lo+hi)/2,5.46,w,hi-lo,4.14)
  },{panel:.11,rail:.16,plaster:.08})
  // Fill the narrow strip between the shaft cheek and the marble floor.
  slab(-12.9,-11,3.2,3.6)
}

function buildChamberPortal(geometry,timber,rooms){
  const {box}=geometry
  const {walnut,oak,brass,cream,white}=timber
  const {chamberPortal,portalWall,marble}=rooms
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
  // F-aa1d: a projecting plaster band at the spring of the terminal
  // vault, interrupted here by the taller marble overdoor in the model.
  for(const side of [-1,1]){
    const inner=2.19,outer=6.86
    for(const [y,h,reach,m] of [[4.326,.048,.193,white],[4.51,.32,.174,lime],
      [4.69,.04,.205,white],[4.737,.054,.237,lime]])
      box(m,chamberPortal+.13+(reach-.13)/2,y,side*(inner+outer)/2,reach-.13,h,outer-inner)
  }
  // The historic inscription faces the landing.
  box(cream,chamberPortal+.24,4.59,0,.22,.69,3.34)
  for(const a of [-1,1])buildDoorLeaf(geometry,timber,x-.51,a)
  lineChamberSill(geometry,timber,rooms)
}

// Groined plaster vaults over both side aisles. The longitudinal and
// transverse half-ellipses share an arris running out to each impost.
function makeVaults(){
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
  finishIndexedGeometry(vault,vertices,indices,{uv:groinUV})

  const halfVault=splitAtCrown(vault,vertices,indices)
  const vaultPlaster=new T.MeshStandardMaterial({color:lime,side:T.DoubleSide})
  return {vault,halfVault,vaultPlaster}
}

function splitAtCrown(vault,vertices,indices){
  // Along each well the groins rise from the wall corbels to a straight
  // gallery edge. Split at the crown (v=0 is a row of vertices).
  const halfVault=vault.clone(),halfFaces=[]
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if(vertices[3*a+2]+vertices[3*b+2]+vertices[3*c+2]>0)halfFaces.push(a,b,c)
  }
  halfVault.setIndex(halfFaces)
  return halfVault
}

// A single smooth archivolt instead of individually tiled stone wedges.
function head(r,rise,shoulder,depth,top,curveSegments=20){
  const s=new T.Shape()
  s.moveTo(-r-shoulder,top);s.lineTo(r+shoulder,top)
  s.lineTo(r+shoulder,0);s.lineTo(r,0)
  s.absellipse(0,0,r,rise,0,P,false,0)
  s.lineTo(-r-shoulder,0);s.closePath()
  return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments})
}

function makeArcadeFinishes({paint,surface}){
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
  return {shaft,carved,groins,bayPlaster}
}

function moulding(profile){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24)
}

function buildColonnade(geometry,timber,{guardPier,hearthPier},{vault,halfVault},windows){
  const {arcadeFront}=windows
  const imposts=[-26.5,-21,-15,-9,-3,3,9,15,21,26.5,32.5]
  const {surface,box,cyl,obj,shadow}=geometry
  const {shaft,carved,groins,bayPlaster}=makeArcadeFinishes(geometry)
  const foot=moulding([[.329,.238],[.353,.253],[.367,.266],[.364,.282],[.342,.301],
    [.336,.33],[.36,.342],[.369,.371],[.361,.401],[.335,.414],[.326,.467]])
  const capital=moulding([[.278,4.154],[.316,4.168],[.318,4.198],[.296,4.215],
    [.306,4.254],[.355,4.328],[.382,4.453],[.419,4.503],[.417,4.57]])
  const {panelOak,raisedOak}=buildWainscot(geometry,timber)

  const outside=6.385,landstingFront=5.42
  const bays=new Map()
  const petal=new T.SphereGeometry(1,7,4)
  for(let i=1;i<imposts.length;i++)vaultBay(imposts[i-1],imposts[i],-1)
  // The two aisles no longer share a longitudinal pitch. Only the
  // lift, central lights and outer landing use the old court spans.
  for(const [a,b] of [[-13,-9],[-9,-3],[-3,3],[3,9],[26.5,32.5]])vaultBay(a,b,1)
  vaultRecesses(geometry,head,{vault,halfVault,groins,bayPlaster},windows,{outside,landstingFront})
  buildGuardForks()
  buildHearthSpan()
  buildLandingArches()
  buildWallCorbels()
  return {head,vault,halfVault,groins,bayPlaster,carved,panelOak,raisedOak,lime,ashlar,fillet,honey}

  function vaultBay(left,right,a){
    const r=(right-left)/2,x=left+r
    if(!bays.has(r))bays.set(r,head(r-.31,1.88,.31,.54,1.9,16))
    const arch=bays.get(r)
    // On the 1926 plan, the Landsting aisles stay clear right up to
    // the portrait return. Spring only from the actual wall corbels.
    const [jamb,back]=wallReturn(a,left,right)
    obj(halfVault,groins,x,4.73,a*2.72,r,1.88,jamb-2.72,a>0?0:P)
    const front=jamb-.015
    obj(arch,bayPlaster,x,4.73,a>0?front:-back,1,1,(back-front)/.54)
  }

  function wallReturn(a,left,right){
    if(a>0)return [right<=9?arcadeFront:outside,6.86]
    if(right<=-9)return [3.92,4.21]
    if(left>=9)return [landstingFront,5.71]
    return [outside,6.86]
  }

  function pier(x,z,raised=false){
    // The raised hearth die keeps its abacus level with the guard piers.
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

  function buildGuardForks(){
    // The colonnade above the lattice does not continue through the
    // walks. Fork each guard pier to the gallery.
    const fork=new T.Shape()
    fork.moveTo(-2.87,1.96);fork.lineTo(-2.87,1.88)
    fork.absellipse(-2.72,0,2.41,1.88,P/2,0,true)
    fork.lineTo(.31,0)
    fork.absellipse(2.72,0,2.41,1.88,P,P/2,true)
    fork.lineTo(2.87,1.88);fork.lineTo(2.87,1.96);fork.closePath()
    const springer=new T.ExtrudeGeometry(fork,{depth:.62,bevelEnabled:false,curveSegments:20})
    for(const x of [-guardPier,guardPier]){
      pier(x,0)
      placeTransverseArch(springer,x)
    }
  }

  function buildHearthSpan(){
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
    placeTransverseArch(transverse,hearthPier)
  }

  function placeTransverseArch(arch,x){
    obj(arch,bayPlaster,x-.31,4.73,0,1,1,1,P/2)
    box(ashlar,x,6.76,0,.68,.17,5.74)
    box(lime,x,6.86,0,.75,.06,5.74)
  }

  function buildLandingArches(){
    // R-landing2, Q-pict-stair-oblique: a raised die and twin arches on
    // the transverse floor band, separate from the far guard support.
    buildLandingColumns(geometry,shaft)
    for(const a of [-1,1]){
      const reach=a<0?4.21:6.86
      obj(head(reach/2-.31,1.64,.31,.62,2),bayPlaster,-26.81,4.73,a*reach/2,1,1,1,P/2)
      for(const [h,w,d,y,m] of [[.08,.82,.39,4.38,fillet],[.24,.88,.47,4.54,ashlar],[.11,1,.62,4.71,carved]])
        box(m,-26.5,y,a*(reach-.12),w,h,d)
    }
  }

  function buildWallCorbels(){
    // Carry the last springer on a stepped corbel above the lift exit.
    for(const [y,h,front] of [[4.29,.12,6.08],[4.42,.14,5.77],[4.6,.22,5.45],[4.75,.08,arcadeFront-.09]])
      box(bayPlaster,-9,y,(front+6.89)/2,.89,h,6.89-front)
    for(const x of imposts.slice(1,-1))wallCorbel(x,-1)
    wallCorbel(26.5,1)
  }

  function wallCorbel(x,a){
    const v=a>0?6.71:x<=-9?-4.16:x>=9?-5.66:-6.71
    for(const [y,h,w,d,m] of [[4.32,.052,.79,.43,fillet],[4.381,.07,.87,.55,ashlar],
      [4.54,.254,.87,.5,carved],[4.55,.21,.71,.575,ashlar],[4.691,.058,.94,.58,fillet],
      [4.748,.068,1,.64,carved]])box(m,x,y,v,w,h,d)
  }
}

function buildWainscot({box},{panelFinish,raisedField,cream,walnut,edge,white}){
  // Continuous oak fields under the painted frieze, including its projecting
  // sill. Keep a clean return beside the paternoster at the missing bay.
  const panelOak=panelFinish(0x8e5736,.4)
  const raisedOak=raisedField(panelOak,.006/.044)
  for(const [a,b,side] of [[-26.49,-13.02,1],[-9.8,26.49,1],[-10.8,-4.9,-1],[4.9,8.2,-1]]){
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
      raisedOak(x,.922,side*front,d-.222,1.028,.044,side>0?P:0)
      box(edge,x,.386,side*(front-.02),d-.188,.022,.014)
    }
  }
  return {panelOak,raisedOak}
}

function buildClockChimney(geometry,{panelFinish,oak,edge},{blackMarble}){
  const {surface,box,obj}=geometry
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
  buildFirebox()
  buildMantel(obj,stone,back)
  buildClock(geometry,course,stone,joint,back)
  buildChimneyMonuments(geometry,stone,bronze)

  function buildFirebox(){
    // Recessed iron back, dark inner cheeks and a stone threshold.
    course(blackMarble,0,2.96,.03,.146,1.13)
    course(soot,0,1.54,.146,1.36,.043)
    lineFirebox(geometry,back,soot)
    stackFirewood(geometry)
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
  }
}

// The rear plate is narrower than the mouth; the iron cheeks splay out
// towards the jambs. A 2025 view shows a crown, quartered roundel and pendants.
function lineFirebox({face,paint,box},back,soot){
  const map=paint(512,544,paintFireback)
  map.anisotropy=4
  const iron=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.042,roughness:.52,metalness:.19})
  face(iron,0,.753,back+.045,1.12,1.214)
  for(const a of [-1,1]){
    box(soot,a*.683,.753,back+.312,.036,1.214,.59,a*Math.atan2(.21,.547))
    box(soot,a*.56,.753,back+.054,.027,1.214,.032)
  }
}

function paintFireback(c){
  const wash=c.createRadialGradient(256,279,40,256,279,330)
  wash.addColorStop(0,'#68635f');wash.addColorStop(.71,'#413e3d');wash.addColorStop(1,'#19191a')
  c.fillStyle=wash;c.fillRect(0,0,512,544)
  c.translate(256,0);c.lineJoin=c.lineCap='round'
  // Cast edges: shadow below the ridge and a fine worn upper lip.
  function ridge(d,w=6){
    const path=new Path2D(d)
    for(const [dy,width,col] of [[2,w+4,'#191819'],[0,w,'#504c49'],[-1.5,w*.36,'#918981']]){
      c.save();c.translate(0,dy);c.strokeStyle=col;c.lineWidth=width;c.stroke(path);c.restore()
    }
  }
  ridge('M-242 0V530H242V0 M-232 0V520H232V0')
  for(const a of [-1,1]){
    c.save();c.scale(a,1)
    ridge('M0 94H19C26 71 60 59 29 49Q0 41 0 94 M0 94Q22 113 58 115V142H0')
    ridge('M0 128H60 M13 148Q68 212 99 170C117 146 169 184 124 246Q102 272 109 290Q84 282 77 310')
    ridge('M102 172C132 154 136 204 114 193Q104 186 118 181 M78 315C134 312 77 382 55 345L36 358Q45 411 0 391')
    ridge('M141 0V142Q215 162 185 223C159 256 124 196 175 177Q211 166 211 137V0')
    ridge('M182 0C233 113 128 126 163 66Q178 42 195 73Q208 95 178 140L150 173')
    ridge('M153 229V253Q179 264 179 303Q180 268 205 253V213C212 179 173 191 179 218')
    ridge('M167 306H191L178 324H200L178 374L156 324H178Z M178 374V419')
    ridge('M0 418H77Q92 376 119 434C157 520 227 455 196 431C162 409 155 457 178 446',5)
    c.restore()
  }
  ridge('M0 20V51 M-10 29H10 M-80 255a80 83 0 1 0 160 0a80 83 0 1 0 -160 0',8)
  ridge('M0 180V330 M-74 255H74',11)
  // Small charges in the quarters, without assigning an inscription.
  for(const [x,y] of [[-32,204],[-47,228],[31,222],[-45,275],[-31,299],[39,280],[28,302]]){
    c.save();c.translate(x,y)
    ridge('M-13 -6L-9 3H8Q22 0 12 -9 M-6 3L-10 9 M7 3L11 9',4)
    c.restore()
  }
  ridge('M-24 233H24V263Q24 279 0 284Q-24 279 -24 263Z')
}

function birchBark(c){
  let seed=127
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  c.fillStyle='#ddad76';c.fillRect(0,0,256,512)
  for(let i=0;i<18;i++){
    c.strokeStyle='#90502d52';c.beginPath();c.arc(128,500,6+i*6,Math.PI,2*P);c.stroke()
  }
  c.fillStyle='#d5c1a8';c.fillRect(0,0,256,348)
  for(let i=0;i<1150;i++){
    c.fillStyle=i%4?'#fff5de42':'#69554842'
    c.fillRect(next()*256,next()*340,2+next()*19,1+next()*6)
  }
  for(let i=0;i<38;i++){
    c.fillStyle=i%5?'#5c4337aa':'#36261e'
    c.fillRect(next()*256,next()*340,6+next()*51,1+next()**3*6)
  }
}

function splitBillet(){
  const profile=new T.Shape()
  profile.moveTo(-1,0);profile.lineTo(1,0)
  profile.absellipse(0,0,1,.97,0,P,false)
  const g=new T.ExtrudeGeometry(profile,{depth:1,curveSegments:5,bevelEnabled:false})
  const {position:p,normal,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(Math.abs(normal.getZ(i))>.9)uv.setXY(i,.5+.43*x,.025+.22*y)
    else if(normal.getY(i)<0)uv.setXY(i,.5+.4*x,.045+.2*z)
    else uv.setXY(i,.5+.3*Math.atan2(x,y),.35+.64*z)
  }
  return g
}

// Cross-laid half rounds, then a loose tent of longer birch splits.
// Feet and tips are measured from the slab top and the pile centre.
function stackFirewood({paint,obj,shadow}){
  const log=splitBillet(),map=paint(256,512,birchBark)
  const wood=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.002,roughness:.92})
  const up=new T.Vector3(0,1,0),front=new T.Vector3(0,0,1)
  function lay(start,end,r,out=up){
    const [x,y,z]=start
    const axis=new T.Vector3(...end).sub(new T.Vector3(...start)),length=axis.length()
    axis.normalize()
    const across=out.clone().cross(axis).normalize()
    const bark=axis.clone().cross(across)
    const rot=new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(across,bark,axis),'YXZ')
    obj(log,wood,x,.146+y,-6.25+z,r,r,length,rot.y,rot.x,rot.z)
  }
  shadow(0,-6.25,1.24,.74,.148)
  for(const z of [-.14,.005,.15])lay([-.25,0,z],[.23,0,z-.04],.078)
  for(const x of [-.16,.012,.175])lay([x,.07,-.2],[x+.035,.07,.15],.083)
  for(const z of [-.087,.071])lay([-.23,.14,z],[.226,.15,z+.024],.078)
  lay([-.035,.213,-.19],[0,.218,.14],.087)
  lay([-.492,.041,-.115],[-.032,.432,-.069],.057,front)
  lay([.476,.05,-.057],[.039,.411,-.107],.068,front)
  lay([-.385,.039,.127],[-.069,.49,.032],.069,front)
  lay([-.304,.03,.224],[-.016,.457,.139],.054,front)
  lay([.244,.021,.237],[.038,.458,.101],.052,front)
  lay([.456,.05,.12],[.083,.395,.026],.07,front)
}

function buildMantel(obj,stone,back){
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
  finishIndexedGeometry(cap,p,idx,{uv,color:colors})
  const dressed=stone.clone();dressed.vertexColors=true
  obj(cap,dressed,0,0,0,1,1,1)
}

function buildClock({obj,paint,face},course,stone,joint,back){
  // Leth's side view shows round shafts supporting a dentilled cornice.
  // The straight-on case spans about 3/5 of the firebox opening.
  for(const [y,h,w,d] of [[2.387,.102,2.88,.74],[2.489,.083,1.37,.691],
    [2.572,.083,1.1,.632],[2.655,.076,1.01,.578],[2.731,.857,.92,.441],
    [3.588,.056,.99,.581],[3.644,.054,1,.54],[3.698,.037,1.077,.609]])
    course(stone,0,w,y,y+h,d)
  const shaft=moulding([[.079,2.731],[.079,2.753],[.068,2.769],[.065,3.535],
    [.071,3.55],[.086,3.56],[.086,3.588]])
  for(const a of [-1,1])obj(shaft,stone,a*.385,0,back+.49,1,1,1)
  for(let i=-5;i<=5;i++)course(stone,i*.091,.052,3.644,3.698,.589,.54)
  const crown=new T.Shape()
  crown.moveTo(-.484,0);crown.absellipse(0,0,.484,.293,P,0,true);crown.closePath()
  obj(new T.ExtrudeGeometry(crown,{depth:.552,bevelEnabled:false,curveSegments:18}),
    stone,0,3.735,back,1,1,1)
  const rim=new T.TorusGeometry(1,.052,6,40,P)
  obj(rim,stone,0,3.735,back+.557,.455,.271,.35)
  course(joint,0,.605,2.922,2.937,.453,.441)
  course(stone,0,.62,2.937,2.958,.468,.441)
  clockWindows(face,paint,course,stone)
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
  obj(new T.CircleGeometry(.276,56),new T.MeshStandardMaterial({map:dial}),0,3.255,back+.446,1,1,1)
}

// The two dark square windows sit behind three short stone stiles.
function clockWindows(face,paint,course,stone){
  for(const x of [-.24,0,.24]){
    course(stone,x,.061,2.731,2.922,.465,.441)
    for(const y of [2.731,2.906])course(stone,x,.076,y,y+.016,.473,.465)
  }
  for(const [x,letter] of [[-.12,'A'],[.12,'M']]){
    const map=paint(128,128,c=>{
      c.fillStyle='#422c24';c.fillRect(0,0,128,128)
      c.font='112px Georgia, serif';c.textAlign='center'
      c.fillStyle='#fff9eb';c.fillText(letter,64,103,109)
    })
    for(const a of [-1,1]){
      course(stone,x+a*.069,.026,2.751,2.905,.456,.441)
      const y=2.828+a*.067
      course(stone,x,.112,y-.011,y+.011,.456,.441)
    }
    face(new T.MeshStandardMaterial({map}),x,2.828,-6.416,.112,.112)
  }
}

function buildChimneyMonuments({paint,face,box,orb},stone,bronze){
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
    // Centre each cartouche over its bust, clear of the arch shoulder.
    face(tablet,x,2.922,-6.848,1.152,1.142)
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

// Rigets midte: four separate chairs on a graphic wool rug. The end
// chairs are pulled slightly out of line, leaving a view of the low table.
function furnishHearth({paint,box,face,obj},{panelFinish}){
  const z0=hearthLight.z, pile=.052
  const chairs=[[1,.62,-P/2-.23],[-1,-.43,P/2-.19],[-.13,1.08,P-.11],[.13,-1.08,-.11]]
  const wool=paint(880,740,c=>paintRug(c,chairs))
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

  const chair=makeArmchair()
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
  for(const [x,z,r] of chairs)obj(chair,finish,x,pile,z0+z,1,1,1,r)
}

function paintRug(c,chairs){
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
    pinwheel(s)
  }
  bar(.038,.03,.62,.48,-.17,'#b8242a')
  rugShadows(c,chairs)
  c.restore()
  for(let i=0;i<740;i+=2){
    c.fillStyle=i%6?'#00000012':'#ebd7b613';c.fillRect(0,i,880,1)
  }

  function pinwheel(s){
    for(let i=0;i<10;i++){
      const a=i*.314+.055*s
      bar(s*1.52*Math.cos(a),s*1.22*Math.sin(a),i%3?.374:.52,.171,a+.32)
    }
    for(let i=0;i<6;i++){
      const a=i*P/6+.19
      bar(s*.894*Math.cos(a),s*.706*Math.sin(a),.34,.154,a-.42,i===3&&s<0?'#c73c34':ivory)
    }
  }
}

// Imprint the feet and soft shadows directly into the weave. Canvas
// down is hall +Z on the horizontal plane.
function rugShadows(c,chairs){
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
}

// One instanced chair. Loft closed sections through the seat, rolled
// upholstered shell and bent oak rails; tint the seams in vertex colours.
function makeArmchair(){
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
  finishIndexedGeometry(chair,pos,idx,{color:rgb})
  return chair
}

// Two openings from the guard forks to the landing lines, not one
// gallery over the clock. The visitor foyer uses its own scene above
// the chamber approach; this lining belongs to the nave alone.
function buildUpperGalleries({box,obj,cyl},{guardPier,hearthPier},{halfVault,groins}){
  // The paired half groins fall to a common longitudinal arch between
  // shafts. Their opposite, level crowns meet the existing aisle cells.
  for(const [a,b] of [[-guardPier,hearthPier],[hearthPier,guardPier]]){
    for(const side of [-1,1])
      obj(halfVault,groins,(a+b)/2,4.73,side*2.72,(b-a)/2,1.88,2.72,side>0?P:0)
  }

  // Set the well ceilings apart from the lighter passage behind the
  // columns. Carry the upper plaster back past the Folketing return.
  const wash=new T.MeshStandardMaterial({color:0xeeeae4,emissive:0x777e84})
  box(wash,-2,10.1,0,57,.2,14)
  box(wash,-30.45,8.35,0,.1,3.3,14)
  for(const side of [-1,1]){
    box(wash,-24.2,8.55,side*7,12.6,2.9,.28)
    box(wash,-28.5,6.9,side*7,4,.4,.28)
    box(lime,-28.5,6.825,side*4.86,4,.29,4.28)
    box(lime,(26.5+guardPier)*side/2,9.986,0,26.5-guardPier,.028,5.44)
  }
  for(const x of stairLights){
    // Shallow plaster roses around the spindle sockets.
    cyl(lime,x,9.954,0,.425,.036,.47,32)
    cyl(ashlar,x,9.926,0,.294,.022,.315,32)
    cyl(lime,x,9.904,0,.25,.026,.29,32)
  }
  // Deck behind the perforated parapets. Leave the paternoster return
  // inside its boxed shaft rather than cutting across the moving cars.
  deck(-26.5,26.5,-7,-2.72)
  deck(-26.5,-12.9,2.72,7)
  deck(-12.9,-11,2.72,3.44)
  deck(-11,26.5,2.72,7)
  deck(-guardPier,guardPier,-2.72,2.72)
  deck(-30.5,-26.5,-2.72,2.72)

  function deck(a,b,left,right){
    const x=(a+b)/2,z=(left+right)/2
    box(lime,x,6.785,z,b-a,.31,right-left)
    box(fillet,x,6.955,z,b-a,.03,right-left)
  }
}

function buildWindowArcade(geometry,timber,arcade,windows){
  const {panelOak}=arcade
  const {paint,obj,box,face}=geometry
  const {white,edge,cream}=timber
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

  for(const x of [-30,-6,0,6,29.5]){
    buildLunette(x)
    buildCasement(x)
    if(x>=-26.5)buildBench(geometry,edge,panelOak,x)
  }
  buildWindowPiers(geometry,timber,arcade,windows)
  buildConversationBays(geometry,timber,arcade,windows,{fan,relief,windowLight})
  const niche=head(1.02,1.01,.22,.21,1.38)
  return {fan,relief,niche,windowLight}

  function buildLunette(x){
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
  }

  function buildCasement(x){
    const centre=Math.abs(x)<=6
    const lightWidth=centre?3.56:4.33
    face(x< -26.5?daylight:windowLight,x,3.305,6.724,lightWidth,2.33,P)
    for(const a of [-1,1])buildJamb(x,a,centre)
    if(centre){
      box(white,x,2.161,6.472,4.34,.073,.416)
      box(lime,x,4.163,6.497,3.95,.092,.331)
    }
    for(const [y,w,h,d] of [[2.153,4.41,.055,.26],[3.77,4.36,.051,.14],[4.36,4.42,.19,.29],
      [4.222,4.47,.062,.36],[4.492,4.51,.055,.34]])
      box(white,x,y,6.64,w,h,d)
  }

  function buildJamb(x,a,centre){
    const u=x+a*2.32
    // Over the continuous central wainscot, seat the jamb on the
    // top of its chair rail. The two end bays have their own plinths.
    const base=centre?1.8025:1.73
    box(lime,u,(4.45+base)/2,6.605,.32,4.45-base,.34)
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
}

function buildBench({box,orb,obj,shapes,shadow},edge,panelOak,x){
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

function buildWindowPiers({box,shadow,obj},{walnut,edge,cream,white},arcade,windows){
  const {panelOak,raisedOak,bayPlaster,carved}=arcade
  const {windowResponds,revealFront,arcadeFront}=windows
  const cheek=makeCheek({box,obj},bayPlaster,windows)
  // Q-pict-stair-oblique / Q-pict-stair-head. The stone courses and
  // panelled dado turn back into each window seat under the springing.
  for(const [x,w,front=revealFront] of windowResponds){
    const d=front===arcadeFront?w:6.53-front,z=front+d/2
    cheek(x,z,w,d)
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
    panelPier(x,z,front,w,d)
    box(fillet,x,4.54,front-.05,w-.09,.206,.025)
    box(ashlar,x,4.54,front-.068,w-.161,.158,.024)
    if(front===arcadeFront)shadow(x,z,w+1.04,2.4,.048)
    else shadow(x,z,w+1.04,d+1.46,.048)
  }

  function panelPier(x,z,front,w,d){
    // Raised fields on the face and both deep cheeks.
    for(const [m,h,t,b] of [[walnut,1.042,.016,0],[edge,1,.024,.044]]){
      box(m,x,.938,front,w-.19-b,h,2*t)
      for(const a of [-1,1])box(m,x+a*w/2,.938,z,2*t,h,d-.26-b)
    }
    raisedOak(x,.938,front,w-.294,.931,.062,P)
    for(const a of [-1,1])raisedOak(x+a*w/2,.938,z,d-.364,.931,.062,a*P/2)
  }
}

function buildDoorLeaf({box,cyl,shadow,iron},{oak,walnut,edge,brass},u,a){
  box(oak,u,1.995,a*1.705,1.61,3.88,.113)
  for(const [y,h] of [[.63,.88],[1.56,.68],[2.98,1.86]]){
    box(edge,u,y,a*1.64,1.33,h,.055)
    box(walnut,u,y,a*1.606,1.23,h-.095,.029)
    box(oak,u,y,a*1.586,1.17,h-.165,.028)
  }
  // Blackened straps seat on the flat rails between the raised panels.
  const hinge=u+.795
  for(const y of [1.145,1.975]){
    box(iron,hinge-.213,y,a*1.64,.426,.053,.022)
    box(iron,hinge-.432,y,a*1.639,.086,.086,.024,0,0,P/4)
    cyl(brass,hinge,y,a*1.635,.026,.13)
    for(const d of [.094,.432])
      box(brass,hinge-d,y,a*1.625,.024,.024,.012,0,0,P/4)
  }
  const pull=u-.71
  box(iron,pull,1.19,a*1.636,.109,.409,.032)
  for(const y of [.987,1.393])
    box(iron,pull,y,a*1.635,.078,.078,.03,0,0,P/4)
  box(brass,pull,1.19,a*1.619,.086,.36,.058)
  cyl(brass,pull,1.19,a*1.475,.026,.26)
  for(const y of [1.06,1.32])box(brass,pull,y,a*1.535,.042,.044,.16)
  shadow(u,a*1.705,2.62,.75,.044)
}

function lineChamberSill({box},{oak,walnut,brass},{marble,blackMarble}){
  // The chamber's rear lining is at z=-62. Finish the deep reveal to its
  // carpet with a gently falling sill, clear of the chamber's own jambs.
  for(const a of [-1,1]){
    box(oak,-43,2,a*1.93,1,4,.32)
    const dx=a*.15, h=.016+dx*Math.tan(.03)
    box(blackMarble,-43+dx,h,0,.059,.006,3.24,0,0,.03)
    box(brass,-43+dx,h+.002,0,.012,.004,3.21,0,0,.03)
    box(blackMarble,-43,.016,a*1.6,.24,.006,.04,0,0,.03)
  }
  box(oak,-43,4.12,0,1,.24,3.69)
  box(walnut,-43,-.11,0,1,.21,3.5)
  box(marble,-43,.001,0,1,.03,3.41,0,0,.03)
  for(const x of [-43.46,-42.54])box(brass,x,.018+.03*(x+43),0,.05,.005,3.39)
  box(walnut,-44,-.06,0,1,.1,3.5)
}

// Closed two-leaf joinery in the gallery recesses.
function buildGalleryDoor({obj,box,orb},{walnut,cream,brass},{niche},x){
  obj(niche,lime,x,2.7,-6.84,1,1,1)
  for(const a of [-1,1])box(lime,x+a*1.13,1.36,-6.735,.22,2.69,.21)
  box(walnut,x,1.484,-6.755,2.08,2.91,.145)
  for(const a of [-1,1]){
    const u=x+a*.496
    box(0xe4ddca,u,1.46,-6.657,.979,2.836,.052)
    for(const [y,h] of [[.57,.79],[1.38,.63],[2.25,.91]]){
      box(0xafa998,u,y,-6.621,.774,h,.024)
      box(cream,u,y,-6.601,.737,h-.041,.022)
      box(y>2?0x524940:0xd9d3c5,u,y,-6.584,.657,h-.129,.016)
    }
    if(x!==lawBay){
      box(brass,x+a*.09,1.165,-6.573,.066,.213,.061)
      orb(brass,x+a*.09,1.188,-6.509,.048,.048,.063)
    }
  }
  box(cream,x,2.921,-6.66,2.08,.121,.154)
}

// Keep the virtual newspaper at the reading stop, below the lunette.
function buildReadingRoom(geometry,timber,{plaque},panelOak){
  const {paint,box,face}=geometry
  const {walnut,cream,edge,brass}=timber
  const newsprint=paint(600,800,paintFrontPage)
  newsprint.anisotropy=8
  const paper=new T.MeshStandardMaterial({map:newsprint,roughness:1})
  buildReadingCase(geometry,timber,panelOak)

  // The stop looks east at the middle bay. Face the current issue out
  // on a raked board, above its retaining ledge and below the name rail.
  const tilt=-.29
  box(panelOak,readingBay,2.333,-5.83,.75,.22,.38)
  plaque('LÆSEPULTEN',readingBay,2.333,-5.637,.727)
  box(walnut,readingBay,1.836,-5.84,.687,.792,.084,0,tilt)
  box(honey,readingBay,1.848,-5.795,.633,.748,.016,0,tilt)
  box(cream,readingBay,1.851,-5.777,.522,.696,.018,0,tilt)
  face(paper,readingBay,1.854,-5.766,.522,.696,0,tilt)
  box(edge,readingBay,1.475,-5.757,.742,.101,.334)
  box(brass,readingBay,1.539,-5.62,.686,.034,.021)
}

function paintFrontPage(c){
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
  illustration()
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

  function illustration(){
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
  }
}

// One indexed mesh and one sheet of bindings for all five cases. A
// gathering of five shares the tooling, but each volume has its own
// shoulders, depth and head.
// Plan 10 locates the end of the hall at +14 m. Carry the groined
// aisles, cross gallery and terrazzo one more bay beyond the landing.
function buildLandstingBay({box},{cream},{wall},{slab}){
  slab(26.5,32.5,-7,7)
  box(cream,29.5,10.1,0,6,.2,14)
  box(lime,29.5,6.77,0,6,.32,5.5)
  for(const a of [-1,1]){
    wall(29.5,7*a,6,10)
    box(ashlar,29.5,6.795,a*4.89,6,.28,4.15)
    box(fillet,29.5,6.951,a*4.89,6,.04,4.15)
  }
}
