import * as T from 'three'
import {portraitWall} from '../assets/portraits/north-portraits.js'

const P=Math.PI,deck=1.23,red=0x8b4436,ochre=0xc48e53,ink=0x44261e

// The two raised walks emerge behind the glazed room. The ochre field
// continues through the paired openings; green marks each cross-passage.
export function northLobby(g,timber,tablet){
 const {box}=g
 const {cream,white,panelFinish}=timber
 const oak=panelFinish(0x814128,.39)
 paving(g)
 arches(g,timber,oak)
 wardrobe(g,timber,oak)
 const z=-56.625
 box(cream,41,5.776,z,8,.138,8.75)
 for(const a of [-1,1]){
  for(const [y,h,d] of [[5.12,.15,.13],[5.23,.09,.22],[5.36,.18,.28],
     [5.49,.08,.41],[5.59,.13,.56],[5.68,.06,.75]]){
   box(white,41+a*(4-d/2),y,z,d,h,8.75)
   box(white,41,y,z+a*(4.375-d/2),8-2*d,h,d)
  }
 }
 portal(g,timber,oak,tablet)
 basket(g,timber)
 portraitWall(g,timber,oak)
}

function paving({paint,box,face}){
 let seed=127
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const map=paint(256,256,c=>{
  c.fillStyle='#ffedcd';c.fillRect(0,0,256,256)
  for(let i=0;i<16500;i++){
   c.fillStyle=i%3?'#62392357':'#fffcedcc'
   c.fillRect(random()*256,random()*256,.5+random()*1.7,.5+random()*1.7)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 const green=0x899076
 function field(a,b,c,d,pad,color=0xecc78d){
  const w=b-a,h=d-c,x=(a+b)/2,z=(c+d)/2
  box(red,x,deck-.066,z,w,.128,h)
  const tile=map.clone()
  tile.repeat.set(w/1.6,h/1.6)
  face(new T.MeshStandardMaterial({map:tile,color,roughness:.37}),x,deck,z,w-2*pad,h,0,-P/2)
  for(const k of [-1,1]){
   const u=x+k*(w/2-pad)
   box(ink,u,deck+.001,z,.055,.003,h)
   box(0xfaf0d6,u+k*.009,deck+.003,z,.017,.002,h)
  }
 }
 field(36.16,44.05,-43.6,-41,.36)
 field(36.16,45,-45,-43.6,.47)
 field(37,45,-51.58,-45,.55)
 field(37,45,-52.92,-51.58,.55,green)
 field(37,45,-61,-52.92,.55)
 field(26.05,29.8,-65.5,-55.35,.49,green)
 field(29.8,37,-58.15,-55.35,.4)
 for(const z of [-51.58,-52.92,-61]){
  box(red,41,deck+.002,z,6.9,.004,.119)
  for(const k of [-1,1])box(ink,41,deck+.005,z+k*.067,6.92,.003,.018)
 }
}

// Two low elliptical arches spring from one square, panelled pier.
// The bands of the impost wrap all four faces, including the returns.
function arches({obj,box},{cream,white},oak){
 const shape=new T.Shape()
 shape.moveTo(-2,1.61);shape.lineTo(-2,0)
 shape.absellipse(0,0,1.54,1.02,P,0,true)
 shape.lineTo(2,0);shape.lineTo(2,1.61);shape.closePath()
 const arch=new T.ExtrudeGeometry(shape,{depth:.62,curveSegments:26,bevelEnabled:false})
 for(const x of [39,43])obj(arch,cream,x,4.12,-52.56,1,1,1)
 for(const x of [37,41,45]){
  const z=-52.25
  box(cream,x,3.54,z,.92,1.16,.83)
  box(oak,x,2.105,z,.96,1.75,.9)
  for(const [y,w,h,m] of [[1.32,1.08,.18,ink],[1.45,1.005,.071,ochre],[2.94,1.01,.09,ink],
      [3.018,1.06,.067,oak],[4.042,1.02,.087,ochre],[4.19,1.09,.21,0xcba879],[4.33,1.18,.076,white]])
   box(m,x,y,z,w,h,w-.06)
  for(const a of [-1,1]){
   box(ink,x,2.19,z+a*.463,.78,1.25,.04)
   box(oak,x,2.19,z+a*.486,.72,1.18,.029)
   box(ink,x+a*.496,2.19,z,.038,1.25,.72)
   box(oak,x+a*.519,2.19,z,.029,1.18,.66)
  }
 }
}

function wardrobe({box,orb,obj},{brass},oak){
 // Double hanging pegs on long rails and pairs of boot bars.
 for(const a of [-1,1]){
  const x=41+a*3.68
  box(oak,x,2.938,-48.44,.19,.218,5.46)
  for(const y of [1.32,1.47])box(ink,x-a*.136,y,-48.44,.057,.058,5.31)
  for(let i=0;i<16;i++){
   const z=-45.93-i*.334
   box(oak,x,2.066,z,.095,1.67,.062)
   box(ink,x-a*.091,2.95,z,.026,.148,.085)
   for(const k of [-1,1]){
    box(brass,x-a*.146,2.95+k*.043,z,.131,.025,.026,0,0,-a*k*.46)
    orb(brass,x-a*.207,2.95+k*.079,z,.023,.032,.023)
   }
  }
 }
 // A bow-fronted reception desk with a recessed foot and two brass strings.
 const bow=new T.CylinderGeometry(1,1,1,32,1,false,.36,1.16)
 for(const [r,y,h,m] of [[1.39,1.3,.14,ink],[1.49,1.823,.91,0x51483c],
   [1.508,1.516,.019,brass],[1.508,2.009,.019,brass],[1.54,2.316,.081,ink]])
  obj(bow,m,37.46,y,-60.52,r,h,r)
}

function portal({box,orb,obj},{brass,cream},oak,tablet){
 // Outer cream-curtained pair and the shorter, glazed inner return.
 box(cream,41,4.94,-61,2.88,1.8,.29)
 const glass=new T.MeshStandardMaterial({color:0xb4ccd6,transparent:true,opacity:.29,depthWrite:false})
 const trace=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,-.55,-.25],[0,-.26,.17],[0,.12,.21],[0,.55,-.25]
 ].map(p=>new T.Vector3(...p))),18,.013,6)
 for(const a of [-1,1]){
  box(oak,41+a*1.387,2.648,-61,.214,2.84,.77)
  for(const k of [-1,1]){
   const length=k>0?1.105:.416
   const x=41+a*1.258,z=-61+k*length/2
   box(oak,x,1.715,z,.105,.97,length)
   box(ink,x-a*.06,1.724,z,.033,.793,length-.152)
   box(oak,x-a*.08,1.724,z,.024,.72,length-.205)
   box(k>0?0xeedfc3:glass,x,3.108,z,.032,1.69,length-.1)
   if(k>0){
    for(let i=-5;i<=5;i++)box(0xe4cfad,x-a*.019,3.108,z+i*.086,.036,1.69,.019)
   }else{
    for(const r of [0,P])obj(trace,brass,x-a*.031,3.1,z,1,1,.57,0,r)
   }
   for(const b of [-1,1]){
    box(oak,x,2.627,z+b*(length/2-.045),.109,2.795,.09)
    box(oak,x,3.103+b*.871,z,.111,.112,length)
   }
   orb(brass,x-a*.118,2.32,z+k*(length/2-.124),.062,.054,.054)
  }
 }
 box(ink,41,4.079,-61,3.14,.146,.771)
 box(oak,41,4.181,-61,3.34,.067,.864)
 tablet('FÆLLESSALEN',41,4.526,-60.77,2.53)
}

function basket({cyl,orb,box},{glow,brass}){
 const z=-56.625
 cyl(brass,41,5.23,z,.024,.96)
 for(const [r,y,h] of [[.31,4.056,.08],[.48,4.28,.092],[.21,4.78,.084]])
  cyl(brass,41,y,z,r,h,r,32)
 for(let j=0;j<10;j++){
  const t=j*P/5,s=Math.sin(t),c=Math.cos(t)
  box(brass,41+.337*s,4.53,z+.337*c,.025,.596,.023,t,-.493)
  box(brass,41+.499*s,4.143,z+.499*c,.026,.047,.406,t,.54)
  cyl(brass,41+.684*s,4.019,z+.684*c,.077,.068,.041)
  orb(glow,41+.684*s,3.897,z+.684*c,.076,.121,.076)
 }
 orb(glow,41,4.057,z,.288,.205,.288)
}
