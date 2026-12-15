// A small tile of turbulence, amortized over all the samples through the cloud layer.
function turbulence() {
  const field = new Float32Array(257 * 257)
  let seed = 7167
  let amplitude = 1
  for (let shift = 5; shift >= 0; shift--) {
    const step = 1 << shift, n = 256 >> shift
    const lattice = new Float32Array(n * n)
    for (let i = 0; i < lattice.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      lattice[i] = (seed / 2147483648 - 1) * amplitude
    }
    for (let y = 0; y < 256; y++) {
      const row = (y >> shift) * n, next = (row + n) % lattice.length
      const t = (y & (step - 1)) / step, v = t * t * (3 - 2 * t)
      for (let x = 0; x < 256; x++) {
        const i = x >> shift, j = (i + 1) & (n - 1)
        const s = (x & (step - 1)) / step, u = s * s * (3 - 2 * s)
        field[y * 257 + x] += (lattice[row + i] * (1 - u) + lattice[row + j] * u) * (1 - v)
          + (lattice[next + i] * (1 - u) + lattice[next + j] * u) * v
      }
    }
    amplitude *= 0.62
  }
  // Duplicate the wrapping edges so each sample has four fixed offsets.
  for (let y = 0; y < 256; y++) field[y * 257 + 256] = field[y * 257]
  field.copyWithin(256 * 257, 0, 257)
  return field
}

function noise(field, x, y) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = x - i, v = y - j
  const p = (j & 255) * 257 + (i & 255)
  return (field[p] * (1 - u) + field[p + 1] * u) * (1 - v)
    + (field[p + 257] * (1 - u) + field[p + 258] * u) * v
}

const clamp = x => Math.max(0, Math.min(1, x))

function drawUpperSky(ctx, width, rows) {
  const image = ctx.createImageData(width, rows)
  const pixels = image.data
  const field = turbulence()
  const east = new Float32Array(width), north = new Float32Array(width)
  for (let x = 0; x < width; x++) {
    const angle = 2 * Math.PI * ((x + 0.5) / width - 0.5)
    east[x] = Math.cos(angle)
    north[x] = Math.sin(angle)
  }

  function shadeRow(y) {
    const elevation = (rows - y - 0.5) * 2 * Math.PI / width
    const h = Math.sin(elevation), r = Math.cos(elevation)
    const haze = Math.exp(-4.2 * h)
    // Use the direction of each ray, continuous at the wrap and the zenith.
    // Limit the distance through the layer as the ray approaches the horizon.
    const radius = 52 * r / (0.18 + 0.82 * h)
    for (let x = 0, p = y * width * 4; x < width; x++) {
      const dx = east[x], dz = north[x]
      // Directional light in panorama space after the scene background rotation.
      const sun = h * 0.778 - r * (0.195 * dx + 0.597 * dz)
      const glow = clamp(0.35 + 0.65 * sun)
      const aureole = 1 / (1 + 29 * (1 - sun))
      // Roll off the blue and green channels around the sun to preserve detail.
      const light = 44 * glow * glow + 126 * aureole
      let red = 25 + light + haze * (172 - 0.65 * light)
      let green = 85 + 0.94 * light - 16 * aureole + haze * (132 - 0.68 * light)
      let blue = 164 + 0.59 * light - 17 * aureole + haze * (65 - 0.57 * light)

      const u = radius * dx, v = radius * dz
      // Thin, wind-stretched streaks above the broken cloud deck.
      const streak = noise(field, 0.65 * u + 0.48 * v, 2.8 * v - 1.4 * u + 70)
      const veil = clamp(0.42 + 0.64 * streak) * (0.102 - 0.088 * haze)
      red += (236 - red) * veil
      green += (242 - green) * veil
      blue += (249 - blue) * veil

      // Bend the banks on two scales to break up regular shapes along the wind.
      const weather = noise(field, 0.54 * u - 0.36 * v + 80, 0.36 * u + 0.54 * v - 40)
      const detail = noise(field, 3.2 * u + 2.6 * v, 3.2 * v - 2.6 * u)
      const a = u + 21 + 5 * weather + 1.45 * detail
      const b = v + 88 + 2.3 * detail
      const mass = noise(field, a, b)
      const density = mass + 0.41 * weather + 0.10 * detail - 0.37 + 0.47 * haze
      if (density > 0) {
        // Estimate self-shadowing toward the light, with cool, denser undersides.
        const base = noise(field, a - 5 * dx * r - 1.6, b - 5 * dz * r - 4.9)
        const lit = clamp(0.83 + 0.51 * (mass - base) - 0.53 * density + 0.17 * glow)
        const depth = clamp(density * 1.65)
        const opacity = depth * (2 - depth) * (1 - 0.79 * haze)
        const bright = 147 + 12 * glow + 6 * aureole
        red += opacity * (bright + 86 * lit - red)
        green += opacity * (bright + 19 + 69 * lit - green)
        blue += opacity * (bright + 42 + 47 * lit - blue)
      }
      pixels[p++] = red
      pixels[p++] = green
      pixels[p++] = blue
      pixels[p++] = 255
    }
  }

  for (let y = 0; y < rows; y++) shadeRow(y)
  ctx.putImageData(image, 0, 0)
}

// A subdued lower hemisphere for glazing reflections.
function drawReflection(ctx, canvas, width, rows) {
  ctx.save()
  ctx.translate(0, canvas.height)
  ctx.scale(1, -1)
  ctx.drawImage(canvas, 0, 0, width, rows, 0, 0, width, rows)
  ctx.restore()
  const fade = ctx.createLinearGradient(0, rows, 0, canvas.height)
  fade.addColorStop(0, 'rgba(24,30,46,0)')
  fade.addColorStop(0.35, 'rgba(24,30,46,0.28)')
  fade.addColorStop(1, 'rgba(24,30,46,0.55)')
  ctx.fillStyle = fade
  ctx.fillRect(0, rows, width, rows)
}

export function skyCanvas() {
  const canvas = document.createElement('canvas')
  const width = matchMedia('(pointer: coarse)').matches ? 1024 : 2048
  canvas.width = width
  const rows = width / 4
  canvas.height = rows * 2
  const ctx = canvas.getContext('2d', { alpha: false })
  drawUpperSky(ctx, width, rows)
  drawReflection(ctx, canvas, width, rows)
  return canvas
}
