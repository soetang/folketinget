import {crossFront,crossBack} from './gallery-plan.js'
import {eastLink,proviant,archiveWalk,archivePassages,archiveWidth} from './palace-links.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {buildCourtFootways} from './court-footways.js'
import {buildCourtGallery} from './court-gallery.js'
import {barredGlass,buildToejhusgade} from './toejhusgade.js'
import {finishSurface} from './vaults.js'

const P=Math.PI

export function buildRigsdagsgaarden(geometry,facades,{out,block}){
  const {batch}=geometry
  batch.scene=out
  buildArchive(geometry,facades,block)
  buildCourtFootways(geometry,facades,block)
  batch.scene=out
  buildGate(geometry,facades,block)
  batch.scene=out
  buildArcade(geometry,facades,block)
  buildToejhusgade(geometry,facades,block)
}

// Rigsdagsgården: Rigsarkivet, rig17/23 and the short return in rig24.
const north=-78.5,start=eastLink.rear,arcade=27.53,finish=41
// 417635091: register the whole archive at the gate return, including
// the courtyard reveals, gable, roof, opposite garden face and blocker.
const archive=eastLink.right,ridge=archive+archiveWidth/2,garden=archive+archiveWidth
const length=finish-north,center=(north+finish)/2,sash=0xeee9dd
// Keep the pedestrian passage under the fourteenth bay of the brick front.
const bays=23,walkBay=13,step=(arcade-archiveWalk.z)/(bays-walkBay-.5)
const span=step*bays,first=arcade-span,mid=first+span/2
const wing=first-start,gableCenter=start+wing/2
const levels=[[5.05,8.64,1.58,7],[10.49,13.43,1.58,5]]
const fullLevels=[[2.03,3.01,1.63,2],...levels]
const ash=0x62574f,lip=0x88796b,soot=0x352e2c,lead=0x525654

function archiveRandom(state){
  return ()=>((state=state*16807%2147483647)/2147483647)
}

function buildArchive(geometry,facades,block){
  const {box,obj,paint}=geometry
  const noise=archiveRandom(711)
  const brick=backingBrick(paint,noise)
  archiveCore(geometry,facades,brick,block)
  for(const [a,b] of [[north,start],[arcade,finish]])
    obj(masonry(.45,15.4,b-a),brick,archive+.225,7.7,(a+b)/2,1,1,1)
  // Continue the spandrels over the wider end piers to the two returns.
  for(const [x,w] of [[57.85,.5],[96.655,1.11]]){
    box(0xd6ccba,x,10.11,32.15,w,6.22,8.8)
    for(let i=0;i<11;i++)box(0x9b9080,x,7.5+i*.54,32.15,w,.018,8.823)
  }

  const B=(m,u,y,v,w,h,d,r=0)=>box(m,archive-v,y,u,w,h,d,-P/2,0,r)
  buildArchiveFront(geometry,facades,B,noise)
  buildCrossGable(geometry,facades,block,B,noise,brick)
  buildArchiveRoof(geometry,facades,brick)
  buildGardenFront(geometry,facades)
  buildArchiveReturns(geometry,facades)
}

// Cut the full depth, including the garden side. The same profile
// defines both reveals and the clear interval between obstacle boxes.
function archiveCore({obj,box,cyl,face,shadow,surface,iron},{stones},brick,block){
  const profile=new T.Shape()
  profile.moveTo(north,0)
  let from=north
  for(const {z,r,spring} of archivePassages){
    profile.lineTo(z-r,0)
    profile.lineTo(z-r,spring)
    profile.absarc(z,spring,r,P,0,true)
    profile.lineTo(z+r,0)
    block(ridge,(from+z-r)/2,archiveWidth,z-r-from)
    from=z+r
    const light=spring+r
    for(const s of [-1,1]){
      const x=ridge+s*archiveWidth/4
      cyl(iron,x,light-.065,z,.13,.15)
      cyl(0xffefd2,x,light-.16,z,.11,.06)
    }
    shadow(ridge,z,archiveWidth+5,r*4)
  }
  block(ridge,(from+finish)/2,archiveWidth,finish-from)
  profile.lineTo(finish,0)
  profile.lineTo(finish,15.4)
  profile.lineTo(north,15.4)
  profile.closePath()
  obj(panel(profile,archiveWidth-.45),brick,garden,0,0,1,1,1,-P/2)
  face(surface('cobblestone_floor_01',4,1,0xaaa49c),ridge-.5,.016,proviant.z,
    archiveWidth+1,2*proviant.r,0,-P/2)
  const pitch=archiveWidth/18
  for(let i=0;i<18;i++)for(const s of [-1,1])
    box(stones[8+i%4],archive+(i+.5)*pitch,0,archiveWalk.z+s*archiveWalk.r/2,
      pitch-.012,.036,archiveWalk.r-.012)
}

function backingBrick(paint,noise){
  const bond=paint(1024,512,c=>{
    c.fillStyle='#b49b83';c.fillRect(0,0,1024,512)
    for(let j=0;j<32;j++)for(let i=-1;i<20;i++){
      let x=(i+(j%2)*.5)*51.2,y=j*16
      c.fillStyle=`hsl(${8+noise()*17} 36% ${24+noise()*22}%)`
      c.fillRect(x+1,y+1,49.2,14)
      c.fillStyle='#ffe0b31a';c.fillRect(x+1,y+1,49,1.5)
      c.fillStyle='#301b1a44';c.fillRect(x+1,y+13,49,2)
    }
    for(let i=0;i<42000;i++){
      c.fillStyle=i%2?'#34181524':'#eec39b24'
      c.fillRect(noise()*1024,noise()*512,1+noise()*4,1+noise()*2)
    }
  })
  bond.wrapS=bond.wrapT=T.RepeatWrapping;bond.anisotropy=8
  return new T.MeshStandardMaterial({map:bond,bumpMap:bond,bumpScale:.012,roughness:.94})
}

function masonry(w,h,d){
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/5.6,uv.getY(i)*h/2.8)
  return g
}

function panel(shape,depth){
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10})
  const {position:p,uv,normal}=g.attributes
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i)
    uv.setXY(i,(Math.abs(normal.getX(i))>.7?z:p.getX(i))/5.6,
      (Math.abs(normal.getY(i))>.7?z:p.getY(i))/2.8)
  }
  return g
}

function opening(a,w,b,top,round=false,x=0){
  const h=new T.Path(),r=w/2
  h.moveTo(x-r,b);h.lineTo(x-r,top)
  if(round)h.absarc(x,top,r,P,0,true)
  else h.lineTo(x+r,top)
  h.lineTo(x+r,b);h.closePath();a.holes.push(h)
}

// F-rig17: buff headers amongst burnt reds, a dark wash beneath the band
// and redder courses at the eaves. Map four bays together, including reveals.
// Eight by sixteen repeating courses of relief. The mortar sits below
// both dark and light bricks, independent of the four-bay colour wash.
function archiveRelief(paint){
  const rnd=archiveRandom(2559)
  const relief=paint(192,144,c=>{
    c.fillStyle='#333';c.fillRect(0,0,192,144)
    for(let j=0;j<16;j++){
      const dx=j%2?24:12
      for(let x=-dx/4;x<192;x+=dx){
        c.fillStyle=`hsl(0 0% ${68+rnd()*23}%)`
        c.fillRect(x,j*9+.8,dx-1,8.2)
      }
    }
  })
  relief.repeat.set(8,11)
  relief.wrapS=relief.wrapT=T.RepeatWrapping
  relief.colorSpace=T.NoColorSpace
  relief.anisotropy=12
  return relief
}

