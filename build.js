import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

// The only GLB uses vertex colours. Omit optional texture plug-ins and their
// embedded one-pixel image probes from the public, image-free build.
const meshOnly = {
  name: 'mesh-only',
  setup(builder) {
    builder.onLoad({filter: /\/GLTFLoader\.js$/}, async ({path}) => {
      const code = await readFile(path, 'utf8')
      const contents = code.replace(
        /this\.register\(\s*function\s*\(\s*parser\s*\)\s*\{\s*return new GLTFTexture(?:WebP|AVIF)Extension\( parser \);\s*\}\s*\);/g, ''
      )
      return {contents, loader: 'js'}
    })
  }
}
// Three r174 normally resolves colour and depth after *every* render().
// Our room layers share a multisample buffer and only the last layer is
// sampled. Make deferral opt-in for that buffer alone. A different Three
// version must not silently skip a resolve if its render loop has changed.
const layeredTarget = {
  name: 'layered-target',
  setup(builder) {
    builder.onLoad({filter: /\/three\/build\/three\.module\.js$/}, async ({path}) => {
      const code = await readFile(path, 'utf8')
      const resolve = 'textures.updateMultisampleRenderTarget( _currentRenderTarget );'
      if (code.split(resolve).length !== 2) throw Error('Review Three.js multisample resolve hook')
      // The static world shares geometry across thousands of flush() batches.
      // Keep matrix pointers in the VAO for each stable object/program pair.
      // Retain Three's geometry/program ownership, updates and disposal paths.
      const call='const state = getBindingState( geometry, program, material );'
      const header='function getBindingState( geometry, program, material ) {'
      const flag='const wireframe = ( material.wireframe === true );'
      for(const token of [call,header,flag]){
        if(code.split(token).length!==2)throw Error('Review Three.js VAO cache hook')
      }
      const cached=code.replace(call,'const state = getBindingState( geometry, program, material, object );')
        .replace(header,'function getBindingState( geometry, program, material, object ) {')
        .replace(flag,`const wireframe = material.wireframe === true ? true :
          object.isInstancedMesh && typeof object.userData.tower === 'boolean' &&
          !material.isMeshDepthMaterial && !material.isMeshDistanceMaterial ? object.id : false;`)
      // The exterior uses zero or one global union plane. Keep Three's
      // projected plane when present; never send the sentinel through Plane.
      function replaceOnce(source,anchor,replacement) {
        if(source.split(anchor).length!==2)throw Error('Review Three.js clip hook: '+anchor)
        return source.replace(anchor,()=>replacement)
      }
      const entry='function getProgram( material, scene, object ) {'
      let shared=replaceOnce(cached,entry,`
        const noExteriorClip = { value: new Float32Array( [ 0, 0, 0, 1 ] ) };

        function programPlaneCount( scene, material ) {
            if ( clipping.numPlanes !== 0 || scene.shareExteriorClip !== true ||
                 _this.localClippingEnabled || material.clippingPlanes !== null ||
                 material.type !== 'MeshStandardMaterial' || material.alphaToCoverage ||
                 material.onBeforeCompile !== BaseMaterial.prototype.onBeforeCompile ||
                 material.customProgramCacheKey !== BaseMaterial.prototype.customProgramCacheKey ||
                 material.defines?.STANDARD !== '' ) return clipping.numPlanes;
            for ( const name in material.defines ) if ( name !== 'STANDARD' ) return 0;
            return 1;
        }

        // Share stock RGB and plain programs. White is the multiplicative
        // identity; an uncoloured draw must ignore any geometry colours.
        function shareStandardVariant( material, parameters ) {
            if ( material.type !== 'MeshStandardMaterial' ||
                 material.onBeforeCompile !== BaseMaterial.prototype.onBeforeCompile ||
                 material.customProgramCacheKey !== BaseMaterial.prototype.customProgramCacheKey ||
                 material.defines?.STANDARD !== '' ) return;
            for ( const name in material.defines ) if ( name !== 'STANDARD' ) return;
            // Keep alpha, morph and instance-colour composition on the native path.
            if ( parameters.vertexAlphas || parameters.instancingColor ||
                 parameters.batching || parameters.morphColors ) return;
            parameters.vertexColors = true;
            parameters.customProgramCacheKey += ':sharedRGB';
            parameters.vertexShader = 'uniform bool applyVertexRGB;\\n' +
                parameters.vertexShader.replace( '#include <color_vertex>',
                    'vColor = applyVertexRGB ? color : vec3( 1.0 );' );
        }

        ${entry}`)
      // Mirror the effective count in the fast path (including materials
      // shared between scenes) and before both keying and GLSL generation.
      const key='const programCacheKey = programCache.getProgramCacheKey( parameters );'
      shared=replaceOnce(shared,key,`parameters.numClippingPlanes = programPlaneCount( scene, material );
            shareStandardVariant( material, parameters );
            ${key}`)
      shared=replaceOnce(shared,'materialProperties.numClippingPlanes !== clipping.numPlanes',
        'materialProperties.numClippingPlanes !== programPlaneCount( scene, material )')
      // getProgram can be skipped entirely on 0 <-> 1 transitions. Select
      // the uniform at draw time, before WebGLUniforms.upload, even on hits.
      const uniforms='m_uniforms = materialProperties.uniforms;'
      shared=replaceOnce(shared,uniforms,`${uniforms}
            if ( materialProperties.numClippingPlanes === 1 && clipping.numPlanes === 0 ) {
                m_uniforms.clippingPlanes = noExteriorClip;
            } else if ( m_uniforms.clippingPlanes === noExteriorClip ) {
                m_uniforms.clippingPlanes = clipping.uniform;
            }`)
      // Set on material switches, including hits after a material was recompiled.
      const exposure="p_uniforms.setValue( _gl, 'toneMappingExposure', _this.toneMappingExposure );"
      shared=replaceOnce(shared,exposure,`${exposure}
                if ( material.type === 'MeshStandardMaterial' )
                    p_uniforms.setValue( _gl, 'applyVertexRGB', material.vertexColors );`)
      const contents=`import { Material as BaseMaterial } from './three.core.js';
if ( REVISION !== '174' ) throw Error( 'Review Three.js exterior clip hook' );
`+shared.replace(resolve, 'if ( ! _currentRenderTarget.deferResolve ) ' + resolve)
      return {contents, loader: 'js'}
    })
  }
}
const result = await build({
  entryPoints: ['src/world.js'], bundle: true, minify: true,
  write: false, plugins: [meshOnly, layeredTarget]
})
const bundle = result.outputFiles[0].text
if (/data:image\/[^;]+;base64,/.test(bundle)) throw Error('Embedded image in bundle')
await writeFile('docs/bundle.js', bundle)
