import * as T from 'three'
import {salonModels,buildSofa,makeTub} from './conversation-interior.js'
import {fittings} from './office-plan.js'
import {wallParts} from './wall-parts.js'

const P=Math.PI,sides=[-1,1]
const cloth=0x46534b,paper=0xe6dcc4

export function furnishOffices(geometry,timber){
  const {box,shadow}=geometry
  const models=officeSalon(geometry),bindings=bookFabric(geometry.paint)
  for(const [kind,u,d,w,l,r=0] of fittings){
    const z=-d,run=wallParts(box,u,z,r)
    shadow(u,z,w*1.52,l*1.52,.036)
    switch(kind){
      case 'books':case 'files':
        cabinets(geometry,timber,bindings,kind,u,z,r,Math.max(w,l))
        break
      case 'bench':bench(run,timber);break
      case 'desk':desk(run,timber,shadow,u,z);break
      case 'bureau':dispatchDesk(geometry,timber,u,z);break
      case 'sofa':buildSofa(geometry,timber,u,z,r,models.fabric);break
      default:
        placeChairOrTable(geometry,timber,models,kind,u,z,r)
    }
  }
  portrait(geometry,timber)
  ceilingLights(geometry,timber)
}

function bench(run,{oak,walnut,edge}){
  run(walnut,0,.079,0,1.94,.098,.49)
  run(edge,0,.141,0,2.066,.028,.59)
  run(oak,0,.286,0,2.044,.264,.571)
  run(walnut,0,.426,0,2.1,.035,.61)
  for(const s of sides){
    run(edge,s*.501,.284,.287,.948,.203,.014)
    run(oak,s*.501,.284,.295,.914,.169,.012)
  }
  // Inset the pad under a piped edge, including the two exposed ends.
  run(cloth,0,.488,0,2.07,.091,.614)
  run(0x78816a,0,.531,0,2.078,.009,.62)
  run(cloth,0,.54,0,2.048,.013,.59)
  run(cloth,0,.76,-.23,2.07,.48,.12,-.1)
  run(0x78816a,0,.986,-.253,2.078,.009,.126,-.1)
}

// Plate 15: a small lozenge on the outside of the tub backs. Use a
// neutral ground so the vertex tints still describe the rolled edges.
function officeSalon(geometry){
  const map=geometry.paint(448,128,c=>{
    c.fillStyle='#fff';c.fillRect(0,0,448,128)
    c.strokeStyle='#c1b09c';c.lineWidth=2
    c.beginPath()
    for(let y=0;y<128;y+=32){
      for(let x=0;x<448;x+=32){
        c.moveTo(x,y+16);c.lineTo(x+16,y);c.lineTo(x+32,y+16)
        c.lineTo(x+16,y+32);c.closePath()
      }
    }
    c.stroke()
  })
  const tub=makeTub([0x99867c,0xad9988,0xa59383,0x726057,
    0x66544c,0xb7a393,0xc0ad9b,0xa79181])
  const fabric=new T.MeshStandardMaterial({map,color:0x99867c,roughness:.89})
  const woven=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.89})
  return {...salonModels(geometry),tub,fabric,woven}
}

// Retain the turned table under a darker lip and a shallow inset field.
// The objects on the small tray in the monochrome plate are indistinct.
function tableSet({cyl,orb},{brass,walnut},x,z){
  cyl(walnut,x,.791,z,.7,.005,.69,48)
  cyl(0x985e3d,x,.795,z,.646,.004,.646,48)
  cyl(brass,x,.804,z,.188,.014,.195,32)
  cyl(walnut,x,.813,z,.178,.005,.178,32)
  for(const s of sides){
    const u=x+s*.093
    cyl(paper,u,.847,z,.038,.063,.045)
    cyl(brass,u,.883,z,.046,.009,.038)
  }
  cyl(brass,x,.869,z-.063,.037,.107,.026)
  orb(brass,x,.929,z-.063,.023,.021,.023)
}

