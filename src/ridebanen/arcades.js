import {buildSouthBend} from './south-bend.js'
import {gallery,loggia} from '../exterior/west-return.js'
import {eastRide,westRide} from './ride-plan.js'
import {stable} from './stable-plan.js'
import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'
import {finishSurface} from '../exterior/vaults.js'
import {loggiaVault} from './loggia-vault.js'

const P=Math.PI

const turnX=38.5,turnZ=eastRide.end
// Riding-ground loggias. Local depth runs from the courtyard into each wing.
const pitch=6.26,radius=2.31,spring=3.76,plaster=0xe6d7bd,chalk=0xf6edd8,
      ashlar=0xc9b99f,patina=0x52766d,seam=0x354e49,slate=0x373a40
// The low ranges are set outboard of the riding halls. A transverse
// bay turns each arcade back to the main run at the first tall pilaster.
const first=107.5-6.5*pitch-4*pitch,walkEnd=first+pitch-.82
// The east gallery's fork is carried by the respond at x=68.90.
const eastOffset=68.90-eastRide.inner-3.94,eastStart=36.55,respond=37.46
const streetEnd=107.5+6.5*pitch,west=-westRide.street
const bed=11.455,drip=11.7,stoneY=(bed+drip)/2,stoneH=drip-bed

// Pale painted boards: four runs of diagonal boards across the carriage gates.
// Keep the grain parallel to each board, with abrasion concentrated at the foot.
function paintCarriageGate(c){
  let seed=191
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  function diagonalBoards(){
    for(let i=0;i<4;i++){
      c.save()
      c.translate(i*128,0)
      c.transform(1,i%2?-1:1,0,1,0,i%2?128:0)
      for(let j=-4;j<15;j++){
        const y=j*40
        c.fillStyle=['#a5a49d','#aeada6','#a9a9a4','#b2b0a7'][Math.floor(rnd()*4)]
        c.fillRect(0,y,128,40)
        for(let k=0;k<36;k++){
          c.fillStyle=k%2?'#604e3b15':'#f9f2da19'
          c.fillRect(rnd()*95,y+2+rnd()*36,4+rnd()*29,.4+rnd())
        }
        c.fillStyle='#564e43';c.fillRect(0,y,128,1.8)
        c.fillStyle='#d7d4c6';c.fillRect(0,y+2,128,1.5)
      }
      c.restore()
    }
  }
  diagonalBoards()
  for(const x of [128,384]){
    c.fillStyle='#5b575294';c.fillRect(x-1,0,2,544)
    c.fillStyle='#e2dbc8a3';c.fillRect(x+1,0,1,544)
  }
  for(const [x,y,w,h,col] of [[0,0,512,66,'#211d1999'],[0,544,512,-87,'#4434249c'],
      [0,0,38,544,'#2f261c8a'],[512,0,-38,544,'#2f261c8a']]){
    const fade=c.createLinearGradient(x,y,x+(h===544?w:0),y+(h===544?0:h))
    fade.addColorStop(0,col);fade.addColorStop(1,'#31241500')
    c.fillStyle=fade;c.fillRect(x,y,w,h)
  }
  for(let i=0;i<470;i++){
    c.fillStyle=i%3?'#56412d4a':'#ddd3b784'
    c.fillRect(rnd()*512,544-rnd()**3*65,1+rnd()*5,1+rnd()*2)
  }
  c.fillStyle='#302c27';c.fillRect(254,0,4,544)
}

