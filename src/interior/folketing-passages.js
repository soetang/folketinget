import {bracketRod} from './stair-lamp.js'
import * as T from 'three'
import {landstingFlights} from '../navigation/landsting-flight.js'

// Frames 32–33 / 38–39: the two galleries have a common floor, but the
// east wall backs onto the separate gallery stair. Its shell starts at 44.95.
const deck=1.23,brick=0x8e4434,ivory=0xf6efdf,oak=0x68351f
const iron=0x2d2925,P=Math.PI

export function northPassages(g,timber,wood,wash,Z){
 const {box}=g
 const {honey,quarter}=wood
 const lamp=bracket(g,timber.glow,wash)
 terrazzo(g)
 underFlight(g,timber,Z)
 // Return the walls behind the arch posts. Leave the entire two metres
 // between the posts and the main flight clear for the two turns.
 for(const [a,b] of [[36.16,38.66],[43.34,44.935]]){
  const x=(a+b)/2
  box(ivory,x,2.93,-26.962,b-a,5.84,.097)
  box(quarter,x,2.006,-27.043,b-a,1.55,.09)
  box(honey,x,2.795,-27.063,b-a,.079,.12)
 }
 // Frame 33 looking back: a frosted notice above a shallow writing
 // shelf, tucked behind the east respond rather than in the turning path.
 box(oak,44.588,2.77,-27.115,.568,.784,.074)
 box(0xe4e1d5,44.588,2.778,-27.155,.505,.697,.016)
 box(0x413b32,44.588,2.338,-27.232,.605,.045,.346)
 box(0xd9d3be,44.792,2.255,-27.399,.121,.189,.054)
 for(let row=0;row<4;row++)box(iron,44.792,2.238+row*.023,-27.428,.067,.012,.008)
 // Both closed returns back the existing lower Fællessal lobby.
 for(const [a,b] of [[36.26,38.99],[43.01,44.935]]){
  const x=(a+b)/2
  box(quarter,x,2.04,-40.853,b-a,1.62,.096)
  // N0/N1: recessed fields under a stepped cap. Keep the existing
  // closed returns, with all beads behind the plinth face.
  const count=Math.round((b-a)/.68),pitch=(b-a)/count
  for(let i=0;i<count;i++){
   const u=a+(i+.5)*pitch
   for(const sign of [-1,1]){
    box(honey,u+sign*(pitch/2-.078),2.08,-40.798,.027,1.292,.028)
    box(honey,u,2.08+sign*.66,-40.798,pitch-.129,.028,.028)
   }
  }
  box(oak,x,2.785,-40.838,b-a,.052,.126)
  box(honey,x,2.877,-40.838,b-a,.091,.143)
  box(oak,x,1.317,-40.818,b-a,.175,.184)
 }
 // The lamps stand on the broad fields, not against the opening's
 // marble responds. The first fitting is a full bay beyond the pier.
 for(const s of [3.5,7,10.5])lamp(44.894,Z(s),-1)
 for(const s of [3.5,7])lamp(36.589,Z(s),1)
}

