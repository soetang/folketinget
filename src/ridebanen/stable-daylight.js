import {stableShift} from './stable-plan.js'

// Window centres at 127.92, 123.76, ...; the twelfth interval is a
// solid carriage gate. Project the same soft opening onto wood and setts.
export function stableDaylight(material,polished=false){
  if(polished)material.defines={...material.defines,COACH_PAINT:1}
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 hallPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
      hallPoint.x-=${stableShift};
      vec3 hallNormal=normal*mat3(viewMatrix);
      float depthInBay=max(0.,78.5-hallPoint.x);
      float sourceZ=hallPoint.z-.50*depthInBay;
      float bayIndex=floor((130.-sourceZ)/4.16);
      float offAxis=abs(sourceZ-(127.92-4.16*bayIndex));
      float openBay=step(0.,bayIndex)*step(bayIndex,14.)*step(.5,abs(bayIndex-12.));
      float sideLight=1.-smoothstep(.59,1.27,offAxis);
      float heightError=abs(hallPoint.y+.74*depthInBay-3.57);
      float pool=openBay*sideLight*(1.-smoothstep(.58,1.16,heightError));
      float facing=max(0.,dot(hallNormal,normalize(vec3(1.,.74,-.50))));
      float bounce=smoothstep(68.,77.,hallPoint.x);
      // The exterior sun falls outside its shadow atlas near the entrance.
      // Keep its shadows, but limit direct exposure beneath the vaults.
      reflectedLight.directDiffuse*=mix(1.,.16,smoothstep(64.,69.,hallPoint.x));
      reflectedLight.indirectDiffuse*=.78+.29*bounce+.14*hallNormal.x;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*(
        vec3(.12,.137,.16)*bounce*(.35+facing)+
        vec3(1.17,1.09,.91)*pool*(.16+facing));
      #ifdef COACH_PAINT
        vec3 eyeRay=normalize(vViewPosition)*mat3(viewMatrix);
        vec3 ray=reflect(-eyeRay,hallNormal);
        float distanceToWall=depthInBay/max(.18,ray.x);
        vec2 hit=hallPoint.yz+ray.yz*distanceToWall;
        float windowIndex=floor((130.-hit.y)/4.16);
        float gap=abs(hit.y-(127.92-4.16*windowIndex));
        float blur=.35+.095*distanceToWall;
        float glint=(1.-smoothstep(.62,1.+blur,gap))*
          (1.-smoothstep(.65,1.+blur,abs(hit.x-3.57)))*
          smoothstep(.18,.6,ray.x)*step(.5,abs(windowIndex-12.))*
          smoothstep(67.6,69.7,hit.y)*(1.-smoothstep(127.92,130.,hit.y));
        float grazing=pow(1.-clamp(dot(eyeRay,hallNormal),0.,1.),4.);
        float ceiling=smoothstep(.04,.93,ray.y);
        reflectedLight.indirectSpecular+=vec3(.88,.94,1.)*
          (.002+.013*ceiling+.048*grazing+.12*glint);
      #endif
    `)
  }
  return material
}