function archiveBrickwork(paint,dye){
  const archiveBond=paint(1536,1536,c=>{
    c.fillStyle='#978777';c.fillRect(0,0,1536,1536)
    const reds=['#72544b','#805f55','#88685b','#78574a','#574946','#876457','#71584e']
    const buff=['#a37f66','#a18c75','#957863','#896955']
    const pitch=1536/176
    for(let j=0;j<176;j++){
      const y=j*pitch,fade=j<22?.04:j>122?.16:.26
      // Alternate header and stretcher courses; wrap both halves of the edge brick.
      const dx=j%2?24:12
      for(let i=0;i<1536;i+=dx){
        const palette=dye()<fade?buff:reds,tint=palette[Math.floor(dye()*palette.length)]
        const x=i-dx/4,edge=.5+dye()*.5
        for(let left=x;left<1536;left+=1536){
          c.fillStyle=tint;c.fillRect(left,y+edge,dx-1,pitch-edge)
          c.fillStyle='#e9c69e38';c.fillRect(left,y+edge,dx-1,.8)
          c.fillStyle='#321e2066';c.fillRect(left,y+pitch-1,dx-1,1)
        }
      }
    }
    weatherBrickwork(c,dye)
  })
  archiveBond.wrapS=T.RepeatWrapping;archiveBond.anisotropy=12
  return new T.MeshStandardMaterial({map:archiveBond,vertexColors:true,bumpMap:archiveRelief(paint),bumpScale:.009,roughness:.96})
}

function weatherBrickwork(c,dye){
  for(let i=0;i<23000;i++){
    c.fillStyle=i%2?'#34181538':'#f1d3a640'
    c.fillRect(dye()*1536,dye()*1536,1+dye()*5,1+dye()*2)
  }
  archiveStains(c)
  for(const [h,fall] of [[4.32,1.56],[14.78,1.04]]){
    const y=(15.4-h)*1536/15.4
    const wash=c.createLinearGradient(0,y,0,y+fall*100)
    wash.addColorStop(0,'#1d1919b8');wash.addColorStop(1,'#271d1a00')
    c.fillStyle=wash;c.fillRect(0,y,1536,fall*100)
    for(let i=0;i<110;i++){
      c.fillStyle='#211d1e16';c.fillRect(dye()*1536,y,3+dye()*43,dye()*fall*90)
    }
  }
}

function archiveStains(c){
  // Wrap the patch edges across the bond repeat, including the reveals.
  const rain=archiveRandom(322)
  for(let i=0;i<64;i++){
    const x=rain()*1536,y=rain()*1536,r=45+rain()*198
    for(const u of [x-1536,x,x+1536]){
      if(u+r<0||u-r>1536)continue
      const stain=c.createRadialGradient(u,y,0,u,y,r)
      stain.addColorStop(0,i%3?'#241b1840':'#edc69c3d')
      stain.addColorStop(1,'#39271800')
      c.fillStyle=stain;c.fillRect(u-r,y-r,2*r,2*r)
    }
  }
}

// Four lights across. Slight differences in the reflected skyline between
// neighbouring pieces of glass sit behind real rails, stiles and glazing bars.
function archiveGlazing(paint,sky,dye){
  const reflection=paint(256,448,c=>{
    for(let j=0;j<7;j++)for(let i=0;i<4;i++){
      const x=64*i,y=64*j,t=dye()*9
      const glow=c.createLinearGradient(x,y,x+12+t,y+64)
      glow.addColorStop(0,'#292929');glow.addColorStop(.21,'#515454')
      glow.addColorStop(.56,'#424444');glow.addColorStop(1,'#282725')
      c.fillStyle=glow;c.fillRect(x,y,64,64)
      c.fillStyle=`rgba(165,180,186,${dye()*.17})`;c.fillRect(x,y,64,64)
      c.fillStyle='#1718184d';c.fillRect(x,y,8,64);c.fillRect(x,y,64,7)
      c.fillStyle='#c1ccd438';c.fillRect(x+58,y+7,2,52);c.fillRect(x+7,y+59,51,2)
    }
  })
  reflection.anisotropy=4
  return [0xd3dde1,0xf5ebda,0xe0d4c2].map(color=>new T.MeshStandardMaterial({
    color,map:reflection,metalness:.16,roughness:.32,envMap:sky,envMapIntensity:.38
  }))
}

// Continuous projecting mouldings around a recessed field. The segmental
// and triangular heads share the same imposts.
function archiveHood(upper,dressed){
  const line=(a,r,y,reverse)=>{
    if(upper){a.lineTo(0,y+.49*r);a.lineTo(reverse?-r:r,y)}
    else a.quadraticCurveTo(0,y+.93*r,reverse?-r:r,y)
  }
  const field=new T.Shape()
  field.moveTo(-1.07,0);line(field,1.07,0,false);field.closePath()
  const pieces=[[panel(field,.15),dressed]]
  for(const [r,y,t,d,m] of [[1.07,-.025,.087,.235,soot],[1.11,.03,.106,.32,ash],[1.16,.104,.049,.374,lip]]){
    const a=new T.Shape()
    a.moveTo(-r,y);line(a,r,y,false);a.lineTo(r,y+t);line(a,r,y+t,true);a.closePath()
    pieces.push([panel(a,d),m])
  }
  return pieces
}

// One wedge per radial joint; the inner arc just clears the brick reveal.
function archiveVoussoir(){
  const wedge=new T.Shape(),slope=Math.tan(P/42)
  wedge.moveTo(-.985*slope+.005,-.144);wedge.lineTo(.985*slope-.005,-.144)
  wedge.lineTo(1.273*slope-.005,.144);wedge.lineTo(-1.273*slope+.005,.144);wedge.closePath()
  return panel(wedge,.053)
}