function terrazzo({box,paint,face}){
 let seed=341
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const map=paint(256,256,c=>{
  c.fillStyle='#ddbe83';c.fillRect(0,0,256,256)
  for(let i=0;i<19500;i++){
   c.fillStyle=i%3?'#74442157':'#fff9c687'
   c.fillRect(rand()*256,rand()*256,.5+rand()*1.7,.5+rand()*1.7)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 const check=paint(16,256,c=>{
  for(let row=0;row<32;row++)for(let col=0;col<2;col++){
   c.fillStyle=(row+col)%2?'#f7ecd4':'#412f28'
   c.fillRect(col*8,row*8,8,8)
  }
 })
 check.wrapT=T.RepeatWrapping;check.anisotropy=8
 const border=new T.MeshStandardMaterial({map:check,roughness:.46})
 check.repeat.y=16
 function aisle(a,b,left,right){
  const tile=map.clone()
  tile.repeat.set((right-left)/1.8,14/1.8)
  box(brick,(a+b)/2,deck-.078,-34,b-a,.15,14)
  face(new T.MeshStandardMaterial({map:tile,roughness:.38}),(left+right)/2,deck,-34,right-left,14,0,-P/2)
  for(const x of [left,right])face(border,x,deck+.001,-34,.048,14,0,-P/2)
 }
 aisle(36.16,39,36.86,38.829)
 aisle(43,44.94,43.134,44.795)
 // At the arch the bands return around the foot, not across the landing.
 for(const x of [38.925,43.075])box(0xd5b87e,x,deck-.002,-28,.15,.004,2)
}

// Both rakes use the same profile. A solid triangular cheek runs to the
// second rest. The last part encloses the little room seen at 44 and 47.
function underFlight(g,timber,Z){
 const {box,obj}=g
 const first=landstingFlights[0],last=landstingFlights.at(-1)
 const sill=9.6
 const wall=new T.Shape()
 wall.moveTo(first.start,deck)
 for(const {start,count,base,going} of landstingFlights){
  if(start>=sill)break
  wall.lineTo(start,Math.max(deck+.01,.03+.15*base-.13))
  const end=Math.min(sill,start+count*going)
  wall.lineTo(end,.03+.15*(base+(end-start)/going)-.13)
 }
 wall.lineTo(sill,deck);wall.closePath()
 const cheek=new T.ExtrudeGeometry(wall,{depth:.155,bevelEnabled:false})
 for(const x of [38.985,42.86]){
  obj(cheek,ivory,x,0,-27,1,1,1,P/2)
  box(oak,x+.0775,1.319,Z(5.9),.197,.178,7.4)
 }
 // Both views show the table through the *same* brass-framed pane.
 // A Street View jump across this glass is not an open doorway.
 const start=Z(sill),end=Z(14),z=(start+end)/2,d=start-end
 box(0xd7b775,41,deck-.062,z,4,.124,d)
 box(oak,41,2.69,start,4,2.92,.1)
 box(oak,41,3.407,end+.125,4,4.36,.096)
 const glass=new T.MeshStandardMaterial({color:0xbad1d5,transparent:true,opacity:.095,depthWrite:false,roughness:.22})
 const cap=s=>.03+.15*(last.base+Math.max(0,s-last.start)/last.going)-.182
 const profile=new T.Shape()
 profile.moveTo(sill,deck);profile.lineTo(sill,cap(sill));profile.lineTo(last.start,cap(last.start))
 profile.lineTo(14,cap(14));profile.lineTo(14,deck);profile.closePath()
 obj(new T.ExtrudeGeometry(profile,{depth:.016,bevelEnabled:false}),glass,42.949,0,-27,1,1,1,P/2)
 for(const s of [sill,11.06,12.52,13.83]){
  const h=cap(s)-deck
  box(timber.brass,42.955,deck+h/2,Z(s),.038,h,.032)
 }
 glassHead(box,timber.brass,Z,cap,sill,last.start)
 for(const y of [deck+.03,3.24])box(timber.brass,42.955,y,z,.04,.032,d)
 for(const s of [sill,13.78]){
  const h=cap(s)-deck
  box(ivory,39,deck+h/2,Z(s),.29,h,.29)
  box(oak,39,deck+.085,Z(s),.335,.17,.335)
 }
 greenTable(g,timber,z)
}

function glassHead(box,brass,Z,cap,sill,turn){
 // 44-328: a thin brass head follows the underside of the last rake.
 for(const [a,b] of [[sill,turn],[turn,14]]){
  const rise=cap(b)-cap(a)
  box(brass,42.955,(cap(a)+cap(b))/2-.084,Z((a+b)/2),
   .04,.032,Math.hypot(b-a,rise),0,Math.atan2(rise,b-a))
 }
}

function greenTable({box,cyl,orb},timber,z){
 const green=0x244d3b
 box(green,41,2.021,z,1.14,.074,2.37)
 box(0x183f31,41,1.946,z,1.023,.085,2.24)
 for(const x of [40.55,41.45])for(const a of [-1,1]){
  cyl(green,x,1.58,z+a*1.04,.024,.7,.046)
  orb(green,x,1.852,z+a*1.04,.063,.078,.063)
 }
 cyl(timber.brass,41,4.265,z,.016,.676)
 for(let i=0;i<5;i++){
  const t=2*P*i/5
  box(timber.brass,41+.15*Math.sin(t),3.94,z+.15*Math.cos(t),.024,.027,.325,t)
  orb(timber.glow,41+.301*Math.sin(t),3.873,z+.301*Math.cos(t),.109,.117,.109)
 }
}

function bracket({obj,orb,cyl,face},glow,wash){
 const shade=new T.LatheGeometry([[0,0],[.061,.012],[.074,.049],[.112,.143],
  [.115,.189],[.093,.218],[.048,.234],[0,.237]].map(([r,y])=>new T.Vector2(r,y)),16)
 const bow=bracketRod([[.021,1.577],[.037,1.864],[.091,2.22],[.033,2.728],
  [.19,2.603],[.439,2.575],[.503,2.496],[.482,2.419],[.448,2.446],[.473,2.473]],.014)
 const scroll=bracketRod([[.042,1.923],[.142,2.137],[.148,2.31],[.068,2.349],
  [.017,2.283],[.056,2.211],[.109,2.235],[.084,2.278]],.01)
 const tie=bracketRod([[.086,2.127],[.223,2.359],[.249,2.609],[.306,2.669],[.35,2.607],[.31,2.594]],.011)
 return (x,z,sign)=>{
  const yaw=sign>0?0:P,tip=x+sign*.482
  face(wash,x+sign*.046,3.48,z,1.02,1.34,P/2-yaw)
  for(const geo of [bow,tie])obj(geo,iron,x,deck,z,1,1,1,yaw)
  for(const a of [-1,1])obj(scroll,iron,x+sign*.015,deck,z,1,1,1,yaw+a*.78)
  for(const h of [1.617,2.698])orb(iron,x+sign*.023,deck+h,z,.032,.07,.058)
  cyl(iron,tip,3.602,z,.024,.117)
  cyl(iron,tip,3.541,z,.068,.07,.03)
  obj(shade,glow,tip,3.285,z,1,1,1)
 }
}
