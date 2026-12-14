import {roomLight,lightOrigin,lightScale} from './room-light.js'
import {
  DepthTexture, HalfFloatType, LinearFilter, NearestFilter, RGFormat, ShaderMaterial,
  Vector2, WebGLRenderTarget
} from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// The walk renders several intersecting rooms into the same depth buffer.
// Shade contacts from that final depth once, without re-drawing the palace.
const vertexShader=`
  varying vec2 coord;
  void main(){
    coord=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`

const occlusion=`
  varying vec2 coord;
  uniform sampler2D depth;
  uniform vec2 inverseSize,scenePerMask,projection,clipPlanes;
  vec3 positionAt(vec2 uv){
    float z=texture2D(depth,uv).r;
    float d=clipPlanes.x/(1.-z*(1.-clipPlanes.x/clipPlanes.y));
    return vec3((2.*uv-1.)*projection,-1.)*d;
  }
  // At silhouettes take the derivative on the same side of the discontinuity.
  vec3 tangentAt(vec3 p,vec2 centre,vec2 offset){
    vec3 a=p-positionAt(centre-offset), b=positionAt(centre+offset)-p;
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    // A half-resolution fragment can land exactly between depth pixels.
    // Choose its texel once: rounding the two neighbours separately can
    // select the centre twice and erase the normal along entire columns.
    vec2 centre=(floor(gl_FragCoord.xy*scenePerMask)+.5)*inverseSize;
    vec3 p=positionAt(centre);
    float d=-p.z;
    gl_FragColor=vec4(0.,d,0.,1.);
    if(d>130.) return;
    vec3 dx=tangentAt(p,centre,vec2(inverseSize.x,0.));
    vec3 dy=tangentAt(p,centre,vec2(0.,inverseSize.y));
    vec3 normal=cross(dx,dy);
    vec3 n=normal*inversesqrt(max(1.e-24,dot(normal,normal)));
    // A compact hemisphere at desk scale; widen it for masonry across a court.
    float radius=clamp(.39+d*.022,.4,2.);
    vec2 span=min(vec2(.13,.21),.5*radius/(projection*d));
    float phase=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 axis=vec2(cos(phase),sin(phase));
    float total=0.;
    for(int i=0;i<16;i++){
      float r=(float(i)+.9)/16.;
      vec2 uv=centre+axis*span*(.04+.96*r*r);
      axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
      if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))continue;
      // Sample and unproject the same pixel centre on sloping surfaces.
      vec3 v=positionAt((floor(uv/inverseSize)+.5)*inverseSize)-p;
      float dist2=dot(v,v);
      float cosine=(dot(n,v)-.003)*inversesqrt(max(dist2,1e-6));
      total+=max(0.,cosine-.075)*max(0.,1.-dist2/(radius*radius));
    }
    gl_FragColor.r=min(.64,total*.123)*(1.-smoothstep(80.,130.,d));
  }`

// Interpolate the world ray before applying the per-pixel view depth.
const resolveVertex=`
  varying vec2 coord;
  varying vec3 lightEye,lightRay;
  uniform vec2 projection;
  uniform mat4 viewToWorld;
  uniform vec3 lightOrigin,lightScale;
  void main(){
    coord=uv;
    lightEye=(viewToWorld[3].xyz-lightOrigin+.5)*lightScale;
    lightRay=mat3(viewToWorld)*vec3(position.xy*projection,-1.)*lightScale;
    gl_Position=vec4(position.xy,0.,1.);
  }`

