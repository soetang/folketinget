import {texturedTriangles} from '../render/mesh-surface.js'
import {westLink} from '../exterior/palace-links.js'
import {outerW,royalZ as entryZ} from '../exterior/palace-plan.js'
import {passagePlaster} from './passage-plaster.js'
import {palaceWalk,passageCourse} from './palace-walk.js'
import {sillWash} from '../exterior/vaults.js'
import {buildWestApproach,threshold} from './west-approach.js'
import {buildPrinsFixtures} from '../exterior/prins-wall.js'
import {westFlags,gallery,galleryEnd,wing,gable,loggia} from '../exterior/west-return.js'
import {buildCourtBronzes} from '../assets/sculptures/court-bronzes.js'
import {rodBuilder} from '../render/rod.js'
import * as T from 'three'
import {buildSlotskirke,stoneGrain} from './slotskirke.js'
import {buildThorvaldsensMuseum} from './thorvaldsens-museum.js'

const P=Math.PI
const port=(gable[0][0]+gable[1][0])/2,doorZ=(gable[0][1]+gable[1][1])/2
const stairLamp=4.195,soot=0x323331

// West court. Palace wall x=outerW; map calibration (x-8)/1.07, (z-19)/1.03.
export function buildWestCourt(geometry,facades,{block,bronze}){
  // Fine limewash; the extruded arch and box walls use different UV scales.
  const render=new T.MeshStandardMaterial({color:0xd9d3c9,roughness:.96})
  westEntrance(geometry,facades,block)
  buildWestApproach(geometry,facades,block)
  buildPrinsFixtures(geometry,facades,block)
  buildSlotskirke(geometry,facades,{block,render})
  const wash=sillWash(geometry)
  const glass=courtGlass(facades.panes)
  buildChapelLink(geometry,facades,block,render,wash,glass)
  paveCourt(geometry)
  buildThorvaldsensMuseum(geometry,{block})
  buildSouthGallery(geometry,facades,block,wash)
  const rod=rodBuilder(geometry.obj,10)
  buildSouthEntrance(geometry,facades,block,rod,glass[1])
  buildCourtBronzes(geometry,facades,{block,bronze,entryZ})
  buildCourtFurnishings(geometry,facades,block,rod)
}

// The seven lines over Dronningeporten use Roman V throughout. The three
// reconstructions and the original patron are set in larger capitals.
function dedication({paint,face}){
  const lines=[
    ['REGIAM HANC','CHRISTIANVS SEXTVS','EXSTRVXIT.'],
    ['INCENDIO FVNESTO POST LIV ANNOS VASTATAM'],
    ['DENVO ERIGI','CHRISTIANVS SEPTIMVS','IVSSIT.'],
    ['SPLENDIDAM RESTITVIT ET INTER PVBLICA VOTA'],
    ['DICAVIT','FREDERICVS SEXTVS','MDCCCXXVIII.'],
    ['ITERVM IGNE ABSVMPTAM IVSSV AVI RENOVATAM'],
    ['BENE ABSOLVIT','CHRISTIANVS DECIMVS','MCMXXVII']
  ]
  const map=paint(1536,704,c=>{
    const ground=c.createLinearGradient(0,0,0,704)
    ground.addColorStop(0,'#aaa191');ground.addColorStop(.12,'#e6e2d9')
    ground.addColorStop(1,'#eeeae1')
    c.fillStyle=ground;c.fillRect(0,0,1536,704)
    c.fillStyle='#333137'
    lines.forEach((parts,i)=>{
      const font=k=>'bold '+(k===1?68:55)+'px serif'
      const widths=parts.map((s,k)=>{
        c.font=font(k)
        return c.measureText(s).width
      })
      const margin=i===6?14:69
      const fit=(1536-2*margin)/(widths.reduce((a,b)=>a+b)+28*(parts.length-1))
      c.save();c.translate(margin,112+i*84);c.scale(fit,1)
      parts.forEach((s,k)=>{
        c.font=font(k);c.fillText(s,0,0);c.translate(widths[k]+28,0)
      })
      c.restore()
    })
  })
  map.anisotropy=8
  face(new T.MeshStandardMaterial({map,roughness:.89}),outerW-1.358,9.09,entryZ,3.9,1.82,-P/2)
}

// Portal coordinates: u right when facing the palace, v toward the court.
// The dressed reveals stop at the very first course of the rising apron.
function westEntrance(geometry,facades,block){
  const {box}=geometry,{ashMaps,granite,mould}=facades
  const B=(m,u,y,v,w,h,d,a=0)=>box(m,outerW-v,y,entryZ+u,w,h,d,-P/2,0,a)
  const stone=[0xe1d4bb,0xd4c3a6,0xe9dfca].map((color,i)=>
    new T.MeshStandardMaterial({color,map:ashMaps[i],roughness:.92}))
  // Carry the sill and both reveals right up to the arrival floor at x=outerW.
  B(mould,0,7.305,.2,4.9,4.99,.4)
  B(granite,0,threshold/2,.7,2.77,threshold,1.4)
  openLeaves(geometry,B)
  for(const s of [-1,1]){
    B(granite,s*1.9175,2.405,.675,1.065,4.81,1.35)
    for(let i=0;i<12;i++){
      B(stone[(i+1)%3],s*1.676,.2+i*.4,.895,.577,.392,1.01)
      B(stone[i%3],s*2.206,.2+i*.4,.9,.481,.392,.986)
    }
    B(stone[0],s*2.045,4.895,.882,.81,.19,.956)
  }
  for(const [y,h,w,v,m] of [
    [4.855,.09,3.28,1.09,granite],[4.945,.09,3.55,1.22,stone[1]],
    [5.04,.1,4.9,1.42,stone[0]],[5.225,.27,4.9,1.31,stone[1]],
    [5.395,.07,4.9,1.43,stone[2]],[5.465,.07,4.9,1.52,granite]
  ])B(m,0,y,(v+.4)/2,w,h,v-.4)
  westFanlight(geometry,facades,B,stone)
  westTablet(geometry,B,stone,facades)
  westPediment(geometry,B,stone,facades)
  for(const s of [-1,1])block(outerW-0.91,entryZ+s*1.915,.98,1.14)
}