function placeChairOrTable(geometry,timber,models,kind,u,z,r){
  if(kind==='swivel')return swivelChair(geometry,timber,u,z,r)
  if(kind==='table')tableSet(geometry,timber,u,z)
  const finish=kind==='tub'?models.woven:models.finish
  geometry.obj(models[kind==='chair'?'sideChair':kind],finish,u,.03,z,1,1,1,r)
}

function ceilingLights(geometry,timber){
  for(const [x,z] of [[-31.4,-11.3],[-26.9,-11.3],[-20.2,-10.6],[-13.6,-10.2],
    [13.15,-10.45],[17.42,-10.3],[21.5,-11.4],[25.45,-10.3],[30.8,-10.6]])
    pendant(geometry,timber,x,z)
}

function pendant({box,orb,cyl},{brass,glow},x,z){
  box(brass,x,4.35,z,.028,1.3,.028)
  orb(brass,x,3.69,z,.27,.15,.27)
  for(let i=0;i<5;i++){
    const t=i*2*P/5,s=Math.sin(t),c=Math.cos(t)
    box(brass,x+.29*s,3.68,z+.29*c,.03,.044,.47,t)
    if(x===17.42){
      cyl(brass,x+.5*s,3.624,z+.5*c,.077,.069,.038)
      cyl(glow,x+.5*s,3.482,z+.5*c,.065,.22,.092)
    }else orb(glow,x+.5*s,3.56,z+.5*c,.083,.15,.083)
  }
}

function bookFabric(paint){
  const map=paint(256,512,c=>{
    c.fillStyle='#271813';c.fillRect(0,0,256,512)
    const bands=[[6,17,21,59,64],[8,55],[5,11,52,58],[11,16],[]]
    for(let row=0;row<6;row++){
      let x=0
      for(let i=0;x<256;i++){
        const k=i*i+row*13+i*row
        const width=256-x<30?256-x:12+k%12
        const y=row*85+4+k%13
        c.fillStyle=['#603426','#41332d','#283734','#754f33','#422322'][(k+i)%5]
        c.fillRect(x,y,width-1,85*row+84-y)
        c.fillStyle=k%3?'#ae8856':'#806041'
        for(const h of bands[(k+3*i)%5])c.fillRect(x+1,y+h,width-3,1+k%2)
        x+=width
      }
    }
  })
  return new T.MeshStandardMaterial({map})
}

function cabinets(g,wood,bindings,kind,x,z,r,w){
  const {box,face}=g
  const {oak,walnut,edge,field}=wood
  const run=wallParts(box,x,z,r),books=kind==='books',d=books?.17:.245
  run(walnut,0,books?1.24:1.31,0,w,books?2.22:2.08,d*2)
  for(const y of [books?.11:.23,2.36])run(oak,0,y,0,w,.14,2*d+.05)
  cabinetEnds(g,wood,run,books,x,z,r,w,d)
  run(edge,0,2.277,0,w,.031,2*d+.064)
  if(books){
    face(bindings,x+Math.sin(r)*.174,1.24,z+Math.cos(r)*.174,w-.1,2.1,r)
    for(let i=1;i<6;i++)run(edge,0,.19+i*.35,.185,w,.034,.029)
    return
  }
  const c=Math.cos(r),s=Math.sin(r)
  const raise=(u,y,v,width)=>field(x+c*u+s*v,y,z-s*u+c*v,width,.831,.022,r)
  filingCabinet(run,raise,wood,w,d)
}

function cabinetEnds({face,shade,shadow},{oak,field},run,books,x,z,r,w,d){
  // The return ends are the first surfaces visible from the vestibules.
  const c=Math.cos(r),s=Math.sin(r)
  const back=books?.26:r===P?.36:.34
  for(const a of sides){
    const u=a*w/2
    field(x+c*u,1.3,z-s*u,2*d-.069,1.94,.022,r+a*P/2)
    face(shade,x+c*u-s*(back-.003),1.21,z-s*u-c*(back-.003),.64,2.95,r)
    shadow(x+c*(u-a*.09),z-s*(u-a*.09),.79,.79,.037)
    run(oak,u-a*.028,1.29,d,.056,2.02,.051)
  }
}