function buildArchiveFront(geometry,{ashMaps},B,noise){
  const {obj,orb,cyl,paint,sky,iron}=geometry
  const barred=barredGlass(geometry,4)
  // A pierced outer leaf gives the arches and windows full brick reveals.
  // F-rig24: keep the last arch opposite the lamp. The final white
  // axis crowds towards it, leaving a half light behind the downpipe.
  const shift=.68,light=arcade-.69
  const wall=[false,true,false,true].map((round,index)=>{
    const a=new T.Shape(),r=step/2
    a.moveTo(-r,0);a.lineTo(r,0);a.lineTo(r,15.4);a.lineTo(-r,15.4);a.closePath()
    const offset=index===2?-shift:0
    for(const [b,h,w] of levels)opening(a,w,b,h,false,offset)
    if(index===2){
      opening(a,.86,2.03,3.01,false,r-.69)
      opening(a,.91,5.05,7.36,true,r-.69)
    }
    if(round)opening(a,2*archiveWalk.r,index===3?.001:.25,archiveWalk.spring,true)
    else opening(a,1.63,2.03,3.01,false,offset)
    return panel(a,.45)
  })
  const dye=archiveRandom(14579)
  const archiveBrick=archiveBrickwork(paint,dye)
  const leaves=new Map()
  const glazing=archiveGlazing(paint,sky,dye)
  const grids={}
  const dressed=new T.MeshStandardMaterial({color:0x867869,map:ashMaps[2],roughness:.92})
  const hoods=[archiveHood(false,dressed),archiveHood(true,dressed)]
  const fired=[0x724e41,0x885848,0x684d44,0x936b55]
  const voussoir=archiveVoussoir()

  for(let i=0;i<bays;i++)buildBay(i)
  for(const [y,h,p,m] of [[4.31,.12,.08,soot],[4.45,.18,.12,dressed],[4.59,.1,.24,lip],
   [4.685,.094,.28,lead],[14.78,.11,.08,ash],[14.91,.16,.17,soot],
   [15.07,.165,.26,dressed],[15.218,.135,.385,lip],[15.36,.149,.48,lead]])
    B(m,mid,y,p/2,span,h,p)
  returnLights()
  for(const u of [first+2*step,first+8*step,first+14*step,first+20*step,light-.82]){
    cyl(0x425749,archive-.31,7.65,u,.079,15.3)
    for(const y of [.45,3.8,5.2,9.6,14.7]){
      cyl(iron,archive-.31,y,u,.099,.085)
      B(iron,u,y,.137,.066,.061,.302)
    }
    cyl(lead,archive-.31,15.07,u,.095,.42,.197)
  }

  function returnLights(){
    const b=5.05,head=7.36,r=.455
    glass(light,b,head+r,2*r,6,-.284,2)
    for(const j of [-1,0,1]){
      const x=j*.403,h=head-b+Math.sqrt(r*r-x*x)
      B(iron,light+x,b+h/2,-.234,.053,h,.075)
    }
    for(let j=0;j<=5;j++)B(iron,light,b+(head-b)*j/5,-.221,2*r,.044,.069)
    B(lead,light,b-.03,.01,1,.06,.19)
    glass(light,2.03,3.01,.86,2,-.23,2)
    for(let j=-2;j<=2;j++)B(iron,light+j*.2,2.52,-.126,.04,.98,.066)
    for(const y of [2.03,2.52,3.01])B(iron,light,y,-.145,.86,.06,.09)
    lintel(light,3.01,1.07)
  }

  // Three deep slots under the pale cap in F-detail3s and F-rig24.
  function ventedBase(x,w){
    const pitch=.56,slot=.34
    B(soot,x,.36,.008,w-.024,.72,.059)
    B(ash,x,.13,.026,w,.26,.166)
    for(const j of [-1,1]){
      const edge=pitch+slot/2
      B(ash,x+j*(edge+w/2)/2,.49,.026,w/2-edge,.46,.166)
      B(ash,x+j*pitch/2,.49,.026,pitch-slot,.46,.166)
    }
  }

  function buildBay(i){
    const axis=first+(i+.5)*step,white=i%2===0,round=!white||i===10
    const last=i===bays-1,u=axis-shift*Number(last)
    obj(leaf(i,i===walkBay?3:last?2:+round),archiveBrick,archive+.45,0,axis,1,1,1,-P/2)
    for(const [b,h,w,rows] of levels){
      casement(u,b,h,w,rows,white)
      if(white)surround(u,b,h,w,b>10)
      else lintel(u,h,w+.26)
    }
    if(round){
      arch(u,i>=9&&i<=11,i===walkBay)
      if(i===1)tablet(u)
    }else basementWindow(u)
    plinth(axis,round,last)
  }

  function plinth(axis,round,last){
    for(const s of [-1,1]){
      const gap=round?1.06:0,w=step/2-gap,x=axis+s*(gap+w/2)
      if(last&&s<0)ventedBase(x,w)
      else B(ash,x,.36,.026,w-.014,.72,.166)
      B(soot,x,.716,.064,w,.046,.186)
      B(lip,x,.785,.068,w,.092,.203)
    }
  }

  function leaf(i,kind){
    const slot=i%4,key=slot+4*kind
    if(!leaves.has(key)){
      const g=wall[kind].clone(),{position:p,normal:n,uv}=g.attributes
      const tones=[]
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),z=p.getZ(j)-.45
        // Preserve the brick bond as it wraps into a deep, shaded reveal.
        const shade=1+z*1.35
        tones.push(shade,shade,shade)
        uv.setXY(j,(slot+.5+(x+z*n.getX(j))/step)/4,(p.getY(j)+z*n.getY(j))/15.4)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
      leaves.set(key,g)
    }
    return leaves.get(key)
  }

  function glass(u,b,h,w,rows,v,tone){
    if(rows===2)return barred(archive-v,(b+h)/2,u,w,h-b)
    if(!grids[rows]){
      const g=new T.PlaneGeometry(),uv=g.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setY(j,uv.getY(j)*rows/7)
      grids[rows]=g
    }
    obj(grids[rows],glazing[tone],archive-v,(b+h)/2,u,w,h-b,1,-P/2)
  }

  function casement(u,b,h,w,rows,white){
    const v=white?-.123:-.225,y=(b+h)/2,m=white?sash:iron
    glass(u,b,h,w,rows,v-.037,white?Math.floor(noise()*3):2)
    const rail=glazingBars(u,b,h,w,rows,v,m)
    if(white){
      for(const side of [-1,1]){
        B(sash,u+side*.06,y,v+.027,.026,h-b,.067)
        B(sash,u,b+(h-b)*rail/rows+side*.062,v+.034,w,.028,.064)
      }
    }else B(lead,u,b-.028,.005,w+.087,.059,.19)
  }

  function glazingBars(u,b,h,w,rows,v,m){
    const y=(b+h)/2
    for(let i=-2;i<=2;i++)
      B(m,u+i*w/4,y,v,i%2?.026:.086,h-b,.076)
    // The principal row has three panes above the transom, four below.
    const rail=rows===7?4:rows===5?3:1
    for(let i=0;i<=rows;i++){
      const heavy=i===rail||!i||i===rows
      B(m,u,b+(h-b)*i/rows,v+.007,w,heavy?.078:.027,.079)
    }
    return rail
  }

  function surround(u,b,h,w,upper){
    for(const s of [-1,1]){
      B(dressed,u+s*(w/2+.096),(b+h)/2,.057,.192,h-b+.16,.17)
      B(lip,u+s*(w/2+.03),(b+h)/2,.126,.055,h-b,.066)
      B(soot,u+s*.948,(b+h)/2,.14,.036,h-b,.052)
      B(ash,u+s*.907,h-.038,.086,.238,.16,.244)
    }
    B(dressed,u,b-.125,.09,w+.4,.25,.325)
    B(lip,u,b-.037,.12,w+.47,.068,.377)
    B(lead,u,b-.23,.111,w+.53,.047,.39)
    B(dressed,u,h+.067,.071,1.98,.134,.192)
    B(soot,u,h+.166,.12,2.19,.074,.34)
    B(lip,u,h+.227,.16,2.32,.052,.42)
    for(const [geometry,m] of hoods[+upper])obj(geometry,m,archive+.005,h+.25,u,1,1,1,-P/2)
  }

  function lintel(u,h,w){
    for(let k=-5;k<=5;k++)B(fired[Math.floor(noise()*4)],u+k*w/11,h+.147,.012,w/11-.012,.293,.051,-k*.026)
  }

  function arch(u,portal,open){
    for(let j=0;j<21;j++){
      const a=P*(j+.5)/21
      obj(voussoir,fired[Math.floor(noise()*4)],archive+.009,2.25+1.129*Math.sin(a),u+1.129*Math.cos(a),1,1,1,-P/2,0,a-P/2)
    }
    if(open)return
    if(portal)portalDoors(u)
    else archedWindow(u)
  }

  function portalDoors(u){
    // The three central heads read as deep shadow in rig17.
    B(0x211f20,u,1.76,-.424,2,3.07,.044)
    for(let k=-5;k<=5;k++){
      const x=k*.174,h=1.91+Math.sqrt(.97**2-x*x)
      B(k%2?0x343033:0x302c2c,u+x,.29+h/2,-.382,.164,h,.045)
    }
    for(const y of [.7,2.02])B(iron,u,y,-.342,1.9,.092,.057)
    B(ash,u,.14,.012,2.14,.28,.84)
  }

  function archedWindow(u){
    glass(u,.25,3.24,1.98,6,-.294,2)
    for(let j=-2;j<=2;j++){
      const x=.48*j,h=2+Math.sqrt(.985**2-x*x)
      B(iron,u+x,.25+h/2,-.254,j%2?.042:.083,h,.084)
    }
    for(let j=0;j<=5;j++){
      const w=j===5?1.71:1.97
      B(iron,u,.25+j*.498,-.237,w,j%2?.046:.083,.079)
    }
    // Bed the lead below the glazing bar, clear of the brick reveal at .25.
    B(lead,u,.194,.012,2.14,.136,.38)
  }

  // F-rig23: the first arch carries a small carved tablet with an oval
  // centre. Keep the relief abstract; the inscription is not legible.
  function tablet(u){
    B(dressed,u,3.898,.075,.77,.628,.181)
    B(soot,u,3.595,.11,.876,.073,.25)
    B(lip,u,3.628,.138,.846,.053,.29)
    for(const s of [-1,1]){
      B(lip,u+s*.35,3.91,.176,.059,.51,.077)
      orb(lip,archive-.207,4.102,u+s*.288,.071,.087,.084)
    }
    orb(lip,archive-.208,3.904,u,.087,.25,.233)
    orb(ash,archive-.251,3.904,u,.062,.197,.18)
    B(lip,u,4.21,.11,.894,.08,.28)
  }

  function basementWindow(u){
    casement(u,2.03,3.01,1.63,2,false)
    lintel(u,3.01,1.93)
    for(let j=-5;j<=5;j++)B(fired[(j+5)%4],u+j*.169,1.907,.019,.157,.181,.085)
    for(let j=-3;j<=3;j++)B(iron,u+j*.206,2.52,-.082,.031,.98,.04)
  }
}

