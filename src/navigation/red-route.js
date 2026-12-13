// Inferred connection at the top of Logetrappen. The corridor's local
// (0,36) meets the inner edge of the sill, .62 m beyond the landing.
// A half-turn maps (u,v) to (redX-u,redZ-v); the inverse is identical.
export const redX=45.45,redDoorZ=-26,redFloor=15.53
export const redInnerZ=redDoorZ+.62
export const redZ=redInnerZ+36,redYaw=Math.PI

export function inGroupRoom(x){
 return redX-x>2.48
}
