import * as T from 'three'
import {officeWings,partitions} from './office-plan.js'
import {furnishOffices} from './office-interior.js'

const P=Math.PI,ivory=0xefe9dc,putty=0xc9bdab
const sides=[-1,1]

export function buildOffices(geometry,timber,rooms,windowLight){
  const {box,face}=geometry
  // Lighter cut of the same oak in the borrowed hall light.
  const lining=timber.panelFinish(0x98643f,.43)
  lining.emissive.setHex(0x241811)
  const joinery={...timber,lining,field:timber.raisedField(lining,.46)}
  const carpet=officeCarpet(geometry.paint)
  const crown=officeCornice(geometry),wall=officeWall(geometry)
  for(const wing of officeWings){
    const {front,doors,rooms:row}=wing
    const start=row[0].from,end=row.at(-1).to,mid=(start+end)/2
    face(carpet,mid,.03,-10.15,end-start,6.3,0,-P/2)
    box(ivory,mid,5.1,-10.3,end-start,.2,6)
    // Continuous plaster over the window and door heads in both wings.
    crown(7.33,start,end,true,-1)
    crown(13.3,start,end,true,1)
    for(const x of [start,end]){
      wall(x,7.3,13.3,false)
      crown(x,7.33,13.3,false,x===start?1:-1)
    }
    let left=start
    for(const x of doors){
      wall(7.33,left,x-1,true)
      entrance(wall,geometry,joinery,rooms,x,front)
      left=x+1
    }
    wall(7.33,left,end,true)
    for(const room of row)windowWall(wall,geometry,windowLight,room)
  }
  for(const part of partitions){
    partition(wall,box,timber,part)
    for(const side of sides)crown(part.at,part.start,part.end,part.cross,side)
  }
  furnishOffices(geometry,joinery)
}

// Fitted plaster section: a small picture rail, a recessed band and
// a cove turning out to meet the ceiling. Depth is from the wall axis.
// Sloping shoulders meet the perpendicular returns without coplanar shelves.
function officeCornice({obj,texturedTriangles}){
  const section=[
    [4.464,.079],[4.49,.112,putty],[4.527,.112,ivory],[4.545,.092,0xf6efdf],
    [4.56,.092,putty],[4.585,.082,ivory],[4.716,.082,0xe0d8c8],
    [4.739,.132,0xb7a990],[4.762,.14,ivory],[4.782,.129,0xf9f3e7],
    [4.797,.117,putty],[4.841,.125,ivory],[4.886,.151,ivory],
    [4.918,.194,ivory],[4.933,.21,putty],[5.01,.21,ivory]
  ]
  const points=[],indices=[],colors=[],tint=new T.Color()
  for(let i=1;i<section.length;i++){
    const [y,d]=section[i-1],[top,depth,color]=section[i],n=points.length/3
    points.push(-.5,y,d,.5,y,d,.5,top,depth,-.5,top,depth)
    indices.push(n,n+1,n+2,n,n+2,n+3)
    tint.setHex(color)
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
  }
  const shape=texturedTriangles(points,null,indices,colors)
  const moulding=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
  return (at,start,end,cross,side)=>{
    const mid=(start+end)/2,turn=cross?0:P/2
    obj(shape,moulding,cross?mid:at,0,cross?-at:-mid,end-start,1,1,side>0?turn:turn+P)
  }
}

// Plate 19: keep the plaster bare above the cupboards. Let the light
// fall away at the cornice and rail, fading to the header colour at seams.
function officeWall({paint,box}){
  const map=paint(256,256,c=>{
    c.fillStyle='#d0c8b7';c.fillRect(0,0,256,256)
    const light=c.createRadialGradient(128,117,0,128,117,128)
    light.addColorStop(0,'#fff6df38')
    light.addColorStop(.8,'#fff6df0c')
    light.addColorStop(1,'#fff6df00')
    c.fillStyle=light;c.fillRect(0,0,256,256)
    const edge=c.createLinearGradient(0,26,0,203)
    for(const [p,a] of [[0,.22],[.06,.08],[.23,0],[.8,0],[.96,.06],[1,.15]])
      edge.addColorStop(p,`rgba(89,68,46,${a})`)
    c.fillStyle=edge;c.fillRect(0,0,256,256)
  })
  const finish=new T.MeshStandardMaterial({map,roughness:1})
  // Sample the upper half of the same wash across the door heads.
  const upper=map.clone()
  upper.repeat.y=.47;upper.offset.y=.53
  const head=new T.MeshStandardMaterial({map:upper,roughness:1})
  return (at,start,end,cross,headHeight=0)=>{
    const w=end-start,mid=(start+end)/2
    const x=cross?mid:at,z=cross?-at:-mid,r=cross?0:P/2
    if(headHeight)return box(head,x,5-headHeight/2,z,w,headHeight,.16,r)
    box(finish,x,2.5,z,w,5,.16,r)
    box(ivory,x,.515,z,w,.97,.18,r)
    box(putty,x,.974,z,w,.052,.216,r)
    box(ivory,x,1.027,z,w,.058,.254,r)
    skirting(box,x,z,w,r)
  }
}

