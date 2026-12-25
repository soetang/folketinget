import * as T from 'three'
import {stable,stableShift} from './stable-plan.js'
import {rodBuilder} from '../render/rod.js'
import {buildStableHall,crossing} from './stable-hall.js'
import {buildStableBoxes,stallPositions} from './stable-boxes.js'
import {buildStableCoaches} from './stable-coaches.js'

const {gate}=stable
const white=0xddd8cc,frame=0x979994,iron=0x383934,oak=0x5c4331

function panelDoor({box},x,z,side){
  // Painted stops sit just forward of the panel faces.
  for(const k of [-1,1])box(white,x+k*.765,1.512,z-side*.079,.088,2.655,.142)
  box(white,x,2.896,z-side*.079,1.62,.114,.154)
  box(iron,x,1.51,z,1.46,2.66,.08)
  for(const s of [-1,1]){
    const u=x+s*.35
    box(white,u,1.5,z-side*.06,.688,2.61,.062)
    for(const [y,h] of [[.61,.62],[1.83,1.61]]){
      box(frame,u,y,z-side*.097,.53,h,.022)
      box(white,u,y,z-side*.12,.49,h-.04,.035)
    }
    box(oak,u-s*.27,1.27,z-side*.16,.053,.19,.04)
  }
}

// The 6 mm joints are less than a pixel wide from the entrance.
// Filter them with the paint while keeping the leaf and rails in relief.
function gateLeaves({box,paint,face}){
  const map=paint(512,32,c=>{
    c.fillStyle='#979994'
    c.fillRect(0,0,512,32)
    for(let i=0;i<10;i++){
      const x=i*51.2
      c.fillStyle='#555750'
      c.fillRect(x,0,1.84,32)
      c.fillStyle='#b2b4ac'
      c.fillRect(x+1.84,0,1,32)
    }
  })
  const boards=new T.MeshStandardMaterial({map,roughness:.79})
  for(const k of [-1,1]){
    const z=gate+k*.835
    box(frame,78.423,1.86,z,.069,3.31,1.664)
    face(boards,78.3825,1.86,z,1.664,3.31,-Math.PI/2)
  }
}

function oppositeGate(g){
  const {box,obj}=g
  gateLeaves(g)
  const half=new T.CircleGeometry(1,32,0,Math.PI)
  obj(half,new T.MeshBasicMaterial({color:0xd9d8c8}),78.46,3.54,gate,1.7,1.57,1,-Math.PI/2)
  for(let i=1;i<12;i++){
    const a=i*Math.PI/12
    box(frame,78.423,3.54+.77*Math.sin(a),gate+.84*Math.cos(a),1.69,.035,.05,-Math.PI/2,0,a)
  }
  box(iron,78.51,1.86,gate,.12,3.36,3.44)
  for(const k of [-1,1]){
    for(const h of [.3,1.06,3.41])box(frame,78.34,h,gate+k*.84,.092,.13,1.65)
  }
}

function visitorSign({paint,box,face}){
  const map=paint(512,384,c=>{
    c.fillStyle='#153756';c.fillRect(0,0,512,384)
    c.strokeStyle='#c2ab79';c.lineWidth=5;c.strokeRect(12,12,488,360)
    c.fillStyle='#fff5d5';c.textAlign='center';c.font='42px serif'
    c.fillText('DE KONGELIGE',256,100)
    c.font='60px serif';c.fillText('STALDE',256,181)
    c.font='36px serif';c.fillText('THE ROYAL STABLES',256,258)
    c.font='66px serif';c.fillText('←',256,342)
  })
  const z=gate+2.18
  box(oak,54.94,1.06,z,.09,.75,.98)
  face(new T.MeshStandardMaterial({map}),54.888,1.06,z,.935,.704,-Math.PI/2)
  for(const k of [-1,1]){
    box(iron,54.94,.78,z+k*.48,.065,1.18,.065)
    box(iron,54.94,.23,z+k*.48,.57,.07,.07)
  }
}

