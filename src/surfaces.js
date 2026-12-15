// Tile units are pixels. Heights are in the same units so a change of finish
// affects both the colour and the slope of a joint, chip or grain line.
const cache = new Map()
const tau = 2 * Math.PI
const clamp = x => Math.max(0, Math.min(1, x))

function random(seed) {
  return () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
}

function context(w, h = w, options) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d', {alpha: false, ...options})
}

// Interpolate periodic lattices a scanline at a time. Independent frequencies
// along the axes give either mineral clouds or long fibres and water stains.
function field(w, h, rand, ...layers) {
  const out = new Float32Array(w * h)
  const cell = new Uint16Array(w), mix = new Float64Array(w)
  for (const [nx, ny, gain] of layers) {
    const grid = new Float32Array(nx * ny)
    for (let i = 0; i < grid.length; i++) grid[i] = (rand() * 2 - 1) * gain
    for (let x = 0; x < w; x++) {
      const u = x * nx / w
      cell[x] = Math.floor(u)
      mix[x] = u - cell[x]
    }
    const row = new Float32Array(nx + 1)
    for (let y = 0; y < h; y++) {
      const v = y * ny / h, top = Math.floor(v), t = v - top
      const a = top * nx, b = ((top + 1) % ny) * nx
      for (let j = 0; j < nx; j++) row[j] = grid[a+j] * (1-t) + grid[b+j] * t
      row[nx] = row[0]
      for (let x = 0, p = y*w; x < w; x++, p++) {
        const i = cell[x]
        out[p] += row[i] + (row[i+1] - row[i]) * mix[x]
      }
    }
  }
  return out
}

function pair(key, n, seed, paint, variant) {
  const c = context(n), image = c.createImageData(n, n)
  const pixels = image.data, relief = new Float32Array(n*n)
  paint(n, random(seed), (i, r, g, b, z) => {
    const p = i*4
    pixels[p] = r
    pixels[p+1] = g
    pixels[p+2] = b
    pixels[p+3] = 255
    relief[i] = z
  })
  c.putImageData(image, 0, 0)
  cache.set(key+'diff', c.canvas)
  // The bridge uses the same veins. Finish its stone while the marble
  // pixels are still here, before reusing the buffer for normals.
  variant?.(n, image)

  // Wrapped central differences. Canvas rows run opposite to texture V.
  for (let y = 0; y < n; y++) {
    const up = y ? -n : n*n-n, down = y+1 === n ? n-n*n : n
    for (let x = 0, i = y*n; x < n; x++, i++) {
      const dx = (relief[x ? i-1 : i+n-1] - relief[x+1 === n ? i-n+1 : i+1]) * .5
      const dy = (relief[i+down] - relief[i+up]) * .5
      const k = 127.5 / Math.sqrt(1 + dx*dx + dy*dy)
      pixels[i*4] = 127.5 + k*dx
      pixels[i*4+1] = 127.5 + k*dy
      pixels[i*4+2] = 127.5 + k
    }
  }
  const normal = context(n)
  normal.putImageData(image, 0, 0)
  cache.set(key+'nor_gl', normal.canvas)
}

// One UV island per cut block, including long string courses and carved trim.
// Keep the broad value in the instance colour; bake shallow, broken facets
// into the grain since these instances share just four diffuse maps.
function ashlar(index) {
  const w = 256, h = 160, c = context(w,h), rand = random(78641 + 7919*index)
  const image = c.createImageData(w,h), p = image.data
  const bloom = field(w,h,rand,[5,4,1],[13,9,.72],[39,23,.46])
  const split = field(w,h,rand,[17,12,1],[43,28,.54],[96,71,.23])
  const mineral = field(w,h,rand,[68,49,1],[157,103,.92])
  const base = [225,205,216,212][index], slope = [.28,-.48,.61,-.19][index]
  const height = cleavage()

  function cleavage() {
    const height = new Float32Array(w*h)
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      // Shear the cleavage planes, breaking their edges with mineral grains.
      const u = Math.floor(x + w + slope*y + 4*bloom[i] + mineral[i]) % w
      height[i] = Math.abs(split[y*w+u]) + .13*mineral[i]
    }
    return height
  }

  function reliefLight(i,x,y) {
    return height[y ? i-w : i] - height[y+1<h ? i+w : i]
      + .42*(height[x ? i-1 : i] - height[x+1<w ? i+1 : i])
  }

  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const grit = rand()-.5
    const light = reliefLight(i,x,y)
    const chip = 2.8 + 3.2*height[i] + split[i]*2 + grit
    const edge = Math.min(x,w-1-x,y,h-1-y)
    const bevel = clamp((chip-edge)*.48)
    const rim = (edge === y ? 21 : edge === x ? 8 : -24)*bevel - 21*clamp(1-edge*.6)
    const mica = clamp((-mineral[i]-.55+.24*bloom[i])*2.4)
    const quartz = clamp((mineral[i]-.42)*2)
    const f = base + 15*bloom[i] + 30*light + rim + 32*grit + 26*quartz - 68*mica
    const tint = 6*split[i] + 4*bloom[i] - 3*mica
    p[4*i] = f+tint
    p[4*i+1] = f
    p[4*i+2] = f-tint+3
    p[4*i+3] = 255
  }
  c.putImageData(image,0,0)
  return c.canvas
}