function arcadeStations({cube,plane,obj,box,face,paint,trim,light,iron,dark},limewash,rib,hood){
  // The inside wall catches reflected light from the openings. The vertical
  // ramp is shared by the swept wall and the long runs, independent of UV width.
  const recess=new T.MeshStandardMaterial({color:0xbab4af,map:paint(16,256,c=>{
    const g=c.createLinearGradient(0,0,0,256)
    for(const [t,col] of [[0,'#514137'],[.2,'#766253'],[.48,'#a89179'],[.74,'#b49d86'],[1,'#776457']])
      g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,16,256)
    c.fillStyle='#705d50';c.fillRect(0,218,16,3)
    c.fillStyle='#887666';c.fillRect(0,221,16,35)
  })})
  // Damp darkens the lower stones unevenly beneath the dry cap.
  const footing=new T.MeshStandardMaterial({roughness:.97,map:paint(128,48,c=>{
    const g=c.createLinearGradient(0,0,0,48)
    g.addColorStop(0,'#706252');g.addColorStop(.24,'#998977');g.addColorStop(1,'#61584c')
    c.fillStyle=g;c.fillRect(0,0,128,48)
    for(let i=0;i<128;i++){
      const h=7+4*Math.sin(i*.14)+3*Math.cos(i*.32)
      c.fillStyle='#372f2533';c.fillRect(i,48-h,1,h)
    }
  })})
  function glazing(rows){
    const h=rows*46+20
    return new T.MeshStandardMaterial({map:paint(204,h,c=>{
      c.fillStyle='#f8f3e7';c.fillRect(0,0,204,h)
      for(let i=0;i<4;i++)for(let j=0;j<rows;j++){
        const x=8+i*46+(i>1?6:0),y=8+j*46+(j>1?6:0)
        c.fillStyle='#796f60';c.fillRect(x,y,44,44)
        const g=c.createLinearGradient(x,y,x+12,y+40)
        g.addColorStop(0,j<2?'#8a9ba2':'#4c565a')
        g.addColorStop(1,(i+j)%3?'#293135':'#38474c')
        c.fillStyle=g;c.fillRect(x+2,y+3,42,41)
      }
      const shade=c.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#23191298');shade.addColorStop(.14,'#23191200')
      c.fillStyle=shade;c.fillRect(0,0,204,h)
    }),roughness:.45})
  }
  const sash=glazing(6),tall=glazing(8),innerSash=sash.clone()
  innerSash.color.setHex(0x9d9792)
  const door=new T.MeshStandardMaterial({roughness:.79,map:paint(512,544,paintCarriageGate)})
  door.map.anisotropy=4
  const fan=new T.CircleGeometry(1,24,0,P),bow=new T.RingGeometry(.955,1,24,1,0,P)
  const globe=new T.SphereGeometry(1,12,8)
  const opal=new T.MeshStandardMaterial({roughness:.32,vertexColors:true})
  finishSurface(globe,(x,y,z)=>new T.Color(0xffefd1).multiplyScalar(
    .69+.22*y+.34*Math.max(0,.6*x+.8*z)**12-.21*Math.max(0,-y)**4))
  // The service leaves sit on the exposed rear of the west gallery,
  // between the low loggia and the palace. Leave the crossing clear.
  function serviceDoor(){
    const [a,b]=loggia,[u,v]=gallery[2],yaw=Math.atan2(b-v,u-a)
    const X=(a+u)/2,Z=(b+v)/2,c=Math.cos(yaw),s=Math.sin(yaw)
    const panel=(m,x,y,w,h,z,d)=>box(m,X+c*x+s*z,y,Z-s*x+c*z,w,h,d,yaw)
    panel(dark,0,1.83,1.21,3.3,.026,.07)
    panel(plaster,0,1.83,1.15,3.24,.069,.054)
    face(glazing(4),X+.1*s,2.52,Z+.1*c,1.02,1.71,yaw)
    panel(chalk,0,1.83,.082,3.22,.109,.032)
    panel(trim,0,1.83,.012,3.22,.127,.008)
    for(const k of [-1,1]){
      const x=k*.287
      panel(trim,x,.93,.414,1.015,.1,.016)
      panel(chalk,x,.92,.391,.981,.112,.014)
      panel(ashlar,x,.92,.353,.94,.12,.01)
      panel(plaster,x,.917,.328,.913,.129,.012)
      panel(chalk,x,1.646,.51,.041,.122,.056)
      for(const y of [.91,3.08]){
        panel(iron,k*.595,y,.088,.16,.07,.092)
        panel(iron,k*.553,y,.04,.32,.122,.053)
        panel(trim,k*.553,y,.048,.045,.15,.018)
      }
    }
    panel(iron,-.071,1.49,.044,.18,.139,.026)
    panel(iron,-.115,1.54,.148,.029,.165,.052)
    panel(dark,.744,1.74,.092,.127,.031,.072)
    panel(trim,.744,1.74,.041,.047,.072,.015)
  }
  serviceDoor()

  // A common station frame keeps straight and swept bays on the same spring line.
  function station(X,Z,rot){
    const sn=Math.sin(rot),cs=Math.cos(rot)
    function put(g,m,u,y,w,h,d,v=0,roll=0){
      obj(g,m,X-u*sn+v*cs,y,Z-u*cs-v*sn,w,h,d,rot,0,roll)
    }
    const b=(...a)=>put(cube,...a)
    function cornerCourses(){
      // The rusticated face continues round the exposed end of the pier.
      b(trim,.61,3.81,1.11,5.6,.06,-.838)
      for(let j=0;j<9;j++)b(plaster,.61,1.35+j*.615,1.09,.581,.13,-.88)
    }
    function pier(lamp,back,corner,projected=false){
      // At the two tangencies the pier straddles the surveyed line.
      // Return the impost over its full seat; the rib still runs to the
      // rear respond, whose position is set by the inner wall.
      if(projected){
        station(X+.61*sn,Z+.61*cs,rot).pier(false,false,corner)
        b(chalk,1.02,3.67,2.02,.27,.42)
      }else frontPier(corner)
      if(!back)return
      backPier(lamp)
    }
    function frontPier(corner){
      b(plaster,.61,1.88,1.64,3.76,1.22)
      for(const [y,h,w,m] of [[.354,.692,1.86,footing],[.76,.12,1.94,0x726556],[.901,.162,1.77,light],
            [3.46,.15,1.8,light],[3.67,.27,2.02,chalk]])
        b(m,.61,y,w,h,w-.4)
      // Projected rustication, with the recessed joints left in shadow.
      b(trim,-.028,3.81,1.1,5.6,.07)
      for(let j=0;j<9;j++)b(j%3===0?plaster:chalk,-.074,1.35+j*.615,1.08,.581,.13)
      // Back the projecting courses from impost to cap. On the bends
      // the pier stands forward of the continuous cornice.
      b(plaster,.55,5.51,1.06,3.54,1.12)
      b(ashlar,-.12,7.57,1.18,.71,.34)
      if(corner)cornerCourses()
    }
    function backPier(lamp,depth=4){
      b(light,3.94,1.92,.77,3.72,.35)
      for(const y of [.66,3.64])b(ashlar,3.87,y,.98,y<1?.96:.29,.47)
      b(trim,3.83,1.17,1.05,.12,.52)
      put(rib,limewash,4-(depth-1.22)/2,spring,1,1.27,(depth-1.22)/2.78)
      if(lamp){
        // Black wall shoe, through-stem and the stepped socket under the glass.
        b(iron,1.246,2.76,.123,.238,.084)
        b(iron,1.48,2.76,.049,.051,.55)
        b(iron,1.73,2.714,.061,.55,.061)
        b(iron,1.73,2.928,.109,.079,.109)
        b(trim,1.73,2.969,.138,.027,.138)
        put(globe,opal,1.73,3.13,.185,.179,.185)
      }
    }
    function opening(parts,drop=0,scale=1){
      for(const [g,m,u] of parts)put(g,m,u,spring,scale,1,1)
      b(plaster,-.075,6.37-drop/2,.37,.57+drop,.23)
    }
    function window(u,y,w,h,top=false){
      b(dark,u-.046,y,w+.16,h+.16,.135)
      const covered=y<6&&u===4
      put(plane,covered?innerSash:top?tall:sash,u-.126,y,w,h,1)
      const jamb=covered?trim:ashlar
      for(const k of [-1,1])b(jamb,u-.126,y,.146,h+.3,.28,k*(w/2+.116))
      b(covered?trim:chalk,u-.16,y-(h/2+.11),w+.54,.19,.4)
      b(jamb,u-.16,y+(h/2+.11),w+.54,.19,.4)
      if(top){
        b(trim,u-.16,y+h/2+.26,w+.76,.1,.48)
        put(hood,ashlar,u-.075,y+h/2+.26,1,1,1)
      }
    }
    function portal(open=false){
      if(!open)b(iron,3.94,1.98,3.52,3.68,.22)
      if(!open)put(plane,door,3.803,1.92,3.26,3.46,1)
      put(fan,iron,3.818,3.79,1.74,1.64,1)
      // Follow the elliptical head with a second concentric glazing bar.
      for(const r of [.55,1])put(bow,light,3.765,3.79,1.74*r,1.64*r,1)
      for(let j=1;j<8;j++){
        const a=P*j/8,x=1.7*Math.cos(a),y=1.6*Math.sin(a)
        b(light,3.79,3.79+y/2,Math.hypot(x,y),.033,.036,x/2,Math.atan2(y,x))
      }
      b(light,3.785,3.717,3.43,.166,.13)
      b(ashlar,3.737,3.787,3.45,.034,.072)
      b(ashlar,3.731,3.747,.183,.204,.11)
      for(const k of [-1,1]){
        b(light,3.784,1.93,.085,3.46,.104,1.668*k)
        for(const y of [.63,2.17,2.64,3.39]){
          b(iron,3.788,y,.152,.058,.042,1.586*k)
          b(iron,3.75,y,.048,.195,.061,1.539*k)
          b(trim,3.741,y+.033,.055,.022,.063,1.539*k)
        }
      }
      if(open)return
      // Surface latch with rubbed grip and a keeper across the central seam.
      b(iron,3.784,1.305,.084,.257,.05,-.108)
      b(iron,3.784,1.309,.065,.107,.05,.058)
      b(iron,3.745,1.33,.342,.043,.039,-.062)
      b(trim,3.716,1.33,.104,.049,.052,-.188)
      b(iron,3.712,1.33,.036,.088,.055,.058)
    }
    return {pier,opening,window,portal,backPier}
  }
  return {station,recess,sash}
}

function roofFinishes(paint){
  const tiles=new T.MeshStandardMaterial({map:paint(256,256,c=>{
    c.fillStyle='#28282d';c.fillRect(0,0,256,256)
    for(let i=0;i<16;i++)for(let j=0;j<14;j++){
      const x=16*i,y=18*j
      c.fillStyle=['#45454b','#414148','#4a494e','#3e3f47'][(i*7+j*j)%4]
      c.fillRect(x,y,15,16)
      c.fillStyle='#62636a';c.fillRect(x+1,y+1,2,14)
    }
  })})
  tiles.map.wrapS=T.RepeatWrapping
  tiles.map.repeat.x=3
  // Folded copper sheets, with standing seams running up both roof pitches.
  const sheets=paint(512,256,c=>{
    for(let i=0;i<16;i++){
      c.fillStyle=['#73958a','#6e9087','#688a81','#77968a','#729083'][i%5]
      c.fillRect(i*32,0,32,256)
      c.fillStyle='#405f59';c.fillRect(i*32,0,2,256)
      c.fillStyle='#9fb4a3';c.fillRect(i*32+2,0,1,256)
      c.fillStyle='#405f5966';c.fillRect(i*32,90+i%2*78,32,2)
    }
  })
  sheets.wrapS=T.RepeatWrapping
  const sheetMetal=new T.MeshStandardMaterial({map:sheets,roughness:.65,metalness:.18})
  return {tiles,sheetMetal}
}

