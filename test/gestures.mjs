import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MathUtils } from 'three'
import { bindStick } from '../src/stick.js'

const world = readFileSync(new URL('../src/world.js',import.meta.url),'utf8')
function section(start,end){
  const i=world.indexOf(start),j=world.indexOf(end,i)
  assert(i>=0 && j>i,`${start} -> ${end}`)
  return world.slice(i,j)
}
const atlas={hidden:true}, canvas={focus(){focuses++},setPointerCapture(){}}
let focuses=0,dialog=false
const events={}
const listen=(type,fn)=>events[type]=fn
const makeButton=(x,y)=>({
  setPointerCapture(){},
  getBoundingClientRect:()=>({left:77+x*50,top:677+y*50,width:46,height:46})
})
const buttons=[makeButton(0,0),makeButton(-1,1),makeButton(0,1),makeButton(1,1)]
const [up,left,back,right]=buttons
const knob={style:{}}
const ring={...makeButton(0,0),classList:{toggle(){}},querySelector:()=>knob,
  getBoundingClientRect:()=>({left:30,top:630,width:140,height:140})}
const document={
  addEventListener:listen,querySelector:()=>dialog,querySelectorAll:()=>buttons,
  body:{classList:{toggle(){}}}
}
const app=new Function('canvas','document','addEventListener','$','T','bindStick',`
  let onblur,onresize,resize,keys={},yaw=0,pitch=0,drag=null,tm=0,last=0,mode='inside'
  const C={position:{}}
  ${section('let pulses={},auto=0',"\nlet mode='outside'")}
  ${section('function tick(now)','let steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)')}
    return {f,s,distance:Math.hypot(dx,dz)}
  }
  return {
    step:()=>tick(last+25),view:()=>[yaw,pitch],blur:onblur,
    modalReset:clearControls
  }
`)(canvas,document,listen,id=>id==='stick'?ring:atlas,{MathUtils},bindStick)
function send(el,type,id,x=0,y=0,t=0,pointerType='touch',buttons=1){
  el['on'+type]({type,pointerId:id,clientX:x,clientY:y,timeStamp:t,pointerType,buttons,button:0})
}
const start=(el,id,x=100,y=700)=>send(el,'pointerdown',id,x,y)
const slide=(el,id,x,y,t=16)=>send(el,'pointermove',id,x,y,t)
const end=(el,id,type='pointerup')=>send(el,type,id)
const key=(code,type='keydown')=>events[type]({code,preventDefault(){}})
const near=(x,y)=>assert(Math.abs(x-y)<1e-10,`${x} != ${y}`)
function movement(f=0,s=0){
  const step=app.step()
  assert.deepEqual([step.f,step.s],[f,s])
  near(step.distance,(f||s)?2.95*.025:0)
}

// Second canvas contact and its implicit capture loss cannot steal/cancel look.
start(up,1); start(canvas,2,0,0); start(canvas,3,200,200)
slide(canvas,3,400,400); end(canvas,3,'lostpointercapture')
assert.deepEqual(app.view(),[0,0])
slide(canvas,2,2,1,25)
const [fine,tilt]=app.view()
assert(fine<0 && fine>-.008 && tilt<0 && tilt>-.004)
movement(1)
slide(canvas,2,22,1,35)
assert(app.view()[0]-fine<-.08)
slide(canvas,2,22,1000,45)
near(app.view()[1],-1.45)
slide(canvas,2,22,998,55)
assert(app.view()[1]>-1.45)
end(canvas,2,'pointercancel')
const frozen=app.view()
slide(canvas,2,500,500)
assert.deepEqual(app.view(),frozen)
movement(1)
console.log('PASS precise look, swipe, pitch reversal, independent ownership')

// Real 46 px buttons with 4 px gaps. Captured events stay on the original button.
for(const [x,y,f,s] of [[125,725,1,1],[150,750,0,1],[125,750,-1,1],
  [100,750,-1,0],[75,750,-1,-1],[50,750,0,-1],[50,700,1,-1],
  [100,700,1,0],[300,780,0,0],[150,750,0,1]]){
  slide(up,1,x,y); movement(f,s)
}
end(up,1); movement()
start(left,4,50,750); slide(left,4,100,750); end(left,4); movement()
console.log('PASS slide, all diagonals, normalized speed, leave/reenter, no stale tap')

