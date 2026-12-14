import * as T from 'three'
import {westAxis} from '../city/west-approach.js'

// Prins Jørgens Gård, looking east. The eight and ten regular bays
// flank a double bay. Its masonry is centred at -25, the portal is not.
export function prinsWall({rand,iron},{ashMaps,granite,mould,sandstone,chalk,bayGlass,panes}){
  const blocks=[0xddd2bb,0xeee2cd,0xe6d7bd].map((color,i)=>
    new T.MeshStandardMaterial({map:ashMaps[i],color,roughness:.92}))
  const joint=.007,corner=57/14
  const bays=[{z:-78.5+corner/2,width:corner}]
  add(-78.5+corner,-61,3)
  add(-61,-29,8,-8)
  add(-29,-21,1,0)
  add(-21,19,10,1)
  return bays

  function add(a,b,n,first){
    const width=(b-a)/n
    for(let i=0;i<n;i++){
      const centre=a+(i+.5)*width,axis=first===undefined?null:first+i
      const portal=axis===0,z=portal?westAxis:centre,mid=centre-z
      const build=(B,course)=>storey(B,course,axis,mid,width)
      const lower=axis===null?null:{mid,portal,build}
      bays.push({z,width,lower})
    }
  }

  function storey(B,course,axis,mid,width){
    const left=mid-width/2,right=mid+width/2
    if(axis===0){
      // The doorway fills |u|<2.45 to the underside of the belt.
      courses(B,left,-2.45+joint/2,0,9.8,24)
      courses(B,2.45-joint/2,right,0,9.8,24)
    }else{
      const door=axis===3||axis===9
      masonry(B,width,door)
      sash(B,4.4,7.37,1.7,6)
      sill(B)
      lintel(B)
      if(door)cellarDoor(B)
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
    sash(B,10.5,14,1.75,8)
    for(const s of [-1,1]){
      B(blocks[0],s*1.012,12.25,.214,.274,3.5,.461)
      B(sandstone,s*.918,12.25,.414,.086,3.5,.137)
    }
    B(blocks[2],0,14.22,.238,2.3,.44,.47)
    B(mould,0,14.51,.294,2.46,.14,.56)
    B(granite,0,14.64,.321,2.63,.12,.708)
  }

  // Cut the courses at the two reveals. At eye height the stone face
  // stays inside the 30 cm margin between the backing and the walk.
  function courses(B,left,right,base,top,rows){
    const h=(top-base)/rows
    for(let i=0;i<rows;i++){
      const n=Math.max(1,Math.round((right-left)/1.07+(i%2?.32:-.32)))
      let a=left
      for(let j=1;j<=n;j++){
        const b=j===n?right:left+(right-left)*(j+rand()*.42-.21)/n
        const stone=blocks[Math.floor(rand()*blocks.length)]
        B(stone,(a+b)/2,base+(i+.5)*h,.093,b-a-joint,h-joint,.24)
        a=b
      }
    }
  }

  function masonry(B,width,door){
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
      courses(B,-r,r,2,2.8,2)
      B(mould,0,.13,.11,2*r,.26,.29)
    }
    courses(B,-half,half,2.8,4.4,4)
    courses(B,-half,half,7.37,9.8,6)
    B(sandstone,0,2.75,.14,width,.15,.23)
    B(granite,0,2.86,.15,width,.072,.28)
  }

  function sash(B,base,top,width,rows){
    const h=top-base,y=(base+top)/2,r=width/2
    B(mould,0,y,.025,width+.24,h+.03,.07)
    B(bayGlass[Math.floor(rand()*3)],0,y,.081,width,h,.05)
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