function slope(w,d,h,inset,hip){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
    if(p.getY(i)>0){
      p.setX(i,p.getX(i)*(1-2*inset/w))
      p.setZ(i,p.getZ(i)*(1-2*hip/d))
    }
    uv.setX(i,uv.getX(i)*(i<8?d:w)/11)
  }
  g.computeVertexNormals()
  return g
}

function buildStreetWall({paint,box,obj}){
  // Commons: Thorvaldsens Museum buildings; Bertel Thorvaldsens Plads 01
  // and 2; 20180410 OK18 Demo DSF6984 and DSF6931-2. Fit the photographed
  // rhythm between the walk-through and the bend; gate seven in each run.
  const {change,hallEnd}=westRide
  const belt=6.57,base=1.38,fanY=4.34,gate=1.39
  const bays=[
    {start:walkEnd,n:12,w:(change-walkEnd)/12,h:11.46,lights:[[4.29,5.83,.83,3],[7.4,10.48,.84,6]]},
    {start:change,n:13,w:(hallEnd-change)/13,h:14.1,lights:[[2.04,5.83,.96,8],[7.54,11.98,.97,9]]}
  ]
  // One strip per bay type. Paint joints, glazing bars and fine mouldings
  // in elevation coordinates; turn the masonry into each reveal below.
  const W=192,H=640
  const map=paint(4*W,H,c=>{
    let seed=341
    const random=()=>(seed=seed*16807%2147483647)/2147483647
    const rect=(color,x,y,b,d)=>{c.fillStyle=color;c.fillRect(x,y,b,d)}
    function masonry({w,h,lights},door){
      const a=w/2
      rect('#d3cabb',-a,0,w,h)
      rect('#c8beae',-a,0,w,belt)
      rect('#ada799',-a,0,w,base)
      for(let j=0;j<3200;j++)rect(j%2?'#f8f3e712':'#635b4d10',w*random()-a,h*random(),.035+random()*.13,.09)
      for(let j=1;j<8;j++){
        const y=base+(belt-base)*j/8,b=door?Math.sqrt(Math.max(0,gate**2-(y-fanY)**2)):lights[0][2]+.21
        for(const s of [-1,1]){
          rect('#807668',s*b,y,s*(a-b),.042)
          rect('#ede4d3',s*b,y+.042,s*(a-b),.024)
        }
      }
      for(const y of [base,belt]){
        rect('#867966',-a,y-.11,w,.11)
        rect('#e2d9c8',-a,y,w,.085)
        rect('#a39480',-a,y+.085,w,.052)
      }
    }
    function carriageGate(){
      rect('#aaaead',-gate,0,2*gate,fanY)
      for(let j=0;j<4;j++){
        const x=(j-2)*gate/2
        for(let y=.04;y<fanY-.74;y+=.22){
          c.strokeStyle='#82898b';c.lineWidth=.025;c.beginPath()
          c.moveTo(x,y+(j%2?0:.69));c.lineTo(x+gate/2,y+(j%2?.69:0));c.stroke()
        }
      }
      rect('#515455',-.019,0,.038,fanY)
      rect('#7e8685',-gate,fanY-.19,2*gate,.19)
      c.fillStyle='#41494b';c.beginPath();c.arc(0,fanY,gate,0,P);c.fill()
      rect('#c6c5bb',-.052,fanY,.104,gate)
    }
    function window([b,t,r,rows],arched){
      const frame=(col,p)=>rect(col,-r-p,b-p,2*(r+p),t-b+2*p)
      frame('#8b7d6a',.203);frame('#c0b29d',.162);frame('#ede3d2',.095);frame('#786e5e',.064)
      rect('#9e9381',-r-.28,b-.23,2*r+.56,.12)
      rect('#e2d8c6',-r-.28,b-.14,2*r+.56,.073)
      if(arched){
        for(const [R,l,col] of [[1.48,.21,'#8e806b'],[1.49,.12,'#e1d5bc'],[1.36,.06,'#847563']]){
          c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(0,t-.43,R,.47,P-.47);c.stroke()
        }
        rect('#998972',-1.42,t+.18,2.84,.14);rect('#e3d8c2',-1.42,t+.32,2.84,.066)
      }
      frame('#f4f0e5',0)
      for(let u=0;u<4;u++)for(let v=0;v<rows;v++){
        const x=-r+.07+u*(r-.1)/2+(u>=2?.067:0)
        const dy=(t-b-.2)/rows,y=b+.07+v*dy+(v>=(rows>6?5:3)?.1:0)
        rect(['#536064','#455158','#637079','#42494c'][(u+3*v)%4],x,y,(r-.1)/2-.044,dy-.042)
      }
    }
    for(let i=0;i<4;i++){
      const high=i>=2,door=i%2,bay=bays[+high],{w,h,lights}=bay,a=w/2
      c.save()
      c.setTransform(W/w,0,0,-H/h,(i+.5)*W,H)
      c.beginPath();c.rect(-a,0,w,h);c.clip()
      masonry(bay,door)
      if(door)carriageGate()
      for(const [j,light] of lights.entries()){
        if(!j&&door)continue
        window(light,high&&j)
      }
      c.restore()
    }
  })
  map.anisotropy=8
  const pos=[],uv=[],rgb=[],idx=[]
  for(const [high,bay] of bays.entries())for(let j=0;j<bay.n;j++)streetBay(high,bay,j)
  const g=texturedTriangles(pos,uv,idx,rgb)
  obj(g,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.89}),0,0,0,1,1,1)

  function streetBay(high,{start,w,h,n,lights},j){
    const door=j===6,a=w/2,center=start+(j+.5)*w
    function quad(A,B,C,D,tone=1){
      const k=pos.length/3
      for(const [u,y,d] of [A,B,C,D]){
        pos.push(west-d,y,center+u)
        uv.push((2*high+Number(door)+.5+u/w*(1-2/W))/4,(.5+y/h*(H-1))/H)
        rgb.push(tone,tone,tone)
      }
      idx.push(k,k+1,k+2,k,k+2,k+3)
    }
    function strip(l,r,b,t,d=0,tone=1){
      quad([l,b,d],[r,b,d],[r,t,d],[l,t,d],tone)
    }
    function lip(l,r,y,t,d){
      if(y)quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],.61)
      strip(l,r,y,t,d)
      if(!high&&!j)quad([l,y,0],[l,y,d],[l,t,d],[l,t,0],.78)
      if(high&&j===n-1)quad([r,y,d],[r,y,0],[r,t,0],[r,t,d],.78)
      quad([l,t,d],[r,t,d],[r,t,0],[l,t,0],1.13)
    }
    function reveal(s,u,y,t,front,back,tone){
      const l=s<0?front:back,r=s<0?back:front
      quad([u,y,l],[u,y,r],[u,t,r],[u,t,l],tone)
    }
    function gateOpening(bottom,top){
      for(const s of [-1,1]){
        const u=s*gate,l=s<0?-a:u,v=s<0?u:a
        lip(l,v,0,bottom,.086)
        strip(l,v,bottom,top)
        reveal(s,u,0,bottom,.086,-.38,.58)
        reveal(s,u,bottom,fanY,0,-.38,.58)
      }
      strip(-gate,gate,0,fanY,-.38,.8)
      const arc=i=>[-gate*Math.cos(P*i/14),fanY+gate*Math.sin(P*i/14)]
      for(let i=0;i<14;i++){
        const [l,y]=arc(i),[u,v]=arc(i+1)
        quad([l,y,0],[u,v,0],[u,top,0],[l,top,0])
        quad([l,y,-.38],[u,v,-.38],[u,v,0],[l,y,0],.49)
        quad([l,fanY,-.38],[u,fanY,-.38],[u,v,-.38],[l,y,-.38],.72)
      }
    }
    function windowOpening(k,[b,t,r],bottom,top){
      const d=k?-.095:0,depth=d-.24,m=k?a-.48:a
      if(k){
        for(const s of [-1,1]){
          const u=s*m
          strip(s<0?-a:m,s<0?-m:a,bottom,top)
          reveal(s,u,bottom,top,0,d,.67)
        }
        quad([-m,bottom,0],[m,bottom,0],[m,bottom,d],[-m,bottom,d])
      }else lip(-a,a,0,bottom,.086)
      strip(-m,-r,bottom,top,d);strip(r,m,bottom,top,d)
      strip(-r,r,bottom,b,d);strip(-r,r,t,top,d)
      strip(-r,r,b,t,depth,.89)
      quad([-r,b,d],[-r,b,depth],[-r,t,depth],[-r,t,d],.62)
      quad([r,b,depth],[r,b,d],[r,t,d],[r,t,depth],.63)
      quad([-r,b,d],[r,b,d],[r,b,depth],[-r,b,depth],1.2)
      quad([-r,t,depth],[r,t,depth],[r,t,d],[-r,t,d],.42)
    }
    lip(-a,a,belt-.11,belt+.15,.125)
    for(const [k,light] of lights.entries()){
      const bottom=k?belt+.15:base+.15,top=k?h:belt-.11
      if(!k&&door)gateOpening(bottom,top)
      else windowOpening(k,light,bottom,top)
    }
    if((high?[1,5,8,12]:[4,9]).includes(j))
      box(0x484742,west-.215,h/2,start+j*w,.119,h,.127)
  }
}

