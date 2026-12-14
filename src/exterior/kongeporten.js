import {eastEntry} from './east-entry.js'
import {buildTingStair} from './ting-stair.js'
import {westAxis} from '../city/west-approach.js'
import {addRoyalSign} from './royal-sign.js'
import {addLamps} from '../lamp.js'
import * as T from 'three'

const P=Math.PI
const sides=[-1,1]

// Kongeporten — from Slotspladsen towards the court.
// The broad memorial bay narrows to a short throat at the court portal.
const front=-78.5,rear=-42,stations=[-75.5,-69,-62.35,-55.65,-47.35,-44.5]
const stairZ=-59,memorialZ=-51.5,stairHalf=1.6
const start=stations[0],end=stations.at(-1),mid=(start+end)/2,len=end-start
const row=2.88,wall=5.35,pair=.53,spring=5.84,rise=1.98
const lime=0xe6ded0,soot=0x42382e,bronze=0x392c22,brass=0xb08a4d
const transom=x=>3.64+.385*Math.exp(-.82*x*x)
const frame=0x693e2b,carving=0x8c563d
const rail=0x4d291b

export function buildKongeporten(geometry,facades,{out}){
  geometry.batch.scene=out
  addDefenceMemorial(geometry)

  const {obstacles,movingObstacles,block}=ridingGroundObstacles()
  const courtLeaf=new T.Group()
  out.add(courtLeaf)
  const materials=passageMaterials(geometry,facades)
  buildPassage(geometry,materials,out,block)
  buildTingStair(geometry,facades)
  addGateReveals(geometry,materials)
  addCourtFanlight(geometry,materials)
  addCourtLeaf(geometry,courtLeaf,out)
  addAisleDoors(geometry,materials)
  addPassageLanterns(geometry)

  for(const base of facades.footprints)block(...base)
  block(-5.003,memorialZ,.60,4)
  for(const side of sides){
    block(side*3.13,-41.61,1.45,.78)
    block(side*3.12,-78.86,1.32,.72)
  }
  addSentryPosts(geometry,facades,block)
  addRoyalSign(geometry,block)
  addLamps({T,obj:geometry.obj,block})
  return {obstacles,movingObstacles,block,courtLeaf}
}

// The rest of the riding grounds register obstacles against this same list.
function ridingGroundObstacles(){
  const obstacles=[],movingObstacles=[]
  function block(x,z,w,d){obstacles.push([x,z,w/2+.3,d/2+.3])}
  return {obstacles,movingObstacles,block}
}

// Kongeporten — memorial to the defence of Copenhagen, 1659.
function addDefenceMemorial({obj,cube,sphere,plane,paint,shade}){
  const k=.00416,X=-wall,Y=v=>5.055-(v-315)*k,Z=u=>memorialZ-u*k
  const part=(g,m,u,v,d,w,h,b,a=0)=>obj(g,m,X+d*k,Y(v),Z(u),w*k,h*k,b*k,P/2,0,-a)
  const block=(...a)=>part(cube,...a),egg=(...a)=>part(sphere,...a)
  const line=(m,x,y,r,s,d,w,b=w)=>block(m,(x+r)/2,(y+s)/2,d,Math.hypot(r-x,s-y),w,b,Math.atan2(s-y,r-x))
  const band=new T.TorusGeometry(1,.052,7,48),bead=new T.TorusGeometry(1,.017,6,48)
  const rim=(m,u,v,d,w,h,b,fine=false)=>part(fine?bead:band,m,u,v,d,w,h,b/(fine?.017:.052))
  const metal=(color,metalness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness:.48})
  const gilt=metal(0xe4ae4f,.55),brass=metal(0x92632e),cast=metal(0x604735),patina=metal(0x382a23),deep=0x241d19
  const ivory=0xe6d6b7,limestone=0xc9b592,ochre=0xa38b69
  const lettering=(u,v,d,w,h,draw)=>part(plane,new T.MeshStandardMaterial({
    map:paint(w*4,h*4,c=>{c.scale(4,4);c.translate(w/2,h/2);c.textAlign='center';c.textBaseline='middle';draw(c)}),
    transparent:true,depthWrite:false
  }),u,v,d,w,h,1)

  standards()
  cartouche()
  cityRelief()
  dedication()
  portrait(-357,859,'HANS  NANSEN',false)
  portrait(357,859,'FREDERIK  THURESEN',false)
  portrait(0,579,'JEG VIL DØ  I MIN REDE',true)
  egg(brass,0,701,98,30,30,12)
  rim(gilt,0,701,109,26,26,4)
  lettering(0,701,111,46,46,c=>{c.font='bold 28px Georgia, serif';c.fillStyle='#ffe096';c.fillText('FⅢ',0,1,38)})
  royalArms()

  // Five overlapping standards per side. The hoist follows the staff;
  // the lower edge falls in folds and curls back towards the cartouche.
  function standards(){
    const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,map:paint(370,280,c=>{
      c.fillStyle='#be1726';c.fillRect(0,0,370,280)
      c.fillStyle='#fff7e2';c.fillRect(120,0,40,280);c.fillRect(0,120,370,40)
    })})
    for(const s of sides){
      for(const [i,[x,y,r,t]] of [[88,418,30,554],[133,443,55,595],[183,490,71,641],[242,543,85,696],[275,634,105,753]].entries()){
        const d=9+i*8
        line(ochre,s*x,y,s*r,t,d,5)
        egg(limestone,s*(x+6),y-9,d,4,14,4,s*Math.atan2(x-r,t-y))
        const g=new T.PlaneGeometry(1,1,24,16),p=g.attributes.position
        for(let j=0;j<p.count;j++){
          const a=g.attributes.uv.getX(j),b=1-g.attributes.uv.getY(j)
          const u=x+(r-x)*a+b*((i<2?23:-34)-a*24)+10*Math.sin(P*b)
          const v=y+(t-y)*a+b*(145-48*a)+13*b*Math.sin(a*P)
          p.setXYZ(j,s*u,-v,d+3*b+Math.sin(b*P)*(4*Math.sin(13*a+4*b)+2*Math.sin(25*a-b)))
        }
        g.computeVertexNormals()
        part(g,cloth,0,0,0,1,1,1)
      }
    }
  }

  // Stepped stone surround and T-shaped bronze casting.
  function cartouche(){
    for(const [m,d,w,h] of [[ochre,24,456,242],[ivory,39,443,228],[limestone,48,421,213],[patina,57,375,169],[cast,62,362,157],[deep,66,343,139]]){
      block(m,0,865,d,w,h,d===24?48:13)
      block(m,0,1003,d+.5,w-157,h-49,d===24?48:13)
    }
    for(const [v,w] of [[735,308],[746,342],[1091,262],[1104,234]])block(ivory,0,v,48,w,10,24)
    for(const s of sides){
      const u=s*126
      egg(limestone,u,704,38,47,45,19)
      rim(ivory,u,704,57,32,31,5)
      rim(ochre,u,704,59,19,19,4)
      egg(ivory,u,704,62,10,10,6)
      egg(patina,s*176,724,57,17,25,13)
      for(let i=-2;i<=2;i++)egg(brass,s*176+i*5,724,69,2,18-Math.abs(i)*3,2,i*.15)
      egg(limestone,s*190,1007,30,38,40,19)
      rim(ivory,s*190,1007,48,28,28,4)
      block(ivory,s*190,1007,51,9,47,8)
      block(ivory,s*190,1007,51,47,9,8)
      laurelSwag(s)
    }
    for(let j=0;j<6;j++)for(const s of sides)egg(limestone,s*(25-4*j),1131+16*j,43,10,18,10,-s*.45)
    rim(ivory,0,1140,57,24,24,6)
    egg(ochre,0,1140,57,15,15,9)
    egg(limestone,0,1221,43,9,13,9)
  }

  // Suspended fruit and laurel swags.
  function laurelSwag(s){
    for(let j=0;j<=23;j++){
      const a=j/23,u=s*(190*(1-a)+28*a+32*Math.sin(P*a)),v=1046+103*a+46*Math.sin(P*a)
      for(const f of sides)egg(j%3?limestone:ivory,u+f*8,v+f*6,39+4*f,8,17,8,s*(a*1.9+f*.42))
      if(j%2===0)egg(ochre,u,v,49,6,7,6)
    }
  }

  // Shallow cast scenes flank Copenhagen's three towers.
  function cityRelief(){
    for(const s of sides){
      for(let j=0;j<4;j++){
        const u=s*(82+j*23),v=826+j%2*13
        egg(cast,u,v,74,8,10,5)
        egg(cast,u,v+30,74,11,22,6,s*.18)
        for(const f of sides){
          line(cast,u,v+17,u+f*14,v+32+f*8,77,6)
          line(cast,u,v+45,u+f*11,909,76,7)
        }
        line(cast,u-10,900,u+16,806,79,2)
      }
      line(patina,s*68,918,s*160,871,81,8)
      for(let j=0;j<14;j++)egg(cast,s*180,793+j*11,72,5,7,4,s*.5)
    }
    egg(patina,0,866,76,66,68,10)
    rim(brass,0,866,84,54,59,4)
    for(let j=0;j<36;j++){
      const a=j*P/18
      egg(gilt,60*Math.cos(a),866+62*Math.sin(a),85,3,6,3,a+.42)
    }
    for(const i of [-1,0,1]){
      const h=i?37:52
      block(brass,i*22,890-h/2,88,14,h,7)
      block(gilt,i*22,890-h,89,18,5,6)
      egg(gilt,i*22,883-h,90,7,7,4)
      block(deep,i*22,882,92,5,16,2)
    }
  }

  function dedication(){
    for(let i=0;i<48;i++){
      const a=i*P/24,r=i%3?72:94
      line(i%2?brass:gilt,24*Math.cos(a),776+16*Math.sin(a),r*Math.cos(a),776+.54*r*Math.sin(a),91,i%3?3:6)
    }
    egg(deep,0,776,94,23,23,6)
    rim(gilt,0,776,98,22,22,3)
    for(const s of sides)line(gilt,0,763,13*s,784,101,3)
    block(gilt,0,784,101,27,3,3)
    egg(gilt,0,775,102,5,3,2)
    block(patina,0,989,77,185,141,12)
    block(deep,0,989,84,171,127,3)
    lettering(0,988,86,170,126,c=>{
      c.fillStyle='#e7bf78';c.font='13px Georgia, serif'
      ;['1659      ✥      1909','ELLEVTE · FEBRUAR','KJØBENHAVNS BORGERE SATTE DETTE','MINDESMÆRKE TIL IHUKOMMELSE AF','FÆDRENES TAPPERHED OG ENIGHED','DER FRELSTE BYEN OG DANMARK','FRA UNDERGANG'].forEach((text,i)=>c.fillText(text,0,-51+17*i,162))
    })
  }

  // Oval stone niches with incised legends and modelled bronze portraits.
  function portrait(u,v,name,royal){
    const d=royal?54:0
    // Feather the shadow onto the backing behind each raised medallion.
    part(plane,shade,u+9,v+18,d+1,346,430,1)
    egg(ochre,u,v,d,108,138,26)
    egg(ivory,u,v,d+10,101,131,25)
    rim(limestone,u,v,d+20,101,130,6)
    egg(deep,u,v+4,d+31,75,96,7)
    rim(ochre,u,v+4,d+36,75,96,4)
    rim(ivory,u,v+4,d+39,79,100,3,true)
    lettering(u,v,d+41,208,266,c=>{
      c.fillStyle='#735b40';c.font='15px Georgia, serif'
      for(let j=0;j<name.length;j++){
        const a=(j-(name.length-1)/2)*.123
        c.save();c.translate(89*Math.sin(a),-115*Math.cos(a));c.rotate(Math.atan2(115*Math.sin(a),89*Math.cos(a)))
        c.fillText(name[j],0,0);c.restore()
      }
    })
    const head=(m,x,y,z,w,h,b,a=0)=>egg(m,u+x,v+y,d+z,w,h,b,a)
    bronzeBust(head,u,royal)
    if(royal){
      for(let i=-3;i<=3;i++)head(brass,i*7,-47+Math.abs(i)*2,66,5,10,4,i*.17)
      head(gilt,0,-55,67,4,4,4)
    }else{
      portraitWreath(head,u,v)
    }
  }

  function bronzeBust(head,u,royal){
    head(patina,0,70,48,61,23,23)
    head(cast,0,59,51,56,22,24)
    head(cast,0,29,53,18,24,16)
    head(cast,0,-9,54,30,40,24)
    head(cast,0,8,62,23,24,19)
    head(cast,0,20,73,12,10,9)
    for(const s of sides){
      head(patina,s*27,62,58,14,32,15,s*.95)
      head(royal?cast:patina,s*17,41,71,22,9,7,s*.36)
      head(cast,s*11,0,76,10,8,5)
      head(deep,s*10,-8,77,7,4,2)
      head(cast,s*10,-8,79,4,2,2)
      head(cast,s*10,-14,78,10,3,4,-s*.19)
      if(u<=0)head(patina,s*8,10,83,10,3,3,s*.28)
      for(let j=0;j<9;j++){
        const a=j*.33
        const x=s*(17+17*Math.sin(a)+j*1.2),y=-42+j*(u<0?8:11)
        head(patina,x,y,55,11,13,10,s*.43)
        head(cast,x-s*3,y-3,63,6,8,4,s*.72)
      }
    }
    head(cast,0,-3,81,5,13,7)
    head(cast,0,4,85,6,5,5)
    head(deep,0,14,82,9,1.3,1)
    head(patina,0,-43,59,24,10,10)
  }

  function portraitWreath(head,u,v){
    for(let j=-10;j<=10;j++){
      const a=j*.15
      head(j%2?ochre:limestone,108*Math.sin(a),-135*Math.cos(a),22,7,15,5,a+.63)
    }
    for(const s of sides){
      line(ochre,u,v-127,u+s*69,v-177,13,3)
      for(let j=1;j<=5;j++)head(ochre,s*j*13,-128-j*10,17,6,13,4,s*(j%2?.28:1.26))
    }
    rim(ochre,u,v+114,32,17,16,3)
    head(ivory,0,114,34,8,8,5)
  }

  // Crown above the Danish shield and recumbent lion.
  function royalArms(){
    egg(limestone,0,449,46,48,18,13)
    egg(ochre,-31,437,55,16,17,10)
    egg(ivory,-39,441,63,10,7,5)
    for(const s of sides)egg(ivory,s*24,460,55,18,6,6,s*.25)
    egg(0xa61e20,0,395,47,39,29,12)
    block(ivory,0,402,59,8,40,3)
    block(ivory,0,397,59,68,7,3)
    egg(brass,0,368,49,44,28,12)
    for(let j=-3;j<=3;j++){
      egg(gilt,j*12,357+Math.abs(j)*5,61,5,19,5,-j*.21)
      egg(gilt,j*12,377+Math.abs(j)*2,66,5,5,5)
    }
    for(const s of sides)line(gilt,0,385,s*39,391,65,6)
    egg(gilt,0,338,59,7,7,6)
    block(brass,0,326,59,3,17,4)
    block(brass,0,324,59,13,3,4)
  }
}

