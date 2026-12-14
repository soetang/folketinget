import {memberHide} from './finishes.js'
import {texturedRelief} from '../render/mesh-surface.js'

// Section rings run counter-clockwise looking back along the sweep.
// The entire frame is one indexed part; the two pads share a finish.
function sections(name){
 const surface=texturedRelief(),index=surface.indices
 function vertex([x,y,z,tone,u,v]){
  surface.vertex(x,y,z,u,v,tone)
  return surface.count-1
 }
 function cap(ring,point,sign){
  const center=vertex(point)
  for(let i=0;i<ring.length;i++)
   index.push(center,ring[i],ring[(i+sign+ring.length)%ring.length])
 }
 function sweep(rows,start,end){
  let prev
  for(const row of rows){
   const ring=row.map(vertex)
   if(prev){
    for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     index.push(prev[i],prev[j],ring[i],ring[i],prev[j],ring[j])
    }
   }else cap(ring,start,-1)
   prev=ring
  }
  cap(prev,end,1)
 }
 function finish(){
  const g=surface.finish()
  g.name=name
  return g
 }
 return {sweep,finish}
}

// R-desks1: the green field swells out of a dark edge inside the timber.
// Use a narrow welt between the boxing and the crown. Seat faces +Z
// before rotation; the sitter's side of the upright faces -Z.
function upholstery(back){
 const pad=sections(back?'Member back':'Member cushion')
 const outline=[[-.83,-1],[0,-1],[.83,-1],[.956,-.952],[1,-.82],[1,0],[1,.82],[.956,.952]]
 const loop=outline.concat(outline.map(([x,y])=>[-x,-y]))
 function point(u,v,d,tone){
  if(!back)return [.284*u,.237*v,d,tone,u,v]
  // Narrow shoulders follow the underside of the twin-lobed crest.
  const y=.86+v*(.306+(.025-.052*u*u)*Math.max(v,0))
  const contact=1-.29*Math.abs(u)**6-.21*Math.abs(v)**6
  return [u*(.26-.009*v),y,d+.012*v-.017*u*u,tone*contact,u,v]
 }
 const profile=back?
  [[.78,-.054,1.08],[.9,-.038,.55],[.918,-.04,1.26],[.935,-.035,.74],
   [1,-.018,.5],[1,.018,.46],[.969,.026,.64],[.956,.031,1.42],
   [.94,.032,.51],[.904,.037,.91],[.75,.044,1.23]]:
  [[.92,-.066,.42],[.99,-.045,.64],[1,.017,.84],[.989,.028,.48],
   [1,.033,1.29],[.981,.038,.62],[.83,.061,1.13]]
 const rings=profile.map(([r,d,tone])=>loop.map(([u,v])=>point(r*u,r*v,d,tone)))
 pad.sweep(rings,point(0,0,back?-.063:-.066,back?1.32:.45),point(0,0,back?.049:.07,1.34))
 return pad.finish()
}

// Eased arrises, with the oak grain running along the length of each cut.
const bevel=[[-.72,-1],[.72,-1],[1,-.67],[1,.67],[.72,1],[-.72,1],[-1,.67],[-1,-.67]]
const leg=[[-.78,-1],[.78,-1],[1,0],[.78,1],[-.78,1],[-1,0]]
function rail(frame,rows,place,section=bevel){
 function point([run,center,a,b,tone],u,v){
  return [...place(run,center+a*u,b*v),tone*(1+.11*u),.6*a*u+.6*b*v,run*.47]
 }
 frame.sweep(rows.map(row=>section.map(([u,v])=>point(row,u,v))),
  point(rows[0],0,0),point(rows.at(-1),0,0))
}

function crest(frame){
 // R-desks0: two rounded peaks, small stepped shoulders, upswept ears.
 // X, underside, top. Keep a broad uninterrupted face under the peaks.
 const half=[[0,1.17,1.282],[.036,1.169,1.289],[.072,1.163,1.28],
  [.112,1.149,1.244],[.161,1.129,1.202],[.191,1.119,1.2],
  [.202,1.117,1.185],[.25,1.11,1.178],[.277,1.105,1.192],[.298,1.092,1.161]]
 const full=half.slice(1).reverse().map(([x,a,b])=>[-x,a,b]).concat(half)
 rail(frame,full.map(([x,a,b])=>[x,(a+b)/2,(b-a)/2,.049,1.05]),
  (x,y,z)=>[x,y,.247+z-.023*(x/.298)**2])
}

function chairSide(frame,side){
 // A kicked rear foot flows into the stile. The front knee sweeps
 // in below the apron and the arm curls down over its upper tenon.
 const upright=(y,z,x)=>[side*.274+x,y,z]
 rail(frame,[[0,.248,.021,.019,.55],[.05,.249,.023,.02,.72],
  [.32,.213,.023,.018,.74],[.45,.224,.036,.025,.59],
  [.81,.216,.031,.023,.84],[1.158,.23,.034,.024,.98]],upright,leg)
 rail(frame,[[0,-.224,.024,.02,.55],[.043,-.229,.029,.022,.86],
  [.094,-.205,.019,.016,.78],[.25,-.183,.02,.016,.81],
  [.401,-.224,.034,.026,.64],[.47,-.218,.031,.024,.8],
  [.68,-.207,.019,.017,.89],[.767,-.239,.034,.023,.93]],upright,leg)
 rail(frame,[[-.295,.744,.021,.023,.91],[-.281,.768,.026,.038,1.13],
  [-.247,.78,.027,.033,1.17],[-.192,.777,.024,.026,1.13],
  [-.05,.768,.021,.023,1.06],[.102,.777,.021,.026,1.1],
  [.186,.804,.025,.03,1.09],[.221,.819,.025,.034,.9]],
  (z,y,x)=>[side*.274-.72*x,y,z],leg)
}

// R-desks1, right wing: dipped apron between the front knees.
function apron(frame){
 const half=[[0,.328],[.056,.337],[.078,.352],[.16,.362],[.225,.351],[.274,.322]]
 const path=half.slice(1).reverse().map(([x,y])=>[-x,y]).concat(half)
 rail(frame,path.map(([x,y])=>[x,(y+.401)/2,(.401-y)/2,.016,.61]),
  (x,y,z)=>[x,y,z-.222],leg)
}

function chairFrame(){
 const frame=sections('Member oak frame')
 // The lower back rail dies into the two stiles, behind the pad.
 rail(frame,[[-.274,.561,.032,.033,.69],[.274,.561,.032,.033,.69]],
  (x,y,z)=>[x,y,.231+z])
 crest(frame)
 apron(frame)
 for(const side of [-1,1])chairSide(frame,side)
 return frame.finish()
}

function shaded(material){
 const m=material.clone()
 m.vertexColors=true
 return m
}

export function memberChair({edge,leather},paint){
 return {frame:chairFrame(),wood:shaded(edge),hide:memberHide(leather,paint),
  back:upholstery(true),cushion:upholstery(false)}
}