const finish=`
  varying vec2 coord;
  uniform sampler2D frame,depth,contacts;
  uniform vec2 stepSize,clipPlanes;
  varying vec3 lightEye,lightRay;
  uniform bool rooms;
  uniform highp sampler3D roomFill;
  vec3 bounce(vec3 color,float d){
    if(!rooms)return color;
    vec2 ends=texture(roomFill,lightEye+lightRay*d).rg*(255./128.);
    vec3 gain=vec3(ends.x,mix(ends.x,ends.y,.43),ends.y);
    // Keep luminous glass, lamps and hot metal highlights bright.
    float peak=max(color.r,max(color.g,color.b));
    return color*mix(gain,vec3(1.),smoothstep(1.,2.,peak));
  }
  void main(){
    float z=texture2D(depth,coord).r;
    float d=clipPlanes.x/(1.-z*(1.-clipPlanes.x/clipPlanes.y));
    // Edge-aware upsampling keeps wall shadows off the foreground railing.
    float shadow=0.,weight=.0001;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 delta=vec2(float(i),float(j));
      vec2 tap=texture2D(contacts,coord+stepSize*delta).rg;
      float diff=(tap.g-d)/(.028+.017*d);
      float w=1./((1.+.45*dot(delta,delta))*(1.+diff*diff));
      weight+=w;
      shadow+=tap.r*w;
    }
    vec3 color=bounce(texture2D(frame,coord).rgb,d);
    color*=1.-vec3(.92,.97,1.)*shadow/weight;
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export function contactLighting(renderer,camera){
  if(!renderer.extensions?.has('EXT_color_buffer_float'))return null
  // Canvas antialiasing only affects the default framebuffer. Resolve the
  // scene itself with matching colour and depth sample counts instead of
  // blurring the finished image (which also softens text and thin rails).
  const gl=renderer.getContext()
  const supported=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)??[]
  const depthSamples=supported(gl.DEPTH_COMPONENT24)
  const samples=supported(gl.RGBA16F).find(n=>n>1&&n<=4&&depthSamples.includes(n))??0
  const scene=new WebGLRenderTarget(1,1,{
    samples,type:HalfFloatType,depthTexture:new DepthTexture(1,1),
    minFilter:LinearFilter,magFilter:LinearFilter
  })
  const mask=new WebGLRenderTarget(1,1,{
    type:HalfFloatType,format:RGFormat,depthBuffer:false,minFilter:NearestFilter,magFilter:NearestFilter
  })
  const uniforms={
    rooms:{value:false},roomFill:{value:roomLight()},viewToWorld:{value:camera.matrixWorld},
    lightOrigin:{value:lightOrigin},lightScale:{value:lightScale},
    depth:{value:scene.depthTexture},frame:{value:scene.texture},contacts:{value:mask.texture},
    inverseSize:{value:new Vector2()},scenePerMask:{value:new Vector2()},
    projection:{value:new Vector2()},
    stepSize:{value:new Vector2()},clipPlanes:{value:new Vector2()}
  }
  const quad=(fragmentShader,vertex)=>new FullScreenQuad(new ShaderMaterial({
    uniforms,vertexShader:vertex,fragmentShader,depthTest:false,depthWrite:false
  }))
  const shade=quad(occlusion,vertexShader),compose=quad(finish,resolveVertex)
  return {
    // Detach the old context's dispose listeners before a later resize.
    releaseTargets(){
      scene.dispose()
      mask.dispose()
    },
    // Keep multisample colour and depth intact between room layers. Only
    // the final layer must resolve them for the two full-screen passes.
    setFinalLayer(final,lit){
      if(lit)uniforms.rooms.value=true
      scene.deferResolve=!final
    },
    begin(){
      uniforms.rooms.value=false
      const {width,height}=renderer.domElement
      // Some mobile GPUs can render HDR but cannot multisample it. Keep the
      // lighting there too, using extra spatial samples when size permits.
      const supersample=!samples&&width*height<=1000000&&
        2*Math.max(width,height)<=renderer.capabilities.maxTextureSize
      const scale=supersample?2:1
      scene.setSize(width*scale,height*scale)
      mask.setSize(Math.ceil(width/2),Math.ceil(height/2))
      renderer.setRenderTarget(scene)
    },
    end(){
      const e=camera.projectionMatrix.elements
      uniforms.projection.value.set(1/e[0],1/e[5])
      uniforms.clipPlanes.value.set(camera.near,camera.far)
      uniforms.inverseSize.value.set(1/scene.width,1/scene.height)
      uniforms.scenePerMask.value.set(scene.width/mask.width,scene.height/mask.height)
      uniforms.stepSize.value.set(1/mask.width,1/mask.height)
      renderer.setRenderTarget(mask)
      shade.render(renderer)
      renderer.setRenderTarget(null)
      compose.render(renderer)
    }
  }
}