function passageMaterials({surface},{ashMaps}){
 const ash=(color,i=0)=>new T.MeshStandardMaterial({map:ashMaps[i],color,roughness:.86})
 const sand=ash(0xc9b79e),edge=ash(0xdfceb7,2),base=ash(0x9b8a78,1)
 const shaft=ash(0xdacbb5,3),oak=surface('wood_table',1,1,0x985e3c)
 const panes=new T.MeshStandardMaterial({color:0x211c19,roughness:.24,metalness:.27})
 return {ash,sand,edge,base,shaft,oak,panes}
}

// The two apertures contribute together. Bake their soft falloff into the
// existing linear tints, retaining diffuse fill behind the paired shafts.
const aperture=d=>1/(1+(d/4.6)**2)
function bounce(x,z){
 const depth=T.MathUtils.smoothstep(Math.min(z-front,rear-z),0,13)
 const fill=.14+.033*Math.min(1,Math.abs(x)/row)-.057*depth
 const sky=(aperture(z-front)+aperture(rear-z))/(1+.064*x*x)
 const lamp=Math.exp(-((z+59)**2)/8)+Math.exp(-((z+72.25)**2)/8)+Math.exp(-((z-memorialZ)**2)/8)
 const amber=.073*lamp/(1+.027*x*x)
 return new T.Color(fill+.49*sky+amber,fill+.54*sky+.61*amber,fill+.61*sky+.28*amber)
}

function buildPassage(geometry,materials,out,block){
 // Timber and stone share one deterministic sequence of surface variations.
 let state=31871
 const grain=()=> (state=state*16807%2147483647)/2147483647
 layCarriageway(geometry,grain)
 const masonry=passageMasonry(geometry)
 buildAisles(masonry,materials,grain)
 buildVaults(geometry,masonry)
 buildColonnades(geometry,masonry,materials,grain,block)
 masonry.submit(out)
}