// F-rig17, F-rig23: a red cross-gable just inside the gate.
function buildCrossGable({obj},{panes},block,B,noise,brick){
  const end=new T.Shape()
  end.moveTo(-wing/2,0);end.lineTo(wing/2,0);end.lineTo(wing/2,15.4)
  end.lineTo(0,20.44);end.lineTo(-wing/2,15.4);end.closePath()
  const casements=gableOpenings(end)
  // Extrude the brickwork into the roof valley. The long masonry core backs
  // the pierced front below the eaves; the solid attic closes it above.
  const {z,r,spring}=proviant
  opening(end,2*r,.001,spring,true,z-gableCenter)
  obj(panel(end,1.1),brick,archive+.45,0,gableCenter,1,1,1,-P/2)
  const valley=new T.Shape()
  valley.moveTo(-wing/2,0);valley.lineTo(wing/2,0);valley.lineTo(0,5.04);valley.closePath()
  obj(panel(valley,archiveWidth-.45),brick,garden,15.4,gableCenter,1,1,1,-P/2)
  for(const [a,b] of [[start,z-r],[z+r,first]]){
    block(archive-.325,(a+b)/2,.65,b-a)
    B(ash,(a+b)/2,.385,.66,b-a-.024,.77,.24)
  }
  for(const [u,b,h,w,n] of casements){
    lights(gableCenter+u,b,h,w,n,.53)
    B(ash,gableCenter+u,b-.059,.66,w+.25,.142,.28)
  }

  function lights(u,b,h,w,rows,v){
    const y=(b+h)/2
    B(panes[Math.floor(noise()*3)],u,y,v-.055,w+.04,h-b+.04,.05)
    for(let i=-2;i<=2;i++)B(sash,u+i*w/4,y,v,i%2?.029:.077,h-b+.02,.08)
    for(let i=0;i<=rows;i++)B(sash,u,b+(h-b)*i/rows,v+.01,w,
      i===rows-2||!i||i===rows?.078:.034,.079)
  }
}

function gableOpenings(end){
  const casements=[]
  for(const i of [-1,0,1]){
    for(const b of [1.32,5.08,9.02,12.88]){
      if(i===0&&b<2)continue
      casements.push([i*wing/3,b,b+1.98,1.56,4])
    }
  }
  casements.push([0,16.3,17.62,1.35,3])
  for(const [u,b,h,w] of casements){
    const hole=new T.Path()
    hole.moveTo(u-w/2,b);hole.lineTo(u-w/2,h);hole.lineTo(u+w/2,h);hole.lineTo(u+w/2,b)
    hole.closePath();end.holes.push(hole)
  }
  return casements
}

// F-view26: slate across the gate, then a long patinated standing-seam roof.
// Continue the *same* ridge through the return, with a transverse gable.
function buildArchiveRoof({obj,box,iron},{seamBox,panes},brick){
  const sheet=new T.MeshStandardMaterial({color:0x77938b,roughness:.58,metalness:.28})
  const attic=new T.Shape()
  attic.moveTo(-7.2,0);attic.lineTo(7.2,0);attic.lineTo(0,6.6);attic.closePath()
  obj(panel(attic,length),brick,ridge,15.4,north,1,1,1)
  const angle=Math.atan2(6.6,7.2),run=7.64/Math.cos(angle),y=22-3.82*Math.tan(angle)
  const seams=Math.round(span/.59)
  for(const s of [-1,1]){
    for(const [a,b,m] of [[north-.28,first,lead],[first,finish+.28,sheet]])
      box(m,ridge+s*3.82,y,(a+b)/2,run,.16,b-a,0,0,-s*angle)
    for(let i=0;i<=seams;i++)
      obj(seamBox,lead,ridge+s*3.88,y+.08,first+(finish-first)*i/seams,run,.071,.044,0,0,-s*angle)
    const a=Math.atan2(5.04,wing/2),half=wing/4+.11
    box(lead,ridge,20.44-half*Math.tan(a),gableCenter+s*half,16.14,.16,2*half/Math.cos(a),0,s*a)
    box(0xa6a7a5,archive-.86,20.44-half*Math.tan(a),gableCenter+s*half,.18,.27,2*half/Math.cos(a),0,s*a)
    // Narrow rooflights set into the slate, clear of the cross-gable.
    for(let i=0;i<5;i++){
      const u=north+1.63+i*2.08
      box(iron,ridge+s*3.89,y+.08,u,1.6,.105,.69,0,0,-s*angle)
      box(panes[1],ridge+s*3.935,y+.13,u,1.43,.05,.54,0,0,-s*angle)
    }
  }
  box(lead,ridge,22,center,.29,.2,length+.62)
  box(lead,ridge,20.44,gableCenter,16.18,.18,.23)
}

function archiveRailThickness(j,rows){
  return j===rows-2||j===0||j===rows?.076:.031
}

// The garden elevation in F-view26 repeats the light and dark axes.
function buildGardenFront({box,iron},{panes}){
  for(const [a,b] of [[first,archiveWalk.z-archiveWalk.r],[archiveWalk.z+archiveWalk.r,arcade]])
    box(ash,garden+.08,.36,(a+b)/2,.16,.72,b-a)
  for(const [y,h,p,m] of [[4.57,.26,.23,lip],[15.1,.42,.4,lead]])
    box(m,garden+p/2,y,mid,p,h,span)
  for(let i=0;i<bays;i++){
    const u=first+(i+.5)*step,m=i%2?iron:sash
    for(const [b,h,w,n] of i===walkBay?levels:fullLevels){
      box(panes[2],garden+.04,(b+h)/2,u,.1,h-b,w)
      for(let j=-1;j<=1;j++)box(m,garden+.12,(b+h)/2,u+j*w/2,.075,h-b,.071)
      for(let j=0;j<=n;j++)box(m,garden+.13,b+j*(h-b)/n,u,.077,archiveRailThickness(j,n),w)
      box(ash,garden+.1,b-.085,u,.34,.17,w+.36)
    }
  }
}

