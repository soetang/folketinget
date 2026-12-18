import {galleryStart} from './west-return.js'
import {westLink} from './palace-links.js'
import {outerW,royalZ} from './palace-plan.js'
import {sillWash} from './vaults.js'
import * as T from 'three'
import {rodBuilder} from '../render/rod.js'

const sideAxis=royalZ+3.5+8.5*(galleryStart-royalZ-3.5)/10,landing=1.65

// Prins Jørgens Gård, looking east. The eight and ten regular bays
// flank a double bay. Its portal stays .5 m off the centre of the masonry.
export function prinsWall(geometry,{ashMaps,granite,mould,sandstone,glazing,bayGlass,panes}){
  const {rand,iron}=geometry,wash=sillWash(geometry)
  const blocks=[0xd2c4ac,0xeee2cd,0xe6d7bd].map((color,i)=>
    new T.MeshStandardMaterial({map:ashMaps[i],color,roughness:.92}))
  // The foot of the pale wall has a darker, less even splash course.
  const weathered=blocks[0].clone()
  weathered.color.setHex(0xb4a995)
  const joint=.011,corner=57/14
  const bays=[{z:-78.5+corner/2,width:corner}]
  add(-78.5+corner,westLink.rear,3)
  add(westLink.rear,royalZ-4.5,8,-8)
  add(royalZ-4.5,royalZ+3.5,1,0)
  add(royalZ+3.5,galleryStart,10,1)
  return bays

  function add(a,b,n,first){
    const width=(b-a)/n
    for(let i=0;i<n;i++){
      const centre=a+(i+.5)*width,axis=first===undefined?null:first+i
      const portal=axis===0,z=portal?royalZ:centre,mid=centre-z
      const build=(B,course)=>storey(B,course,axis,mid,width,z)
      const lower=axis===null?null:{mid,portal,build}
      bays.push({z,width,lower})
    }
  }

  function storey(B,course,axis,mid,width,z){
    const left=mid-width/2,right=mid+width/2
    if(axis===0){
      // The doorway fills |u|<2.45 to the underside of the belt.
      courses(B,left,-2.45+joint/2,0,9.8,24)
      courses(B,2.45-joint/2,right,0,9.8,24)
    }else{
      const door=axis===3||axis===8,raised=axis===9
      masonry(B,width,door,raised)
      sash(B,z,4.4,7.37,1.7,6)
      sill(B)
      wash(outerW-.224,4.21,z,2.91,1.19,-Math.PI/2)
      lintel(B)
      if(axis===8)liftDoor(B)
      else if(door)cellarDoor(B)
      else if(raised)sideDoor(B)
      else grate(B)
    }

    // One continuous step to the upper windows, behind the portal casing.
    B(mould,mid,9.86,.13,width,.12,.34)
    B(sandstone,mid,10.06,.166,width,.28,.458)
    B(granite,mid,10.3,.214,width,.2,.642)
    B(mould,mid,10.45,.26,width,.1,.79)
    for(let j=0;j<5;j++){
      const y=10.85+j*.7
      course(left,-1.035,y,.7,j)
      course(1.035,right,y,.7,j)
    }
    sash(B,z,10.5,14,1.75,8)
    for(const s of [-1,1]){
      B(blocks[0],s*1.012,12.25,.214,.274,3.5,.461)
      B(sandstone,s*.898,12.25,.414,.086,3.5,.137)
    }
    B(blocks[2],0,14.22,.238,2.3,.44,.47)
    B(mould,0,14.51,.294,2.46,.14,.56)
    B(granite,0,14.64,.321,2.63,.12,.708)
  }

  // Cut the courses at the two reveals. At eye height the stone face
  // stays inside the 30 cm margin between the backing and the walk.
  function courses(B,left,right,base,top,rows,cut=0){
    const h=(top-base)/rows
    for(let i=0;i<rows;i++){
      const n=Math.max(1,Math.round((right-left)/1.07+(i%2?.32:-.32)))
      let a=left
      for(let j=1;j<=n;j++){
        const b=j===n?right:left+(right-left)*(j+rand()*.42-.21)/n
        const stone=blocks[Math.floor(rand()*blocks.length)]
        // Clip the bond at the raised jambs without changing the stone stream.
        const y=base+(i+.5)*h
        if(cut){
          lay(stone,a,Math.min(b,-cut),y)
          lay(stone,Math.max(a,cut),b,y)
        }else lay(stone,a,b,y)
        a=b
      }
    }

    function lay(stone,a,b,y){
      if(b-a<=joint)return
      const damp=y<.85&&(y<.4||stone===blocks[0])
      B(damp?weathered:stone,(a+b)/2,y,.093,b-a-joint,h-joint,.24)
    }
  }

  function masonry(B,width,door,raised){
    const half=width/2,r=door?.82:.8
    for(const s of [-1,1]){
      const a=s*(half+r)/2,w=half-r
      courses(B,a-w/2,a+w/2,0,2.8,7)
      const u=s*(half+.91)/2,span=half-.91
      courses(B,u-span/2,u+span/2,4.4,7.37,7)
      B(mould,a,.13,.11,w,.26,.29)
    }
    if(!door){
      B(granite,0,.3,.09,2*r,.6,.28)
      if(raised)courses(B,-r,r,.6,landing,2)
      else courses(B,-r,r,2,2.8,2)
      B(mould,0,.13,.11,2*r,.26,.29)
    }
    courses(B,-half,half,2.8,4.4,4,raised?r:0)
    courses(B,-half,half,7.37,9.8,6)
    if(raised){
      for(const s of [-1,1])belt(s*(half+r)/2,half-r)
    }else belt(0,width)

    function belt(u,w){
      B(sandstone,u,2.75,.14,w,.15,.23)
      B(granite,u,2.86,.15,w,.072,.28)
    }
  }

  // The ninth bay has a flat head just under the sash, not a cellar pediment.
  function sideDoor(B){
    const height=3.92-landing,y=landing+height/2
    B(iron,0,y,.041,1.34,height,.09)
    B(0x323331,0,y,.093,1.21,height-.08,.05)
    for(const s of [-1,1]){
      B(sandstone,s*.733,y,.127,.166,height,.25)
      B(mould,s*.641,y,.154,.04,height,.096)
    }
    for(const [h,b] of [[.62,1.78],[1.3,2.53]]){
      B(iron,0,b+h/2,.12,1.04,h,.038)
      B(0x323331,0,b+h/2,.143,.94,h-.1,.027)
    }
    B(iron,.515,2.68,.16,.057,.21,.098)
    B(granite,0,4.065,.124,1.61,.29,.26)
    B(mould,0,3.951,.166,1.49,.07,.224)
  }

  function sash(B,z,base,top,width,rows){
    const chalk=glazing.paint
    const h=top-base,y=(base+top)/2,r=width/2
    B(mould,0,y,.025,width+.24,h+.03,.07)
    glazing.glaze(bayGlass[Math.floor(rand()*3)],outerW,z,-Math.PI/2,base+.045,top-.045,width,rows,{depth:.106})
    for(const s of [-1,1]){
      if(rows===6)B(sandstone,s*(r+.056),y,.113,.112,h,.266)
      B(chalk,s*(r-.034),y,.136,.076,h,.064)
      B(chalk,s*r/2,y,.123,.032,h-.02,.05)
    }
    B(chalk,0,y,.157,.091,h,.074)
    // Four below the rail: two above downstairs and four above upstairs.
    for(let j=0;j<=rows;j++){
      const rail=j===0||j===4||j===rows
      B(chalk,0,base+.045+j*(h-.09)/rows,.143,width-.04,rail?.09:.034,.073)
    }
  }

  function sill(B){
    B(mould,0,4.27,.202,2.54,.12,.46)
    B(granite,0,4.371,.223,2.74,.094,.59)
    for(const s of [-1,1]){
      B(sandstone,s*.99,4.05,.206,.216,.33,.29)
      B(granite,s*.99,4.155,.244,.284,.121,.318)
    }
  }

  function lintel(B){
    B(mould,0,7.41,.171,1.98,.095,.24)
    B(sandstone,0,7.74,.149,2,.58,.23)
    for(const s of [-1,1]){
      B(blocks[1],s*.158,7.72,.228,.307,.588,.185)
      B(granite,s*1.019,7.59,.22,.186,.87,.297)
      B(mould,s*1.019,7.24,.242,.218,.096,.328)
      B(sandstone,s*1.019,7.885,.26,.271,.175,.397)
    }
    B(mould,0,8.021,.212,2.55,.113,.496)
    B(granite,0,8.14,.235,2.71,.12,.611)
  }

  function grate(B){
    B(iron,0,1.3,.031,1.61,1.42,.056)
    B(panes[2],0,1.3,.076,1.48,1.4,.041)
    for(let i=-2;i<=2;i++)B(granite,i*.36,1.3,.116,i===0?.066:.032,1.39,.052)
    for(const y of [1.07,1.53])B(granite,0,y,.123,1.47,.038,.06)
    for(let i=-4;i<=4;i++)B(iron,i*.174,1.3,.167,.029,1.4,.044)
    for(const y of [.76,1.84])B(iron,0,y,.188,1.55,.048,.036)
    B(granite,0,.578,.135,1.74,.079,.26)
    B(sandstone,0,2.048,.115,1.82,.12,.254)
  }

  // No. 9, one bay left of the Statsministeriet steps. The closed lift
  // doors have three panels per leaf and paired plates on the middle row.
  function liftDoor(B){
    const green=0x19332d
    B(iron,0,1.17,.041,1.65,2.34,.09)
    for(const s of [-1,1]){
      const u=s*.388
      B(green,u,1.145,.093,.764,2.25,.042)
      for(const y of [.42,1.11,1.8]){
        B(iron,u,y,.121,.576,.574,.036)
        B(green,u,y,.137,.485,.483,.03)
      }
      B(0xb49857,u,1.11,.156,.148,.148,.018)
      B(sandstone,s*.852,1.16,.124,.144,2.32,.224)
      B(blocks[1],s*.549,2.735,.18+s*.004,1.14,.36,.26,-s*.19)
      B(granite,s*.563,2.924,.215+s*.004,1.16,.065,.32,-s*.19)
    }
    B(mould,0,2.37,.143,1.87,.15,.233)
    B(sandstone,0,2.563,.205,2.21,.236,.253)
    B(iron,.13,2.526,.352,.075,.075,.143)
    B(iron,.13,2.48,.415,.189,.04,.14)
  }

  function cellarDoor(B){
    B(iron,0,1.41,.041,1.65,2.82,.09)
    for(const s of [-1,1]){
      B(0x323331,s*.376,1.36,.095,.72,2.72,.073)
      for(const y of [.68,2.02])B(iron,s*.376,y,.141,.56,1.12,.055)
      B(granite,s*.813,1.36,.122,.132,2.72,.246)
      B(granite,s*.475,3.011,.202+s*.006,.985,.096,.318,-s*.245)
    }
    B(sandstone,0,2.676,.162,1.84,.134,.223)
  }
}