// Open a quarter turn inward from the outer jambs. The former meeting
// stiles sit just outside the seam, with both panelled faces towards the walk.
function openLeaves({orb,iron,cyl},B){
  const paint=0x373c40,shadow=0x14191c,brass=0xb49857
  const raised=new T.MeshStandardMaterial({color:0x40464a,roughness:.48,emissive:0x181b1e})
  const h=4.8-threshold
  for(const s of [-1,1]){
    const leaf=(m,v,y,relief,w,height,d)=>B(m,s*(1.34-relief),y,v,d,height,w)
    leaf(paint,.7,threshold+h/2,0,1.37,h-.015,.084)
    for(const u of [.325,.968])for(const [y,height] of [
      [1.12,.47],[2.075,1.09],[3.32,1.07],[4.355,.5]
    ]){
      leaf(raised,u,y,.052,.493,height,.052)
      leaf(shadow,u,y,.084,.431,height-.066,.023)
      leaf(raised,u,y,.097,.366,height-.14,.024)
    }
    leaf(iron,.057,2.72,.078,.078,4.11,.07)
    leaf(brass,.092,1.91,.128,.052,.23,.031)
    orb(brass,outerW-0.092,1.93,entryZ+s*1.179,.045,.045,.045)
    for(const y of [1,2.72,4.44])cyl(iron,outerW-1.362,y,entryZ+s*1.38,.034,.22)
    if(s<0){
      leaf(brass,.325,2.09,.121,.339,.398,.028)
      for(let i=0;i<4;i++)leaf(0x756039,.325,2.18-i*.052,.137,i?.222:.147,.011,.005)
    }
  }
}

// Extrude in the plane of the elevation. Keep each carved stone within
// one ashlar texture, including the long, shallow tympanum.
function relief(obj,shape,m,y,back,front){
  const g=new T.ExtrudeGeometry(shape,{depth:front-back,bevelEnabled:false,curveSegments:24})
  g.computeBoundingBox()
  const {min,max}=g.boundingBox,{position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,
    .03+.94*(p.getX(i)-min.x)/(max.x-min.x),.03+.94*(p.getY(i)-min.y)/(max.y-min.y))
  obj(g,m,outerW-back,y,entryZ,1,1,1,-P/2)
}

function westFanlight({obj,iron},{panes,granite,mould,archRing},B,stone){
  const spring=5.5
  const spandrel=new T.Shape()
  spandrel.absarc(0,0,2.34,0,P,false)
  spandrel.lineTo(-2.45,0);spandrel.lineTo(-2.45,2.68)
  spandrel.lineTo(2.45,2.68);spandrel.lineTo(2.45,0);spandrel.closePath()
  relief(obj,spandrel,stone[0],spring,.4,1.22)
  // Recessed soffit, fillets and stepped archivolts.
  for(const [r,R,v,m] of [
    [1.63,1.79,1.09,stone[1]],[1.785,1.89,1.21,stone[2]],
    [1.885,2.03,1.25,granite],[2.025,2.105,1.34,stone[2]],
    [2.1,2.24,1.29,stone[0]],[2.235,2.35,1.4,stone[1]]
  ]){
    const arch=new T.Shape()
    arch.absarc(0,0,R,0,P,false);arch.absarc(0,0,r,P,0,true);arch.closePath()
    relief(obj,arch,m,spring,.41,v)
  }
  // Radial joints die into the courses at the two returns.
  for(let i=1;i<16;i++){
    const a=P*i/16,r=Math.min(2.67,2.44/Math.abs(Math.cos(a)))
    B(mould,2.292*Math.cos(a),spring+2.292*Math.sin(a),1.35,.112,.012,.107,a)
    B(granite,(r+2.35)/2*Math.cos(a),spring+(r+2.35)/2*Math.sin(a),1.22,r-2.35,.011,.01,a)
  }
  // Recessed glass reflects the open court behind the dark ironwork.
  // Local fill keeps the radial pattern legible under the deep archivolt.
  const glass=panes[2].clone()
  glass.color.setHex(0x687883)
  glass.emissive.setHex(0x384651)
  glass.roughness=.29
  obj(new T.CircleGeometry(1.65,48,0,P),glass,outerW-0.526,spring,entryZ,1,1,1,-P/2)
  for(const r of [.32,1.05,1.565])obj(archRing,iron,outerW-0.615,spring,entryZ,r,r,.93,-P/2)
  for(let i=1;i<12;i++){
    const a=P*i/12
    B(iron,.92*Math.cos(a),spring+.92*Math.sin(a),.606,1.22,.034,.052,a)
    B(iron,.155*Math.cos(a),spring+.155*Math.sin(a),.618,.31,.019,.04,a)
  }
  const curl=new T.TorusGeometry(.079,.014,5,12,1.84*P)
  for(let i=0;i<24;i++){
    const a=P*(i+.5)/24
    obj(curl,iron,outerW-0.627,spring+1.414*Math.sin(a),entryZ+1.414*Math.cos(a),1,1,1,-P/2,0,a)
  }
}