function filingCabinet(run,raise,{oak,walnut,brass,edge},w,d){
  for(const s of sides)for(const a of sides)run(walnut,s*(w/2-.09),.095,a*.185,.074,.13,.074)
  const n=Math.round(w/.58)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    run(oak,u,1.30,d,w/n-.018,1.98,.031)
    const handle=u+(i%2?-1:1)*(w/n/2-.078)
    for(const y of [.81,1.78]){
      run(walnut,u,y,d+.019,w/n-.119,.857,.014)
      raise(u,y,d+.026,w/n-.145)
      run(edge,u,y-.424,d+.029,w/n-.119,.014,.017)
    }
    run(brass,handle,1.21,d+.023,.037,.091,.018)
    run(brass,handle,1.225,d+.043,.042,.032,.026)
  }
}

function desk(run,wood,shadow,x,z){
  const {oak,edge,walnut,brass}=wood
  run(oak,0,.796,0,1.86,.064,.89)
  run(edge,0,.746,0,1.8,.044,.84)
  for(const s of sides){
    const u=.615*s
    shadow(x+u,z,.915,1.32,.038)
    run(walnut,u,.38,0,.476,.7,.76)
    run(oak,u,.091,0,.5,.092,.796)
    run(edge,u,.149,0,.493,.024,.782)
    wood.field(x+u,.433,z+.38,.398,.487,.024)
    wood.field(x+s*.853,.433,z,.674,.487,.024,s*P/2)
    for(const y of [.21,.41,.61]){
      run(oak,.615*s,y,-.38,.449,.18,.035)
      run(brass,.615*s,y,-.41,.126,.032,.037)
    }
  }
  run(walnut,0,.669,0,.756,.116,.742)
  run(edge,0,.769,0,1.85,.012,.88)
  run(cloth,0,.832,0,1.06,.008,.62)
  run(paper,-.13,.84,.019,.32,.01,.42)
  run(walnut,.605,.862,.09,.38,.07,.45)
  run(paper,.605,.866,.095,.361,.048,.453)
  run(brass,.15,.847,0,.012,.014,.2)
}

// Plate 19: the left panel holds notices. Files stand under the two
// short trays; taller piles occupy the wide bank on the right.
function dispatchDesk(g,timber,x,z){
  const {box}=g,{oak,edge,walnut}=timber
  box(oak,x,.787,z,3.54,.086,1.54)
  box(edge,x,.74,z,3.49,.029,1.49)
  for(const a of [-1,0])dispatchSupport(g,timber,x+1.42*a,z)
  ledgerEnd(g,timber,x+1.42,z)
  box(walnut,x,1.335,z,2.83,1.01,.04)
  box(edge,x,1.867,z,2.9,.054,.59)
  // Narrow crosswise pockets visible end-on in plate 19.
  const end=wallParts(box,x+1.423,z,P/2)
  for(const a of sides)end(oak,a*.251,1.335,.078,.024,1.01,.156)
  for(let i=0;i<9;i++){
    const y=.841+i*.111
    end(edge,0,y,.077,.478,.022,.154)
    if(i!==3)end(paper,.012*(i%3-1),y+.032,.096,.409,.042,.156)
  }
  for(const a of sides){
    const run=wallParts(box,x,z,a<0?P:0)
    dispatchFiles(run,timber)
    for(const s of sides){
      const u=s*.78
      run(cloth,u,.834,.53,.73,.008,.42)
      run(paper,u,.844,.53,.32,.012,.36)
      run(walnut,u+.229*s,.849,.52,.014,.022,.253)
      run(timber.brass,u+.229*s,.85,.64,.016,.024,.038)
      run(walnut,u+.53*s,.86,.54,.123,.06,.106)
      run(timber.brass,u+.53*s,.906,.54,.07,.032,.07)
    }
    // Low stationery tray between the writing pads.
    run(walnut,0,.852,.46,.39,.044,.3)
    run(paper,-.017,.902,.472,.327,.056,.253)
    run(paper,.012,.942,.49,.294,.024,.267)
    dispatchLamp(g,timber,x+a*.75,z,a)
  }
}

