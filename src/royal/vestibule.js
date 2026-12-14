// Kongeporten, royal side. Section 94619268 gives the raised landing,
// stair toe and going. Fit the rise to the model's lower Kongetrappen;
// the dogleg under the gallery adapts the connection on plan 94618602.
import * as T from 'three'

const seam=-5.61,gate=-59,passage=-62.9,door=-29.2
const low=1.26,hall=2.73,toe=-10.8,going=.32,count=9
const rise=(hall-low)/count,head=-13.68
const signs=[-1,1],P=Math.PI
const ash=0xbaac98,ivory=0xf5ebda,plaster=0xe6ddce,umber=0x796c5c
const bronze=0x594634,oak=0x76472e,bead=0xa6754d,slate=0x696963

// Clear lanes overlap at both turns. The low door goes *under* the
// reception floor. Stop at the back of the old stair wall, not beyond it.
const lanes=[
 [-17.19,seam,-60.02,-57.98],
 [-17.19,-15.27,-64.03,-59.6],
 [-30.33,-15.27,-64.03,-61.77],
 [door-.54,door+.54,-62.05,-60.4]
]
export function vestibuleOpen(x,z){
 return x<seam&&lanes.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
}

export function vestibuleHeight(x,z){
 if(z<-60.6||x<=head)return hall
 return low+rise*Math.max(0,(toe-x)/going)
}

function block(g,m,a,b,c,d,lo,hi){
 g.box(m,(a+b)/2,(lo+hi)/2,(c+d)/2,b-a,hi-lo,d-c)
}

// Jointed stone flags on a continuous bed. Keep the bed up to the two
// adjoining floors, including the last half-course in the doorway.
function flags(g,a,b,c,d,y){
 block(g,umber,a,b,c,d,y-.13,y-.004)
 const nx=Math.round((b-a)/.8),nz=Math.round((d-c)/.8)
 const w=(b-a)/nx,l=(d-c)/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const m=(i+2*j)%5===0?g.lime:g.marble
  const x=a+i*w,z=c+j*l
  block(g,m,x+(i?.002:0),x+w-(i===nx-1?0:.002),z+(j?.002:0),z+l-(j===nz-1?0:.002),y-.03,y)
 }
}
function paving(g){
 flags(g,toe,seam,-60.6,-57.4,low)
 flags(g,-17.6,head,-60.6,-57.4,hall)
 flags(g,-17.6,-14.8,-61.3,-60.6,hall)
 flags(g,-30.8,-14.8,-64.5,-61.3,hall)
 flags(g,-30.4,-28,-61.3,-60.4,hall)
 for(const s of signs){
  g.box(slate,-8.22,low-.01,gate+s*1.28,5.1,.026,.067)
  g.box(slate,-22.8,hall-.01,passage+s*1.24,13.353,.026,.067)
  g.box(slate,-22.8+s*6.71,hall-.01,passage,.067,.026,2.54)
 }
}

// Lengthwise walls and the two short returns. The landing stops just
// short of the existing double-height stairwell at X -17.8.
function shell(g){
 block(g,plaster,-17.6,seam,-57.4,-57.26,low,6.85)
 block(g,plaster,-14.8,seam,-60.74,-60.6,low,6.85)
 block(g,plaster,-17.74,-17.6,-61.3,-57.4,hall,6.85)
 block(g,plaster,-14.8,-14.66,-64.5,-60.6,hall,6.85)
 block(g,plaster,-30.8,-14.8,-64.64,-64.5,hall,6.85)
 block(g,plaster,-30.94,-30.8,-64.5,-61.3,hall,6.85)
 block(g,plaster,-30.8,-30.4,-61.3,-60.4,hall,6.85)
 block(g,plaster,-28,-17.6,-61.3,-61.16,hall,6.85)
 block(g,plaster,-28,-27.86,-61.16,-60.4,hall,6.85)
 block(g,plaster,-30.4,-28,-61.3,-60.4,6.08,6.85)
 block(g,ivory,-5.9,seam,-60.6,-57.4,5.8,6.85)
 block(g,ivory,-17.6,-14.8,-64.5,-57.4,6.54,6.85)
}