// Staggered timber blocks sawn across the trunk. One periodic tile supplies
// both the growth rings and a shallow relief map of the worn edges.
function timberPaving(paint,grain){
 const nTex=512,relief=new Float32Array(nTex*nTex)
 const grainMap=paint(nTex,nTex,c=>{
  const image=c.createImageData(nTex,nTex),p=image.data
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){
   const cx=grain()*76-6,cy=grain()*58-13,freq=1.36+grain()*.92
   const body=105+18*(grain()+grain()-1),hue=grain()*10-5
   for(let v=0;v<32;v++)for(let u=0;u<64;u++){
    const k=(j*32+v)*nTex+(i*64+u+(j%2)*32)%nTex
    const a=Math.min(u,63-u),b=Math.min(v,31-v)
    const edge=Math.min(a,b,(a+b)*.71-1.3)+grain()*.78
    const x=u-cx,y=v-cy,r=Math.sqrt(x*x+y*y*1.14)
    const ring=Math.sin(freq*r+.77*Math.sin(.28*x+.16*y)+.43*grain())
    const pore=grain()<.012?1:0
    // Keep the same random draws for the stonework downstream. Worn
    // corners widen the dark joint, with a thin lip on the block side.
    const fleck=grain(),timber=body+ring*15+38*(fleck-.5)-pore*53
    const t=edge<1?32+fleck*30:edge<1.6?timber*.62:timber+(edge<2.2?9:0)
    p[4*k]=t+hue;p[4*k+1]=t;p[4*k+2]=t+1-hue;p[4*k+3]=255
    relief[k]=Math.min(1,Math.max(0,(edge-.6)*.56))+.16*ring-.47*pore+.21*grain()
   }
  }
  c.putImageData(image,0,0)
 })
 const grainNormal=paint(nTex,nTex,c=>{
  const image=c.createImageData(nTex,nTex),p=image.data
  for(let y=0;y<nTex;y++)for(let x=0;x<nTex;x++){
   const i=y*nTex+x
   const dx=relief[x?i-1:i+nTex-1]-relief[x===nTex-1?i-nTex+1:i+1]
   const dy=relief[(i+nTex)%relief.length]-relief[(i+relief.length-nTex)%relief.length]
   const k=127/Math.sqrt(4+dx*dx+dy*dy)
   p[4*i]=128+k*dx;p[4*i+1]=128+k*dy;p[4*i+2]=128+2*k;p[4*i+3]=255
  }
  c.putImageData(image,0,0)
 })
 grainNormal.colorSpace=T.NoColorSpace
 for(const map of [grainMap,grainNormal]){
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3.5,26);map.anisotropy=8
 }
 return new T.MeshStandardMaterial({map:grainMap,normalMap:grainNormal,roughness:.79,vertexColors:true})
}

function layCarriageway({obj,paint},grain){
 const road=timberPaving(paint,grain)
 const paving=new T.PlaneGeometry(4.84,rear-front,20,64),points=paving.attributes.position,tones=[]
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=(front+rear)/2-points.getY(i)
  const c=bounce(x,z).multiplyScalar(1.76-.87*(x/2.42)**2)
  tones.push(c.r,c.g,c.b)
 }
 paving.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 // Worn end grain catches a long, soft reflection of the far opening.
 // Project onto the facing portal at the paving vertices, so it moves
 // across the blocks on approach and disappears looking down or sideways.
 road.onBeforeCompile=shader=>{
  shader.uniforms.halfRun={value:(rear-front)/2}
  // Let the existing end-grain sample break up the reflected opening.
  // Its dark joints remain dark even when viewed along the passage.
  shader.fragmentShader='varying float portalLight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb+=sampledDiffuseColor.rgb*vec3(.71,.76,.80)*portalLight*smoothstep(.04,.17,sampledDiffuseColor.g);
  `)
  shader.vertexShader='varying float portalLight;\nuniform float halfRun;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec3 ray=normalize(mvPosition.xyz)*mat3(viewMatrix);
    float along=abs(ray.z);
    // Plane +Y runs toward world -Z. Reflect the incident ray up from y=0.
    float travel=(halfRun+sign(ray.z)*position.y)/max(.35,along);
    float offset=position.x+travel*ray.x;
    float opening=smoothstep(.35,.91,along)*(1.-smoothstep(3.6,7.,-travel*ray.y));
    float lobe=exp(-.30*offset*offset-.15*position.x*position.x);
    portalLight=opening*lobe/(1.+.006*travel*travel);
  `)
 }
 obj(paving,road,0,.022,(front+rear)/2,1,1,1,0,-P/2)
}

// Keep the baked colour local to each instance, sharing the stone surfaces
// with the adjacent door surrounds without changing their materials.
function passageMasonry({mat,cube}){
 const masonry=new Map()
 function place(g,m,x,y,z,w=1,h=1,d=1,ry=0,gain=1){
  m=mat(m)
  const key=g.uuid+m.uuid
  if(!masonry.has(key))masonry.set(key,{g,m,parts:[]})
  const matrix=new T.Matrix4().makeRotationY(ry)
  matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  masonry.get(key).parts.push([matrix,bounce(x,z).multiplyScalar(gain)])
 }
 const course=(m,x,y,z,w,h,d,gain=1)=>place(cube,m,x,y,z,w,h,d,0,gain)
 function submit(out){
  for(const {g,m,parts} of masonry.values()){
   const mesh=new T.InstancedMesh(g,m,parts.length)
   parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   mesh.castShadow=mesh.receiveShadow=true
   mesh.userData.tower=false
   out.add(mesh)
  }
 }
 return {place,course,submit}
}

function buildAisles(masonry,materials,grain){
 const {course}=masonry,{ash,base,edge}=materials
 const slabs=[ash(0x91857a),ash(0x786f6a,1),ash(0xa1927e,3),ash(0x827f7c,2)]
 for(const s of sides){
  // Square flags behind a narrow, pale inlay on the granite kerb.
  // Recess the bedding behind the kerb face, retaining dark mortar in the joints.
  course(soot,s*3.81,.064,mid,3.08,.128,len)
  for(const x of [1.99,2.14])course(0x514b47,s*x,.027,mid,.068,.018,len)
  for(let i=0;i<54;i++){
   const step=len/54,z=start+step*(i+.5)
   for(let j=0;j<5;j++){
    const slab=slabs[Math.floor(grain()*4)]
    course(slab,s*(2.46+(j+.5)*.578),.134,z,.573,.022,step-.005,.92+.15*grain())
   }
   if(i%2)continue
   course(base,s*2.345,.081,z+step/2,.23,.162,step*2-.005)
   course(edge,s*2.49,.148,z+step/2,.056,.01,step*2-.005,1.35)
  }
  for(let i=1;i<stations.length;i++)aisleWall(masonry,materials,s,i)
 }
 crossStairs(masonry,materials)
}

function aisleWall(masonry,materials,s,i){
 const d=stations[i]-stations[i-1],z=stations[i]-d/2
 if(i===3)return
 if(s<0&&i===4)return memorialBay(masonry,materials,d)
 const {course}=masonry,{base,sand}=materials
 course(lime,s*(wall+.13),4.03,z,.26,8.06,d,1.28)
 for(let j=-1;j<=1;j++)course(base,s*5.313,.346,z+j*d/3,.105,.402,d/3-.006)
 course(sand,s*5.296,.557,z,.14,.052,d)
}

// 94619267–68: matching sandstone flights rise from either kerb.
// The seventh tread runs through the reveal to the landing at |X|=5.61.
function crossStairs({course,place},{base,sand,edge}){
 const z=stairZ,r=stairHalf,h=1.28,side=(stations[3]-stations[2])/2-r
 const head=barrel(r,h),trim=new T.Shape()
 trim.absellipse(0,0,r+.18,h+.18,0,P,false)
 trim.absellipse(0,0,r,h,P,0,true)
 trim.closePath()
 const rim=new T.ExtrudeGeometry(trim,{depth:.11,bevelEnabled:false,curveSegments:32})
 const coffers=stairSoffit(r,h),plaster=new T.MeshStandardMaterial({color:lime,vertexColors:true,roughness:.92})
 for(const s of sides){
  for(let i=0;i<7;i++){
   const run=i===6?.59:.32,x=s*(3.10+i*.32+run/2),y=.145+(i+1)*(1.26-.145)/7
   course(base,x,(y+.06)/2,z,run,y-.18,2*r,1.14)
   course(sand,x,y-.02,z,run,.04,2*r,1.42)
   course(edge,x,y-.05,z,run,.02,2*r,1.52)
  }
  for(const t of sides){
   const centre=z+t*(r+side/2)
   course(lime,s*5.48,4.03,centre,.26,8.06,side,1.28)
   course(base,s*5.313,.346,centre,.105,.402,side)
   course(sand,s*5.296,.557,centre,.14,.052,side)
   course(edge,s*5.295,spring/2,z+t*(r+.09),.11,spring,.18,1.28)
  }
  // Extrude towards the carriageway on both sides.
  place(head,lime,s*5.61,spring,z,1,1,.26,-s*P/2,1.28)
  place(rim,edge,s*wall,spring,z,1,1,1,-s*P/2,1.28)
  place(coffers,plaster,s*5.61,spring,z,1,1,1,-s*P/2,1.42)
 }
}

// Square coffers in the postcard view from Kongetrappen. Sweep one row
// around the intrados, with a raised fillet and a shaded inner bevel.
function stairSoffit(r,h){
 const panels=12,n=10,cols=panels*n
 const g=new T.PlaneGeometry(1,1,cols,n),p=g.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 const inset=[0,.055,.085,.14,.165,.5,.835,.86,.915,.945,1]
 const depth=[.009,.009,.021,.021,.004,.004],tone=[.93,.98,1.18,1.09,.57,.91]
 for(let j=0;j<=n;j++)for(let i=0;i<=cols;i++){
  const u=i%n,k=j*(cols+1)+i,band=Math.min(u,n-u,j,n-j)
  const a=P*(Math.floor(i/n)+inset[u])/panels,c=tone[band]
  const d=i===0||i===cols||j===0||j===n?0:depth[band]
  p.setXYZ(k,(r-d)*Math.cos(a),(h-d)*Math.sin(a),.37*inset[j])
  colors.setXYZ(k,c,c,c)
 }
 g.setAttribute('color',colors)
 g.computeVertexNormals()
 return g
}

