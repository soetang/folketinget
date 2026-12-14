import * as T from 'three'
import {tintedSurface} from '../render/mesh-surface.js'

// Sweep all the mouldings for one opening into one indexed, vertex-tinted mesh.
// Coordinates are in the door plane; positive depth faces the approaching visitor.
export function joinery(){
  const pos=[],rgb=[],idx=[]
  // Section samples are [offset across the stroke, depth, linear brightness].
  function run(path,section,finish){
    const color=new T.Color(finish)
    const n=section.length
    for(const [i,p] of path.entries()){
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
      for(const [j,[u,d,k]] of section.entries()){
        const v=pos.length/3
        pos.push(p.x-dy*u/len,p.y+dx*u/len,d)
        rgb.push(color.r*k,color.g*k,color.b*k)
        if(i&&j)idx.push(v-n-1,v-1,v,v-n-1,v,v-n)
      }
    }
    // A fan would bridge the hollows in the re-entrant rail profiles.
    const cap=T.ShapeUtils.triangulateShape(section.map(([u,d])=>new T.Vector2(u,d)),[])
    const last=pos.length/3-n,first=last-(path.length-1)*n
    for(const [a,b,c] of cap)idx.push(first+c,first+b,first+a,last+a,last+b,last+c)
  }
  return {run,geometry:()=>tintedSurface(pos,rgb,idx)}
}

const sides=[-1,1]
const walnut=0x693e2b,edge=0x8c563d,stain=0x39211b
const carving=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
export const spline=points=>new T.SplineCurve(points.map(([x,y])=>new T.Vector2(x,y))).getPoints(2*points.length)

// The square face is round-headed, unlike the two cut-away shoulders at
// the court. Both sides of the raised, stepped transom are visible.
export function streetFanlight({obj,box},z,spring,radius,rise){
  const head=spline([[-2.47,0],[-1.88,.046],[-1.52,.185],[-1.26,.196],[-.81,.385],
    [0,.45],[.81,.385],[1.26,.196],[1.52,.185],[1.88,.046],[2.47,0]])
  const rail=joinery()
  rail.run(head,[[-.19,-.16,.52],[-.19,.15,.57],[-.136,.206,.92],[-.089,.172,.34],
    [-.058,.214,1.18],[-.023,.203,.74],[0,.16,.38],[.092,.17,.74],[.121,.208,1.24],
    [.162,.193,.89],[.19,.14,.56],[.19,-.16,.61],[.123,-.193,.92],
    [-.124,-.193,.74],[-.19,-.16,.52]],walnut)
  obj(rail.geometry(),carving,0,spring,z,1,1,1,Math.PI)
  diamondBars(box,head,stain,z,spring,radius,rise)
  const h=rise-.36
  box(stain,0,spring+.36+h/2,z,.575,h,.276)
  for(const s of sides){
    box(walnut,s*.262,spring+.36+h/2,z,.074,h,.339)
    for(const x of [.061,.163])box(walnut,s*x,spring+1.35,z-.158,.046,1.36,.063)
  }
  for(const y of [.48,.63,1.31,2.04])box(walnut,0,spring+y,z-.077,.625,.098,.287)
}

// Both diagonals rise from the same symmetric rail. In increasing x,
// y=x+b crosses the rail just once, then leaves through the upper ellipse.
function diamondBars(box,head,oak,z,spring,r,h){
  const A=1/(r*r)+1/(h*h),pitch=.416,span=Math.hypot(r,h)
  for(let i=-Math.floor(r/pitch);i*pitch<span;i++){
    const b=i*pitch,q=-b/(h*h),disc=q*q-A*(b*b/(h*h)-1)
    const right=(q+Math.sqrt(disc))/A
    const j=head.findIndex(p=>p.x+b>=p.y+.13)
    if(j<0)continue
    // At the haunch both ends land in the arch, clear of the rail.
    const left=j===0?(q-Math.sqrt(disc))/A:crossing(head[j-1],head[j],b)
    if(left>=right)continue
    const x=(left+right)/2
    for(const s of sides)
      box(oak,s*x,spring+b+x,z+s*.007,(right-left)*Math.SQRT2,.052,.071,0,0,s*Math.PI/4)
  }
}

function crossing(a,c,b){
  const slope=(c.y-a.y)/(c.x-a.x)
  return a.x+(a.y+.13-a.x-b)/(1-slope)
}