// The last low opening has a flatter crown than its neighbours. Carry the
// same deformation through the archivolt and both webs, fixing the spring,
// the side ribs and the top of the spandrel.
function basketArch(parts){
  return parts.map(([source,m,u])=>{
    const g=source.clone(),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      const spread=Math.max(0,1-(x/radius)**2)
      const drop=Math.max(0,Math.min(1,(y-1.78)/.53,(3.38-y)/.55))
      p.setXY(i,x*(1+.24*spread),y-.18*drop)
    }
    // Contact shade beneath the turn's transverse ribs, fading into the web.
    const color=g.attributes.color
    if(color&&source===parts[2][0]){
      for(let i=0;i<p.count;i++){
        const d=pitch/2-Math.abs(p.getX(i)),k=1-.46*Math.exp(-Math.max(0,d-.19)*4)
        color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k)
      }
    }
    g.computeVertexNormals()
    return [g,m,u]
  })
}

// The two pitches already hip back. From the near court only the lower
// arris is visible; pick it out with a folded cover up to the copper break.
function theatreHip(box,shoulder){
  const z=shoulder-.42
  for(const s of [-1,1]){
    box(0x555853,65.18+s*4.375,16.62,z+.745,.17,.125,Math.hypot(3.94,1.49,1.49),
      -s*P/4,-Math.atan2(3.94,Math.SQRT2*1.49))
  }
  box(patina,65.18,18.55,z+1.328,7.56,.092,.13)
  box(ashlar,65.18,14.22,z+.094,9.92,.133,.28)
  box(chalk,65.18,14.39,z+.019,10.12,.119,.26)
  // Follow the rising intersection of the radial copper roof and the
  // flat end wall. The apron laps both the roof and the plaster.
  const height=x=>11.86+Math.max(0,Math.hypot(x-.32,shoulder-eastRide.shoulder-.06)-(shoulder-eastRide.shoulder+4)+.37)*1.97/4.8
  for(let i=0;i<10;i++){
    const a=i*.86,b=a+.86,dy=height(b)-height(a)
    box(seam,60.9+(a+b)/2,(height(a)+height(b))/2+.05,shoulder-.089,
      Math.hypot(.86,dy)+.012,.192,.105,0,0,Math.atan2(dy,.86))
  }
}

// Teatermuseet: the low copper eave sweeps into the end wall of the
// mansard. Seat the sash on the upper part of the same quadrant.
function theatreReturn({obj,box,face,paint}){
  const X=61.22,shoulder=eastRide.turn,Z=eastRide.shoulder
  theatreHip(box,shoulder)
  const angle=.52,yaw=-P/2-angle
  // A narrow three-light sash under a shallow segmental head.
  const glass=new T.MeshStandardMaterial({map:paint(120,200,c=>{
    c.fillStyle='#eee9da';c.fillRect(0,0,120,200)
    c.fillStyle='#374046'
    for(let i=0;i<3;i++)for(let j=0;j<5;j++)c.fillRect(8+36*i,10+38*j,32,34)
  })})
  const r=shoulder-Z+4
  const at=(d,y)=>[X+d*Math.cos(angle),y,Z+d*Math.sin(angle)]
  box(chalk,...at(r-.08,9.42),1.86,2.42,.24,yaw)
  face(glass,...at(r-.21,9.42),1.78,2.42,yaw)
  const cap=new T.Shape()
  cap.moveTo(-.93,0);cap.quadraticCurveTo(0,.42,.93,0);cap.closePath()
  obj(new T.ExtrudeGeometry(cap,{depth:.22,bevelEnabled:false}),chalk,...at(r,10.63),1,1,1,yaw)
  for(const a of [.06,1.06,1.48]){
    const x=X+(r-.09)*Math.cos(a),z=Z+(r-.09)*Math.sin(a)
    box(plaster,x,9.73,z,.89,3.45,.25,-P/2-a)
    box(ashlar,x,11.36,z,1.03,.15,.38,-P/2-a)
  }
}