// Plate 19: short feet, framed pedestal fronts and a narrow drawer
// band under the writing surface. Both long sides are working faces.
function dispatchSupport({box,shadow},{oak,walnut,field,brass},x,z){
  box(walnut,x,.463,z,.51,.562,1.43)
  for(const a of sides){
    const v=z+a*.715,r=a<0?P:0
    field(x,.398,v,.431,.353,.026,r)
    box(oak,x,.659,v,.457,.109,.032)
    box(brass,x,.66,v+a*.028,.098,.021,.036)
    field(x+a*.255,.462,z,1.345,.473,.025,a*P/2)
    for(const s of sides){
      const u=x+s*.207
      box(oak,u,.117,v-a*.049,.072,.174,.071)
      shadow(u,v-a*.049,.39,.45,.038)
    }
  }
}

// Plate 19: an open book shelf below the right-hand desktop edge.
// Recess it into the existing pedestal footprint, clear of the aisle.
function ledgerEnd({box,shadow},{walnut,oak,field},x,z){
  box(walnut,x,.39,z-.21,.51,.72,1.01)
  for(const s of sides){
    box(oak,x+s*.232,.39,z+.505,.046,.72,.42)
    field(x+s*.255,.39,z-.21,.924,.625,.023,s*P/2)
    shadow(x,z+s*.503,.88,.92,.038)
  }
  box(oak,x,.174,z+.505,.418,.044,.42)
  for(let i=0;i<4;i++){
    const u=x-.153+i*.1,h=[.415,.458,.37,.487][i]
    box(i%2?walnut:cloth,u,.196+h/2,z+.49,.089,h,.36)
    box(paper,u,.196+h/2,z+.672,.068,h-.025,.008)
  }
}

function dispatchFiles(run,{oak,walnut,brass}){
  for(const u of [-1.4,-.54,.26,1.4])run(oak,u,1.335,.15,.046,1.01,.26)
  run(walnut,-.97,1.335,.257,.81,1.01,.042)
  for(const [x,y,w,h] of [[-1.17,1.53,.32,.48],[-.78,1.5,.28,.46],[-.97,1.05,.68,.26]]){
    run(paper,x,y,.282,w,h,.006)
    run(brass,x,y+h/2-.022,.29,.018,.018,.01)
  }
  for(const y of [1.47,1.66])run(oak,-.14,y,.15,.75,.03,.26)
  for(const [u,y,w,h] of [[-.21,1.52,.52,.07],[-.04,1.698,.48,.046]]){
    run(paper,u,y,.163,w,h,.235)
    run(cloth,u,y+h/2+.005,.167,w+.015,.01,.238)
  }
  for(let i=0;i<8;i++){
    const u=-.45+i*.087,h=.49+i%3*.045
    run([cloth,walnut,0x76513a][i%3],u,.83+h/2,.154,.073,h,.242)
    run(paper,u,1.15,.278,.047,.075,.005)
  }
  dispatchTrays(run,oak)
}

function dispatchTrays(run,oak){
  const shelves=[.83,1.079,1.234,1.36,1.625]
  for(const [i,y] of shelves.entries()){
    run(oak,.83,y+.015,.15,1.09,.03,.26)
    for(const s of sides){
      const u=.83+s*(.25+.009*i),w=.47-.018*((i+s+2)%4)
      const h=[.172,.076,.056,.184,.128][i]*(s===1?.71:1)
      run(paper,u,y+.03+h/2,.165,w,h,.255)
      run(cloth,u,y+.035+h,.17,w+.012,.009,.26)
      if(h>.1)run(0xb69b77,u+.013,y+.03+h*.58,.294,w-.009,.006,.008)
    }
  }
}