function passageFan({box,obj}){
  // Fitted blind fan under the passage ceiling, facing into the stables.
  const rod=rodBuilder(obj,6)
  const radius=1.5,spring=3.63
  const half=new T.CircleGeometry(1,32,0,Math.PI)
  obj(half,0x948d80,65.034,spring,gate,radius,1.34,1,Math.PI/2)
  for(const size of [.23,.64]){
    const band=new T.RingGeometry(size,size+.017,32,1,0,Math.PI)
    obj(band,frame,65.065,spring,gate,radius,1.34,1,Math.PI/2)
  }
  for(const k of [-1,1]){
    box(white,65.08,2.958,gate+k*1.61,.14,1.344,.18)
    box(frame,65.09,3.53,gate+k*1.61,.18,.1,.24)
  }
  const rim=new T.RingGeometry(1,1.08,32,1,0,Math.PI)
  obj(rim,frame,65.06,spring,gate,radius,1.34,1,Math.PI/2)
  box(frame,65.066,spring,gate,.084,.093,3.32)
  for(let i=1;i<10;i++){
    const a=i*Math.PI/10
    rod(frame,[65.055,spring+.31*Math.sin(a),gate+.345*Math.cos(a)],[65.055,spring+1.34*Math.sin(a),gate+radius*Math.cos(a)],.015)
  }
}

function entrance(g,facades){
  const {box}=g
  const stone=facades.stones
  // Carry the white lining 20 mm proud of the street and arcade shells.
  box(white,71.8,3.34,stable.far+.08,13.6,6.32,.2)
  box(white,71.8,5.51,gate,13.6,.24,5.08)
  box(white,64.91,4.495,gate,.22,1.79,5.08)
  crossing(g,gate)
  passageFan(g)
  for(const k of [-1,1]){
    // Continue the header face down to the marble caps beside each jamb.
    box(white,64.91,2.94,gate+k*2.12,.22,1.32,.84)
    box(white,60.345,1.9,gate+k*1.56,9.31,3.44,.08)
    box(frame,60.345,.32,gate+k*1.49,9.35,.28,.09)
    box(frame,56.34,1.89,gate+k*1.42,1.61,3.39,.088)
    for(let i=0;i<11;i++)box(0xb4b6b0,55.63+.143*i,1.89,gate+k*1.37,.136,3.34,.023)
    for(const y of [.42,1.18,3.36])box(frame,56.34,y,gate+k*1.33,1.59,.094,.069)
    // Butt both margins against the arcade paving at x=56.04.
    box(stone[10],60.52,.08,gate+k*1.39,8.96,.2,.42)
    panelDoor(g,62.76,gate+k*1.49,k)
  }
  box(white,60.345,3.54,gate,9.31,.14,3.2)
  oppositeGate(g)
  visitorSign(g)
}

export function buildStables(g,facades,options){
  g.flush()
  const hall=new T.Group()
  hall.position.x=stableShift
  options.out.add(hall)
  g.batch.scene=hall
  entrance(g,facades)
  // The freestanding visitor sign lies inside the covered walk.
  options.block(54.94+stableShift,gate+2.18,.57,1.03)
  const detail=new T.Group()
  hall.add(detail)
  // The lining is fixed. show() selects the aisle from the camera position alone.
  hall.userData.fixedShell=detail.userData.fixedShell=true
  buildStableHall(g,stable,detail)
  buildStableBoxes(g,facades,options)
  buildStableCoaches(g,facades,options)
  g.flush()
  g.batch.scene=options.out
  function populate(makeHorse){
    for(const {x,z,yaw,feeding,variant} of stallPositions){
      const horse=makeHorse({variant,feeding})
      horse.position.set(x,.19,z)
      horse.rotation.y=yaw
      detail.add(horse)
      horse.updateWorldMatrix(true,false)
    }
  }
  // The return hides the long aisle behind a solid wall from Ridebanen.
  function show({x,z}){
    detail.visible=x>50.9&&x<79.5+stableShift&&z>65&&z<141
  }
  return {populate,show}
}