// Seamless limewash, without the cut edges or mica of individual ashlars.
function limewash() {
  const n = 256, rand = random(5279), c = context(n)
  const image = c.createImageData(n,n), p = image.data
  const bloom = field(n,n,rand,[4,4,7],[11,11,5],[37,37,5],[97,97,5])
  for (let i = 0; i < bloom.length; i++) {
    const f = 240+bloom[i]+(rand()-.5)*17
    p[4*i] = f+1
    p[4*i+1] = f
    p[4*i+2] = f-1
    p[4*i+3] = 255
  }
  c.putImageData(image,0,0)
  return c.canvas
}

function masonry(n, rand, put) {
  const [rows,cols,contrast,corner,depth,r,g,b] = n === 512
    ? [31,22,30,1.17,1.36,153,140,120]
    : [12,6,27,.62,2.45,119,100,78]
  const pitch = n/rows, step = n/cols
  const warp = field(n,n,rand,[9,8,1.3],[36,31,.85],[95,83,.51])
  const rock = field(n,n,rand,[10,13,9],[56,47,12],[144,153,16])
  const cuts = new Float32Array(cols+1), tone = new Float32Array(cols), tint = new Float32Array(cols)
  for (let row = 0; row < rows; row++) {
    const offset = (row%2*.5 + .21*rand())*step
    for (let j = 0; j < cols; j++) {
      cuts[j] = j ? (j + (rand()-.5)*.38)*step : 0
      tone[j] = (rand()+rand()-1)*contrast
      tint[j] = (rand()-.5)*19
    }
    cuts[cols] = n
    paintCourse(row,offset)
  }

  function paintCourse(row,offset) {
    for (let y = Math.ceil(row*pitch); y < (row+1)*pitch; y++) {
      const v = y - row*pitch
      for (let x = 0, i = y*n; x < n; x++, i++) {
        const u = (x + offset + warp[i] + n) % n
        let j = Math.min(cols-1, Math.floor(u/step))
        if (u < cuts[j]) j--
        else if (u >= cuts[j+1]) j++
        const side = Math.min(u-cuts[j], cuts[j+1]-u), end = Math.min(v,pitch-v)
        const grit = rand()-.5, chip = rock[i]*.024 + grit*.65
        const d = Math.min(side,end,(side+end)*.71 - corner) + chip
        const face = clamp((d-.27)/1.53)
        const rim = clamp((d-.15)/3)
        const height = depth * rim*(2-rim)
        const light = rock[i] + grit*31 + face*tone[j] - (1-face)*44 + 5*(face-rim)
        const warm = tint[j]*face
        put(i, r+light+warm, g+light,
          b+light-.76*warm, height + rock[i]*.012 + grit*.22)
      }
    }
  }
}

function granite(n, rand, put) {
  const fleck = field(n,n,rand,[7,9,5],[41,47,6],[129,112,11])
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y*n+x, u = x%64, v = y%64, grit = rand()-.5
    const joint = Math.min(u,v,64-u,64-v) === 0 ? 1 : 0
    const g = 79 + fleck[i] + grit*17 - 22*joint
    put(i,g,g,g+1,grit*.115 + fleck[i]*.003 - joint*.19)
  }
}

function gravel(n, rand, put) {
  const bed = field(n,n,rand,[7,8,6],[21,23,5],[68,80,7],[176,174,10])
  const chips = field(n,n,rand,[141,128,1],[203,214,.6])
  for (let i = 0; i < bed.length; i++) {
    const stone = clamp((Math.abs(chips[i])-.68)*3.2)
    const grit = rand()-.5, f = bed[i] + grit*20 + Math.sign(chips[i])*stone*18
    put(i,174+f,163+f,150+f+stone*3,grit*.35 + bed[i]*.012 + stone*.43)
  }
}

