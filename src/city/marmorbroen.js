import {island,city,mid,run,bay,edge,crown,landing,railX,footprint,barriers,rampEnd,roadEdge} from './marble-plan.js'
import {museumEdges,nybroLimes} from './museum-square.js'
import {canalSections,shoreZ,strip,buildCourses,outerIsland,outerCity as outerShore} from './south-bank.js'
import {roadSurface} from '../exterior/asphalt.js'
import {citySheet,reflectedGlass,streetRelief,washes} from './skyline.js'
import {texturedTriangles,tintedSurface} from '../render/mesh-surface.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'

const P=Math.PI
const street=240.086,frontage=street+5.8
// Frederiksholms Kanal 237193333 / 27413633, cut at the approaches.
const crossStreet=[[-80,241.44],[-14,street],[14,street],[85.08,239.95]]
const pileZ=x=>shoreZ(x,1)-1.28

export function buildMarmorbroen(geometry,facades,{C,out,block,museumWater}){
  const {batch,surface,outdoorRoundLevels,obj,box,orb,face,cyl,paint,sky,sun,trim,light,iron,
      copper,green,gold,dark}=geometry
  const {dressedSheet,dressedBox,stones,chalk}=facades

  // The west overview's top ray meets the ground at 598 m of view depth.
  C.far=Math.max(C.far,900)
  C.updateProjectionMatrix()
  buildOuterCity(paint,out)

  // Frederiksholms Kanal. Reflect the skyline in a rippled surface without a second scene pass.
  let state=1744
  const random=()=>((state=state*16807%2147483647)/2147483647)
  const courses=buildCourses(obj),groups=boatGroups(green,copper)
  buildCanal()
  const {bankFace,bankCurve}=buildBanks()

  const sand=stones[5], pale=stones[8], soot=0x484742
  buildVaults()
  paveBridge()
  buildBalustrades()
  placeBollards()

  // Keep the reflection continuous across each sash, but let neighbouring
  // bays catch different amounts of sky without advancing the city seed.
  const panes=Array.from({length:4},(_,k)=>paintSash(k))
  // B-25: short three-row upper lights, with blinds at different heights.
  const attic=Array.from({length:4},(_,k)=>paintSash(k,true))
  function sash(x,y,z,short=false){
    const phase=Math.abs(Math.sin(x*17+z*13+y*7)*10000)%1*.86+y*.018
    return (short?attic:panes)[phase<.24?0:phase<.49?1:phase<.79?2:3]
  }

  function paintBlind(rect,end,short){
    rect('#e4dfd4a3',12,13,106,end-13)
    for(let y=16;y<end;y+=short?6:4)rect('#403f3c59',12,y,106,1)
  }

  function paintSash(k,short){
    const map=paint(128,192,c=>{
      const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      const ivory='#eee7d9'
      rect('#69574b',0,0,128,192);rect(ivory,5,6,120,185)
      reflectedGlass(c,12,13,106,171,.86-k*.22,k===3?.2:.45+k*.19)
      if(k%2)paintBlind(rect,k===1?78:184,short)
      rect('#29262266',12,13,106,7)
      rect('#29262244',12,20,5,164)
      for(const x of [36,62,92])rect(ivory,x,13,x===62?6:2,171)
      for(const y of short?[69,126]:[39,67,100,128,156]){
        const h=y===67?7:2
        rect(ivory,12,y,106,h)
        rect('#19263066',12,y+h,106,2)
      }
    })
    map.anisotropy=4
    return new T.MeshStandardMaterial({map,roughness:.64})
  }

  const walls=[0xc9ae87,0xddd0bc,0x975e49,0xc28b5b,0xb5ab9c,0x864f3b,0xdac29c]
  const gable=new T.CylinderGeometry(1,1,1,3,1,false,P/2)
  gable.rotateZ(P/2)
  const house=createCanalHouse()
  buildCityBank()
  buildNyVestergade()
  buildDistantStreets()

  function buildCanal(){
    // Bake the slopes of a periodic height field once. Keep two random draws
    // per texel: the buildings along the bank continue the same sequence.
    const noise=paint(256,256,c=>{
      const im=c.createImageData(256,256)
      const h=new Float32Array(256*256),tmp=new Float32Array(h.length)
      for(let i=0;i<h.length;i++)h[i]=random()-random()
      // Transpose on each pass for a separable blur with wrapped neighbours.
      function blur(src,dst){
        for(let y=0;y<256;y++)for(let x=0;x<256;x++){
          const row=y*256
          dst[x*256+y]=(src[row+((x-2)&255)]+4*src[row+((x-1)&255)]+6*src[row+x]
            +4*src[row+((x+1)&255)]+src[row+((x+2)&255)])/16
        }
      }
      blur(h,tmp);blur(tmp,h)
      for(let i=0;i<h.length;i++){
        const row=i&0xff00
        im.data[i*4]=127.5+350*(h[row+((i-1)&255)]-h[row+((i+1)&255)])
        im.data[i*4+1]=127.5+350*(h[(i-256)&65535]-h[(i+256)&65535])
        im.data[i*4+3]=255
      }
      c.putImageData(im,0,0)
    })
    noise.flipY=false;noise.colorSpace=T.NoColorSpace;noise.wrapS=noise.wrapT=T.RepeatWrapping
    // Grazing pixels span many more ripples along the ray than across it.
    noise.anisotropy=4
    const boats=groups.flat()
    const canalLight=`varying vec3 world;
    uniform sampler2D ripples,skyMap;
    uniform vec3 sunDir;
    uniform float time;
    #ifdef MUSEUM_BEND
    uniform vec4 edges[QUAY_COUNT];
    uniform float limeZ[LIME_COUNT];
    #else
    varying vec2 banks;
    uniform vec4 axes[BOATS],hulls[BOATS];

    // Taper from the square transom to the raked forefoot. Distances are
    // in boat space, so neither the dark wet edge nor the shadow drifts.
    float hullGap(vec2 q,float len){
      float u=q.y/len;
      float beam=.94-.68*max(0.,-u-.31)-.47*max(0.,u-.15)-1.96*max(0.,u-.6);
      return max(abs(q.x)-beam,max(-.71*len-q.y,q.y-len+.44));
    }
    void boatLight(vec3 ray,inout vec3 reflection,inout float light,inout float skyLight){
      if(world.z<210. || world.x< -42. || world.x>49.)return;
      vec2 reach=ray.xz*min(4.,.62/max(.12,ray.y));
      float gap=5.,echo=0.;
      vec3 enamel=vec3(0.);
      for(int i=0;i<BOATS;i++){
        vec4 a=axes[i],h=hulls[i];
        vec2 d=world.xz-a.xy;
        if(abs(d.x)>6.)continue;
        mat2 local=mat2(a.w,a.z,-a.z,a.w);
        vec2 q=local*d;
        gap=min(gap,hullGap(q,h.x));
        // A short reflected ray samples the brighter, flared topsides.
        float hit=1.-smoothstep(-.22,.39,hullGap(q+local*reach,h.x));
        if(hit>echo){echo=hit;enamel=h.yzw;}
      }
      float wet=smoothstep(.02,.47,gap);
      light*=mix(.32,1.,smoothstep(-.12,1.18,gap));
      reflection=mix(reflection,enamel*(.055+.23*wet),echo*.86);
      skyLight*=1.-max(echo,1.-wet);
    }
    #endif
    // Keep façade and sky coverage together so the join blends light,
    // not the unrelated window coordinates of the two streets.
    vec4 frontageLight(float bank,float hit,float x,vec3 r,vec3 skyCol,bool west,bool city){
      float street=min(125.,hit);
      float h=street*r.y-1.9;
      float frontage=sin(floor(x/17.)*5.);
      float roof=(r.z>0.?18.+2.*frontage:11.)*smoothstep(4.,8.,abs(x));
      // Average unresolved window rows instead of flipping entire scanlines.
      vec2 grid=vec2(x*.34,h*.27);
      vec2 panes=mix(step(vec2(.55,.42),fract(grid)),vec2(.45,.58),
                     smoothstep(vec2(.25),vec2(1.),fwidth(grid)));
      float win=panes.x*panes.y;
      vec3 wall=r.z>0.?vec3(.21+.08*frontage,.15,.115):vec3(.37,.33,.28);
      if(west){
        vec3 plaster=mix(vec3(.24,.072,.045),vec3(.46,.395,.32),.5+.5*frontage);
        wall=city?plaster:vec3(.38,.315,.22);
        roof=city?20.+2.*frontage:12.;
      }
      wall=mix(wall,vec3(.055,.067,.078),win);
      wall=mix(wall,vec3(.075,.078,.08),smoothstep(roof-4.,roof-3.,h));
      // Fade the virtual wall where a ray runs parallel to the quay.
      float horizon=mix(roof,0.,smoothstep(85.,125.,hit));
      float openSky=smoothstep(horizon-.8,horizon+.8,h);
      vec3 refl=mix(wall,skyCol,openSky);
      float quay=bank*r.y;
      vec3 stone=vec3(.16,.15,.128)*(.32+.68*smoothstep(.15,1.35,quay));
      refl=mix(stone,refl,smoothstep(1.75,2.,quay));
      openSky*=smoothstep(1.75,2.,quay);
      return vec4(refl,openSky);
    }
    vec2 slope(vec2 uv){
      return texture2D(ripples,uv).rg-.5;
    }
    vec3 channelLight(){
      vec2 p=world.xz-vec2(0.,211.);
      // Wind along the canal, crossing wavelets and short capillary ripples.
      mat2 turn=mat2(.8,.6,-.6,.8);
      vec2 n=vec2(.24,.13)*slope(p*vec2(.064,.035)-time*vec2(.031,.002));
      n+=.21*(slope(turn*p*.145+time*vec2(.032,-.023))*turn);
      n+=vec2(.14,.09)*slope(p*vec2(.41,.26)-time*vec2(.074,.018));
      vec3 normal=normalize(vec3(n.x,1.,n.y));
      vec3 v=normalize(cameraPosition-world);
      vec3 r=reflect(-v,normal);
      vec2 uv=vec2(.755+atan(r.z,r.x)*.159155,.5+asin(clamp(r.y,0.,1.))*.31831);
      vec3 skyCol=textureLod(skyMap,uv,2.).rgb;

      // Intersect the quay and the recessed street fronts. The pale palace
      // stone faces darker plaster and slate across the channel.
      float dz=max(.001,abs(r.z));
      #ifdef MUSEUM_BEND
      vec2 limits=vec2(208.335,233.515);
      #else
      vec2 limits=banks;
      #endif
      float bank=(r.z>0.?limits.y-world.z:world.z-limits.x)/dz;
      float hit=bank+(r.z>0.?14.:10.)/dz;
      vec4 light=frontageLight(bank,hit,p.x+min(125.,hit)*r.x,r,skyCol,false,false);
      vec3 refl=light.rgb;
      float openSky=light.a;
      // Timber landing projects 1.47 m past the masonry on both runs.
      float apron=smoothstep(15.,17.,abs(p.x))*(1.-smoothstep(79.,81.,abs(p.x)));
      float timber=(limits.y-1.47-world.z)/dz;
      float tx=abs(p.x+timber*r.x);
      float fascia=step(16.,tx)*step(tx,80.)*step(0.,r.z)*step(0.,timber)
        *(1.-smoothstep(.48,.72,timber*r.y));
      refl=mix(refl,vec3(.058,.04,.027),fascia);
      openSky*=1.-fascia;

      // B-31/36: the three reflected arches interrupt the silver sky streaks.
      // Test the near face only, using the vault profile above the waterline.
      float edge=abs(p.x+.484)-7.95;
      float toward=-sign(p.x+.484)*r.x;
      float span=max(edge,0.)/max(.001,toward);
      if(toward>0. && span<bank){
        float z=world.z-218.395+span*r.z;
        float u=(z-8.34333*floor(z/8.34333+.5))/3.75;
        float arch=1.43-1.57*u*u;
        float y=span*r.y;
        vec3 face=mix(vec3(.021,.026,.026),vec3(.21,.19,.16),smoothstep(arch-.04,arch+.14,y));
        float above=smoothstep(2.87,3.06,y);
        refl=mix(face,refl,above);
        openSky*=above;
      }
      #ifdef MUSEUM_BEND
      // Clip the reflected ray to the actual bank segments. At the open
      // ends an escaping ray sees sky rather than an infinite quay.
      float nearest2=900.,westBank=500.,westHit=500.,side=0.,trees=500.;
      for(int i=0;i<QUAY_COUNT;i++){
        vec4 e=edges[i];
        vec2 delta=world.xz-e.xy;
        float len=length(e.zw);
        vec2 axis=e.zw/len;
        vec2 inward=vec2(axis.y,-axis.x);
        float along=dot(delta,axis);
        vec2 foot=delta-axis*clamp(along,0.,len);
        nearest2=min(nearest2,dot(foot,foot));
        float toward=-dot(r.xz,inward);
        float t=dot(delta,inward)/max(.001,toward);
        float station=along+t*dot(r.xz,axis);
        if(toward>.001 && t>=0. && t<westBank && station>=0. && station<=len){
          westBank=t;
          side=axis.y;
          westHit=t+(side>0.?16.:25.)/toward;
          trees=t+1.75/toward;
        }
      }
      float border=sqrt(nearest2);
      float along=world.z+min(125.,westHit)*r.z;
      // Match the transverse cut immediately west of Stormbroen.
      float bend=smoothstep(0.,3.,length(vec2(-109.057-world.x,max(0.,limits.x-world.z))));
      vec4 west=frontageLight(westBank,westHit,along,r,skyCol,true,side>0.);
      // The lime row sits in front of Nybrogade, not on the façade.
      if(side>0.){
        float z=world.z+trees*r.z;
        float gap=100.;
        for(int i=0;i<LIME_COUNT;i++)gap=min(gap,abs(z-limeZ[i]));
        float crown=length(vec2(gap,(trees*r.y-7.5)*.8));
        float leaves=1.-smoothstep(2.1,3.3,crown);
        west=mix(west,vec4(.042,.065,.028,0.),leaves);
      }
      refl=mix(refl,west.rgb,bend);
      openSky=mix(openSky,west.a,bend);
      float margin=mix(min(world.z-limits.x,limits.y-world.z),border-.275,bend);
      float shade=.34+.66*smoothstep(-.2,2.4,margin);
      // The three shallow Stormbroen openings follow the skew west face.
      float toDeck=(-107.353+.02607*(world.z-207.919)-world.x)/max(.001,r.x-.02607*r.z);
      float deckZ=world.z+toDeck*r.z-220.925;
      float u=(deckZ-8.3933*floor(deckZ/8.3933+.5))/3.61;
      float arch=1.5-1.08*u*u;
      float deckY=toDeck*r.y;
      float bridge=step(.001,r.x)*step(abs(deckZ),12.59)*step(toDeck,westBank)*bend;
      float cover=bridge*(1.-smoothstep(2.,2.2,deckY));
      vec3 stoneFace=mix(vec3(.021,.026,.026),vec3(.19,.168,.135),smoothstep(arch-.05,arch+.12,deckY));
      refl=mix(refl,stoneFace,cover);
      openSky*=1.-cover;
      float daylight=1.;
      #else
      float daylight=smoothstep(-1.5,.4,edge);
      refl=mix(vec3(.021,.026,.026),refl,daylight);
      float margin=min(world.z-limits.x,limits.y-world.z-1.47*apron);
      float shade=(.27+.73*smoothstep(-1.,3.,edge))*(.34+.66*smoothstep(-.2,2.4,margin));
      boatLight(r,refl,shade,openSky);
      #endif
      float fresnel=.12+.65*pow(1.-clamp(dot(v,normal),0.,1.),3.5);
      vec3 col=mix(vec3(.018,.044,.036),refl*vec3(.83,.91,.94),fresnel);
      col+=vec3(2.4,2.16,1.8)*pow(max(0.,dot(r,sunDir)),850.)*openSky*daylight;
      float dist=length(cameraPosition-world)*.0027;
      return mix(col*shade,vec3(.73,.74,.83),1.-exp(-dist*dist));
    }`
    const water=new T.ShaderMaterial({
      defines:{BOATS:boats.length},
      uniforms:{ripples:{value:noise},skyMap:{value:sky},time:{value:0},
        axes:{value:boats.map(b=>b.axis)},hulls:{value:boats.map(b=>b.hull)},
        sunDir:{value:sun.position.clone().sub(sun.target.position).normalize()}},
      vertexShader:`attribute vec2 shores;
    varying vec2 banks;
    varying vec3 world;
    void main(){
      banks=shores;
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader:`${canalLight}
    void main(){
      gl_FragColor=vec4(channelLight(),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
    })
    const canal=new T.Mesh(strip(canalSections),water)
    canal.position.y=-1.9
    // Both meshes use the same phase even if only one is in the frustum.
    let frame=-1
    water.onBeforeRender=museumWater.onBeforeRender=renderer=>{
      if(frame===renderer.info.render.frame)return
      frame=renderer.info.render.frame
      water.uniforms.time.value=performance.now()*.001
    }
    // Retain the chapel's physical shading exactly at the z=55 tie-in.
    // The west polygon is a rotated instance, not a world-space plane.
    museumWater.onBeforeCompile=shader=>{
      const {time,skyMap,ripples,sunDir}=water.uniforms
      Object.assign(shader.uniforms,{time,skyMap,ripples,sunDir})
      const edges=museumEdges()
      shader.uniforms.edges={value:edges}
      shader.uniforms.limeZ={value:nybroLimes}
      shader.vertexShader=`varying vec3 world;
        ${shader.vertexShader}`.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 canalPoint=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            canalPoint=instanceMatrix*canalPoint;
          #endif
          world=(modelMatrix*canalPoint).xyz;
        `)
      shader.fragmentShader=`#define MUSEUM_BEND
        #define QUAY_COUNT ${edges.length}
        #define LIME_COUNT ${nybroLimes.length}
        ${canalLight}
        ${shader.fragmentShader}`.replace('#include <fog_fragment>',`
          #include <fog_fragment>
          vec3 channel=channelLight();
          #ifdef TONE_MAPPING
            channel=toneMapping(channel);
          #endif
          gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(channel,1.)).rgb,
                               smoothstep(55.,67.,world.z));
        `)
    }
    batch.scene.add(canal)
  }

  function buildBanks(){
    // Existing island setts stop at z=198; extend them only where the
    // canal recedes. Both approaches carry raised finishes over y=0.
    const apron=canalSections.map(([x,z])=>[x,198,z])
    const land=[[-175,canalSections[0][2],359],...canalSections.map(([x,,z])=>[x,z,359])]
    const setts=surface('cobblestone_floor_01',1/4.5,1/4.5,0xe9e5e2)
    obj(strip(apron),setts,0,0,0,1,1,1)
    const paving=surface('cobblestone_floor_01',70,27,0xd2c4b8)
    obj(strip(land,(x,z)=>[.5+x/350,(359-z)/135]),paving,0,0,0,1,1,1)
    const quay=surface('granite_wall',64,1,0x928982)
    // B-43: coursed stone continues around the swept end and down to the
    // damp band. Unroll the bend from the tangent on the straight section.
    const bankSheet=dressedSheet(8,8,.28,'bank')
    const bankFace=dressedBox(bankSheet,0x988b78)
    const bankCurve=new T.MeshStandardMaterial({map:bankSheet,color:bankFace.color,roughness:.92})
    for(const s of [-1,1])buildBank(s,quay)
    return {bankFace,bankCurve}
  }

  function buildBank(s,quay){
    for(let i=1;i<canalSections.length;i++){
      const [x]=canalSections[i-1],[u]=canalSections[i]
      const a=shoreZ(x,s),b=shoreZ(u,s)
      courses.beam(quay,x,u,a+s*.24,b+s*.24,-1.22,2.4,.48,292)
      courses.beam(0x48433a,x,u,a,b,-1.82,.45,.12)
      courses.beam(trim,x,u,a+s*.17,b+s*.17,-.12,.23,.55)
    }
    // Stop at the abutments. Neither the posts nor the hanging
    // chains may continue across a deck or the timber landing.
    if(s<0)chainRun(-83.4,-16,s)
    chainRun(s<0?16:80,s<0?84.66:84.97,s)
    chainRun(s<0?97.32:97.63,176,s)
  }

  function chainRun(start,end,s){
    const edge=x=>shoreZ(x,s)+s*.35
    const n=Math.ceil((end-start)/4),step=(end-start)/n
    for(let i=0;i<=n;i++){
      const x=start+i*step
      cyl(iron,x,.37,edge(x),.084,.74,.06,8)
      cyl(iron,x,.74,edge(x),.092,.07,.092,8)
      if(i===n)continue
      for(const d of [-1,1]){
        const u=x+(2+d)*step/4,a=edge(u-step/4),b=edge(u+step/4)
        box(iron,u,.57,(a+b)/2,Math.hypot(step/2,b-a)+.04,.031,.031,-Math.atan2(b-a,step/2),0,d*.14)
      }
    }
  }

  function buildVaults(){
    // The skew deck bears on the land. The three equal arch bays span
    // only the channel; neither the springing nor the soffit follows the road.
    const plan=new T.Shape(footprint.map(([x,z])=>new T.Vector2(x,-z)))
    obj(new T.ExtrudeGeometry(plan,{depth:.221,bevelEnabled:false}),soot,0,-.224,0,1,1,1,0,-P/2)
    const arch=new T.Shape(),r=bay/2,opening=r-.42
    arch.moveTo(-r,-.14);arch.lineTo(r,-.14);arch.lineTo(r,-2.36)
    arch.lineTo(opening,-2.36)
    for(let i=0;i<=32;i++){
      const u=1-i/16
      arch.lineTo(opening*u,-.47-1.57*u*u)
    }
    arch.lineTo(-opening,-2.36);arch.lineTo(-r,-2.36);arch.closePath()
    for(const z of [mid-bay,mid,mid+bay]){
      const vault=new T.ExtrudeGeometry(arch,{depth:1,bevelEnabled:false})
      const p=vault.attributes.position
      for(let j=0;j<p.count;j++){
        const s=p.getZ(j)>0?1:-1
        p.setZ(j,edge(s,z-p.getX(j))-s*.26)
      }
      vault.computeVertexNormals()
      obj(vault,trim,0,0,z,1,1,1,P/2)
      for(let i=-10;i<=10;i++){
        const u=i/10.5,theta=Math.atan(3.14*u/opening),v=z+opening*u
        const a=edge(-1,v),b=edge(1,v)
        box(i===0?pale:i%2?sand:light,(a+b)/2,-.32-1.57*u*u,v,b-a-.25,i===0?.48:.35,
          (opening/10.5-.013)/Math.cos(theta),0,theta)
      }
    }
  }

  function paveBridge(){
    // World sections keep the crown on the surveyed way, even where the
    // two independent kerbs flare out by different amounts at a landing.
    const stations=[177.745,186.236,194.25,200.5,200.67,204.623,233.12,236.886]
    for(let i=0;i<=24;i++){
      const dz=4*Math.sin(i*P/48)
      stations.push(island+2-dz,city-2+dz)
    }
    stations.sort((a,b)=>a-b)
    const roadway=new T.PlaneGeometry(1,1,2,stations.length-1)
    const {position,uv}=roadway.attributes
    for(const [i,z] of stations.entries()){
      const x=crown(z)
      for(const s of [-1,0,1]){
        const j=i*3+1+s
        const u=s===0?x:roadEdge(s,z)
        position.setXY(j,u,-z)
        uv.setXY(j,(u-x)/8,(z-island)/2)
      }
    }
    obj(roadway,surface('cobblestone_floor_01',4,1,0xadc2d6),0,.012,0,1,1,1,0,-P/2)
    const pitch=(233.12-204.623)/110
    for(let i=0;i<110;i++){
      const z=204.623+(i+.5)*pitch
      for(const s of [-1,1])
        box(i%3?0x524f4c:0x484747,crown(z)+s*.079,.015,z,.147,.009,pitch-.013)
    }
  }

  // Marmorbroen. The light, veined stone is continuous across the open
  // lights and blind roundels. The rubbed coping is considerably darker.
  function buildBalustrades(){
    const railMap=geometry.tex('bridge_marble')
    const railStone=new T.MeshStandardMaterial({map:railMap,roughness:.88,vertexColors:true})
    const panelStone=new T.MeshStandardMaterial({map:railMap,color:0xebe8e3,roughness:.87})
    const lights=[false,true].map(curved=>{
      return [0,.37,.73].map(phase=>{
        const g=railLight(curved,phase,false)
        outdoorRoundLevels.set(g,{far:railLight(curved,phase,true),error:.015})
        return g
      })
    })
    let lightIndex=0
    function nextLight(curved){
      // Offset only the cutting plane of the veins, never the material colour.
      return lights[+curved][Math.floor(++lightIndex*.754877666*3)%3]
    }
    const rim=new T.TorusGeometry(1,.078,6,24)
    const disk=new T.CylinderGeometry(.56,.56,.11,32)
    const slab=surface('granite_tile',.5,.5,0xfff5e8)
    slab.color.multiplyScalar(1.7)
    slab.normalScale.set(.38,.38)
    // B-6: cool grey and warm pale flags, staggered across the walk.
    const flags=[slab,...[0xe0e0df,0xeaddca,0xf5f4ed].map(tint=>{
      const stone=slab.clone()
      stone.color.setHex(tint).multiplyScalar(1.7)
      return stone
    })]
    const cutStone=slab.clone()
    cutStone.color.setHex(0xffffff)
    cutStone.vertexColors=true
    const longRail=railCourses(run,14),turnRail=railCourses(P,3,true)
    for(const s of [-1,1])buildSide(s)

    function buildSide(s){
      const x=railX(s,mid),slope=(railX(s,city-2)-railX(s,island+2))/run
      const yaw=Math.atan(slope),scale=Math.hypot(1,slope)
      box(sand,x-s*.84,.012,mid,2.2,.044,run*scale,yaw)
      paveWalk(s,yaw)
      box(pale,x-s*1.95,.04,mid,.15,.082,run*scale,yaw)
      box(soot,x-s*2.11,.014,mid,.15,.013,run*scale,yaw)
      obj(longRail,railStone,x,0,mid,scale,1,1,P/2+yaw)
      ovals(x,mid,yaw,(bay-1.6)*scale)
      for(const end of [-1,1]){
        buildPier(s,end,yaw,scale)
        buildLanding(s,end)
      }
      gateRamp(s)
    }

    function gateRamp(s){
      // Drop from the pavilion flags to the fan at the outer kerb.
      // Cut the last course along the same circular arris as the fan.
      const rear=s<0?200.67:200.5,axis=s<0?-7.8:7.43
      for(let i=0;i<4;i++){
        const g=new T.BoxGeometry(1,1,1,12,1,1),p=g.attributes.position
        for(let j=0;j<p.count;j++){
          const x=axis+(i-1.5+p.getX(j))*.93
          const t=.5+p.getZ(j),z=rear+(rampEnd(s,x)-rear)*t
          p.setXYZ(j,x,p.getY(j)>0?.18-.1035*t:-.01,z)
        }
        g.computeVertexNormals()
        obj(g,flags[i],0,0,0,1,1,1)
      }
    }

    function paveWalk(s,yaw){
      // Five-course patches keep the original 55 courses and 129 stones.
      // Break the transverse joint inside each patch without sliver infills.
      let seed=s<0?237:641
      const draw=()=>((seed=seed*16807%2147483647)/2147483647)
      let z=island+2
      for(const [patch,count] of [5,5,5,5,5,5,5,5,5,4,6].entries()){
        const cuts=patch%3?[0,.56+.62*draw(),1.74]:[0,.38+.2*draw(),1.03+.25*draw(),1.74]
        for(let i=1;i<cuts.length;i++){
          const a=cuts[i-1],b=cuts[i]
          let start=z
          for(let row=1;row<=count;row++){
            const stop=z+row*run/55+(row===count?0:(draw()-.5)*.19)
            box(flags[Math.floor(draw()*4)],railX(s,(start+stop)/2)+s*((a+b)/2-1.92),.035,(start+stop)/2,b-a-.008,.083,stop-start-.008,yaw)
            start=stop
          }
        }
        z+=count*run/55
      }
    }

    function fanFlags(s,end){
      // Cut both lanes on the same 24 chords as the curb, with offset headers.
      const pieces=[]
      for(const [inner,outer,cuts] of [[2.21,3.006,[0,5,11,15,20,24]],[3.014,3.89,[0,3,7,10,14,17,21,24]]]){
        for(let i=1;i<cuts.length;i++){
          const first=cuts[i-1],last=cuts[i]
          const g=new T.BoxGeometry(1,.083,1,1,1,last-first),p=g.attributes.position
          const tint=flags[(i+(inner>3?2:0)+(s===end?1:0))%4].color
          const rgb=[]
          for(let j=0;j<p.count;j++){
            const u=.5-s*end*p.getZ(j),d=inner+(outer-inner)*(.5+p.getX(j))
            const t=(first+u*(last-first))*P/48+Math.sign(.5-u)*Number(u===0||u===1)*.004/d
            p.setX(j,-s*d*Math.cos(t))
            p.setZ(j,end*d*Math.sin(t))
            rgb.push(tint.r,tint.g,tint.b)
          }
          g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
          g.computeVertexNormals()
          pieces.push(g)
        }
      }
      obj(mergeGeometries(pieces),cutStone,landing(s,end).centre,.035,landing(s,end).turn,1,1,1)
    }

    // B-30: the upper step backs onto the landing, with a narrow joint
    // instead of a recessed strip of paving. Keep the two shallow
    // courses and landing lip at their measured model levels, rooted at grade.
    function apron(s,centre,width){
      const parts=[]
      for(const [back,front,top,radius,cuts] of [
        [225.89,226,.0815,.07,[7.74,9.12,10.36,11.55,12.88,14]],
        [226.006,226.49,.061,.24,[7.77,8.94,10.57,11.78,13.04,13.99]],
        [226.496,226.8,.038,.145,[7.77,9.36,10.82,12.08,13.17,13.99]]
      ]){
        for(let i=1;i<cuts.length;i++){
          const a=centre+s*((cuts[i-1]-7.74)*width/6.26+.007),b=centre+s*((cuts[i]-7.74)*width/6.26-.007)
          const r=i===1?radius:0
          const outline=new T.Shape()
          outline.moveTo(a,-back-.004)
          outline.lineTo(b,-back-.004)
          outline.lineTo(b,-front+.004)
          outline.lineTo(a+s*r,-front+.004)
          if(r)outline.quadraticCurveTo(a,-front+.004,a,-front+.004+r)
          outline.closePath()
          const g=new T.ExtrudeGeometry(outline,{depth:top-.004,bevelThickness:.004,
            bevelSize:.004,bevelSegments:3,curveSegments:6})
          const p=g.attributes.position,uv=g.attributes.uv,rgb=[]
          const tint=flags[(i+Math.round(top*100))%4].color
          for(let j=0;j<p.count;j++){
            const y=p.getZ(j),shade=y<top-.005?.48:y<top-.001?1.12:1
            rgb.push(tint.r*shade,tint.g*shade,tint.b*shade)
            uv.setXY(j,p.getX(j)*1.6+i,p.getY(j)*1.6+y)
          }
          g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
          parts.push(g)
        }
      }
      obj(mergeGeometries(parts),cutStone,0,0,city-224,1,1,1,0,-P/2)
    }
    function buildPier(s,end,yaw,scale){
      const z=mid+end*bay/2,x=railX(s,z)
      box(light,x,-.95,z,.98,2.01,1.18,yaw)
      box(trim,x+s*.38,-1.01,z,.34,2,1.3,yaw)
      box(sand,x+s*.38,-.05,z,.47,.21,1.41,yaw)
      box(light,x+s*.38,-1.65,z,.59,.16,1.57,yaw)
      portrait(s,z)
      panel(x,z,yaw,1.6)
      const gap=(run-bay)/2-.8,v=mid+end*(run-gap)/2
      ovals(railX(s,v),v,yaw,gap*scale)
    }

    function buildLanding(s,end){
      const {bank,turn,centre,outer,width}=landing(s,end),x=(centre+outer)/2
      bend(bankCurve,s,end,2.04,.75,-1.04,2.14)
      bend(trim,s,end,2.57,.79,-.116,.21)
      bend(bankCurve,s,end,2.04,.92,-1.65,.16)
      bend(sand,s,end,2.97,2.14,.012,.044)
      fanFlags(s,end)
      bend(pale,s,end,3.95,.15,.04,.082)
      bend(soot,s,end,4.11,.15,.014,.013)
      box(bankFace,x,-1.04,bank,width,2.14,.75)
      box(bankFace,x,-1.65,bank,width,.16,.92)
      const endRail=railCourses(width,Math.ceil(width/1.6),false,true)
      obj(endRail,railStone,x,0,bank,1,1,1,s<0?P:0)
      const turnStone=(g,t,y)=>obj(g,railStone,centre-s*2*Math.cos(t),y,turn+end*2*Math.sin(t),1,1,1,s*(P/2+end*t))
      turnStone(turnRail,P/4,0)
      for(let i=0;i<7;i++)turnStone(nextLight(true),(i+.5)*P/14,.625)
      ovals(x-s*.5,bank,P/2,width-1)
      panel(outer-s*.5,bank,P/2,1)
      box(sand,x,.012,bank+end*.97,width,.044,2.14)
      const n=Math.ceil(width/1.26)
      for(let i=0;i<n;i++)box(slab,centre+s*(i+.5)*width/n,.035,bank+end*1.05,width/n-.008,.083,1.68)
      if(end<0)box(slab,x,.04,bank-1.945,width,.083,.11)
      else apron(s,centre,width)
    }

    function portrait(s,z){
      const x=railX(s,z)+s*.58
      obj(disk,soot,x,-.89,z,1,1,1,0,0,P/2)
      obj(rim,light,x+s*.06,-.89,z,.56,.56,.56,P/2)
      obj(rim,sand,x+s*.07,-.89,z,.46,.46,.46,P/2)
      // Head, neck, drapery and a projecting profile facing the centre span.
      const dir=Math.sign(mid-z)
      orb(sand,x+s*.075,-.88,z,.079,.43,.43)
      orb(light,x+s*.15,-1.13,z,.096,.11,.29)
      orb(light,x+s*.16,-.98,z,.085,.16,.11)
      orb(pale,x+s*.17,-.79,z,.112,.205,.157)
      orb(light,x+s*.17,-.73,z-dir*.073,.12,.171,.144)
      orb(pale,x+s*.185,-.8,z+dir*.145,.072,.052,.059)
    }

    // A quarter-circle of constant section. The rail and curb are concentric,
    // so the flagstones fan directly into the two pedestrian passages.
    function bend(m,s,end,r,w,y,h){
      const g=new T.BoxGeometry(1,h,1,1,1,24),p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const t=(.5-s*end*p.getZ(i))*P/2,d=r+w*p.getX(i)
        if(m===bankCurve)g.attributes.uv.setXY(i,s*(7.74-d*(P/2-t)),y+p.getY(i))
        p.setX(i,-s*d*Math.cos(t))
        p.setZ(i,end*d*Math.sin(t))
      }
      g.computeVertexNormals()
      obj(g,m,landing(s,end).centre,y,landing(s,end).turn,1,1,1)
    }

    function panel(x,z,a,d){
      for(const [y,w,h] of [[.14,.79,.28],[.33,.68,.1],[.745,.58,.73],[1.15,.66,.08],[1.24,.78,.12]])
        box(panelStone,x,y,z,w,h,d+w-.58,a)
      for(const f of [-1,1]){
        const B=(m,u,y,v,w,h,l)=>box(m,x+f*u*Math.cos(a)+v*Math.sin(a),y,z-f*u*Math.sin(a)+v*Math.cos(a),w,h,l,a)
        B(soot,.303,.745,0,.027,.55,d-.093)
        B(panelStone,.315,.745,0,.024,.467,d-.181)
        for(const q of [-1,1]){
          B(panelStone,.326,.745+q*.272,0,.062,.047,d-.058)
          B(panelStone,.326,.745,q*(d/2-.052),.062,.502,.046)
        }
      }
    }

    function ovals(x,z,a,length){
      const n=Math.round(length/.46),pitch=length/n
      for(let i=0;i<n;i++){
        const v=(i+.5)*pitch-length/2
        obj(nextLight(false),railStone,x+v*Math.sin(a),.625,z+v*Math.cos(a),pitch/.46,1,1,P/2+a)
      }
    }
  }

  function placeBollards(){
    // Rising centre post retracted, flanking posts leave both shoulders clear.
    const axis=crown(186.236)
    cyl(iron,axis,.013,186.236,.235,.026)
    cyl(0xa6a198,axis,.027,186.236,.165,.006)
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=axis+s*(1.22+i*1.48),z=186.236
      cyl(iron,x,.018,z,.235,.036)
      cyl(0x696963,x,.49,z,.165,.93)
      cyl(0x973b32,x,.908,z,.168,.055)
      cyl(0xa6a198,x,.969,z,.167,.065,.143)
      block(x,z,.47,.47)
    }
    for(const [[a,b],[x,z]] of barriers){
      const d=Math.hypot(x-a,z-b),yaw=Math.atan2(x-a,z-b)
      box(bankFace,(a+x)/2,.54,(b+z)/2,.41,1.12,d,yaw)
      box(trim,(a+x)/2,1.13,(b+z)/2,.5,.12,d,yaw)
      block((a+x)/2,(b+z)/2,.5+Math.abs(x-a),d)
    }
  }

  // Canal houses. B-16: pale, hooded windows with high dark dormers.
  // B-31/35/39: Dannebrog crosses, finer panes, zinc cheeks and tiled slopes.
  function createCanalHouse(){
    // The canal layout consumes one draw per roof; keep paint grain independent.
    let grain=761
    const jitter=()=>((grain=grain*16807%2147483647)/2147483647)
    const wash=paint(256,256,c=>{
      c.fillStyle='#f9f8f6';c.fillRect(0,0,256,256)
      for(const size of [32,12,4]){
        for(let y=0;y<256;y+=size)for(let x=0;x<256;x+=size){
          c.fillStyle=jitter()<.5?'#74442109':'#ffffff41'
          c.fillRect(x,y,size,size)
        }
      }
    })
    const plaster=[0xe9b958,0xeee7db,0xb86a50,0xe0c5a5,0xc0b7a5,0xa84d38,0xe3ceab]
      .map(color=>new T.MeshStandardMaterial({map:wash,color,roughness:.96}))
    // The triangular roof prism unwraps each pitch into one third of U.
    const tiles=paint(256,512,c=>{
      for(let i=0;i<32;i++)for(let j=0;j<64;j++){
        const u=i*8,v=j*8,k=Math.floor(205+49*jitter())
        c.fillStyle=`rgb(${k},${k},${k})`;c.fillRect(u,v,8,8)
        c.fillStyle='#18141344';c.fillRect(u,v,8,1);c.fillRect(u,v,1,8)
      }
    })
    tiles.wrapS=T.RepeatWrapping;tiles.repeat.x=3;tiles.anisotropy=4
    const roofs=[0x57595f,0xae5940].map(color=>new T.MeshStandardMaterial({map:tiles,color}))
    function panel(draw){
      const map=paint(160,240,c=>{
        const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
        rect('#423b35',0,0,160,240)
        draw(c,rect)
        rect('#20191144',0,0,160,7);rect('#20191133',0,0,5,240)
      })
      map.anisotropy=4
      return new T.MeshStandardMaterial({map,roughness:.64})
    }
    // Diffuse sky at the transom, roofs reflected below and drawn curtains.
    const glass=Array.from({length:6},(_,k)=>panel((c,rect)=>{
      const ivory=k<4?'#faf4e5':'#e0d9c9'
      rect(ivory,4,4,152,232)
      reflectedGlass(c,12,12,136,216,k%2?.28:.64,k%2?.2:.71)
      // One soft neighbouring roof across both leaves, behind the crossbar.
      const ridge=96+k*9
      c.fillStyle='#30373b55';c.beginPath()
      c.moveTo(12,ridge+23);c.lineTo(48,ridge);c.lineTo(148,ridge+18)
      c.lineTo(148,228);c.lineTo(12,228);c.fill()
      paintCurtains(rect,k)
      function bar(x,y,w,h){
        rect('#16171a88',x+2,y+3,w+2,h+2);rect(ivory,x,y,w,h)
      }
      if(k>=2)bar(12,154,136,3)
      if(k>=4)for(const x of [42,115])bar(x,12,3,216)
      bar(75,10,10,220);bar(10,75,140,10)
      rect('#231e1a77',12,12,136,5);rect('#231e1a66',12,12,4,216)
    }))

    function paintCurtains(rect,k){
      if(k%2){
        for(const x of [12,148])for(let i=0;i<5;i++)
          rect(i%2?'#e7d8bd90':'#c3b9ab99',x+(x===12?i:-i-1)*5,84,5,144)
      }else if(k===2)rect('#eadfcc88',12,12,136,86)
    }

    const doors=['#345045','#714033','#374351'].map((color,k)=>panel((c,rect)=>{
      rect(color,6,6,148,229)
      rect('#131e22',12,11,136,49);rect('#64747a',15,15,130,41)
      for(let i=1;i<6;i++)rect(color,12+i*136/6-2,12,4,48)
      rect('#d3bc9066',7,64,146,3);rect('#191813',78,68,4,166)
      for(const x of [15,90]){
        for(const [y,h] of [[74,84],[170,51]]){
          rect('#211c19',x,y,55,h);rect('#ab987e',x+2,y+2,53,h-2)
          rect(color,x+3,y+3,49,h-7);rect('#ffffff24',x+6,y+6,43,3)
          if(k===2&&y===74)rect('#222d34',x+6,y+7,43,h-14)
        }
      }
      rect('#211912',84,136,7,23);rect('#d5b370',85,137,6,20);rect('#ffdb83',86,142,14,4)
      rect('#bd9c66',24,162,36,4);rect('#171815',4,230,152,7)
    }))
    // Shallow segmental zinc hoods project past the dormer cheeks.
    const profile=new T.Shape()
    profile.moveTo(-.5,0);profile.quadraticCurveTo(0,.18,.5,0)
    profile.lineTo(.5,.12);profile.quadraticCurveTo(0,.47,-.5,.12);profile.closePath()
    const hood=new T.ExtrudeGeometry(profile,{depth:1,curveSegments:5,bevelEnabled:false})
    return function house(x,z,w,h,m,n,corner=false){
      const type=walls.indexOf(m),wall=plaster[type],tile=random()<.36
      const near=z===frontage&&Math.abs(x)<80
      const floors=Math.round(h/3.65),step=h/floors,pitch=w/n
      const entry=[0,2,n-1,Math.floor(n/2),1,Math.floor(n/2),0][type]
      const opening=[1.43,1.56,1.54,1.61,1.45,1.63,1.51][type]
      const casing=[pale,chalk,pale,chalk,pale,pale,pale][type]
      const style=[4,0,4,2,4,0,4][type]
      const dormers=type===3?5:Math.floor(n/2)
      // Recess the close bays inside the original building line. At distance
      // a single backed plane suffices; the sill still catches the light.
      const inset=near?.18:0
      buildFrontage()
      buildDoorway()
      if(corner)buildGableWindows()
      for(let i=0;i<n;i++)buildBay(i,x+(i+.5)*pitch-w/2)

      function buildGableWindows(){
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          const u=z+1.5+3*i,y=(j+.58)*step
          const bright=Math.sin(13*u+7*y)<y/h-.5
          face(glass[style+Number(bright)],x-w/2-.04,y,u,1.48,j===3?1.76:2.27,-P/2)
          box(light,x-w/2-.1,y-(j===3?.92:1.18),u,.25,.11,1.73)
        }
      }

      function buildBay(i,b){
        if(near)buildPiers(i,b)
        buildWindows(b,i===entry)
        if(i<dormers)buildDormer(i)
        if(i===0||n===7&&i===n-1)buildChimney(b)
      }

      function buildFrontage(){
        const slate=near?type!==3:!tile
        box(wall,x,h/2,z+6+inset/2,w,h,12-inset)
        obj(gable,roofs[slate?0:1],x,h+1.5,z+6,w,3,7.27)
        for(const [y,t,d,k] of [[step+.12,.16,.17,casing],[h-.33,.11,.14,casing],
          [h-.12,.17,.22,casing],[h+.025,.12,.25,soot]])
          box(k,corner?x-.08:x,y,z+6,near&&!corner?w-.16:w,t,12+2*d)
      }

      function buildDoorway(){
        const doorX=x+(entry+.5)*pitch-w/2
        for(const s of [-1,1]){
          const edge=doorX+s*opening/2,span=w/2+s*(x-edge)
          // Fit the skirting against the recessed bays, stopping at the jamb.
          if(near){
            box(trim,edge+s*(span+.22)/2,.32,z-.0475,span-.22,.64,.095)
            box(casing,edge+s*.11,step*.46,z-.08,.22,step*.92,.16)
          }else{
            box(trim,edge+s*span/2,.32,z-.025,span,.64,.14)
            box(casing,edge+s*.11,step*.46,z-.076,.22,step*.92,.17)
          }
        }
        box(casing,doorX,step*.92,z-.093,opening+.68,.17,.26)
        face(doors[type%3],doorX,step*.46,z+inset-.04,opening,step*.92,P)
        if(near){
          // Narrow drainpipe at the party wall; dressed stone at the base.
          box(soot,x-w/2+.24,h/2,z-.085,.094,h,.10)
          box(trim,x-w/2+.24,.49,z-.1,.14,.98,.15)
        }
      }

      function buildPiers(i,b){
        const pier=pitch-opening
        box(wall,b-pitch/2+(i?0:pier/4),h/2,z+inset/2,i?pier:pier/2,h,inset)
        if(i===n-1)box(wall,x+w/2-pier/4,h/2,z+inset/2,pier/2,h,inset)
      }

      function windowHeight(j){
        if(j===floors-1)return step*.48
        return step*(j===1?.67:.61)
      }

      function buildWindows(b,aboveDoor){
        let last=aboveDoor?step*.92:0
        for(let j=aboveDoor?1:0;j<floors;j++){
          const attic=j===floors-1
          const height=windowHeight(j)
          const y=(j+(attic?.49:.56))*step,bottom=y-height/2
          if(near)box(wall,b,(bottom-.11+last)/2,z+inset/2,opening,bottom-.11-last,inset)
          last=y+height/2
          buildSash(b,y,height,bottom)
          if(near&&j===1){
            box(casing,b,last+.115,z-.09,opening+.36,.14,.25)
            box(trim,b,last+.036,z-.06,opening+.2,.055,.16)
          }
        }
        if(near)box(wall,b,(h+last)/2,z+inset/2,opening,h-last,inset)
      }

      function buildSash(b,y,height,bottom){
        // The upper floors catch more sky; keep one seeded draw per sash.
        const bright=jitter()<.21+.53*y/h
        face(glass[style+Number(bright)],b,y,z+inset-.04,opening,height,P)
        box(casing,b,bottom-.055,near?z-.015:z-.026,opening+.22,.11,near?.39:.37)
      }

      function buildDormer(i){
        const u=x+(i-(dormers-1)/2)*pitch*(type===3?1:2)
        const width=type===3&&i%2?1.39:1.75
        box(soot,u,h+1.28,z+1.83,width,1.8,2.52)
        face(glass[width>1.5?4:2],u,h+1.43,z+.53,width-.31,1.36,P)
        if(near||type===5)obj(hood,soot,u,h+2.07,z+.39,width+.22,1,3.04)
        else box(iron,u,h+2.21,z+1.88,width+.23,.15,2.97)
      }

      function buildChimney(b){
        box(wall,b,h+4.62,z+5.4,.91,2.54,.87)
        box(pale,b,h+5.75,z+5.4,1.09,.15,1.03)
        box(soot,b,h+5.92,z+5.4,1.16,.11,1.08)
      }
    }
  }

  // Frederiksholms Kanal, city bank. The flared flagstones end at z=226.04.
  // Keep the original cobbles visible through the apron, down to the asphalt.
  function buildCityBank(){
    paveStreets()
    // B-17: fine warm concrete interrupted by a single file of darker setts.
    const flag=surface('sandy_gravel',.56,.33,0xe6e9ed)
    flag.normalScale.setScalar(.18)
    const sett=surface('granite_tile',160,.25)
    sett.color.multiplyScalar(2.2)
    const curb=0xb3a99d,grit=0x817871
    const bracket=new T.TubeGeometry(new T.QuadraticBezierCurve3(
      new T.Vector3(0,.12,0),new T.Vector3(0,.88,0),new T.Vector3(0,.91,.42)),7,.044,6)
    const rail=new T.CylinderGeometry(1,1,1,10)
    const disk=new T.CircleGeometry(.318,36)
    const limits=[false,true].map(bus=>new T.MeshStandardMaterial({map:paint(128,128,c=>{
      c.fillStyle='#a22120';c.fillRect(0,0,128,128)
      c.fillStyle='#eeeae1';c.beginPath();c.arc(64,64,49,0,2*P);c.fill()
      c.fillStyle='#292826'
      if(bus){
        c.fillRect(28,50,73,25)
        for(let i=0;i<5;i++){c.fillStyle='#eeeae1';c.fillRect(32+14*i,53,10,9)}
        for(const x of [40,89]){c.fillStyle='#292826';c.beginPath();c.arc(x,78,6,0,2*P);c.fill()}
        c.translate(64,64);c.rotate(P/4);c.fillStyle='#a22120';c.fillRect(-53,-6,106,12)
      }else{
        c.font='bold 40px sans-serif';c.textAlign='center';c.fillText('25 t',64,79,85)
      }
    })}))
    const notice=new T.MeshStandardMaterial({map:paint(256,128,c=>{
      c.fillStyle='#322e2b';c.fillRect(0,0,256,128)
      c.strokeStyle=c.fillStyle='#ede1c5';c.lineWidth=3;c.strokeRect(5,5,246,118)
      c.textAlign='center';c.font='bold 23px serif';c.fillText('PRIVAT OMRÅDE',128,44)
      c.font='18px serif';c.fillText('Christiansborg Slot',128,88)
    })})
    moorBoats(obj,groups)
    const start=14
    for(const s of [-1,1]){
      buildApproach(s)
      buildTimberQuay(s)
      layPavements(s)
    }

    courses.finish()

    // Copenhagen double rows of concrete flags, separated by a narrow sett.
    function walk(x,z,length,a){
      const n=Math.ceil(length/1.26),step=length/n,dx=Math.cos(a),dz=-Math.sin(a)
      box(sett,x,.044,z,length,.08,.113,a)
      for(let i=0;i<n;i++)for(const r of [-.42,.42]){
        const u=(i+.5)*step-length/2
        box(flag,x+dx*u-dz*r,.045,z+dz*u+dx*r,step-.012,.084,.727,a)
      }
    }

    function buildApproach(s){
      const {centre}=landing(s,1)
      // B-4 and B-30: shallow nosings and round guard stones flanking the setts.
      cyl(trim,centre,.079,city+2.09,.32,.158,.32,16)
      cyl(light,centre,.462,city+2.09,.248,.646,.206,16)
      orb(light,centre,.782,city+2.09,.206,.109,.206)
      block(centre,city+2.09,.64,.64)
      for(const d of [-.39,.39])cyl(iron,centre-s*1.21+d,.52,city+2.48,.022,1.04)
      box(iron,centre-s*1.21,.79,city+2.5,.87,.45,.039)
      face(notice,centre-s*1.21,.79,city+2.522,.86,.44)
      block(centre-s*1.21,city+2.5,.84,.06)
      const x=centre-s*2.27,z=city+2.82,a=-s*.19
      cyl(soot,x,1.67,z,.043,3.34)
      for(const i of [0,1]){
        const y=3.24-.67*i
        obj(disk,limits[i],x,y,z+.065,1,1,1,a)
        obj(disk,trim,x,y,z+.064,1,1,1,P+a)
      }
      block(x,z,.1,.1)
    }

    function buildTimberQuay(s){
      // Split the timber and cap on the same station as the quay.
      const runs=s<0?[start,16.099,74.341,80]:[start,80]
      for(let i=1;i<runs.length;i++){
        const a=s*runs[i-1],b=s*runs[i],x=(a+b)/2
        const z=shoreZ(x,1),dz=shoreZ(b,1)-shoreZ(a,1)
        const angle=-Math.atan(dz/(b-a)),len=Math.hypot(b-a,dz)
        const beam=(mat,u,y,h,d,t)=>{
          const lo=Math.min(u,b),hi=Math.max(u,b)
          courses.beam(mat,lo,hi,shoreZ(lo,1)+t,shoreZ(hi,1)+t,y,h,d)
        }
        beam(trim,a,-.021,.31,.52,.26)
        obj(rail,iron,x,.91,z+.55,.048,len,.048,angle,0,P/2)
        crossWalk(Math.min(a,b),Math.max(a,b),u=>shoreZ(u,1)+1.71)
        const u=i===1?s*16:a
        beam(soot,u,-1.47,.28,1.39,-.69)
        beam(dark,u,-1.40,.28,.14,-1.4)
      }
      for(let u=start;u<=80;u+=2){
        const x=s*u,z=shoreZ(x,1)
        obj(bracket,iron,x,0,z+.13,1,1,1)
        obj(rail,iron,x,.91,z+.55,.078,.115,.078,0,0,P/2)
        if(u%4===0){
          cyl(soot,x,-1.43,pileZ(x),.118,1.37)
          cyl(trim,x,-.74,pileZ(x),.14,.08)
        }
      }
    }

    // Keep the flag ends on the transverse cuts even through the
    // oblique return to Stormgade. The first flag meets the bridge at 14.
    function crossWalk(a,b,axis,west=false){
      const n=Math.ceil(Math.hypot(b-a,axis(b)-axis(a))/1.26),step=(b-a)/n
      courses.beam(sett,a,b,axis(a),axis(b),.044,.08,.113)
      for(let i=0;i<n;i++)for(const r of [-.42,.42]){
        const x=a+i*step+.006,u=x+step-.012
        if(west&&r>0&&axis(x)+r+.364>frontage-.32)continue
        courses.beam(flag,x,u,axis(x)+r,axis(u)+r,.045,.084,.727)
      }
    }

    function layPavements(s){
      const road=s<0?crossStreet.slice(0,2):crossStreet.slice(2)
      for(let i=1;i<road.length;i++){
        const [x,a]=road[i-1],[u,b]=road[i]
        courses.beam(curb,x,u,a-3.295,b-3.295,.047,.094,.19)
        courses.beam(grit,x,u,a-3.105,b-3.105,.012,.016,.19)
      }
      // Ny Vestergade is slightly offset from the axial cobble band.
      const edge=1.8+s*3.3,span=14-s*edge
      const [[a,z],[b,v]]=road
      courses.beam(curb,a,b,z+3.3,v+3.3,.055,.11,.2)
      // Taper the outer flag band against the fixed museum frontage.
      crossWalk(a,b,x=>z+4.42+(x-a)*(v-z)/(b-a),s<0)
      walk(edge+s*span/2,street+4.42,span,0)
      box(curb,edge+s*span/2,.055,street+3.3,span,.11,.2)
      walk(edge+s*1.12,(315+street+5.2)/2,315-street-5.2,P/2)
      box(curb,edge+s*.10,.055,(315+street+3.4)/2,.20,.11,315-street-3.4)
    }
  }

  function paveStreets(){
    const saved=state
    const map=paint(256,256,c=>{
      const scan=c.createImageData(256,256)
      for(let i=0;i<scan.data.length;i+=4){
        const v=114+(random()+random()-1)*39
        scan.data.set([v+3,v+1,v,255],i)
      }
      c.putImageData(scan,0,0)
    })
    state=saved
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(34,1.4)
    const g=strip(crossStreet.map(([x,z])=>[x,z-3.2,z+3.2]),(x,z,near)=>[(x+80)/165.08,near?1:0])
    obj(g,roadSurface(map,165.08,6.4,.96),0,.008,0,1,1,1)
    const length=315-street-3.2
    face(roadSurface(map,length,6.6,.96),1.8,.008,315-length/2,length,6.6,P/2,-P/2)
  }

  // Register the map locally at the quay. Ny Vestergade fits between x=-5 and +8;
  // the canal facade is about fourteen metres inland. Heights estimated from B-29.
  function buildNyVestergade(){
    const fanlight=new T.MeshStandardMaterial({map:paint(128,40,c=>{
      c.fillStyle='#eee7d9';c.fillRect(0,0,128,40)
      reflectedGlass(c,4,4,120,32,.82,.55)
      c.fillStyle='#eee7d9'
      for(let x=22;x<124;x+=20)c.fillRect(x,4,4,32)
    })})
    const brick=0xb29672,stonework=0x897562,slates=0x484548,cream=0xe0d4c1
    const front=frontage
    // A shared hipped roof, ridge along local X. Split vertices for crisp hips.
    const hip=new T.BufferGeometry()
    const a=[-.5,0,-.5],b=[.5,0,-.5],c=[.5,0,.5],d=[-.5,0,.5]
    const l=[-.36,1,0],r=[.36,1,0]
    hip.setAttribute('position',new T.Float32BufferAttribute(
      [a,l,b,b,l,r,b,r,c,c,r,d,d,r,l,d,l,a].flat(),3))
    hip.computeVertexNormals()
    buildPrinsensPalae()
    buildGallery()
    buildMuseumCartouche()
    buildCorner()
    for(const side of [-1,1])buildSideStreet(side)

    function wing(x,z,w,d){
      const long=d>w
      box(brick,x,6.6,z,w,13.2,d)
      for(const [y,h,over,m] of [[.42,.84,.18,trim],[2.65,3.7,.04,stonework],
        [4.57,.22,.33,light],[12.88,.18,.32,soot],[13.17,.42,.58,pale]])
        box(m,x,y,z,w+over,h,d+over)
      obj(hip,slates,x,13.36,z,Math.max(w,d)+.64,4.62,Math.min(w,d)+.64,long?P/2:0)
    }
    // Returns facing Ny Vestergade and the inner court share the three-storey rhythm.
    function bays(x,z,n,pitch,yaw=0){
      const dx=Math.cos(yaw),dz=Math.sin(yaw)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*pitch,X=x+dx*u,Z=z-dz*u
        for(const [y,h] of [[2.55,2.54],[7.28,3.07],[11.28,1.71]]){
          box(y<4?light:0xa38866,X-dz*.064,y,Z-dx*.064,1.93,h+.32,.17,yaw)
          face(sash(X,y,Z,y>10),X-dz*.16,y,Z-dx*.16,1.53,h,P+yaw)
          box(pale,X-dz*.18,y-h/2-.063,Z-dx*.18,1.84,.13,.29,yaw)
        }
        if(i%3===1 && !(yaw===0 && n>3 && Math.abs(u)<5)){
          box(slates,X+dz*1.52,14.08,Z+dx*1.52,1.63,1.68,2.1,yaw)
          face(sash(X,14,Z,true),X+dz*.46,14.13,Z+dx*.46,1.1,1.34,P+yaw)
          box(iron,X+dz*1.45,14.96,Z+dx*1.45,1.9,.15,2.32,yaw)
        }
      }
    }

    function buildPrinsensPalae(){
      // Prinsens Palæ: three-bay corner, low gallery and a recessed corps de logis.
      wing(-10,front+18.5,10,37)
      wing(-65.5,front+5.5,29,11)
      wing(-56,front+24,10,26)
      wing(-33,front+32.5,36,11)
      bays(-10,front,3,2.83)
      bays(-5,front+18.5,13,2.78,-P/2)
      bays(-15,front+17,7,2.78,P/2)
      bays(-51,front+19,5,2.8,-P/2)
      bays(-65.5,front,9,3.06)
      bays(-33,front+27,13,2.67)
      for(const x of [-10,-56])for(const z of [front+10,front+25]){
        box(brick,x,17.65,z,.96,2.99,.9)
        box(soot,x,19.1,z,1.2,.22,1.16)
      }
      const pediment=new T.Shape()
      pediment.moveTo(-5,0);pediment.lineTo(0,2.45);pediment.lineTo(5,0);pediment.closePath()
      const tympanum=new T.ExtrudeGeometry(pediment,{depth:3.1,bevelEnabled:false})
      for(const [x,z] of [[-33,front+27],[-65.5,front]]){
        obj(tympanum,brick,x,13.28,z-.48,1,1,1)
        box(cream,x,13.28,z-.34,10.36,.34,.57)
        for(const s of [-1,1])box(pale,x+s*2.52,14.51,z-.47,5.74,.22,.32,0,0,-s*.456)
        orb(trim,x,14.22,z-.49,.74,.74,.12)
      }
    }

    function buildGallery(){
      box(stonework,-33,2.26,front+3.5,36,4.52,7)
      box(green,-33,4.61,front+3.5,36,.19,7.3)
      for(const [y,h,w,m] of [[.42,.84,.24,trim],[4.4,.28,.46,light],[5.01,.94,.33,soot],[5.52,.16,.53,light]])
        box(m,-33,y,front-.05,36,h,w)
      const archTop=new T.TorusGeometry(1,.079,6,16,P)
      for(let i=-6;i<=6;i++){
        const x=-33+i*2.71
        if(i){
          face(sash(x,2.35,front),x,2.35,front-.03,1.56,2.41,P)
          box(light,x,1.11,front-.08,1.85,.17,.28)
          obj(archTop,pale,x,3.54,front-.095,.87,.32,1)
        }
        for(const u of [-.9,0,.9])box(dark,x+u,5,front-.232,.26,.68,.054)
        if(i%2===0&&i!==0){
          box(trim,x,5.73,front,.55,.31,.58)
          orb(soot,x,6.15,front,.26,.43,.26)
          orb(soot,x,6.67,front,.155,.19,.155)
        }
      }
      box(iron,-33,1.75,front-.15,2.98,3.5,.33)
      orb(iron,-33,3.46,front-.16,1.49,.62,.17)
      obj(archTop,pale,-33,3.43,front-.32,1.58,.78,1)
      for(const s of [-1,1]){
        box(light,-33+s*1.59,1.71,front-.24,.26,3.42,.4)
        for(const y of [.96,2.55])box(dark,-33+s*.73,y,front-.33,1.22,1.32,.08)
      }
    }

    function buildMuseumCartouche(){
      // B-25: gold lettering and dark crowning cartouche over the canal entrance.
      const name=new T.MeshStandardMaterial({map:paint(512,96,c=>{
        c.fillStyle='#665c55';c.fillRect(0,0,512,96)
        c.fillStyle='#e6c084';c.font='42px serif';c.textAlign='center'
        c.fillText('NATIONALMUSEET',256,65,461)
      })})
      face(name,-33,5.01,front-.28,4.6,.84,P)
      orb(dark,-33,6.34,front,.74,.93,.29)
      orb(soot,-33,6.35,front-.17,.55,.7,.27)
      for(const s of [-1,1]){
        orb(soot,-33+s*1.05,6.02,front,.59,.56,.21)
        orb(soot,-33+s*.98,6.7,front,.19,.24,.17)
      }
      cyl(green,-33,7.4,front,.23,.39,.45,10)
      orb(gold,-33,7.69,front,.1,.13,.1)
    }

    function buildCorner(){
      // Opposite corner: wrap the canal house's bands and windows onto the street gable.
      house(16,front,16,14.6,walls[1],5,true)
    }

    // Recessed doors, belt courses and pitched roofs carry the side streets to
    // the existing cross row at z=315, with no sealed-off end at the first return.
    function buildSideStreet(side){
      const edge=side<0?-5:8,count=side<0?3:5,start=front+(side<0?37:12)
      const width=(315-start)/count
      for(let j=0;j<count;j++){
        const z=start+width*(j+.5),x=edge+side*6
        const h=side<0?14.4:[15.1,12.9,16.3,14,13.2][j]
        buildStreetHouse(j,z,x,h)
      }

      function buildStreetHouse(j,z,x,h){
        box(side<0?brick:walls[(j+3)%7],x,h/2,z,12,h,width)
        obj(gable,side<0?slates:j%2?0x794739:0x45454a,x,h+1.5,z,width,3,7.27,P/2)
        for(const [y,t,m] of [[.35,.7,trim],[3.91,.22,light],[h,.37,pale]])
          box(m,x,y,z,12.42,t,width-.12)
        for(let i=-2;i<=2;i++)buildStreetBay(side,edge,h,z+i*width/5,i)
      }
    }

    function buildStreetBay(side,edge,h,u,i){
      for(let k=0;k<4;k++){
        const y=(k+.58)*h/4
        if(i===0&&k===0){
          box(dark,edge-side*.07,1.63,u,.23,3.26,2.07)
          face(fanlight,edge-side*.19,2.84,u,1.86,.56,-side*P/2)
        }else{
          face(sash(edge,y,u),edge-side*.05,y,u,1.42,k===3?1.64:2.09,-side*P/2)
          box(light,edge-side*.12,y-(k===3?.88:1.11),u,.27,.12,1.68)
        }
      }
    }
  }

  function buildDistantStreets(){
    // End the foreground at the mapped cross streets.
    house(33,frontage,18,14.4,walls[2],6)
    house(52.5,frontage,21,15.2,walls[3],7)
    house(71.5,frontage,17,13.7,walls[4],6)
    // The west bridge continues directly into Stormgade.
    const saved=state
    house(-83,248,6,15,walls[4],2)
    state=saved
    for(const [s,rowZ] of [[-1,248],[1,frontage]]){
      let edge=90
      for(let i=0;edge<163;i++){
        const n=5+Math.floor(random()*3),w=n*3
        const h=12+random()*5
        // Keep the remaining east lots on their original roof seed.
        if(s<0&&edge<131)random()
        else {
          // Trim the east corner after subdivision to preserve roof seeds.
          const cut=Math.max(0,98-edge)
          house(s*(edge+(w+cut)/2),rowZ,w-cut,h,walls[(i+2)%7],n-Math.round(cut/3))
        }
        edge+=w
      }
    }
    for(let i=-8;i<=8;i++)house(i*19,315,19,12+random()*9,walls[(i+8)%7],6)
    // Tøjhusgade 02 and the view through the arcade show low roofs,
    // not a tower centred on the street axis.
  }
}

function buildOuterCity(paint,out){
  // Schematic city beyond the map. One opaque, fogged draw, baked face tones,
  // no shadow pass. Keep this sampler independent of the street and boat seeds.
  let state=16341
  const rnd=()=> (state=state*16807%2147483647)/2147483647
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const roofs=[0x8e5140,0x985e49,0x5c595a,0x484951,0x655b57,0x62847e,0x975141]
  const map=paint(512,1792,citySheet)
  map.anisotropy=4
  map.wrapS=T.RepeatWrapping
  const pos=[],rgb=[],uv=[],indices=[],tint=new T.Color()
  const blankUV=[.025,.025],roofUV=[.058,.14]
  const wallUV=washes.map((_,k)=>[1-(k*256+254)/1792,1-(k*256+2)/1792])
  buildSkirt()
  buildDistricts()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const outerCity=new T.Mesh(geo,new T.MeshBasicMaterial({map,vertexColors:true}))
  out.add(outerCity)

  // Counterclockwise quad or triangle, from the sill/eave upwards.
  function panel(a,b,c,d,color,light=1,repeat=0,roof=false){
    const i=pos.length/3
    const facade=repeat&&!roof
    tint.setHex(facade?0xffffff:color).multiplyScalar(light)
    const [v0,v1]=panelUV(color,repeat,roof)
    // Shift by whole bays so party walls never bisect an opening. Keep the
    // half-rate dormers at the same phase as the windows below them.
    const start=repeat?((Math.round(a[0])+Math.round(a[2]))&3)/4:0
    repeat*=.5
    pos.push(...a,...b,...c)
    uv.push(start,v0,start+repeat,v0,start+repeat,v1)
    indices.push(i,i+1,i+2)
    if(d){
      pos.push(...d);uv.push(start,v1);indices.push(i,i+2,i+3)
    }
    shadePanel(d?4:3,repeat,roof)
  }

  function panelUV(color,repeat,roof){
    if(!repeat)return blankUV
    return roof?roofUV:wallUV[washes.indexOf(color)]
  }

  function shadePanel(count,repeat,roof){
    for(let k=0;k<count;k++){
      const shade=repeat&&!roof&&k<2 ? .58 : 1
      rgb.push(tint.r*shade,tint.g*shade,tint.b*shade)
    }
  }

  function flat(x0,x1,z0,z1,color,y=0){
    panel([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],color)
  }

  function buildSkirt(){
    const paving=0x908478,bank=0x625e58
    // The waterfront owns x=-210..460, z=-450..55. Continue its two
    // harbour cuts without a sill, then meet the existing southern canal.
    flat(-1500,1500,-1500,-500,paving)
    reach(-500,276,376,-450,275,386,-1500)
    buildQuay(276,-500,376,-500,bank)
    flat(-1500,-210,-450,55,paving)
    flat(460,1500,-450,55,paving)
    flat(-1500,-195,55,198,paving)
    flat(-1500,-175,198,359,paving)
    reach(55,367,456,96,267,335,175)
    flat(175,267,96,198,paving)
    flat(335,1500,96,359,paving)
    flat(-1500,1500,359,1500,paving)
    buildQuay(267,outerIsland.at(-1)[1],267,96,bank)
    buildQuay(335,96,335,outerShore.at(-1)[1],bank)
    extend(outerIsland,198)
    extend(outerShore,359)

    function extend(path,back){
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[u,v]=path[i]
        if(back<z){
          panel([x,0,back],[x,0,z],[u,0,v],[u,0,back],paving)
          buildQuay(x,z,u,v,bank)
        }else{
          panel([x,0,z],[x,0,back],[u,0,back],[u,0,v],paving)
          buildQuay(u,v,x,z,bank)
        }
      }
    }

    // layWaterfront fills the recessed channel between these edges.
    function reach(z,a,b,v,c,d,west){
      panel([west,0,z],[west,0,v],[c,0,v],[a,0,z],paving)
      panel([b,0,z],[d,0,v],[1500,0,v],[1500,0,z],paving)
      buildQuay(c,v,a,z,bank)
      buildQuay(b,z,d,v,bank)
    }

    // Southern crossing: solid fascia and soffit, with short ramps down
    // to the street rather than an elevated asphalt sheet above the banks.
    const road=0x696566
    flat(267,335,96,106,road,.07)
    panel([267,-.8,96],[335,-.8,96],[335,-.8,106],[267,-.8,106],bank)
    for(const z of [96,106]){
      const [x,u]=z===96?[335,267]:[267,335]
      panel([x,-.8,z],[u,-.8,z],[u,.07,z],[x,.07,z],bank)
    }
    for(const [x,u] of [[264,267],[344,335]]){
      const [z,v]=x<u?[96,106]:[106,96]
      panel([x,0,z],[x,0,v],[u,.07,v],[u,.07,z],road)
      panel([x,0,z],[u,.07,z],[u,0,z],null,road)
      panel([x,0,v],[u,0,v],[u,.07,v],null,road)
    }
  }

  function buildQuay(x,z,u,v,bank){
    panel([x,-1.9,z],[u,-1.9,v],[u,0,v],[x,0,z],bank)
  }

  // Perimeter blocks: two long rows and shorter courtyard returns. A little
  // shear keeps the side streets oblique; frontages follow the quays.
  function block(x0,x1,z0,z1,lantern,fit={}){
    const w=x1-x0,d=z1-z0,lean=(rnd()-.5)*8,depth=11+rnd()*3
    // Fit the seeded lots to the banks after subdivision. The source
    // dimensions still decide row direction, bay counts and chimney draws.
    const at=(x,y,z)=>{
      const {shift=0,width=w,reach=0}=fit
      const u=x0+shift+x*(width/w)+lean*(z/d-.5)
      const v=z0+z+reach*z/d
      return [u,y,v+frontageShift(u,z/d)]
    }

    // Rådhusstræde bends beyond Magstræde. Move the two facing
    // building lines together, tapering back to the next cross streets.
    function frontageShift(x,t){
      // Set back the row behind Børsen without regenerating its lots.
      if(x0===186&&z0===-128)return 48*(1-t)
      if(x0> -175)return 0
      if(z1===186)return (40+bend(x))*t
      if(z0===237)return bend(x)*(1-t)
      return 0
    }
    const long=d>w
    const cutX=long?depth:0,cutZ=long?0:depth
    row(cutX,0,1,0,w-2*cutX)
    row(cutX,d-depth,1,0,w-2*cutX)
    row(depth,cutZ,0,1,d-2*cutZ)
    row(w,cutZ,0,1,d-2*cutZ)
    // Recessed courts sit in the shade of their ranges.
    const yard=depth-.1
    panel(at(yard,.1,yard),at(yard,.1,d-yard),at(w-yard,.1,d-yard),
          at(w-yard,.1,yard),rnd()<.3?0x626955:0x736962)
    if(w>75 && d>75 && rnd()<.65)row(depth,(d-depth)*.5,1,0,w-2*depth)
    if(lantern)buildLantern()

    function facesSquare(x,z,dz){
      return x0===186&&z0<0&&(dz?x===depth:z===d-depth)
    }

    function row(x,z,dx,dz,length){
      const exposed=facesSquare(x,z,dz)
      const count=Math.max(1,Math.round(length/(17+rnd()*11)))
      const p=(u,y,v)=>at(x+dx*u-dz*v,y,z+dz*u+dx*v)
      let l=0
      for(let i=0;i<count;i++){
        const r=i===count-1?length:length*(i+1)/count+(rnd()-.5)*5
        const h=12+6*rnd(),rise=3.7+2*rnd(),tile=pick(roofs),wall=pick(washes)
        const bays=Math.max(1,Math.round((r-l)/3.3))/4
        const a=p(l,h,depth),b=p(r,h,depth),c=p(r,h,0),e=p(l,h,0)
        const f=p(l+(i?0:4),h+rise,depth/2),g=p(r-(i<count-1?0:4),h+rise,depth/2)
        panel(p(l,0,depth),p(r,0,depth),b,a,wall,.9,bays)
        panel(p(r,0,0),p(l,0,0),e,c,wall,.54,bays)
        panel(a,b,g,f,tile,1.31,bays,true)
        panel(c,e,f,g,tile,.69,bays,true)
        panel(p(l,0,0),p(l,0,depth),a,e,wall,.64,1)
        panel(p(r,0,depth),p(r,0,0),c,b,wall,.64,1)
        panel(e,a,f,null,i?wall:tile,.76)
        panel(b,c,g,null,i<count-1?wall:tile,.84)
        if(exposed)streetRelief(panel,p,l,r,h,depth,bays*4)
        buildChimney(p,l+(r-l)*.4,h+rise,wall)
        l=r
      }
    }

    function buildChimney(p,u,ridge,wall){
      if(rnd()>=.48 || Math.abs(x0)>=420 || Math.abs(z0)>=400)return
      const chimney=y=>[[1,-1],[-1,-1],[-1,1],[1,1]].map(([j,k])=>p(u+j*.8,y,depth/2+k*.65))
      const base=chimney(ridge-1.6),cap=chimney(ridge+1.6)
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        panel(base[k],base[j],cap[j],cap[k],wall,k<2 ? .52 : .83)
      }
      panel(cap[0],cap[1],cap[2],cap[3],0x453e3b)
    }

    function buildLantern(){
      // Occasional stepped copper lanterns interrupt the low ridge line.
      const ring=(y,r)=>[[1,-1],[-1,-1],[-1,1],[1,1]].map(([i,j])=>at(w*.56+i*r,y,depth*.5+j*r))
      let base=ring(12,4)
      for(const [y,r,m] of [[25,4,0x956551],[29,2.4,0x548076],[32,2.4,0x39464a],
                          [33,2.8,0x6d9585],[lantern,.12,0x467268]]){
        const top=ring(y,r)
        for(let i=0;i<4;i++){
          const j=(i+1)%4
          panel(base[i],base[j],top[j],top[i],m,[.64,1,.95,.58][i])
        }
        base=top
      }
    }
  }

  function bend(x){
    return Math.min(0,x+176)*.14
  }

  function buildDistricts(){
    // Break the quay line at the canal mouths and through streets.
    for(const [a,b] of [[-487,-392],[-379,-301],[-288,-216],
                         [186,255],[348,430],[444,531],[545,647]]){
      quayBlocks(a,b)
    }
    for(const [a,b] of [[-370,-255],[-241,-156],[-144,-54],[-43,28],[41,127],
                         [139,238],[250,339],[351,443],[457,562]]){
      // The city bank cuts diagonally across the Nationalbank block.
      // Resume both northern ranks at the ministry beyond the harbour,
      // leaving a through street along the far side of the bridge.
      if(a>=250){
        block(a+170,b+170,-464,-365)
        // Close the long view up the channel beyond its northern cut.
        if(a===250)block(286,375,-615,-516,0,{width:180})
        else block(a+170,b+170,-576,-477)
      }else{
        if(a===139)block(a,b,-408,-309,49,{reach:-28,width:61})
        else block(a,b,-408,-309)
        block(a,b,-520,-421)
      }
      block(a,b,371,453)
    }
    // Keep the rear corner clear of the relocated Nybrogade houses.
    // Fit after subdivision to preserve the seeded lots.
    block(-211,-182,114,186,0,{width:17.5})
    const edge=(x,s)=>[x,.012,232.2+bend(x)+Math.max(0,x+176)*10.971/37+s*3.2]
    for(const [a,b] of [[-487,-176],[-176,-139]])
      panel(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),0x696566)

    function quayBlocks(a,b){
      const cross=-54+46*rnd()
      // Christianshavn lies beyond x=456 until the southern crossing.
      // Keep the first corner south of the Knippelsbro exit.
      const east=a>=348?120:0
      // Lerches Gård / Stormske Gård behind the diagonal exchange.
      if(a===186)block(a,b,-166,-61,0,{reach:-31})
      else block(a,b,-285,-180,0,{reach:42,shift:east})
      // Leave Gammel Strand its own street along the western canal.
      block(a,b,-128,cross,a===348?46:0,{shift:east,width:a===-288?63:b-a})
      block(a,b,cross+12,88,a===-288?41:0,{shift:east})
      block(a,b,114,186)
      block(a,b,237,341)
    }
  }
}

// Sweep in local metres. Even the reveals follow the two-metre radius
// on the returns, so the two faces meet at radial joints without gaps.
function railMesh(curved){
  const pos=[],uv=[],rgb=[],idx=[]
  function point(x,y,z,u,v,k){
    if(curved){
      const a=x/2,r=2-z
      x=r*Math.sin(a);z=2-r*Math.cos(a)
    }
    pos.push(x,y,z);uv.push(u,v);rgb.push(k,k,k)
    return pos.length/3-1
  }
  function strip(a,b,flip){
    for(let i=1;i<a.length;i++){
      const l=a[i-1],r=a[i],p=b[i-1],q=b[i]
      if(flip)idx.push(l,p,r,r,p,q)
      else idx.push(l,r,p,r,q,p)
    }
  }
  function finish(){return texturedTriangles(pos,uv,idx,rgb)}
  return {point,strip,idx,finish}
}

// One quadrant of the pierced light, reflected to both faces. The small
// cup between lights is blind; only the tall, round-ended throat goes through.
function railLight(curved,phase,far){
  const {point,strip,idx,finish}=railMesh(curved),vertices=new Map()
  const n=far?3:5,m=far?1:2
  const samples=(count,f)=>Array.from({length:count+1},(_,i)=>f(i/count))
  for(const sx of [-1,1])for(const sy of [-1,1])for(const face of [-1,1])
    carveQuadrant(sx,sy,face)
  return finish()

  function carveQuadrant(sx,sy,face){
    const flip=sx*sy*face<0
    function cut(x,y,z,k){
      x*=sx*(curved?P/(7*.46):1);y*=sy;z*=face
      const key=[x,y,z].join()
      if(!vertices.has(key))
        vertices.set(key,point(x,y,z,phase+x+.62*z,.7*phase+y+.84*z,k*(1-.23*Math.pow(Math.abs(y)*3,6))))
      return vertices.get(key)
    }
    // Arch, short straight jamb and return into the stone.
    const arch=(r,h,lift,z,k)=>samples(n,t=>{
      if(t===1)return cut(r,.112+lift,z,k)
      const a=t*P/2,b=Math.sin(a)
      return cut(r*b,.112+h*Math.cos(a)+lift*b*b,z,k)
    })
    let last
    for(const [r,z,k] of (far?[[.131,0,.23],[.131,.105,.46],[.152,.125,.93]]:
        [[.131,0,.2],[.131,.098,.4],[.138,.123,1.04],[.152,.125,.92]])){
      const row=[...arch(r,r,0,z,k),cut(r,0,z,k)]
      if(last)strip(last,row,flip)
      last=row
    }
    const jamb=last.pop()
    // The raised bead runs over the light, then scallops back over the cup.
    const bead=(r,h,lift,z,k)=>[...arch(r,h,lift,z,k),...samples(m,t=>
      cut(r+(.23-r)*t,.112+lift+.032*t*(2-t),z,k)).slice(1)]
    const inner=bead(.152,.152,0,.125,.92)
    last=inner
    for(const row of (far?[[.17,.179,.033,.143,1.1],[.181,.207,.057,.102,.54]]:
        [[.154,.155,.006,.116,.43],[.169,.182,.036,.144,1.14],[.181,.207,.057,.102,.54]])){
      const next=bead(...row)
      strip(last,next,flip);last=next
    }
    function fan(ring,centre){
      for(let i=1;i<ring.length;i++)
        if(flip)idx.push(ring[i-1],centre,ring[i])
        else idx.push(ring[i-1],ring[i],centre)
    }
    fan([cut(0,.334,.102,.68),...last],cut(.23,.334,.102,.68))
    last=[jamb,...inner.slice(n)]
    for(const [r,h,z,k] of (far?[[.05,.072,.118,.68]]:
        [[.068,.094,.138,1.06],[.057,.078,.137,.97],[.05,.069,.112,.43]])){
      const next=samples(m+1,t=>cut(.23-r*Math.cos(t*P/2),h*Math.sin(t*P/2),z,k))
      strip(next,last,flip);last=next
    }
    fan(last.reverse(),cut(.23,0,.096,.68))
  }
}

// Widths and elevations match the old courses. UVs follow the moulding
// in metres, including its rounded nosing and dark drip under the lip.
function railCourses(length,blocks,curved=false,terminal=false){
  const {point,strip,idx,finish}=railMesh(curved)
  const foot=[[0,-.185,.49],[.39,-.185,.54],[.39,-.062,.61],[.435,-.055,.81],
    [.435,.07,.69],[.422,.085,.99],[.27,.085,.83],[.27,.203,.84],
    [.264,.217,1.06],[.228,.234,.74],[.225,.266,.91],[.211,.29,1.08],[0,.295,.67]]
  const cap=[[0,.955,.18],[.19,.955,.29],[.195,.964,.56],[.195,.993,.48],
    [.184,1.002,.33],[.187,1.022,.24],[.222,1.035,.36],[.246,1.059,.44],
    [.255,1.091,.52],[.252,1.121,.58],[.239,1.151,.66],[.211,1.17,.72],[0,1.18,.75]]
  for(const profile of [foot,cap])for(const side of [-1,1])sweep(profile,side)
  if(terminal)closePlinth()
  return finish()

  function sweep(profile,side){
    const width=profile.reduce((d,[w,y],i)=>i?d+Math.hypot(w-profile[i-1][0],y-profile[i-1][1]):d,0)
    let last
    for(let i=0;i<blocks;i++){
      const start=length*(i/blocks-.5),step=length/blocks
      const cuts=curved?[0,.009,.2,.4,.6,.8,.991,1]:[0,.006,.994,1]
      for(const f of cuts){
        if(i&&f===0)continue
        const x=start+step*f
        // Uneven darkening at the bedding joints below the coping.
        const wear=.94+.06*Math.sin(13*i+side*2)-.16*Math.exp(-Math.min(f,1-f)*32)
        let v=0
        const row=profile.map(([w,y,k],j)=>{
          if(j)v+=Math.hypot(w-profile[j-1][0],y-profile[j-1][1])
          return point(x,y,side*w,x*.86,side*(v-width)*.86,k*wear*((f===0||f===1)?.49:1))
        })
        if(last)strip(last,row,side>0)
        last=row
      }
    }
  }

  function closePlinth(){
    // Close the projecting plinth below the last panel on the bank.
    const tip=(w,y,k)=>point(length/2,y,w,w,y,k)
    const centre=tip(0,.05,.79)
    for(const side of [-1,1]){
      const row=foot.map(([w,y,k])=>tip(side*w,y,k))
      if(side>0)row.reverse()
      for(let j=1;j<row.length;j++)idx.push(centre,row[j-1],row[j])
    }
  }
}

// B-17, B-40: bow-in groups, with some slack between neighbouring boats.
// Rotate about each stem. Share the actual longitudinal axis with the water.
function boatGroups(green,copper){
  function berth(x,bow,degrees,length,canvas,style){
    const a=degrees*P/180,sin=Math.sin(a),cos=Math.cos(a)
    const axis=new T.Vector4(x-length*sin,bow+shoreZ(x,1)-224-length*cos,sin,cos)
    const paint=new T.Color(style==='launch'?canvas:0xe6e1d4)
    return {axis,length,canvas,style,hull:new T.Vector4(length,paint.r,paint.g,paint.b)}
  }
  return [
    [berth(-35.6,222.05,3,3.8,0xe6e1d4,'launch'),berth(-29.44,222.24,-4,3.5,green,'cabin'),
      berth(-25.05,221.83,1,3.3,0x385569,'cover')],
    [berth(18.35,222.18,-3,3.36,green,'cabin'),berth(21.86,221.88,-1,3.63,0x374460,'cover'),
      berth(26.56,222.21,5,3.91,0xd29339,'launch'),berth(30.72,222.03,-4,3.27,copper,'cabin'),
      berth(42.59,222.19,2,3.65,green,'cover')]
  ]
}

function moorBoats(obj,groups){
  // Bake the small fittings into one opaque vertex-coloured draw per group.
  const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide})
  for(const group of groups)berths(group)

  function berths(boats){
    const positions=[],colors=[],indices=[],tint=new T.Color()
    const ivory=0xe6e1d4,steel=0xb1babc,rubber=0x25282b,teak=0x935736,navy=0x1e344a
    for(const boat of boats)cruiser(boat)
    const geo=tintedSurface(positions,colors,indices)
    obj(geo,enamel,0,0,0,1,1,1)

    function cruiser({axis,length,canvas,style}){
      const [x,z,sin,cos]=axis.toArray()
      const open=style==='launch',cabin=style==='cabin'
      // Length fraction, half-beam and sheer. Pull the forefoot back from
      // the stem and discolour the wet band below the boot stripe.
      const stations=[[-.71,.89,-.97],[-.61,1.08,-1],[-.39,1.19,-1.03],
        [-.13,1.24,-1.04],[.13,1.22,-1.04],[.36,1.14,-1],[.56,1,-.955],
        [.75,.73,-.90],[.9,.37,-.86],[1,.035,-.83]]
      plankHull()
      const sides=[-1,1],deck=sides.map(s=>section(s,1))
      if(open)buildCockpit()
      else join(ivory,...deck)
      if(cabin)buildCuddy()
      if(!open)fitCover()
      for(const s of sides){
        const row=deck[s===1?1:0]
        if(cabin){
          buildBowRail(row)
          hangBuoy(s)
        }
        hangFenders(s,row)
        tieToPile(s)
      }

      function panel(m,a,b,c,d,lo=1,hi=lo){
        const i=positions.length/3
        tint.setHex(m)
        const points=a===b?[a,c,d]:[a,b,c,d]
        for(const [j,[u,y,v]] of points.entries()){
          positions.push(x+u*cos+v*sin,y,z+v*cos-u*sin)
          const f=j<points.length-2?lo:hi
          colors.push(tint.r*f,tint.g*f,tint.b*f)
        }
        indices.push(i,i+1,i+2)
        if(a!==b)indices.push(i,i+2,i+3)
      }
      function join(m,a,b,lo=1,hi=lo){
        for(let i=1;i<a.length;i++)panel(m,a[i-1],a[i],b[i],b[i-1],lo,hi)
      }
      // Square section for rails, timber and small cordage.
      function bar(m,a,b,r,h=r){
        const d=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
        const side=new T.Vector3(0,1,0)
        if(Math.abs(d.y)>.99)side.set(1,0,0)
        side.cross(d).normalize()
        const up=d.clone().cross(side)
        const end=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
          new T.Vector3(...p).addScaledVector(side,i*r).addScaledVector(up,j*h).toArray())
        const u=end(a),v=end(b)
        join(m,[...u,u[0]],[...v,v[0]])
        panel(m,...u);panel(m,...v)
      }
      // Raked panes with chamfered corners, dark gaskets and a sky gradient.
      function pane(m,a,b,c,d,glass=0x57727a){
        const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
        function rim(k){
          const pt=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v)
          return [[k,.2],[k+.06,k*1.6],[.94-k,k*1.6],[1-k,.2],
            [1-k,.8],[.94-k,1-k*1.6],[k+.06,1-k*1.6],[k,.8],[k,.2]].map(p=>pt(...p))
        }
        const outer=rim(.044),inner=rim(.074),[l,p,q,r,t,u,v,w]=inner
        // Sink the glass just inside the moulding, on the side or bow.
        const side=Math.abs(a[0]-b[0])<.2
        for(const pt of inner)pt[side?0:2]-=.021*(side?Math.sign(a[0]):1)
        join(m,[a,a,b,b,c,c,d,d,a],outer)
        join(rubber,outer,inner)
        panel(glass,p,q,r,l,.39,.61);panel(glass,l,r,t,w,.61,1.26);panel(glass,w,t,u,v,1.26,1.36)
      }

      function section(s,t,lip=0){
        return stations.map(([u,w,y])=>[s*(w*(.76+.24*t)+lip),-1.9+(y+1.9)*t,
          length*u-(1-t)*Math.max(0,u-.42)*.76])
      }
      function course(t,lip){
        const a=section(-1,t,lip),b=section(1,t,lip)
        return [...a,...b.reverse(),a[0]]
      }

      function plankHull(){
        let last=course(-.2,0)
        function plank(m,t,lip,lo,hi){
          const next=course(t,lip)
          join(m,last,next,lo,hi);last=next
        }
        const paint=open?canvas:ivory
        plank(0x536054,.066,0,.24,.82)
        plank(navy,.124,0,.59,1)
        for(let j=1;j<=5;j++){
          const t=.124+j*.157
          plank(paint,t,.016,j===1?.46:.91,.63)
          plank(paint,t+.009,0,.34,.52)
        }
        plank(rubber,.956,.023,.8,1)
        plank(open?teak:canvas,.99,.023,1,1.18)
        plank(steel,1,0,1,1)
      }

      function buildCockpit(){
        // Recessed cockpit with raised varnished coaming and three thwarts.
        const well=deck.map(row=>row.slice(1,7).map(([u,y,v])=>[u*.77,y,v]))
        const rim=well.map(row=>row.map(([u,y,v])=>[u,y+.076,v]))
        const floor=well.map(row=>row.map(([u,,v])=>[u*.87,-1.57,v]))
        join(0x56372a,...floor,.62)
        join(ivory,...deck.map(row=>row.slice(0,2)))
        join(ivory,...deck.map(row=>row.slice(6)))
        for(let i=0;i<2;i++){
          join(ivory,deck[i].slice(1,7),well[i],.94,.76)
          join(teak,well[i],rim[i]);join(0x69402f,floor[i],rim[i],.32,.93)
          for(let j=1;j<6;j++)bar(teak,rim[i][j-1],rim[i][j],.033)
        }
        for(const j of [0,5]){
          join(0x684031,[floor[0][j],floor[1][j]],[rim[0][j],rim[1][j]],.4,1)
          bar(teak,rim[0][j],rim[1][j],.039)
          panel(teak,well[0][j],well[1][j],rim[1][j],rim[0][j])
        }
        for(const u of [-.44,-.06,.31]){
          bar(teak,[-.89,-1.18,u*length],[.89,-1.18,u*length],.166,.042)
          bar(0xc99758,[-.89,-1.138,u*length],[.89,-1.138,u*length],.014,.003)
        }
        for(let i=-3;i<=3;i++)
          bar(0x875338,[i*.19,-1.555,-.58*length],[i*.19,-1.555,.52*length],.086,.014)
        bar(0x603824,[-.39,-1.095,.32*length],[.39,-1.095,.32*length],.164,.045)
        for(let i=-2;i<=2;i++)
          bar(0xc49358,[i*.116,-1.043,.32*length-.116],[i*.116,-1.043,.32*length+.116],.038,.01)
      }

      // A low cuddy with two side lights and a split, inclined windscreen.
      function buildCuddy(){
        const back=-.18*length,front=.55*length
        for(const s of sides){
          const sill=[back,.2*length,front].map(v=>[s*.94,-.84,v])
          const brow=[back,.2*length,front-.32].map(v=>[s*.79,-.375,v])
          join(ivory,sill.map(([u,,v])=>[u,-1.06,v]),sill,.53,.97)
          for(let j=0;j<2;j++)pane(ivory,sill[j],sill[j+1],brow[j+1],brow[j])
          pane(ivory,[0,-.84,front],sill[2],brow[2],[0,-.31,front-.32])
          panel(ivory,[0,-.84,front],sill[2],[s*.94,-1,front],[0,-1,front])
          panel(ivory,brow[0],brow[2],[0,-.31,front-.32],[0,-.31,back])
          bar(steel,brow[0],brow[2],.023)
          for(const v of [.25,.98])bar(teak,[s*.62,-.375,v],[s*.62,-.297,v],.026)
          bar(teak,[s*.62,-.29,.17],[s*.62,-.29,1.06],.025)
        }
        bar(steel,[-.34,-.315,.67],[.34,-.315,.67],.288,.046)
        bar(0x526266,[-.296,-.265,.67],[.296,-.265,.67],.244,.009)
        bar(steel,[-.035,-.585,length],[.035,-.585,length],.018)
      }

      function fitCover(){
        // Faded cloth over transverse bows, with a sloping aft skirt.
        const bows=cabin?[[-.67,.88,-.75],[-.48,.91,.036],[-.27,.92,.109],[-.12,.87,.065]]:
          [[-.67,.88,-.86],[-.46,1.03,-.52],[-.14,1.07,-.35],[.17,1.05,-.4],[.59,.78,-.84]]
        for(const s of sides){
          const hem=bows.map(([u,w])=>[s*(w+.07),-1.045,u*length])
          const eave=bows.map(([u,w,y])=>[s*w,y,u*length])
          const crown=eave.map(([,y,v])=>[0,y+.105,v])
          for(let j=1;j<bows.length;j++){
            if(cabin&&j===2)pane(canvas,hem[j-1],hem[j],eave[j],eave[j-1],0x40585c)
            else panel(canvas,hem[j-1],hem[j],eave[j],eave[j-1],.43,.93)
            panel(canvas,eave[j-1],eave[j],crown[j],crown[j-1],.89,1.22)
            bar(canvas,eave[j],crown[j],.014)
            if(!cabin)bar(0x657185,eave[j-1],eave[j],.009)
          }
          panel(canvas,hem[0],eave[0],crown[0],[0,-1.04,eave[0][2]])
          const j=bows.length-1,v=eave[j][2]
          if(cabin){
            const foot=[s*.79,-.385,v+.31],middle=[0,-.32,v+.31]
            pane(canvas,middle,foot,eave[j],crown[j])
            panel(canvas,hem[j],hem[j],foot,eave[j])
            panel(canvas,hem[j],foot,middle,[0,-1.045,v])
          }else panel(canvas,hem[j],eave[j],crown[j],[0,-1.04,v])
        }
      }

      function buildBowRail(row){
        const rail=row.slice(6).map(([u,y,v])=>[u,y+.245,v])
        for(let i=0;i<4;i++){
          if(i!==2)bar(steel,row[i+6],rail[i],.015)
          if(i)bar(steel,rail[i-1],rail[i],.018)
        }
      }

      function hangBuoy(s){
        // B-17: yellow horseshoe buoy on the cockpit side.
        let prev
        for(let i=0;i<=14;i++){
          const a=(i/14-.5)*3.94
          const ring=[[.94,.15],[1.075,.15],[1.075,.284],[.94,.284]].map(([u,r])=>
            [s*u,-.676+r*Math.cos(a),-.77+r*Math.sin(a)])
          if(i)join(i===3||i===12?0xede2b8:0xf1ae20,[...prev,prev[0]],[...ring,ring[0]])
          if(i===0||i===14)panel(0xf1ae20,...ring)
          prev=ring
        }
      }

      function hangFenders(s,row){
        for(const i of [2,5]){
          const [u,y,v]=row[i],cx=u+s*.073
          bar(navy,[u,y,v],[cx,y-.184,v],.014)
          let prev
          for(const [drop,r] of [[.155,.032],[.23,.089],[.54,.089],[.625,.03]]){
            const ring=[]
            for(let j=0;j<=7;j++)ring.push([cx+r*Math.sin(2*P*j/7),y-drop,v+r*Math.cos(2*P*j/7)])
            if(prev)join(drop===.54?(i===2?ivory:0x355178):navy,prev,ring,1,.76)
            prev=ring
          }
        }
      }

      function tieToPile(s){
        // Twin horn cleats to the actual 4 m pile grid.
        const u=s*.246,v=.908*length,rope=0x275487
        for(const d of [-.052,.052])bar(steel,[u,-.886,v+d],[u,-.774,v+d],.022)
        bar(steel,[u,-.77,v-.133],[u,-.77,v+.133],.023)
        const pile=4*(Math.floor((x+length*sin)/4)+(s===1?1:0))
        const post=(pile-x)*cos-(pileZ(pile)-z)*sin,reach=(pile-x)*sin+(pileZ(pile)-z)*cos
        // Shared posts: start each wrap on the approaching side of the pile.
        const angle=-s*P*.3,height=s===1?-.87:-1.035
        const endX=post+.125*Math.sin(angle),endZ=reach-.125*Math.cos(angle)
        const fairlead=[s*.344,-.825,.91*length]
        bar(rope,[u,-.8,v+.048],fairlead,.017)
        let prev=fairlead
        for(let j=1;j<=7;j++){
          const t=j/7
          const pt=[fairlead[0]+(endX-fairlead[0])*t,-.825+(height+.825)*t-.68*t*(1-t),
            fairlead[2]+(endZ-fairlead[2])*t]
          bar(rope,prev,pt,.017);prev=pt
        }
        for(let j=1;j<=10;j++){
          const a=angle+j*2*P/10,pt=[post+.125*Math.sin(a),height,reach-.125*Math.cos(a)]
          bar(rope,prev,pt,.027);prev=pt
        }
      }
    }
  }
}