// 94619258–59 and R-passage1: the small door under Thuresen is offset
// towards Slotspladsen. The main stair occupies the preceding bay.
function memorialBay({course},{sand,base,oak},span){
 const offset=1.49,door=memorialZ-offset
 for(const s of sides){
  const width=span/2+s*offset-.48,z=door+s*(.48+width/2)
  course(lime,-5.48,4.03,z,.26,8.06,width,1.28)
  course(base,-5.313,.346,z,.105,.402,width)
  course(sand,-5.296,.557,z,.14,.052,width)
  course(sand,-5.383,1.05,door+s*.51,.32,1.81,.12,1.4)
 }
 course(lime,-5.48,5.01,door,.26,6.1,.96,1.28)
 course(sand,-5.383,2.025,door,.32,.14,1.14,1.4)
 course(base,-5.478,.075,door,.26,.15,.96)
 course(soot,-5.565,1.05,door,.09,1.82,.96)
 course(oak,-5.503,1.045,door,.04,1.76,.86,.92)
 course(brass,-5.46,1.06,door+.34,.06,.04,.14)
}

// Each solid vault has an elliptical edge on all four sides. The positions
// coincide across each diagonal seam but the normals break at the groin.
function groinVault(tintedVaultGeometry){
 const pos=[],normal=[],tint=[],index=[],n=32
 function vertex(x,y,z,a,b,c,k){
  pos.push(x,y,z);normal.push(a,b,c);tint.push(k,k*.948,k*.866)
  return pos.length/3-1
 }
 const top=vertex(0,rise+.26,0,0,1,0,.7)
 for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
  for(let i=0;i<=n;i++){
   const a=P*(i/n-.5),t=Math.sin(a),h=Math.cos(a),q=Math.abs(t)
   const x=u*t-v,z=v*t+u,y=rise*h,k=.48+.43*h
   const j=vertex(u*t-v*q,y,v*t+u*q,-u*t,-h/rise,-v*t,k*.91)
   vertex(x,y,z,-u*t,-h/rise,-v*t,k)
   vertex(x,y,z,-v,0,u,.62)
   vertex(x,rise+.26,z,-v,0,u,.62)
   vertex(x,rise+.26,z,0,1,0,.7)
   if(i){
    if(i>1)index.push(j-5,j,j-4)
    if(i<n)index.push(j-4,j,j+1)
    index.push(j-3,j+2,j-2,j-2,j+2,j+3,top,j-1,j+4)
   }
  }
 }
 return tintedVaultGeometry(pos,normal,tint,index)
}

// Barrel strips above each double order, plus solid arch heads at the throats.
function barrel(r,h){
 const a=new T.Shape()
 a.absellipse(0,0,r,h,P,0,true)
 a.lineTo(r,rise+.26);a.lineTo(-r,rise+.26);a.closePath()
 return new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false,curveSegments:32})
}

// The two branches climb towards one another at the crown. Leave a
// blank strip on the texture for the bevels either side of the carving.
function ribStone(paint){
 const leaves=paint(512,128,c=>{
  c.fillStyle='#eee9e1';c.fillRect(0,0,512,128)
  c.fillStyle='#a89e91';c.fillRect(0,61,512,6)
  for(let i=-1;i<=8;i++)for(const s of sides){
   c.save();c.translate(i*64,64);c.scale(1,s)
   c.beginPath();c.moveTo(-3,1);c.bezierCurveTo(13,-6,57,6,76,45)
   c.bezierCurveTo(65,36,53,48,30,31);c.quadraticCurveTo(9,18,-3,1)
   const g=c.createLinearGradient(36,1,13,35)
   for(const [p,col] of [[0,'#908678'],[.27,'#f4efe6'],[.46,'#fffdf7'],[.5,'#ada496'],
      [.61,'#d3cabf'],[.87,'#fffdf9'],[1,'#968c81']])g.addColorStop(p,col)
   c.shadowColor='#594e42';c.shadowBlur=4;c.shadowOffsetY=3;c.fillStyle=g;c.fill()
   c.shadowBlur=0;c.shadowOffsetY=0;c.beginPath();c.moveTo(6,3);c.quadraticCurveTo(35,12,65,37)
   c.strokeStyle='#fffef6';c.lineWidth=2;c.stroke();c.restore()
  }
 })
 leaves.wrapS=T.RepeatWrapping;leaves.anisotropy=8
 return new T.MeshStandardMaterial({map:leaves,vertexColors:true,roughness:.88})
}

// Sweep the recessed frieze, shadow grooves and projecting lips together.
// First coordinate is transverse; the second is depth below the vault.
function ribGeometry(r,w){
 const lip=[[.5,-.025,.58],[.5,.105,.73],[.45,.131,1],[.39,.117,.64],[.36,.129,1.04]]
 const profile=[...lip,...lip.slice().reverse().map(([u,d,k])=>[-u,d,k])]
 const steps=36,g=new T.PlaneGeometry(1,1,steps,profile.length-1)
 const {position:p,uv}=g.attributes,colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 let length=0,px,py
 for(let i=0;i<=steps;i++){
  const a=P*(1-i/steps),ca=Math.cos(a),sa=Math.sin(a)
  const X=(r-.119)*ca,Y=(rise-.119)*sa
  if(i)length+=Math.hypot(X-px,Y-py)
  px=X;py=Y
  for(const [j,[u,d,k]] of profile.entries()){
   const l=i+(steps+1)*j,v=u>0?0:1
   // Extend the cheeks up into the vault, even where the groins turn away.
   p.setXYZ(l,(r-d)*ca,d<0?rise+.12:(rise-d)*sa,u*w)
   const tone=k*(.73+.27*sa)
   uv.setXY(l,length,v);colors.setXYZ(l,tone,tone,tone)
  }
 }
 const pairs=Math.round(length/(2*w*.63))
 for(let i=0;i<uv.count;i++){
  const t=uv.getX(i)/length
  uv.setX(i,Math.min(t,1-t)*pairs/4)
 }
 g.setAttribute('color',colors);g.computeVertexNormals()
 return g
}

function buildVaults({paint,tintedVaultGeometry},{place}){
 const plaster=new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
 const groin=groinVault(tintedVaultGeometry)
 const strip=barrel(1,rise),aisle=(wall-row)/2
 const spans=[[-row-aisle,aisle],[0,row],[row+aisle,aisle]]
 const leafStone=ribStone(paint)
 const ribs=new Map()
 function rib(x,z,r,w,side=false){
  const key=r+':'+w
  if(!ribs.has(key))ribs.set(key,ribGeometry(r,w))
  place(ribs.get(key),leafStone,x,spring,z,1,1,1,side?P/2:0,1.64)
 }
 for(const [i,z] of stations.entries()){
  const lo=i?z-pair:z,hi=i<stations.length-1?z+pair:z
  for(const [x,r] of spans){
   place(strip,lime,x,spring,lo,r,1,hi-lo,0,1.57)
   if(i)rib(x,lo,r,.245)
   if(i<stations.length-1)rib(x,hi,r,.245)
   if(i){
    const from=stations[i-1]+pair
    place(groin,plaster,x,spring,(lo+from)/2,r,1,(lo-from)/2,0,1.57)
   }
  }
  if(i)aisleRibs(stations[i-1]+pair,lo)
 }

 function aisleRibs(from,lo){
  for(const s of sides){
   rib(s*row,(lo+from)/2,(lo-from)/2,.32,true)
   rib(s*5.19,(lo+from)/2,(lo-from)/2,.23,true)
  }
 }
}

function columnProfiles(shaft){
 function turned(points){return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),24)}
 const foot=turned([[.477,.55],[.477,.603],[.439,.626],[.453,.657],[.45,.69],[.425,.714],
  [.392,.716],[.378,.746],[.388,.773],[.406,.788],[.403,.819],[.36,.846],[.348,.9]])
 const cap=turned([[.299,4.71],[.339,4.733],[.34,4.765],[.311,4.79],[.318,4.895],
  [.36,4.91],[.36,4.947],[.383,4.965],[.404,5.013],[.43,5.043],[.43,5.076]])
 // Shallow bed joints, with the grain scaled by height rather than by
 // profile index. Local +Z faces the carriageway on both sides.
 const beds=[[.348,.89],[.346,1.66],[.337,2.47],[.322,3.34],[.298,4.76]]
 const rings=[[.348,.89,.61],[.348,1.04,.96]]
 for(const [r,y] of beds.slice(1,-1))rings.push([r,y-.012,1],[r-.003,y,.37],[r,y+.012,.96])
 rings.push([.301,4.48,.95],[.298,4.71,.56],[.298,4.76,.49])
 const drum=turned(rings),stoneTint=[],drumStone=shaft.clone()
 drumStone.vertexColors=true
 for(let i=0;i<drum.attributes.position.count;i++){
  const [,y,k]=rings[i%rings.length],uv=drum.attributes.uv
  const light=k*(.87+.28*Math.cos(2*P*uv.getX(i)))
  stoneTint.push(light,light,light)
  uv.setY(i,(y-.89)/3.87)
 }
 drum.setAttribute('color',new T.Float32BufferAttribute(stoneTint,3))
 return {foot,cap,drum,drumStone,beds}
}

