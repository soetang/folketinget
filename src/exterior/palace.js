import {galleryStart,galleryEnd} from './west-return.js'
import {westLink,footway} from './palace-links.js'
import {outerW,outerE,innerW,innerE,courtZ,towerHalf,entryZ,royalZ,range,frontage} from './palace-plan.js'
import {palaceGlazing} from './palace-glazing.js'
import {eastEntry,eastSteps} from './east-entry.js'
import {passageReturn} from '../city/palace-walk.js'
import {westAxis} from '../city/west-approach.js'
import {innerDronningeporten} from './dronningeporten.js'
import {folketingDoor} from './transoms.js'
import * as T from 'three'
import {prinsWall} from './prins-wall.js'
import {vaultFinishes} from './vaults.js'

const P=Math.PI

// Only the selected, axis-aligned stone boxes use this projection. Keep
// instancing and use the standard single texture sample and mip chain.
function dressedBox(map,color){
  const m=new T.MeshStandardMaterial({map,color,roughness:.92})
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #if defined(USE_INSTANCING) && defined(USE_MAP)
        vec3 stonePoint=(instanceMatrix*vec4(position,1.)).xyz;
        vec2 st=abs(normal.x)>.5 ? stonePoint.zy : stonePoint.xy;
        if(abs(normal.y)>.5) st=stonePoint.xz;
        vMapUv=(mapTransform*vec3(st,1.)).xy;
      #endif
    `)
  }
  return m
}

// P-03/04/05: carry the weathering across bed joints, keeping the widest
// mineral range in the rough footing. Equalise the four ashlar map grounds
// (surfaces.js) before varying the tint, so the cut itself doesn't flash.
function coursedStone(maps){
  function palette(colors){
    const materials=colors.map((color,i)=>{
      const map=maps[i%4],ground=[225,205,216,212][i%4]
      const tint=new T.Color(color).multiplyScalar((214/ground)**2.2)
      return new T.MeshStandardMaterial({color:tint,map,roughness:.91})
    })
    return (u,y,grain)=>{
      const patch=.17*Math.sin(.82*u+.37*y)+.12*Math.sin(.43*u-1.23*y)
      const tone=.5+patch+.54*(grain-.5)
      const index=Math.floor(tone*materials.length)
      return materials[Math.max(0,Math.min(index,materials.length-1))]
    }
  }
  return {
    split:palette([0x777572,0x897f79,0x8e8b87,0x998e84,0x9e9992,0xb0a596]),
    dressed:palette([0xa19e9a,0xaaa39c,0xaba9a4,0xb1aba3]),
    shaft:palette([0x787573,0x837c75,0x89857e,0x94897f,0x98938b])
  }
}

// Local +Z points out of the wall. The exposed arris catches light while
// the jamb falls into shade towards the sash, deeper beneath a projection.
function stoneReturns(cube){
  const shape=cube.clone(),{position,normal}=shape.attributes,colors=[]
  for(let i=0;i<position.count;i++){
    const front=position.getZ(i)>0
    const light=normal.getY(i)<0?(front?.72:.16):(front?1:.24)
    colors.push(light,light,light)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const shaded=new Map()
  return put=>(m,u,y,v,w,h,d,...args)=>{
    if(!m.isMaterial)return put(cube,m,u,y,v,w,h,d,...args) // plain painted eaves
    if(!shaded.has(m)){
      const trim=m.clone()
      trim.vertexColors=true
      shaded.set(m,trim)
    }
    // Each ash map includes the bevel of one block. Divide the plinth
    // before clipping it to the passage mouths, including rotated returns.
    const n=y===.275||y===.61?Math.max(1,Math.round(w/1.1)):1
    const width=w/n
    for(let i=0;i<n;i++)
      put(shape,shaded.get(m),u+(i-(n-1)/2)*width,y,v,width,h,d,...args)
  }
}

function facadeFinishes(geometry){
  const {tex,paint,sky,outdoorRingLevel,texturedTriangles}=geometry
  const rockPalette=[0xaaa59e,0x948b84,0x878887,0x93857f,0xb5aa9a,0x7d7a75,0x99928a,0x827d77,0xaba8a3,0xa6a39f,0xb0aca6,0xaaa49e,0x928982,0xa5988c,0x807d7a,0x9c958c]
  const ashMaps=[0,1,2,3].map(i=>tex('ash'+i))
  // The ash maps include the bevel of ONE stone. For long returns, cut a
  // separate sheet in metres, with weathering continuous across bed joints.
  function dressedSheet(rows,cols,course,finish){
    const plinth=finish==='plinth',bank=finish==='bank'
    const w=384,h=rows*32
    let seed=38471
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647)-.5
    const noise=Float32Array.from({length:128*128},rnd)
    function field(x,y){
      const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
      function line(j){
        const k=(j&127)*128
        return noise[k+(u&127)]*(1-a)+noise[k+((u+1)&127)]*a
      }
      return line(v)*(1-b)+line(v+1)*b
    }
    const map=paint(w,h,c=>{
      const im=c.createImageData(w,h),p=im.data
      for(let j=0;j<rows;j++){
        const offset=(j%2)*.5+.18*rnd()
        const tone=Array.from({length:cols},()=>rnd()*(bank?38:14))
        for(let y=0;y<32;y++)for(let x=0;x<w;x++){
          const v=32*j+y,i=4*((h-1-v)*w+x)
          const fine=field(x/4,v/4),cloud=field(x/23,v/17)
          const rain=field(x/8+fine*.55,v/57)
          const u=(x+.5+fine)*cols/w+offset+1
          const joint=Math.min(Math.abs(u-Math.round(u))*w/cols,y+.5,31.5-y)+rnd()*.45
          const edge=Math.max(0,1-joint/1.25)
          let f=12*fine+17*cloud+9*rain+22*rnd()
          if(plinth){
            // Runoff from the bronze cap; wider wet patches at the seat.
            const top=Math.max(0,1-(h-v)/36),foot=Math.max(0,1-v/23)
            f+=222+22*cloud-93*(top*Math.max(0,.52+1.6*rain+cloud)+foot*Math.max(0,.58+cloud+fine*.45))
          }else{
            f+=222+tone[Math.floor(u)%cols]-edge*(bank?66:34)
            if(bank){
              // The adjacent quay's wet course starts at y=-1.595 m.
              const level=-2.2+(v+.5)*course/32
              f+=34*cloud+21*fine-104*Math.max(0,Math.min(1,(-1.55-level+.055*fine)*9))
            }else if(finish==='flank'){
              const rim=Math.max(0,1-Math.min(v,h-v)/64)
              f-=46*rim*Math.max(0,.46+rain+cloud)
            }
          }
          p[i]=f+6*cloud;p[i+1]=f;p[i+2]=f-7*cloud;p[i+3]=255
        }
      }
      c.putImageData(im,0,0)
    })
    map.wrapS=T.RepeatWrapping
    map.anisotropy=4
    map.repeat.set(1/(cols*course*2),1/(rows*course))
    map.offset.y=(bank?2.2:plinth?-.95:0)*map.repeat.y
    return map
  }
  const vaults=vaultFinishes(geometry,dressedSheet,dressedBox)
  const stones=rockPalette.map((c,i)=>{
    let m=new T.MeshStandardMaterial({map:ashMaps[i%4],color:c,roughness:.89})
    return m
  })
  const granite=stones[0],sandstone=stones[4],mould=stones[7],chalk=0xefe9de
  const panes=[0x343b43,0x454947,0x262a30,0x656359].map(c=>new T.MeshStandardMaterial({color:c,envMap:sky,envMapIntensity:.91,metalness:.46,roughness:.17}))
  const scroll=new T.TorusGeometry(.13,.027,6,14),archRing=new T.TorusGeometry(1,.049,7,30,Math.PI)
  outdoorRingLevel(scroll,10)
  outdoorRingLevel(archRing,16)
  // Continuous relief, with vertex shading in the undercuts. One instance per keystone.
  const maskStone=new T.MeshStandardMaterial({map:ashMaps[0],color:0xbcbab6,vertexColors:true,roughness:.94})
  function carveMask(style,nx,ny){
    const pos=[],uv=[],rgb=[],idx=[]
    const bell=a=>Math.exp(-a*a)
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx*2-1,y=j/ny*2-1
      const width=.88-.28*bell((y+1)/.4)-.21*bell((y-1)/.22)
      const x=Math.abs(u)*width
      const g=(a,b,w,h)=>bell((x-a)/w)*bell((y-b)/h)
      const brow=.32+.105*bell((x-.34)/.21)+(style-1)*(.31-x)*.24
      const socket=g(.327,.167,.216,.145),eye=g(.322,.15,.123,.074)
      const pupil=g(.322,.137,.044,.052),lid=g(.32,.213-1.6*(x-.32)**2,.16,.031)
      const nostril=g(.128,-.116,.046,.039),lip=-.365-.055*bell((x-.235)/.12)
      const mouth=g(0,lip,.232,.033)
      const lock=Math.cos((x+.048*Math.sin(y*12+style+x*4))*(24+style*5))
      const beard=bell((y+.73)/.34)*bell(x/.56)
      const hair=bell((x-.66)/.175)*bell((y-.18)/.57)+g(.25,.79,.51,.16)
      const fold=bell((x-.22+.55*(y+.17))/.045)*bell((y+.24)/.16)
      let d=.18*bell(x/.66)*bell(y/.87)+.051*g(0,.54,.48,.28)
      d+=.077*g(.31,brow,.32,.084)-.071*socket+.062*eye-.022*pupil+.026*lid
      d+=.049*g(.43,-.061,.158,.15)-.024*fold
      d+=.113*g(0,.09,.102,.32)+.121*g(0,-.071,.127,.106)+.062*g(.134,-.092,.082,.068)-.045*nostril
      d+=.05*g(0,-.29,.29,.19)+.05*g(.105,lip+.067,.14,.054)+.068*g(0,lip-.072,.208,.054)-.048*mouth
      d+=.08*g(0,-.627,.25,.147)+beard*(.078+.026*lock)
      d+=hair*(.068+.029*Math.cos(23*y+9*x+style))+.035*g(.33,-.29-.13*bell((x-.39)/.14),.17,.076)
      const fade=Math.min(1,(1-Math.abs(u))*5,(1-Math.abs(y))*6)
      const shade=Math.max(.16,.76+.24*fade-.43*socket+.36*eye-.47*pupil-.55*nostril-.56*mouth-.23*fold+.12*beard*lock)
      pos.push(.46*u*width,.46*y,fade*d-.048*y-.065)
      uv.push(.5+.43*u,.5+.43*y)
      rgb.push(shade,shade,shade)
      if(i&&j){
        const k=j*(nx+1)+i
        idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
      }
    }
    return texturedTriangles(pos,uv,idx,rgb)
  }
  const masks=[0,1,2].map(style=>carveMask(style,40,44))
  const distantMasks=[0,1,2].map(style=>carveMask(style,24,28))
  const maskKey=new T.BoxGeometry()
  const keyPos=maskKey.attributes.position
  for(let i=0;i<keyPos.count;i++)if(keyPos.getY(i)<0)keyPos.setX(i,keyPos.getX(i)*.78)
  maskKey.computeVertexNormals()
  // Rough-cut granite: a chipped rim around a slightly proud split face.
  const splitStone=(()=>{
    const p=[],uv=[]
    const rim=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
    const back=rim.map(([u,v])=>[u,v,-.5]),edge=rim.map(([u,v])=>[u,v,.42])
    const front=rim.map(([u,v],i)=>[u*[.94,.97,.935,.96][i],v*[.94,.9,.95,.89][i],.48+.012*i])
    function tri(a,b,c,side){
      for(const [u,v,z] of [a,b,c]){
        p.push(u,v,z)
        // Cut the returns from inside the painted bevel. Only the lip
        // and split face use the full front projection.
        if(side===0||side===2)uv.push(.5+u,.5+.87*(z+.04))
        else if(side===1||side===3)uv.push(.5+.70*(z+.04),.5+v)
        else uv.push(.5+u,.5+v)
      }
    }
    for(let i=0;i<4;i++){
      const k=(i+1)%4
      tri(back[i],back[k],edge[k],i);tri(back[i],edge[k],edge[i],i)
      tri(edge[i],edge[k],front[k]);tri(edge[i],front[k],front[i])
      tri(front[i],front[k],[.07,-.04,.526])
    }
    return texturedTriangles(p,uv)
  })()

  const glazing=palaceGlazing(geometry)
  return {courses:coursedStone(ashMaps),returns:stoneReturns(geometry.cube),ashMaps,dressedSheet,dressedBox,...vaults,stones,granite,sandstone,mould,
      chalk,panes,scroll,archRing,maskStone,masks,distantMasks,maskKey,splitStone,glazing,bayGlass:glazing.bayGlass}
}

function facesCourt(x,z,t){
  return ((x===innerW||x===innerE)&&t===-Math.sign(x)*P/2)||(z===courtZ&&t===0)
}
function westReturn(x,z,t){
  if(x!==outerW||t!==-P/2)return
  if(z>=galleryStart&&z<=galleryEnd)return 'gallery'
  if(z>=westLink.front&&z<=westLink.rear)return 'link'
}
function bayRows(x,z,t,grand,courtyard,lower){
  // The courtyard ranges have straight lintels and low cellar lights.
  const rows=[[2.1,5.6,courtyard?1.77:2.14,!courtyard],[9.1,14.7,2.16,grand&&!courtyard],
              [16.1,17.5,1.58,false],[19.6,23.1,2.04,false]]
  if(lower)return rows.slice(lower.portal?3:2)
  if(westReturn(x,z,t))return rows.slice(2)
  return rows
}
function layBayWall(course,w,rows,lower){
  // Keep the headers and sills on course boundaries.
  const spans=lower?[[14,25.2,16]]:[[0,2.1,5],[2.1,5.6,8],[5.6,7.7,5],[7.7,25.2,25]]
  const mid=lower?lower.mid:0,left=mid-w/2,right=mid+w/2
  for(const [base,end,n] of spans){
    let bottom=base
    for(let j=0;j<n;j++){
      const top=base+(end-base)*(j+1)/n+(end<=7.7&&j<n-1?.036*Math.sin(5*base+j*2.7):0)
      const y=(bottom+top)/2,h=top-bottom,at=rows.find(([lo,hi])=>y>=lo&&y<hi)
      if(at){const v=at[2]/2+.16;course(left,-v,y,h,j);course(v,right,y,h,j)}
      else course(left,right,y,h,j)
      bottom=top
    }
  }
}

function endRows(grand,low){
  // Sill, crown, width, pane rows, rise. The three fans take the place
  // of the separate lights over the two rectangular end windows.
  const rows=[[2.1,5.52,grand?2.04:1.68,8,.35]]
  if(grand)rows.push([9.1,14.9,2.16,10,1.08])
  else rows.push([9.1,low?12.63:13,1.68,8,0],[low?15:15.85,low?16.15:17.15,1.54,3,0])
  rows.push([low?18.4:19.45,low?21:22.35,1.68,6,0])
  return rows
}

const axes=(a,b,n)=>Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n)
// Preserve the inner Dronningeporten axis; the surveyed street mouth is offset.
// The Folketing entrance opposite has its own axis and bay spacing.
const royalAxes=[...axes(courtZ,westAxis-2.5,6),westAxis,...axes(westAxis+2.5,range(-1).start,6)]
const parliamentAxes=[...axes(courtZ,-21,6),eastEntry.axis,...axes(-16,range(1).start,5)]
const courtAxes=k=>k<0?royalAxes:parliamentAxes
function courtHoodAt(x,z){
  if(x===innerW)return Math.abs(royalAxes.indexOf(z)-6)<=3
  return Math.abs(z+18.5)<=15
}
function balconyPosts(k){
  if(k>0)return [-35,-21-2*29/6,-21-29/6,-21.75,-15.25,-11,-6,-1.5]
  // The middle pair flanks the projecting balcony over the passage.
  return [-38.5,-34.667,-30.833,westAxis-3.25,westAxis+3.25,-16.833,-11.667,-6.5]
}

export function buildPalace(geometry,{out}){
const {batch,rand,cube,sphere,shapes,obj,box,orb,cyl,texturedTriangles,paint,iron,dark,stone}=geometry
const finishes=facadeFinishes(geometry)
// Collect the projecting bases before Kongeporten starts the outdoor obstacle list.
const footprints=[]
const {stones,granite,sandstone,mould,panes,scroll,archRing,maskStone,masks,maskKey,splitStone,bayGlass,courses,returns}=finishes
const {glaze,submit,profile,paint:chalk}=finishes.glazing

function bayPane(lo,z,round){
  const k=Math.floor(rand()*4) // one draw per opening, including cellar lights
  // More sky in the low sashes facing the open square than in the court.
  if(z===-78.5&&lo===2.1)return bayGlass[1+k%2]
  if(z>42&&lo===9.1){
    if(!round)return bayGlass[3]
    return k<2?bayGlass[4]:bayGlass[k-2]
  }
  return ordinaryPane(lo,k)
}
function ordinaryPane(lo,k){
  if(lo<2)return bayGlass[0]
  return bayGlass[k===3?(lo<8?0:1):k]
}
// Indre Slotsgård: the arch is a stone pediment above a square-headed
// sash. The two short horizontal shoulders carry the curved cornice.
const courtHood=(()=>{
  const a=new T.Shape()
  a.moveTo(-1.62,0);a.lineTo(-1.62,.21)
  a.absellipse(0,.21,1.08,.72,P,0,true)
  a.lineTo(1.62,.21);a.lineTo(1.62,0);a.lineTo(.9,0)
  a.absellipse(0,0,.9,.72,0,P,false)
  a.lineTo(-1.62,0)
  return new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false,curveSegments:12})
})()
const courtField=new T.CylinderGeometry(1,1,1,24,1,false,-P/2,P).rotateX(-P/2)
// Split-faced footing below the belt, finer ashlar above it.
const footingStone={
  shape:splitStone,pitch:.72,joint:.012,bed:.014,
  depth:()=>.382+rand()*.11,
  material:courses.split
}
const wallStone={
  shape:cube,pitch:1.53,joint:.009,bed:.01,
  depth:()=>.418+rand()*.017,
  material:courses.dressed
}
function stoneCourse(put,footingTop,origin){
  return function course(a,b,y,h,level){
    if(b-a<.02)return
    const stone=y<footingTop?footingStone:wallStone
    const count=Math.max(1,Math.round((b-a)/stone.pitch+(level%2?.28:-.24)))
    let left=a
    for(let i=0;i<count;i++){
      // Draw the joint (except at the end), depth and shade before any passage clipping.
      const right=i===count-1?b:a+(i+1+(rand()-.5)*.49)*(b-a)/count
      const depth=stone.depth()
      const u=(left+right)/2
      put(stone.shape,stone.material(origin+u,y,rand()),u,y,depth*.5-.035,right-left-stone.joint,h-stone.bed,depth)
      left=right
    }
  }
}
function bay(x,z,w,t,grand,{door,end,lower}={}){
  const co=Math.cos(t),si=Math.sin(t)
  function place(g,m,u,y,v,l,h,d,angle=0){obj(g,m,x+u*co+v*si,y,z-u*si+v*co,l,h,d,t,0,angle)}
  const put=passageReturn(place,z,westReturn(x,z,t)==='link')
  const trim=returns(put)
  function B(m,u,y,v,l,h,d,angle=0){put(m===chalk?profile:cube,m,u,y,v,l,h,d,angle)}
  function bead(m,u,y,v,l,h,d){put(sphere,m,u,y,v,l,h,d)}
  // Cut back the bond behind the court gate after drawing each stone,
  // so the remaining bays keep their seeded joints and colours.
  function gateStone(g,m,u,y,v,l,h,d){
    if(x<0&&y-h/2<4.7){
      const cut=1.45-Math.abs(u)+l/2
      if(cut>=l)return
      if(cut>0){l-=cut;u+=Math.sign(u)*cut/2}
    }
    put(g,m,u,y,v,l,h,d)
  }
  const course=stoneCourse(door?gateStone:put,7.7,x*co-z*si)
  if(end)return endBay(x,z,w,t,grand,end,B,course)

  const courtyard=facesCourt(x,z,t)
  const rows=bayRows(x,z,t,grand,courtyard,lower)
  layBayWall(course,w,rows,lower)
  if(lower)lower.build(B,course)
  // A door replaces the lower windows, not the breaks in the stonework.
  for(const row of rows)if(!door||row[0]>=8)windowOpening(row)
  stringCourses()
  if(grand)pilaster()

  function pilaster(){
    B(stones[8],-w/2+.24,16.35,.48,.47,15.8,.37)
    for(let y of [8.78,9.12,23.58,23.94,24.21])B(granite,-w/2+.24,y,.59,.78,.26,.54)
    for(let j=0;j<4;j++)B(mould,-w/2+.08+j*.11,16.3,.679,.033,13.8,.04)
  }

  function windowOpening([lo,hi,b,round]){
    // Seven bays centred on each side entrance; the outer bays and the
    // ranges beside Kongeporten have straight cornices. Keep the stone courses.
    const principal=courtyard&&lo===9.1,hood=principal&&courtHoodAt(x,z)
    if(hood)hi-=.28
    const h=hi-lo,r=b/2,top=hi-(round?r:0),sy=(top+lo)/2
    B(0x302a27,0,(hi+lo)/2,.019,b+.34,h+.21,.06)
    const n=Math.round((top-lo)/.52)
    glaze(bayPane(lo,z,round),x,z,t,lo,top,b,n,{rise:hi-top})
    sash()
    if(round)roundHead(top,hi,r)
    else trim(granite,0,hi+.13,.34,b+.63,.24,.45)
    trim(mould,0,lo-.17,.28,b+.76,.21,.69)
    trim(granite,0,lo-.045,.32,b+.83,.123,.87)
    if(hood)courtPediment(hi)
    else if(lo===9.1)cornice(hi,b,round)
    if(lo===2.1)groundFloor(lo,hi)

    function sash(){
      for(const sign of [-1,1]){
        trim(granite,sign*(r+.125),sy,.24,.25,top-lo+.14,.51)
        B(mould,sign*(r+.22),sy,.48,.074,top-lo,.11)
        B(chalk,sign*(r-.04),sy,.185,.094,top-lo,.14)
        B(chalk,sign*r*.5,sy,.157,.032,top-lo,.084)
      }
      B(chalk,0,sy,.197,.082,top-lo,.116)
      const transom=principal?Math.round(n/2):Math.floor(n*.64)
      for(let j=0;j<=n;j++)B(chalk,0,lo+(top-lo)*j/n,.181,b,j===n||j===0||j===transom?.094:.036,.094)
    }
  }
  function roundHead(top,hi,r){
    for(let j=0;j<15;j++){
      const a=(j+.5)*P/15
      B(j===7?sandstone:granite,(r+.15)*Math.cos(a),top+(r+.15)*Math.sin(a),.31,j===7?.49:.34,(r+.17)*.205,.56,a)
      if(j%2)B(chalk,r*.5*Math.cos(a),top+r*.5*Math.sin(a),.18,r,.042,.083,a)
    }
    put(archRing,finishes.chalk,0,top,.19,r,r,r)
    for(let sign of [-1,1]){B(stones[10],sign*(r+.04),hi-.19,.18,.51,.68,.39);B(stones[10],sign*(r-.24),hi,.15,.4,.45,.34)}
  }
  function courtPediment(hi){
    // Recessed tympanum, raised cartouche and paired volutes.
    put(courtField,mould,0,hi+.25,.39,.97,.85,.3)
    B(mould,0,hi+.32,.37,2.86,.18,.45)
    put(courtHood,mould,0,hi+.38,.33,1,.91,.43)
    put(courtHood,granite,0,hi+.47,.37,1.025,.9,.47)
    bead(sandstone,0,hi+.6,.57,.32,.36,.15)
    for(const a of [-1,1]){
      put(scroll,granite,a*.42,hi+.59,.63,1.42,1.52,1.9)
      bead(mould,a*.27,hi+.82,.62,.107,.115,.09)
    }
  }
  function cornice(hi,b,round){
    for(let [y,span,d] of [[hi+.45,b+.69,.55],[hi+.66,b+.97,.77],[hi+.78,b+1.14,.91]])trim(granite,0,y,.27,span,.15,d)
    if(round){
      bead(sandstone,0,hi+.47,.62,.34,.45,.19)
      for(const a of [-1,1])put(scroll,mould,a*.45,hi+.39,.65,1.5,1.55,1)
    }
  }
  function groundFloor(lo,hi){
    if(courtyard){
      B(granite,0,hi+.27,.37,.45,.45,.42)
      for(const k of [-1,1])B(mould,k*.95,1.75,.41,.26,.36,.52)
      cellarLight()
    }else{
      const type=Math.abs(Math.round(x*3+z*5))%3
      put(maskKey,stones[9],0,hi+.18,.46,1.04,.97,.49)
      put(masks[type],maskStone,0,hi+.18,.71,1,1,1)
      for(const a of [-1,1])B(mould,a*.89,lo-.44,.34,.26,.38,.48)
    }
  }
  function cellarLight(){
    // P-06/08/09: the first bay beside each cheek has a blind head.
    if(x===innerW&&Math.abs(royalAxes.indexOf(z)-6)===1){
      B(mould,0,1.48,.5,2.1,.29,.21)
      for(let i=-1;i<=1;i++)B(stones[8+i],i*.69,1.48,.602,.682,.28,.053)
      return
    }
    B(iron,0,.81,.53,1.93,1.27,.1)
    glaze(bayGlass[0],x,z,t,.24,1.38,1.78,3,{depth:.615})
    for(const u of [-.89,-.445,0,.445,.89])B(chalk,u,.81,.637,u===0?.085:.047,1.17,.08)
    for(const y of [.23,.61,1,1.39])B(chalk,0,y,.634,1.84,.054,.072)
    const width=2.09,depth=.37
    B(granite,0,.135,.58,width,.12,depth)
    // The sill projects beyond the bars. Return its footprint with the bay.
    footprints.push([x+.58*si,z+.58*co,t?depth:width,t?width:depth])
  }
  function northCorridor(){return courtyard&&x===innerE&&z> -45&&z< -21.5}
  function stringCourses(){
    // The south gallery closes the west range up to its roof.
    const gallery=westReturn(x,z,t)==='gallery'
    const base=lower||gallery?14:door?7.7:0,mid=lower?lower.mid:0
    const corridor=northCorridor()
    for(let [y,h,d,m] of [[.275,.55,.63,mould],[.61,.12,.74,granite],[7.54,.26,.62,mould],[7.87,.4,.8,granite],[8.19,.21,1.14,mould],[8.37,.19,1.27,granite],[24.4,.32,.82,mould],[24.8,.33,1.03,granite],[25.16,.19,1.22,dark]])if(y>base){
      // At the north corridor keep the granite face in the same plane, but stop
      // its buried edge behind the plaster.
      const cut=corridor&&y===7.87 ? .12 : 0
      trim(m,mid,y,.21+cut/2,w,h,d-cut)
    }
  }
}
// The two wider margins belong to the corners, not to the window pitch.
function endFace(x,z,w,t,axes,low=false){
  const c=Math.cos(t),s=Math.sin(t),front=z>42
  function B(m,u,y,v,l,h,d){box(m,x+c*u+s*v,y,z-s*u+c*v,l,h,d,t)}
  const trim=returns((g,m,u,y,v,l,h,d)=>obj(g,m,x+c*u+s*v,y,z-s*u+c*v,l,h,d,t))
  let left=-w/2
  for(const [i,u] of axes.entries()){
    const right=i+1<axes.length?(u+axes[i+1])/2:w/2
    bay(x+c*u,z-s*u,right-left,t,front&&i>0&&i<4,{end:{low,left:left-u}})
    left=right
  }
  const cap=low?22.4:25.2
  for(const [y,h,d,m] of [[.275,.55,.63,mould],[.61,.12,.74,granite],[7.54,.26,.62,mould],
    [7.87,.4,.8,granite],[8.19,.21,1.14,mould],[8.37,.19,1.27,granite],
    [cap-.82,.32,.82,mould],[cap-.46,.36,1.03,granite],[cap-.15,.25,1.27,mould]]){
    // On the court return at z=9 the tall wall owns the exposed flank.
    const back=z===range(x).start?0:.21-d/2,face=.21+d/2
    trim(m,0,y,(back+face)/2,w,h,face-back)
  }

  pilasters()

  function pilasters(){
    // The main pilasters frame the trio as a group. The single recessed
    // bay carries just the inner corner order, facing the grille.
    const posts=front?[-13.19,-7.275,-2.425,2.425,7.275,13.19]:
      low&&t===0?[-Math.sign(x)*3.48]:Math.abs(t)===P/2?[-w/2+.75,w/2-.75]:[]
    for(const u of posts){
      const l=front?1.38:1.16
      B(stones[10],u,(8.46+cap-.87)/2,.47,l,cap-9.33,.37)
      for(const [y,h,a,d] of [[8.6,.27,.25,.58],[8.87,.28,.13,.47],[9.08,.12,.22,.52],
        [cap-1.37,.34,.15,.56],[cap-1.12,.17,.35,.69],[cap-.96,.13,.48,.8]])
        B(granite,u,y,.53,l+a,h,d)
      const X=x+c*u+s*.69,Z=z-s*u+c*.69
      obj(masks[1],maskStone,X,cap-1.98,Z,1.08,1.15,1,t)
      for(const [v,r] of [[2.74,.32],[3.23,.235],[3.61,.13]])
        orb(mould,X,cap-v,Z,r,r*1.15,.18,t)
    }
  }
}

function endBay(x,z,w,t,grand,{low,left},B,course){
  const c=Math.cos(t),s=Math.sin(t)
  function put(g,m,u,y,v,l,h,d){obj(g,m,x+c*u+s*v,y,z-s*u+c*v,l,h,d,t)}
  let bottom=0,level=0
  const trim=returns(put)
  function stonesTo(end,r=0){
    const n=Math.max(1,Math.round((end-bottom)/(end<=7.7?.46:1.05)))
    const h=(end-bottom)/n
    for(let j=0;j<n;j++,level++){
      const y=bottom+(j+.5)*h
      if(r){
        course(left,-r-.16,y,h,level)
        course(r+.16,left+w,y,h,level)
      }else course(left,left+w,y,h,level)
    }
    bottom=end
  }
  for(const row of endRows(grand,low)){
    const [lo,hi,b]=row
    if(lo===9.1)stonesTo(7.7)
    stonesTo(lo)
    stonesTo(hi,b/2)
    windowOpening(row)
  }
  stonesTo(low?22.35:25)

  function windowOpening([lo,hi,b,n,rise]){
    const r=b/2,top=hi-rise,h=top-lo,y=lo+h/2,fan=grand&&lo===9.1
    B(0x302a27,0,(lo+hi)/2,.019,b+.34,hi-lo+.18,.06)
    const half=endLights()
    function endLights(){
      const columns=grand&&lo<15?6:4
      const head=fan?{columns,rise}:{columns,extension:rise}
      glaze(bayPane(lo,z,fan),x,z,t,lo,top,b,n,head)
      return columns/2
    }
    for(const a of [-1,1]){
      trim(granite,a*(r+.125),y,.24,.25,h+.1,.51)
      B(mould,a*(r+.22),y,.48,.074,h,.11)
      B(chalk,a*(r-.04),y,.185,.094,h,.14)
    }
    mullions()
    transoms()
    if(rise)archedHead()
    else{
      trim(granite,0,hi+.13,.34,b+.63,.24,.45)
      if(lo===9.1)for(const [v,l,d] of [[.38,2.55,.58],[.59,2.8,.77],[.72,3,.91]])
        trim(granite,0,hi+v,.27,l,.15,d)
    }
    trim(mould,0,lo-.17,.28,b+.76,.21,.6)
    trim(granite,0,lo-.045,.32,b+.83,.123,.68)
    if(lo===2.1||lo>18)for(const a of [-1,1])B(mould,a*(r+.12),lo-.38,.34,.26,.34,.45)

    function mullions(){
      for(let j=1-half;j<half;j++){
        const u=j*r/half,extra=rise&&!fan?rise*Math.sqrt(1-(u/r)**2):0
        B(chalk,u,y+extra/2,.178,j?.032:.09,h+extra,.096)
      }
    }
    function transoms(){
      for(let j=0;j<=n;j++){
        if(j===n&&rise&&!fan)continue
        B(chalk,0,lo+h*j/n,.191,b,!j||j===n||2*j===n?.095:.036,.096)
      }
    }
    function archedHead(){
      // Solid spandrels mask the upper corners of the rectangular glass.
      const infill=shapes.endSpandrel??=(()=>{
        const shape=new T.Shape()
        shape.moveTo(-1.25,0);shape.lineTo(-1,0)
        shape.absarc(0,0,1,P,0,true)
        shape.lineTo(1.25,0);shape.lineTo(1.25,1.03);shape.lineTo(-1.25,1.03)
        shape.closePath()
        return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:12})
      })()
      put(infill,granite,0,top,.025,r,rise,.45)
      put(archRing,finishes.chalk,0,top,.19,r,rise,1.3)
      put(archRing,mould,0,top,.48,r+.22,rise+.23,1.5)
      put(maskKey,mould,0,hi+.09,.48,.5,.5,.31)
      if(fan){
        put(archRing,finishes.chalk,0,top,.19,.52,.52,1)
        for(let j=1;j<8;j++){
          const a=j*P/8
          B(chalk,r*.5*Math.cos(a),top+r*.5*Math.sin(a),.18,r,.042,.083,a)
        }
        for(const a of [-1,1])put(scroll,mould,a*.44,hi+.36,.59,1.92,2.01,2)
      }
      put(masks[Math.abs(Math.round(x+z))%3],maskStone,0,hi+(fan?.66:.18),.63,
        fan?1.13:.77,fan?1.23:.74,.86)
    }
  }
}

function facade(x,z,w,n,t=0){for(let i=0;i<n;i++){
let u=w*((i+.5)/n-.5)
bay(x+u*Math.cos(t),z-u*Math.sin(t),w/n,t,i>0&&i<n-1)
}}
const seamBox=new T.BoxGeometry(),palaceSeam=new T.BoxGeometry()

function palace(x,z,w,d,k){
  const h=25,oxide=0x645d59,fold=0x423e3e,lip=0x81796f
  box(fold,x,h+.095,z-d/2,w+1.72,.23,d+1.72)
  terrace()
  const sheet=palace.sheet??=(()=>{
    const map=paint(1024,512,c=>{
      c.fillStyle='#69625f';c.fillRect(0,0,1024,512)
      let seed=147,noise=()=>((seed=seed*16807%2147483647)/2147483647)
      for(let i=0;i<8;i++){
        c.fillStyle=['#332e3029','#e2ccb214','#31464027','#30232615'][i%4]
        c.fillRect(i*128,0,128,512)
      }
      for(let i=0;i<11500;i++){
        c.fillStyle=noise()<.5?'#e4d7b90a':'#202f320c'
        c.fillRect(noise()*1024,noise()*780-268,1+noise()*6,noise()*300)
      }
      for(let i=0;i<8;i++){
        c.fillStyle='#231f22a6';c.fillRect(128*i,0,7,512)
        c.fillStyle='#e6daca65';c.fillRect(128*i+7,0,3,512)
        for(let j=0;j<3;j++){
          c.fillStyle='#31212744';c.fillRect(128*i,45+j*170+(i%2)*62,128,1)
        }
      }
    })
    map.wrapS=T.RepeatWrapping;map.anisotropy=8
    return new T.MeshStandardMaterial({map,roughness:.72,metalness:.09})
  })()
  const W=w/2+.86,D=d/2+.86,Z=z-d/2
  const profile=[[0,.24],[.8,.78],[1.44,1.58],[2.03,2.66],[2.74,5.18],[2.74,5.6],[10.78,13.6]]
  const [inset,H]=profile.at(-1),positions=[],uv=[]
  for(let j=0;j<4;j++)mansardFace(j)
  const shell=texturedTriangles(positions,uv)
  obj(shell,sheet,0,0,0,1,1,1)
  box(oxide,x,h+H-.09,Z,2*(W-inset),.18,2*(D-inset))
  for(const sign of [-1,1])stack(x,Z+sign*(D-inset-.7),.76)

  function urn(X,Y,Z){
    box(mould,X,Y+.12,Z,1.05,.24,1.05)
    for(const [y,r,t,l] of [[.24,.39,.27,.25],[.49,.29,.62,.39],[.88,.62,.49,.33],[1.21,.6,.6,.12],[1.33,.5,.18,.27]])
      cyl(mould,X,Y+y+l/2,Z,r,l,t,12)
    orb(mould,X,Y+1.68,Z,.2,.24,.2)
  }

  function terrace(){
    // Flat roof of the one-bay return, below the pavilion cornice.
    const {waist,shoulder,start,end}=range(k)
    const mid=(waist+shoulder)/2,width=Math.abs(shoulder-waist)
    box(fold,mid,22.31,(start+end)/2,width+1.12,.18,end-start+1.45)
    const baluster=shapes.terracePost??=new T.LatheGeometry(
      [[.15,0],[.15,.12],[.08,.18],[.15,.37],[.15,.49],[.072,.79],[.13,.91],[.13,1]]
        .map(([r,v])=>new T.Vector2(r,v)),8)
    function rail(X,zz,a,len){
      const c=Math.cos(a),s=Math.sin(a)
      for(const [y,b,l,m] of [[22.56,.32,.68,granite],[23.81,.18,.56,mould],[23.95,.1,.76,granite]])
        box(m,X,y,zz,len,b,l,a)
      const n=Math.round(len/.47)
      for(let i=1;i<n;i++){
        const u=len*(i/n-.5)
        if(Math.abs(u)<.39||Math.abs(u)>len/2-.53)continue
        obj(baluster,granite,X+c*u,22.7,zz-s*u,1,1.04,1)
      }
      box(mould,X,23.14,zz,.78,1.31,.65,a)
    }
    rail(waist,(start+end)/2,P/2,end-start)
    for(const v of [start,end]){
      rail(mid,v,0,width)
      box(mould,waist,23.19,v,1.13,1.58,1.13)
      box(granite,waist,24.07,v,1.32,.22,1.32)
      urn(waist,24.18,v)
    }
  }

  function dormer(a,u,L,y){
    const c=Math.cos(a),s=Math.sin(a),X=x+c*u+s*L,zz=Z-s*u+c*L
    function B(m,o,v,r,l,b,e){box(m,X+c*o+s*r,y+v,zz-s*o+c*r,l,b,e,a)}
    B(fold,0,.7,-.85,2.12,1.65,1.79)
    B(panes[1],0,.73,.07,1.6,1.46,.08)
    for(let k of [-1,1]){
      B(0x47463a,k*.91,.72,.125,.19,1.5,.26)
      B(0xaba493,k*.405,.72,.127,.039,1.46,.043)
    }
    B(0xbab39f,0,.72,.14,.076,1.44,.05)
    for(let v of [.05,.51,.97,1.4])B(0xaaa18b,0,v,.137,1.63,.06,.05)
    B(0x39362f,0,1.49,.17,2.43,.14,.32)
    B(mould,0,-.04,0,2.32,.14,.55)
    const hood=shapes.mansardHood??=new T.CylinderGeometry(1,1,1,16,1,false,-P/2,P)
    obj(hood,oxide,X-.8*s,y+1.53,zz-.8*c,1.17,2.06,.81,a,-P/2)
    obj(hood,0x405146,X+.25*s,y+1.53,zz+.25*c,1.05,.076,.69,a,-P/2)
    obj(archRing,0x526057,X+.31*s,y+1.53,zz+.31*c,1.1,.77,1.8,a)
    B(fold,0,1.82,.3,.064,.66,.07)
  }

  function mansardFace(j){
    const a=j*P/2,c=Math.cos(a),s=Math.sin(a),A=j%2?D:W,L=j%2?W:D
    function point(u,r,v){return [x+c*u+s*(L-r),h+v,Z-s*u+c*(L-r)]}
    function band(m,r,v,b,e){box(m,...point(0,r,v),2*(A-r)+.04,b,e,a)}
    band(fold,0,.24,.15,.22)
    band(oxide,.08,.37,.11,.21)
    const pitch=2*A/Math.round(2*A/.73)
    for(let i=1;i<profile.length;i++)roofSlope(profile[i-1],profile[i])
    band(oxide,inset,H,.15,.23)
    if(j%2){
      const outward=Math.sign(s)===k
      for(const u of (outward?[-10,-5,0,5,10]:[-5,0,5]))dormer(a,u,L-1.33,h+1.58)
    }else if(j===0)frontDormers()

    function roofSlope([r,y],[t,b]){
      const lo=A-r,hi=A-t
      const verts=[[-lo,r,y],[lo,r,y],[hi,t,b],[-hi,t,b]]
      for(const k of [0,1,2,0,2,3]){
        const [u,q,v]=verts[k]
        positions.push(...point(u,q,v));uv.push((u+A)/(pitch*8),v/H)
      }
      if(t===r){
        band(fold,r,y+.08,.18,.29)
        band(lip,r,y+.2,.08,.35)
        band(fold,r,b-.04,.12,.43)
        return
      }
      const length=Math.hypot(t-r,b-y),angle=-Math.atan2(t-r,b-y)
      // Terminate each standing seam where it meets the diagonal hip.
      for(let u=pitch-A;u<lo-.01;u+=pitch){
        if(u<=-lo+.01)continue
        const f=Math.min(1,(lo-Math.abs(u))/(t-r))
        obj(palaceSeam,fold,...point(u,r+(t-r)*f/2,y+(b-y)*f/2),.034,length*f,.064,a,angle)
      }
      const run=(t-r)*Math.SQRT2
      box(oxide,...point((lo+hi)/2,(r+t)/2,(y+b)/2),.18,Math.hypot(run,b-y),.15,a+P/4,-Math.atan2(run,b-y))
    }

    function frontDormers(){
      // Three hooded lights between the vases; the rear meets the long mansard.
      for(const u of [-4.85,0,4.85])dormer(a,u,L-1.38,h+1.72)
      // Stack the parapet and coping between the original bed and urns.
      for(const [lo,hi,e,m] of [[.235,1.36,.77,mould],[1.36,1.52,1.04,granite],[1.52,1.62,1.15,mould]])
        box(m,x,h+(lo+hi)/2,z+.26,15.95,hi-lo,e)
      for(const u of [-7.275,-2.425,2.425,7.275]){
        box(granite,x+u,h+.9,z+.52,1.31,1.35,.49)
        urn(x+u,h+1.62,z+.26)
      }
      const slope=Math.atan2(H-5.6,8.04)
      for(const [m,l,b,e] of [[lip,.76,.12,1.13],[panes[0],.57,.17,.92]])
        box(m,...point(0,5.49,5.6+(H-5.6)*2.75/8.04+.02),l,b,e,0,slope)
    }
  }

  function stack(X,zz,k){
    function B(m,u,v,l,b,e){box(m,X+u*k,h+H+v*k,zz,l*k,b*k,e*k)}
    B(oxide,0,.08,2.56,2.84,1.84)
    B(lip,0,-.39,2.85,.22,2.12)
    B(fold,0,1.38,2.76,.18,2.03)
    B(iron,0,1.72,2.46,.63,1.56)
    for(let u of [-1.21,-.41,.41,1.21])B(mould,u,1.74,.14,.61,1.9)
    B(fold,0,2.06,2.94,.18,2.16)
    B(oxide,0,2.18,2.69,.09,1.98)
  }
}

function layEastWall(put,w,rows,z){
  const course=stoneCourse(put,8.4,-z)
  let bottom=0,level=0
  function courses(end,r=0){
    const n=Math.round((end-bottom)/(end<=8.4?.41:.7))
    const h=(end-bottom)/n
    for(let j=0;j<n;j++,level++){
      const y=bottom+(j+.5)*h
      if(r){
        course(-w/2,-r-.16,y,h,level)
        course(r+.16,w/2,y,h,level)
      }else course(-w/2,w/2,y,h,level)
    }
    bottom=end
  }
  for(const [lo,hi,b] of rows){
    if(bottom<8.4&&lo>8.4)courses(8.4)
    courses(lo)
    courses(hi,b/2)
  }
  courses(25)
}
function eastBay(x,z,w,t){
  batch.scene=out
  const co=Math.cos(t),si=Math.sin(t),sides=[-1,1]
  const ash=stones[9],grey=stones[10],shade=0x302a27
  function put(g,m,u,y,v,l,h,d,a=0){
    // Stop the buried cellar courses, bars and projecting string courses
    // inside the masonry at each mouth, before the passage widens.
    if(footway.x-footway.room<x+1&&y<3.1){
      const side=Math.sign(z-footway.z)
      const cut=footway.end-.2-side*(z-u-footway.z)+l/2
      if(cut>=l)return
      if(cut>0){l-=cut;u-=side*cut/2}
    }
    obj(g,m,x+u*co+v*si,y,z-u*si+v*co,l,h,d,t,0,a)
  }
  const trim=returns(put)
  function B(m,u,y,v,l,h,d,a=0){put(m===chalk?profile:cube,m,u,y,v,l,h,d,a)}
  function bead(m,u,y,v,l,h,d,a=0){put(sphere,m,u,y,v,l,h,d,a)}
  // Circular segments, shared across the wing. A solid cap has a flat underside.
  const rise=.32,R=(1+rise*rise)/(2*rise)
  const profiles=eastBay.profiles??=(()=>{
    function cap(r,height,thickness,radius=(r*r+height*height)/(2*height)){
      const a=Math.asin(r/radius),shape=new T.Shape()
      shape.absarc(0,height-radius,radius,P/2+a,P/2-a,true)
      if(thickness){
        const outer=radius+thickness,b=Math.asin(r/outer)
        shape.absarc(0,height-radius,outer,P/2-b,P/2+b,false)
      }
      shape.closePath()
      return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:12})
    }
    // Continue the upper strip into the shallow east fan. ExtrudeGeometry's
    // default cap UVs are in metres, unlike the unit UVs of the pane below.
    const fan=cap(1,rise),{position,uv}=fan.attributes
    for(let i=0;i<position.count;i++)
      uv.setXY(i,.5+.5*position.getX(i),1-position.getY(i)/(7.5-5.97-rise))
    return {
      fan,sash:cap(1,rise,.073),arch:cap(1.33,rise,.37,R),
      lip:cap(1.39,rise+.332,.069,R+.332),field:cap(1.02,.52),
      hood:cap(1.05,.54,.16),crest:cap(1.11,.57,.086)
    }
  })()
  // Sill, crown of glazing, width, pane rows. Upper levels meet the portal bays.
  const rows=[[.68,1.84,1.93,3],[3.45,5.23,2,4],[5.97,7.5,2,3],
              [9.1,14.7,2.1,10],[16.1,17.5,1.58,3],[19.6,23.1,2.06,6]]
  layEastWall(put,w,rows,z)
  for(const [i,row] of rows.entries())windowOpening(i,row)
  // Plinth, dentilled belt and eaves.
  for(const [y,h,d,m] of [[.275,.55,.63,mould],[.61,.12,.74,granite],[2.387,.174,.67,mould],[2.51,.072,.77,grey],
   [7.89,.082,.657,mould],[8.1,.18,.81,ash],[8.22,.08,.91,mould],[8.31,.12,1.14,ash],[8.41,.09,1.27,grey],
   [24.4,.32,.82,mould],[24.7725,.275,1.03,granite],[24.955,.09,1.22,dark]])trim(m,0,y,.21,w,h,d)
  const teeth=Math.round(w/.364)
  for(let j=0;j<teeth;j++)B(ash,((j+.5)/teeth-.5)*w,7.989,.504,.193,.162,.204)

  function windowOpening(i,[lo,hi,b,n]){
    const cellar=i===0,arched=i===2
    const r=b/2,top=arched?hi-rise:hi,h=top-lo,y=lo+h/2
    const glass=bayPane(lo,z,false),bar=cellar?stones[6]:chalk
    B(shade,0,(hi+lo)/2,.019,b+.34,hi-lo+.18,.06)
    if(cellar)B(glass,0,y,.067,b,h,.095) // put() clips these at the passage
    else glaze(glass,x,z,t,lo,top,b,n)
    sash()
    transoms()
    if(cellar){
      trim(mould,0,hi+.09,.26,b+.56,.18,.46)
      for(let k=-3;k<=3;k++)B(mould,k*.25,y,.295,.025,h,.029)
      return
    }
    if(arched){
      // The arch ends on the jambs; the white glazing bars run to the curved sash.
      put(profiles.fan,glass,0,top,0,1,1,.095)
      put(profiles.sash,finishes.chalk,0,top-.045,.129,1,1,.126)
      put(profiles.arch,ash,0,top+.015,.025,1,1,.482)
      put(profiles.lip,mould,0,top+.015,.435,1,1,.117)
      put(maskKey,grey,0,7.77,.5,.68,.49,.24)
      put(masks[Math.abs(Math.round(z))%3],maskStone,0,7.75,.634,.62,.56,.63)
    }else{
      trim(ash,0,hi+.132,.26,b+.55,.264,.51)
      B(mould,0,hi+.255,.485,b+.67,.073,.131)
    }
    sill()
    if(i===3)pediment(hi)

    function sash(){
      for(const s of sides){
        trim(cellar?mould:ash,s*(r+.136),y,.24,.276,h+.09,.51)
        if(!cellar&&i!==4)B(mould,s*(r+.244),y,.49,.068,h+.06,.106)
        B(bar,s*(r-.04),y,.185,.092,h,.14)
      }
      for(let k=-1;k<=1;k++){
        const u=k*r/2,extra=arched?Math.sqrt(R*R-u*u)+rise-R:0
        B(bar,u,y+extra/2,.176,k?.032:.103,h+extra,.096)
      }
    }
    function transoms(){
      const last=arched?n-1:n
      for(let j=0;j<=last;j++){
        const heavy=j===0||j===n||i>=3&&2*j===n
        B(bar,0,lo+h*j/n,.186,b,heavy?.095:.036,.096)
      }
    }
    function sill(){
      trim(mould,0,lo-.151,.296,b+.76,.174,.637)
      trim(granite,0,lo-.043,.329,b+.83,.111,.803)
      if(i===1||i===5){
        for(const s of sides){
          B(ash,s*(r+.19),lo-.307,.375,.31,.381,.36)
          for(let j=0;j<3;j++)B(mould,s*(r+.19),lo-.24-j*.102,.542,.35-j*.029,.055,.156-j*.034)
        }
      }
    }
  }
  function pediment(hi){
    // A solid, scroll-carved tympanum above the straight lintel.
    B(grey,0,hi+.384,.327,2.68,.254,.438)
    put(profiles.field,ash,0,hi+.425,.304,1,1,.26)
    put(profiles.hood,mould,0,hi+.407,.326,1,1,.344)
    put(profiles.crest,grey,0,hi+.535,.392,1,1,.361)
    for(const s of sides){
      B(ash,s*1.232,hi+.386,.415,.375,.347,.324)
      B(mould,s*1.352,hi+.496,.5,.633,.155,.342)
      B(grey,s*1.391,hi+.607,.529,.651,.081,.448)
      put(scroll,mould,s*.524,hi+.551,.635,1.32,1.24,1.5)
      bead(grey,s*.517,hi+.552,.637,.071,.071,.059)
      for(let j=0;j<3;j++)bead(ash,s*(.27+j*.232),hi+.367+j*.026,.619,.084,.173,.088,-s*.84)
    }
    bead(mould,0,hi+.584,.611,.347,.35,.117)
    bead(grey,0,hi+.602,.69,.268,.286,.082)
    for(let j=-2;j<=2;j++)bead(ash,j*.078,hi+.618,.769,.038,.156-.029*Math.abs(j),.028,-j*.274)
  }
}

// Locate each dormer on its window axis; reserve the central bays for doors.
const west=prinsWall(geometry,finishes)
const westAxes=west.filter(({z})=>z<=range(-1).start).map(({z})=>z)
const eastAxes=[...axes(-78.5,entryZ-7,12),...axes(entryZ-7,entryZ+7,3),...axes(entryZ+7,range(1).start,5)]
// The long open rails step forward over Dronningeporten and the
// Folketing entrance. Square-section balusters sit between solid piers.
const courtSpindle=new T.LatheGeometry(
  [[.16,0],[.16,.11],[.11,.16],[.16,.3],[.16,.43],[.09,.61],
   [.09,.66],[.135,.76],[.135,.81],[.17,.85],[.17,.91]]
    .map(([r,y])=>new T.Vector2(r*Math.SQRT2,y)),4,P/4)
function courtBalcony(k){
  // z follows the window axes; v projects into the court from the inner wall.
  const B=(m,z,y,v,w,h,d)=>box(m,range(k).inner-k*v,y,z,d,h,w)
  function run(a,b,v){
    const z=(a+b)/2,w=b-a
    B(mould,z,8.19,(v+.74)/2,w,.24,v-.26)
    B(granite,z,8.39,(v+.8)/2,w,.16,v-.2)
    B(mould,z,9.43,v,w,.1,.4)
    B(granite,z,9.54,v,w,.12,.54)
  }
  const posts=balconyPosts(k)
  const centre=(posts[3]+posts[4])/2
  run(posts[0]-.5,centre-3.75,1.04)
  run(centre-3.75,centre+3.75,1.61)
  run(centre+3.75,posts.at(-1)+.5,1.04)
  for(const [i,z] of posts.entries()){
    const corner=i===3||i===4
    B(granite,z,8.925,corner?1.325:1.04,1,.91,corner?1.01:.44)
    if(corner){
      B(mould,z,9.43,1.125,1,.1,.57)
      B(granite,z,9.54,1.055,1,.12,.57)
    }
    if(!i)continue
    const a=posts[i-1]+.5,len=z-.5-a,n=Math.round(len/.5)
    for(let j=0;j<n;j++)
      obj(courtSpindle,granite,range(k).inner-k*(i===4?1.61:1.04),8.47,a+(j+.5)*len/n,1,1,1)
  }
}
function courtDoor(k){
  const t=-k*P/2
  const at=(u,y,v)=>[range(k).inner-k*v,y,(k<0?westAxis:eastEntry.axis)+k*u]
  const B=(m,u,y,v,w,h,d)=>box(m,...at(u,y,v),w,h,d,t)
  const top=k>0?6.83:4.7
  if(k>0)B(stones[9],0,3.83,.21,4.93,7.66,.47)
  else{
    B(stones[9],0,(top+7.66)/2,.21,4.93,7.66-top,.47)
    for(const s of [-1,1])B(stones[9],s*1.9575,top/2,.21,1.015,top,.47)
  }
  for(const s of [-1,1]){
    // Keep the east jamb behind the uppermost riser at v=1.02.
    B(granite,s*1.72,top/2,.67,.54,top,k>0?.66:.7)
    B(mould,s*1.52,top/2,.92,.17,top,.31)
    B(granite,s*2.08,.35,.75,.73,.7,1.19)
  }
  if(k>0){
    eastSteps(geometry,finishes,{B,at,t,footprints})
    folketingDoor(geometry,{B,at,t,panes})
  }else innerDronningeporten(geometry,finishes,{B,at,t,top})
  B(granite,0,7.85,.64,4.96,.28,1.3)
}
// The tunnel runs between two solid ranges. No backing spans the lower 8.08 m.
for(const k of [-1,1]){
  courtRange(k)
  ridingGroundsEnd(k)
  // Resume the original stone/glazing stream after each end, before
  // building the opposite range and the seeded street life and assembly.
  batch.seed=k<0?2004915923:903327752
}
streetFacades()
submit()
return {...finishes,footprints,seamBox,palaceSeam,palace,footway,courtAxes,westAxes,eastAxes}

function stairBacking(k){
  // Recess the buried backing behind the Ting stair lining on the east.
  const reveal=k>0?1.62:1.6
  for(const [a,b] of [[-77.5,-59-reveal],[-59+reveal,courtZ-1]])
    box(stone,k*7.54,4.04,(a+b)/2,.08,8.08,b-a)
}

// The front bays turn around shallow bows. Back them all the way to the
// straight range, including the copper cap under the main mansard.
function frontRange(k,outer){
  const points=frontage(k)
  for(let i=1;i<points.length;i++){
    const [a,z]=points[i-1],[b,v]=points[i]
    const x=k*(a+b)/2,depth=v-z,width=Math.hypot(b-a,depth)
    const angle=P-Math.atan2(k*depth,b-a)
    facade(x,(z+v)/2,width,i===1?4:1,angle)
    if(z===v)continue
    const shape=new T.Shape()
    shape.moveTo(k*a,-z)
    shape.lineTo(k*b,-v)
    shape.lineTo(k*b,78.37)
    shape.lineTo(k*a,78.37)
    shape.closePath()
    const shell=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
    obj(shell,stone,0,0,0,1,1,25,0,-P/2)
    obj(shell,0x423e3e,0,25,0,1,1,.23,0,-P/2)
    box(dark,x,25.1,(z+v)/2,width+.1,.22,1.66,angle)
  }
  const span=Math.abs(outer)-7.5,centre=(outer+k*7.5)/2
  box(stone,centre,16.54,(-78.5+courtZ)/2,span,16.92,courtZ+78.5)
  box(stone,centre,4.04,-78,span,8.08,1)
  box(stone,outer-k*.5,4.04,(-77.5+courtZ)/2,1,8.08,courtZ+77.5)
  stairBacking(k)
}

function courtBayWidth(k,z,axis,start){
  if(z===axis)return 5
  return z<axis?(axis-2.5-courtZ)/6:(start-axis-2.5)/(k<0?6:5)
}

function courtRange(k){
  const {outer,inner,start}=range(k)
  frontRange(k,outer)
  // The tower cheek and the stair backing are independent: leave both
  // transverse stairs open at z=-59 and stop behind the court stone.
  const length=Math.abs(inner)-towerHalf
  facade((inner+k*towerHalf)/2,courtZ,length,5)
  // Drabantsalen crosses this plane behind the west court facade.
  const end=k<0?inner:outer
  box(stone,(end+k*7.5)/2,4.04,courtZ-.125,Math.abs(end)-7.5,8.08,.25)
  box(stone,k*7.54,4.04,courtZ-.625,.08,8.08,.75)
  const axis=k<0?westAxis:eastEntry.axis
  const centre=(outer+inner)/2,depth=start-courtZ,mid=(courtZ+start)/2
  const span=Math.abs(outer-inner)
  if(k<0){
    box(stone,centre,16.54,mid,span,16.92,depth)
    for(const [a,b] of [[courtZ,axis-1.53],[axis+1.53,start]])
      box(stone,inner-.04,4.04,(a+b)/2,.08,8.08,b-a)
    box(stone,inner-.04,6.43,axis,.08,3.3,3.06)
    for(const [a,b] of [[courtZ,royalZ-2.16],[royalZ+1.58,start]])
      box(stone,outer+.5,4.04,(a+b)/2,1,8.08,b-a)
    box(stone,outer+.5,6.54,royalZ,1,3.08,3.16)
  }else{
    // Fitted interiors have their own scene. Keep the vestibule clear.
    box(stone,inner+.04,12.5,mid,.08,25,depth)
    box(stone,centre,24.95,mid,span,.1,depth)
    box(stone,centre,1.19,mid,span,2.38,depth)
    // Lap the buried backing across the court joint to cover float32 rounding.
    for(const [a,b] of [[courtZ-.002,entryZ-7],[entryZ+7,start]])
      box(stone,outer-.5,12.5,(a+b)/2,1,25,b-a)
    box(stone,outer-.1,16.54,entryZ,.2,16.92,14)
  }
  for(const z of courtAxes(k)){
    const width=courtBayWidth(k,z,axis,start)
    bay(inner,z,width,-k*P/2,true,{door:z===axis})
  }
  courtBalcony(k)
  courtDoor(k)
}

function ridingGroundsEnd(k){
  const {outer,inner,waist,shoulder,start,end,rear}=range(k)
  const centre=(outer+shoulder)/2,width=Math.abs(outer-shoulder)
  const step=Math.abs(shoulder-waist),depth=end-start
  box(stone,centre,12.5,(start+rear)/2,width,25,rear-start)
  box(stone,(waist+shoulder)/2+k*.19,11.15,(start+end)/2,step-.38,22.3,depth)
  endFace(centre,rear,width,0,[-10.1,-4.85,0,4.85,10.1])
  batch.seed=k<0?992552859:504455454
  endFace(shoulder,(end+rear)/2,rear-end,-k*P/2,[-4.5,0,4.5])
  endFace((waist+shoulder)/2,end,step,0,[k*1.25],true)
  endFace(waist+k*.38,(start+end)/2,depth,-k*P/2,[-5.2,0,5.2],true)
  endFace((waist+shoulder)/2,start,step,P,[-1.95,1.95],true)
  endFace((inner+shoulder)/2,start,Math.abs(inner-shoulder),P,[0])
  const from=k<0?galleryStart:start
  facade(outer,(from+rear)/2,rear-from,k<0?5:7,k*P/2)
  palace(centre,rear,width,rear-start,k)
}

function streetFacades(){
  for(const {z,width,lower} of west)bay(outerW,z,width,-P/2,!lower,{lower})
  batch.seed=431918728
  for(const z of eastAxes)if(Math.abs(z-entryZ)>7)
    eastBay(outerE,z,z<entryZ?(entryZ-7+78.5)/12:(range(1).start-entryZ-7)/5,P/2)
}
}
