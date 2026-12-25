import {PointLight,ShaderChunk} from 'three'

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
  // Unused entries follow the last real lamp in these fixed room layers.
  if(pointLight.decay<0.)break;
  getPointLightInfo(pointLight,geometryPosition,directLight);
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
#endif
`+source.slice(stop)

// The foyer, upper floor and visitor stair share the same light types.
// Give the shader one array length while retaining every real lamp in order.
export function matchRoomLights(rooms){
 const counts=rooms.map(room=>room.getObjectsByProperty('isPointLight',true).length)
 const capacity=Math.max(...counts)
 rooms.forEach((room,i)=>{
  // Three r174 keeps unshadowed bulbs in traversal order. Append only
  // after construction; negative decay marks the first unused slot.
  for(let n=counts[i];n<capacity;n++)room.add(new PointLight(0,0,0,-1))
 })
}
