import {belowFloor} from './floor-cover.js'

// World sections of the built marble at y=8.4. The long strips run
// either side of BOTH wells. Only the three cross strips span the nave.
export const slabs=[
 [34,39,-61,14],[43,48,-61,14],
 [34,48,-27,-10],[34,48,-61,-41],[34,48,4,14],
 [34,54.375,-61,-52.75],[36.21,45.29,4,24],
 [36.21,54.35,15.83,24],[48.25,54.5,-25.09,-11.91],
 [32.16,45.29,18.3,21.2]
]

// Some side rooms have only a single upward-facing finish at y=8.43.
export const finishes=[
 [33.51,48.49,24.01,39.99],[19.96,32.14,15.26,24.24],
 [26.06,33.49,-60.99,-52.81],[17.66,26.04,-65.49,-61.01],
 [48.01,54.29,-52.19,-29.91],[48.01,54.29,-7.39,15.19]
]

function covered(box,eye){
 return box.max.y<8.33&&(belowFloor(slabs,box,eye,8.4,8.4,.08)||belowFloor(finishes,box,eye,8.429,8.431,.08))
}

export function upperFloorCover(camera){
 const e=camera.projectionMatrix.elements
 if(camera.position.y>8.5+camera.near*Math.hypot(1,1/e[0],1/e[5]))return covered
}
