import {pendantX,pendantZ} from './ceiling.js'
import * as T from 'three'

const P=Math.PI

const lathe=(n,rows)=>new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n)

// Radius, height, finish. Use one instanced draw per turning, including
// the dark reveals and polished fillets between successive mouldings.
function turned(n,rows){
 const g=lathe(n,rows),colors=[]
 const palette=rows.map(([,,color])=>new T.Color(color))
 for(let i=0;i<=n;i++)for(const c of palette)colors.push(c.r,c.g,c.b)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}

const dark=0x39251b,aged=0x6d482b,bright=0xbc8949,gilt=0xe6bf7b

function scallopedDrum(){
 const drum=turned(60,[[.491,-.024,bright],[.518,-.029,bright],[.538,-.019,dark],
  [.55,.002,aged],[.55,.026,bright],[.542,.033,dark],[.553,.059,aged],
  [.584,.092,dark],[.599,.153,aged],[.596,.165,dark],[.609,.183,bright],
  [.607,.204,aged],[.594,.222,aged],[.588,.232,dark],[.59,.269,aged],
  [.581,.277,bright],[.564,.266,dark],[.552,.218,dark],[0,.218,dark]])
 const rim=drum.attributes.position
 for(let i=0;i<rim.count;i++){
  if(rim.getY(i)>.24){
   const a=2*P*drum.attributes.uv.getX(i)
   rim.setY(i,rim.getY(i)+.026*Math.cos(10*a))
  }
 }
 drum.computeVertexNormals()
 return drum
}