function westTablet(geometry,B,stone,{granite,mould}){
  // Bed the tablet on the same .4 m backing face as the fanlight.
  B(stone[1],0,8.99,.866,4.9,1.62,.932)
  B(stone[1],0,9.9,1.1,4.9,.2,.464)
  B(stone[2],0,9.09,1.337,3.92,1.82,.031)
  B(stone[2],0,8.16,1.351,4.17,.085,.224)
  dedication(geometry)
  for(const s of [-1,1]){
    // Paired fluted brackets either side of the marble inscription.
    B(stone[1],s*2.97,9.46,.944,1.05,1.08,.154)
    for(const x of [2.25,3.37]){
      B(stone[0],s*x,9.482,1.168,.446,.866,.428)
      for(const k of [-1,0,1])B(stone[1],s*x+k*.128,9.48,1.39,.06,.731,.041)
      for(const [y,w,h,v] of [[8.934,.415,.088,1.35],[9.027,.544,.098,1.46],[9.907,.56,.11,1.48]])
        B(stone[2],s*x,y,(v+.91)/2,w,h,v-.91)
      for(let j=-2;j<=2;j++)B(granite,s*x+j*.082,8.865,1.239,.054,.072,.16)
    }
  }
  for(const [y,w,h,v,m] of [
    [10.012,7.13,.1,1.48,stone[1]],[10.106,7.26,.088,1.59,stone[2]],
    [10.238,7.34,.176,1.54,stone[0]],[10.374,7.47,.096,1.67,mould],
    [10.461,7.58,.078,1.74,granite]
  ])B(m,0,y,(v+.86)/2,w,h,v-.86)
}

function westPediment({obj},B,stone,{granite,mould,scroll}){
  for(const s of [-1,1]){
    const u=s*1.59
    B(stone[1],u,12.25,.42,.87,3.5,.84)
    for(let i=0;i<6;i++)B(stone[i%3],u,10.96+i*.486,.85,.565,.482,.49)
    for(const [y,w,h,v] of [
      [10.57,.96,.14,1.22],[10.69,.795,.1,1.15],[10.771,.67,.062,1.18],
      [13.68,.67,.12,1.16],[13.84,.795,.2,1.2],[13.97,.94,.06,1.24]
    ])B(stone[0],u,y,(v+.38)/2,w,h,v-.38)
    for(const k of [-1,1])obj(scroll,stone[2],outerW-1.22,13.787,entryZ+u+k*.304,.73,.73,1,-P/2)
  }
  for(const [y,w,h,v,m] of [
    [14.046,4.13,.132,1.29,stone[0]],[14.165,4.21,.106,1.39,stone[2]],
    [14.26,4.23,.084,1.28,mould],[14.36,4.32,.116,1.44,stone[0]],
    [14.537,4.41,.238,1.39,granite],[14.72,4.58,.128,1.55,stone[1]],
    [14.842,4.78,.116,1.68,mould]
  ])B(m,0,y,v/2,w,h,v)
  for(let i=-16;i<=16;i++)B(stone[2],i*.126,14.253,1.34,.081,.099,.149)
  const g=new T.Shape()
  g.moveTo(-2.36,0);g.lineTo(2.36,0);g.lineTo(0,1.19);g.closePath()
  relief(obj,g,stone[0],14.9,.04,1.07)
  for(const s of [-1,1])for(const [span,rise,y,h,v,m] of [
    [1.74,.87,14.98,.11,1.3,granite],[1.98,.99,14.982,.133,1.41,stone[1]],
    [2.21,1.105,14.987,.15,1.56,stone[2]],[2.39,1.195,15.032,.105,1.7,mould]
  ])B(m,s*span/2,y+rise/2,v/2,Math.hypot(span,rise),h,v,-s*Math.atan2(rise,span))
}

// In view6, the two tall bays just left of the arch catch open sky;
// the lower lights face paving. Keep the shared palace glass intact.
function courtGlass(panes){
  return [
    [0x495056,0x20232a,.31],[0x738399,0x394659,.23]
  ].map(([color,fill,roughness])=>{
    const pane=panes[0].clone()
    pane.color.setHex(color)
    pane.emissive.setHex(fill)
    pane.roughness=roughness
    return pane
  })
}

// View6: intermittent ochre damp above the foot course, grey runs under
// the string. Use the chapel's grain without advancing the scene seed.
function linkPlaster(paint){
  const w=1024,h=192
  const map=paint(w,h,c=>{
    let seed=836
    const grit=()=>((seed=seed*16807%2147483647)/2147483647)-.5
    const grain=stoneGrain(w,h,grit)
    const wet=Float32Array.from({length:w},(_,x)=>.71+.27*Math.cos(x*.023)+.16*Math.sin(x*.057))
    const image=c.createImageData(w,h),p=image.data
    for(let j=0,i=0;j<h;j++)for(let x=0;x<w;x++,i++){
      const n=grain[i],run=grain[Math.floor(j/4)*w+x]
      const stain=wet[x]*Math.max(0,Math.min(1,(j/h-.78)*5-.38*n))
      const shade=Math.max(0,1-j/44)*Math.max(0,17-19*run)
      const tone=205+9*n+12*grit()-shade
      p[i*4]=tone-43*stain
      p[i*4+1]=tone-8-54*stain
      p[i*4+2]=tone-19-63*stain
      p[i*4+3]=255
    }
    c.putImageData(image,0,0)
  })
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.95})
}

// Both court doors carry a low stone tympanum between the raking caps.
function portalHead(){
  const profile=new T.Shape()
  profile.moveTo(-1.2,0);profile.lineTo(0,.27);profile.lineTo(1.2,0)
  return new T.ExtrudeGeometry(profile,{depth:.345,bevelEnabled:false})
}

