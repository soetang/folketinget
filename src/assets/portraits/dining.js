// Imagined Taffelsalen sitters. Each study uses a 192 × 330 field.
function ground(c,top,bottom){
 const light=c.createLinearGradient(0,0,145,330)
 light.addColorStop(0,top);light.addColorStop(1,bottom)
 c.fillStyle=light;c.fillRect(0,0,192,330)
}
function mass(c,color,path){
 c.fillStyle=color;c.fill(new Path2D(path))
}
function fleck(c,color,x,y,w,h,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
}

export function reader(c){
 ground(c,'#121d29','#79614b')
 mass(c,'#15212a','M0 0H82Q24 22 23 93V216H0Z')
 mass(c,'#927956','M0 251L192 222V330H0Z')
 fleck(c,'#46322c',94,293,92,14,-.07)
 mass(c,'#51282a','M30 278L16 94Q44 54 92 84L105 185 157 199 145 277 134 216 50 224Z')
 mass(c,'#ac7243','M13 95Q43 51 86 79Q42 63 21 100L35 259Z')
 fleck(c,'#261e22',83,83,23,26,-.32)
 mass(c,'#d49567','M75 92L87 77 103 83 105 93 111 101 106 102 101 112 89 109 83 123 67 114Z')
 mass(c,'#f3c38c','M90 84L102 85 102 92 96 91 103 97 99 104 89 99Z')
 mass(c,'#171c27','M38 228Q53 204 45 150Q41 110 69 102L103 122 121 171Q170 174 163 203L148 268 163 283Q143 289 128 279L128 213 93 226 81 286 106 293Q95 301 62 297L57 229Z')
 mass(c,'#384655','M46 157Q45 111 70 109L84 138 60 136 71 178 113 184 78 198 47 188Z')
 mass(c,'#dfceac','M64 103L91 117 96 147 84 127Z')
 mass(c,'#475161','M82 205L145 184 155 190 96 216 74 260Z')
 mass(c,'#a87143','M78 155L111 163 156 125 146 159 109 180Z')
 mass(c,'#f5d6a0','M67 146Q95 143 111 160Q122 136 154 126L141 150 110 172Z')
 fleck(c,'#c58762',88,166,14,6,.47)
 fleck(c,'#fce5b5',79,162,3,9,.5)
 fleck(c,'#f5c27c',144,158,5,8,.6)
 for(let i=0;i<6;i++)fleck(c,'#c79051',56+3*i,121+2*i,1.3,1.8)
}

export function fan(c){
 ground(c,'#472430','#cf854c')
 fleck(c,'#b76742',32,108,74,129,.35)
 mass(c,'#793534','M0 179L192 221V330H0Z')
 mass(c,'#4e2830','M0 230L192 248V330H0Z')
 fleck(c,'#342029',99,303,91,15)
 fleck(c,'#54302a',115,58,22,25,.5)
 fleck(c,'#372329',134,46,15,14)
 mass(c,'#df9767','M96 51L116 66 111 74 122 93 89 98 102 77 92 74 93 68 87 66Z')
 mass(c,'#f4c095','M96 53L101 58 97 61 105 64 96 70 94 66 90 65Z')
 mass(c,'#bda17c','M83 88Q124 67 142 96L120 145Q164 200 157 245L188 291Q106 322 13 287Q78 182 82 139Z')
 mass(c,'#f0dfb8','M75 94Q98 78 135 88L112 108 98 144 129 237 128 294 29 285Q72 202 86 141Z')
 mass(c,'#95775f','M89 153Q62 246 66 288L52 286ZM106 155Q117 231 151 289L132 295Z')
 mass(c,'#fff2cd','M96 164L104 291 79 288Z')
 mass(c,'#597578','M81 134L122 139 124 148 79 142ZM113 145Q171 195 144 256L135 206Z')
 mass(c,'#e1ba90','M137 92Q163 111 137 149L83 119 89 109 126 124Z')
 mass(c,'#fff1c8','M133 89Q156 97 145 119L126 113ZM80 111L89 106 95 120 86 124Z')
 fleck(c,'#da885b',78,108,10,5,.62)
 mass(c,'#324f55','M78 111L16 92Q26 55 64 54Z')
 for(let i=0;i<8;i++){
  const a=.27+i*.145
  fleck(c,'#d6a45c',77-52*Math.cos(a),110-52*Math.sin(a),6,1.5,a)
 }
 for(let i=0;i<9;i++)fleck(c,'#ffe9b2',112+3*i,48-i*1.35,1.4,1.6)
}