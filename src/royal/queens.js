import * as T from 'three'
import {sculpture} from '../render/sculpture.js'

// From Prins Jørgens Gård, looking along +X. Trap 5 pp.674–675 gives
// the names, not an order in space. The pairings here are conjectural.
// Local +Z points into the passage. The rows give name, bay X, facing sign,
// head turn and the two wrist elevations.
const bays=[
 ['Thyra Danebod',-47.4,1,-.28,-.05,.05],
 ['Dagmar',-47.4,-1,.18,.11,.11],
 ['Margrethe',-37.6,1,.21,.23,-.19],
 ['Philippa',-37.6,-1,-.17,-.18,.19]
]
const sides=[-1,1],pi=Math.PI,iron=0x272526

// The foot, hem, belt and shoulders are sections through a single carving.
function robes(s,k){
 const lean=k*.13
 s.form([[0,0,0,.29,.2,0],[.045,0,0,.34,.23,0],[.19,0,-.015,.3,.22,.1],
  [.55,-lean,.018,.25,.19,k],[.84,0,0,.235,.17,2*k],
  [1.08,lean,0,.17,.13,3*k],[1.13,lean,0,.165,.13,3*k],
  [1.36,lean,.01,.217,.165],[1.49,0,0,.249,.136],
  [1.55,0,0,.122,.099],[1.65,0,0,.078,.073]],32)
 s.form([[1.08,lean,0,.18,.16],[1.13,lean,0,.18,.16]],20,.78)
 for(const a of sides){
  s.roll([[a*.1,1.53,.1,.036],[a*.22,1.49,0,.075],
   [a*.25,1.11,-.06,.08,.14],[a*.25,.64,-.065,.07,.155],
   [a*.31,.11,-.04,.073,.185],[a*.345,.005,-.05,.055,.16]],.88)
  for(let i=0;i<3;i++){
   const h=i*.046
   s.roll([[a*.23,1.46-h,.07,.018],[a*.15,1.42-h,.132,.026],
    [a*.07,1.39-h,.167,.022],[0,1.38-h,.174,.017]],.97,5)
  }
 }
 for(let i=-2;i<=2;i++){
  const u=i*.094
  s.roll([[u*1.35,.025,.173-i*i*.014,.031],[u,.39,.2-i*i*.016,.035],
   [u*.85-lean,.64,.18-i*i*.011,.026],[lean+u*.6,1.08,.12,.011]],1,6)
 }
}
function head(s,points){
 // Veil, oval tapering to the chin, brow and raised circlet.
 s.form([[1.46,0,-.056,.197,.09],[1.67,0,-.05,.156,.113],
  [1.79,0,-.028,.137,.144],[1.87,0,-.02,.08,.1],[1.89,0,0,.001,.001]],16,.83)
 s.form([[1.575,0,.088,.015,.017],[1.604,0,.067,.067,.074],
  [1.71,0,.039,.114,.111],[1.79,0,.027,.107,.116],
  [1.839,0,.02,.07,.085]],16)
 for(const a of sides){
  s.roll([[a*.09,1.784,.076,.033],[a*.114,1.7,.065,.028],
   [a*.111,1.585,.047,.036],[a*.16,1.49,.07,.019]],.86)
  s.roll([[a*.014,1.726,.149,.01],[a*.046,1.734,.141,.012],
   [a*.083,1.719,.112,.006]],.95,5)
  s.roll([[a*.019,1.704,.148,.004],[a*.05,1.701,.14,.006],
   [a*.071,1.706,.124,.003]],.56,5)
 }
 s.roll([[0,1.73,.14,.008],[0,1.67,.16,.017],[0,1.663,.142,.014]])
 s.roll([[-.036,1.637,.133,.003],[0,1.636,.15,.008],[.036,1.637,.133,.003]],.69,5)
 s.form([[1.789,0,0,.143,.156],[1.806,0,0,.147,.16],[1.845,0,0,.143,.155]],24,.91)
 s.sheet(3,points*4,(i,j)=>{
  const t=2*pi*i/(points*4),peak=j===1&&i%4===0
  const r=j===2?.117:.145
  return [r*Math.sin(t),peak?1.935:1.841+j*.005,r*Math.cos(t)*1.074]
 },true)
}
function queen(g,m,x,z,r,turn,left,right,i){
 const s=sculpture((rgb,n,j,t)=>{
  const light=t*(.87+.13*n.getY(j))
  rgb.push(light,light*.973,light*.92)
 })
 robes(s,turn)
 s.pose(new T.Matrix4().makeRotationY(turn),()=>head(s,6+i))
 for(const a of sides){
  const h=1.13+(a<0?left:right)
  s.roll([[a*.167,1.49,0,.064],[a*.231,1.43,.04,.092],
   [a*.27,1.17,.085,.084],[a*.23,1.14,.167,.08],
   [a*.111,h,.231,.054]],.94,10)
  s.roll([[a*.128,h,.222,.044],[a*.071,h+.021,.246,.043,.033],
   [a*.015,h+.03,.254,.024],[a*.006,h+.031,.248,.003]],1)
 }
 g.obj(s.cast(),m,x,3.04,z,1,1,1,r)
}

