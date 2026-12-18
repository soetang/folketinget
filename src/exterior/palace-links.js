import {outerW,outerE} from './palace-plan.js'
// Rectify the two short ranges independently in the palace frame, metres.
// Wall planes, not cornice edges. The carriageway is not the span midpoint.
// © OpenStreetMap contributors (ODbL): 25994919 / 381637532, 381638964 / 332214123.
function link(left,right,front,rear,axis,radius,walk){
  const depth=rear-front
  return {left,right,front,rear,axis,radius,walk,depth,half:depth/2,
    z:(front+rear)/2,width:right-left,mid:(left+right)/2}
}

export const westLink=link(-98.78,outerW,-72.83,-59.64,-78.31,2.53,-59.61)
export const eastLink=link(outerE,97.21,-72.87,-59.8,78.78,2.6,61.4)

// 381637549 fixes the east footway; retain the west wall-relative reveal
// and the fitted opening sizes from plans 94618607 and 94618614.
export const footway={x:eastLink.walk,z:eastLink.z,end:eastLink.half,
  mouth:.85,room:1.16,neck:.94,pier:eastLink.z+1.14}

// Archive through routes 381637539 and 381637543. OSM fixes the axes;
// fit the service opening to one brick bay and keep the smaller arch.
export const proviant={z:-53.36,r:1.62,spring:2.4}
export const archiveWalk={z:-3.765,r:.985,spring:2.25}
export const archiveWidth=14.4
export const archivePassages=[proviant,archiveWalk]
export const parkingRow={x:eastLink.right-4.9,start:-49,count:16}