// Two shafts share a plinth and entablature. One collision per shaft covers
// its half of the foot, leaving the walks open behind it.
function buildColonnades({shadow},{course,place},{base,sand,edge,shaft},grain,block){
 const {foot,cap,drum,drumStone,beds}=columnProfiles(shaft)
 for(const s of sides){
  wallCornice(s)
  for(const [i,z] of stations.entries())columnPair(s,i,z)
 }

 function wallCornice(s){
  for(const [y,h,d,m] of [[5.21,.12,.32,base],[5.385,.23,.37,sand],[5.53,.06,.465,edge],
    [5.647,.175,.44,sand],[5.76,.062,.56,base],[5.828,.087,.65,edge]]){
   for(let i=1;i<stations.length;i++){
    const step=(stations[i]-stations[i-1])/3
    for(let j=0;j<3;j++){
     const gain=.9+.2*grain()
     if(i===3){
      // Stop both runs short of the archivolt rather than bridging the stair.
      const width=step*1.5-stairHalf-.18
      if(j!==1)course(m,s*(wall-d/4),y,stairZ+(j-1)*(stairHalf+.18+width/2),d/2,h,width,gain)
     }else course(m,s*wall,y,stations[i-1]+(j+.5)*step,d,h,step-.005,gain)
    }
   }
  }
 }

 function columnPair(s,i,z){
  const free=i>0&&i<stations.length-1
  const center=free?z:z+(i?-1:1)*pair/2,L=free?2*pair:pair
  const x=s*row
  for(const [y,h,w,m] of [[.35,.41,1.005,base],[.567,.066,1.04,sand],
    [5.194,.118,.98,base],[5.32,.16,1.04,sand],[5.466,.154,1.12,sand],
    [5.565,.065,1.22,edge],[5.669,.15,1.16,sand],[5.765,.057,1.29,base],[5.83,.08,1.38,edge]]){
   course(m,x,y,center,w,h,L+w)
   course(m,s*5.335,y,center,w*.74,h,L+w)
  }
  for(const dz of (free?[-pair,pair]:[i?-pair:pair]))column(s,x,z+dz)
 }

 function column(s,x,t){
  block(x,t,1.04,1.06)
  shadow(x,t,2.6,2.6,.165)
  place(foot,edge,x,0,t)
  place(drum,drumStone,x,0,t,1,1,1,-s*P/2,1.09)
  place(cap,edge,x,0,t)
  course(sand,x,5.11,t,.925,.1,.925)
  for(let j=1;j<beds.length;j++){
   const a=j===1?.77:beds[j-1][1],b=j===beds.length-1?4.91:beds[j][1]
   course(shaft,s*5.251,(a+b)/2,t,.265,b-a-.006,.674,.91+.2*grain())
  }
  for(const [y,h,w] of [[.65,.14,.862],[.75,.075,.774],[4.92,.072,.756],[5.006,.115,.833],[5.102,.1,.935]])
   course(edge,s*5.194,y,t,.347,h,w)
 }
}

// Folded gate leaves are recessed into the reveals, keeping both apertures clear.
function addGateReveals({obj,box,orb},{sand,base,oak}){
 for(const [a,b,r,dir] of [[front,start,2.42,1],[end,rear,2.1,-1]]){
  const z=(a+b)/2,d=b-a
  obj(barrel(r,rise),sand,0,spring,a,1,1,d)
  for(const s of sides){
   const w=wall-r-.18
   box(sand,s*(wall-w/2),4.03,z,w,8.06,d)
   box(sand,s*(r+.09),6.85,z,.18,2.42,d)
   const hinge=dir>0?a+.18:b-.18,leaf=hinge+dir*r/2
   const B=(m,y,u,f,h,breadth,depth)=>box(m,s*(r+.18-f),y,leaf+dir*u,depth,h,breadth)
   for(const u of [-1,1]){
    let l=u<0?.18:d-r-.18
    B(base,2.82,u*(r+l)/2,.09,5.64,l,.18)
   }
   if(dir<0&&s<0){
    B(base,2.82,0,.09,5.64,r,.18)
    continue
   }
   foldedLeaf(B,s,r,hinge,dir)
  }
 }

 function foldedLeaf(B,s,r,hinge,dir){
  B(oak,2.826,0,.03,5.55,r,.08)
  for(let j=0;j<3;j++)for(const k of sides){
   const y=.99+j*1.83,u=k*r/4
   B(rail,y,u,.08,1.69,r*.45,.036)
   B(oak,y,u,.10,1.54,r*.405,.036)
   B(rail,y,u,.116,1.32,r*.32,.02)
   B(oak,y,u,.13,1.23,r*.275,.025)
  }
  for(const y of [.38,2.86,5.29]){
   B(bronze,y,-r*.31,.151,.083,r*.37,.026)
   for(let j=0;j<4;j++)orb(brass,s*(r+.017),y,hinge+dir*(.08+j*.2),.016,.025,.025)
  }
 }
}

// R-court4-02: glazed diamond lights under the two swept stone shoulders.
function addCourtFanlight({obj,box,orb,sky},{oak}){
 const crown=x=>Math.abs(x)<1.25?5.85:5.85-Math.sqrt(.85**2-(2.1-Math.abs(x))**2)
 const latticeZ=rear-.163
 const fan=new T.Shape()
 fan.moveTo(-2.1,transom(-2.1))
 for(let i=1;i<=64;i++){const x=i*4.2/64-2.1;fan.lineTo(x,transom(x))}
 for(let i=64;i>=0;i--){const x=i*4.2/64-2.1;fan.lineTo(x,crown(x))}
 const smoky=new T.MeshStandardMaterial({color:0x9a9689,metalness:.27,roughness:.29,
   envMap:sky,envMapIntensity:.91,side:T.DoubleSide})
 obj(new T.ShapeGeometry(fan),smoky,0,0,latticeZ,1,1,1)
 diamondLights()
 centralStop()
 const curve=Array.from({length:41},(_,j)=>{const x=(j-20)*.105;return new T.Vector3(x,transom(x),0)})
 const sweep=new T.CatmullRomCurve3(curve)
 for(const [m,y,r,d] of [[frame,0,.154,.087],[carving,.124,.046,.163],[rail,-.103,.034,.199],[carving,-.151,.04,.173]])
   obj(new T.TubeGeometry(sweep,40,r,8,false),m,0,y,latticeZ+d,1,1,1)
 for(const k of sides){
   box(frame,k*2.048,2.51,latticeZ+.011,.114,5.02,.16)
   box(frame,k*.143,4.92,latticeZ+.042,.09,1.85,.21)
   box(carving,k*.109,4.92,latticeZ+.132,.028,1.85,.046)
 }
 box(oak,0,4.92,latticeZ+.04,.25,1.86,.13)
 box(frame,0,5.806,latticeZ+.051,2.52,.092,.146)

 // R-court4-02: the meeting stile carries a stepped cap and two
 // rounded drops directly over the high point of the curved transom.
 function centralStop(){
  const z=latticeZ+.202
  for(const [y,w,h,d,m] of [[4.202,.45,.053,.172,rail],[4.252,.39,.047,.155,carving],
   [4.304,.33,.06,.114,frame],[5.327,.39,.049,.12,rail],[5.379,.458,.056,.165,carving],
   [5.436,.407,.058,.137,frame]]){
   box(m,0,y,z,w,h,d)
  }
  for(const s of sides){
   orb(frame,s*.092,4.418,z,.092,.116,.061)
   orb(carving,s*.092,4.392,z+.041,.06,.079,.034)
   box(carving,s*.071,4.905,z-.024,.019,.741,.04)
   orb(carving,s*.071,5.56,z,.086,.129,.072)
   orb(rail,s*.071,5.571,z+.046,.05,.083,.037)
  }
 }

 function diamondLights(){
  for(const k of sides)for(let i=-6;i<=12;i++){
    const h=4.03+i*.324
    let lo=Infinity,hi=-Infinity
    for(let j=0;j<=420;j++){
      const x=j*.01-2.1,y=h+k*x
      if(y>=transom(x)&&y<=crown(x)){lo=Math.min(x,lo);hi=Math.max(x,hi)}
    }
    if(lo>=hi)continue
    const x=(lo+hi)/2
    box(frame,x,h+x*k,latticeZ+.024,Math.SQRT2*(hi-lo)+.025,.046,.071,0,0,k*P/4)
  }
 }
}