function marble(n, rand, put) {
  const cloud = field(n,n,rand,[4,4,12],[9,9,7],[28,24,5],[79,61,3])
  const fault = field(n,n,rand,[5,6,1],[11,8,.35],[33,24,.14],[97,73,.07])
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y*n+x, grit = rand()-.5
    const phase = tau*(2*x+y)/n + 4*fault[i] + cloud[i]*.05
    const line = Math.abs(Math.sin(phase))
    const vein = clamp(1-5*line) + .62*clamp(1-18*line)
    const quartz = clamp(1-9*Math.abs(fault[i]+.16))
    const v = cloud[i] + 11*quartz - vein*15 + grit*10
    put(i,178+v,158+v,123+v+quartz*4,.035*grit-.018*vein)
  }
}

// The stable shafts have cloudy inclusions and broken pale seams rather
// than the continuous bed lines of the other palace marbles.
function stableMarble(n, rand, put) {
  const bed = field(n,n,rand,[4,5,21],[10,9,18],[24,31,11],[69,58,8],[154,150,6])
  const fault = field(n,n,rand,[6,5,1],[14,12,.46],[41,37,.21],[114,108,.1])
  for (let i = 0; i < bed.length; i++) {
    const seam = clamp(1-10*Math.abs(fault[i]))*clamp(.65+bed[i]/22)
    const inclusion = clamp((fault[i]-.24)*3)
    const grit = rand()-.5
    const v = 188+.64*bed[i]+33*seam-18*inclusion+grit*23
    put(i,v+6,v+3,v-3-inclusion*5,.025*grit)
  }
}

function bridgeMarble(n, image) {
  const c = context(n), p = image.data
  let seed = 7819
  for (let i = 0; i < p.length; i += 4) {
    const grit = (seed = seed*16807%2147483647)/2147483647
    const v = p[i+1]+(grit-.5)*23-(grit<.018 ? 36 : 0)
    p[i] = v+6
    p[i+1] = v+2
    p[i+2] = v-5
  }
  c.putImageData(image,0,0)
  cache.set('bridge_marble', c.canvas)
}

function timber(n, rand, put) {
  const warp = field(n,n,rand,[5,3,3],[14,4,1.1],[39,8,.32])
  const fibre = field(n,n,rand,[86,5,16],[183,12,16],[323,32,14])
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y*n+x, grit = rand()-.5
    const bend = tau*x/n*7 + warp[i]
    const ring = Math.sin(tau*x/n*47 + warp[i]*3.4 + 2.7*Math.sin(bend))
    const pore = Math.max(0,ring-.56)*2
    const v = 18*Math.cos(bend) + fibre[i] + 8*ring - 25*pore + grit*15
    put(i,102+v,65+.8*v,42+.59*v,.004*fibre[i]-.087*pore+.078*grit)
  }
}

function parquet(n, rand, put) {
  // A 45-degree lattice. The diagonal phase selects the direction and
  // distance from the head of each five-to-one stave, even across a wrap.
  const boards = 20, pitch = n/boards
  const tones = new Float32Array(boards*boards)
  for (let j = 0; j < tones.length; j++) tones[j] = rand()+rand()-1
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x+y+.35)/pitch, v = (n+y-x+.16)/pitch
    const a = Math.floor(u), b = Math.floor(v), k = (a-b+40)%10
    const along = k < 5, l = along ? a-k : a, t = along ? b : b-(9-k)
    const id = (l+boards)%boards + boards*((t+boards)%boards)
    const s = along ? u-l : v-t, w = along ? v-t : u-l
    const edge = clamp(pitch*Math.min(s,5-s,w,1-w))
    const ripple = Math.sin(s*1.6+id) + .5*Math.sin(4*w+s+id)
    const ring = Math.sin(43*w+id+2*ripple)
    const grain = 5*ring + 4*Math.sin(86*w+4*ripple+id) + 6*Math.cos(9*w+ripple)
    const f = tones[id]*26 + (along ? 5 : -5) + grain + (rand()-.5)*16 - 40*(1-edge)
    put(y*n+x,149+f,114+.83*f,79+.62*f,.013*ring + .12*edge)
  }
}

