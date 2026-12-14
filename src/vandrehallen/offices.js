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
  for(const wing of officeWings){
    const {front,doors,rooms:row}=wing
    const start=row[0].from,end=row.at(-1).to,mid=(start+end)/2
    face(carpet,mid,.03,-10.15,end-start,6.3,0,-P/2)
    box(ivory,mid,5.1,-10.3,end-start,.2,6)
    for(const x of [start,end])wall(box,x,7.3,13.3,false)
    let left=start
    for(const x of doors){
      wall(box,7.33,left,x-1,true)
      entrance(geometry,joinery,rooms,x,front)
      left=x+1
    }
    wall(box,7.33,left,end,true)
    for(const room of row)windowWall(geometry,windowLight,room)
  }
  for(const part of partitions)partition(box,timber,part)
  furnishOffices(geometry,joinery)
}

// Pale field, low painted dado and a stepped shadow just below the ceiling.
// The same section returns into the smaller offices and the two vestibules.
function wall(box,at,start,end,cross){
  const w=end-start,mid=(start+end)/2
  const x=cross?mid:at,z=cross?-at:-mid,r=cross?0:P/2
  box(0xd0c8b7,x,2.5,z,w,5,.16,r)
  box(ivory,x,.515,z,w,.97,.18,r)
  for(const [m,y,h,d] of [[putty,.11,.16,.23],[putty,.974,.052,.216],
    [ivory,1.027,.058,.254],[ivory,4.52,.092,.218],[putty,4.76,.045,.276],
    [ivory,4.893,.222,.42]])box(m,x,y,z,w,h,d,r)
}

function partition(box,{oak,edge},{at,start,end,cross,gap}){
  if(gap===undefined)return wall(box,at,start,end,cross)
  wall(box,at,start,gap-.82,cross)
  wall(box,at,gap+.82,end,cross)
  const x=cross?gap:at,z=cross?-at:-gap,r=cross?0:P/2
  box(putty,x,3.8,z,1.64,2.4,.16,r)
  box(ivory,x,4.893,z,1.64,.222,.42,r)
  box(oak,x,2.61,z,1.74,.146,.271,r)
  box(edge,x,2.704,z,1.94,.054,.312,r)
  for(const a of sides){
    const u=x+(cross?.777*a:0),v=z+(cross?0:.777*a)
    box(oak,u,1.29,v,.115,2.58,.266,r)
    box(edge,u,1.29,v,.055,2.58,.287,r)
  }
}

function entrance({box,orb,shadow},wood,{marble},x,front){
  const {oak,walnut,brass,edge}=wood
  // Both hall slabs end at depth 7. The jambs run from the arched
  // opening through the old backing and meet the inside architrave.
  const near=front+.49,far=7.43,z=-(near+far)/2,length=far-near
  box(marble,x,.034,z,2,.016,length)
  for(const d of [near,far])box(brass,x,.043,-d,1.69,.005,.026)
  box(putty,x,3.85,-7.33,2,2.3,.16)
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

function windowWall({box,face},windowLight,{from,to,windows}){
  let left=from
  for(const x of windows){
    wall(box,13.3,left,x-1.11,true)
    left=x+1.11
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
  }
  wall(box,13.3,left,to,true)
}

// The scrolling all-over wool pattern visible under both the portrait
// group (plate 15) and the double writing desk (plate 19).
function officeCarpet(paint){
  const map=paint(192,192,c=>{
    c.fillStyle='#baa991';c.fillRect(0,0,192,192)
    for(const x of [0,96,192])for(const y of [0,96,192]){
      c.save();c.translate(x,y)
      for(let i=0;i<4;i++){
        c.rotate(P/2)
        c.beginPath();c.moveTo(0,-48)
        c.bezierCurveTo(10,-48,5,-25,19,-27)
        c.bezierCurveTo(31,-31,30,-15,22,-18)
        c.bezierCurveTo(11,-22,5,-10,0,0)
        c.lineWidth=3;c.strokeStyle='#97826d';c.stroke()
        c.fillStyle='#d3c3a9';c.beginPath();c.ellipse(0,-18,4,9,0,0,2*P);c.fill()
      }
      c.restore()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(28,8);map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:1})
}
