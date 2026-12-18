import {innerE} from './palace-plan.js'
import * as T from 'three'

// P-10: the flag course runs outside the two lamp feet. The transverse
// edge is on the tower side; the walk continues to the pavilion return.
export const eastEntry={axis:-18.5,edge:innerE-7.2,start:-24.8,end:-1,rise:.12,lampOffset:3.35}

export function eastWalkHeight(x,z){
  const {edge,start,end,rise}=eastEntry
  return x>=edge&&x<=innerE&&z>=start&&z<=end?rise:0
}

// Local u runs along the facade, v projects into the court. P-11 shows
// a broad bottom slab, seven narrow rises and shields on the end piers.
export function eastSteps({obj},{granite,mould,stones,scroll},{B,at,t,footprints}){
  const pale=stones[10],dark=stones[5]
  const {rise}=eastEntry
  const slab=rise+.14
  const depth=2.7,width=5.64,v0=1.77
  B(mould,0,rise+.07,v0,width,.14,depth)
  const [x,,z]=at(0,0,v0)
  footprints.push([x,z,depth,width])
  const step=(1.26-slab)/7
  for(let i=0;i<7;i++){
    const run=2.49-i*.32
    B(pale,0,slab+step*(i+.5),.45+run/2,4.04,step,run)
    B(mould,0,slab+step*(i+.83),.46+run,4.04,.046,.026)
  }
  const plate=shieldPlate()
  for(const s of [-1,1]){
    const u=s*2.39
    B(granite,u,.86,1.42,.77,1.2,1.61)
    B(mould,u,1.505,1.42,.79,.09,1.61)
    for(const [y,h,w,m] of [[.49,.46,.85,dark],[.78,.12,.76,mould],
      [1.32,.96,.72,granite],[1.84,.08,.68,dark],[1.965,.17,.84,mould],
      [2.11,.12,.66,granite]])
      B(m,u,y,2.56,w,h,w)
    shield(u,1.33,2.917,.55,.72)
    curl(u,2.168,2.83,.62)
    surround(s)
  }
  B(granite,0,7.25,.84,4.48,.9,.51)
  B(mould,0,6.93,1.21,1.37,.15,.25)
  B(granite,0,7.51,1.24,1.46,1.17,.34)
  shield(0,7.48,1.42,1.1,1.23)
  for(const s of [-1,1]){
    for(const [a,y] of [[.48,7.06],[.59,7.36],[.66,7.72],[.58,7.99]])
      curl(s*a,y,1.43,1.24)
    B(pale,s*.12,7.52,1.55,.085,.48,.075)
  }
  B(pale,0,7.58,1.55,.078,.69,.08)

  function surround(s){
    // Stepped returns and the carved ears at the two upper corners.
    for(const [a,y,v,w] of [[1.63,6.78,1.09,.22],[1.85,7.01,1.16,.13],
                            [2.08,7.3,1.06,.27],[2.32,7.53,.91,.16]]){
      B(granite,s*a,(1.55+y)/2,v,w,y-1.55,.24)
      if(s>0)B(mould,0,y,v,2*a+w,w,.26)
    }
    for(const y of [1.89,2.11,4.06,5.14,6.49,6.76])curl(s*2.08,y,1.187,.89)
    for(const a of [1.58,1.82])curl(s*a,7.23,1.211,.9)
  }

  function curl(u,y,v,k){
    obj(scroll,pale,...at(u,y,v),k,k,k,t)
  }

  function shield(u,y,v,w,h){
    obj(plate,mould,...at(u,y,v),w,h,1,t)
    obj(plate,dark,...at(u,y,v+.055),w*.79,h*.8,1,t)
  }
}

function shieldPlate(){
  const outline=new T.Shape()
  outline.moveTo(0,-.52)
  outline.bezierCurveTo(.47,-.32,.31,-.15,.5,.21)
  outline.lineTo(.36,.48);outline.lineTo(-.36,.48);outline.lineTo(-.5,.21)
  outline.bezierCurveTo(-.31,-.15,-.47,-.32,0,-.52)
  return new T.ExtrudeGeometry(outline,{depth:.046,bevelSize:.026,bevelThickness:.02,
    bevelSegments:1,curveSegments:5})
}
