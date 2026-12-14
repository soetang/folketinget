import {parquetMap} from '../interior/parquet.js'
import * as T from 'three'
import {royalFloor} from './plan.js'

// The actual aperture row (wall X, first Z, pitch, last index) and the
// chandelier centres, in the same frame as the suite. No diffuse pools.
const rooms={
 dining:{windows:[-53.55,-17.9,4,5],x:[-49.15],z:[-12.4,-3.4],height:3.89},
 salon:{windows:[-31.85,-6.01,5.31,2],x:[-38.05],z:[-4.26,2.86],height:3.89},
 hall:{windows:[-32.02,-53.76,4.18,6],x:[-42.27,-34.93],z:[-57.72,-45.4,-33.08],height:4.85}
}

// A broad microfacet lobe follows each reflected fitting. Its footprint
// lengthens towards grazing incidence without stretching a decal on the
// floor. The windows are one soft row intersected by the reflected eye ray.
const reflections=`
 uniform vec4 apertureRow;
 uniform vec3 fittings[FITTINGS];
 uniform vec2 polish;
 float courtReflection(vec3 p,vec3 eye){
   float dx=p.x-apertureRow.x;
   float t=abs(dx)/max(.025,abs(eye.x));
   float height=t*eye.y;
   float index=(p.z-t*eye.z-apertureRow.y)/apertureRow.z;
   float bay=clamp(floor(index+.5),0.,apertureRow.w);
   float across=abs(index-bay)*apertureRow.z;
   float opening=1.-smoothstep(.42,1.98,across);
   float vertical=smoothstep(.15,2.,height)*(1.-smoothstep(3.9,7.,height));
   return opening*vertical*smoothstep(.015,.25,sign(dx)*eye.x);
 }
 vec3 floorReflection(vec3 viewOffset,vec3 base){
   vec3 p=cameraPosition-viewOffset;
   vec3 eye=normalize(viewOffset);
   float warm=0.;
   for(int i=0;i<FITTINGS;i++){
     vec3 halfway=normalize(eye+normalize(fittings[i]-p));
     float slope=dot(halfway.xz,halfway.xz);
     float lobe=polish.x/(polish.x+slope);
     warm+=lobe*lobe;
   }
   float cold=courtReflection(p,eye);
   float film=.74+.26*clamp(base.g*3.,0.,1.);
   float grazing=1.-clamp(eye.y,0.,1.);
   return film*polish.y*(.55+.65*grazing*grazing)*
     (vec3(1.,.79,.52)*warm+vec3(.39,.48,.59)*cold);
 }
`

export function polished(material,room,spread,strength){
 const {windows,x,z,height}=rooms[room]
 const fittings=x.flatMap(u=>z.map(v=>new T.Vector3(u,royalFloor+height,v)))
 // Preserve the chamber timber's metre-scaled board UV hook on the table.
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.defines={...material.defines,FITTINGS:fittings.length}
 material.customProgramCacheKey=()=>key+'-royal-polish-'+fittings.length
 material.onBeforeCompile=(shader,renderer)=>{
  compile.call(material,shader,renderer)
  shader.uniforms.apertureRow={value:new T.Vector4(...windows)}
  shader.uniforms.fittings={value:fittings}
  shader.uniforms.polish={value:new T.Vector2(spread,strength)}
  shader.fragmentShader=reflections+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 viewOffset=(vec4(vViewPosition,0.)*viewMatrix).xyz;
   float up=(vec4(normal,0.)*viewMatrix).y;
   outgoingLight+=floorReflection(viewOffset,diffuseColor.rgb)*smoothstep(.7,1.,up);
   #include <opaque_fragment>
  `)
 }
 return material
}

export function squareParquet(g,width,length){
 const map=parquetMap(g,width,length)
 const oak=new T.MeshStandardMaterial({map,roughness:.55,polygonOffset:true,polygonOffsetUnits:-2})
 return polished(oak,'dining',.028,.24)
}