// The low link, recessed 5.67 m from the square. A single opening, five bays
// per side and an eleventh attic window over the crown (view6).
function buildChapelLink(geometry,facades,block,render,wash,glass){
  const {surface,obj,box,face,cyl,shadow,iron,copper,green}=geometry
  const {linkBed,linkMasonry,stones,sandstone,chalk,panes,seamBox}=facades
  const granite=stones[0]
  const {axis:cx,z:cz,radius:r,depth,half,mid,width,left,right}=westLink
  const spring=5.04,top=15.5
  const ribs=[cz-half+.27,cz,cz+half-.27]
  const cut=0xbcb2a3,joint=0x8e867a,lead=0x454846
  const {bed,backing:linkBacking,vault,innerRib}=linkMasonry(depth,r,.145)
  const rib=innerRib(cut),foot=innerRib(granite)
  const plaster=linkPlaster(geometry.paint)
  const pediment=portalHead()
  buildPiers()
  buildPassage()
  for(const side of [-1,1])elevation(side)
  buildRoof()

  function buildPiers(){
    for(const s of [-1,1]){
      const span=cx-left-r,x=cx-r-span/2
      if(s>0)palaceWalk(geometry,facades,block,{cx,cz,r,render,linkBacking,top})
      else{
        linkBacking(render,-s,x,top/2,cz,span,top,depth)
        block(x-s*.08,cz,span+.16,depth+.52)
      }
      for(let i=0;i<9;i++)obj(bed,linkBed,cx+s*(r+.01),.28+i*.56,cz,.05,.548,depth-.01)
      for(const z of ribs){
        box(z===cz?rib:cut,cx+s*r,2.52,z,.15,5.04,.36)
        box(z===cz?foot:granite,cx+s*r,.48,z,.32,.96,.49)
      }
    }
  }

  function buildPassage(){
    const barrel=passagePlaster(geometry.paint,render,depth,P*r,'barrel')
    const arch=vault(barrel.material,cx,cz,spring,top)
    barrel.project(arch,(p,n,i)=>n.getY(i)<0&&[p.getZ(i)-half,r*Math.acos(T.MathUtils.clamp(p.getX(i)/r,-1,1))])
    for(const z of ribs)for(let i=0;i<30;i++){
      const a=(i+.5)*P/30
      box(z===cz?rib:cut,cx+r*Math.cos(a),spring+r*Math.sin(a),z,.142,.27,.36,0,0,a)
    }
    cyl(iron,cx,6.99,cz,.027,1.14)
    box(new T.MeshBasicMaterial({color:0xffe6ae}),cx,6.16,cz,.46,.54,.46)
    for(const s of [-1,1]){
      box(iron,cx,6.16+s*.29,cz,.56,.065,.56)
      for(const k of [-1,1])box(iron,cx+s*.23,6.16,cz+k*.23,.045,.58,.045)
    }
    face(surface('cobblestone_floor_01',1,3,0xaeaaa5),cx,.018,cz,2*r,depth,0,-P/2)
    shadow(cx,cz,9,21)
  }

  function pierEdge(s){
    return s<0?cx-left:right-cx
  }

  function elevation(side){
    const court=side>0
    const B=(m,u,y,v,w,h,d,a=0)=>box(m,cx+u,y,cz+side*(half+v),w,h,d,0,0,a)
    for(const s of [-1,1]){
      masonry(B,s,side)
      const last=pierEdge(s)-(right-westLink.walk)
      for(let i=0;i<5;i++)bay(B,s*(4.32+i*(last-4.32)/4),i===4,court)
    }
    if(side<0)for(let i=0;i<29;i++){
      const a=(i+.5)*P/29
      B(i===14?granite:cut,(r+.22)*Math.cos(a),spring+(r+.22)*Math.sin(a),.106,i===14?.69:.45,.292,.249,a)
    }
    attic(B,0,court)
    for(const [y,h,d,m] of [[11.91,.12,.27,joint],[12.04,.16,.51,sandstone],[12.18,.13,.71,lead],
      [12.59,.73,.26,copper],[13.02,.14,.46,lead]])B(m,mid-cx,y+2.41,.1,width,h,d)
    for(let i=-16;i<=16;i++)B(lead,mid-cx+i*width/33,15.01,.24,.027,.72,.053)
  }

  function attic(B,u,court){
    sash(B,u,court?12.61:13.06,1.74,court?1.4:1.26,3,court)
  }

  function railThickness(row,transom,rows){
    return row===0||row===transom||row===rows?.077:.026
  }

  function underSill(u,y,w,h,court){
    const side=court?1:-1
    const base=y-h/2
    const depth=y<3?.065:.026
    wash(cx+u,base-.145,cz+side*(half+depth),w+.57,y<3?.35:.98,court?0:P)
  }

  function windowPane(u,y,court){
    if(!court)return panes[Math.round(Math.abs(u))%3]
    if(y>3&&u<0&&u>-9)return glass[1]
    return glass[0]
  }

  function sash(B,u,y,w,h,rows,court){
    const half=court?2:3,transom=court?4:5
    const bar=y<3?0x9c988e:court?0xccc6b9:chalk
    B(joint,u,y,.045,w+.21,h+.24,.12)
    B(windowPane(u,y,court),u,y,.118,w,h,.043)
    for(let j=-half;j<=half;j++)B(bar,u+j*w/(2*half),y,.166,j%half?.027:.076,h+.04,.063)
    for(let j=0;j<=rows;j++){
      B(bar,u,y-h/2+h*j/rows,.169,w,railThickness(j,transom,rows),.069)
    }
    underSill(u,y,w,h,court)
    B(sandstone,u,y-h/2-.078,.17,w+.33,.14,.4)
  }

  function masonry(B,s,side){
    // On the street side the courses die against the dressed jamb.
    const edge=pierEdge(s),span=edge-r
    const run=side<0?span-.44:span
    if(side>0)passageCourse(B,plaster,s*(edge-span/2),1.6,.024,span,2.4,.066)
    else for(let j=0;j<5;j++)for(let k=0;k<11;k++)
      passageCourse(B,stones[8+(j+k)%4],s*(r+(k+.5)*span/11),.28+j*.56,.024,span/11-.012,.551,.066)
    for(const [y,h,d] of [[.22,.44,.17],[2.84,.12,.19],[2.97,.14,.28]])
      passageCourse(B,sandstone,s*(edge-run/2),y,.084,run,h,d)
    // The Slotspladsen elevation is coursed; the court is smooth render.
    if(side<0){
      for(let i=0;i<18;i++){
        const y=3.2+i*.57,start=y<=spring?r+.45:Math.sqrt(Math.max(0,(r+.45)**2-(y-spring)**2))
        B(joint,s*(edge+start)/2,y,.009,edge-start,.027,.02)
      }
      B(cut,s*(r+.22),spring/2,.095,.44,spring,.21)
      B(granite,s*(r+.22),spring,.14,.69,.19,.3)
    }
  }

  function sidePortal(B,u,court){
    if(u<0)B(iron,u,1.25,.094,1.86,2.5,.14)
    for(const k of [-1,1]){
      B(cut,u+k*1.01,1.31,.161,.18,2.62,.31)
      if(u<0)B(0x413b36,u+k*.45,1.22,.179,.86,2.32,.066)
      B(granite,u+k*.57,2.93,.19,1.24,.13,.43,-k*.216)
      if(court)B(cut,u+k*.61,3.012,.246,1.28,.072,.49,-k*.216)
    }
    B(cut,u,2.65,.18,2.55,.24,.46)
    if(court){
      obj(pediment,stones[7],cx+u,2.789,cz+half,1,1,1)
      B(sandstone,u,2.784,.243,2.62,.083,.51)
      B(joint,u,2.56,.23,2.21,.059,.4)
    }
  }

  function bay(B,u,door,court){
    if(door)sidePortal(B,u,court)
    else sash(B,u,court?1.46:1.47,1.76,court?1.02:1.19,3,court)
    // The court lights sit lower. Move the jambs, brackets and lintel with the sash.
    const bottom=court?4.44:4.645,top=court?9.12:9.675,mid=(top+bottom)/2
    sash(B,u,mid,1.76,top-bottom,court?6:8,court)
    for(const k of [-1,1]){
      B(cut,u+k*.99,mid,.11,.14,top-bottom+.26,.22)
      B(cut,u+k*.89,bottom-.275,.155,.23,.32,.29)
      B(sandstone,u+k*.98,top-.085,.165,.22,.46,.32)
    }
    B(joint,u,bottom-.135,.18,2.41,.12,.42)
    B(cut,u,top+.165,.16,2.27,.28,.32)
    B(sandstone,u,top+.285,.18,2.48,.093,.43)
    B(granite,u,top+.145,.204,.35,.37,.31)
    attic(B,u,court)
  }

  function buildRoof(){
    // The west copper hip rises 1.5 m from the wall head (25994919).
    const hip=new T.BoxGeometry(width,1.5,depth),p=hip.attributes.position
    for(let i=0;i<p.count;i++)if(p.getY(i)>0){
      p.setX(i,Math.sign(p.getX(i))*(width/2-half))
      p.setZ(i,0)
    }
    hip.computeVertexNormals()
    obj(hip,green,mid,top+.75,cz,1,1,1)
    const pitch=Math.atan2(1.5,half)
    for(let i=-21;i<=21;i++){
      const u=i*width/43,run=Math.min(half,width/2-Math.abs(u))
      for(const s of [-1,1])
        obj(seamBox,0x3e615b,mid+u,top+run*.75/half,cz+s*(half-run/2),
          .046,.054,run/Math.cos(pitch),0,s*pitch)
    }
    for(const s of [-1,1]){
      box(granite,cx+s*11.7,16.59,cz+2,1.31,1.79,1.26)
      box(lead,cx+s*11.7,17.51,cz+2,1.48,.12,1.42)
    }
  }
}

