import {bracketRod} from './stair-lamp.js'
import {vaultGeometry} from './groin-vault.js'
import * as T from 'three'

const P=Math.PI,deck=1.23,oak=0x66371e,bead=0x996441,red=0x8c4334
const cream=0xf5eddf,stone=0xcab696,frame=0xe6d7b9

// Google 14→20→25→30 (court) and 21→26→31→36 (Rigsdagsgården).
// The sloping wall is driven by the same [run,height] folds as the flight.
// All other dimensions are relative to the upper face of the broad landing.
export function stairPassages(g,timber,folds){
 const {obj,box}=g
 const local={
  box:(m,x,y,z,...args)=>box(m,x,deck+y,z,...args),
  obj:(geo,m,x,y,z,...args)=>obj(geo,m,x,deck+y,z,...args),
  orb:(m,x,y,z,...args)=>g.orb(m,x,deck+y,z,...args),
  cyl:(m,x,y,z,...args)=>g.cyl(m,x,deck+y,z,...args)
 }
 const lamp=scrollLamp(local,timber.glow,g.paint)
 const glass=new T.MeshStandardMaterial({color:0xc0caca,emissive:0x667488,roughness:.29})
 const wood=timber.panelFinish(0x9a5832,.38)
 const trim=timber.panelFinish(0xbe8048,.33)
 const place=local.box
 local.box=(m,...dims)=>place(m===oak?wood:m===bead?trim:m,...dims)
 passageVaults(g)
 paving(g)
 cheeks(local,folds,lamp,displayPrints(g.paint))
 cupboard(local,folds,timber.brass)
 courtWall(local,glass,lamp)
 eastWall(local,glass,lamp)
 // The two vaulted webs die against the lip of the open stairwell.
 for(const side of [-1,1]){
  const x=41+side*2.08
  box(stone,x,5.637,-2,.31,.169,12)
  box(frame,x,5.779,-2,.39,.115,12)
  box(cream,x,5.92,-2,.46,.167,12)
 }
}

// The barrel over each door intersects the one running lengthwise.
// Use the foyer webs so the vault is open on both axes at every spring.
function passageVaults({obj,tintedVaultGeometry}){
 const bay=vaultGeometry(tintedVaultGeometry,.31)
 const lime=new T.MeshStandardMaterial({color:0xf9f6f1,roughness:.88,vertexColors:true})
 const sy=1.36/1.01,base=deck+3.04-4.54*sy
 for(const z of [-6.25,-2.75,.75,4.25])obj(bay,lime,37.7,base,z,1.3,sy,1.75)
 for(const z of [-5.2,-2,1.2,4.4])obj(bay,lime,44.3,base,z,1.3,sy,1.6)
 // At the end of the return the two aisles widen into the crossing.
 // Centre the last webs on the glazed arches, with a short transverse
 // bay between them. The 4.40 m crowns fit below the 4.42 m backing.
 for(const side of [-1,1]){
  obj(bay,lime,41+side*3.4,base,7.2,1.2,sy,1.2)
  obj(bay,lime,41+side*2.7,base,10.2,1.9,sy,1.8)
 }
 obj(bay,lime,41,base,10.2,.8,sy,1.8)
}

function paving({box,face,paint}){
 const map=paint(256,256,c=>{
  let seed=582
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle='#ddbf83';c.fillRect(0,0,256,256)
  for(let i=0;i<24000;i++){
   c.fillStyle=i%3?'#74442157':'#fff9c687'
   c.fillRect(rand()*256,rand()*256,.5+rand()*1.7,.5+rand()*1.7)
  }
  for(const x of [0,248])for(let i=0;i<64;i++)for(let j=0;j<2;j++){
   c.fillStyle=(i+j)%2?'#f7ecd4':'#412f28'
   c.fillRect(x+j*4,i*4,4,4)
  }
 })
 map.wrapT=T.RepeatWrapping;map.anisotropy=8
 function strip(a,b,c,d,w){
  const tile=map.clone()
  tile.repeat.y=(d-c)/w
  const m=new T.MeshStandardMaterial({map:tile,roughness:.44})
  const x=(a+b)/2,z=(c+d)/2
  box(red,x,deck-.078,z,b-a,.15,d-c)
  face(m,x,deck,z,w,d-c,0,-P/2)
 }
 strip(36.4,39,-8,6,1.79)
 strip(43,43.99,-8,-6.8,.82)
 strip(43,45.6,-6.8,6,1.79)
}

// The white cupboard door follows the rake beneath the first rest.
function cupboard({box},folds,brass){
 const [[s,y],[end,top]]=folds
 const slope=(top-y)/(end-s),x=43.025,z=end-10-1.11
 const h=top-deck-1.11*slope-.34
 const dark=0x938776
 for(const side of [-1,1]){
  const height=h+side*.55*slope
  box(dark,x,height/2,z+side*.55,.014,height,.017)
 }
 box(dark,x,h,z,.014,.017,1.1*Math.hypot(1,slope),0,-Math.atan(slope))
 for(const t of [.43,.91])box(0x827663,x+.014,t,z-.55,.033,.112,.031)
 box(brass,x+.022,.82,z+.43,.038,.045,.045)
 box(brass,x+.051,.82,z+.38,.029,.026,.137)
}