export function buildArcades(geometry,facades,{block}){
  const {obj,box,face,paint,shadow,trim}=geometry
  const limewash=facades.limewash(0xffffff,.95,true)
  const {angles,parts,rib,hood}=loggiaVault(geometry,limewash,pitch,radius,turnX)
  // Two equal mouths turn into a single crossing. Each barrel ends
  // on the shared diagonal, so neither web can hang across its neighbour.
  const fronts=parts.slice(0,2)
  const {station,recess,sash}=arcadeStations(geometry,limewash,rib,hood)
  const {tiles,sheetMetal}=roofFinishes(paint)
  const setts=geometry.surface('cobblestone_floor_01',1/3.25,1/3.25,0xb7ada0)
  function apron(x,z,w,d){
    const floor=new T.PlaneGeometry(w,d),uv=floor.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,x+(uv.getX(i)-.5)*w,(uv.getY(i)-.5)*d-z)
    obj(floor,setts,x,.182,z,1,1,1,0,-P/2)
  }
  // The flat return beyond the vault catches daylight from both ends.
  const crossing=finishSurface(new T.BoxGeometry(9,.7,walkEnd-41,6,1,4),(x,y,z,n,uv,i)=>{
    uv.setXY(i,n.getX(i)?z:x,n.getY(i)?z:y)
    const k=n.getY(i)<0?.28+.26*(x/4.5)**2-.07*(z/3.1)**2:.83
    return new T.Color(0xf1dfc4).multiplyScalar(k)
  })
  const bedShade=0x726556
  const courses=[[ashlar,.21,6.78,.23],[bedShade,.31,6.96,.14],[0xb6a28d,.42,7.11,.16],
        [ashlar,.15,7.54,.7],[trim,.28,7.95,.12]]
  buildStreetWall(geometry)
  for(const side of [-1,1])wing(side)
  return {turnX,turnZ}

  function wing(side){
    const east=side>0,base=east?eastRide.inner:westRide.inner
    const x=u=>side*(base+u),rot=-side*P/2,
          b=(m,u,y,z,w,h,d)=>box(m,x(u),y,z,w,h,d),
          run=(m,u,y,w,h,near,far)=>b(m,u,y,(near+far)/2,w,h,far-near)
    const start=eastRide.turn,stop=eastRide.shoulder
    const inset=3.12,returnZ=107.5-2.5*pitch
    const span=streetEnd-start,centre=(streetEnd+start)/2
    const offset=eastOffset,startZ=eastStart
    if(!east)return westRange()
    eastElbow()
    firstRecess()
    for(const off of [0,offset])lowRange(off)
    transverseBay()
    ridingHall()
    straightBays()
    bend()

    // The west stable has no visitor entrance. Its back runs all the
    // way to the museum lane; the open transverse passage is below it.
    function westRange(){
      const {short,inner,turn,shoulder,radius:R,street,change,hallEnd}=westRide
      const centre=short-R,step=(shoulder-first-pitch)/5,longStep=(154.45-92)/10
      const rear=street-.46,landing=92,rz=turn-shoulder
      shortRange()
      roundReturn()
      longRange()
      stableBody()
      bend()

      function slab(m,left,right,a,b,bottom,top){
        box(m,-(left+right)/2,(bottom+top)/2,(a+b)/2,right-left,top-bottom,b-a)
      }
      function floor(left,right,a,b){
        slab(trim,left,right,a,b,0,.18)
        apron(-(left+right)/2,(a+b)/2,right-left,b-a)
      }
      function gallery(u,a,b){
        for(const [m,w,y,h] of courses)slab(m,u-w,u+.24+w,a,b,y-h/2,y+h/2)
        slab(plaster,u+1.04,u+4.04,a,b,6.495,7.145)
        if(u===short)floor(u-.35,u+4.35,walkEnd,b)
        else{
          floor(u-.35,centre,turn,turn+4)
          floor(u-.35,u+4.35,turn+4,b)
        }
      }
      // Project the western pier feet across the edge of the arcade.
      // Keep the impost over its seat, and the rib on the wall respond.
      function supportAt(u,z,yaw,back,lamp=false){
        const bay=station(-u,z,yaw)
        bay.pier(lamp,back,false,true)
        const s=Math.sin(yaw),c=Math.cos(yaw)
        if(Math.abs(s*c)>.4){
          // Bound the oblique foot in transverse strips. One large
          // axis-aligned box clips the walk at its empty outer corner.
          const strip=2.02/12,width=(1.62+strip)*Math.SQRT1_2
          for(let j=0;j<12;j++){
            const along=(j-5.5)*strip
            block(-u+c*along,z-s*along,width,width)
          }
        }else block(-u,z,1.62+.4*Math.abs(c),1.62+.4*Math.abs(s))
        if(back)block(-u-3.94*s,z-3.94*c,
          .69*Math.abs(s)+1.05*Math.abs(c),.69*Math.abs(c)+1.05*Math.abs(s))
        shadow(-u,z,4.6,4.6,.19)
      }
      function shortRange(){
        gallery(short,41,shoulder)
        const w=street-short-4
        obj(crossing,limewash,-street+w/2,6.86,(41+walkEnd)/2,w/9,1,1)
        for(const d of [.25,.75])
          station(-street+d*w,walkEnd-4,P).window(4,3.13,2.04,3.36)
        station(-street,(41+walkEnd)/2,-P/2).window(0,9.45,1.81,2.77)
        for(let i=0;i<=6;i++){
          const z=i?first+pitch+(i-1)*step:first
          supportAt(short,z,rot,true,i%4===2)
          box(ashlar,-short-3.9,9.79,z,.29,3.61,.64)
          if(i===6)break
          const width=i?step:pitch,bay=station(-short,z+width/2,rot)
          bay.opening(parts,0,width/pitch)
          if(i)bay.window(4,3.13,2.04,3.36)
          bay.window(4,9.86,2.18,2.72)
        }
      }

      function roundReturn(){
        const angle=P/4
        for(const [m,w,y,h] of courses){
          sweep(m,-w,.24+w,y-h/2,y+h/2)
          slab(m,inner,centre,turn-w,turn+.24+w,y-h/2,y+h/2)
        }
        sweep(plaster,1.04,4.04,6.495,7.145)
        sweep(trim,-.35,4.35,0,.18)
        sweep(setts,-.35,4.35,.18,.182)
        for(let i=0;i<2;i++){
          const t=(i+.5)*angle
          station(-centre-R*Math.cos(t),shoulder+rz*Math.sin(t),rot+t)
            .opening(elbowBay(t,angle))
          const a=(i+1)*angle
          supportAt(centre+R*Math.cos(a),shoulder+rz*Math.sin(a),rot+a,true)
        }
        // The narrow transverse arch and the first carriage recess
        // meet under a common crossing vault, not a closed partition.
        const width=centre-inner-.61,X=-centre+width/2
        station(X,turn,P).opening(fronts,0,width/pitch)
        obj(turnVault(geometry,angles,side),limewash,X,spring,(turn+landing)/2,width/pitch,1,(landing-turn)/pitch)
        slab(plaster,inner+.61,centre,turn+1.2,turn+4,6.495,7.145)
      }
      function elbowBay(t,angle){
        // The west quadrant is longer along z. Deform the arch, the rim
        // and both webs in the same station frame, meeting both ribs.
        return roundBay(parts,R,angle,t).map(([g,m,u],j)=>{
          const p=g.attributes.position,q=parts[j][0].attributes.position
          for(let i=0;i<p.count;i++){
            const dz=(rz-R)*(Math.sin(t-q.getX(i)*angle/pitch)-Math.sin(t))
            p.setXYZ(i,p.getX(i)-dz*Math.cos(t),p.getY(i),p.getZ(i)-dz*Math.sin(t))
          }
          g.computeVertexNormals()
          return [g,m,u]
        })
      }
      function sweep(m,a,b,lo,hi){
        const g=new T.BoxGeometry(1,1,1,1,1,32),p=g.attributes.position,uv=g.attributes.uv
        for(let i=0;i<p.count;i++){
          const t=(.5+p.getZ(i))*P/2,r=R+(p.getX(i)<0?b:a)
          const u=centre+r*Math.cos(t),z=shoulder+(rz+r-R)*Math.sin(t)
          p.setXYZ(i,-u,p.getY(i)>0?hi:lo,z)
          uv.setXY(i,-u,-z)
        }
        g.computeVertexNormals()
        obj(g,m,0,0,0,1,1,1)
      }

      function longRange(){
        gallery(inner,turn,turnZ)
        // The recessed double leaves start beyond the leg of the turn.
        const jamb=inner+4+inset
        slab(plaster,inner+4,jamb,turn+4,landing,6.425,7.215)
        floor(inner+4.35,jamb,turn+4,landing)
        for(const [m,y,h] of [[ashlar,.43,.85],[geometry.light,.93,.15],[ashlar,3.64,.24]])
          slab(m,inner+4,jamb,landing-.13,landing,y-h/2,y+h/2)
        for(let i=0;i<=11;i++){
          const z=i===11?turnZ:i?landing+(i-1)*longStep:turn
          supportAt(inner,z,rot,i>0,i%4===2)
          pilaster(i+7,0,z)
          if(i===11)break
          const width=i?Math.min(longStep,turnZ-z):landing-turn
          straightBay(i+7,0,z+width/2,width)
        }
        // The hall's two chimneys are not symmetric about the old roof.
        for(const z of [100.77,141.23]){
          box(ashlar,-73.5,23.91,z,1.24,2.37,1.64)
          box(trim,-73.5,25.01,z,1.42,.18,1.8)
          box(slate,-73.5,25.21,z,1.47,.22,1.91)
        }
      }

      function stableBody(){
        // Split the plan at the outside of the bend. The recess starts
        // under the next bay, leaving a continuous 4 m deep gallery.
        const edge=[]
        for(let i=0;i<=32;i++){
          const t=i*P/64
          edge.push([centre+(R+4)*Math.cos(t),shoulder+(rz+4)*Math.sin(t)])
        }
        const foot=[[short+4,walkEnd],...edge,[inner+4+inset,turn+4],
          [inner+4+inset,landing],[inner+4,landing],[inner+4,turnZ],[rear,turnZ],[rear,walkEnd]]
        core(foot,0,7.24,recess)
        const top=[[short+4,41],...edge,[inner+4,turn+4],[inner+4,turnZ],[rear,turnZ],[rear,41]]
        core(top,7.24,bed,plaster)
        // Actual solids stop museum-side walkers entering the street
        // elevation. Keep the low passage open right across the end.
        wallBlock(short+4,street,walkEnd,turn+4)
        wallBlock(inner+4+inset,street,turn+4,landing)
        wallBlock(inner+4,street,landing,turnZ)
        for(let i=1;i<edge.length;i++){
          const [u,z]=edge[i-1],[,end]=edge[i]
          wallBlock(u,short+4,z,end)
        }
        slab(plaster,rear,street,41,walkEnd,7.24,bed)
        slab(plaster,rear,street,walkEnd,walkEnd+.12,0,bed)
        slab(plaster,rear,street,hallEnd,turnZ,0,bed)
        roofs(edge)
      }
      function core(points,y,h,m){
        const profile=new T.Shape(points.map(([u,z])=>new T.Vector2(-u,-z)))
        obj(new T.ExtrudeGeometry(profile,{depth:h-y,bevelEnabled:false}),m,0,y,0,1,1,1,0,-P/2)
      }
      function wallBlock(left,right,a,b){
        if(right>left)block(-(left+right)/2,(a+b)/2,right-left,b-a)
      }
      function roofs(edge){
        const low=short+4,high=inner+3.58
        // Low copper roof to the street shoulder, then the wider hall.
        const depth=change-41,width=street-low
        slab(ashlar,low-.21,street+.21,41,change,bed,drip)
        slab(seam,low-.37,street+.37,41,change,drip,11.86)
        obj(slope(width+.74,depth,1.64,width/2+.31,0),sheetMetal,-(low+street)/2,12.68,41+depth/2,1,1,1)
        // Close the wedge over the elbow up to the hall's north gable.
        const hip=[...edge,[low,turn+4]]
        core(hip,bed,drip,ashlar)
        core(hip,drip,11.86,seam)
        // The narrow end infill runs to the first pilaster.
        slab(plaster,high,inner+4,turn+4,hallEnd,7.24,bed)
        const span=hallEnd-change,mid=change+span/2,x=-(high+street)/2,w=street-high
        slab(plaster,high,rear,change,hallEnd,bed,14.46)
        slab(plaster,rear,street,change,change+.12,bed,14.46)
        slab(plaster,rear,street,hallEnd-.12,hallEnd,bed,14.46)
        for(const [m,b,t,d] of [[ashlar,14.085,14.265,.08],[chalk,14.265,14.47,.23],[slate,14.47,14.65,.37]])
          slab(m,high-d,street+d,change-.2,hallEnd+.2,b,t)
        obj(slope(w+.74,span+.4,6.65,3,3),tiles,x,17.975,mid,1,1,1)
        obj(slope(w-5.26,span-5.6,4,w/2-2.7,7),sheetMetal,x,23.3,mid,1,1,1)
        box(patina,x,25.3,mid,.23,.12,span-19.6)
        slab(ashlar,inner+3.79,street+.21,hallEnd,turnZ,bed,drip)
        slab(seam,inner+3.63,street+.37,hallEnd,turnZ,drip,11.86)
      }
    }

    // Leave the first opening clear across the full depth at z=44. The
    // Rigsdagsgården arch beside the palace looks straight into the forecourt.
    function isGalleryReturn(off){return side>0&&off===eastOffset}
    // Teatermuseet: dark recessed bed under the projecting stone lip.
    function courseFinish(off,m){return isGalleryReturn(off)&&m===bedShade?0x594d42:m}
    function hasBackWindow(i){return i>0&&!(side>0&&i===1)}
    // Keep the first respond on the gallery fork. Six stations run
    // south from it to the spring of the curved theatre return.
    function shortBays(){
      const dx=eastRide.short-x(offset),dz=stop-first
      const step=Math.hypot(dx,dz)/6,yaw=rot+Math.atan2(dx,dz)
      const at=i=>station(x(offset)+dx*i/6,first+dz*i/6,yaw)
      for(let i=0;i<=6;i++){
        const X=x(offset)+dx*i/6,Z=first+dz*i/6
        at(i).pier(i%4===2,true,i===6,i===6)
        block(i===6?X:X+.61,Z,1.62,2.02)
        block(X+3.94,Z,.69,1.05)
        shadow(X+.3,Z,4.6,4.6,.19)
        box(ashlar,X+3.9,9.79,Z,.29,3.61,.64)
        if(i===6)break
        const bay=at(i+.5)
        bay.opening(i===5?basketArch(parts):parts,i===5?.18:0,step/pitch)
        if(i>=2)bay.window(4,3.13,2.04,3.36)
        bay.window(4,9.86,2.18,2.72)
        const centre=Z+dz/12,lane=station(x(offset+13),centre,rot+P)
        // The lower lane wall ends at the stable lining. Only the upper
        // storey continues over the coach aisle.
        if(i&&centre<stable.near)lane.window(0,3.13,2.04,3.36)
        lane.window(0,9.86,2.18,2.72)
      }
    }

    // Deform the arch, rim and groins together. Local +X follows the
    // tangent, -Z is depth. Keep the end of the south bend on its pavilion.
    function roundBay(source,R,angle,t,delta=0){
      return source.map(([src,m,u])=>{
        const g=src.clone(),p=g.attributes.position
        for(let i=0;i<p.count;i++){
          const a=p.getX(i)*angle/pitch,r=R+u-p.getZ(i)
          const shift=delta*(Math.cos(t+a)-Math.cos(t))
          p.setXYZ(i,r*Math.sin(a)-shift*Math.sin(t),p.getY(i),R-r*Math.cos(a)-shift*Math.cos(t))
        }
        g.computeVertexNormals()
        return [g,m,0]
      })
    }

    function eastElbow(){
      theatreReturn(geometry)
      const R=start-stop,X=eastRide.short-R
      // The inner curve and backing share their tangent points. Cut
      // the outer edge at the hall lining and the recessed carriage bay.
      function sweep(m,a,b,low,high,roof=false){
        const g=new T.BoxGeometry(1,1,1,1,1,32),p=g.attributes.position,uv=g.attributes.uv
        for(let i=0;i<p.count;i++){
          const t=(p.getZ(i)+.5)*P/2,c=Math.cos(t),s=Math.sin(t)
          const far=Math.min((70.21-X)/c,(R+4)/s)
          const inner=R+a,outer=Math.min(R+b,far)
          const r=p.getX(i)>0?Math.max(inner,outer):inner
          const h=roof?(r-inner)/4.8:1
          p.setXYZ(i,r*c,p.getY(i)>0?low+h*(high-low):low,r*s)
          uv.setXY(i,t*r/11,h)
        }
        g.computeVertexNormals()
        obj(g,m,X,0,stop,1,1,1)
      }
      sweep(recess,4,10,0,6.51)
      sweep(plaster,1.04,10,6.51,7.145)
      sweep(plaster,4,10,7.145,bed)
      sweep(ashlar,3.79,10,bed,drip)
      sweep(seam,3.63,10,drip,11.86)
      sweep(sheetMetal,3.63,10,11.86,13.83,true)
      for(const [m,w,y,h] of courses){
        sweep(m,-w,.24+w,y-h/2,y+h/2)
        box(m,(base+X)/2,y,start+.12,X-base,h,.24+2*w)
      }
      const t=P/4
      station(X+R*Math.cos(t),stop+R*Math.sin(t),rot-t).opening(roundBay(parts,R,P/2,t))
      station(X,start,P).pier(false,true,false,true)
      block(X,start,2.02,1.62)
      block(X,start+3.94,1.05,.69)
      const width=X-base-.61
      station(X-width/2,start,P).opening(fronts,0,width/pitch)
      obj(turnVault(geometry,angles,side),limewash,X-width/2,spring,(start+returnZ)/2,width/pitch,1,(returnZ-start)/pitch)
      box(plaster,X-width/2,6.82,start+2.61,width,.65,2.78)
      // Maintain the gallery terrace through the turn.
      // Split the paving at the tangent so it butts the long strip.
      for(const [left,near,far] of [[X,stop,start],[base+4.35,start,start+4]]){
        box(trim,(left+70.21)/2,.09,(near+far)/2,70.21-left,.18,far-near)
        apron((left+70.21)/2,(near+far)/2,70.21-left,far-near)
      }
    }

    // Terminate the carriage recess under the next respond.
    function firstRecess(){
      const depth=(70.21-base)-4-inset
      run(recess,4+inset+depth/2,3.62,depth,7.24,start+4,returnZ)
      run(plaster,4+inset/2,6.82,inset,.79,start,returnZ)
      const landing=start+4
      run(trim,4.35+inset/2,.09,inset,.18,landing,returnZ)
      apron(x(4.35+inset/2),(landing+returnZ)/2,inset,returnZ-landing)
      for(const [m,y,h] of [[ashlar,.43,.85],[geometry.light,.93,.15],[ashlar,3.64,.24]])
        run(m,4+inset/2,y,inset,h,returnZ-.13,returnZ)
    }
    // Ease only the court edge along the station grid. The opposite
    // edge butts either the street backing or the stable lining.
    function shortRun(m,u,y,w,h,near,far,fixed=true){
      const shape=new T.BoxGeometry(w,h,far-near),p=shape.attributes.position
      for(let i=0;i<p.count;i++){
        if(fixed&&p.getX(i)>0)continue
        const z=(near+far)/2+p.getZ(i)
        const drift=(eastRide.short-x(offset))*(z-first)/(stop-first)
        p.setX(i,p.getX(i)+drift)
      }
      shape.computeVertexNormals()
      obj(shape,m,x(u),y,(near+far)/2,1,1,1)
    }
    function eastRoof(off,near,far){
      const roof=slope(9.74,far-near,1.97,4.8,0)
      if(!off)return roof
      const p=roof.attributes.position
      for(let i=0;i<p.count;i++){
        if(p.getX(i)>0||p.getY(i)>0)continue
        const z=p.getZ(i)>0?far:near
        p.setX(i,p.getX(i)+(eastRide.short-x(offset))*(z-first)/(stop-first))
      }
      roof.computeVertexNormals()
      return roof
    }
    function lowRange(off){
      const near=off?startZ:start,far=off?stop:turnZ
      const stretch=(m,u,y,w,h,start=near)=>run(m,u+off,y,w,h,start,far)
      function wall(m,y,h,start=near){
        if(isGalleryReturn(off))shortRun(m,off+8.5,y,9,h,start,far)
        else stretch(m,8.5,y,9,h,start)
      }
      function groundWall(){
        if(isGalleryReturn(off))galleryReturn()
        else{
          const {gate,far:end}=stable
          run(recess,8.655,3.62,9.31,7.24,returnZ,gate-1.6)
          run(recess,8.655,3.62,9.31,7.24,gate+1.6,end)
          run(recess,8.655,5.43,9.31,3.62,gate-1.6,gate+1.6)
          run(recess,8.5,3.62,9,7.24,end,far)
        }
      }
      groundWall()
      const width=isGalleryReturn(off)?5.24:4.7
      stretch(trim,width/2-.35,.09,width,.18,off?walkEnd-.025:near)
      const paving=Math.max(walkEnd,near)
      apron(x(width/2-.35+off),(paving+far)/2,width,far-paving)
      lintel()
      function lintel(){
        if(isGalleryReturn(off))shortRun(plaster,off+2.54,6.82,3,.65,near,far,false)
        else stretch(plaster,2.54,6.82,3,.65)
      }
      // Carry the mouldings past the arch ends at both corners of the return.
      function cornice([m,w,y,h]){
        if(isGalleryReturn(off))shortRun(courseFinish(off,m),off+.12,y,.24+2*w,h,near,far,false)
        else run(m,off+.12,y,.24+2*w,h,near,far)
      }
      courses.forEach(cornice)
      // Butt the exposed end courses at the stone bed and the metal drip.
      wall(plaster,(7.2+bed)/2,bed-7.2)
      function eave(m,y,w,h){
        if(isGalleryReturn(off))shortRun(m,off+8.5,y,w,h,near,far)
        else stretch(m,8.5,y,w,h)
      }
      eave(ashlar,stoneY,9.42,stoneH)
      eave(seam,11.78,9.74,.16)
      const hip=off?far:148.2
      const roof=eastRoof(off,near,hip)
      obj(roof,sheetMetal,x(8.5+off),12.845,(near+hip)/2,1,1,1)
    }

    // Rigsdagsgården: turn the first half of the stable end back one
    // station. Keep the two piers free of the wall, so both low arches
    // borrow daylight through the open loggia. Close the recess overhead.
    function galleryReturn(){
      const end=walkEnd+pitch
      // The hall's north end starts behind the last two short bays.
      // Keep the 70.21 lining intact; step the backing at that joint.
      shortRun(recess,offset+8.5,3.62,9,7.24,end,stable.near)
      shortRun(recess,offset+4.625,3.62,1.25,7.24,stable.near,stop)
      shortRun(recess,offset+8.5,6.87,9,.74,stable.near,stop)
      run(recess,offset+10.75,3.62,4.5,7.24,walkEnd,end)
      run(plaster,offset+6.25,6.86,4.5,.7,walkEnd,end)
      run(trim,offset+6.695,.09,3.61,.18,walkEnd,end)
      apron(x(offset+6.695),(walkEnd+end)/2,3.61,end-walkEnd)
      station(x(offset+4.5),first+1.5*pitch,rot).window(4,3.13,2.04,3.36)
    }

    function transverseBay(){
      obj(crossing,limewash,x(offset+8.5),6.86,(startZ+walkEnd)/2,1,1,(walkEnd-startZ)/(walkEnd-41))
      // The return behind the crossing faces the five arches; the outside
      // wall runs down the narrow lane seen through the archive-side arch.
      station(x(offset+10.75),walkEnd-4,P).window(4,3.13,2.04,3.36)
      station(x(offset),respond,rot).pier(false,false)
      block(x(offset+.61),respond,1.62,2.02)
      run(plaster,offset+.61,5.45,1.22,3.38,respond,first)
      run(plaster,offset+2.61,6.83,2.78,.64,startZ,first)
    }

    function ridingHall(){
      run(plaster,8.5,13.155,9.04,2.61,start-.06,streetEnd)
      // Recess the infill behind the stone and copper ends at the first pilaster.
      run(plaster,3.78,11.02,.51,6.84,start+.04,streetEnd)
      // Keep the projecting undersides; stop each course at the next one.
      for(const [m,bottom,top,w] of [[ashlar,14.085,14.265,9.68],[chalk,14.265,14.47,9.98],[slate,14.47,14.65,10.26]])
        b(m,8.28,(bottom+top)/2,centre,w,top-bottom,span+.74)
      obj(slope(10.24,span+.84,3.94,1.49,1.49),tiles,x(8.28),16.62,centre,1,1,1)
      obj(slope(7.26,span-2.14,2.67,3.58,3.58),sheetMetal,x(8.28),19.925,centre,1,1,1)
      b(seam,8.28,18.6,centre,7.55,.14,span-1.9)
      b(patina,8.28,21.27,centre,.23,.12,span-9.16)
    }

    function support(i,off,z){
      station(x(off),z,rot).pier(i%4===2,i!==7,false)
      if(east){
        block(x(.61),z,1.62,2.02)
        if(i!==7)block(x(3.94),z,.69,1.05)
      }
      shadow(x(off+.3),z,4.6,4.6,.19)
      pilaster(i,off,z)
    }
    function pilaster(i,off,z){
      if(i>=4&&i<=17){
        b(plaster,3.52,11.06,z,.27,5.98,1.36)
        b(chalk,3.48,13.98,z,.42,.18,1.56)
        if(i%4===0||i===17)b(trim,3.28,11.26,z,.11,6.25,.12)
      }else b(ashlar,off+3.9,9.79,z,.29,3.61,.64)
    }
    function bayWidth(i){return i===7?returnZ-start:pitch}
    function straightBays(){
      shortBays()
      for(let i=7;i<=18;i++){
        const z=i===7?start:107.5+(i-10.5)*pitch
        const off=i<4?offset:0
        support(i,off,i===18?turnZ:z)
        if(i===18)break
        const width=i===17?turnZ-z:bayWidth(i)
        straightBay(i,off,z+width/2,width)
      }
      chimneys()
    }
    function chimneys(){
      for(const k of [-5,5]){
        const z=centre+k*(span-18.78)/10
        b(ashlar,8.28,21.54,z,1.24,2.37,1.64)
        b(trim,8.28,22.64,z,1.42,.18,1.8)
        b(slate,8.28,22.84,z,1.47,.22,1.91)
      }
    }
    function stableEntrance(i){return side>0&&i===14}
    function backDetail(bay,i,firstBay,a,width){
      if(stableEntrance(i))bay.portal(true)
      else if(firstBay)station(x(inset),east?returnZ-2.08:a+width/2-2.08,rot).portal()
      else if([10,16].includes(i))bay.portal()
      else if(hasBackWindow(i))bay.window(4,3.13,2.04,3.36)
    }
    function straightBay(i,off,a,width){
      const bay=station(x(off),a,rot)
      const firstBay=i===7
      bay.opening(firstBay?fronts:parts,0,width/pitch)
      backDetail(bay,i,firstBay,a,width)
      if(i<4||i>16){
        lowWindows(bay)
        return
      }
      bay.window(3.52,10.52,2.12,4.05,true)
      if(i%2===1){
        b(slate,3.89,16.18,a,1.44,1.88,1.69)
        face(sash,x(3.15),16.18,a,1.31,1.61,rot)
        obj(hood,seam,x(3.04),17.02,a,.64,.65,4.52,rot+P)
        b(patina,3.27,15.23,a,.53,.13,1.86)
      }
    }
    function lowWindows(bay){
      bay.window(4,9.86,2.18,2.72)
    }

    function bend(){
      const street=east?84.67:westRide.street,extra=street-base-13
      streetTie()
      buildSouthBend(side,{obj,box,shadow,block,station,parts,pitch,spring,courses,
        trim,setts,recess,ashlar,plaster,seam,sheetMetal})
      function streetTie(){
        const from=east?148.2:westRide.hallEnd
        if(east){
          // End the straight infill at the exact street gable.
          const strip=(m,y,h,e)=>run(m,13+extra/2+e,y,extra,h,from,turnZ)
          strip(plaster,bed/2,bed,0)
          strip(ashlar,stoneY,stoneH,.21)
          strip(seam,11.78,.16,.37)
        }
        const roof=slope(9.74,turnZ-from,1.97,4.8,0),p=roof.attributes.position
        // x() mirrors the centre only. Extend the street eave in world X.
        for(let i=0;i<p.count;i++){
          const u=p.getX(i)
          if(p.getY(i)<0&&side*u>0)p.setX(i,u+side*extra)
        }
        roof.computeVertexNormals()
        obj(roof,sheetMetal,x(8.5),12.845,(from+turnZ)/2,1,1,1)
      }

    }
  }
}