// The solid apron shares the pier axis. Run the shoe and cap through
// below each sill, stopping the higher dado courses at the sash trim.
function skirting(box,x,z,w,r){
  box(putty,x,.11,z,w,.16,.23,r)
  box(0xb8aa95,x,.051,z,w,.042,.252,r)
  box(ivory,x,.197,z,w,.026,.244,r)
}

function partition(wall,box,{oak,edge},{at,start,end,cross,gap}){
  if(gap===undefined)return wall(at,start,end,cross)
  wall(at,start,gap-.82,cross)
  wall(at,gap+.82,end,cross)
  const x=cross?gap:at,z=cross?-at:-gap,r=cross?0:P/2
  wall(at,gap-.82,gap+.82,cross,2.4)
  box(oak,x,2.61,z,1.74,.146,.271,r)
  box(edge,x,2.704,z,1.94,.054,.312,r)
  for(const a of sides){
    const u=x+(cross?.777*a:0),v=z+(cross?0:.777*a)
    box(oak,u,1.42,v,.115,2.32,.266,r)
    box(edge,u,1.42,v,.055,2.32,.287,r)
    box(oak,u,.13,v,.115,.21,.314,r)
    box(edge,u,.2475,v,.115,.025,.326,r)
  }
}

function entrance(wall,{box,orb,shadow},wood,{marble},x,front){
  const {oak,walnut,brass,edge}=wood
  // Both hall slabs end at depth 7. The jambs run from the arched
  // opening through the old backing and meet the inside architrave.
  const near=front+.49,far=7.43,z=-(near+far)/2,length=far-near
  box(marble,x,.034,z,2,.016,length)
  for(const d of [near,far])box(brass,x,.043,-d,1.69,.005,.026)
  wall(7.33,x-1,x+1,true,2.3)
  box(walnut,x,2.61,z,2,.18,length)
  reveal(box,wood,x,near,far)
  for(const d of [near,far]){
    box(walnut,x,2.737,-d,2.18,.042,.151)
    box(edge,x,2.642,-d,2.12,.176,.13)
    box(oak,x,2.754,-d,2.24,.05,.18)
  }
  for(const a of sides){
    box(oak,x+a*.938,1.28,z,.19,2.5,length)
    for(const d of [near,far]){
      box(edge,x+a*.928,1.29,-d,.19,2.52,.137)
      box(wood.lining,x+a*.924,1.29,-d,.112,2.52,.154)
      box(walnut,x+a*1.014,1.29,-d,.023,2.52,.168)
    }
    // Panel each face of the oak leaf, folded into the deep reveal.
    const u=x+a*.781,v=-near-.42
    box(oak,u,1.28,v,.082,2.45,.825)
    for(const b of sides){
      for(const [y,h] of [[.498,.612],[1.68,1.334]]){
        box(walnut,u+b*.045,y,v,.018,h,.661)
        box(edge,u+b*.054,y,v,.016,h-.052,.609)
        box(oak,u+b*.061,y,v,.012,h-.111,.55)
      }
    }
    box(brass,u-a*.054,1.14,v-.33,.046,.2,.063)
    orb(brass,u-a*.119,1.16,v-.33,.066,.042,.044)
    // Keep the darkest cores under timber, leaving the marble axis clear.
    shadow(x+a*.865,z,.87,length*1.24,.044)
    shadow(u,v,.54,.99,.044)
  }
}