// Return the string courses and glazing around the short walls.
function buildArchiveReturns({box,iron},{panes}){
  for(const s of [-1,1]){
    const z=s<0?north:finish
    for(const [y,h] of [[.35,.7],[4.49,.24],[15.14,.29]])box(ash,ridge,y,z,14.8,h,.39)
    for(let i=0;i<4;i++){
      const x=ridge+(i-1.5)*3.5,m=i%2?sash:iron
      for(const level of fullLevels)returnWindow(x,z,s,m,level)
    }
  }
  for(const z of [north,finish]){
    for(const x of [ridge-3.5,ridge+3.5])box(ash,x,16.58,z,1.05,1.44,.27)
  }

  function returnWindow(x,z,s,m,[b,h,w,n]){
    box(panes[2],x,(b+h)/2,z+s*.04,w,h-b,.1)
    for(let j=-2;j<=2;j++)box(m,x+j*w/4,(b+h)/2,z+s*.12,j%2?.032:.071,h-b,.075)
    for(let j=0;j<=n;j++)box(m,x,b+j*(h-b)/n,z+s*.12,w,archiveRailThickness(j,n),.077)
    box(ash,x,b-.085,z+s*.1,w+.36,.17,.34)
  }
}

// Extrusion Z becomes height. Measure each splay along its own tangent.
function footwayCheeks(shapes,head,run,rise){
  const g=new T.ExtrudeGeometry(shapes,{depth:head,bevelEnabled:false})
  const {position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    if(n.getZ(i))uv.setXY(i,x/run,y/rise)
    else uv.setXY(i,(x*n.getY(i)-y*n.getX(i))/run,p.getZ(i)/rise)
  }
  return g
}