start(canvas,1,0,0);start(up,4);start(up,5);start(right,6,150,750)
movement(1,1);end(up,4,'lostpointercapture');movement(1,1)
end(right,6,'pointercancel');movement(1)
key('KeyW');end(up,5);for(let n=0;n<6;n++)movement(1)
start(up,7); key('KeyW','keyup');movement(1);end(up,7,'pointercancel')
movement()
slide(canvas,1,3,3)
assert.notDeepEqual(app.view(),frozen)
end(canvas,1)
console.log('PASS multiple holds, keyboard overlap, cancellation, look-first walking')

start(back,8,100,750);slide(back,8,108,749)
end(back,8);end(back,8,'lostpointercapture')
for(let i=0;i<3;i++)movement(-1)
movement()
up.onclick({detail:0}); movement(1);app.blur()
key('KeyA');key('KeyA','keyup');movement(0,-1);app.blur()
const wheel=(ctrlKey=false)=>canvas.onwheel({deltaY:-20,ctrlKey,preventDefault(){}})
wheel(true);movement()
wheel();assert(app.step().f>0);app.blur()
const [yaw,pitch]=app.view()
send(canvas,'pointerdown',9,0,0,0,'mouse')
send(canvas,'pointermove',9,20,-10,20,'mouse')
near(app.view()[0],yaw-.08);near(app.view()[1],pitch+.04)
send(canvas,'pointermove',9,30,10,30,'mouse',0)
slide(canvas,9,500,500);near(app.view()[0],yaw-.08)
console.log('PASS short tap, accessible click, keyboard tap, wheel + modifier, mouse')

for(const reset of [app.blur,events.pagehide,()=>{document.hidden=true;events.visibilitychange();document.hidden=false},app.modalReset]){
  start(up,1);start(canvas,2);key('KeyA');wheel();reset()
  const view=app.view()
  slide(up,1,150,750);end(up,1);slide(canvas,2,400,400)
  assert.deepEqual(app.view(),view);movement()
}
for(const reading of [true,false]){
  dialog=reading;atlas.hidden=reading
  const view=app.view(),count=focuses
  start(up,1);start(canvas,2);slide(canvas,2,400,400);end(up,1)
  up.onclick({detail:0});key('KeyW');wheel()
  dialog=false;atlas.hidden=true
  assert.deepEqual(app.view(),view);assert.equal(focuses,count);movement()
}
start(up,1);key('KeyH');movement()
console.log('PASS resets, stale events, map/reading movement and focus lock, hidden controls')

start(ring,12); movement()
slide(ring,12,100,696); movement()
slide(ring,12,100,674)
const slow=app.step()
assert(slow.f>0&&slow.f<.6)
near(slow.distance,slow.f*2.95*.025)
slide(ring,12,100,560); movement(1)
start(canvas,13,310,350)
const angle=app.view()[0]
slide(canvas,13,285,355,25);assert.notEqual(app.view()[0],angle);movement(1)
start(ring,14,100,800);end(ring,14);movement(1)
slide(ring,12,100,800);movement(-1)
slide(ring,12,160,640)
const diagonal=app.step()
near(diagonal.f,Math.SQRT1_2);near(diagonal.s,Math.SQRT1_2)
near(diagonal.distance,2.95*.025)
end(ring,12);movement();assert.equal(knob.style.transform,'')
end(canvas,13)
for(const cancel of [()=>end(ring,15,'pointercancel'),()=>end(ring,15,'lostpointercapture'),events.pagehide,app.blur]){
  start(ring,15);slide(ring,15,20,700);movement(0,-1)
  cancel();slide(ring,15,180,700);movement()
}
// Travel calls clearControls while the thumb and a look contact can both
// still be captured. Their late events must not steer the new camera.
start(ring,16);slide(ring,16,100,560);start(canvas,17,50,50);movement(1)
app.modalReset()
const beforeTravel=app.view()
slide(ring,16,20,700);slide(canvas,17,250,100);end(ring,16);end(canvas,17)
assert.deepEqual(app.view(),beforeTravel);movement()
console.log('PASS analog stick, fine speed, simultaneous look, reversal, diagonal, cancellation')
