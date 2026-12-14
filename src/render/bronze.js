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
      // Broad exposed planes on Christian IX are pale and fairly even;
      // keep the dark metal under the jaw and in downward-facing folds.
      float wear=cloud.r*.38+scaleNoise.g*.26+grainNoise.b*.15+pores.a*.12+rain*.26;
      float exposure=n.y*.235+wear+.538;
      float oxide=smoothstep(.15,.55,exposure);
      float bloom=smoothstep(.43,.88,exposure+.17*cloud.g);
      float rim=smoothstep(.66,.99,n.y)*smoothstep(.05,.4,scaleNoise.r+grainNoise.g*.45);
      vec3 base=mix(vec3(.091,.047,.021),vec3(.072,.175,.146),oxide);
      base=mix(base,vec3(.318,.505,.439),bloom);
      base=mix(base,vec3(.39,.228,.085),rim);
      #ifdef USE_COLOR
        // The court and Frederik carry local tints. Fine vertical runoff
        // breaks up exposed planes without mottling every facial feature.
        vec3 verdigris=mix(vec3(.085,.18,.165),vec3(.306,.47,.436),bloom);
        base=mix(base,verdigris,.82)*(.96+.32*rain+.14*cloud.b);
        oxide=.84+.16*oxide;
        rim*=.2;
      #endif
      diffuseColor.rgb*=base*(.95+.22*grainNoise.r+.17*pores.r+.16*rain);
      roughnessFactor=clamp(.39+.32*oxide+.19*pores.g-.24*rim,.26,.87);
      metalnessFactor=.61-.44*oxide+.26*rim;
      normal=normalize(normal+mat3(viewMatrix)*(pores.rgb*.092+grainNoise.xyz*.051));
    `)
  }
  return m
}
