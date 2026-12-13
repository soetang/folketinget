// Build cloud relief once, then sample it along the rays of the panorama.
function cloudField() {
  const field = new Float32Array(512 * 512)
  let seed = 6211
  const jitter = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  const at = (x, y) => field[(x & 511) + ((y & 511) << 9)]
  for (let y = 0; y < 512; y += 32)
    for (let x = 0; x < 512; x += 32) field[x + y * 512] = jitter()

  let amplitude = 0.85
  for (let d = 16; d >= 1; d /= 2) {
    for (let y = d; y < 512; y += 2 * d) {
      for (let x = d; x < 512; x += 2 * d) {
        field[x + y * 512] = amplitude * jitter() + 0.25 * (
          at(x - d, y - d) + at(x + d, y - d) + at(x - d, y + d) + at(x + d, y + d))
      }
    }
    for (let y = 0; y < 512; y += d) {
      for (let x = y & d ? 0 : d; x < 512; x += 2 * d) {
        field[x + y * 512] = amplitude * 0.8 * jitter() + 0.25 * (
          at(x - d, y) + at(x + d, y) + at(x, y - d) + at(x, y + d))
      }
    }
    amplitude *= 0.64
  }
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    const u = x - i, v = y - j
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v)
      + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  }
}

export function skyCanvas() {
  const canvas = document.createElement('canvas')
  const width = matchMedia('(pointer: coarse)').matches ? 1024 : 2048
  canvas.width = width
  const rows = width / 4
  canvas.height = rows * 2
  const ctx = canvas.getContext('2d', { alpha: false })
  const image = ctx.createImageData(width, rows)
  const pixels = image.data
  const noise = cloudField()
  const clamp = n => Math.min(1, Math.max(0, n))
  const east = new Float32Array(width), north = new Float32Array(width)
  for (let x = 0; x < width; x++) {
    const angle = 2 * Math.PI * ((x + 0.5) / width - 0.5)
    east[x] = Math.cos(angle)
    north[x] = Math.sin(angle)
  }

  for (let y = 0, p = 0; y < rows; y++) {
    const elevation = (rows - y - 0.5) * 2 * Math.PI / width
    const h = Math.sin(elevation), r = Math.cos(elevation)
    const haze = Math.exp(-5.4 * h)
    const radius = 92 * r / (0.34 + 0.66 * h)
    for (let x = 0; x < width; x++) {
      const dx = east[x], dz = north[x]
      const sun = h * 0.778 - r * (0.195 * dx + 0.597 * dz)
      const glow = clamp(0.27 + 0.73 * sun)
      const aureole = 1 / (1 + 38 * (1 - sun))
      const light = 80 * glow * glow + 117 * aureole
      let red = 49 + light + haze * (105 - light * 0.55)
      let green = 68 + light * 1.12 + haze * (94 - light * 0.67)
      let blue = 121 + light * 1.14 + haze * (59 - light * 0.75)

      // Intersect a gently curved layer so distant banks flatten toward the horizon.
      const u = 256 + radius * dx, v = 256 + radius * dz
      const mass = noise(u, v)
      let density = mass - 0.18 + 0.38 * haze
      if (density > -0.36) density += 0.16 * noise(3 * u - 2 * v, 2 * u + 3 * v)
      if (density > 0) {
        // Sample toward the light at two depths for warm rims and cool, shaded bases.
        const du = -1.4 - 3.8 * r * dx, dv = -4.3 - 3.8 * r * dz
        const shade = 0.56 * noise(u + du, v + dv) + 0.44 * noise(u + 3 * du, v + 3 * dv)
        const lit = clamp(0.58 + 0.62 * (mass - shade) - 0.62 * density + 0.16 * glow)
        const cloud = 117 + 96 * lit + 23 * glow + 46 * aureole
        const t = clamp(density * 3.5)
        const alpha = t * (2 - t) * (1 - haze * 0.68)
        red += (cloud - red) * alpha
        green += (cloud + 7 - 6 * lit - green) * alpha
        blue += (cloud + 29 - 23 * lit - 12 * aureole - blue) * alpha
      }
      pixels[p++] = red
      pixels[p++] = green
      pixels[p++] = blue
      pixels[p++] = 255
    }
  }
  ctx.putImageData(image, 0, 0)

  // A subdued lower hemisphere for glazing reflections.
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
  return canvas
}