// Folketinget: two tiers of opposed C-scrolls tied to a central spray,
// over the pair of narrow, three-bar lights in the doors below.
export function folketingDoor({obj,orb,gold},{B,at,t,panes}){
  const trim=joinery()
  B(panes[0],0,5.63,.526,2.77,2.38,.074)
  B(stain,0,6.672,.59,2.89,.313,.24)
  B(walnut,0,6.56,.683,2.74,.092,.134)
  for(const s of sides){
    B(stain,s*1.35,4.01,.61,.161,5.5,.213)
    glazedLeaf(B,trim,s,panes[2])
    scrollPanel(trim,s)
  }
  B(edge,0,2.976,.669,.084,3.42,.134)
  orb(gold,...at(-.108,2.624,.778),.058,.041,.067)
  const head=spline([[-1.4,4.55],[-1.073,4.57],[-.857,4.66],[-.719,4.673],[-.49,4.773],
    [0,4.807],[.49,4.773],[.719,4.673],[.857,4.66],[1.073,4.57],[1.4,4.55]])
  trim.run(head,[[-.366,.602,.8],[-.17,.67,.8],[-.17,.731,.4],[-.13,.804,.84],[-.087,.743,.48],
    [-.064,.759,.95],[.061,.733,.82],[.08,.793,1.12],[.125,.758,.49],[.14,.55,.31]],edge)
  obj(trim.geometry(),carving,...at(0,0,0),1,1,1,t)
}

function glazedLeaf(B,trim,s,glass){
  B(walnut,s*.645,2.894,.576,1.278,3.265,.137)
  B(stain,s*.645,1.391,.656,1.217,.24,.14)
  B(stain,s*.645,3.362,.657,.859,1.806,.094)
  B(glass,s*.645,3.362,.708,.743,1.709,.035)
  B(edge,s*.645,3.362,.747,.032,1.72,.046)
  B(edge,s*.645,2.475,.731,.935,.082,.135)
  // Rolled kick panel and the shallow garland below each light.
  trim.run([new T.Vector2(s*.645-.51,1.786),new T.Vector2(s*.645+.51,1.786)],
    [[-.271,.625,.36],[-.231,.748,.78],[0,.791,1.14],[.219,.724,.97],[.278,.625,.45]],walnut)
  trim.run(spline([[s*.199,2.389],[s*.38,2.271],[s*.645,2.228],[s*.91,2.271],[s*1.091,2.389]]),
    [[-.027,.639,.28],[-.04,.71,.65],[0,.735,1.13],[.04,.71,.6],[.027,.639,.28]],stain)
}

// Each ribbon has a bright arris and two dark returns down to the glass.
function scrollPanel(trim,s){
  function reed(points,r,d,finish=0x825239){
    const path=spline(points.map(([x,y])=>[s*x,y]))
    trim.run(path,[[-r,d-.066,.16],[-r,d-.019,.35],[0,d,1.48],[r,d-.019,.71],[r,d-.066,.19]],finish)
  }
  reed([[.09,6.51],[.16,6.4],[.093,6.418],[.136,6.302],[.346,6.301],[.644,6.436],
    [.849,6.469]],.034,.624)
  reed([[.85,5.791],[1.119,5.835],[1.251,6.035],[1.202,6.308],[1.006,6.446],
    [.709,6.437],[.584,6.287],[.609,6.134],[.806,6.092],[.923,6.177],[.873,6.228],[.827,6.192]],.039,.627)
  reed([[1.25,5.77],[1.14,5.701],[.833,5.79],[.431,5.848],[.223,5.98],[.231,6.165],
    [.307,6.147]],.031,.64)
  reed([[.812,5.777],[.477,5.744],[.269,5.561],[.215,5.331],[.26,5.19],[.343,5.218],
    [.301,5.26]],.042,.627)
  reed([[.233,5.364],[.293,5.534],[.468,5.653],[.583,5.6],[.541,5.525]],.028,.657)
  reed([[.812,5.783],[.645,5.834],[.533,5.941],[.567,6.014]],.026,.653)
  reed([[.814,5.793],[1.037,5.709],[1.102,5.478],[1.014,5.288],[.826,5.177],
    [.642,5.228],[.587,5.378],[.668,5.421],[.717,5.372]],.038,.627)
  reed([[.814,5.182],[1.037,5.179],[1.214,5.003],[1.167,4.851],[1.001,4.766],
    [.858,4.814],[.873,4.938],[.957,4.935]],.036,.627)
  reed([[.424,5.713],[.145,5.906],[0,5.857]],.036,.671)
  reed([[0,5.225],[.145,5.167],[.139,4.993],[.403,4.893],[.619,4.969],[.639,5.074]],.034,.627)
  reed([[0,5.228],[.103,5.257],[.217,5.185],[.341,5.218]],.029,.643)
  reed([[0,4.936],[.126,4.974],[.229,4.866],[.193,4.747],[.088,4.777],[.128,4.842]],.048,.842)
  for(const y of [2.876,3.315,3.754,4.206])
    reed([[.264,y],[.364,y-.022],[.645,y+.081],[.926,y-.022],[1.026,y]],.017,.766,0xae8964)
}