// Prins Jørgens Gård. Pale rectangular flags with dark setts marking out the square.
function paveCourt({paint,obj}){
  // ShapeGeometry UVs are in metres. Keep the diamond phase anchored
  // 20 m from the wall on the entrance axis, even at the stepped end.
  const period=12.8*Math.SQRT2
  const map=paint(1024,1024,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(1/period,1/period)
  map.offset.set((20-westLink.right)/period,.5+entryZ/period)
  map.anisotropy=8
  const shape=new T.Shape(westFlags(westLink).map(([x,z])=>new T.Vector2(x,-z)))
  obj(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({map}),0,0,0,1,1,1,0,-P/2)

  function draw(c){
    const image=c.createImageData(1024,1024),p=image.data
    let seed=7331
    const noise=()=>(seed=Math.imul(seed,1664525)+1013904223|0)/2147483648
    const grain=Float32Array.from({length:4096},noise)
    // Soft mineral patches, wrapped at the edges of the sheet.
    function cloud(x,y){
      const i=x>>4,j=y>>4,u=(x&15)/16,v=(y&15)/16
      const a=j*64,b=((j+1)&63)*64,k=(i+1)&63
      return (grain[a+i]*(1-u)+grain[a+k]*u)*(1-v)+(grain[b+i]*(1-u)+grain[b+k]*u)*v
    }
    for(let y=0,k=0;y<1024;y++)for(let x=0;x<1024;x++,k+=4){
      // 32 diagonal units per 40 cm course. Inset half a band from
      // the crossing and turn the bond a quarter turn on alternate panels.
      const u=x+y+1-512-16,v=y-x+512-16,a=u&1023,b=v&1023
      const grit=noise(),bloom=cloud(x,y)
      let tone,warm
      if(a>=992||b>=992){
        // Three rows of small, chipped grey setts, flush with the flags.
        const along=3*(a>=992?b:a),across=3*((a>=992?a:b)-992)
        const i=along&31,j=across&31
        const edge=Math.min(i,j,31-i,31-j)+1.4*grit
        const stone=grain[2048+(across>>5)*96+(along>>5)]
        tone=125+14*stone+11*grit+5*bloom-28*Math.max(0,1-edge/5)
        warm=-1+2*stone
      }else{
        const turn=(u^v)&1024
        const row=turn?a:b,run=(turn?b:a)+(row&32)
        const id=turn/2+(row>>5)*16+(run>>6)
        const i=run&63,j=row&31
        const edge=Math.min(i,j,64-i,32-j,a,b,992-a,992-b)
        // Dark fines stay in the joints and feather across the worn arrises.
        const joint=Math.max(0,1-edge*.8)
        tone=167+10*grain[id]+6*grit+8*bloom-joint*(35+10*bloom+9*grit)
        warm=3+4*grain[id+1024]
      }
      p[k]=tone+warm;p[k+1]=tone;p[k+2]=tone-1.35*warm;p[k+3]=255
    }
    c.putImageData(image,0,0)
  }
}

// South end (views 0 and 7). Only the stable and low return extend
// to the existing Ride crossing; the three-bay gallery ends earlier.
function buildSouthGallery({box,copper,obj},{stones,mould,sandstone,panes,chalk,dressedBox,dressedSheet},block,wash){
  const granite=stones[0],plaster=0xd4cbbd
  const base=dressedBox(dressedSheet(6,6,.46,'gallery'),sandstone.color)
  base.roughness=sandstone.roughness
  const courses=[[1.38,2.76,base,.22],[2.83,.21,granite,.52],[11.68,.19,mould,.46],[11.88,.21,granite,.7],[12.48,1,copper,.35],[13.03,.15,soot,.6]]
  const eave=13.5,lane=-85.59,joint=gable[3][1],crossing=41
  // Return the far jamb into the straight palace backing, rather than
  // leaving the 27 cm difference in the two projected wall feet open.
  const link=[gallery[0],gallery[1],[-57.65,galleryEnd],gallery[2],loggia,gallery[3]]
  solid(link,eave)
  solid([gable[0],gable[1],wing[2],gable[2],gable[3],wing[1]],eave)
  // Recess the lane face behind the five deep window reveals.
  solid([[lane+.2,wing[0][1]],wing[1],gable[3],gable[2],...wing.slice(2),[lane,joint],[lane+.2,joint]],eave)
  const stable=[wing[6],gallery[3],[gallery[3][0],crossing],[lane,crossing]]
  solid(stable,10.6)
  solid([gallery[3],loggia,[loggia[0],crossing],[gallery[3][0],crossing]],6.6)

  buildRoofs()

  // Five plain bays and the lower three dressed bays share one lane.
  // Keep collision out of the steps' side recesses and the crossing.
  function bounds(a,b,c,d){block((a+b)/2,(c+d)/2,b-a,d-c)}
  bounds(lane,wing[3][0],wing[0][1],joint)
  bounds(gable[0][0],gable[1][0],gable[1][1],wing[3][1])
  bounds(lane,loggia[0],joint,crossing)
  bounds(gallery[3][0],gallery[1][0],gallery[0][1],galleryEnd)
  const front=frame(gallery[0],gallery[1])
  for(const [y,h,m,d] of courses){
    const p=d/2
    for(const [a,b] of [[gable[0],gable[1]],[wing[0],wing[1]],[wing[2],wing[3]],
                        [wing[3],gallery[0]],[gallery[0],gallery[1]]]){
      const f=frame(a,b)
      f.put(m,f.length/2,y,-p/2,f.length,h,p)
    }
    if(y>2)box(m,lane-p/2,y,(wing[0][1]+joint)/2,p,h,joint-wing[0][1])
  }
  const windows=[[1.42,1.12,1.86],[6.26,3.68,2.14],[10.44,1.94,1.82]]
  for(let i=0;i<3;i++)for(const [y,h,w] of windows)courtWindow((i+.5)*front.length/3,y,h,w)
  plainReturn()
  dressedWing()

  function solid(points,height){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    obj(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),plaster,0,0,0,1,1,1,0,-P/2)
  }
  function buildRoofs(){
    // Keep the 314 gable exposed through the centre of the mansard.
    // The valley and ridge positions are inferred; the eaves and heights
    // are independent of the neighbouring Ride roof.
    const positions=[],uv=[],indices=[]
    const peak=[-64,14,29.61]
    for(let i=0;i<link.length;i++)
      panel([at(link[i],eave),at(link[(i+1)%link.length],eave),peak])
    finish(soot)
    roof(gable,[[port,15.5,doorZ],[-78.234,15.5,31.958]])
    const rim=[wing[0],wing[3],gallery[3],wing[6]]
    const fold=[[-84.4,21.6],[-71,22.1],[-71.5,34.3],[-84.5,34.6]]
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      panel([at(rim[i],eave),at(rim[j],eave),at(fold[j],15.7),at(fold[i],15.7)])
    }
    roof(fold,[[-78,16.4,28.2]],15.7)
    roof(stable,[[-77.96,13.5,35.634],[-77.96,13.5,crossing]],10.6)
    finish(copper)

    function at([x,z],y){return [x,y,z]}
    function panel(points){
      const i=positions.length/3
      for(const [x,y,z] of points){
        positions.push(x,y,z)
        uv.push(x,z+y)
      }
      indices.push(i,i+2,i+1)
      if(points.length===4)indices.push(i,i+3,i+2)
    }
    function finish(material){
      obj(texturedTriangles(positions,uv,indices),material,0,0,0,1,1,1)
      positions.length=uv.length=indices.length=0
    }
    function roof(points,[u,v=u],y=eave){
      const [a,b,c,d]=points.map(p=>at(p,y))
      panel([a,b,u]);panel([c,d,v])
      panel(u===v?[b,c,u]:[b,c,v,u])
      panel(u===v?[d,a,u]:[d,a,u,v])
    }
  }

  function frame([x,z],[u,v]){
    const length=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const point=(a,b)=>[x+c*a+s*b,z-s*a+c*b]
    function put(m,a,y,b,w,h,d){
      const [X,Z]=point(a,b)
      box(m,X,y,Z,w,h,d,yaw)
    }
    return {length,yaw,point,put}
  }
  function courtWindow(x,y,h,w){
    const {put,point,yaw}=front,[X,Z]=point(x,-.01)
    if(y<2){
      const [u,v]=point(x,-.38)
      block(u,v,w+.57,.64)
    }
    wash(X,y-h/2-.2,Z,w+.76,.91,P+yaw)
    put(mould,x,y,-.14,w+.4,h+.35,.25)
    put(panes[0],x,y,-.3,w,h,.14)
    for(let j=-2;j<=2;j++)put(chalk,x+j*w/4,y,-.4,j%2?.04:.09,h,.1)
    const n=Math.round(h/.47)
    for(let j=0;j<=n;j++)put(chalk,x,y-h/2+j*h/n,-.41,w,j===0||j===n?.09:.048,.11)
    for(let s of [-1,1])put(granite,x,y+s*(h/2+.12),-.38,w+.55,.18,.55)
    if(y===6.26)put(sandstone,x,8.48,-.46,3.02,.18,.69)
  }

  function plainReturn(){
    const start=wing[0][1],depth=joint-start,pitch=depth/5
    for(const [b,t,m] of [[0,.89,base],[1.99,2.76,base],[2.76,4.3,plaster],
                           [7.3,9.1,plaster],[11.1,eave,plaster]]){
      box(m,lane+.1,(b+t)/2,start+depth/2,.2,t-b,depth)
    }
    for(let i=0;i<5;i++){
      const z=start+(i+.5)*pitch
      for(const [y,h,n] of [[1.44,1.1,3],[5.8,3,6],[10.1,2,4]]){
        const pier=(pitch-1.68)/2
        for(const s of [-1,1])box(y<2?base:plaster,lane+.1,y,z+s*(.84+pier/2),.2,h,pier)
        laneWindow(lane+.15,z,y,h,n,i)
      }
    }
  }

  function laneWindow(x,z,y,h,n,i){
    wash(x-.16,y-h/2-.12,z,2.1,.77,-P/2)
    box(panes[i%3],x,y,z,.06,h,1.68)
    const bar=y<2?mould:chalk
    for(let k=-2;k<=2;k++)box(bar,x-.056,y,z+k*.41,.05,h,k%2?.032:.063)
    for(let j=0;j<=n;j++)box(bar,x-.06,y-h/2+h*j/n,z,.05,j===n-2?.082:.04,1.68)
    box(mould,x-.112,y-h/2-.062,z,.31,.124,1.87)
  }

  function dressedWing(){
    const depth=crossing-joint,mid=joint+depth/2
    box(sandstone,lane-.04,3.2,mid,.08,6.4,depth)
    for(let i=1;i<=9;i++)box(mould,lane-.09,i*.64,mid,.023,.025,depth)
    for(const y of [1.32,6.4,10.5])box(granite,lane-.12,y,mid,.25,.19,depth)
    for(let i=0;i<3;i++){
      const z=joint+(i+.5)*depth/3
      for(const [y,h,n] of [[3.95,3.68,8],[8.65,3.12,6]]){
        box(granite,lane-.11,y,z,.12,h+.32,2)
        laneWindow(lane-.19,z,y,h,n,i)
        box(sandstone,lane-.17,y+h/2+.18,z,.34,.19,2.32)
      }
    }
  }
}