// Only the long throats have a full bay beyond the folded doors.
// Leave the short returns clear of the backs of the leaves.
function reveal(box,{lining,walnut,edge,field},x,near,far){
  const start=near+.87,span=far-start,z=-(start+far)/2
  for(const a of sides){
    box(edge,x+a*.821,1.276,-near,.027,2.492,.071)
    box(lining,x+a*.829,1.276,-far,.044,2.492,.089)
    box(lining,x+a*.422,2.522,-(near+far)/2,.837,.029,far-near)
    if(span<.52)continue
    for(const d of [start,far-.077])box(edge,x+a*.834,1.277,-d,.04,2.494,.069)
    for(const y of [.123,.91,2.441])box(lining,x+a*.835,y,z,.028,.093,span-.065)
    for(const [y,h] of [[.515,.66],[1.676,1.41]]){
      box(walnut,x+a*.839,y,z,.016,h,span-.179)
      for(const b of sides)
        field(x+a*.829,y,z+b*(span-.19)/4,(span-.242)/2,h-.029,.022,-a*P/2)
    }
  }
  for(const d of [near,far,start])box(edge,x,2.502,-d,1.638,.034,.054)
}

function windowWall(wall,{box,face},windowLight,{from,to,windows}){
  let left=from
  for(const x of windows){
    wall(13.3,left,x-1.11,true)
    left=x+1.11
    skirting(box,x,-13.3,2.22,0)
    box(ivory,x,.35,-13.48,2.22,.7,.52)
    box(ivory,x,4.64,-13.48,2.22,.72,.52)
    box(putty,x,2.49,-13.73,2.22,3.58,.08)
    face(windowLight,x,2.49,-13.676,2.12,3.58)
    for(const a of sides){
      box(ivory,x+a*1.07,2.49,-13.45,.08,3.58,.46)
      box(putty,x+a*1.025,2.49,-13.53,.036,3.58,.119)
    }
    for(let i=-1;i<=1;i++)box(ivory,x+i*.509,2.49,-13.606,i?.034:.069,3.58,.099)
    for(let i=0;i<8;i++)box(ivory,x,.737+i*.5,-13.59,2.11,i%7?.033:.076,.074)
    box(ivory,x,.709,-13.38,2.37,.078,.565)
    box(putty,x,.638,-13.18,2.29,.061,.147)
    sashTrim(box,x)
  }
  wall(13.3,left,to,true)
}

// Both dado courses end against the outer step. Return the plaster
// lining down to the sill without narrowing the opening.
function sashTrim(box,x){
  for(const s of sides){
    box(putty,x+s*1.126,2.514,-13.188,.1,3.532,.096)
    box(ivory,x+s*1.121,2.514,-13.15,.079,3.532,.052)
  }
  box(putty,x,4.323,-13.188,2.352,.086,.096)
  box(ivory,x,4.318,-13.15,2.321,.076,.052)
}

// The scrolling all-over wool pattern visible under both the portrait
// group (plate 15) and the double writing desk (plate 19).
function officeCarpet(paint){
  const map=paint(192,192,c=>{
    c.fillStyle='#baa991';c.fillRect(0,0,192,192)
    // Each vine runs from a flower to the centre of the adjacent diamond.
    c.lineWidth=2.5;c.strokeStyle='#97806b'
    for(const x of [0,96,192])for(const y of [0,96,192]){
      c.save();c.translate(x,y)
      for(let i=0;i<4;i++){
        c.rotate(P/2)
        c.beginPath();c.moveTo(5,5)
        c.bezierCurveTo(16,26,38,8,39,29)
        c.bezierCurveTo(40,39,28,40,28,32)
        c.bezierCurveTo(28,27,34,27,34,31)
        c.moveTo(38,24);c.bezierCurveTo(42,34,49,33,48,48)
        c.moveTo(18,16);c.bezierCurveTo(5,15,4,36,16,33)
        c.bezierCurveTo(23,31,18,23,15,27);c.stroke()
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(-15,-18,15,-18,0,0)
        c.moveTo(20,16);c.bezierCurveTo(25,4,39,5,39,5)
        c.bezierCurveTo(34,12,29,14,20,16)
        c.fillStyle='#d3c1a6';c.fill()
        c.beginPath();c.ellipse(0,46,3,7,0,0,2*P)
        c.fillStyle='#a18a72';c.fill()
      }
      c.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(28,8);map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:1})
}