function dispatchLamp({cyl,box},{brass,glow},x,z,s){
  cyl(brass,x,1.913,z,.091,.038,.06)
  cyl(brass,x,2.073,z,.015,.29)
  box(brass,x,2.21,z+s*.151,.032,.032,.32)
  cyl(brass,x,2.156,z+s*.3,.044,.092,.023)
  cyl(glow,x,2.052,z+s*.3,.152,.116,.048)
  cyl(brass,x,1.991,z+s*.3,.156,.012)
}

function swivelChair({box,cyl},{walnut,edge},x,z,r){
  const run=wallParts(box,x,z,r)
  for(const side of sides){
    run(walnut,side*.116,.113,0,.24,.065,.065)
    run(walnut,0,.113,side*.124,.065,.065,.25)
    run(edge,side*.211,.067,0,.05,.074,.05)
    run(edge,0,.067,side*.224,.05,.074,.05)
    run(walnut,side*.215,.71,-.214,.042,.56,.05,-.09)
  }
  cyl(walnut,x,.259,z,.054,.288,.041)
  cyl(edge,x,.385,z,.095,.052,.13)
  run(walnut,0,.424,0,.48,.052,.45)
  run(cloth,0,.493,.01,.49,.086,.446)
  run(walnut,0,.975,-.239,.494,.064,.057)
  run(cloth,0,.787,-.21,.396,.316,.079,-.09)
}

// Anonymous standing study in the position shown in plate 15.
function portrait({paint,face,box},{brass,walnut}){
  const canvas=paint(256,320,c=>{
    const g=c.createLinearGradient(0,0,100,320)
    g.addColorStop(0,'#2c2525');g.addColorStop(1,'#afa28b')
    c.fillStyle=g;c.fillRect(0,0,256,320)
    function dab(x,y,w,h,tone,t=0){
      c.fillStyle=tone;c.beginPath();c.ellipse(x,y,w,h,t,0,2*P);c.fill()
    }
    dab(135,192,66,119,'#212127')
    dab(120,67,31,43,'#a38c75')
    dab(119,74,25,33,'#c59874')
    dab(106,74,12,23,'#d7ad89')
    dab(117,69,6,3,'#493531')
    dab(103,69,3,3,'#493531')
    dab(110,90,8,2,'#774838')
    dab(121,117,9,24,'#ede5cf',.53)
    dab(169,185,26,76,'#303038',-.13)
    dab(95,184,19,12,'#c59874')
    dab(180,259,13,22,'#ac8061')
    c.fillStyle='#563626';c.fillRect(0,274,256,46)
    c.fillStyle='#dccbac';c.fillRect(28,263,102,19)
    for(let j=0;j<5000;j++){
      c.fillStyle=j%2?'#ffcd9115':'#1c13151c'
      c.fillRect(j*97%256,(j*17+Math.floor(j/256)*11)%320,3,6)
    }
  })
  // Plate 15: shallow painted field behind the frame, just above the dado.
  const panel=wallParts(box,15.28,-10.3,P/2)
  for(const a of sides){
    panel(0xefe9dc,1.73*a,2.73,.014,.044,3.22,.028)
    panel(0xefe9dc,0,2.73+1.588*a,.014,3.416,.044,.028)
  }
  // The framed portrait spans just over half the sofa in plate 15.
  // Leave the canvas recessed behind both the gilt lip and dark outer rail.
  panel(walnut,0,2.12,.046,1.32,1.68,.09)
  for(const s of sides){
    panel(brass,s*.584,2.12,.104,.032,1.54,.034)
    panel(brass,0,2.12+s*.754,.104,1.136,.032,.034)
    panel(walnut,s*.634,2.12,.093,.052,1.68,.093)
    panel(walnut,0,2.12+s*.814,.093,1.216,.052,.093)
  }
  face(new T.MeshStandardMaterial({map:canvas}),15.376,2.12,-10.3,1.14,1.48,P/2)
}
