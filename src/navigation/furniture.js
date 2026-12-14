import {onSpeakerRoute} from '../chamber/session.js'
import {halfFlight,wingFront,nosings,entryEdges} from './assembly.js'

// The room builders supply the actual seat and window positions. Test in
// each room's own coordinates so both ends of a row have the same clearance.
export function roomClearances({questionTable,memberBounds,memberScale,windowPlaces,windowResponds,revealFront,hearthPier}){
  function chamberOpen(x,q){
    const u=Math.abs(x)
    if(atQuestionTable(u,q))return false
    if(onSpeakerRoute(x,q))return true
    // The stone sills project to q=-3.955 and end at |x|=8.955.
    if(u>11.94||q<(u<9.20?-3.72:-3.99)||(q>9.48&&u>=1.38))return false
    return !behindDais(x,q,u)&&!atWorkstation(x,q)
  }

  function atQuestionTable(u,q){
    return questionTable.visible&&touchesDesk(u,q,.54,.4)
  }

  function atWorkstation(x,q){
    for(const m of memberBounds){
      const dx=x-m.x,dz=q-m.z
      if(Math.abs(dx)>1.5||Math.abs(dz)>1.5)continue
      const side=Math.abs(dx*m.c-dz*m.s),out=dx*m.s+dz*m.c
      const k=memberScale
      if(touchesDesk(side,out,m.half,.325*k)||touchesDesk(side,out-.66*k,.31*k,.31*k))return true
    }
    return false
  }

  function windowObstruction(u,v){
    if(v>5.065&&windowBenches.some(c=>Math.abs(u-c)<1.86))return true
    if(v<=revealFront-.32)return false
    for(const [c,w,front=revealFront] of windowResponds){
      if(v>front-.32&&Math.abs(u-c)<w/2+.31)return true
    }
    return atWindowSeat(u,v)
  }

  function atWindowSeat(u,v){
    for(const {x,clear,seat,sofaZ,table,size} of windowPlaces){
      const d=Math.abs(u-x)
      if(d>clear)continue
      // The aisle remains open across the mouth. Clearance starts at
      // the rolled sofa arms, then at the front of the square table.
      if(d>seat-.29&&v>sofaZ-.88-.26)return true
      if(d<size/2+.26&&v>table-size/2-.26)return true
    }
    return false
  }

  function hallFurniture(x,z){
    const u=z+18.5,v=41-x
    if(v>6.19||Math.hypot(u-hearthPier,v)<.81)return true
    if(Math.abs(u)<2.66&&v< -1.78&&atHearth(u,v))return true
    // Pad the Landsting wall, including the calendar return and reading ledge.
    if(v< -5.32&&u>7.87)return true
    return windowObstruction(u,v)
  }

  return {chamberOpen,hallFurniture,assemblyFurniture}
}

function touchesDesk(side,out,w,d){
  return Math.max(0,side-w)**2+Math.max(0,Math.abs(out)-d)**2<.23**2
}

function behindDais(x,q,u){
  // Continue the left landing around the two-place counter.
  if((u<2.96&&q< -1.06)||(u<3.58&&q< -1.21))return true
  // The bottom two nosings flare past the side of each landing.
  if(touchesDesk(Math.abs(u-3.06),q+1.99,.425,.28))return true
  // Include the rounded oak enclosure and its projecting bead on the right.
  if(touchesDesk(Math.abs(x-4.63),q+3.67,1.25,.27))return true
  return x< -3.13&&x> -6.565&&q< -2.565
}

// Keep the rug and both aisles walkable between the table and tub chairs.
const hearthChairs=[[1,-2.98],[-1,-4.03],[-.13,-2.52],[.13,-4.68]]
function atHearth(u,v){
  if(v< -5.86||Math.abs(u)<2.02&&v< -5.48)return true
  if(Math.abs(u)<.61&&Math.abs(v+3.6)<.83)return true
  for(const [x,z] of hearthChairs){
    if(Math.abs(u-x)<.72&&Math.abs(v-z)<.72)return true
  }
  return false
}

const windowBenches=[-6,0,6,29.5]

function assemblyFurniture(x,z){
  const u=x-41,v=z+69,a=Math.abs(u),b=Math.abs(v)
  if(assemblyPerimeter(u,v,a))return true
  return assemblyBanks(a,v)||assemblyPlinth(a,b)||atAssemblyStage(-u,b)
}

// The high entrance apron ends in a panelled barrier except for the
// three stair lanes. Allow room to cross in front of the bottom posts.
function assemblyPerimeter(u,v,a){
  if(u< -10.25||u>10.35||v< -6.86)return true
  if(v<entryEdges.at(-1)+69-.46)return false
  if(a>=2.24)return true
  // Cross behind the rail heads before the inner glazed leaves.
  if(v>7.08)return v>7.26&&a>.8
  return Math.abs(a-.87)<.31
}

function assemblyBanks(a,v){
  if(a<=.67||a>=6.39)return false
  return v>.63&&v<4.08||v< -.63&&v> -5.86
}

function assemblyPlinth(a,b){
  return Math.abs(a-8.857)<.64&&Math.abs(Math.abs(b-4.12)-2.06)<.64
}

// Only the centre flight connects the parquet and the raised deck.
// Leave room behind all four bases to cross the landing.
function atAssemblyStage(run,b){
  if(b<=halfFlight-.26)return false
  if(Math.abs(run-wingFront)<.31)return true
  if(b<2.75&&run>nosings[0]-.28&&run<9.5)return true
  return run>6.63&&run<wingFront&&b>2.28&&b<5.96
}