// Rigsdagsgården 05 (rig23, rig30). Both elevations share a through vault.
// The square face is set 5.63 m behind the palace front at z = -78.5.
function buildGate(geometry,facades,block){
  const {rand,tex,obj,box,orb,cyl,shadow,iron}=geometry
  const {dressedBox,linkBed,linkBand,linkMasonry,stones,granite,mould,chalk,panes,footway}=facades
  const {x:door,z:cz,end,mouth,room,neck,pier}=footway
  const {left,right,axis:cx,depth,radius:r}=eastLink,spring=5.44
  const cream=0xe0dcd2,joint=0x877e71,cut=0xcabda6
  const width=right-left,offset=(right+left)/2-cx
  const {bed,backing:linkBacking,vault,innerRib}=linkMasonry(depth,r)
  const rib=innerRib(granite)
  const head=2.57
  buildFootway()
  buildGateVault()

  const hood=new T.Shape()
  hood.moveTo(-1.06,0);hood.quadraticCurveTo(0,.35,1.06,0)
  hood.lineTo(1.06,.17);hood.quadraticCurveTo(0,.52,-1.06,.17);hood.closePath()
  const cap=new T.ExtrudeGeometry(hood,{depth:.23,bevelEnabled:false,curveSegments:12})
  for(const side of [-1,1])buildElevation(side)
  box(iron,cx+offset,13.35,cz,width,.3,depth)
  for(let x of [-14,-5,4,13]){
    box(granite,cx+x,13.77,cz,1.21,.85,1.16)
    box(iron,cx+x,14.2,cz,1.36,.1,1.3)
  }
  box(granite,cx,13.74,cz+3,6.13,.65,1.38)
  box(iron,cx,14.09,cz+3,6.27,.09,1.49)
  shadow(cx,cz,10,16)

  // Leave the rectangular way open under the first sash. Splayed stone
  // returns lead into two plastered spaces with a narrower cross-wall.
  function buildFootway(){
    const ceiling=3,cheeks=[]
    // Map by metres, including the narrow pier ends and horizontal returns.
    // The ashlar source spans 256 × 160 pixels; limewash is square.
    const rise=.8,run=rise*256/160
    const stone=i=>dressedBox(tex('ash'+i%4,1/run,1/rise),stones[i].color)
    const granite=stone(0),mould=stone(7),pierStone=stone(9)
    const plaster=dressedBox(tex('limewash',.75,.75),0xa49b8d)
    box(cream,door,(ceiling+13.2)/2,cz,room*2,13.2-ceiling,depth)
    box(mould,door,ceiling,cz,room*2,.06,depth-2)
    for(const s of [-1,1]){
      const a=s<0?left:door+room,b=s<0?door-room:cx-r
      if(s>0)linkBacking(cream,1,(a+b)/2,6.6,cz,b-a,13.2,depth)
      else box(cream,(a+b)/2,6.6,cz,b-a,13.2,depth)
      block((a+b)/2,cz,b-a,depth)
      const x=door+s*room
      box(plaster,x+s*.04,1.5,cz,.09,3,depth-1)
      for(const [y,h,w,m] of [[.14,.28,.05,mould],[.3,.04,.06,granite],[2.86,.09,.07,pierStone]])
        box(m,x,y,cz,w,h,depth-1)
      box(pierStone,door+s*(room+neck)/2,1.5,pier,room-neck,3,.8)
      box(mould,door+s*(room+neck)/2,.16,pier,room-neck+.04,.32,.84)
      for(const side of [-1,1]){
        // The angled cheek runs from the inner jamb to the full wall.
        const cheek=new T.Shape()
        cheek.moveTo(s*mouth,side*end)
        cheek.lineTo(s*mouth,side*(end-.42))
        cheek.lineTo(s*room,side*(end-1.24))
        cheek.lineTo(s*room,side*end)
        cheek.closePath()
        cheeks.push(cheek)
      }
    }
    obj(footwayCheeks(cheeks,head,run,rise),stones[0],door,0,cz,1,1,1,0,-P/2)
    box(mould,door,2.85,pier,neck*2,.3,.8)
    for(const side of [-1,1]){
      const z=cz+side*end
      box(granite,door,(ceiling+head)/2,z-side*.62,room*2,ceiling-head,1.24)
      box(granite,door,0,z,mouth*2,.046,.56)
    }
    paveFootway()
  }

  function paveFootway(){
    // Dressed flags, flush with the two exterior surfaces. Keep the existing
    // cobbles beneath the joints and carry the paving to both thresholds.
    const course=(depth-.56)/14
    for(let i=0;i<14;i++)for(const s of [-1,1])
      box(stones[8+(i+(s>0?1:0))%4],door+s*room/2,0,cz+(i-6.5)*course,room-.012,.04,course-.012)
    shadow(door,cz,5,13,.028)
  }

  function buildGateVault(){
    // The projecting palace plinth also flanks the approaches.
    block(left+.29,(north+eastLink.rear)/2,.58,eastLink.rear-north)
    {
      const span=right-cx-r,x=cx+r+span/2
      linkBacking(cream,-1,x,6.6,cz,span,13.2,depth)
      block(x,cz,span,depth)
    }
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)obj(bed,linkBed,cx+s*(r+.01),.28+i*.56,cz,.04,.55,depth-.01)
      for(const [y,h] of [[.18,.36],[3.07,.17],[spring-.1,.2]])
        obj(bed,linkBand,cx+s*(r+.02),y,cz,.15,h,depth)
    }
    vault(cream,cx,cz,spring,13.2)
    for(let z of [cz-depth/2+.24,cz,cz+depth/2-.24]){
      for(let i=0;i<30;i++){
        let a=(i+.5)*P/30
        box(z===cz?rib:granite,cx+r*Math.cos(a),spring+r*Math.sin(a),z,.12,.269,.35,0,0,a)
      }
    }
    cyl(iron,cx,7.53,cz,.025,1.14)
    box(iron,cx,6.8,cz,.48,.68,.48)
    box(0xe4cf9f,cx,6.8,cz,.49,.5,.49)
    for(let s of [-1,1])for(let t of [-1,1])box(iron,cx+s*.24,6.8,cz+t*.24,.046,.53,.046)
  }

  function buildPlinth(B,s,span){
    const mid=s*(r+span/2)
    // Stop both the ashlar and the low plinth at the reveals.
    function course(m,x,y,v,w,h,d){
      const lo=x-w/2,hi=x+w/2,jamb=mouth+.04
      if(s>0||y-h/2>=head||hi<=door-jamb||lo>=door+jamb)
        return B(m,x-cx,y,v,w,h,d)
      if(lo<door-jamb)B(m,(lo+door-jamb)/2-cx,y,v,door-jamb-lo,h,d)
      if(hi>door+jamb)B(m,(hi+door+jamb)/2-cx,y,v,hi-door-jamb,h,d)
    }
    for(let j=0;j<5;j++)for(let k=0;k<11;k++)
      course(stones[8+(j+k)%4],cx+s*(r+(k+.5)*span/11),.3+j*.6,.026,span/11-.012,.589,.07)
    for(let [y,h,v] of [[.16,.32,.13],[2.91,.12,.13],[3.07,.17,.19]])course(granite,cx+mid,y,.074,span,h,v)
  }

  function buildArchJoints(B,s,edge){
    // Fan the horizontal joints out of the curved opening.
    for(let i=0;i<16;i++){
      const y=3.2+i*.56,R=4.05
      let start=r
      if(y>spring&&y<spring+R){
        const a=Math.asin((y-spring)/R)
        start=R*Math.cos(a)
        B(joint,s*(R+r)/2*Math.cos(a),spring+(R+r)/2*Math.sin(a),.011,R-r,.036,.023,s*a)
      }
      if(y>=spring+R)start=0
      B(joint,s*(edge+start)/2,y,.009,edge-start,.034,.022)
    }
  }

  function buildElevation(side){
    const z=cz+side*depth/2
    const B=(m,u,y,v,w,h,d,a=0)=>box(m,cx+u,y,z+side*v,w,h,d,0,0,a)
    for(const s of [-1,1]){
      const edge=s<0?cx-left:right-cx
      buildPlinth(B,s,edge-r)
      buildArchJoints(B,s,edge)
      for(let i=0;i<5;i++)buildBay(s,i)
    }
    for(let i=-5;i<=5;i++)upperWindow(i)
    for(let [y,h,d,m] of [[11.89,.1,.28,granite],[12.06,.22,.49,cut],[12.23,.12,.62,mould],[12.68,.8,.26,granite],[13.12,.17,.52,cut],[13.25,.1,.58,iron]])B(m,offset,y,.1,width,h,d)
    const pitch=width/19
    for(let i=-9;i<=9;i++)B(stones[8+Math.abs(i)%4],offset+i*pitch,12.67,.24,pitch-.011,.71,.07)

    function bayAxis(s,i){
      const last=s<0?cx-door:right-cx-1.96
      return s*(4.52+i*(last-4.52)/4)
    }

    function upperWindow(i){
      const x=i===0?0:bayAxis(Math.sign(i),Math.abs(i)-1)
      B(cut,x,10.69,.019,2.12,1.45,.123)
      sash(x,10.67,1.65,1.15,3,chalk)
      for(let a of [-1,1]){
        B(cut,x+a*.93,10.66,.102,.18,1.25,.18)
        B(granite,x+a*.92,9.82,.11,.21,.45,.26)
      }
      obj(cap,cut,cx+x,11.21,z+(side<0?-.255:.025),1,1,1)
      B(granite,x,11.46,.17,.3,.28,.22)
      B(granite,x,9.73,.08,1.84,.32,.18)
      orb(cut,cx+x,9.61,z+side*.16,.38,.16,.09)
      B(mould,x,9.96,.14,2.38,.11,.34)
      B(cut,x,10.02,.16,2.43,.09,.38)
    }

    function sash(x,y,w,h,rows,bar){
      // Bed the outer frame into the wall. Keep the glass just clear of
      // the upper stone panel and the thinner bars on the glass face.
      B(panes[Math.floor(rand()*3)],x,y,.094,w,h,.02)
      for(let i=-3;i<=3;i++){
        const depth=Math.abs(i)===3?.18:.06
        B(bar,x+i*w/6,y,.155-depth/2,i%3===0?.077:.027,h+.05,depth)
      }
      for(let i=0;i<=rows;i++){
        const edge=i===0||i===rows,depth=edge?.182:.062
        B(bar,x,y-h/2+h*i/rows,.157-depth/2,w,edge||i===rows/2?.076:.028,depth)
      }
    }

    function buildBay(s,i){
      const x=bayAxis(s,i)
      if(i===4&&s<0){
        for(const a of [-1,1])B(granite,x+a*(mouth+.09),head/2,.14,.18,head,.28)
        B(granite,x,head+.09,.2,2.25,.18,.4)
      }else if(i===4){
        B(iron,x,1.27,.1,1.66,2.54,.12)
        for(let a of [-1,1]){
          B(granite,x+a*.91,1.3,.16,.19,2.6,.24)
          for(let y of [.68,1.85])B(0x393631,x+a*.39,y,.17,.67,1,.05)
        }
        B(granite,x,2.66,.19,2.25,.18,.41)
      }else sash(x,1.78,1.61,1.09,3,0xaaa79c)
      B(cut,x,3.98,.065,1.94,1.45,.14)
      B(granite,x,4.26,.152,1.94,.18,.17)
      orb(cut,cx+x,4.24,z+side*.18,.37,.24,.085)
      for(let a of [-1,1])B(cut,x+a*.945,6.45,.088,.19,3.25,.19)
      B(cut,x,8.1,.087,2.08,.24,.19)
      B(granite,x,8.03,.14,.42,.33,.15)
      B(mould,x,4.65,.15,2.25,.14,.35)
      B(cut,x,4.73,.19,2.32,.105,.36)
      sash(x,6.36,1.66,3.05,8,chalk)
    }
  }
}

function slab(points,steps=1){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return new T.ExtrudeGeometry(shape,{depth:1,steps,bevelEnabled:false})
}

const arc=(a,b,n,R)=>Array.from({length:n+1},(_,i)=>{
  let t=a+(b-a)*i/n
  return [R*Math.cos(t),R*Math.sin(t)]
})

function facesOpening(x,y,n,i){
  return !n.getZ(i)&&x*n.getX(i)+y*n.getY(i)<-2
}

// The low links have shallow segmental heads, not gables. The intrados
// overlaps the top rail at the shoulders of each casement.
function segmentalHood(){
  const curve=Array.from({length:9},(_,i)=>{
    const t=(i-4)/4
    return [1.18*t,.015-.14*t*t]
  })
  return slab([...curve,...curve.map(([u,y])=>[u,y+.26]).reverse()])
}