// A shallow elliptical intrados, with filled spandrels above each end.
// Local Z follows the passage. The transverse ribs reuse the same casting.
function vaultForm(){
 const outline=new T.Shape()
 outline.moveTo(-1,0)
 outline.absellipse(0,0,1,1,P,0,true)
 outline.lineTo(1,1.3)
 outline.lineTo(-1,1.3)
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:12})
}
function pilaster(g,x,z,s,base,spring){
 const run=(m,y,h,w,d)=>g.box(m,x,y,z+s*(1.6-d/2),w,h,d)
 run(g.lime,(base+spring)/2,spring-base,.285,.097)
 run(g.grey,base+.14,.28,.4,.18)
 run(ash,base+.32,.08,.36,.15)
 run(ash,spring-.215,.072,.337,.137)
 run(g.marble,spring-.123,.115,.39,.19)
 run(ivory,spring-.038,.072,.46,.24)
}
// Stop the cornice and stone dado at the open double door.
function wallStart(a,z,s){
 return z===passage&&s>0?-28:a
}
function vault(g,form,a,b,z,spring,stations){
 g.obj(form,plaster,a,spring,z,1.6,.75,b-a,P/2)
 for(const s of signs){
  const left=wallStart(a,z,s)
  const course=(m,y,h,d)=>g.box(m,(left+b)/2,y,z+s*(1.6-d/2),b-left,h,d)
  course(ash,spring-.2,.11,.08)
  course(umber,spring-.13,.03,.095)
  course(ivory,spring-.056,.114,.135)
 }
 for(const x of stations){
  g.obj(form,ivory,x-.125,spring-.082,z,1.593,.738,.25,P/2)
  for(const s of signs)pilaster(g,x,z,s,vestibuleHeight(x,z),spring)
 }
}

function dado(g,a,b,z,y){
 for(const s of signs){
  const left=wallStart(a,z,s)
  const course=(m,h,t,d)=>g.box(m,(left+b)/2,y+h,z+s*(1.6-d/2),b-left,t,d)
  course(g.lime,.52,1.04,.042)
  course(g.grey,.116,.232,.08)
  course(ash,.253,.046,.09)
  course(umber,.974,.03,.069)
  course(g.marble,1.018,.06,.085)
 }
}

// Shadowed round-headed recess on the long landing (94619256).
function niche(g,hood,x,z,s,y){
 const at=d=>z+s*(1.6-d)
 const sill=y+1.12,top=sill+1.53
 g.box(umber,x,(sill+top)/2,at(.06),1.04,top-sill,.049)
 g.obj(hood,umber,x,top,at(.085),1,1,1,s>0?P:0)
 for(const k of signs)g.box(g.grey,x+k*.55,(sill+top)/2,at(.095),.084,top-sill,.115)
 for(let i=0;i<15;i++){
  const angle=(i+.5)*P/15
  g.box(g.grey,x+.55*Math.cos(angle),top+.55*Math.sin(angle),at(.095),
   .084,.117,.115,0,0,angle)
 }
 g.box(g.marble,x,sill,at(.114),1.32,.1,.23)
 g.box(ash,x,sill-.095,at(.087),1.22,.09,.157)
}

// The return is visible from the gate. Finish its blind end with a
// raised limestone panel and a two-arm bronze light above the dado.
function endWall(g,x,z){
 const stone=(m,d,y,w,h,t)=>g.box(m,x+d,y,z,t,h,w)
 stone(g.lime,.018,3.24,3.18,1.02,.04)
 stone(g.grey,.044,2.85,3.18,.24,.093)
 stone(ash,.06,3.75,3.18,.079,.13)
 stone(ash,.044,6.17,3.18,.16,.091)
 stone(ivory,.071,6.3,3.18,.13,.144)
 stone(ash,.034,4.92,1.76,2.09,.076)
 stone(g.lime,.058,4.92,1.65,1.98,.058)
 stone(bronze,.1,4.71,.19,.54,.065)
 for(const s of signs){
  const u=z+s*.196
  g.rod(bronze,[x+.1,4.59,z],[x+.242,4.78,u],.023)
  g.cyl(g.brass,x+.242,4.81,u,.056,.073,.1,10)
  g.orb(g.glow,x+.242,4.96,u,.089,.148,.089)
 }
}