// Facade coordinates follow the UV breaks of the stepped tower and the
// belfry's open arch. The model supplies the glazing, rails and mask relief.
function facade(name) {
  const [w,h,seed] = {
    tower:[616,575,5283], bell:[459,403,6501], dorm:[192,252,3851], roof:[256,256,2813]
  }[name]
  // Weathering reads every pixel after the vector work. Keep these four
  // canvases CPU-readable instead of forcing a synchronous GPU readback.
  const c = context(w,h,{willReadFrequently:true}), rand = random(seed)
  const rect = (color,x,y,a,b) => { c.fillStyle = color; c.fillRect(x,y,a,b) }
  const shade = '#20181c99', shine = '#ffe4c050'
  function blend(x,y,a,b,...colors) {
    const g = c.createLinearGradient(x,y,x+a,y+b)
    colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function ledge(x,y,a,b,color) {
    rect('#1f151b7c',x+1,y+2,a,b+1)
    rect(color,x,y,a,b)
    rect(shine,x,y,a,1.3)
    rect('#ffe4ca38',x,y+1,1,b-2)
    rect(shade,x,y+b-1.6,a,1.6)
  }
  function hoop(x,y,r,width,color,full=false) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.arc(x,y,r,Math.PI,full ? 3*Math.PI : tau)
    c.stroke()
  }
  function rosette(x,y,r) {
    for (const [k,v] of [[.92,'#34252a'],[.82,'#a5816d'],[.71,'#59403d']])
      hoop(x,y,r*k,.18*r,v,true)
    c.save()
    c.translate(x,y)
    for (let j = 0; j < 12; j++) {
      c.rotate(tau/12)
      c.beginPath()
      c.ellipse(0,-.44*r,.115*r,.355*r,0,0,tau)
      c.fillStyle = blend(-.11*r,0,.24*r,0,'#bea08b','#896962','#3c292b')
      c.fill()
    }
    hoop(0,0,.17*r,.19*r,'#c8a287',true)
    c.restore()
  }
  function capital(x,y,k) {
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    for (let j = 0; j < 3; j++) {
      const r = 24-5*j
      ledge(-r,j*10,r*2,10,'#654c48')
      for (const s of [-1,1]) rosette((r-5)*s,j*10+5,9-1.7*j)
    }
    rosette(0,12,10)
    ledge(-18,29,36,5,'#866658')
    c.restore()
  }
  // Returning pilasters are full-width stones. Between them the beds
  // continue through the stepped panels, with staggered, unequal headers.
  function courses(x,y,a,b,rows,cols) {
    const dx = a/cols, dy = b/rows
    rect('#766d64',x,y,a,b)
    for (let j = 0; j < rows; j++) {
      let u = x
      const v = y+j*dy, offset = cols === 1 ? 0 : j%2*.5
      const count = offset ? cols+1 : cols
      for (let i = 1; i <= count; i++) {
        const end = i === count ? x+a : x+dx*(i-offset+(rand()-.5)*.49)
        const m = 139 + Math.round((rand()+rand()-1)*31)
        const warm = Math.round((rand()-.5)*11)
        rect(`rgb(${m+10+warm},${m},${m-8-warm})`,u,v,end-u-.6,dy-.8)
        rect('#fff3db5c',u,v,end-u,.92)
        rect('#ffefdf47',u,v,.89,dy)
        rect('#3728302e',u,v+dy-2,end-u,1.1)
        u = end
      }
    }
  }
  function runoff(x,y,a,b) {
    rect(blend(0,y,0,b,'#261e22a8','#30242933','#25202a00'),x,y,a,b)
    for (let u = x; u < x+a; u += 3+rand()*12) {
      const length = b*(.48+rand()*1.27)
      rect(blend(0,y,0,length,'#291d233d','#231e2600'),u,y,1+rand()*5,length)
    }
  }

  if (name === 'tower') tower()
  else if (name === 'bell') belfry()
  else {
    foldedMetal()
    if (name === 'dorm') dormer()
  }
  weather()
  return c.canvas

  function tower() {
    courses(0,0,w,h,31,14)
    for (const [x,a] of [[0,65],[65,79],[470,78],[548,68]]) {
      courses(x,0,a,h,26,1)
      rect(blend(x,0,a,0,'#2d2726ab','#ffe4c038','#43373212','#32242a79'),x,0,a,h)
      for (const y of [98,413]) {
        ledge(x+1,y,a-2,19,'#c7beb0')
        rect('#53443d87',x+a*.47,y,1,18)
        runoff(x,y+19,a,23)
      }
      capital(x+a/2,6,1.14)
      rosette(x+a/2,54,17)
      rosette(x+a/2,77,11)
      rect(shade,x+a-2,0,3,h)
      rect('#f5e6cf59',x+2,0,2,h)
    }
    for (const s of [-1,1]) {
      const x = s<0 ? 144 : 470
      rect(blend(x,0,-s*28,0,'#271d2377','#201a2200'),x,0,-s*28,h)
    }
    // Sheltered beds darken towards the balcony and under the sill ends.
    for (const [y,b] of [[0,47],[289,72],[354,40]]) runoff(0,y,w,b)
    for (const [y,b] of [[117,225],[432,145]])
      rect(blend(0,y,0,b,'#271f2600','#231e246c'),0,y,w,b)
    fanlight()
    for (const [y,b,a] of [[150,135,86],[418,131,70]]) {
      rect('#352c2c',308-a/2-2,y-2,a+4,b+4)
      ledge(293-a/2,y-24,a+30,9,'#675650')
      runoff(281-a/2,y-15,a+54,37)
      for (const s of [-1,1]) runoff(291+s*(a/2+20),y-13,34,b)
    }
    ledge(144,286,326,9,'#604f48')
    rect(blend(0,510,0,65,'#35242300',shade),231,510,154,65)
  }

  function fanlight() {
    // Radial voussoirs follow the modelled fan above the upper sash.
    for (let j = 0; j < 13; j++) {
      c.save()
      c.translate(308,119)
      c.rotate((j-6)*Math.PI/13)
      c.beginPath()
      c.arc(0,0,102,-Math.PI/2-.117,-Math.PI/2+.117)
      c.arc(0,0,69,-Math.PI/2+.117,-Math.PI/2-.117,true)
      c.closePath()
      c.fillStyle = blend(0,-102,0,32,rand()<.52 ? '#ac9e8d' : '#978b80','#60554f')
      c.fill()
      c.strokeStyle = '#e6d5bd85'
      c.lineWidth = 1.4
      c.stroke()
      c.restore()
    }
    for (const [r,b,color] of [[76,4,shade],[73,2,shine],[46,5,shade]])
      hoop(308,119,r,b,color)
  }

  function belfry() {
    copperCladding()
    for (const x of [48,102,315,369]) {
      rect('#311e27bc',x,0,44,h)
      for (let j = 0; j < 15; j++) {
        const y = 64+j*21
        rect(blend(0,y,0,21,'#c7a093','#966e69','#805d5b','#67464c'),x+2,y,40,21)
        rect('#f5d6b850',x+2,y,40,1.4)
        rect(rand()<.5 ? '#49303b26' : '#f7d8bb10',x+2,y,40,21)
      }
      rect(blend(x,0,44,0,'#ffe2ce54','#48343800','#361e2b43'),x,64,44,315)
      capital(x+22,21,.94)
      ledge(x-4,11,52,10,'#785150')
      ledge(x-2,55,48,7,'#91655f')
      runoff(x,62,44,40)
      ledge(x-3,379,50,12,'#825651')
    }
    bellOpening()
  }

  function copperCladding() {
    const copper = blend(0,0,w,0,'#493739','#966e66','#a27c70','#966e67','#473539')
    rect(copper,0,0,w,h)
    for (let j = 0; j < 19; j++) {
      const y = j*21
      rect('#26182654',0,y,w,1.8)
      rect('#ffdec64a',0,y+2,w,1.3)
      for (let x = 132+rand()*39; x < 340; x += 39+rand()*16) {
        rect('#331c282f',x,y,1.4,21)
        rect('#f6d5bd35',x+1.4,y,.9,21)
      }
    }
    for (const x of [0,413]) {
      rect('#20172770',x,0,46,h)
      const u = x ? x : x+46
      rect(blend(u,0,x ? 34 : -34,0,'#211624b3','#26132700'),u,0,x ? 34 : -34,h)
    }
  }

  function bellOpening() {
    // The opening is cut by the mesh: 2.56 m wide, spring line at row 144.
    for (const [r,b,v] of [[68,5,shade],[65,2,shine],[61,6,'#513639'],[56,5,'#32262c']]) {
      hoop(229.5,144,r,b,v)
      for (const s of [-1,1]) rect(v,229.5+s*r-b/2,144,b,228)
    }
    for (const x of [160,278]) {
      ledge(x,314,21,10,'#896259')
      ledge(x,363,21,11,'#815850')
    }
    rosette(229.5,57,24)
    for (const s of [-1,1]) {
      rosette(229.5+29*s,65,13)
      rosette(229.5+36*s,79,8)
    }
    capital(229.5,0,.91)
    runoff(0,0,w,49)
    ledge(0,391,w,10,'#916259')
  }

  function foldedMetal() {
    // Folded sheets: soft roll, pinched seam and a staggered transverse lap.
    const pitch = w/4
    for (let j = 0; j < 4; j++) {
      const x = j*pitch, y = Math.floor(h*(.16+.42*(j%2)+rand()*.23))
      rect(blend(x,0,pitch,0,'#584449','#796567','#716062','#69585c'),x,0,pitch,h)
      rect('#30202eac',x,0,2,h)
      rect(shine,x+2,0,1,h)
      rect('#31222c59',x,y,pitch,1.4)
      rect('#eabda645',x,y+1.4,pitch,1)
    }
  }

  function dormer() {
    // Rolled metal hood; the dark blind fan sits above the glazed leaves.
    c.beginPath()
    c.arc(96,98,72,Math.PI,tau)
    c.lineTo(168,237)
    c.lineTo(24,237)
    c.fillStyle = '#30342f'
    c.fill()
    for (const [r,b,v] of [[75,9,'#342527'],[69,8,'#82635b'],[63,5,'#383532'],[59,3,'#696756']])
      hoop(96,98,r,b,v)
    for (const x of [51,100]) ledge(x,72,41,5,'#414636')
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = 44+i*27, y = 102+j*31
      rect('#958e78',x-1,y-1,25,30)
      rect(blend(x,y,6,28,rand()<.52 ? '#576569' : '#687171','#323940'),x,y,23,28)
      rect('#17192283',x,y,23,3)
      rect('#e6dfc141',x,y+27,23,1)
    }
    for (const x of [22,153]) {
      ledge(x,95,17,134,'#515447')
      for (let y = 102; y < 130; y += 7) ledge(x-1,y,19,5,'#454438')
    }
    ledge(92,39,8,190,'#424735')
    ledge(13,89,166,10,'#524e3d')
    runoff(22,99,148,19)
    ledge(0,229,w,23,'#524543')
  }

  function weather() {
    // Broad stains survive minification. Narrow washes pick up cooler oxides
    // on the folded metal and warm lime deposits on the dressed granite.
    const image = c.getImageData(0,0,w,h), p = image.data
    const stone = name === 'tower'
    const scale = w/256
    const stain = field(w,h,rand,[7,6,1],[27,19,.72],[Math.round(w*.4),Math.round(h*.4),stone ? .86 : .5])
    const rain = field(w,h,rand,[Math.round(24*scale),5,1],[Math.round(88*scale),8,.74])
    for (let i = 0; i < stain.length; i++) {
      const k = i*4
      const deposit = clamp((rain[i]+.5*stain[i]-.7)*1.6)
      const f = 13*stain[i]+8*rain[i]+(rand()-.5)*(stone ? 29 : 15)
      const tint = stone ? 3*stain[i]+7*deposit : -9*deposit
      const gain = .4+.6*clamp(p[k+1]/95)
      p[k] += gain*(f+tint)
      p[k+1] += gain*(f+6*deposit)
      p[k+2] += gain*(f-.6*tint)
    }
    c.putImageData(image,0,0)
  }
}

const finishes = new Map([
  ['granite_wall', [384, 3719, masonry]],
  ['granite_tile', [256, 7103, granite]],
  ['cobblestone_floor_01', [512, 7187, masonry]],
  ['sandy_gravel', [384, 1307, gravel]],
  ['marble_01', [384, 2221, marble, bridgeMarble]],
  ['stable_marble', [512, 6509, stableMarble]],
  ['wood_table', [384, 3571, timber]],
  ['herringbone_parquet', [512, 1171, parquet]]
])

export function textureCanvas(name) {
  if (!cache.has(name)) {
    if (name === 'limewash') cache.set(name, limewash())
    else if (/^ash[0-3]$/.test(name)) cache.set(name, ashlar(Number(name[3])))
    else if (/^(tower|bell|roof|dorm)$/.test(name)) cache.set(name, facade(name))
    else {
      const base = name === 'bridge_marble' ? 'marble_01' : name.replace(/(diff|nor_gl)$/, '')
      if (base === name || !finishes.has(base)) throw new RangeError(`Unknown surface: ${name}`)
      pair(base, ...finishes.get(base))
    }
  }
  return cache.get(name)
}
