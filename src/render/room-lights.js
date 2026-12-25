import {ShaderChunk} from 'three'

// Three expands the entire BRDF once per bulb. Keep a single loop for
// unshadowed room lights, in the same order and with the same attenuation.
// Shadow samplers require constant indices: retain Three's expansion there.
const source=ShaderChunk.lights_fragment_begin
const begin='#pragma unroll_loop_start',end='#pragma unroll_loop_end'
const start=source.indexOf(begin),stop=source.indexOf(end)+end.length
const original=source.slice(start,stop)
if(start<0||!original.includes('pointLights[ i ]')||!original.endsWith(end)){
 throw Error('Review Three.js point light loop')
}
ShaderChunk.lights_fragment_begin=source.slice(0,start)+`
#if NUM_POINT_LIGHT_SHADOWS > 0
${original}
#else
 for (int i=0; i<NUM_POINT_LIGHTS; ++i) {
  pointLight=pointLights[i];
  getPointLightInfo(pointLight,geometryPosition,directLight);
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
#endif
`+source.slice(stop)