// Højesteret: five courses wrap the foot; the upper flight fits between the
// inner column bases. Each rail post lands the same distance behind a nosing.
function southSteps({box,iron},{mould,sandstone,stones},block,rod){
  const rise=.178,run=.31,toe=doorZ-5.25
  for(let i=0;i<14;i++){
    const depth=doorZ-toe-i*run,width=i<5?14.4-i*.46:4.39
    box(stones[i%2?7:1],port,(i+.5)*rise,doorZ-depth/2,width,rise,depth)
  }
  block(port,doorZ-2.625,14.4,5.25)
  for(const s of [-1,1]){
    const x=port+s*2
    const postZ=i=>toe+i*run+.11,grip=i=>[x,(i+1)*rise+.8,postZ(i)]
    for(const i of [4,7,10,13])rod(iron,[x,(i+1)*rise,postZ(i)],grip(i),.023)
    rod(iron,grip(4),grip(13),.032)
    rod(iron,grip(13),[x,14*rise+.8,doorZ-.9],.032)
    // Stone cheeks return behind the projecting lantern plinths.
    box(mould,port+s*4.21,1.245,doorZ-1.44,4.03,.71,2.88)
    box(sandstone,port+s*2.87,1.86,doorZ-1.9,1.35,.52,.8)
    box(sandstone,port+s*stairLamp,2.45,doorZ-2,1.3,1.7,1)
  }
}

