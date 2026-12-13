import * as T from 'three'
import {buildSlotskirke} from './slotskirke.js'
import {buildThorvaldsensMuseum} from './thorvaldsens-museum.js'

const P=Math.PI
const entryZ=-19 // centre of the palace doorway facing Prins Jørgens Gård
const port=-73.5,soot=0x323331

// West court. Palace wall x=-54.5; map calibration (x-8)/1.07, (z-19)/1.03.
export function buildWestCourt(geometry,facades,{block}){
  // Fine limewash; the extruded arch and box walls use different UV scales.
  const render=new T.MeshStandardMaterial({color:0xd9d3c9,roughness:.96})
  buildPalaceDoorway(geometry,facades)
  westEntrance(geometry,facades,block)
  buildSlotskirke(geometry,facades,{block,render})
  buildChapelLink(geometry,facades,block,render)
  paveCourt(geometry)
  buildThorvaldsensMuseum(geometry,{block})
  buildSouthGallery(geometry,facades,block)
  buildSouthEntrance(geometry,facades,block)
  buildCourtFurnishings(geometry,facades,block)
}

function buildPalaceDoorway({box,obj,iron},{stones,mould,chalk,sandstone}){
  const granite=stones[0]
  box(mould,-55.16,7.23,entryZ,.39,.85,3.54)
  box(chalk,-55.38,7.23,entryZ,.105,.71,3.36)
  for(let j=0;j<4;j++)box(iron,-55.44,7.04+j*.13,entryZ,.022,.033,2.98-j%2*.34)
  const g=new T.Shape()
  g.moveTo(-1.86,0);g.lineTo(1.86,0);g.lineTo(0,.84);g.closePath()
  obj(new T.ExtrudeGeometry(g,{depth:.38,bevelEnabled:false}),sandstone,-55.02,15.46,entryZ,1,1,1,-P/2)
  for(const k of [-1,1])box(granite,-55.23,15.94,entryZ+k*.93,2.12,.16,.62,-P/2,0,-k*.424)
}

// The inscribed doorway is closed, up on a stone sill. The round light
// sits above a full lintel, set back with the leaves inside the arch.
function westEntrance(geometry,facades,block){
  const {box,iron}=geometry,{stones,mould}=facades
  const B=(m,u,y,v,w,h,d)=>box(m,-54.5-v,y,entryZ+u,w,h,d,-P/2)
  const granite=stones[0],ash=stones[9],paint=0x1e2929
  B(ash,0,3.83,.21,4.93,7.66,.47)
  B(granite,0,7.85,.64,4.96,.28,1.3)
  B(mould,0,.164,1.19,3.88,.304,1.79)
  B(granite,0,.322,1.23,3.95,.099,1.84)
  B(iron,0,2.486,.456,2.85,4.3,.047)
  for(const s of [-1,1]){
    B(granite,s*1.903,2.398,.829,1.032,4.796,.884)
    B(mould,s*1.934,.356,.911,1.098,.71,.972)
    B(ash,s*1.426,2.458,.824,.101,4.285,.79)
    B(paint,s*.686,2.485,.488,1.347,4.25,.079)
    for(const [y,h] of [[.829,.612],[2.174,1.789],[3.58,.778],[4.257,.365]]){
      B(0x121a1a,s*.686,y,.54,1.107,h,.063)
      B(iron,s*.686,y,.578,.985,h-.121,.057)
    }
  }
  for(const [y,h,w,v,d] of [[4.653,.122,2.79,.889,.816],[4.821,.223,4.84,.77,.847],
    [4.966,.067,4.965,.874,.985],[5.043,.104,4.895,.786,.864]])
    B(granite,0,y,v,w,h,d)
  westFanlight(geometry,facades,paint)
  block(-55.781,entryZ,1.738,3.95)
  block(-55.212,entryZ,1.37,4.856)
}