function rail(g,s){
 const z=gate+s*1.36
 const angle=-Math.atan2(hall-low,toe-head)
 const length=Math.hypot(toe-head,hall-low)
 const slope=(m,h,t,d)=>g.box(m,(head+toe)/2,(hall+low)/2+h,z,length,t,d,0,0,angle)
 slope(g.grey,.024,.33,.23)
 slope(g.marble,.205,.064,.26)
 slope(bronze,1.024,.045,.089)
 slope(oak,1.08,.085,.118)
 for(let i=0;i<=count;i++){
  const x=toe-i*going,y=low+i*rise
  if(i===0||i===count){
   g.box(g.grey,x,y+.51,z,.21,1.02,.224)
   g.box(g.marble,x,y+1.025,z,.264,.098,.267)
   g.cyl(bronze,x,y+1.094,z,.084,.05,.058,10)
   g.orb(g.brass,x,y+1.188,z,.08,.093,.08)
  }else{
   g.cyl(bronze,x,y+.611,z,.024,.805,.024,8)
   for(const h of [.31,.905])g.cyl(g.brass,x,y+h,z,.04,.055,.04,8)
  }
 }
}
function flight(g){
 // Back the last tread joint under the first flag of the landing.
 block(g,g.lime,head-.04,head+.04,-60.6,-57.4,hall-.055,hall-.003)
 for(let i=0;i<count;i++){
  const x=toe-i*going,y=low+(i+1)*rise
  block(g,g.lime,x-going,x,-60.6,-57.4,low-.08,y-.044)
  block(g,g.marble,x-going,x+.023,-60.6,-57.4,y-.044,y)
  g.box(umber,x+.002,y-.055,gate,.012,.018,3.2)
 }
 for(const s of signs){
  rail(g,s)
  g.shadow(toe+.17,gate+s*1.34,.52,.5,low+.007)
  g.shadow(head-.16,gate+s*1.34,.52,.5,hall+.007)
 }
}

function pendant(g,x,z,top){
 const y=top-1.11
 g.cyl(ash,x,top-.026,z,.16,.075,.22,16)
 g.cyl(bronze,x,top-.4,z,.018,.8,.018,8)
 g.cyl(g.brass,x,y+.285,z,.29,.12,.083,8)
 g.cyl(g.glow,x,y,z,.189,.46,.245,8)
 for(let i=0;i<8;i++){
  const t=i*P/4
  const p=(r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)]
  g.rod(bronze,p(.19,-.23),p(.248,.23),.013)
 }
 g.cyl(bronze,x,y-.25,z,.069,.085,.223,8)
 g.orb(g.brass,x,y-.331,z,.05,.065,.05)
}

// Five raised fields per leaf, as on the vestibule study 94619283.
// Folded back into the cheeks, the handles sit outside the central lane.
function leaf(g,s){
 const x=door+s*1.04,z=-60.967
 const part=(m,y,u,d,h,w,t)=>g.box(m,x-s*d,y,z+u,t,h,w)
 part(oak,4.35,0,0,3.18,1.022,.085)
 for(let i=0;i<5;i++){
  const y=3.155+i*.594
  part(bronze,y,0,.045,.493,.789,.023)
  part(bead,y,0,.058,.452,.75,.029)
  part(oak,y,0,.077,.384,.683,.032)
 }
 for(const y of [2.98,4.34,5.7])g.cyl(g.brass,x,y,-60.46,.035,.15,.035,8)
 part(bronze,3.83,-.417,.058,.29,.085,.047)
 part(g.brass,3.83,-.417,.111,.048,.045,.095)
 g.orb(g.brass,x-s*.171,3.83,z-.417,.05,.055,.055)
}
function threshold(g){
 for(const s of signs){
  const x=door+s*1.133
  g.box(g.grey,x,4.4,-60.86,.134,3.34,.92)
  g.box(g.lime,x,4.4,-61.405,.22,3.34,.21)
  g.box(g.marble,x,2.87,-61.427,.267,.28,.245)
  leaf(g,s)
 }
 g.box(oak,door,6.022,-60.86,2.16,.116,.92)
 g.box(g.lime,door,6.01,-61.417,2.57,.156,.232)
 g.box(ivory,door,6.116,-61.454,2.69,.062,.308)
 g.shadow(door,-60.98,2.39,1.1,hall+.007)
}

export function buildVestibule(g){
 paving(g)
 shell(g)
 const form=vaultForm()
 vault(g,form,-14.8,-5.9,gate,5.74,[-14.43,-10.33,-6.18])
 vault(g,form,-30.8,-17.6,passage,6.03,[-27.48,-24.29,-21.1,-17.91])
 dado(g,toe,seam,gate,low)
 dado(g,-30.8,-17.6,passage,hall)
 const hood=new T.CircleGeometry(.52,22,0,P)
 for(const s of signs)niche(g,hood,-8.21,gate,s,low)
 for(const x of [-25.88,-22.69,-19.5])niche(g,hood,x,passage,-1,hall)
 endWall(g,-17.6,gate)
 endWall(g,-30.8,passage)
 flight(g)
 pendant(g,-8.21,gate,6.49)
 pendant(g,-16.28,-60.95,6.54)
 for(const x of [-25.88,-19.5])pendant(g,x,passage,6.78)
 threshold(g)
}