function buildSouthEntrance(geometry,facades,block,rod,glass){
  const {box,orb,cyl,obj,gold}=geometry
  const {stones,mould,sandstone,scroll,masks,maskStone,archRing}=facades
  const granite=stones[0]
  southSteps(geometry,facades,block,rod)
  box(soot,port,5.72,doorZ-.27,4.55,6.48,.46)
  for(const s of [-1,1])doorAndColumns(s)
  fanlightAndPediment()

  function doorAndColumns(s){
    const x=port+s*1.07
    box(0x413730,x,5.64,doorZ-.57,2.08,6.29,.19)
    for(let j=0;j<3;j++)for(let k of [-1,1]){
      box(0x261f1e,x+k*.47,3.56+j*2.08,doorZ-.678,.85,1.83,.065)
      box(0x39312b,x+k*.47,3.56+j*2.08,doorZ-.734,.68,1.64,.075)
    }
    orb(gold,port+s*.23,3.72,doorZ-.89,.066,.089,.092)
    for(let offset of [2.91,5.51]){
      const a=port+s*offset
      box(sandstone,a,2.42,doorZ-.75,1.43,1.64,1.5)
      geometry.face(geometry.shade,a,6.99,doorZ-.03,3.15,9.1,P)
      cyl(sandstone,a,6.99,doorZ-.79,.52,7.42,.43)
      for(let [y,r,h] of [[3.26,.71,.18],[3.46,.63,.21],[10.49,.55,.19],[10.72,.69,.34]])
        cyl(granite,a,y,doorZ-.79,r,h)
      box(granite,a,11,doorZ-.8,1.55,.26,1.52)
      for(let k of [-1,1])obj(scroll,sandstone,a+k*.51,10.71,doorZ-1.44,1.68,1.68,2)
    }
    obj(scroll,mould,port+s*4.23,9.81,doorZ-.26,3.5,3.5,1.8)
    obj(masks[1],maskStone,port+s*4.23,9.81,doorZ-.39,1,1,1,P)
  }

  function fanlightAndPediment(){
    // View0: the iron fan stands clear of the glass, within a dark reveal.
    const reveal=new T.Shape()
    reveal.absarc(0,0,2.32,0,P,false)
    reveal.absarc(0,0,2.08,P,0,true)
    reveal.closePath()
    obj(new T.ExtrudeGeometry(reveal,{depth:.67,curveSegments:18,bevelEnabled:false}),
      stones[5],port,8.79,doorZ-.82,1,1,1)
    obj(new T.CircleGeometry(2.14,36,0,P),glass,port,8.79,doorZ-.31,1,1,1,P)
    for(let i=0;i<=10;i++){
      const a=i*P/10
      box(soot,port+1.06*Math.cos(a),8.79+1.06*Math.sin(a),doorZ-.68,2.14,.074,.094,0,0,a)
    }
    for(const r of [.86,2.15])obj(archRing,soot,port,8.79,r>2?doorZ-.84:doorZ-.72,r,r,r)
    for(let [y,w,h] of [[8.81,4.88,.19],[11.22,12.64,.28],[11.57,13.06,.36]])
      box(granite,port,y,doorZ-.95,w,h,1.95)
    // F-view0/7: the dark bed projects beyond the triangular infill.
    box(stones[5],port,11.88,doorZ-1.1,13.48,.2,2.25)
    const pediment=new T.Shape()
    pediment.moveTo(-6.7,0);pediment.lineTo(0,1.77);pediment.lineTo(6.7,0)
    obj(new T.ExtrudeGeometry(pediment,{depth:2,bevelEnabled:false}),sandstone,port,11.94,doorZ-1.9,1,1,1)
    for(let s of [-1,1])box(stones[7],port+s*3.35,12.9,doorZ-1.08,7.08,.24,2.33,0,0,-s*.258)
  }
}