function westFanlight({obj,box},{panes,archRing,mould,granite},paint){
  const head=5.095
  obj(new T.CircleGeometry(1.462,24,0,P),panes[1],-55.026,head,entryZ,1,1,1,-P/2)
  for(const r of [.36,.946,1.432])obj(archRing,paint,-55.109,head,entryZ,r,r,1.23,-P/2)
  for(let i=1;i<8;i++){
    const a=P*i/8
    box(paint,-55.102,head+.89*Math.sin(a),entryZ+.89*Math.cos(a),1.08,.061,.084,-P/2,0,a)
  }
  const arch=new T.Shape()
  arch.absarc(0,0,1.735,0,P,false)
  arch.absarc(0,0,1.428,P,0,true)
  arch.closePath()
  obj(new T.ExtrudeGeometry(arch,{depth:.688,bevelEnabled:false,curveSegments:16}),
    granite,-55.003,head,entryZ,1,1,1,-P/2)
  obj(archRing,mould,-55.677,head,entryZ,1.677,1.677,1.82,-P/2)
}

// The low link, recessed 5 m from the square. A single opening, five bays
// per side and an eleventh attic window over the crown (view6).
function buildChapelLink(geometry,facades,block,render){
  const {surface,obj,box,face,cyl,shadow,iron,copper,green}=geometry
  const {linkBed,linkMasonry,stones,sandstone,chalk,panes,seamBox}=facades
  const granite=stones[0]
  const cx=-73.5,cz=-67.25,r=2.53,spring=5.04,span=19-r
  const cut=0xbcb2a3,joint=0x8e867a,lead=0x454846
  const {bed,backing:linkBacking,vault,innerRib}=linkMasonry(12.5,r)
  const rib=innerRib(cut),foot=innerRib(granite)
  buildPiers()
  buildPassage()
  for(const side of [-1,1])elevation(side)
  buildRoof()

  function buildPiers(){
    for(const s of [-1,1]){
      const x=cx+s*(r+span/2)
      linkBacking(render,-s,x,6.51,cz,span,13.02,12.5)
      block(x-s*.08,cz,span+.16,13.02)
      for(let i=0;i<9;i++)obj(bed,linkBed,cx+s*(r+.01),.28+i*.56,cz,.05,.548,12.49)
      for(const z of [-73.23,-67.25,-61.27]){
        box(z===cz?rib:cut,cx+s*r,2.52,z,.15,5.04,.36)
        box(z===cz?foot:granite,cx+s*r,.48,z,.32,.96,.49)
      }
    }
  }

  function buildPassage(){
    vault(render,cx,cz,spring,13.02)
    for(const z of [-73.23,-67.25,-61.27])for(let i=0;i<30;i++){
      const a=(i+.5)*P/30
      box(z===cz?rib:cut,cx+r*Math.cos(a),spring+r*Math.sin(a),z,.142,.27,.36,0,0,a)
    }
    cyl(iron,cx,6.99,cz,.027,1.14)
    box(0xe4cf9f,cx,6.16,cz,.46,.54,.46)
    for(const s of [-1,1]){
      box(iron,cx,6.16+s*.29,cz,.56,.065,.56)
      for(const k of [-1,1])box(iron,cx+s*.23,6.16,cz+k*.23,.045,.58,.045)
    }
    face(surface('cobblestone_floor_01',1,3,0xaeaaa5),cx,.018,cz,2*r,12.5,0,-P/2)
    shadow(cx,cz,9,21)
  }

  function elevation(side){
    const B=(m,u,y,v,w,h,d,a=0)=>box(m,cx+u,y,cz+side*(6.25+v),w,h,d,0,0,a)
    for(const s of [-1,1]){
      masonry(B,s,side)
      for(let i=0;i<5;i++)bay(B,s*(4.32+i*3.23),i===4)
    }
    if(side<0)for(let i=0;i<29;i++){
      const a=(i+.5)*P/29
      B(i===14?granite:cut,(r+.22)*Math.cos(a),spring+(r+.22)*Math.sin(a),.106,i===14?.69:.45,.292,.249,a)
    }
    sash(B,0,10.65,1.74,1.26,3)
    for(const [y,h,d,m] of [[11.91,.12,.27,joint],[12.04,.16,.51,sandstone],[12.18,.13,.71,lead],
      [12.59,.73,.26,copper],[13.02,.14,.46,lead]])B(m,0,y,.1,38,h,d)
    for(let i=-16;i<=16;i++)B(lead,i*1.14,12.6,.24,.027,.72,.053)
  }

  function sash(B,u,y,w,h,rows){
    const bar=y<3?0x9c988e:chalk
    B(joint,u,y,.045,w+.21,h+.24,.12)
    B(panes[Math.round(Math.abs(u))%3],u,y,.118,w,h,.043)
    for(let j=-3;j<=3;j++)B(bar,u+j*w/6,y,.166,j%3?.027:.076,h+.04,.063)
    for(let j=0;j<=rows;j++)B(bar,u,y-h/2+h*j/rows,.169,w,j===0||j===rows||rows===8&&j===5?.077:.026,.069)
    B(sandstone,u,y-h/2-.078,.17,w+.33,.14,.4)
  }

  function masonry(B,s,side){
    const mid=s*(r+span/2)
    for(let j=0;j<5;j++)for(let k=0;k<11;k++)
      B(stones[8+(j+k)%4],s*(r+(k+.5)*span/11),.28+j*.56,.024,span/11-.012,.551,.066)
    for(const [y,h,d] of [[.22,.44,.17],[2.84,.12,.19],[2.97,.14,.28]])
      B(sandstone,mid,y,.084,span,h,d)
    // The Slotspladsen elevation is coursed; the court is smooth render.
    if(side<0){
      for(let i=0;i<14;i++){
        const y=3.2+i*.57,start=y<=spring?r+.45:Math.sqrt(Math.max(0,(r+.45)**2-(y-spring)**2))
        B(joint,s*(19+start)/2,y,.009,19-start,.027,.02)
      }
      B(cut,s*(r+.22),spring/2,.095,.44,spring,.21)
      B(granite,s*(r+.22),spring,.14,.69,.19,.3)
    }
  }

  function bay(B,u,door){
    if(door){
      B(iron,u,1.25,.094,1.86,2.5,.14)
      for(const k of [-1,1]){
        B(cut,u+k*1.01,1.31,.161,.18,2.62,.31)
        B(0x413b36,u+k*.45,1.22,.179,.86,2.32,.066)
        B(granite,u+k*.57,2.93,.19,1.24,.13,.43,-k*.216)
      }
      B(cut,u,2.65,.18,2.55,.24,.46)
    }else sash(B,u,1.47,1.76,1.19,3)
    sash(B,u,6.25,1.76,3.21,8)
    for(const k of [-1,1]){
      B(cut,u+k*.99,6.25,.11,.14,3.47,.22)
      B(cut,u+k*.89,4.37,.155,.23,.32,.29)
      B(sandstone,u+k*.98,7.77,.165,.22,.46,.32)
    }
    B(joint,u,4.51,.18,2.41,.12,.42)
    B(cut,u,8.02,.16,2.27,.28,.32)
    B(sandstone,u,8.14,.18,2.48,.093,.43)
    B(granite,u,8,.204,.35,.37,.31)
    sash(B,u,10.65,1.74,1.26,3)
  }

  function buildRoof(){
    box(green,cx,13.06,cz,38,.093,12.5)
    for(let i=-21;i<=21;i++)obj(seamBox,0x3e615b,cx+i*.89,13.12,cz,.046,.054,12.42)
    for(const s of [-1,1]){
      box(granite,cx+s*11.7,13.52,cz+2,1.31,.89,1.26)
      box(lead,cx+s*11.7,14,cz+2,1.48,.12,1.42)
    }
  }
}

