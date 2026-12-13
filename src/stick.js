// Coordinates stay relative to the ring while the thumb is outside it.
// Only the finger that started the gesture can move or release the stick.
export function bindStick(ring, blocked, onStart) {
  const knob=ring.querySelector('span')
  let pointer=null, cx, cy, radius
  const movement={forward:0,side:0,reset}

  function reset(){
    if(pointer===null)return
    pointer=null
    movement.forward=movement.side=0
    ring.classList.toggle('held',false)
    knob.style.transform=''
  }
  function steer(e){
    if(pointer!==e.pointerId)return
    if(blocked()||(e.pointerType==='mouse'&&!e.buttons))return reset()
    const dx=e.clientX-cx,dy=e.clientY-cy
    const dist=Math.hypot(dx,dy),extent=Math.min(dist,radius)
    const scale=extent/Math.max(1,dist)
    knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`
    // A soft centre for lining up with a doorway, full speed at the rim.
    const input=Math.max(0,(extent/radius-.15)/.85)
    const speed=input*(.5+.5*input)/Math.max(1,dist)
    movement.forward=-dy*speed
    movement.side=dx*speed
  }
  ring.onpointerdown=e=>{
    if(pointer!==null||blocked()||e.button!==0)return
    const rect=ring.getBoundingClientRect()
    cx=rect.left+rect.width/2
    cy=rect.top+rect.height/2
    radius=rect.width*.32
    ring.setPointerCapture(e.pointerId)
    pointer=e.pointerId
    ring.classList.toggle('held',true)
    onStart()
    steer(e)
  }
  ring.onpointermove=steer
  ring.onpointerup=ring.onpointercancel=ring.onlostpointercapture=e=>{
    if(e.pointerId===pointer)reset()
  }
  return movement
}
