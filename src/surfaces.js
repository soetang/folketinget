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

function context(w, h = w) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d', {alpha: false})
}

// Interpolate periodic lattices a scanline at a time. Independent frequencies
// along the axes give either mineral clouds or long fibres and water stains.
function field(w, h, rand, ...layers) {
  const out = new Float32Array(w * h)
  for (const [nx, ny, gain] of layers) {
    const grid = new Float32Array(nx * ny)
    for (let i = 0; i < grid.length; i++) grid[i] = (rand() * 2 - 1) * gain
    const row = new Float32Array(nx + 1)
    for (let y = 0; y < h; y++) {
      const v = y * ny / h, top = Math.floor(v), t = v - top
      const a = top * nx, b = ((top + 1) % ny) * nx
      for (let j = 0; j < nx; j++) row[j] = grid[a+j] * (1-t) + grid[b+j] * t
      row[nx] = row[0]
      for (let x = 0; x < w; x++) {
        const u = x * nx / w, i = Math.floor(u)
        out[y*w+x] += row[i] + (row[i+1] - row[i]) * (u-i)
      }
    }
  }
  return out
}

function pair(key, n, seed, paint) {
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

// Individual blocks already carry the palace's varied stone colours.
function ashlar(index) {
  const w = 256, h = 160, c = context(w,h), rand = random(78641 + 7919*index)
  const image = c.createImageData(w,h), p = image.data
  const body = field(w,h,rand,[6,5,21],[14,11,23],[42,32,25],[109,87,23])
  const mica = field(w,h,rand,[98,72,1],[174,126,.64])
  for (let i = 0; i < body.length; i++) {
    const grain = 220 + body[i] + 42*(rand()-.5) - 77*Math.max(0, mica[i]-.43)
    p[i*4] = p[i*4+1] = p[i*4+2] = grain
    p[i*4+3] = 255
  }
  c.putImageData(image,0,0)
  return c.canvas
}

function masonry(n, rand, put) {
  const setts = n === 512
  const rows = setts ? 31 : 12, cols = setts ? 22 : 6
  const pitch = n/rows, step = n/cols
  const warp = field(n,n,rand,[9,8,1.3],[36,31,.85],[95,83,.51])
  const rock = field(n,n,rand,[10,13,9],[56,47,12],[144,153,16])
  const cuts = new Float32Array(cols+1), tone = new Float32Array(cols), tint = new Float32Array(cols)
  for (let row = 0; row < rows; row++) {
    const offset = (row%2*.5 + .21*rand())*step
    for (let j = 0; j < cols; j++) {
      cuts[j] = j ? (j + (rand()-.5)*.38)*step : 0
      tone[j] = (rand()+rand()-1)*(setts ? 30 : 27)
      tint[j] = (rand()-.5)*19
    }
    cuts[cols] = n
    for (let y = Math.ceil(row*pitch); y < (row+1)*pitch; y++) {
      const v = y - row*pitch
      for (let x = 0, i = y*n; x < n; x++, i++) {
        const u = (x + offset + warp[i] + n) % n
        let j = Math.min(cols-1, Math.floor(u/step))
        if (u < cuts[j]) j--
        else if (u >= cuts[j+1]) j++
        const a = Math.min(u-cuts[j], cuts[j+1]-u), b = Math.min(v,pitch-v)
        const grit = rand()-.5, chip = rock[i]*.024 + grit*.65
        const d = Math.min(a,b,(a+b)*.71 - (setts ? 1.17 : .62)) + chip
        const face = clamp((d-.27)/1.53)
        const rim = clamp((d-.15)/3)
        const height = (setts ? 1.36 : 2.45) * rim*(2-rim)
        const light = rock[i] + grit*31 + face*tone[j] - (1-face)*44 + 5*(face-rim)
        const warm = tint[j]*face
        put(i, (setts ? 153 : 119)+light+warm, (setts ? 140 : 100)+light,
          (setts ? 120 : 78)+light-.76*warm, height + rock[i]*.012 + grit*.22)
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
  const c = context(w,h), rand = random(seed)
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
  function courses(x,y,a,b,rows,cols) {
    const dx = a/cols, dy = b/rows
    rect('#63524b',x,y,a,b)
    for (let j = 0; j < rows; j++) {
      for (let i = -(j%2)*.5; i < cols; i++) {
        const u = x+Math.max(i,0)*dx, v = y+j*dy
        const l = Math.min(x+a,u+(i<0?.5:1)*dx)-u
        const m = 136 + Math.round((rand()+rand()-1)*31)
        rect(`rgb(${m+14},${m-5},${m-18})`,u,v,l-.84,dy-.92)
        rect('#ffe6cc53',u,v,l,1)
        rect('#ffe6cc3d',u,v,.85,dy)
      }
    }
  }
  if (name === 'tower') {
    courses(0,0,w,h,31,14)
    for (const x of [0,65,470,548]) {
      const a = x===0 ? 65 : x===548 ? 68 : x===65 ? 79 : 78
      courses(x,0,a,h,26,1)
      rect(blend(x,0,a,0,shade,shine,'#43373226','#32242a80'),x,0,a,h)
      ledge(x+2,98,a-4,19,'#bfb0a1')
      ledge(x+2,413,a-4,17,'#b8aa9a')
      capital(x+a/2,6,1.14)
      rosette(x+a/2,54,17)
      rosette(x+a/2,77,11)
      rect(shade,x+a-2,0,3,h)
    }
    for (const [y,b] of [[0,52],[289,79],[354,69],[424,151]]) {
      rect(blend(0,y,0,b,'#251d20a6','#39252200'),0,y,w,b)
    }
    // Radial voussoirs follow the modelled fan above the upper sash.
    for (let j = 0; j < 13; j++) {
      c.save()
      c.translate(308,119)
      c.rotate((j-6)*Math.PI/13)
      c.beginPath()
      c.arc(0,0,102,-Math.PI/2-.117,-Math.PI/2+.117)
      c.arc(0,0,69,-Math.PI/2+.117,-Math.PI/2-.117,true)
      c.closePath()
      c.fillStyle = blend(0,-102,0,32,j%2 ? '#a9907c' : '#927969','#675248')
      c.fill()
      c.restore()
    }
    for (const [r,b,color] of [[76,4,shade],[73,2,shine],[46,5,shade]])
      hoop(308,119,r,b,color)
    for (const [y,b,a] of [[150,135,86],[418,131,70]]) {
      rect('#352c2c',308-a/2-2,y-2,a+4,b+4)
      ledge(293-a/2,y-24,a+30,9,'#675650')
      rect(blend(0,y-15,0,27,shade,'#29212a00'),288-a/2,y-15,a+40,27)
    }
    ledge(144,286,326,9,'#604f48')
    rect(blend(0,510,0,65,'#35242300',shade),231,510,154,65)
  } else if (name === 'bell') {
    const copper = blend(0,0,w,0,'#47343b','#875e5b','#9c7169','#805957','#392d36')
    rect(copper,0,0,w,h)
    for (let j = 0; j < 19; j++) {
      rect('#2214244d',0,j*21,459,1.8)
      rect('#ffd9bd44',0,j*21+2,459,1.3)
    }
    for (const x of [0,413]) rect('#20172770',x,0,46,h)
    for (const x of [47,101,315,369]) {
      rect('#311e27bc',x,0,44,h)
      for (let j = 0; j < 15; j++) {
        const y = 63+j*21
        ledge(x+2,y,40,20,blend(0,y,0,19,'#aa7e74','#835c59','#634348'))
      }
      capital(x+22,21,.94)
      ledge(x-4,11,52,10,'#785150')
      ledge(x-2,55,48,7,'#91655f')
      ledge(x-3,379,50,12,'#825651')
    }
    // The opening is cut by the mesh: 2.56 m wide, spring line at row 144.
    for (const [r,b,v] of [[67,5,shade],[63,3,shine],[59,6,'#513639'],[54,5,'#32262c']]) {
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
    ledge(0,391,w,10,'#916259')
  } else {
    // Folded sheet roof and a recessed, round-headed dormer.
    const pitch = w/4
    for (let j = 0; j < 4; j++) {
      const x = j*pitch
      rect(j%2 ? '#69585c' : '#715e62',x,0,pitch,h)
      rect('#30202e80',x,0,2,h)
      rect(shine,x+2,0,1,h)
      rect('#31222c55',x,42+j%2*77,pitch,2)
    }
    if (name === 'dorm') {
      rect('#382e2e',23,97,146,143)
      for (const [r,b,v] of [[71,10,'#342527'],[64,9,'#866960'],[56,8,'#393231']])
        hoop(96,97,r,b,v)
      rect('#393c37',41,92,110,146)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = 45+i*26, y = 100+j*31
        rect('#9e9685',x-1,y-1,24,30)
        rect(blend(0,y,1,29,j%2 ? '#535d5f' : '#6a6e68','#30353a'),x,y,22,28)
      }
      for (const x of [22,153]) ledge(x,95,17,134,'#64514a')
      ledge(92,46,8,183,'#52483f')
      ledge(13,89,166,9,'#564640')
      ledge(0,229,w,23,'#524543')
    }
  }
  const image = c.getImageData(0,0,w,h), p = image.data
  const patina = field(w,h,rand,[17,11,12],[49,8,13],[139,6,7],[95,81,12])
  const gain = name === 'roof' ? .48 : 1
  for (let i = 0; i < patina.length; i++) {
    const f = gain*(patina[i]+(rand()-.5)*24)
    p[i*4] += f
    p[i*4+1] += f
    p[i*4+2] += f
  }
  c.putImageData(image,0,0)
  return c.canvas
}

const finishes = new Map([
  ['granite_wall', [384, 3719, masonry]],
  ['granite_tile', [256, 7103, granite]],
  ['cobblestone_floor_01', [512, 7187, masonry]],
  ['sandy_gravel', [384, 1307, gravel]],
  ['marble_01', [384, 2221, marble]],
  ['wood_table', [384, 3571, timber]],
  ['herringbone_parquet', [512, 1171, parquet]]
])

export function textureCanvas(name) {
  if (!cache.has(name)) {
    if (/^ash[0-3]$/.test(name)) cache.set(name, ashlar(Number(name[3])))
    else if (/^(tower|bell|roof|dorm)$/.test(name)) cache.set(name, facade(name))
    else {
      const base = name.replace(/(diff|nor_gl)$/, '')
      if (base === name || !finishes.has(base)) throw new RangeError(`Unknown surface: ${name}`)
      pair(base, ...finishes.get(base))
    }
  }
  return cache.get(name)
}
