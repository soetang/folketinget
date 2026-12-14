import * as T from 'three'

// One opaque room strip for all the sashes. The wide dark gutters stay
// inside each tile through the first mip levels. No sky is painted here.
const pitch=160,inset=16
const roomColors=['#171619','#30363a','#30363a','#bdb59e','#171619']
const styles=roomColors.length

function rooms(paint){
  return paint(styles*pitch,256,c=>{
    for(let i=0;i<styles;i++){
      c.save()
      c.translate(i*pitch+inset,0)
      curtains(c,i)
      c.restore()
    }
  })
}

function curtains(c,i){
  c.fillStyle=roomColors[i]
  c.fillRect(-inset,0,pitch,256)
  for(let x=0;x<128;x+=9){
    if(i!==3&&x>(i===2?53:18)&&x<114)continue
    const w=7+2*Math.cos(x*3)
    const g=c.createLinearGradient(x,0,x+w,0)
    g.addColorStop(0,'#2c201a44');g.addColorStop(.63,'#ffe7c344');g.addColorStop(1,'#eedeca08')
    c.fillStyle=g;c.fillRect(x,0,w,256)
  }
  if(i===4)lamps(c)
  function shade(dx,dy,stops){
    const g=c.createLinearGradient(0,0,dx,dy)
    for(const [t,col] of stops)g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,128,256)
  }
  shade(128,0,[[0,'#100e19ef'],[.16,'#100e1900'],[.87,'#100e1900'],[1,'#100e19dc']])
  shade(0,256,[[0,'#100e19db'],[.17,'#100e1900'],[.9,'#100e1900'],[1,'#100e1980']])
}

function lamps(c){
  for(const [x,y] of [[35,169],[45,180],[57,174],[74,169],[86,180],[97,172]]){
    const g=c.createRadialGradient(x,y,0,x,y,5)
    g.addColorStop(0,'#ffe4a9');g.addColorStop(.24,'#ffb85bd9');g.addColorStop(1,'#f88e3200')
    c.fillStyle=g;c.fillRect(x-5,y-5,10,10)
  }
}

// The upper rail and the two stiles occlude the sky even outside the
// sun shadow map. Sample this small linear mask once per individual light.
function contactMap(paint){
  const mask=paint(64,64,c=>{
    c.fillStyle='#fff'
    c.fillRect(0,0,64,64)
    for(const [x,y,u,v] of [[0,0,0,14],[0,64,0,56],[0,0,10,0],[64,0,54,0]]){
      const g=c.createLinearGradient(x,y,u,v)
      g.addColorStop(0,'#000d');g.addColorStop(.45,'#0004');g.addColorStop(1,'#0000')
      c.fillStyle=g;c.fillRect(0,0,64,64)
    }
  })
  mask.colorSpace=T.NoColorSpace
  mask.channel=1
  return mask
}

// Omit the back against the glass. The visible faces cast shadows; the
// side paint darkens towards the putty instead of shining like the front.
function sashProfile(){
  const profile=new T.BoxGeometry()
  const {position,normal}=profile.attributes
  const indices=Array.from(profile.index.array).filter(i=>normal.getZ(i)>=0)
  profile.clearGroups()
  profile.setIndex(indices)
  const colors=[]
  for(let i=0;i<position.count;i++){
    const t=normal.getZ(i)>0?1:position.getZ(i)>0?.76:.36
    colors.push(t,t,t)
  }
  profile.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const paint=new T.MeshStandardMaterial({color:0xd2cbbc,vertexColors:true,roughness:.74})
  paint.shadowSide=T.FrontSide
  return {profile,paint}
}

export function palaceGlazing({obj,paint,sky,batch}){
  const atlas=rooms(paint)
  const glass=new T.MeshStandardMaterial({color:0x344351,metalness:.32,roughness:.145,
    envMap:sky,envMapIntensity:1.28,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.62})
  glass.envMapRotation.copy(batch.scene.backgroundRotation)
  const width=128/(pitch*styles)
  // The clipped cellar, curved caps and doorway still have their own UVs.
  const bayGlass=Array.from({length:styles},(_,i)=>{
    const m=glass.clone(),map=atlas.clone()
    map.offset.x=(i+inset/pitch)/styles
    map.repeat.x=width
    m.emissiveMap=map
    return m
  })
  glass.aoMap=contactMap(paint)
  glass.vertexColors=true
  const bands=new Map()

  function glaze(room,x,z,t,lo,top,b,rows,{columns=4,rise=0,extension=0,depth=.095}={}){
    const band=Math.floor(z/55)
    if(!bands.has(band))bands.set(band,windowBand())
    const {quad}=bands.get(band)
    const c=Math.cos(t),s=Math.sin(t),height=top-lo+rise+extension
    const seed=x*17.27+z*2.35+lo*7.13
    const tint=.78+.18*Math.sin(seed)
    const origin=room.emissiveMap.offset.x
    function light(i,j,y,h,count){
      // A tiny independent change in reflection angle, not a physical
      // rotation: the edges stay sealed at all distances and view angles.
      const k=seed+43.1*i+18.73*j+2.68*i*j
      const dx=.018*Math.sin(k),dy=.014*Math.cos(k*1.73)
      const n=Math.sqrt(1-dx*dx-dy*dy)
      const nx=c*dx+s*n,nz=c*n-s*dx
      function corner(u,v){
        const a=(i+u)/count,d=(a-.5)*b
        const shade=tint*(.94+.06*Math.sin(k*3.1))*(.77+.23*v)
        return [x+c*d+s*depth,y+h*v,z-s*d+c*depth,nx,dy,nz,
          origin+a*width,(y+h*v-lo)/height,u,v,shade]
      }
      quad(corner(0,0),corner(1,0),corner(1,1),corner(0,1))
    }
    divideLights(light,lo,top,rows,columns,extension,rise)
  }

  function submit(){
    for(const band of bands.values())obj(band.mesh(),glass,0,0,0,1,1,1)
    bands.clear()
  }
  return {bayGlass,glaze,submit,...sashProfile()}
}

function divideLights(light,lo,top,rows,columns,extension,rise){
  const h=(top-lo)/rows
  // Shallow heads carry the last lights past the spring without a rail.
  for(let j=0;j<rows;j++){
    const span=j===rows-1?h+extension:h
    for(let i=0;i<columns;i++)light(i,j,lo+j*h,span,columns)
  }
  // Keep a single continuous reflection behind radial bars.
  if(rise)light(0,rows,top,rise,1)
}

// Share one draw per existing 55 m band instead of one per room style.
// Room coordinates span the opening; contact coordinates restart at each rail.
function windowBand(){
  const positions=[],normals=[],uv=[],contact=[],colors=[],indices=[]
  function quad(...corners){
    const i=positions.length/3
    for(const [x,y,z,nx,ny,nz,a,b,u,v,t] of corners){
      positions.push(x,y,z);normals.push(nx,ny,nz)
      uv.push(a,b);contact.push(u,v);colors.push(t,t,t)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function mesh(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('normal',new T.Int16BufferAttribute(normals.map(n=>Math.round(n*32767)),3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('uv1',new T.Uint8BufferAttribute(contact.map(v=>255*v),2,true))
    g.setAttribute('color',new T.Uint8BufferAttribute(colors.map(v=>Math.round(255*v)),3,true))
    g.setIndex(indices)
    return g
  }
  return {quad,mesh}
}