// Ridebanen side of the west gallery. Only the strip between the palace
// corner and the loggia back wall is exposed below the coping.
function buildWestGallery({box,obj,iron},{mould,granite,stones,panes,chalk,sandstone,maskKey},ash,pale,hood){
  for(let i=0;i<20;i++)box(ash[i%4],-60.25,.32+i*.64,41.015,11.46,.616,.05)
  for(const [y,h,d,m] of [[12.8,.14,.56,mould],[13.07,.42,.48,pale],
      [13.35,.13,.61,granite],[13.88,.96,.46,stones[7]],[14.43,.14,.6,iron]])
    box(m,-60.26,y,40.79,11.48,h,d)
  // Six lights high below, five above. Paired white sashes, cross rail,
  // sandstone apron and a small key centred on each head.
  for(const x of [-56.5,-60.25,-64]){
    box(mould,x,1.38,41.07,2.06,1.31,.1)
    box(panes[2],x,1.38,41.13,1.84,1.09,.07)
    for(let i=-2;i<=2;i++)box(chalk,x+i*.45,1.38,41.18,.055,1.1,.07)
    for(let i=-1;i<=1;i++)box(chalk,x,1.38+i*.52,41.19,1.86,.055,.07)
    box(sandstone,x,.73,41.14,2.2,.15,.36)
  }
  for(const x of [-56.5,-60.25,-64])for(const [lo,rows] of [[4.23,6],[9.33,5]])
    upperWindow(x,lo,rows)

  function upperWindow(x,lo,rows){
    const h=rows*.49,y=lo+h/2,top=lo+h
    box(iron,x,y,41.065,2,h+.12,.07)
    box(panes[rows%4],x,y,41.11,1.9,h,.05)
    for(const a of [-1,1])box(sandstone,x+a*1.065,y,41.14,.24,h+.18,.26)
    for(let i=-2;i<=2;i++)box(chalk,x+i*.46,y,41.165,i%2?.04:.095,h,.08)
    for(let i=0;i<=rows;i++)
      box(chalk,x,lo+i*.49,41.17,1.92,i===rows-2||!i||i===rows?.1:.04,.08)
    box(sandstone,x,lo-.24,41.13,2.32,.36,.25)
    box(sandstone,x,lo-.11,41.22,2.55,.16,.46)
    if(rows===5)obj(hood,sandstone,x,top,41.02,1,1,.28)
    else box(sandstone,x,top+.13,41.16,2.36,.25,.28)
    obj(maskKey,sandstone,x,top+.15,41.28,.37,.36,.17)
  }
}

function fanJoint(index,angle){
  const n=Math.min(index,15-index),s=index<8?1:-1
  if(n>5)return [[3.48/Math.tan(angle),3.48]]
  const y=n*.6+(angle-index*P/15)*s*2.7
  if(!n)return [[s*3.78,y]]
  return [[y/Math.tan(angle),y],[s*3.78,y]]
}

// F-rig24: irregular dark runoff below the metal cap, strongest at
// the joints. Unwrap the nineteen blocks as one continuous elevation.
function arcadeParapet({paint,obj}){
  const rain=archiveRandom(4125)
  const map=paint(1900,64,c=>{
    const bed=c.createLinearGradient(0,0,0,64)
    bed.addColorStop(0,'#5d574d');bed.addColorStop(.24,'#aaa291')
    bed.addColorStop(.84,'#cbc3b4');bed.addColorStop(1,'#898274')
    c.fillStyle=bed;c.fillRect(0,0,1900,64)
    for(let i=0;i<1300;i++){
      const x=i<20?i*100:rain()*1900
      const w=i<20?7:1+rain()*12,h=12+rain()*72
      const run=c.createLinearGradient(0,0,0,h)
      run.addColorStop(0,i<20?'#282421dd':'#322f2959')
      run.addColorStop(1,'#433c3100')
      c.fillStyle=run;c.fillRect(x-w/2,0,w,h)
    }
  })
  map.anisotropy=8
  const blocks=Array.from({length:19},(_,j)=>{
    const g=new T.BoxGeometry(2.036,.61,9.14).translate(2.08*(j-9),0,0)
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/39.52,.5+p.getY(i)/.61)
    return g
  })
  obj(mergeGeometries(blocks),new T.MeshStandardMaterial({map,roughness:.96}),77.405,13.97,32.15,1,1,1)
}

// Shaded arrises make the horizontal beds legible beyond the distance
// where the narrow gap between adjacent blocks falls below one pixel.
function dressedCourse(){
  const g=new T.BoxGeometry(1,1,1,1,4,1)
  return finishSurface(g,(x,y,z,n,uv,i)=>{
    const edge=y===.5?.7:y===-.5?.87:1
    const k=n.getY(i)<0?.48:n.getX(i)?.65*edge:edge
    return new T.Color(k,k,k)
  })
}