// The stair turns along the wall toward the gallery. The landing meets
// the recessed leaf; the flight clears the wall's low projecting courses.
export function buildPrinsFixtures(geometry,facades,block){
  const {box,iron,obj}=geometry,{granite,stones}=facades
  const rod=rodBuilder(obj,8)
  const x=outerW-1.02,head=sideAxis+1,run=.33,rise=landing/10
  const toe=head+9*run
  block(x,(sideAxis-1+toe)/2,1.8,toe-sideAxis+1)
  const course=(landing-.13)/4
  for(let i=0;i<4;i++)box(stones[8+i],x,(i+.5)*course,sideAxis,1.73,course,1.95)
  box(granite,x+.04,landing-.065,sideAxis,1.88,.13,2)
  for(let i=0;i<9;i++){
    const z=head+(i+.5)*run,h=landing-(i+1)*rise
    box(stones[8+i%4],x,h/2-.032,z-.025,1.62,h-.064,run)
    box(granite,x,h-.032,z,1.69,.064,run)
  }
  for(const s of [-1,1]){
    const post=i=>{
      const y=landing-i*rise,z=head+i*run-.075,u=x+s*.712
      rod(iron,[u,y-.022,z],[u,y+.85,z],.022)
      return [u,y+.85,z]
    }
    const a=post(0),b=post(9)
    rod(iron,a,b,.027)
  }
  ironStands(geometry,block)
}

// Narrow pairs on separate feet, with a heavier end post by the apron.
// The gaps between stands are narrower than a walker's shoulders.
function ironStands({obj,cyl,iron},block){
  const x=outerW-9.55,start=-13.4,first=-12.05,pitch=.78,count=13
  const bend=new T.TorusGeometry(.14,.021,6,8,Math.PI)
  for(let i=0;i<count;i++){
    const z=first+i*pitch
    obj(bend,iron,x,.69,z,1,1,1,-Math.PI/2)
    for(const s of [-1,1]){
      cyl(iron,x,.041,z+s*.14,.065,.082,.049,8)
      cyl(iron,x,.375,z+s*.14,.021,.63,.021,8)
    }
  }
  const last=first+(count-1)*pitch
  block(x,(first+last)/2,.13,last-first+.41)
  block(x,start,.26,.26)
  cyl(iron,x,.075,start,.13,.15,.112,10)
  cyl(iron,x,.586,start,.093,.88,.066,10)
  cyl(iron,x,1.048,start,.105,.056,.105,10)
  cyl(iron,x,1.114,start,.078,.084,.027,10)
}