// Animate an entire leaf as one hinged assembly. A fully open leaf
// lies against the left reveal, behind the navigable carriageway.
function addCourtLeaf(geometry,courtLeaf,out){
 const {flush,batch}=geometry
 flush()
 batch.scene=courtLeaf
 courtLeaf.position.set(-2.135,0,rear-.235)
 courtLeaf.rotation.y=P/2
 carveCourtLeaf(geometry)
 flush()
 for(const mesh of courtLeaf.children)mesh.castShadow=false
 batch.scene=out
}

// R-court4-01/02: rising cornice, fluted meeting stile and a bowed
// lower field. All carving and hardware travel in the leaf's own frame.
function carveCourtLeaf({obj,box,sky,surface}){
  const oak=surface('wood_table',1,1)
  oak.color.setRGB(1.84,2.13,2.52)
  oak.normalScale.set(.38,.38)
  oak.roughness=.56
  const iron=new T.MeshStandardMaterial({color:0x49352b,metalness:.48,roughness:.48,envMap:sky,envMapIntensity:.35})
  const rubbed=new T.MeshStandardMaterial({color:0x96623e,metalness:.37,roughness:.44,envMap:sky,envMapIntensity:.32})
  const bud=new T.SphereGeometry(1,8,5)
  const petal=(m,x,y,z,w,h,d,a=0)=>obj(bud,m,x,y,z,w,h,d,0,0,a)
  const cx=.9,cy=2.19

  const pos=[],uv=[],rgb=[],idx=[]
  const head=x=>3.035+.202*T.MathUtils.smoothstep(x,.46,1.33)

  leafSlab()
  risingCornice()
  reededPosts()
  lowerPanel()
  rosette()

  const joinery=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
   joinery.setAttribute(key,new T.Float32BufferAttribute(data,size))
  joinery.setIndex(idx);joinery.computeVertexNormals()
  const figured=oak.clone()
  figured.vertexColors=true
  obj(joinery,figured,0,0,0,1,1,1)
  hingeStraps()

  // Keep the pivot, stepped head and closing edge of the original slab.
  function leafSlab(){
   box(oak,1.02,1.7495,0,2.04,3.389,.113)
   for(let i=0;i<16;i++){
    const x=(i+.5)*.1275,h=transom(x-2.06)-3.446
    const l=i?i*.1275:-.00025,r=i===15?2.04025:(i+1)*.1275
    box(oak,(l+r)/2,3.444+h/2,0,r-l,h,.113)
   }
   box(frame,1.91,1.824,.065,.259,3.51,.079)
  }

  // Sweep moulding sections in one batch. UVs stay in metres through
  // the curves; the last coordinate darkens the bottoms of the cuts.
  function mould(steps,section,point){
   const stride=section.length
   for(let i=0;i<=steps;i++)for(let j=0;j<stride;j++){
    const [x,y,z,k]=point(i/steps,...section[j]),a=pos.length/3
    pos.push(x,y,z);uv.push(x*.79+z*.26,y*.56+z*.35);rgb.push(k,k,k)
    if(i&&j)idx.push(a-stride-1,a-1,a,a-stride-1,a,a-stride)
   }
  }

  function risingCornice(){
   mould(24,[
    [1.209,.048,.38],[1.235,.133,.69],[1.272,.139,1.19],[1.296,.087,.47],
    [1.318,.116,1.28],[1.34,.097,.72],[1.351,.084,.51],[1.373,.105,1.13],
    [-.079,.105,1.06],[-.059,.084,.44],[-.042,.116,1.34],[-.023,.102,.73],
    [0,.145,1.33],[.016,.138,.72],[.028,.084,.4],[.049,.091,.91],
    [.159,.091,.72],[.169,.126,.52],[.188,.158,1.28],[.213,.16,1.34],[.236,.05,.47]
   ],(t,h,z,k)=>{
    const x=.21+1.38*t
    return [x,h<1?head(x)+h:h,z,k]
   })
   for(let i=0;i<18;i++){
    const x=.393+i*.0596
    box(carving,x,head(x)+.099,.098,.029,.127,.03)
   }
  }

  // Reeded posts, including the narrow pilaster at the meeting edge.
  function reededPosts(){
   for(const [x,w,h,z,n] of [[.274,.157,head(.274)+.17,.145,3],
    [1.526,.157,head(1.526)+.17,.145,3],[1.83,.288,3.545,.118,6]]){
    const section=[[-w/2,.048,.38],[-w/2,z,.79]]
    for(let i=0;i<n;i++){
     const a=w/n
     for(const [u,d,k] of [[.12,.01,1.35],[.24,0,.81],[.5,-.016,.42],[.76,0,.82],[.88,.01,1.3]])
      section.push([(i+u)*a-w/2,z+d,k])
    }
    section.push([w/2,z,.76],[w/2,.048,.39])
    mould(1,section,(t,u,d,k)=>[x+u,h-t*(h-1.211),d,k])
    for(const y of [1.251,h-.037]){
     box(frame,x,y,(z+.057)/2,w+.032,.084,z-.043)
     box(carving,x,y+.033,z+.003,w+.04,.023,.024)
    }
    if(n===3)box(carving,x,h+.031,.103,w+.02,.05,.117)
    for(const s of sides)petal(carving,x+s*w*.25,h-.109,z+.002,.027,.055,.022,-s*.44)
   }
  }

  // Plinth, rolled waist and paired volutes at the foot of the panel.
  function lowerPanel(){
   for(const [y,h,w,d,m] of [[.178,.243,1.5,.117,frame],[.311,.038,1.52,.144,carving],
    [1.105,.045,1.414,.143,carving],[1.16,.071,1.464,.14,frame],[1.21,.04,1.51,.179,carving]])
    box(m,cx,y,(d+.05)/2,w,h,d-.05)
   mould(16,[
    [-.69,0,.05,.34],[-.69,1,.108,.83],[-.66,1,.129,1.26],[-.567,1,.121,.81],
    [-.544,1,.14,1.22],[-.516,1,.092,.38],[-.482,1,.116,1.04],
    [.482,1,.116,1.04],[.516,1,.092,.38],[.544,1,.14,1.22],[.567,1,.121,.81],
    [.66,1,.129,1.26],[.69,1,.108,.83],[.69,0,.05,.34]
   ],(t,x,f,d,k)=>{
    const swell=6.75*t*t*(1-t)
    return [cx+x*(1+.047*swell),1.103-.79*t,d+f*.036*swell,k*(1-.39*t**9)]
   })
   for(const s of sides){
    const x=cx+s*.433
    mould(24,[[-.023,.127,.4],[-.013,.167,1.15],[0,.179,1.34],[.015,.168,.82],[.023,.124,.42]],(t,u,z,k)=>{
     const a=-s*(t*2.35-.13)*P,r=.114-.088*t+u
     return [x+s*r*Math.cos(a),.412+r*Math.sin(a),z,k]
    })
    petal(carving,x,.412,.16,.031,.034,.027)
   }
  }

  // Oval bead and fillet around a dark, chased rosette. Keep the proudest
  // point under .21 m: .52 m from hinge to walking edge when fully open.
  function rosette(){
   mould(48,[
    [.048,.137,.55],[.17,.134,.64],[.18,.16,1.2],[.196,.158,.78],
    [.205,.123,.36],[.217,.129,.73],[.232,.149,1.16],[.249,.137,.85],
    [.259,.114,.34],[.27,.122,1.13],[.28,.092,.54]
   ],(t,r,z,k)=>[cx+r*Math.sin(2*P*t),cy+r*1.14*Math.cos(2*P*t),z,k])
   for(const s of sides){
    box(carving,cx+s*.41,cy,.108,.28,.039,.028)
    for(let i=-2;i<=2;i++)
     petal(i%2?frame:rubbed,cx+i*.026,cy+s*(.357-.012*Math.abs(i)),.12,.024,.067,.028,-s*i*.37)
    petal(iron,cx,cy+s*.349,.145,.032,.039,.021)
   }
   scrolledEars()
   for(let i=0;i<24;i++){
    const a=i*P/12,s=Math.sin(a),c=Math.cos(a)
    petal(i%2?frame:carving,cx+.214*s,cy+.245*c,.145,.02,.042,.022,.67-a)
    if(i%2)continue
    petal(iron,cx+.109*s,cy+.12*c,.153,.036,.068,.029,-a)
    petal(rubbed,cx+.114*s,cy+.126*c,.17,.015,.049,.015,-a)
   }
   petal(iron,cx,cy,.154,.08,.092,.037)
   petal(rubbed,cx,cy,.181,.052,.059,.028)
  }

  // Paired scrolled ears on each vertical fixing, with a planished tip.
  function scrolledEars(){
   const curl=new T.TubeGeometry(new T.CatmullRomCurve3([
    [0,.412],[.051,.395],[.072,.346],[.053,.312],[.027,.325],[.037,.343]
   ].map(([x,y])=>new T.Vector3(x,y,0))),16,.009,5,false)
   for(const s of sides)for(const d of sides){
    obj(curl,iron,cx,cy,.143,1,1,1,d<0?P:0,s<0?P:0)
    petal(rubbed,cx+d*.037,cy+s*.343,.143,.014,.014,.014)
   }
  }

  // Short forged straps return into the shadow beside the hinge stile.
  function hingeStraps(){
   const pin=new T.CylinderGeometry(1,1,1,10)
   for(const y of [.44,1.158,3.065]){
    obj(pin,iron,.052,y,.078,.031,.224,.031)
    box(iron,.142,y,.089,.174,.046,.026)
    for(const s of sides){
     obj(pin,rubbed,.052,y+s*.085,.078,.036,.018,.036)
     petal(iron,.052,y+s*.115,.078,.026,.037,.026)
     petal(iron,.155,y+s*.028,.094,.016,.051,.014,-s*.82)
     petal(rubbed,.127,y+s*.057,.106,.011,.011,.008)
    }
    box(iron,.185,y,.105,.049,.049,.016,0,0,P/4)
    petal(rubbed,.185,y,.113,.013,.013,.009)
   }
  }
}