// Prins Jørgens Gård. Pale rectangular flags with dark setts marking out the square.
function paveCourt({paint,face,surface}){
  const paving=new T.MeshStandardMaterial({map:paint(1024,1024,c=>{
    c.fillStyle='#938e85';c.fillRect(0,0,1024,1024)
    for(let j=0;j<20;j++)for(let i=-1;i<12;i++){
      const v=179+Math.floor(10*Math.sin(i*15+j*28))
      c.fillStyle=`rgb(${v+8},${v+4},${v-4})`
      c.fillRect((i+j%2*.5)*1024/12+1,j*51.2+1,84,50)
    }
    for(let i=0;i<50000;i++){
      c.fillStyle=i%2?'#ffffff19':'#30251819'
      c.fillRect(i*67.207%1024,i*i*1.392%1024,1.7,1.7)
    }
  })})
  paving.map.wrapS=paving.map.wrapT=T.RepeatWrapping
  paving.map.repeat.set(3,6);paving.map.anisotropy=8
  face(paving,-73.5,0,-10,38,102,0,-P/2)
  const setts=surface('cobblestone_floor_01',1,22,0x897f77)
  for(let x of [-89.5,-79.5,-67.5,-57.5])face(setts,x,.031,-10,.36,102,0,-P/2)
  for(let z=-55;z<=40;z+=12)face(setts,-73.5,.033,z,.36,38,P/2,-P/2)
}

