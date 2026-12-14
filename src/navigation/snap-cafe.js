// October 2013 tour: 35–42 cross outside the glazed screens; 41–46
// cross inside. Coordinates here include shoulder room around the leaves.
export function cafeOpen(x,z){
 if(z<6||z>23.3)return false
 if(z<12.74)return screensOpen(x,z)
 if(x<36.92)return restaurantOpen(x,z)
 if(z>=20.74)return x>38.52&&x<41.08
 return seatingOpen(x,z)
}

function screensOpen(x,z){
 const offset=Math.abs(x-41)
 if(z<8.93)return offset>2.66&&offset<4.02
 if(z<10.72)return offset<4.02
 return Math.abs(offset-2.7)<.53
}

function restaurantOpen(x,z){
 const offset=Math.abs(z-18.7)
 if(x<31)return false
 if(x<31.62)return offset<.72
 return offset<.82
}

function seatingOpen(x,z){
 // High table between doors, communal table, and the long service counter.
 if(x>=43.86)return false
 if(z<15.26&&Math.abs(x-41)<1.17)return false
 if(z>17.31&&z<20.09&&x>40.52&&x<43.57)return false
 return true
}
