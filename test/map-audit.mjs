import assert from 'node:assert/strict'
import {boot} from './host.mjs'
import {features} from './map-features.mjs'

const app=boot('#kongelogen'),{$}=app
const buttons=$('destinations').children
const seen=new Set()
function near(a,b){
  assert(Math.abs(a-b)<.001, `${a} vs ${b}`)
}
function dot(layer,s){
  $('maptoggle').click()
  const svg=$('chart').querySelector('svg')
  const [a,b,c,d,e,f]=svg.innerHTML.match(/matrix\(([^)]+)\)/)[1].split(' ').map(Number)
  const [w,h]=svg.getAttribute('viewBox').split(' ').slice(2).map(Number)
  const {left,top,rotate}=$('dot').style
  const projected=(style,n)=>Number(style.match(/, ([^%]+)%/)[1])*n/100
  const x=layer==='red'?42.58-s.x:s.x,z=layer==='red'?4-s.z:s.z
  const t=app.doors.camera.rotation.y
  const sign=layer==='red'?1:-1
  const u=sign*Math.sin(t),v=sign*Math.cos(t)
  near(projected(left,w),a*x+c*z+e)
  near(projected(top,h),b*x+d*z+f)
  near(Math.cos(parseFloat(rotate)-Math.atan2(a*u+c*v,-b*u-d*v)),1)
  assert.equal($('chart').dataset.plan,layer)
  seen.add(layer)
  $('dismiss').click()
}
function scene(layer,s){
  const flag={grounds:'outside',upper:'hall'}[layer]??layer
  assert(s[flag],layer)
  if(layer==='upper')assert(s.upper)
  if(layer==='ground')assert(!s.upper)
  if(layer==='visitor')assert(s.gallery)
}
function check(i,portrait=false){
  const [name,layer,floor,x,z,tx,tz]=features[i]
  const s=app.step()
  near(s.x,x);near(s.z,z);near(s.y,1.67+floor)
  const {x:p,y:t}=app.doors.camera.rotation
  const angle=Math.acos(Math.cos(t-Math.atan2(x-tx,z-tz)))
  assert(angle<.245,name+' misses landmark '+angle)
  assert(Math.abs(p)<.61)
  if(i===23)near(p,portrait?.13:.24)
  assert(app.valid(x,z),name)
  assert($('atlas').hidden)
  scene(layer,s)
  if(i<35){
    assert.equal(s.place,i)
    assert($('area').textContent.includes(name))
    assert.deepEqual(buttons.filter(b=>b.getAttribute('aria-current')==='location'),[buttons[i]])
  }
  if(i===36)assert(!app.valid(41,-73))
  dot(layer,s)
}
function hash(i){
  return '#'+features[i][0].toLowerCase().replaceAll('ø','oe').replaceAll('æ','ae').replaceAll('å','aa').replaceAll(' ','-')
}
function move(){
  const {x,z}=app.state()
  for(const key of ['KeyW','KeyS','KeyA','KeyD']){
    app.key('keydown',key)
    const s=app.step(80)
    app.key('keyup',key)
    if(Math.hypot(s.x-x,s.z-z)>.05 && app.valid(s.x,s.z))return key
  }
  assert.fail('no exit')
}
function launch(i){
  $('maptoggle').click()
  const b=i===35?$('boxStart'):buttons[i]
  if(i<35)assert.equal(b.textContent,features[i][0])
  b.click()
  assert.equal(app.hash(),i===0?'':hash(i))
}
function walk(x,z){
  const from=app.state()
  app.face(Math.atan2(from.x-x,from.z-z))
  app.key('keydown','KeyW')
  for(let n=0;n<1500;n++){
    const s=app.step(10)
    assert(app.valid(s.x,s.z))
    if(Math.hypot(x-s.x,z-s.z)<.016){
      app.key('keyup','KeyW')
      return s
    }
  }
  assert.fail('blocked toward '+[x,z])
}
function box(){
  launch(35)
  app.step()
  const points=[[23.28,-60.16],[23.28,-56.2],[24.82,-56.2],[24.82,-60.35],[24.8,-65.55],[24.66,-70],[26.19,-70]]
  for(const p of points)walk(...p)
  dot('box',app.state())
  $('enter').click()
  app.step()
  assert(!$('boxSeats').hidden)
  for(const button of ['boxPrev','boxPrev','boxNext','boxNext','boxNext']){
    $(button).click()
    dot('box',app.step())
  }
  $('enter').click()
  app.step()
  for(const p of points.slice(0,-1).reverse())walk(...p)
  assert.equal(walk(23.28,-61.8).mode,'inside')
}
function stick(){
  const ring=$('stick')
  ring.setPointerCapture=()=>{}
  ring.getBoundingClientRect=()=>({left:0,top:0,width:120,height:120})
  const e={pointerId:8,pointerType:'touch',clientX:60,clientY:5,button:0}
  $('outside').click()
  ring.onpointerdown(e)
  assert(app.step().z<119)
  $('maptoggle').click()
  assert($('pad').inert)
  assert(!ring.classList.contains('held'))
  buttons[5].click()
  ring.onpointermove(e)
  check(5)
  ring.onpointerup(e)
}
assert.equal(buttons.length,35)
check(35)
app.finish()
for(const [i,[name]] of features.entries()){
  if(i<36)launch(i)
  else app.follow(hash(i))
  check(i)
  const s=app.state(),{x:p,y:t}=app.doors.camera.rotation
  console.log(name,s.x,s.z,(s.y-1.67).toFixed(3),t.toFixed(3),p.toFixed(3),move())
}
for(const [w,h] of [[360,800],[800,360]]){
  app.resize(w,h)
  for(const i of features.keys()){
    app.follow(hash(i))
    check(i,w<h)
  }
  stick()
}
for(const [id,i] of [['partigangen',15],['logetrappen',21],['laesesalen',4],['TaArnPorTen',1],['unknown',0],['',0]]){
  app.follow('#'+id)
  check(i)
}
$('inside').click();check(5)
$('outside').click();check(0)
box()
assert.equal(seen.size,8)
console.log('PASS 35 buttons, boxStart, 38 hashes x2, aliases, shortcuts, stick cancellation, box steps/seats, plans:',...seen)