// South end (views 0 and 7). The three-bay gallery meets the existing
// riding-ground loggia end to end at z=41, without covering its roof.
function buildSouthGallery({box,copper},{stones,mould,sandstone,panes,chalk},block){
  const granite=stones[0],plaster=0xd4cbbd
  const courses=[[1.38,2.76,sandstone,.22],[2.83,.21,granite,.52],[11.68,.19,mould,.46],[11.88,.21,granite,.7],[12.48,1,copper,.35],[13.03,.15,soot,.6]]
  box(plaster,-60.25,6.43,30,11.5,12.86,22)
  box(plaster,port,6.7,28.5,15,13.4,25)
  block(-60.25,30,11.5,22.4);block(port,28.5,15,25.4)
  for(const [x,z,w] of [[-60.25,19,11.5],[port,16,15]]){
    for(const [y,h,m,d] of courses)box(m,x,y,z,w,h,d)
    box(soot,x,x===port?13.5:13,(z+41)/2,w,.25,41-z)
  }
  const windows=[[1.42,1.12,1.86],[6.26,3.68,2.14],[10.44,1.94,1.82]]
  for(const x of [-64,-60.25,-56.5])for(const [y,h,w] of windows)courtWindow(x,y,h,w)

  // Continue the gallery around the corner into the lane beside the museum.
  for(const [y,h,m,d] of courses)box(m,-81,y,28.5,d,h,25)
  for(let i=0;i<6;i++)for(const [y,h] of windows)laneWindow(i,y,h)

  function courtWindow(x,y,h,w){
    box(mould,x,y,18.86,w+.4,h+.35,.25)
    box(panes[0],x,y,18.7,w,h,.14)
    for(let j=-2;j<=2;j++)box(chalk,x+j*w/4,y,18.6,j%2?.04:.09,h,.1)
    const n=Math.round(h/.47)
    for(let j=0;j<=n;j++)box(chalk,x,y-h/2+j*h/n,18.59,w,j===0||j===n?.09:.048,.11)
    for(let s of [-1,1])box(granite,x,y+s*(h/2+.12),18.62,w+.55,.18,.55)
    if(y===6.26)box(sandstone,x,8.48,18.54,3.02,.18,.69)
  }

  function laneWindow(i,y,h){
    const z=16+(i+.5)*25/6
    box(mould,-81.13,y,z,.29,h+.24,2.16)
    box(panes[i%3],-81.31,y,z,.1,h,1.85)
    for(let k=-2;k<=2;k++)box(chalk,-81.39,y,z+k*.46,.075,h,k%2?.033:.076)
    const n=Math.round(h/.47)
    for(let j=0;j<=n;j++)box(chalk,-81.39,y-h/2+h*j/n,z,.076,.05,1.88)
    box(granite,-81.28,y-h/2-.08,z,.54,.16,2.34)
  }
}