// Pano 25/36: individual coloured prints on light mounts. Original
// cut-paper studies stand in for the small, unresolved illustrations.
function displayPrints(paint){
 const inks=['#305663','#a14e38','#d09b41','#526d4d']
 return inks.map((ink,i)=>{
  const map=paint(384,192,c=>{
   c.fillStyle='#efe8d6';c.fillRect(0,0,384,192)
   c.fillStyle='#d5d6c6';c.fillRect(38,22,308,135)
   for(let j=0;j<4;j++){
    const x=78+j*73,h=51+32*Math.sin(i*3+j)
    c.fillStyle=inks[(i+j)%4]
    c.beginPath()
    c.moveTo(x-33,145);c.lineTo(x-12,h+32);c.lineTo(x+23,h+21)
    c.lineTo(x+32,144);c.fill()
    c.beginPath();c.arc(x+5,h+5,14,0,2*P);c.fill()
   }
   c.fillStyle=ink;c.fillRect(154,169,76,3)
  })
  map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:.62})
 })
}

function cheeks({obj,box},folds,lamp,prints){
 const profile=new T.Shape()
 profile.moveTo(2,0)
 for(const [s,y] of folds)if(s>=2)profile.lineTo(s,Math.max(.01,y-deck-.105))
 profile.lineTo(14,0);profile.closePath()
 const wall=new T.ExtrudeGeometry(profile,{depth:.19,bevelEnabled:false})
 // Back of the return seen from the cross passage beyond z=6.
 box(cream,41,2.29,5.91,3.8,4.58,.18)
 box(oak,41,.093,5.985,3.8,.186,.03)
 for(const side of [-1,1]){
  const x=41+side*2
  obj(wall,cream,x+(side<0?.17:.02),0,-10,1,1,1,-P/2)
  box(oak,x+side*.031,.09,-.8,.057,.18,13.6)
  box(bead,x+side*.042,.186,-.8,.068,.025,13.6)
  // The upper return carries the second display after the staircase ends.
  box(cream,x-side*.095,2.29,5,.23,4.58,2)
  lamp(x+side*.02,3.54,side<0?P:0)
  displayCases(obj,box,x,side,prints)
 }
}

const mount=new T.PlaneGeometry()
function displayCases(obj,box,x,side,prints){
 for(const [z,d] of [[.98,3.82],[5.01,1.9]]){
  box(0x564f42,x+side*.109,.551,z,.182,1.102,d)
  box(0x3e3b32,x+side*.153,1.224,z,.084,.418,d,0,0,side*.32)
  const n=Math.floor(d/.77)
  for(let i=0;i<n;i++){
   const u=z+d*((i+.5)/n-.5)
   const print=prints[(i+(side>0?2:0)+(z>4?1:0))%prints.length]
   // 48 mm along the tilted normal clears the case by 6 mm.
   obj(mount,print,x+side*(.153+.048*Math.cos(.32)),1.224+.048*Math.sin(.32),u,
    d/n-.085,.31,1,side*P/2,-.32)
  }
 }
}

// Local +Z points into the room. Make the head a real curved opening.
function head(r,spring,rise,half,top,depth){
 const s=new T.Shape()
 s.moveTo(-half,spring)
 s.absellipse(0,spring,r,rise,P,0,true)
 s.lineTo(half,spring);s.lineTo(half,top);s.lineTo(-half,top);s.closePath()
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:18})
}

function panel(box,x,z,w,h,sign){
 box(oak,x,h/2,z,.085,h,w)
 for(const y of [.36*h,.773*h]){
  const d=y<h*.5?.54:.245
  box(0x432818,x+sign*.046,y,z,.023,d*h,w-.122)
  box(bead,x+sign*.062,y,z,.018,d*h-.038,w-.159)
  box(0x804924,x+sign*.078,y,z,.023,d*h-.094,w-.211)
 }
}

function courtWall({obj,box,orb},glass,lamp){
 const reveal=head(1.24,2.94,1.05,1.75,4.59,.195)
 box(cream,36.29,2.29,-1,.22,4.58,14)
 for(const z of [-6.25,-2.75,.75,4.25]){
  obj(reveal,cream,36.4,0,z,1,1,1,P/2)
  box(glass,36.425,3.127,z,.032,1.79,2.48)
  for(let i=-5;i<=5;i++)box(frame,36.462,3.127,z+i*.21,.064,1.79,.03)
  for(let i=0;i<8;i++)box(frame,36.473,2.334+i*.228,z,.065,.028,2.48)
  for(let i=-1;i<=1;i++)panel(box,36.5,z+i*.794,.793,2.196,1)
  orb(0xba9350,36.63,1.05,z+.296,.048,.048,.048)
  for(const [y,h,w,m] of [[2.192,.074,2.52,bead],[2.28,.116,2.58,oak],[2.36,.044,2.65,bead]])
   box(m,36.533,y,z,.217,h,w)
  for(let i=-9;i<=9;i++)orb(bead,36.635,2.277,z+i*.129,.031,.061,.048)
  for(const s of [-1,1]){
   const u=z+1.495*s
   box(cream,36.494,1.485,u,.201,2.97,.51)
   box(stone,36.512,3.008,u,.256,.154,.51)
   panel(box,36.575,u,.51,1.507,1)
   box(oak,36.619,1.523,u,.131,.078,.51)
  }
 }
 for(const z of [-4.5,-1,2.5])lamp(36.603,z,0)
}