// Single glazed oak doors, with limestone dressings and circular reliefs.
function addAisleDoors({box,orb,obj},{sand,base,edge,panes,oak}){
 const roundel=new T.CylinderGeometry(.76,.76,.147,36),rim=new T.TorusGeometry(.753,.029,8,40)
 // The two-figure roundel is a study for the bay beside the stair.
 // Model the low relief in the door plane, with the limbs over the drapery.
 function figures(z,sand,edge,base){
  const oval=(m,u,y,w,h,a=0,x=5.164)=>orb(m,-x,3.99+y,z-u,.077,h,w,0,a)
  const fold=(m,u,y,v,t,r,x)=>{
   oval(m,(u+v)/2,(y+t)/2,r,Math.hypot(v-u,t-y)/2+r*.45,Math.atan2(u-v,t-y),x)
  }
  box(sand,-5.168,3.487,z,.112,.036,.932)
  // Seated figure: mantle falling from the shoulder to the seat.
  oval(base,-.305,-.244,.132,.231)
  fold(sand,-.4,.221,-.46,-.416,.059)
  oval(sand,-.284,.078,.152,.23,-.27)
  oval(edge,-.257,.345,.084,.112)
  fold(edge,-.345,.2,-.422,.077,.055,5.121)
  fold(sand,-.198,.138,-.115,.034,.051)
  fold(edge,-.115,.034,-.063,.231,.044,5.12)
  fold(edge,-.324,-.065,-.034,-.155,.083,5.12)
  fold(sand,-.034,-.155,.107,-.439,.056)
  oval(edge,.129,-.45,.081,.034)
  // Standing figure with one arm raised and the other extended.
  oval(sand,.296,.476,.084,.109)
  oval(sand,.276,.237,.109,.19,.16)
  fold(sand,.247,.347,.083,.423,.047)
  fold(edge,.083,.423,.025,.584,.038)
  fold(edge,.349,.32,.298,.205,.048,5.114)
  fold(edge,.298,.205,-.056,.269,.039,5.114)
  fold(sand,.28,.106,.424,-.349,.116)
  fold(base,.348,.096,.475,-.28,.05,5.12)
  fold(edge,.232,.061,.356,-.341,.046,5.115)
  fold(sand,.346,-.291,.454,-.444,.043)
  oval(edge,.407,-.454,.083,.029)
 }
 // Recessed door dressings share the aisle shade, not the outdoor jambs.
 const aisleStone=[sand,edge,base].map(m=>{
  const stone=m.clone()
  stone.color.multiply(bounce(wall,-59)).multiplyScalar(2)
  return stone
 })
 function door(s,z,twoFigures=false){
  const [sand,edge,base]=aisleStone
  const B=(m,y,u,f,h,w,d)=>box(m,s*(wall-f),y,z+u,d,h,w)
  B(soot,1.345,0,.046,2.4,1.38,.116)
  B(oak,1.333,0,.109,2.365,1.15,.048)
  B(rail,.653,0,.14,.77,.94,.037)
  B(oak,.653,0,.164,.673,.83,.03)
  B(panes,1.734,0,.143,1.16,.885,.027)
  for(const u of sides){
   B(sand,1.398,u*.675,.125,2.505,.186,.266)
   B(edge,1.352,u*.59,.223,2.414,.052,.083)
   B(rail,1.732,u*.148,.172,1.184,.028,.034)
  }
  for(const y of [1.447,1.736,2.025])B(rail,y,0,.172,.028,.9,.034)
  B(sand,2.687,0,.127,.21,1.54,.269)
  B(edge,2.57,0,.221,.062,1.23,.094)
  B(bronze,1.197,.505,.17,.233,.068,.041)
  orb(brass,s*5.13,1.236,z+.505,.058,.053,.054)
  // Keep the portrait studies where the subject is not established.
  obj(roundel,base,s*5.263,3.99,z,1,1,1,0,0,P/2)
  obj(rim,edge,s*5.192,3.99,z,1,1,1,P/2)
  if(twoFigures){
   figures(z,sand,edge,base)
   return
  }
  orb(sand,s*5.18,4.118,z,.125,.253,.194)
  orb(edge,s*5.158,4.155,z+.107,.084,.162,.126)
  orb(sand,s*5.155,4.102,z+.22,.046,.039,.056)
  orb(sand,s*5.163,3.891,z,.086,.173,.123)
  orb(edge,s*5.173,3.714,z,.124,.173,.406)
  for(let j=0;j<7;j++)orb(edge,s*5.137,4.213+.11*Math.cos(j*.46),z-.145*Math.sin(j*.46),.055,.052,.065)
 }
 for(const s of sides)door(s,(stations[0]+stations[1])/2)
 door(-1,(stations[1]+stations[2])/2,true)
 door(1,memorialZ)
}