export function buildChamberPendants(geometry,{hall}){
 const {obj,paint}=geometry

 // Ceiling roses, pendant finials and pools of warm light.
 const bloom=new T.SpriteMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,blending:T.AdditiveBlending,map:paint(128,128,c=>{
  let g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffdea465');g.addColorStop(.5,'#ffcc7c14');g.addColorStop(1,'#ffbd6800')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 // F-aa6a, F-e3a: five turned stays, scalloped bronze drum and a warm
 // opal bowl. The two banks leave the centre line open to the public gallery.
 const bowl=lathe(40,[[0,-.415],[.078,-.41],[.155,-.395],[.228,-.371],
  [.295,-.337],[.356,-.296],[.409,-.246],[.452,-.19],[.484,-.129],
  [.504,-.064],[.51,-.015],[.51,.01]])
 // Lathe v follows the meridian, from the button to the shadow of the lip.
 // The fine joins fan out from the button and fork partway up the glass.
 const opal=new T.MeshBasicMaterial({toneMapped:false,map:paint(640,128,c=>{
  const g=c.createLinearGradient(0,128,0,0)
  for(const [v,color] of [[0,'#dd9842'],[.11,'#ffd583'],[.34,'#ffe7a7'],
   [.62,'#fff4cb'],[.81,'#fffceb'],[.88,'#fff1c1'],[.94,'#e49339'],[1,'#b36327']]){
   g.addColorStop(v,color)
  }
  c.fillStyle=g;c.fillRect(0,0,640,128)
  c.strokeStyle='#ad661f47';c.lineWidth=.85;c.beginPath()
  for(let i=0;i<5;i++){
   const u=64+128*i
   c.moveTo(u,128);c.lineTo(u,66)
   c.lineTo(u-64,28);c.lineTo(u-64,0)
   c.moveTo(u,66);c.lineTo(u+64,28)
   c.moveTo(u+64,128);c.lineTo(u+64,28)
  }
  c.stroke()
 })})
 const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.29})
 const drum=scallopedDrum()
 const button=turned(14,[[0,-.537,dark],[.027,-.528,aged],[.045,-.501,dark],
  [.047,-.478,aged],[.035,-.46,dark],[.055,-.45,bright],[.061,-.426,aged],
  [.084,-.42,dark],[.085,-.406,bright],[.068,-.398,dark]])
 // Hub and segmented drop pipe, measured in chamber heights.
 const drop=turned(14,[[0,9.029,bright],[.025,9.049,gilt],[.021,9.081,aged],
  [.053,9.113,bright],[.063,9.165,gilt],[.05,9.189,aged],[.073,9.2,bright],
  [.078,9.218,dark],[.118,9.226,gilt],[.134,9.256,bright],[.13,9.313,aged],
  [.101,9.351,bright],[.073,9.364,dark],[.076,9.413,bright],[.055,9.451,aged],
  [.023,9.464,bright],[.023,10.72,bright],[.041,10.735,aged],[.046,10.78,gilt],
  [.068,10.819,bright],[.069,10.86,aged],[.05,10.895,bright],[.023,10.914,aged],
  [.023,11.937,bright],[.044,11.956,aged],[.046,12.009,bright]])
 const collar=turned(8,[[.022,-.025,aged],[.032,-.017,bright],[.032,.013,gilt],[.022,.025,aged]])
 // Local +Y runs from the seat on the drum to the underside of the hub.
 const rise=9.25-7.7,inset=.54-.091,length=Math.hypot(rise,inset)
 const stay=turned(8,[[.032,0,aged],[.034,.05,bright],[.013,.09,aged],
  [.013,.29,bright],[.024,.31,gilt],[.013,.335,aged],[.013,.65,bright],
  [.025,.664,gilt],[.028,.699,aged],[.052,.73,gilt],[.056,.765,bright],
  [.041,.792,gilt],[.022,.813,aged],[.013,.843,bright],[.013,1.207,bright],
  [.023,1.23,gilt],[.013,1.253,aged],[.013,length-.063,bright],
  [.026,length-.041,gilt],[.027,length,aged]])
 // Set the fluted rose into the beam crossing (F-aa6a), with the
 // shortened pipe entering its centre at 11.98.
 const plaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.93})
 const ivory=0xf8f5ef,shade=0xb6aea1,cream=0xe4ded3
 const rose=turned(32,[[0,12.313,shade],[.067,12.313,cream],[.097,12.34,ivory],
  [.096,12.37,shade],[.154,12.382,cream],[.17,12.407,ivory],[.16,12.431,shade],
  [.205,12.446,cream],[.272,12.533,shade],[.405,12.579,shade],[.64,12.613,cream],
  [.673,12.587,ivory],[.752,12.591,cream],[.803,12.605,ivory],[.818,12.643,cream],
  [.855,12.653,shade],[.868,12.677,ivory],[.77,12.713,cream],[.749,12.79,shade]]).translate(0,-12.313,0)
 const rib=turned(6,[[.03,0,shade],[.045,.04,ivory],[.034,.062,cream],
  [.052,.099,ivory],[.042,.125,shade],[.062,.168,ivory],[.05,.198,cream],
  [.073,.248,ivory],[.068,.278,cream],[.032,.308,shade]])
 const relief=new T.SphereGeometry(1,5,4)
 const patina=new T.MeshStandardMaterial({color:0x805733,metalness:.45,roughness:.33})

 function hangPendant(x,z){
  const y=7.49
  obj(rose,plaster,x,11.98,z,.67,.67,.67)
  for(let i=0;i<8;i++){
   const a=i*P/4
   obj(rib,plaster,x+.085*Math.sin(a),12.035,z+.085*Math.cos(a),.67,.67,.67,a,1.14)
  }
  obj(drop,bronze,x,0,z,1,1,1)
  for(const h of [9.78,10.13,10.47,11.38,11.79])obj(collar,bronze,x,h,z,1,1,1)
  obj(bowl,opal,x,y,z,1,1,1)
  obj(button,bronze,x,y,z,1,1,1)
  obj(drum,bronze,x,y,z,1,1,1)
  for(let i=0;i<10;i++){
   const a=i*P/5
   if(i%2===0){
    obj(stay,bronze,x+.54*Math.sin(a),7.7,z+.54*Math.cos(a),1,1,1,a,-Math.atan2(inset,rise))
    obj(relief,patina,x+.502*Math.sin(a),y-.029,z+.502*Math.cos(a),.037,.041,.03,a)
   }
   // Raised catches and small festoons on the belly of the bronze band.
   obj(relief,patina,x+.576*Math.sin(a),y+.138,z+.576*Math.cos(a),.022,.079,.029,a,.21)
   for(let j=1;j<=7;j++){
    const b=a+j*P/40,t=(j-4)/3,r=.58+.011*t*t
    obj(relief,patina,x+r*Math.sin(b),y+.091+.05*t*t,z+r*Math.cos(b),.025,.018,.019,b,0,.59*t)
   }
  }
  const halo=new T.Sprite(bloom)
  halo.position.set(x,y-.18,z);halo.scale.set(2.7,2.1,1);hall.add(halo)
 }
 for(const x of pendantX)for(const z of pendantZ)hangPendant(x,z)
}