// A paired volute and smaller returning tendril, repeated in each grille.
// Use one indexed mesh for all four castings of the same scrollwork.
function ironwork(){
 const s=sculpture((rgb,n,j,t)=>rgb.push(t,t,t))
 for(const a of sides){
  for(const [x,y,r,d] of [[.62,.35,.3,1],[.255,.48,.155,1],[.275,.152,.128,-1],[.782,.544,.092,-1],[.764,.121,.088,1]]){
   const path=[]
   for(let j=0;j<=25;j++){
    const t=j/25,u=d*(pi*.5+t*2.72*pi),b=r*(1-.89*t)
    const w=a*(x+b*Math.cos(u))
    path.push([w,y+b*Math.sin(u),-.115*w*w,.017+.009*Math.sin(t*pi)])
   }
   s.roll(path,1,5)
  }
  for(const u of [.37,.91,.985]){
   s.roll([[u*a,.015,-.115*u*u,.019],[u*a,.65,-.115*u*u,.019]])
  }
 }
 for(const y of [.015,.645]){
  s.roll(Array.from({length:19},(_,i)=>{
   const u=(i-9)/9
   return [u,y,-.115*u*u,.026]
  }))
 }
 return s.cast()
}

function inscription(g,name,x,z,r){
 const map=g.paint(512,96,c=>{
  c.fillStyle='#242324'
  c.fillRect(0,0,512,96)
  c.strokeStyle=c.fillStyle='#d9c9a5'
  c.lineWidth=4
  c.strokeRect(5,5,502,86)
  c.font='bold 54px serif'
  c.textAlign='center'
  c.fillText(name.toUpperCase(),256,67,485)
 })
 g.box(iron,x,2.669,z,.76,.158,.046)
 g.face(new T.MeshStandardMaterial({map}),x,2.669,z+.025*Math.cos(r),.748,.144,r)
}
function pedestal(g,x,z,a){
 g.box(g.grey,x,1.46,z,1.98,1.62,1.04)
 g.box(g.grey,x,2.28,z,2.04,.115,1.08)
 g.box(g.grey,x,2.622,z-a*.08,.8,.58,.705)
 g.box(g.marble,x,2.95,z-a*.08,.882,.18,.754)
}

// 94619305, 94619332 and guide pp.12–13: four outboard bays,
// two flanking the stair and two opposite. Compressed for arrival.js.
export function gateQueens(g){
 const grille=ironwork()
 const stone=new T.MeshStandardMaterial({color:0xfff9f0,roughness:.83,vertexColors:true})
 bays.forEach(([name,x,a,turn,left,right],i)=>{
  const r=a===1?0:pi,z=-24.5-a*2.82
  pedestal(g,x,z,a)
  queen(g,stone,x,z-a*.08,r,turn,left,right,i)
  g.obj(grille,iron,x,2.34,z+a*.516,1,1,1,r)
  inscription(g,name,x,z+a*.516,r)
 })
}

// End the walkable side pockets in front of the projecting bases.
export function atQueenBase(x,z){
 const depth=Math.abs(z+24.5)
 return depth>2.01&&depth<3.65&&bays.some(([,cx])=>Math.abs(cx-x)<1.29)
}