// In plan the crown is offset 0.61 m behind the pier line. Carry the
// horizontal edges past the spring onto the wall and the four capitals.
function turnVault({tintedVaultGeometry},angles,wing){
  const pos=[],normal=[],uv=[],color=[],idx=[]
  function vertex(t,u,h,v,cross){
    pos.push(cross?v:u,h,cross?u:v)
    normal.push(cross?0:-u/radius,-h/radius,cross?-u/radius:0)
    uv.push(radius*t,v)
    const k=.29+.13*h/radius
    color.push(k,k*.85,k*.69)
  }
  function panel(cross,side,end){
    for(let i=0;i<angles.length;i++){
      const t=angles[i]-P/2,u=radius*Math.sin(t),h=radius*Math.cos(t)
      for(const v of [side*Math.abs(u),side*end])vertex(t,u,h,v,cross)
      if(!i)continue
      const a=pos.length/3-4,b=a+1,c=a+2,d=a+3
      if((side>0)!==cross)idx.push(a,c,b,b,c,d)
      else idx.push(a,b,c,b,d,c)
    }
  }
  for(const side of [-1,1])panel(false,side,side>0?pitch/2:2.52)
  for(const side of [-1,1])panel(true,side,side===wing?3.38:2.52)
  const web=tintedVaultGeometry(pos,normal,color,idx)
  web.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  return web
}