function eastWall({obj,box,orb},glass,lamp){
 // Sidegang's local v=5 is world x=44. Back it with a thin plaster
 // return until the aisle can widen behind the partition at z=-6.8.
 box(cream,43.979,2.29,-7.4,.022,4.58,1.2)
 box(cream,43.49,4.343,-7.4,.98,.474,1.2)
 box(cream,44.795,2.29,-6.872,1.61,4.58,.144)
 const recess=head(.93,1.47,.85,1.6,3.06,.185)
 box(cream,45.68,2.29,-.4,.16,4.58,12.8)
 for(const z of [-5.2,-2,1.2,4.4]){
  obj(recess,cream,45.6,0,z,1,1,1,-P/2)
  for(const s of [-1,1]){
   const u=z+s*1.265
   box(cream,45.51,.737,u,.18,1.474,.67)
   panel(box,45.441,u,.67,1.51,-1)
   box(oak,45.39,1.529,u,.141,.077,.67)
   box(glass,45.4,2.744,z+s*.362,.044,.456,.672)
   for(const y of [2.474,3.001])box(stone,45.377,y,z+s*.362,.124,.065,.765)
  }
  if(z===-2){
   panel(box,45.522,z,1.45,1.941,-1)
   orb(0xba9350,45.387,1,z+.53,.047,.047,.047)
  }else{
   box(0x553320,45.554,.523,z,.096,1.046,1.86)
   box(frame,45.469,.766,z,.135,.553,1.813)
   for(let i=-7;i<=7;i++)box(stone,45.39,.766,z+.115*i,.051,.51,.027)
   box(bead,45.492,1.079,z,.216,.066,1.858)
  }
 }
 for(const z of [-3.6,-.4,2.8])lamp(45.415,z,P)
}

function scrollLamp({box,obj,orb,cyl},glow,paint){
 const halo=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  map:paint(64,64,c=>{
   const wash=c.createRadialGradient(32,32,0,32,32,32)
   wash.addColorStop(0,'#ffecb7e6');wash.addColorStop(.42,'#ffb95342');wash.addColorStop(1,'#ffac4900')
   c.fillStyle=wash;c.fillRect(0,0,64,64)
  })})
 const reflection=halo.clone();reflection.opacity=.17
 const pool=new T.PlaneGeometry(1.13,1.31)
 const iron=0x29251f
 const shade=new T.LatheGeometry([
  [0,0],[.071,.009],[.076,.042],[.114,.14],[.113,.186],[.093,.218],[.042,.239],[0,.24]
 ].map(([r,h])=>new T.Vector2(r,h)),16)
 // Separate bent rod, rolled tip and two opposed volutes in the plane
 // of the arm. Instance their geometry at every wall bracket.
 const arm=bracketRod([[.034,1.77],[.05,2.1],[.085,2.51],[.04,2.75],[.23,2.656],
  [.44,2.61],[.506,2.56],[.492,2.495],[.46,2.5],[.467,2.53]],.013)
 const brace=bracketRod([[.052,2.07],[.157,2.26],[.247,2.59],[.28,2.683],[.323,2.694],[.34,2.658],[.315,2.643]],.009)
 const curl=bracketRod([[.06,2.08],[.135,2.24],[.107,2.328],[.04,2.337],[.017,2.282],[.052,2.253],[.08,2.284]],.009)
 return (x,z,yaw)=>{
  const sign=Math.cos(yaw),tip=x+sign*.49
  obj(pool,halo,x+sign*.006,2.24,z,1,1,1,P/2-yaw)
  obj(pool,reflection,tip+sign*.25,.008,z,1,1.53,1,0,-P/2)
  box(iron,x+sign*.016,2.268,z,.035,1.046,.044)
  for(const y of [1.804,2.728])orb(iron,x+sign*.027,y,z,.043,.071,.052)
  for(const part of [arm,brace,curl])obj(part,iron,x,0,z,1,1,1,yaw)
  for(const a of [-1,1])obj(curl,iron,x+sign*.025,0,z,1,1,1,yaw+a*.91)
  cyl(iron,tip,2.455,z,.023,.115)
  cyl(iron,tip,2.39,z,.068,.071,.03)
  obj(shade,glow,tip,2.137,z,1,1,1)
 }
}
