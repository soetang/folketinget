// Floor height on both aisles is 3.63 world. The east side passes the
// existing Sidegang lining at x=44 and opens out beyond its end wall.
export function stairPassageOpen(x,z){
 if(z< -8||z>6)return false
 if(x>37.04&&x<38.4)return true
 if(z< -6.45)return x>43.4&&x<43.61
 return x>(z< -4?43.4:43.6)&&x<44.98
}
