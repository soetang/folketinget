// R-plan-94618613: the stair meets the long side of the upper passage.
// World (X,Z)=(redX-u,redZ-v); the half turn is its own inverse.
// Local (-2,32) is the inner edge of the .62 m reveal, facing east.
export const redDoorX=45.2,redDoorZ=-28,redFloor=15.53
export const redInnerX=redDoorX-.62
export const redX=redInnerX-2,redZ=redDoorZ+32,redYaw=Math.PI

export function inGroupRoom(x){
 return redX-x>2.48
}

// Both scenes accept the reveal, including one walking substep past the seam.
export function redSill(x,z){
 return x>redX+1.4&&x<redDoorX+.53&&Math.abs(z-redDoorZ)<.68
}

export function redValid(worldX,worldZ){
 const x=redX-worldX,z=redZ-worldZ
 if(redSill(worldX,worldZ))return true
 if(x<1.46)return x> -1.46&&z>4.4&&z<35.6
 const gap=Math.abs(z-19)
 if(x<=3.02&&gap<.74)return true
 return groupRoomClear(x,gap)
}

// Keep a shoulder clear of the open leaves and conference chairs.
function groupRoomClear(x,gap){
 if(x<2.84||x>10.12||gap>5.64)return false
 if(x<=3.02&&gap<2.29)return false
 return x<3.85||x>9.11||gap>4.23
}
