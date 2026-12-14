// Floor height on both aisles is 3.63 world. The east side passes the
// existing Sidegang lining at x=44 and opens out beyond its end wall.
export function stairPassageOpen(x,z){
 if(z< -8||z>6)return false
 if(x>37.04&&x<38.4)return true
 if(z< -6.45)return x>43.4&&x<43.61
 return x>(z< -4?43.4:43.6)&&x<44.98
}

// The western passage is raised above the separate window aisle.
// Leave a continuous lane between the flared tread and the visitor stair.
export function folketingPassageOpen(x,z){
 if(z< -41||z> -27)return false
 if(z< -40.69&&x>43.78)return false
 if(z> -27.9)return Math.abs(x-41)<1.42
 if(z>=-28.55)return x>37.1&&x<44.5
 return besideFlight(x,z)
}
function besideFlight(x,z){
 if(z>=-29.09&&Math.abs(x-41)<1.33)return true
 if(x>37.1&&x<38.4)return true
 return x>(z< -30?43.35:43.47)&&x<44.5
}