function buildCourtFurnishings(geometry,facades,block,rod){
  const {obj,cyl,orb,shadow,box,iron,green}=geometry
  const {granite,scroll}=facades
  buildLanterns()
  // Two court views constrain the near spacing and the museum end;
  // intervening posts are obscured. Keep the wide opening before the lamp.
  const z=21
  for(const x of [-86,-87.6,-89.2,-94.1]){
    cyl(granite,x,.33,z,.2,.66,.185)
    orb(granite,x,.65,z,.185,.135,.185)
    shadow(x,z,1,1,.012)
    block(x,z,.4,.4)
  }

  function buildLanterns(){
    const glass=new T.MeshStandardMaterial({color:0xddd8bc,emissive:0x413c2c,roughness:.24})
    function lantern(x,y,z){
      cyl(iron,x,y,z,.105,.12,.15,6)
      cyl(glass,x,y+.31,z,.14,.5,.25,6)
      for(let j=0;j<6;j++){
        const a=j*P/3,pt=(r,h)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
        rod(iron,pt(.14,.05),pt(.258,.57),.019)
      }
      cyl(iron,x,y+.59,z,.305,.07,.31,6)
      cyl(green,x,y+.73,z,.303,.22,.065,6)
      orb(iron,x,y+.91,z,.059,.09,.059)
    }

    function standard(x,z,offset){
      block(x,z,.58,.58);shadow(x,z,2,2,.047)
      cyl(granite,x,.55,z,.29,1.1,.26)
      cyl(iron,x,2.01,z,.092,1.84,.054)
      for(const y of [1.14,2.81])rod(iron,[x,y-.045,z],[x,y+.045,z],.125)
      if(offset){
        rod(iron,[x,2.9,z],[x+.09,3.15,z],.05)
        rod(iron,[x+.07,3.15,z],[x+offset,3.15,z],.05)
      }else{
        rod(iron,[x,2.9,z],[x,3.15,z],.05)
        for(const s of [-1,1])obj(scroll,iron,x+s*.125,2.9,z,.73,.73,.73)
      }
      lantern(x+offset,3.15,z)
    }

    for(const x of [-82.4,-64.6])standard(x,-56.7,0)
    for(const z of [-42,-24.5,-7,9.5,26.5])standard(-93.6,z,.34)
    for(const s of [-1,1]){
      const x=port+s*stairLamp
      for(const y of [3.34,5])box(iron,x,y,doorZ-2,.49,.08,.49)
      for(const k of [-1,1])for(const j of [-1,1]){
        const foot=[x+k*.19,3.36,doorZ-2+j*.19]
        rod(iron,foot,[x+k*.19,4.98,doorZ-2+j*.19],.029)
        rod(iron,foot,[x-k*.19,4.98,doorZ-2+j*.19],.018)
        rod(iron,foot,[x+k*.19,4.98,doorZ-2-j*.19],.018)
      }
      lantern(x,5.04,doorZ-2)
    }
  }
}
