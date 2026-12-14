import * as T from 'three'

// One tile of volume noise for the casting. Sampling in world space keeps
// oxidation continuous across welded seams, fittings and separate instances.
export function castingFinishes(){
  let state=7391
  const grain=new Uint8Array(64**3*4)
  for(let i=0;i<grain.length;i++){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    grain[i]=state>>>24
  }
  const pits=new T.Data3DTexture(grain,64,64,64)
  pits.wrapS=pits.wrapT=pits.wrapR=T.RepeatWrapping
  pits.magFilter=T.LinearFilter;pits.minFilter=T.LinearMipmapLinearFilter
  pits.generateMipmaps=true;pits.needsUpdate=true
  return {
    court:casting(0xffffff,pits,true),bronze:casting(0xffffff,pits),relief:casting(0xc3b9ab,pits),
    recess:casting(0x887162,pits),highlight:casting(0xffecc8,pits)
  }
}

function casting(tone,pits,vertexColors=false){
  const m=new T.MeshStandardMaterial({color:tone,vertexColors,roughness:.65,metalness:.22})
  m.onBeforeCompile=shader=>{
    shader.uniforms.pits={value:pits}
    shader.vertexShader='varying vec3 castingPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 castPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        castPoint=instanceMatrix*castPoint;
      #endif
      castingPos=(modelMatrix*castPoint).xyz;
    `)
    shader.fragmentShader='uniform highp sampler3D pits;\nvarying vec3 castingPos;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 p=castingPos-vec3(0.,6.,61.);
      vec3 n=normalize(normal*mat3(viewMatrix));
      vec4 cloud=texture(pits,p*.044)-.5;
      vec4 scaleNoise=texture(pits,p*.183+cloud.xyz*.012)-.5;
      vec4 grainNoise=texture(pits,p*.83)-.5;
      vec4 pores=texture(pits,p*3.1)-.5;
      float rain=texture(pits,p*vec3(.69,.038,.69)+cloud.xyz*.021).r-.5;
      float wear=cloud.r*.56+scaleNoise.g*.42+grainNoise.b*.29+pores.a*.23+rain*.34;
      float exposure=n.y*.19+wear+.48;
      float oxide=smoothstep(.15,.55,exposure);
      float bloom=smoothstep(.43,.88,exposure+.17*cloud.g);
      float rim=smoothstep(.66,.99,n.y)*smoothstep(.05,.4,scaleNoise.r+grainNoise.g*.45);
      vec3 base=mix(vec3(.091,.047,.021),vec3(.044,.193,.158),oxide);
      base=mix(base,vec3(.268,.548,.455),bloom);
      base=mix(base,vec3(.39,.228,.085),rim);
      #ifdef USE_COLOR
        // The four court bronzes have a continuous pale patina. Leave
        // the worn metal visible deep in the folds, not across the cheeks.
        vec3 verdigris=mix(vec3(.104,.252,.225),vec3(.29,.488,.445),bloom);
        base=mix(base,verdigris,.78);
        oxide=.84+.16*oxide;
        rim*=.2;
      #endif
      diffuseColor.rgb*=base*(.91+.32*grainNoise.r+.27*pores.r+.18*rain);
      roughnessFactor=clamp(.39+.32*oxide+.19*pores.g-.24*rim,.26,.87);
      metalnessFactor=.61-.44*oxide+.26*rim;
      normal=normalize(normal+mat3(viewMatrix)*(pores.rgb*.155+grainNoise.xyz*.077));
    `)
  }
  return m
}
