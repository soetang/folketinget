// Right turn from Prins Jørgens Gård, fitted to 94618602 and 94618601.
// Each flight is a strip: start centre, uphill direction, clear stone
// width, base, number of rises, going and rise. Use it for both the
// tread joints and the continuous walking surface.
import {royalFloor} from './plan.js'
import {guardVault} from './guard-vaults.js'

const axis=-42.5,columns=[-7.5,-3,1.5],sides=[-1,1]
const plaster=0xe6ddce,cream=0xfff4dd,shade=0xb9a689,bronze=0x78552f
const wine=0x80212a,velvet=0x52111a,oak=0x67412a,slate=0x61574d
export const queenHead=13.36
const flights=[
 [axis,-21.4,0,1,4,.77,12,.3,(2.73-.77)/12],
 [axis,5.04,0,1,3,2.73,3,.32,.16],
 [-37.25,7.56,1,0,2.52,3.21,8,.32,.18],
 [-33.06,9.55,0,1,2.58,4.65,7,.32,.18],
 [-35.725,17,0,-1,2.75,5.91,14,.26,.18]
]
const lanes=[
 [-44.04,-40.96,-21.65,-12.56],
 [-43.37,-41.63,-12.6,-10.36],
 [-44.04,-36.96,-10.4,4.56],
 [-43.53,-41.47,4.5,6.8],
 [-44.04,-32.28,6.76,8.35],
 [-33.89,-32.28,8.3,18.3],
 [-36.61,-33.8,17.42,18.3],
 [-36.61,-34.84,queenHead-.1,17.5]
]
export function queenRouteOpen(x,z){
 if(!lanes.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return false
 return !columns.some(v=>Math.abs(x+40.5)<.84&&Math.abs(z-v)<.84)
}

// Only the unroped half of the double stair exchanges floors. A small
// overlap admits the next 3 cm walking sample in either direction.
export function atQueenHead(x,z){
 return x>=-36.61&&x<=-34.84&&z>queenHead-.55&&z<queenHead+.09
}

export function queenRouteHeight(x,z){
 for(const [a,b,dx,dz,width,y,count,going,rise] of flights){
  const u=(x-a)*dx+(z-b)*dz
  if(u>=0&&u<=count*going&&Math.abs((x-a)*dz-(z-b)*dx)<width/2)
   return y+u*rise/going
 }
 return landingHeight(x,z)
}
function landingHeight(x,z){
 if(z< -21.4)return .77
 if(z<6)return 2.73
 if(z<=8.35&&x< -37.25)return 3.21
 if(z<9.55)return 4.65
 if(x< -34.35&&z<=queenHead)return royalFloor
 return 5.91
}

function block(g,m,a,b,c,d,lo,hi){
 g.box(m,(a+b)/2,(lo+hi)/2,(c+d)/2,b-a,hi-lo,d-c)
}
function flags(g,a,b,c,d,y){
 block(g,slate,a,b,c,d,y-.18,y-.012)
 const nx=Math.round((b-a)/.86),nz=Math.max(1,Math.round((d-c)/.86))
 const w=(b-a)/nx,l=(d-c)/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
  g.box((2*i+j)%5?g.marble:g.lime,a+(i+.5)*w,y-.039,c+(j+.5)*l,w-.005,.078,l-.005)
}

function flight(g,[x,z,dx,dz,w,y,n,t,r],carpet){
 const at=(u,h,d=0)=>[x+dx*u+dz*d,y+h,z+dz*u-dx*d]
 const angle=Math.atan2(dx,dz)
 // Bed the return inside the divider. At its head, butt the stone
 // against the exposed cap instead of running through its top face.
 const seat=dz<0?.08:0
 for(let i=0;i<n;i++){
  const u=(i+.5)*t,h=(i+1)*r
  const cut=i===n-1?2*seat:seat
  g.box(g.lime,...at(u,h-.145,cut/2),w-cut,.208,t,angle)
  g.box(cream,...at(u-.012,h-.024,cut/2),w-cut,.048,t+.024,angle)
  if(carpet){
   g.box(wine,...at(u-.012,h+.009),1.42,.018,t+.026,angle)
   g.box(velvet,...at(i*t-.021,h-r/2),1.42,r,.022,angle)
   g.box(bronze,...at(i*t-.04,h-r+.023),1.5,.025,.024,angle)
  }
 }
 for(const s of sides){
  const d=s*(w/2-.205)
  g.rod(g.brass,at(0,.94,d),at(n*t,n*r+.94,d),.047)
  for(const i of [0,Math.floor(n/2),n-1]){
   const u=(i+.5)*t,h=(i+1)*r
   g.cyl(bronze,...at(u,h+.47-r/4,d),.031,.94-r/2,.031,8)
   g.cyl(bronze,...at(u,h+.027,d),.052,.054,.052,12)
   g.cyl(g.brass,...at(u,h+.061,d),.042,.016)
  }
 }
}

function gateEnd(g,pendant){
 // The two leaves lie back against the passage sides. Preserve a clear
 // 2.4 m opening between their stone reveals.
 for(const s of sides){
  const x=axis+s*1.17
  g.box(g.grey,axis+s*1.6,5.33,-12,.8,5.3,.36)
  g.box(oak,x,4.35,-11.4,.103,3.24,1.16)
  for(const h of [3.45,5]){
   g.box(bronze,x-s*.062,h,-11.4,.035,1.19,.87)
   g.box(oak,x-s*.085,h,-11.4,.025,1.11,.79)
  }
  g.orb(g.brass,x-s*.127,3.84,-10.98,.057,.06,.058)
  g.box(g.grey,axis+s*1.75,5.33,5.94,.5,5.3,.28)
 }
 for(const z of [-12,5.94]){
  block(g,plaster,-44.5,-40.5,z-.15,z+.15,6.08,7.99)
  g.box(g.grey,axis,6.12,z,3.52,.23,.42)
 }
 block(g,plaster,-44.68,-44.5,-20.9,8.82,.65,8.02)
 block(g,plaster,-40.5,-40.32,-20.9,-12,.65,7.98)
 block(g,plaster,-40.5,-36.32,-12.18,-12,2.6,7.98)
 block(g,plaster,-44.5,-40.5,-20.9,-12,7.97,8.05)
 for(const x of [-44.42,-40.58]){
  g.box(g.grey,x,3.15,-15,.16,.84,5.6)
  g.box(cream,x,3.59,-15,.195,.065,5.6)
 }
 flags(g,-44.5,-40.5,-17.8,-12,2.73)
 pendant(g,axis,6.01,-15.1,7.97)
}

// Two aisles, four groined bays, three freestanding supports. The
// masonry returns at the ends carry the other two transverse arches.
function vaultedHall(g,pendant){
 const vault=guardVault()
 block(g,plaster,-36.5,-36.32,-12,6,2.6,8.02)
 block(g,plaster,-40.5,-36.32,5.8,6,2.6,8.02)
 block(g,plaster,-44.5,-36.5,-12,6,7.97,8.05)
 for(const x of [axis,-38.5])for(let i=0;i<4;i++){
  const z=-9.75+i*4.5
  g.obj(vault.geometry,vault.material,x,6.7,z,2,1.27,2.25)
  if(i%2===(x===axis?0:1))pendant(g,x,6.23,z,7.97)
 }
 supports(g)
 // Return the aisle dado into the two masonry jambs.
 for(const [z,s] of [[5.8,-1],[-12,1]]){
  g.box(g.grey,-38.57,3.11,z+s*.07,3.86,.76,.14)
  g.box(cream,-38.5825,3.53,z+s*.0825,3.835,.09,.165)
 }
 flags(g,-44.5,-36.5,-12,5.04,2.73)
 flags(g,-41,-36.5,5.04,5.8,2.73)
 flags(g,-44.5,-44,5.04,5.8,2.73)
}

function supports(g){
 for(const z of columns){
  g.shadow(-40.5,z,1.94,1.94,2.739)
  g.cyl(g.grey,-40.5,4.81,z,.346,3.45,.293,12)
  for(const [y,w,h] of [[2.93,1,.4],[3.18,.87,.13],[6.56,.91,.29]])
   g.box(g.lime,-40.5,y,z,w,h,w)
  for(const y of [3.26,6.27,6.38])g.cyl(shade,-40.5,y,z,.407,.092,.407,12)
  for(const x of [-44.5,-36.5])g.box(g.grey,x,4.72,z,.26,3.98,.43)
 }
 for(const x of [-44.43,-36.57]){
  g.box(g.grey,x,3.11,-3,.14,.76,18)
  g.box(cream,x,3.53,-3,.19,.09,18)
 }
}

// A shallow return under the low soffit; stop at the open stair well.
// Runs go in positive X or Z. The sign points into the room.
function stairTrim(g){
 function run(x,z,dx,dz,side,y,top){
  function strip(m,h,t,d){
   const offset=side*(d-.004)/2
   g.box(m,x+dx/2+(dz?offset:0),y+h+(dz?.002:0),z+dz/2+(dx?offset:0),
    dx||d+.004,t,dz||d+.004)
  }
  if(top){
   strip(shade,-.146,.024,.036)
   strip(cream,-.098,.072,.053)
   strip(g.lime,-.047,.03,.072)
   strip(cream,-.015,.034,.096)
  }else{
   strip(g.grey,.096,.2,.043)
   strip(cream,.209,.026,.059)
  }
 }
 // Stop the mouldings 10 mm short of the exposed divider end.
 for(const wall of [[-44.5,6.09,3.5,0,1],[-41,6.3,9.23,0,1],[-44.5,8.82,10.15,0,-1],
  [-44.5,6,0,2.82,1],[-31.77,6.3,0,12.58,-1],[-34.35,8.82,0,8.17,1],
  [-34.35,18.88,2.58,0,-1]])run(...wall,8.02,true)
 run(-41,6.3,3.75,0,1,3.21)
 run(-44.5,8.82,7.25,0,-1,3.21)
 run(-44.5,6,0,2.82,1,3.21)
 run(-34.69,6.3,2.92,0,1,4.65)
 run(-31.77,6.3,0,3.25,-1,4.65)
 run(-34.35,8.82,0,.73,1,4.65)
 run(-31.77,11.79,0,7.09,-1,5.91)
 run(-34.35,11.79,0,5.2,1,5.91)
 run(-37.1,18.88,5.33,0,-1,5.91)
 run(-37.1,17,0,1.88,1,5.91)
 // Follow the tread ends between the two turns.
 for(const [x,z,dx,dz,w,y,n,t,r] of flights.slice(2,4)){
  for(const s of sides)for(let i=0;i<n;i++)
   run(x+dx*i*t-dz*s*w/2,z+dz*i*t-dx*s*w/2,dx*t,dz*t,s,y+(i+1)*r)
 }
}

// Fold the lower flights under the roped ascent. Keep the final return
// open to the suite and close the ceiling over its neighbouring flight.
function stairFoot(g,pendant){
 flags(g,-44.5,-37.25,6,8.82,3.21)
 block(g,plaster,-37.25,-31.63,6.12,6.3,2.7,8.02)
 // Butt the short return against the back of the 280 mm gate jamb.
 block(g,plaster,-41,-37.25,6.08,6.3,2.7,8.02)
 block(g,plaster,-40.5,-37.25,6,6.08,2.7,8.02)
 block(g,plaster,-44.5,-34.35,8.82,8.99,2.7,8.02)
 block(g,plaster,-44.5,-31.77,6,8.82,8.02,8.2)
 block(g,plaster,-31.77,-31.62,6.3,18.88,3.1,8.24)
 block(g,plaster,-34.51,-34.35,8.82,17,4.35,8.31)
 block(g,plaster,-34.35,-31.77,8.82,18.88,8.02,8.22)
 block(g,plaster,-37.1,-34.51,13.2,queenHead,5.72,8.27)
 block(g,plaster,-37.26,-37.1,queenHead,18.88,5.72,8.27)
 block(g,plaster,-37.1,-31.77,18.88,19,5.72,8.43)
 block(g,g.grey,-34.51,-34.35,queenHead,17,8.31,8.43)
 // Meet the 160 mm carpet bed at 8.27 and the soffit at 8.22.
 block(g,shade,-34.35,-34.28,17,18.7,8.22,8.27)
 block(g,shade,-37.1,-31.77,18.7,18.88,8.22,8.424)
 flags(g,-34.69,-31.77,6.3,8.82,4.65)
 flags(g,-34.35,-31.77,8.82,9.55,4.65)
 flags(g,-34.35,-31.77,11.79,17,5.91)
 flags(g,-37.1,-31.77,17,18.88,5.91)
 for(const [x,z,w,d,y] of [[-33.52,7.56,2.34,1.42,4.65],[-33.06,8.91,1.42,1.28,4.65],
  [-33.06,14.75,1.42,5.92,5.91],[-34.3925,17.85,4.085,1.42,5.91]]){
  g.box(wine,x,y+.009,z,w,.018,d)
 }
 pendant(g,-42.5,6.42,7.6,8.02)
 stairTrim(g)
 for(const [x,z,y,dx,dz] of [[-38,8.72,5.86,0,1],[-31.88,10.94,6.91,1,0],
  [-32.61,18.77,7.36,0,1]]){
  g.orb(bronze,x+dx*.101,y-.084,z+dz*.101,dx?.024:.102,.164,dz?.024:.102)
  g.cyl(g.brass,x,y-.078,z,.12,.021)
  g.orb(g.brass,x,y-.176,z,.046,.039,.046)
  g.cyl(bronze,x,y-.12,z,.114,.098)
  g.orb(g.glow,x,y,z,.092,.15,.092)
 }
}

export function buildQueenRoute(g,pendant){
 gateEnd(g,pendant)
 vaultedHall(g,pendant)
 stairFoot(g,pendant)
 flights.forEach((f,i)=>flight(g,f,i>1))
}