// R-taarn-2K519MT, R-passage1: the lower hexagon is glazed too.
// Repeat one panel around the sides; reserve the bottom quarter of the
// same map for the softer amber reflection seen from directly below.
function addPassageLanterns({paint,box,orb,obj,cyl}){
  const bloom=paint(128,512,c=>{
   const pane=c.createLinearGradient(0,0,0,384)
   for(const [t,color] of [[0,'#70543284'],[.18,'#b3895348'],[.43,'#e5af6044'],
    [.67,'#ffb33794'],[.83,'#ffbb4a79'],[1,'#97572762']])pane.addColorStop(t,color)
   c.fillStyle=pane;c.fillRect(0,0,128,384)
   c.fillStyle='#ffedb72a';c.fillRect(6,5,3,374);c.fillRect(114,5,1,374)
   c.fillStyle='#edaa546b';c.fillRect(0,384,128,128)
   function glow(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w,h)
    const halo=c.createRadialGradient(0,0,0,0,0,1)
    halo.addColorStop(0,'#fffbd9df');halo.addColorStop(.28,'#ffdf78a8')
    halo.addColorStop(.64,'#ffac284c');halo.addColorStop(1,'#ff9b1800')
    c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
   }
   glow(64,254,64,126)
   glow(64,448,64,64)
  })
  bloom.wrapS=T.RepeatWrapping
  const glazing=new T.CylinderGeometry(.342,.342,.894,6)
  const {uv,normal}=glazing.attributes
  for(let i=0;i<uv.count;i++){
   if(normal.getY(i)===0)uv.setXY(i,6*uv.getX(i),.25+.75*uv.getY(i))
   else uv.setY(i,.25*uv.getY(i))
  }
  const glass=new T.MeshBasicMaterial({map:bloom,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
  const flame=new T.MeshBasicMaterial({color:0xfff9df,toneMapped:false})
  const pin=new T.CylinderGeometry(1,1,1,8)
  const post=(m,x,y,z,r,h)=>obj(pin,m,x,y,z,r,h,r)
  function lantern(x,z,y){
   const crown=spring+rise,lid=y+.453
   // Stepped ceiling boss, continuous drop and three outboard stays.
   post(bronze,x,crown-.023,z,.133,.085)
   post(brass,x,crown-.077,z,.096,.033)
   post(bronze,x,crown-.126,z,.061,.084)
   post(bronze,x,(crown+lid)/2,z,.023,crown-lid)
   post(brass,x,lid+.091,z,.048,.118)
   cyl(bronze,x,lid,z,.369,.05,.355,6)
   obj(glazing,glass,x,y,z,1,1,1)
   for(let i=0;i<6;i++){
    const a=i*P/3,dx=Math.sin(a),dz=Math.cos(a),u=x+.344*dx,v=z+.344*dz
    post(bronze,u,y,v,.015,.92)
    for(const t of sides)post(brass,u,y+t*.42,v,.022,.054)
    // Mitred lower rail and a narrow brass lip just below the cap.
    const b=a+P/6,X=x+.298*Math.sin(b),Z=z+.298*Math.cos(b)
    box(bronze,X,y-.45,Z,.365,.035,.038,b)
    box(brass,X,lid-.024,Z,.354,.013,.028,b)
    if(i%2)continue
    post(bronze,u,(crown+lid)/2,v,.016,crown-lid)
    post(bronze,u,crown-.029,v,.049,.093)
    post(brass,u,crown-.09,v,.028,.052)
    post(bronze,u,lid+.032,v,.033,.081)
    // A three-armed burner cradle leaves the bottom pane clear.
    box(brass,x+.229*dx,y-.337,z+.229*dz,.022,.026,.236,a)
    post(brass,x+.12*dx,y-.282,z+.12*dz,.029,.147)
    post(brass,x+.12*dx,y-.216,z+.12*dz,.052,.032)
    orb(flame,x+.12*dx,y-.119,z+.12*dz,.045,.112,.045)
   }
  }
  for(const z of [-72.25,stairZ,memorialZ])lantern(0,z,5.32)
  for(const s of sides)lantern(s*4.115,stairZ,6.42)
}

// R-court4-02: open red box, paired scallops, shelf, white bands and crowned M.
// R-court4-03/04/05, P-02: the two lanterns stand forward of the sentries.
// Estimated from the 15 m tower face; the passage lights in R-court4-01 are separate.
function addSentryPosts({paint,shadow,cyl,box,orb,obj,iron,face,sky},{ashMaps},block){
  const red=0x9c342d,inside=0x471914,white=0xf5eee1,patina=0x58967e
  const enamel=new T.MeshStandardMaterial({color:red,roughness:.57,envMap:sky,envMapIntensity:.35})
  const cast=new T.MeshStandardMaterial({color:0x353a3d,roughness:.43,metalness:.38,envMap:sky,envMapIntensity:.62})
  const ash=new T.MeshStandardMaterial({map:ashMaps[1],color:0x807b72,roughness:.92})
  const glass=new T.MeshStandardMaterial({color:0xb6c1b6,roughness:.19,envMap:sky,envMapIntensity:.7,
    transparent:true,opacity:.43,depthWrite:false})
  const turned=(rows,n=16)=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)
  // Rolled foot and rounded stone shoulder under the cast iron collars.
  const plinth=turned([[.275,.29],[.275,.353],[.271,.364],[.257,.368],[.25,.382],
    [.219,1.493],[.217,1.538],[.208,1.578],[.194,1.61],[.18,1.63],[0,1.63]],24)
  const stem=turned([[0,1.62],[.18,1.62],[.19,1.65],[.182,1.676],[.13,1.688],[.092,1.748],
    [.063,1.783],[.091,1.794],[.091,1.815],[.055,1.827],[.047,1.917],[.082,1.993],
    [.073,2.052],[.054,2.086],[.093,2.096],[.093,2.121],[.059,2.134],[.093,2.174],
    [.088,2.232],[.052,2.328],[.078,2.339],[.078,2.359],[.053,2.37],[.088,2.414],
    [.152,2.462],[.206,2.483],[.222,2.51],[.222,2.53],[0,2.53]])
  const cap=turned([[0,2.98],[.265,2.98],[.28,3.015],[.233,3.05],[.201,3.112],
    [.124,3.151],[.117,3.233],[.076,3.27],[.076,3.33],[.121,3.354],[.067,3.385],[0,3.41]])
  const hood=new T.Shape()
  hood.moveTo(-.19,1.79)
  hood.bezierCurveTo(-.126,1.8,-.211,2.13,0,2.035)
  hood.bezierCurveTo(.211,2.13,.126,1.8,.19,1.79)
  hood.lineTo(.19,2.235);hood.lineTo(-.19,2.235);hood.closePath()
  const scallop=new T.ExtrudeGeometry(hood,{depth:.038,bevelEnabled:false,curveSegments:12})
  // Gilt cypher painted on the sloping front facet.
  const cipher=new T.MeshStandardMaterial({alphaTest:.32,map:paint(256,384,c=>{
    c.strokeStyle='#ffda78';c.lineWidth=7;c.lineCap='round'
    for(const s of sides){
      c.save();c.translate(128,0);c.scale(s,1)
      c.beginPath();c.moveTo(0,39);c.lineTo(0,116);c.moveTo(0,67)
      c.bezierCurveTo(29,47,51,86,26,113);c.lineTo(0,113)
      c.moveTo(0,238);c.lineTo(34,140);c.lineTo(7,140)
      c.moveTo(31,143);c.bezierCurveTo(22,234,32,300,88,316)
      c.bezierCurveTo(127,328,104,270,77,283)
      c.bezierCurveTo(55,292,33,359,0,324)
      c.stroke();c.restore()
    }
    c.beginPath();c.moveTo(118,49);c.lineTo(138,49);c.stroke()
  })})
  for(const s of sides){
    sentryBox(s*5.2,-41.26,0)
    lampPost(s*6.65,-36.2)
    sentryBox(-28.32,westAxis-s*3.93,P/2)
    // The pair by the bronzes outside the west range face Prins Jørgens Gård.
    sentryBox(-57.7,westAxis+s*5.85,-P/2)
    lampPost(eastEntry.edge+1.38,eastEntry.axis+s*eastEntry.lampOffset,eastEntry.rise)
    lampPost(-25.18,westAxis-s*5.19)
    block(-28.88,westAxis-s*2.07,2.25,.95)
  }
  // F-rig18/24: the same pedestal lamps stand on the bicycle side
  // of the clear walk at the foot of the gallery steps.
  for(const x of [56.1,66.55,75.2,90.65])lampPost(x,33.44)
  // The small door occupies just the southern leaf of the court gate.
  for(const [a,b] of [[-50,westAxis+.19],[westAxis+1.13,9]])
    block(-30.65,(a+b)/2,.75,b-a)

  function sentryBox(x,z,t){
    const dx=Math.sin(t),dz=Math.cos(t)
    block(x,z,t?.71:.8,t?.8:.71);shadow(x,z,1.65,1.48)
    const hex=(m,y,h,r,top=r)=>cyl(m,x,y,z,r,h,top,6,P/6+t)
    hex(white,.047,.094,.405,.395)
    hex(inside,.106,.032,.377)
    // Five timber facets leave the sixth open to the court.
    for(let i=1;i<6;i++){
      const a=t+i*P/3
      box(i===3?inside:enamel,x+.31*Math.sin(a),1.16,z+.31*Math.cos(a),.38,2.14,.043,a)
    }
    for(let i=0;i<6;i++){
      const edge=t+(i+.5)*P/3
      box(enamel,x+.38*Math.sin(edge),1.15,z+.38*Math.cos(edge),.017,2.12,.014,edge)
    }
    // Deep red inner lining and narrow front arrises remain visible
    // past the scallop even on oblique approaches from the apron.
    for(const s of sides){
      const a=t+s*P/3
      box(inside,x+.284*Math.sin(a),1.068,z+.284*Math.cos(a),.323,1.888,.013,a)
      box(enamel,x+dx*.313+s*dz*.182,.964,z+dz*.313-s*dx*.182,.029,1.74,.048,t)
    }
    box(inside,x-dx*.155,1.045,z-dz*.155,.366,.069,.29,t)
    box(red,x-dx*.154,1.082,z-dz*.154,.386,.034,.315,t)
    obj(scallop,enamel,x+dx*.292,0,z+dz*.292,1,1,1,t)
    // Dark drip below the projecting eave; the two bands step out
    // from the boards, leaving the scalloped entrance open.
    hex(white,2.231,.043,.388)
    hex(enamel,2.28,.055,.389)
    hex(white,2.325,.035,.396)
    hex(inside,2.349,.016,.397,.426)
    hex(enamel,2.364,.014,.428)
    hex(enamel,2.62,.5,.421,.052)
    face(cipher,x+dx*.209,2.62,z+dz*.209,.4,.59,t,-Math.atan(.369*Math.cos(P/6)/.5))
    hex(white,2.904,.069,.071,.042)
    orb(white,x,2.972,z,.065,.063,.065)
    hex(white,3.065,.104,.04,.008)
  }

  function lampPost(u,v,y=0){
    block(u,v,.74,.74);shadow(u,v,1.75,1.75,y+.045)
    box(ash,u,y+.121,v,.74,.242,.74)
    box(ash,u,y+.253,v,.702,.022,.702)
    box(ash,u,y+.282,v,.67,.036,.67)
    obj(plinth,ash,u,y,v,1,1,1)
    obj(stem,cast,u,y,v,1,1,1)
    cyl(glass,u,y+2.75,v,.205,.44,.227,12)
    orb(white,u,y+2.728,v,.075,.117,.075)
    for(let j=0;j<6;j++){
      const a=j*P/3,dx=Math.sin(a),dz=Math.cos(a)
      orb(cast,u+.105*dx,y+1.745,v+.105*dz,.033,.104,.032,a,-.53)
      orb(cast,u+.066*dx,y+1.991,v+.066*dz,.022,.079,.025,a,.14)
      orb(cast,u+.067*dx,y+2.213,v+.067*dz,.022,.091,.026,a,-.21)
      orb(cast,u+.101*dx,y+2.391,v+.101*dz,.038,.112,.037,a,.7)
      box(iron,u+.218*dx,y+2.751,v+.218*dz,.016,.453,.018,a,.05)
    }
    cyl(iron,u,y+2.958,v,.248,.055)
    obj(cap,patina,u,y,v,1,1,1)
    orb(iron,u,y+3.421,v,.043,.055,.043)
  }
}
