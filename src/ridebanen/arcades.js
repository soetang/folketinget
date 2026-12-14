import {stable} from './stable-plan.js'
import {texturedTriangles} from '../render/mesh-surface.js'
import * as T from 'three'
import {finishSurface} from '../exterior/vaults.js'
import {loggiaVault} from './loggia-vault.js'

const P=Math.PI

const turnX=38.5,turnZ=107.5+7.5*6.26
// Riding-ground loggias. Local depth runs from the courtyard into each wing.
const pitch=6.26,radius=2.31,spring=3.76,plaster=0xe6d7bd,chalk=0xf6edd8,
      ashlar=0xc9b99f,patina=0x52766d,seam=0x354e49,slate=0x373a40
// The low ranges are set outboard of the riding halls. A transverse
// bay turns each arcade back to the main run at the first tall pilaster.
const shoulder=107.5-6.5*pitch,short=shoulder-41,length=turnZ-shoulder
const first=shoulder-4*pitch,walkEnd=first+pitch-.82
const hallLength=13*pitch
const streetEnd=107.5+hallLength/2,change=92.8,west=-(68+pitch)
// At the shoulder the tall plaster return covers the cut end of the
// copper roof. Keep the opposite end at the last pilaster.
const hallStart=shoulder-.06,hallDepth=streetEnd-hallStart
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
  // Only the west passage terminates in solid plaster at z=41. The glazed
  // service leaves sit inside the existing wall collider's 20 cm return.
  function serviceDoor(){
    const X=-57.61
    const panel=(m,x,y,w,h,z,d)=>box(m,X+x,y,41+z,w,h,d)
    panel(dark,0,1.83,1.21,3.3,.026,.07)
    panel(plaster,0,1.83,1.15,3.24,.069,.054)
    face(glazing(4),X,2.52,41.1,1.02,1.71)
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
    function pier(lamp,back,corner){
      b(plaster,.61,1.88,1.64,3.76,1.22)
      for(const [y,h,w,m] of [[.354,.692,1.86,footing],[.76,.12,1.94,0x726556],[.901,.162,1.77,light],
            [3.46,.15,1.8,light],[3.67,.27,2.02,chalk]])
        b(m,.61,y,w,h,w-.4)
      // Projected rustication, with the recessed joints left in shadow.
      b(trim,-.028,3.81,1.1,5.6,.07)
      for(let j=0;j<9;j++)b(j%3===0?plaster:chalk,-.074,1.35+j*.615,1.08,.581,.13)
      b(ashlar,-.12,7.57,1.18,.71,.34)
      if(corner)cornerCourses()
      if(!back)return
      b(light,3.94,1.92,.77,3.72,.35)
      for(const y of [.66,3.64])b(ashlar,3.87,y,.98,y<1?.96:.29,.47)
      b(trim,3.83,1.17,1.05,.12,.52)
      put(rib,limewash,2.61,spring,1,1.27,1)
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
    function opening(parts,drop=0){
      for(const [g,m,u] of parts)put(g,m,u,spring,1,1,1)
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
    return {pier,opening,window,portal}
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

// Split only the outward pitch at the street shoulder. Stretch the far
// hip with it; the courtyard and ridge keep their established stations.
function streetRoof(src,cap,backless){
  const g=src.clone(),p=g.attributes.position,tex=g.attributes.uv
  const pos=[...p.array],uv=[...tex.array],idx=[...backless.index.array]
  const step=change-107.5
  function extendHip(){
    for(let i=0;i<p.count;i++){
      if(i>=16&&i<20)continue // bottom face
      if(p.getX(i)<0&&p.getZ(i)>0&&(!cap||p.getY(i)<0))pos[i*3]-=pitch
    }
  }
  extendHip()
  // The soffit also steps at change; a stretched box bottom would
  // cut diagonally across the low copper pitch.
  const bottom=pos.length/3
  for(const i of [6,7])for(const offset of [0,pitch]){
    pos.push(p.getX(i)-offset,p.getY(i),i===6?step:p.getZ(i))
    uv.push(offset/11,i-6)
  }
  idx.push(bottom,bottom+2,bottom+1,bottom+2,bottom+3,bottom+1)
  // Local -X face, progressing towards the bend (+Z).
  function panel(l,r,d,e){
    const k=pos.length/3
    for(const i of [4,5,6,7]){
      const a=i%2?r:l,u=i%2?e:d
      pos.push(p.getX(i)-(cap&&i<6?0:u),p.getY(i),a??p.getZ(i))
      uv.push(((a??p.getZ(i))+hallLength/2)/11,i<6?1:0)
    }
    idx.push(k,k+2,k+1,k+2,k+3,k+1)
  }
  panel(null,step,0,0);panel(step,step,0,pitch);panel(step,null,pitch,pitch)
  g.setIndex(idx)
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['normal',new Float32Array(pos.length),3]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.computeVertexNormals()
  return g
}

function buildStreetWall({paint,box,obj}){
  // Commons: Thorvaldsens Museum buildings; Bertel Thorvaldsens Plads 01
  // and 2; 20180410 OK18 Demo DSF6984 and DSF6931-2. Fit the photographed
  // rhythm between the walk-through and the bend; gate seven in each run.
  const belt=6.57,base=1.38,fanY=4.34,gate=1.39
  const bays=[
    {start:walkEnd,n:12,w:(change-walkEnd)/12,h:11.46,lights:[[4.29,5.83,.83,3],[7.4,10.48,.84,6]]},
    {start:change,n:13,w:(streetEnd-change)/13,h:14.1,lights:[[2.04,5.83,.96,8],[7.54,11.98,.97,9]]}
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
function theatreHip(box){
  const z=shoulder-.42
  for(const s of [-1,1]){
    box(0x555853,63.28+s*4.375,16.62,z+.745,.17,.125,Math.hypot(3.94,1.49,1.49),
      -s*P/4,-Math.atan2(3.94,Math.SQRT2*1.49))
  }
  box(patina,63.28,18.55,z+1.328,7.56,.092,.13)
  box(ashlar,63.28,14.22,z+.094,9.92,.133,.28)
  box(chalk,63.28,14.39,z+.019,10.12,.119,.26)
  // Follow the rising intersection of the radial copper roof and the
  // flat end wall. The apron laps both the roof and the plaster.
  const height=x=>11.86+(Math.hypot(x,pitch-.06)-pitch+.37)*1.97/4.8
  for(let i=0;i<10;i++){
    const a=i*.86,b=a+.86,dy=height(b)-height(a)
    box(seam,59+(a+b)/2,(height(a)+height(b))/2+.05,shoulder-.089,
      Math.hypot(.86,dy)+.012,.192,.105,0,0,Math.atan2(dy,.86))
  }
}

// Teatermuseet: the low copper eave sweeps into the end wall of the
// mansard. The centre of the quadrant sits one bay back from the corner.
function theatreReturn({obj,box,face,paint},metal){
  const X=59,Z=shoulder-pitch
  function course(m,r,bottom,top,roof=false){
    const g=new T.BoxGeometry(1,1,1,1,1,20),p=g.attributes.position,uv=g.attributes.uv
    for(let i=0;i<p.count;i++){
      const t=(p.getZ(i)+.5)*P/2,outer=p.getX(i)>0
      const d=outer?Math.min(4.8,(pitch+.02)/Math.sin(t)-r):0
      const h=roof?d/4.8:1
      p.setXYZ(i,(r+d)*Math.cos(t),bottom+(p.getY(i)>0?h:0)*(top-bottom),(r+d)*Math.sin(t))
      uv.setXY(i,t*r/11,h)
    }
    g.computeVertexNormals()
    obj(g,m,X,0,Z,1,1,1)
  }
  course(plaster,pitch,7.145,bed)
  course(ashlar,pitch-.21,bed,drip)
  course(seam,pitch-.37,drip,11.86)
  course(metal,pitch-.37,11.86,13.83,true)
  course(chalk,pitch-.26,11.37,bed)
  theatreHip(box)
  const angle=.52,yaw=-P/2-angle
  // A narrow three-light sash under a shallow segmental head.
  const glass=new T.MeshStandardMaterial({map:paint(120,200,c=>{
    c.fillStyle='#eee9da';c.fillRect(0,0,120,200)
    c.fillStyle='#374046'
    for(let i=0;i<3;i++)for(let j=0;j<5;j++)c.fillRect(8+36*i,10+38*j,32,34)
  })})
  const at=(r,y)=>[X+r*Math.cos(angle),y,Z+r*Math.sin(angle)]
  box(chalk,...at(pitch-.08,9.42),1.86,2.42,.24,yaw)
  face(glass,...at(pitch-.21,9.42),1.78,2.42,yaw)
  const cap=new T.Shape()
  cap.moveTo(-.93,0);cap.quadraticCurveTo(0,.42,.93,0);cap.closePath()
  obj(new T.ExtrudeGeometry(cap,{depth:.22,bevelEnabled:false}),chalk,...at(pitch,10.63),1,1,1,yaw)
  for(const a of [.06,1.06,1.48]){
    const x=X+(pitch-.09)*Math.cos(a),z=Z+(pitch-.09)*Math.sin(a)
    box(plaster,x,9.73,z,.89,3.45,.25,-P/2-a)
    box(ashlar,x,11.36,z,1.03,.15,.38,-P/2-a)
  }
}

export function buildArcades(geometry,facades,{block}){
  const {cube,obj,box,face,paint,shadow,trim}=geometry
  const limewash=facades.limewash(0xffffff,.95,true)
  const {angles,parts,curved,rib,hood}=loggiaVault(geometry,limewash,pitch,radius,turnX)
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
  // The high ranges sit behind the parapet. Their black tiled mansards
  // break to shallow green copper hips; the low returns have copper only.
  const lower=slope(10.24,hallLength+.84,3.94,1.49,1.49),
        upper=slope(7.26,hallLength-2.14,2.67,3.58,3.58),low=slope(9.74,length,1.97,4.8,0),
        linkRoof=slope(9.74,short,1.97,4.8,0)
  // The flat return beyond the vault catches daylight from both ends.
  const crossing=finishSurface(new T.BoxGeometry(9,.7,walkEnd-41,6,1,4),(x,y,z,n,uv,i)=>{
    uv.setXY(i,n.getX(i)?z:x,n.getY(i)?z:y)
    const k=n.getY(i)<0?.28+.26*(x/4.5)**2-.07*(z/3.1)**2:.83
    return new T.Color(0xf1dfc4).multiplyScalar(k)
  })
  const bedShade=0x726556
  const courses=[[ashlar,.21,6.78,.23],[bedShade,.31,6.96,.14],[0xb6a28d,.42,7.11,.16],
        [ashlar,.15,7.54,.7],[trim,.28,7.95,.12]]
  // Bertel Thorvaldsens Plads. Keep the dark recess finish inside the arcade.
  // Remove the west faces replaced by the street wall, retaining both returns.
  const backless=cube.clone()
  backless.setIndex([...cube.index.array].filter((_,i)=>i<6||i>=12))
  buildStreetWall(geometry)
  for(const side of [-1,1])wing(side)
  return {turnX,turnZ}

  function wing(side){
    const x=u=>side*(55+u),rot=-side*P/2,
          b=(m,u,y,z,w,h,d)=>box(m,x(u),y,z,w,h,d),
          run=(m,u,y,w,h,near,far)=>b(m,u,y,(near+far)/2,w,h,far-near)
    const inset=3.12,returnZ=shoulder+pitch
    firstRecess()
    for(const off of [0,pitch])lowRange(off)
    transverseBay()
    ridingHall()
    straightBays()
    bend()

    // Leave the first opening clear across the full depth at z=44. The
    // Rigsdagsgården arch beside the palace looks straight into the forecourt.
    function isGalleryReturn(off){return side>0&&off===pitch}
    // Teatermuseet: dark recessed bed under the projecting stone lip.
    function courseFinish(off,m){return isGalleryReturn(off)&&m===bedShade?0x594d42:m}
    function hasBackWindow(i){return i>0&&!(side>0&&i===1)}
    // The first carriage door sits back beyond the transverse arch.
    // Terminate the recess under the next respond, not in the vault mouth.
    function firstRecess(){
      const start=shoulder
      const depth=(side>0?10:13)-4-inset
      run(recess,4+inset+depth/2,3.62,depth,7.24,start,returnZ)
      run(plaster,4+inset/2,6.82,inset,.79,start,returnZ)
      run(trim,4.35+inset/2,.09,inset,.18,shoulder,returnZ)
      apron(x(4.35+inset/2),(shoulder+returnZ)/2,inset,returnZ-shoulder)
      for(const [m,y,h] of [[ashlar,.43,.85],[geometry.light,.93,.15],[ashlar,3.64,.24]])
        run(m,4+inset/2,y,inset,h,returnZ-.13,returnZ)
    }
    function lowRange(off){
      const near=off?41:shoulder,far=off?shoulder:turnZ
      const stretch=(m,u,y,w,h,start=near)=>run(m,u+off,y,w,h,start,far)
      function wall(m,y,h,start=near){
        if(side>0)stretch(m,8.5,y,9,h,start)
        else{
          obj(backless,m,x(8.5+off),y,(start+far)/2,9,h,far-start)
          const l=off?41:streetEnd,r=off?walkEnd:turnZ
          if(start<r)face(m,x(13+off),y,(l+r)/2,r-l,h,-P/2)
        }
      }
      function groundWall(){
        if(isGalleryReturn(off))galleryReturn()
        else if(side>0&&!off){
          const {gate,far:end}=stable
          run(recess,7,3.62,6,7.24,returnZ,gate-1.6)
          run(recess,7,3.62,6,7.24,gate+1.6,end)
          run(recess,7,5.43,6,3.62,gate-1.6,gate+1.6)
          run(recess,8.5,3.62,9,7.24,end,far)
        }else wall(recess,3.62,7.24,off?walkEnd:returnZ)
      }
      groundWall()
      stretch(trim,2,.09,4.7,.18,off?walkEnd-.025:near)
      const start=Math.max(walkEnd,near)
      apron(x(2+off),(start+far)/2,4.7,far-start)
      stretch(plaster,2.54,6.82,3,.65)
      // Carry the mouldings past the arch ends at both corners of the return.
      for(const [m,w,y,h] of courses)
        run(courseFinish(off,m),off+.12,y,.24+2*w,h,off?near:near-w,off?far+w:far)
      // Butt the exposed end courses at the stone bed and the metal drip.
      wall(plaster,(7.2+bed)/2,bed-7.2)
      stretch(ashlar,8.5,stoneY,9.42,stoneH)
      stretch(seam,8.5,11.78,9.74,.16)
      obj(off?linkRoof:low,sheetMetal,x(8.5+off),12.845,(near+far)/2,1,1,1)
    }

    // Rigsdagsgården: turn the first half of the stable end back one
    // station. Keep the two piers free of the wall, so both low arches
    // borrow daylight through the open loggia. Close the recess overhead.
    function galleryReturn(){
      const end=walkEnd+pitch
      run(recess,pitch+8.5,3.62,9,7.24,end,shoulder)
      run(recess,pitch+10.75,3.62,4.5,7.24,walkEnd,end)
      run(plaster,pitch+6.25,6.86,4.5,.7,walkEnd,end)
      run(trim,pitch+6.425,.09,4.15,.18,walkEnd,end)
      apron(x(pitch+6.425),(walkEnd+end)/2,4.15,end-walkEnd)
      station(x(pitch+4.5),first+1.5*pitch,rot).window(4,3.13,2.04,3.36)
    }

    function transverseBay(){
      obj(crossing,limewash,x(pitch+8.5),6.86,(41+walkEnd)/2,1,1,1)
      // The return behind the crossing faces the five arches; the outside
      // wall runs down the narrow lane seen through the archive-side arch.
      station(x(pitch+10.75),walkEnd-4,P).window(4,3.13,2.04,3.36)
      if(side<0)station(x(pitch+6.25),walkEnd-4,P).window(4,3.13,2.04,3.36)
      if(side>0)run(plaster,pitch+13,3.62,.08,7.24,walkEnd-.035,shoulder)
      const elbow=.61+pitch/2
      station(x(elbow),shoulder-.61,P).opening(fronts)
      obj(turnVault(geometry,angles,side),limewash,x(elbow),spring,shoulder+pitch/2,1,1,1)
      station(x(pitch),shoulder,rot).pier(false,true)
      for(const [m,w,y,h] of courses)b(m,elbow,y,shoulder-.49,pitch+2*w,h,.24+2*w)
      b(plaster,elbow,6.82,shoulder+1.66,pitch,.65,2.82)
      b(trim,elbow,.089,shoulder+1.39,pitch,.18,4)
      apron(x(elbow),shoulder-.305,pitch,.61)
      // The landing and both arches must stay open in collision as well.
      block(x(pitch+.61),first,1.62,2.02)
      block(x(pitch+3.94),first,.69,1.05)
    }

    function ridingHall(){
      // Seat the return just inside the drip, clear of the ashlar below it.
      if(side>0)run(plaster,8.5,13.155,9.04,2.61,hallStart,streetEnd)
      else{
        obj(backless,plaster,x(8.5),13.155,hallStart+hallDepth/2,9.04,2.61,hallDepth)
        // The court mansard starts earlier than the street one. Continue
        // copper to the step, then carry slate and its cornice out to the wall.
        const delta=change-shoulder,span=streetEnd-change
        face(plaster,-68.02,13.155,(hallStart+change)/2,change-hallStart,2.61,-P/2)
        station(west,(41+walkEnd)/2,-P/2).window(0,9.45,1.81,2.77)
        for(const [m,y,h,e] of [[ashlar,stoneY,stoneH,.21],[seam,11.78,.16,.37]])
          box(m,west+.31,y,shoulder+delta/2,.62+2*e,h,delta)
        obj(slope(9.74,delta,1.97,4.8,0),sheetMetal,west+4.5,12.845,shoulder+delta/2,1,1,1)
        face(plaster,west+pitch/2,12.77,change,pitch,2.63,P)
        face(plaster,west+pitch/2,7.05,streetEnd,pitch,14.1)
        for(const [m,y,h,e] of [[ashlar,14.18,.19,.12],[chalk,14.375,.2,.27],[slate,14.5625,.175,.41]]){
          const inside=-68-e
          box(m,(west-e+inside)/2,y,change+span/2,inside-west+e,h,span)
        }
      }
      // Recess the infill behind the stone and copper ends at the first pilaster.
      run(plaster,3.78,11.02,.51,6.84,shoulder+.04,streetEnd)
      // Keep the projecting undersides; stop each course at the next one.
      for(const [m,bottom,top,w] of [[ashlar,14.085,14.265,9.68],[chalk,14.265,14.47,9.98],[slate,14.47,14.65,10.26]])
        b(m,8.28,(bottom+top)/2,107.5,w,top-bottom,hallLength+.74)
      const roof=(src,cap)=>side>0?src:streetRoof(src,cap,backless)
      obj(roof(lower,false),tiles,x(8.28),16.62,107.5,1,1,1)
      obj(roof(upper,true),sheetMetal,x(8.28),19.925,107.5,1,1,1)
      b(seam,8.28,18.6,107.5,7.55,.14,hallLength-1.9)
      b(patina,8.28,21.27,107.5,.23,.12,hallLength-9.16)
    }

    function straightBays(){
      for(let i=0;i<=18;i++){
        const z=107.5+(i-10.5)*pitch
        const off=i<4?pitch:0
        station(x(off),z,rot).pier(i%4===2,i!==4,theatreBay(i-1))
        shadow(x(off+.3),z,4.6,4.6,.19)
        if(i>=4&&i<=17){
          b(plaster,3.52,11.06,z,.27,5.98,1.36)
          b(chalk,3.48,13.98,z,.42,.18,1.56)
          if(i%4===0||i===17)b(trim,3.28,11.26,z,.11,6.25,.12)
        }else b(ashlar,off+3.9,9.79,z,.29,3.61,.64)
        if(i===18)break
        straightBay(i,off,z+pitch/2)
      }
      for(const k of [-5,5]){
        const z=107.5+pitch*k
        b(ashlar,8.28,21.54,z,1.24,2.37,1.64)
        b(trim,8.28,22.64,z,1.42,.18,1.8)
        b(slate,8.28,22.84,z,1.47,.22,1.91)
      }
    }
    function theatreBay(i){return side>0&&i===3}
    function bayOpening(bay,i){
      if(theatreBay(i))bay.opening(basketArch(parts),.18)
      else bay.opening(i===4?fronts:parts)
    }
    function stableEntrance(i){return side>0&&i===14}
    function straightBay(i,off,a){
      const bay=station(x(off),a,rot)
      bayOpening(bay,i)
      if(stableEntrance(i))bay.portal(true)
      else if(i===4)station(x(inset),a,rot).portal()
      else if([10,16].includes(i))bay.portal()
      else if(hasBackWindow(i))bay.window(4,3.13,2.04,3.36)
      if(i<4||i>16){
        lowWindows(i,off,a,bay)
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
    function lowWindows(i,off,a,bay){
      if(theatreBay(i))theatreReturn(geometry,sheetMetal)
      else bay.window(4,9.86,2.18,2.72)
      if(side>0&&i<4){
        const lane=station(x(off+13),a,rot+P)
        if(i)lane.window(0,3.13,2.04,3.36)
        lane.window(0,9.86,2.18,2.72)
      }
    }

    // Tangent quarter-turns into the low end range. The ground-floor back
    // wall stops four metres short of the end face, leaving a continuous walk.
    function bend(){
      const R=55-turnX,step=P/10
      sweep(trim,-.35,4.35,0,.18)
      sweep(recess,4,13,0,7.24,0,4)
      sweep(plaster,1.04,4.1,6.495,7.145)
      // Return each moulding round the tangent end by its own projection.
      // The eaves and lower edge of the copper share the same overhang.
      for(const [m,w,y,h] of courses)sweep(m,-w,.24+w,y-h/2,y+h/2,0,-w)
      sweep(plaster,4,13,6.51,11.64)
      sweep(ashlar,3.79,13.21,11.455,11.705,0,-.21)
      sweep(seam,3.63,13.37,11.7,11.86,0,-.37)
      sweep(sheetMetal,3.63,13.37,11.86,13.83,4.8,-.37)
      const point=(t,u)=>[side*(turnX+(R+u)*Math.cos(t)),turnZ+(R+u)*Math.sin(t)]
      const yaw=t=>-side*(P/2+t)
      function radial(m,t,u,y,w,h,d){
        const [X,Z]=point(t,u)
        box(m,X,y,Z,w,h,d,yaw(t))
      }
      const at=t=>station(...point(t,0),yaw(t))
      curvedBays()
      for(let i=0;i<8;i++){
        const angle=(i+.5)*P/16
        at(angle).window(4,9.86,2.18,2.72)
        if(i>0)radial(ashlar,i*P/16,3.88,9.81,.61,3.62,.31)
        const outer=station(...point(angle,13),yaw(angle)+P)
        outer.window(0,9.85,2.14,2.85)
        if(i<7)outer.window(0,4.89,2.08,1.46)
      }
      for(let i=0;i<2;i++){
        const z=turnZ+R+4+(i+.5)*4.5
        station(side*turnX,z,rot).window(0,9.86,2.18,2.72)
      }
      for(let i=0;i<26;i++){
        const [X,Z]=point(i/25*Math.acos(4/(R+4)),4.6)
        block(X,Z,1.55,1.55)
      }

      function curvedBays(){
        // Bend the soffit and the plaster webs as well as the opening.
        for(let i=0;i<5;i++){
          const t=(i+.5)*step,a=t+step/2,[px,pz]=point(a,.61)
          at(t).opening(i<4?curved:curved.slice(0,2))
          at(a).pier(false,i<4)
          block(px,pz,1.72,1.72)
          shadow(px,pz,4.6,4.6,.19)
          if(i<4){
            if(i===2)at(t).portal()
            else at(t).window(4,3.13,2.04,3.36)
          }
          if(i===1||i===3){
            radial(ashlar,t,8.5,14.01,1.11,2,1.33)
            radial(trim,t,8.5,14.94,1.35,.2,1.53)
          }
        }
      }
      function sweep(m,u,v,bottom,top,inset=0,cut=0){
        const g=new T.BoxGeometry(1,1,1,1,1,50),p=g.attributes.position,uv=g.attributes.uv
        for(let i=0;i<p.count;i++){
          const high=p.getY(i)>0,outer=p.getX(i)>0
          const r=R+(outer?v:u)+(high?(outer?-inset:inset):0)
          const t=sweepAngle(r,high&&inset,cut,p.getZ(i))
          p.setXYZ(i,side*r*Math.cos(t),high?top:bottom,r*Math.sin(t))
          uv.setXY(i,t*(R+6.5)/11,Number(high))
        }
        g.computeVertexNormals()
        obj(g,m,side*turnX,0,turnZ,1,1,1)
      }
      function sweepAngle(r,ridge,cut,z){
        // Lap the ridge into the straight hip and set it back from the
        // end cornice, so the exposed end pitches down to the loggia.
        const start=ridge?-Math.asin(1.16/r):0
        const end=Math.acos((ridge?6.95:cut)/r)
        return start+(.5+side*z)*(end-start)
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
