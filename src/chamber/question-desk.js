import * as T from 'three'
import {rodBuilder} from '../render/rod.js'

// R-desks1, 9 December 2025. The speaker stands at the low (-X) edge.
export function buildQuestionDesk(geometry,{chamberFinish}){
 const {obj,box,iron}=geometry
 const {oak,edge,walnut,top,brass}=chamberFinish
 const rod=rodBuilder(obj,12)
 underframe(geometry,chamberFinish)

 // The hinged leaf and its fittings share a plane measured along the slope.
 const pitch=.27,c=Math.cos(pitch),s=Math.sin(pitch)
 const at=(u,h,z)=>[u*c-h*s,1.008+u*s+h*c,z]
 function leaf(m,u,h,z,w,t,d){
  box(m,...at(u,h,z),w,t,d,0,0,pitch)
 }
 leaf(walnut,0,-.013,0,.976,.026,.684)
 leaf(oak,0,.002,0,.982,.007,.688)
 for(const side of [-1,1]){
  leaf(edge,0,-.006,side*.347,.99,.023,.012)
  leaf(top,side*.489,-.004,0,.013,.024,.685)
  const z=side*.271
  rod(brass,[-.446,.868,z-.048],[-.446,.868,z+.048],.012)
  // Stays seat in the notched tracks on the stationary ledge.
  box(walnut,.341,.866,z,.242,.014,.038)
  for(const x of [.255,.303,.351,.399,.447])
   box(iron,x,.876,z,.012,.01,.034)
  const pivot=at(.276,-.033,z)
  rod(iron,[.399,.878,z],pivot,.014)
  leaf(walnut,.276,-.035,z,.083,.026,.036)
  rod(brass,[pivot[0],pivot[1],z-.022],[pivot[0],pivot[1],z+.022],.009)
 }
 leaf(edge,-.466,.013,0,.019,.02,.641)
 leaf(iron,.066,.01,.205,.135,.011,.078)
 leaf(0x26374c,.066,.016,.205,.121,.003,.064)
 leaf(brass,-.008,.011,.205,.008,.01,.028)

 // Socket, flexible neck and foam microphone head.
 leaf(iron,.085,.014,0,.059,.02,.052)
 rod(iron,at(.085,.021,0),at(.085,.063,0),.012)
 const elbow=[-.082,1.455,0],tip=[-.154,1.516,0]
 rod(iron,at(.085,.058,0),elbow,.006)
 rod(iron,elbow,tip,.007)
 rod(0x211c1b,[-.129,1.495,0],tip,.021)
 geometry.orb(0x211c1b,...tip,.021,.021,.021)
}

function underframe({obj,box},{oak,walnut,edge,top}){
 // Paired bent frames: narrow ankles kick out again at the carpet.
 const profile=new T.Shape()
 profile.moveTo(-.524,.034)
 profile.lineTo(-.485,.186)
 profile.lineTo(-.534,.73)
 profile.lineTo(.534,.73)
 profile.lineTo(.485,.186)
 profile.lineTo(.524,.034)
 profile.lineTo(.472,.034)
 profile.lineTo(.429,.186)
 profile.lineTo(.442,.569)
 profile.bezierCurveTo(.443,.636,.373,.664,.297,.664)
 profile.lineTo(-.297,.664)
 profile.bezierCurveTo(-.373,.664,-.443,.636,-.442,.569)
 profile.lineTo(-.429,.186)
 profile.lineTo(-.472,.034)
 profile.closePath()
 const frame=new T.ExtrudeGeometry(profile,{depth:.085,curveSegments:6,
  bevelSegments:2,bevelSize:.004,bevelThickness:.004}).translate(0,0,-.0425)
 for(const side of [-1,1]){
  obj(frame,oak,0,0,side*.351,1,1,1)
  box(oak,0,.782,side*.309,.897,.106,.041)
  box(walnut,0,.74,side*.331,.89,.009,.006)
  box(oak,side*.446,.782,0,.047,.106,.661)
  box(edge,side*.446,.709,0,.069,.049,.65)
 }
 box(walnut,0,.835,0,.955,.022,.69)
 box(top,0,.852,0,.98,.014,.72)
}