function buildSouthEntrance(geometry,facades,block){
  const {box,orb,cyl,obj,gold}=geometry
  const {stones,mould,sandstone,panes,scroll,masks,maskStone,archRing}=facades
  const granite=stones[0]
  // Fourteen treads and a level landing at the door.
  for(let i=0;i<14;i++){
    const depth=5.25-i*.29,h=.178*(i+1)
    box(mould,port,h/2,16-depth/2,14.4-i*.38,h,depth)
  }
  block(port,13.375,14.4,5.25)
  box(soot,port,5.72,15.73,4.55,6.48,.46)
  for(const s of [-1,1])doorAndColumns(s)
  fanlightAndPediment()

  function doorAndColumns(s){
    const x=port+s*1.07
    box(0x413730,x,5.64,15.43,2.08,6.29,.19)
    for(let j=0;j<3;j++)for(let k of [-1,1]){
      box(0x261f1e,x+k*.47,3.56+j*2.08,15.322,.85,1.83,.065)
      box(0x39312b,x+k*.47,3.56+j*2.08,15.266,.68,1.64,.075)
    }
    orb(gold,port+s*.23,3.72,15.11,.066,.089,.092)
    for(let offset of [2.91,5.51]){
      const a=port+s*offset
      box(sandstone,a,1.62,15.22,1.43,3.24,1.55)
      cyl(sandstone,a,6.99,15.21,.52,7.42,.43)
      for(let [y,r,h] of [[3.26,.71,.18],[3.46,.63,.21],[10.49,.55,.19],[10.72,.69,.34]])
        cyl(granite,a,y,15.21,r,h)
      box(granite,a,11,15.2,1.55,.26,1.52)
      for(let k of [-1,1])obj(scroll,sandstone,a+k*.51,10.71,14.56,1.68,1.68,2)
    }
    obj(scroll,mould,port+s*4.23,9.81,15.74,3.5,3.5,1.8)
    obj(masks[1],maskStone,port+s*4.23,9.81,15.61,1,1,1,P)
  }

  function fanlightAndPediment(){
    obj(new T.CircleGeometry(2.14,36,0,P),panes[1],port,8.79,15.4,1,1,1,P)
    for(let i=0;i<=10;i++){
      const a=i*P/10
      box(soot,port+1.06*Math.cos(a),8.79+1.06*Math.sin(a),15.32,2.14,.074,.094,0,0,a)
    }
    for(let r of [.86,2.15])obj(archRing,soot,port,8.79,15.28,r,r,r)
    for(let [y,w,h] of [[8.81,4.88,.19],[11.22,12.64,.28],[11.57,13.06,.36],[11.88,13.48,.2]])
      box(granite,port,y,15.05,w,h,1.95)
    const pediment=new T.Shape()
    pediment.moveTo(-6.7,0);pediment.lineTo(0,1.77);pediment.lineTo(6.7,0)
    obj(new T.ExtrudeGeometry(pediment,{depth:2,bevelEnabled:false}),sandstone,port,11.94,14.1,1,1,1)
    for(let s of [-1,1])box(granite,port+s*3.35,12.9,14.92,7.08,.24,2.33,0,0,-s*.258)
  }
}