// Rigsdagsgården: five vaulted bays, facing north into the court.
function buildArcade(geometry,facades,block){
  const {tex,obj,box,shadow,iron,stone,green}=geometry
  const {limewash,mould,panes,chalk,granite}=facades
  // OSM 381626322: court to street, between the mapped outer walks.
  // Keep the five existing openings full size; take up the pitch in the piers.
  const r=2.24, spring=7, pitch=7.6, depth=8.8, midZ=32.15
  const lime=0xeae6dc, joint=0x999588, pale=0xf5f2e9, base=0x5e443b
  const ash=[0xd6ccba,0xd1c6b5,0xd9cfbf,0xccc2b1].map((c,i)=>
    new T.MeshStandardMaterial({color:c,map:tex('ash'+i)}))
  const red=[0x805a4d,0x875e4e,0x715144,0x916e5d].map(color=>limewash(color,.94))
  // F-rig24: short jointed returns frame a smoother, shaded barrel.
  const shoe=.34,belt=2.19,half=.055,jambHeight=spring-belt-half
  const returnDepth=.3,projection=.012
  const vault=slab([[-3.8,0],...arc(P,0,40,r),[3.8,0],[3.8,3.5],[-3.8,3.5]],4)
  const jamb=new T.BoxGeometry(1,1,1,1,8,4)
  // F-rig24 and Christiansborg Slot Copenhagen 2014 01: pale dressed
  // courses turn a short way into each mouth above the red plinth.
  const dressedDepth=.0825+returnDepth
  // Smooth, very pale horizontal courses, including the returns. Reserve
  // the darker, granular ashlar for the west gallery.
  const dressings=[0xf2efe6,0xeeeae1]
  const courseBlock=dressedCourse(),course=dressings.map(color=>
    new T.MeshStandardMaterial({color,vertexColors:true,roughness:.94}))
  const lining=limewash(0xbab2a6,.95,true)
  const streetVault=limewash(0x908477,.95,true) // S9: shaded barrel above the street lamp
  finishLining()
  // F-rig24: the lower fan joints turn horizontal before reaching
  // the pier axes. The central joint pair runs up to the sill key.
  const blockDepth=j=>j===7?.155:.1
  const voussoirs=Array.from({length:15},(_,j)=>{
    const a=j*P/15+.007,b=(j+1)*P/15-.007
    const pts=[...arc(a,b,4,r-projection),...fanJoint(j+1,b)]
    if(j===5||j===9)pts.push([j===5?3.78:-3.78,3.48])
    pts.push(...fanJoint(j,a).reverse())
    const block=slab(pts),{position:p,normal:n,uv}=block.attributes
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      if(facesOpening(x,y,n,i)){
        const length=(r-projection)*Math.atan2(x,y)
        uv.setXY(i,length,p.getZ(i)*(returnDepth+blockDepth(j)))
      }
    }
    return finishSurface(block,(x,y,z,n,uv,i)=>{
      const k=n.getZ(i)?1:facesOpening(x,y,n,i)?.62:.47
      return new T.Color(k,k,k)
    })
  })
  const lip=slab([...arc(0,P,48,r-.025),...arc(P,0,48,r+.09)])
  const hood=segmentalHood()

  buildWestGallery(geometry,facades,ash,pale,hood)
  for(let i=0;i<5;i++){
    const x=61.9+i*pitch
    obj(vault,i===4?streetVault:lining,x,spring,27.75,1,1,depth)
    box(joint,x,11.86,midZ,pitch,2.72,depth)
    for(const s of [-1,1])buildJamb(x,i,s)
    for(const s of [-1,1])buildBayFace(x,i,s)
  }
  buildCourtGallery(geometry,facades,block,red)
  for(const [y,h,d,m] of [[13.25,.16,2.22,granite],[13.41,.2,2.43,pale],
    [13.56,.12,2.61,mould],[13.95,.68,2.14,stone],[14.34,.13,2.42,green],
    [14.44,.09,2.49,iron]])box(m,77.405,y,midZ,39.61,h,d+6.94)
  arcadeParapet(geometry)

  function bed(k,x,y,z,w,h,d){
    obj(courseBlock,course[k%2],x,y,z,w,h,d)
  }

  // Unroll each jamb from the spring along the same limewash as the arch.
  // The string course shades the foot; faint ochre patches rise above it.
  function liningColor(drop,across){
    const shade=.69+.58*Math.abs(across)
    const foot=Math.exp(4*(drop-jambHeight))
    const wash=Math.sin(drop*4)*Math.cos(drop*2-across*8)
    const k=shade*(1+.095*wash+.1*drop/jambHeight-.29*foot)
    return new T.Color(k,k*(1-.025*foot),k*(1-.08*foot))
  }

  function finishLining(){
    finishSurface(jamb,(x,y,z,n,uv,i)=>{
      const drop=(.5-y)*jambHeight
      if(n.getX(i))uv.setXY(i,-n.getX(i)*(r*P/2+drop),depth*(z+.5))
      return n.getZ(i)<0?new T.Color(.26,.24,.21):liningColor(drop,z)
    })
    finishSurface(vault,(x,y,z,n,uv,i)=>{
      if(facesOpening(x,y,n,i)){
        n.setXYZ(i,-x/r,-y/r,0)
        uv.setXY(i,r*Math.atan2(x,y),depth*z)
      }
      return n.getZ(i)<0?new T.Color(.26,.24,.21):liningColor(0,z-.5)
    })
  }

  function endWidth(i,s){
    if(i===0&&s<0)return .5
    return i===4&&s>0?1.11:0
  }

  function buildJamb(x,i,s){
    const w=3.8-r+endWidth(i,s),u=x+s*(r+w/2)
    const center=u-s*projection/2
    // Leave the common walk beneath the spring. Keep dressed projections
    // on the two exterior faces only, flush on the inside of each return.
    const pier=i+(s>0?1:0)
    if(pier>=2&&pier<=4){
      core(27.75,crossFront,-1)
      core(crossBack,36.55,1)
    }else core(27.75,36.55,0)

    function core(a,b,face){
      const length=b-a,z=(a+b)/2
      const courseZ=d=>z+face*d/2
      const runDepth=d=>length+(face?d:2*d)
      obj(jamb,lining,u,spring-jambHeight/2,z,w,jambHeight,length)
      box(base,u,(shoe+belt-half)/2,courseZ(.135),w,belt-half-shoe,runDepth(.135))
      for(let k=0;k<4;k++){
        const count=length<1?1:Math.ceil(length/.95)+k%2,run=runDepth(.15)/count
        for(let j=0;j<count;j++){
          const v=courseZ(.15)+(j-(count-1)/2)*run
          box(red[(k*3+i+s+j+4)%4],center,(k+.5)*.55,v,w+projection,.529,run-.012)
        }
      }
      box(mould,u-s*projection,belt,courseZ(.205),w+2*projection,2*half,runDepth(.205))
      box(red[2],u-s*projection,shoe/2,courseZ(.22),w+2*projection,shoe,runDepth(.22))
      shadow(u,z,w+2,length+2.64)
    }
    for(let k=0;k<8;k++)for(const face of [-1,1]){
      if(face>0&&(i===2||i===3))continue // recess and solid wicket wall
      const z=midZ+face*(depth+.165-dressedDepth)/2
      bed(k,center,2.5+k*.6,z,w+projection,.562,dressedDepth)
    }
  }

  function buildBayArch(B,i,x,z,s){
    for(let j=0;j<15;j++){
      const d=blockDepth(j)
      obj(voussoirs[j],course[Math.min(j,14-j)%2],x,spring,z+(s<0?-d:-returnDepth),1,1,d+returnDepth)
    }
    if(s>0&&i!==4)obj(lip,pale,x,spring,z,1,1,.165)
    else{
      B(pale,0,10.53,.125,1.04,.24,.31)
      geometry.orb(pale,x,10.43,z+s*.15,.32,.23,.115)
      if(s>0)B(lime,0,10.81,.131,1.93,.44,.28)
    }
  }

  function buildBayFace(x,i,s){
    if(i===3&&s>0)return wicketWall()
    const z=midZ+s*depth/2
    const B=(m,u,y,v,w,h,d)=>box(m,x+u,y,z+s*v,w,h,d)
    buildBayArch(B,i,x,z,s)
    for(let k=0;k<5;k++){
      const y=10.77+k*.54
      if(k===0||k===4)bed(k,x,y,z+s*.045,pitch,.522,.11)
      else for(const a of [-1,1])bed(k,x+2.33*a,y,z+s*.045,2.94,.522,.11)
    }
    buildCasement(B,i,x,z,s)
  }

  // Tøjhusgade 04: the road is the only tall opening on this side.
  // Continue the beds out from its fan to the stable and archive corners.
  function wicketWall(){
    // The front of this backing is also the shadowed end of the vault.
    box(0x75695c,84.7,6.9,36.095,4.48,7.2,.91)
    for(let k=1;k<13;k++)
      bed(k,84.7,2.5+k*.6,36.595,pitch,.579,.11)
    bed(1,84.7,10.24,36.595,pitch,.459,.11)
    for(const [x,w,u] of [[84.7,pitch,85.35],[96.655,1.11,96.635]]){
      for(let k=0;k<5;k++)
        bed(k,x,10.77+k*.54,36.595,w,.522,.11)
      box(joint,u,11.8,36.662,.79,1.26,.07)
      box(panes[2],u,11.8,36.702,.62,1.12,.04)
      for(const a of [-1,1])box(lime,u+a*.342,11.8,36.719,.065,1.19,.085)
      for(let j=-1;j<=1;j++)box(chalk,u,11.8+j*.537,36.725,.66,.05,.063)
      box(mould,u,11.205,36.735,.84,.081,.19)
    }
  }

  function buildCasement(B,i,x,z,s){
    // F-rig24: the visible glass is about two fifths of the opening
    // below. Keep the thin sill wider than the cheeks and key.
    B(iron,0,11.8,.048,1.79,1.22,.11)
    B(panes[(i+2)%4],0,11.8,.108,1.71,1.12,.045)
    for(const a of [-1,1]){
      B(lime,a*.94,11.8,.146,.2,1.41,.29)
      B(pale,a*1.043,11.8,.25,.055,1.43,.13)
    }
    for(let j=-2;j<=2;j++)B(chalk,j*.407,11.8,.164,j%2?.031:.078,1.12,.09)
    for(let j=0;j<4;j++)B(chalk,0,11.266+j*.356,.17,1.7,j%3?.034:.076,.1)
    B(lime,0,11.105,.09,2.07,.23,.22)
    B(joint,0,11.085,.17,2.27,.086,.4)
    B(pale,0,11.16,.21,2.44,.102,.51)
    B(lime,0,12.487,.09,2.07,.194,.22)
    obj(hood,pale,x,12.42,z+(s<0?-.36:0),.94,1,.36)
  }
}
