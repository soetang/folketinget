import {MathUtils} from 'three'
import {bindStick} from '../stick.js'

// Each pointer owns one gesture. Read the resulting movement once per tick,
// after applying camera changes and before resolving obstacles or lift travel.
export function bindControls({canvas,document,listen,$,go,focusView,inputBlocked},view){
 let keys={},pulses={},drag=null,auto=0
 const stick=bindStick($('stick'),inputBlocked,stopWheel)
 const padButtons=document.querySelectorAll('#pad button')
 const frame={f:0,s:0,dx:0,dz:0}

 function stopWheel(){auto=0}
 function reset(){
  keys={};pulses={};drag=null;stopWheel();stick.reset()
 }
 function pointerEnded(e){
  return (e.pointerType==='mouse'&&e.buttons===0)||inputBlocked()
 }
 function look(yaw,pitch){
  view.yaw+=yaw
  view.pitch=MathUtils.clamp(view.pitch+pitch,-1.45,1.48)
 }
 function keyDown(e){
  if(e.altKey||e.ctrlKey||e.metaKey||inputBlocked())return
  const code=codeOf(e)
  if(/^(Key[WASD]|Arrow|Shift|Page)/.test(code)){
   e.preventDefault()
   // A repeat must not revive a hold cleared on dismount or blur.
   if(!e.repeat)press(code)
  }
  if(!e.repeat)shortcut(code)
 }
 function press(code){
  if(!keys[code])pulses[code]=.075
  keys[code]=1
  stopWheel()
 }
 function shortcut(code){
  if(code==='KeyH'){document.body.classList.toggle('hide');keys.pad?.clear();stick.reset()}
  if(code==='KeyR')go(false)
 }
 listen('pagehide',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 listen('keydown',keyDown,true)
 listen('keyup',e=>keys[codeOf(e)]=0,true)

 // One finger owns the view, even when another finger touched the pad first.
 canvas.onpointerdown=e=>{
  if(drag||inputBlocked())return
  focusView()
  canvas.setPointerCapture(e.pointerId)
  drag=e
 }
 canvas.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return
  if(pointerEnded(e)){drag=null;return}
  const dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY
  let gain=.004
  if(e.pointerType==='touch'){
   // CSS pixels/ms: fine aiming at low speed, full turns with brisk swipes.
   const speed=Math.hypot(dx,dy)/Math.max(4,e.timeStamp-drag.timeStamp||16)
   gain=.002+.0035*MathUtils.smoothstep(speed,.1,.9)
  }
  look(-dx*gain,-dy*gain*(e.pointerType==='touch'?.8:1))
  drag=e
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  if(drag?.pointerId===e.pointerId)drag=null
 }
 canvas.onwheel=e=>{if(e.metaKey||e.ctrlKey||inputBlocked())return;e.preventDefault();auto=MathUtils.clamp(auto-e.deltaY*.011,-2,2)}
 // Pad holds live with keys so every existing reset (reading, travel, etc.)
 // discards them too. A release must never clear another finger or a key.
 function padHeld(code){
  if(keys.pad?.size)for(const hold of keys.pad.values())if(hold.codes.includes(code))return true
  return false
 }
 padButtons.forEach((el,i)=>{
  const code=['KeyW','KeyA','KeyS','KeyD'][i]
  el.onpointerdown=e=>{
   if(inputBlocked())return
   el.setPointerCapture(e.pointerId)
   const up=padButtons[0].getBoundingClientRect(),right=padButtons[3].getBoundingClientRect()
   keys.pad??=new Map()
   keys.pad.set(e.pointerId,{
    codes:[code],tapUntil:view.tm+.075,startX:e.clientX,startY:e.clientY,
    cx:up.left+up.width/2,cy:up.top+up.height/2,w:right.left-up.left,h:right.top-up.top
   })
   auto=0
  }
  el.onpointermove=e=>{
   const hold=keys.pad?.get(e.pointerId)
   if(!hold)return
   if(pointerEnded(e)){
    keys.pad.delete(e.pointerId);return
   }
   if(hold.tapUntil&&Math.hypot(e.clientX-hold.startX,e.clientY-hold.startY)<6)return
   hold.codes=slideCodes(e,hold)
   if(hold.codes.length!==1||hold.codes[0]!==code)hold.tapUntil=0
  }
  el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
   const hold=keys.pad?.get(e.pointerId)
   if(!hold)return
   keys.pad.delete(e.pointerId)
   if(e.type!=='pointerup'||inputBlocked())return
   // Only a completed short tap needs extra frames, never a slide or cancel.
   if(hold.tapUntil>view.tm)pulses[code]=Math.max(pulses[code]||0,hold.tapUntil-view.tm)
   focusView()
  }
  el.onclick=e=>{if(!e.detail&&!inputBlocked())pulses[code]=.16}
 })

 function down(...codes){
  return +codes.some(v=>keys[v]||pulses[v]>0||padHeld(v))
 }
 function sample(dt){
  look((down('ArrowLeft')-down('ArrowRight'))*dt*1.55,(down('PageUp')-down('PageDown'))*dt)
  let f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+stick.forward
  const s=down('KeyD')-down('KeyA')+stick.side
  const l=Math.hypot(f,s)
  const k=dt*(view.mode==='outside'?5.8:2.95)*(down('ShiftLeft','ShiftRight')?2.45:1)/Math.max(1,l)
  for(const c in pulses)pulses[c]-=dt
  if(l)stopWheel()
  if(auto&&dt>0){
   const delta=MathUtils.clamp(auto,-dt*9,dt*9)
   auto-=delta
   f=delta/k
   if(Math.abs(auto)<.005)stopWheel()
  }
  const {yaw}=view
  frame.f=f;frame.s=s
  frame.dx=(s*Math.cos(yaw)-f*Math.sin(yaw))*k
  frame.dz=(-s*Math.sin(yaw)-f*Math.cos(yaw))*k
  return frame
 }
 return {reset,sample,stopWheel,resetStick:stick.reset}
}

function codeOf(e){
 return /^([wasd])$/i.test(e.key)?'Key'+e.key.toUpperCase():e.code||e.key
}

function slideCodes(e,hold){
 // Grid coordinates relative to ↑; ↓ is (0,1), ←/→ are (±1,1).
 const x=(e.clientX-hold.cx)/hold.w,y=(e.clientY-hold.cy)/hold.h
 const ax=Math.abs(x)
 if(ax>1.75||y<-.75||y>1.75)return []
 return padDirections(x,y,ax)
}
function padDirections(x,y,ax){
 if(ax<.38)return [y<.5?'KeyW':'KeyS']
 const side=x<0?'KeyA':'KeyD'
 // Empty top corners and the seams between bottom buttons are diagonals.
 if(y<.62)return [side,'KeyW']
 if(ax<.68||y>1.42)return [side,'KeyS']
 return [side]
}