function buildCourtFurnishings(geometry,facades,block){
  const {obj,cyl,orb,box,shadow,square,iron,green}=geometry
  const {stones,mould,sandstone}=facades
  const granite=stones[0]
  // Freestanding bronze figures along the palace. Local forward is west.
  const patina=new T.MeshStandardMaterial({color:0x48796e,roughness:.65,metalness:.27})
  const aged=new T.MeshStandardMaterial({color:0x314d47,roughness:.62,metalness:.35})
  const shaft=new T.CylinderGeometry(1,1,1,10)
  function rod(m,a,b,r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)),length=v.length()
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),'YXZ')
    obj(shaft,m,...a.map((n,i)=>(n+b[i])/2),r,length,r,e.y,e.x,e.z)
  }

  for(const s of [-1,1])for(let i=0;i<3;i++)statue(s,i)
  buildLanterns()
  for(let j=0;j<4;j++){
    const x=-90.7+j*2.39
    cyl(mould,x,.42,39.5,.19,.81,.152)
    block(x,39.5,.4,.4)
  }

  function statue(s,i){
    const x=i===0?-59:-57.9,z=entryZ+s*(6.4+11*i),m=i===2?aged:patina
    block(x,z,2.14,2.14);shadow(x,z,5,5,.048)
    for(let [y,h,w,c] of [[.23,.42,2.14,granite],[.5,.12,2,mould],[1.33,1.56,1.83,sandstone],[2.18,.16,2,granite],[2.33,.16,1.73,aged]])
      box(c,x,y,z,w,h,w)
    box(iron,x-1.08,.24,z,.038,.15,.46)
    const pt=(u,y,v)=>[x-v,y+2.42,z+u]
    const limb=(a,b,r,c=m)=>rod(c,pt(...a),pt(...b),r)
    const mass=(u,y,v,w,h,d,c=m,tilt=0)=>orb(c,...pt(u,y,v),d,h,w,0,tilt)
    pose(mass,limb,s,i)
    cyl(m,x,1.58+2.42,z,i===1?.59:.51,.75,.39)
    torsoAndHead(mass,limb,s)
    mantle(mass,limb,s)
    if(i===0){
      cyl(aged,x,5.78,z,.259,.105)
      for(let j=0;j<8;j++)mass(.228*Math.cos(j*P/4),3.459,.228*Math.sin(j*P/4),.042,.089,.043)
    }
  }

  function pose(mass,limb,s,i){
    mass(0,.01,0,.81,.105,.76)
    for(let k of [-1,1]){
      const f=k*s*.22
      mass(k*.265,.17,f+.08,.17,.13,.33)
      limb([k*.265,.19,f],[k*.21,1,f+.095],.148)
      mass(k*.21,1.02,f+.095,.174,.21,.17)
      limb([k*.21,1,f+.095],[k*.18,1.78,0],.198)
      mass(k*.44,2.56,0,.21,.22,.29)
      const elbow=[k*.64,2.07,k===s?.11:-.12],hand=k===s?[k*.29,2.15+i*.19,.39]:[k*.6,1.56,.21]
      limb([k*.45,2.59,0],elbow,.164);limb(elbow,hand,.125)
      mass(...elbow,.16,.17,.16);mass(...hand,.113,.171,.12)
    }
  }

  function torsoAndHead(mass,limb,s){
    mass(0,2.29,0,.48,.66,.33)
    mass(0,2.52,0,.567,.32,.328)
    mass(0,1.98,0,.441,.08,.329,aged)
    limb([0,2.63,0],[0,3.04,.024],.173)
    mass(0,3.15,.048,.224,.316,.242)
    mass(0,3.29,-.016,.246,.22,.259)
    mass(.035*s,3.14,.284,.045,.081,.072)
    mass(.026*s,3.009,.231,.117,.086,.07)
    for(let k of [-1,1]){
      mass(k*.093,3.188,.264,.063,.021,.023,aged)
      mass(k*.217,3.119,.008,.047,.077,.058)
      for(let n=0;n<5;n++)mass(k*(.21+.027*Math.sin(n)),3.31-.098*n,-.09,.081,.113,.109)
    }
  }

  function mantle(mass,limb,s){
    // Folded mantle, sash and clasps
    for(let j=-4;j<=4;j++){
      const u=j*.117
      limb([u,2.59,-.121],[u*1.35+s*.146,.19+.12*Math.cos(j),-.37-.083*Math.cos(3*j)],.123)
    }
    limb([s*.41,2.72,.17],[-s*.34,1.94,.26],.083,aged)
    mass(s*.4,2.69,.245,.097,.097,.044)
  }

  function buildLanterns(){
    const glass=new T.MeshStandardMaterial({color:0xddd8bc,emissive:0x413c2c,roughness:.24})
    function lantern(x,y,z){
      cyl(iron,x,y,z,.17,.15,.235,6)
      cyl(glass,x,y+.38,z,.18,.61,.318,6)
      for(let j=0;j<6;j++){
        const a=j*P/3,pt=(r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
        rod(iron,pt(.2,.06),pt(.337,.71),.022)
      }
      cyl(iron,x,y+.73,z,.385,.082,.39,6)
      cyl(green,x,y+.9,z,.381,.27,.078,6)
      orb(iron,x,y+1.09,z,.066,.104,.066)
    }

    for(const [x,z] of [[-84,-57],[-63,-57],[-87.6,-44],[-87.6,-27],[-87.6,-8],[-87.6,9],[-87.6,26]]){
      block(x,z,.67,.67);shadow(x,z,2,2,.047)
      square(mould,x,.59,z,.73,1.15,.59)
      cyl(iron,x,2.38,z,.104,2.55,.058)
      for(let y of [1.21,1.34,3.42])cyl(iron,x,y,z,.155,.095,.134)
      lantern(x,3.62,z)
    }
    for(let s of [-1,1]){
      const x=port+s*4.19
      for(let k of [-1,1])for(let j of [-1,1])
        rod(iron,[x+k*.28,2.53,14.94+j*.28],[x-k*.17,5.04,14.94-j*.17],.038)
      lantern(x,5.04,14.94)
    }
  }
}
