function sitter(person) {
  const p = { ...person, ...person.art }
  const { female = false, age = 58, hair = age > 60 ? '#8a8074' : '#503a2e' } = p
  const defaults = {
    female, age, width: 1, length: 1, jaw: 1, chin: 1, cheeks: 1, ears: 1,
    nose: 1, nostril: 1, eyes: 1, spacing: 1, lid: 1, brow: 1, arch: 0, mouth: 1, lips: 1,
    smile: 0, style: female ? 'bob' : 'side', hairline: 0, volume: 1, beard: 'none',
    beardSize: 1, glasses: 'none', rim: '#624938', collar: female ? 'pearls' : 'tie',
    turn: .62, tilt: 0, scale: 1, setting: 'plain', light: 0, iris: '#526065',
    hair, facial: hair, skin: '#d19372', suit: '#252931', tie: '#772930', shirt: '#f1ead6',
  }
  for (const key of Object.keys(defaults)) {
    if (p[key] === undefined) p[key] = defaults[key]
  }
  return p
}

function portraitSeed(p) {
  let seed = 5381
  for (const ch of String(p.id ?? p.name ?? '')) seed = Math.imul(33, seed) ^ ch.charCodeAt(0)
  return seed
}

// A small oil study, painted once into the material's own canvas.
// Work in a 400 by 500 design space. The eyes are the origin of the head.
export function portrait(person = {}) {
  const p = sitter(person)
  const canvas = document.createElement('canvas')
  canvas.width = 400
  canvas.height = 500
  const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
  let seed = portraitSeed(p)
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
  const brush = createBrush(c, rnd)

  // A wider composition needs a finer brush to keep the smaller features legible.
  if (p.paint) {
    p.paint(brush)
    finish(c, rnd, .55)
  } else {
    paintBust(p, brush)
    finish(c, rnd)
  }
  return canvas
}

function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16)
  const channel = s => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t)
  return '#' + (0x1000000 + (channel(16) << 16) + (channel(8) << 8) + channel(0)).toString(16).slice(1)
}

const black = '#100d15', ivory = '#fff3ce'
const dark = (a, t = .55) => mix(a, black, t)
const pale = (a, t = .45) => mix(a, ivory, t)

function palette({ skin, light, hair }) {
  const face = mix(skin, light < 0 ? '#d5dfe6' : '#ffbd5b', Math.abs(light) * .2)
  const lit = pale(face, .64), sun = pale(face, .88), red = mix(face, '#a33829', .56)
  const half = mix(face, '#6d3029', .46), shade = mix(face, '#391820', .78), deep = '#371819'
  const ash = mix(face, '#40404c', .48)
  const hairD = dark(hair, .72), hairL = pale(hair, .5)
  return { face, lit, sun, red, half, shade, deep, ash, hairD, hairL }
}

function createBrush(c, rnd) {
  function ramp(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  const grad = (x, y, u, v, ...colors) => ramp(c.createLinearGradient(x, y, u, v), colors)
  function mark(color, a, points, width) {
    c.beginPath()
    c.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) {
      const q = points[i]
      if (q.length === 2) c.lineTo(...q)
      else if (q.length === 4) c.quadraticCurveTo(...q)
      else c.bezierCurveTo(...q)
    }
    c.globalAlpha = a
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
    c.globalAlpha = 1
  }
  const fill = (color, ...q) => mark(color, 1, q)
  const wash = (color, a, ...q) => mark(color, a, q)
  const line = (color, a, w, ...q) => mark(color, a, q, w)
  function spot(x, y, rx, ry, color, a = 1, angle = 0, soft = true) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(rx, ry)
    c.beginPath()
    c.arc(0, 0, 1, 0, Math.PI * 2)
    c.fillStyle = soft ? ramp(c.createRadialGradient(0, 0, 0, 0, 0, 1), [color, color + '99', color + '00']) : color
    c.globalAlpha = a
    c.fill()
    c.restore()
  }
  const dab = (x, y, rx, ry, color, a, angle) => spot(x, y, rx, ry, color, a, angle, false)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  return { c, grad, fill, wash, line, spot, dab, rnd }
}

function paintBust(p, brush) {
  const { c, grad, fill, wash, line, spot, dab, rnd } = brush
  const pick = a => a[Math.floor(rnd() * a.length)]
  const clamp = x => Math.max(0, Math.min(1, x))
  const rad = Math.PI / 180
  const {
    female, age, width, length, jaw, chin, cheeks, ears, nose, nostril, eyes, spacing, lid, brow,
    arch, mouth, lips, smile, style, hairline, volume, beard, beardSize, glasses, rim, collar,
    turn, tilt, scale, setting, iris, hair, facial, suit, tie, shirt,
    bg = pick(['#646151','#704b3b','#515b55'])
  } = p
  const side = turn < 0 ? -1 : 1, t = Math.abs(turn), pose = (p.pose ?? -turn * .7) * side
  const old = clamp((age - 36) / 45)
  const { face, lit, sun, red, half, shade, deep, ash, hairD, hairL } = palette(p)
  const silkPattern = Math.floor(rnd() * 3)

  // Underpainting and planes of the skull. The near temple and far cheek
  // move at different rates as the sitter turns.
  const axis = 31 * t, tip = axis + 14 * t, ny = 39 * nose
  const mx = axis * .92, my = 65 + (ny - 39) * .63
  const cx = axis * .7, j = (female ? 54 : 60) * jaw, ch = 24 * chin
  const left = -80 + t * 7, right = 79 - t * 3, z = (cheeks - 1) * 32
  const eyeX = s => axis * .85 + s * 33 * spacing * (1 - .12 * t)
  const eyeW = s => eyes * (s < 0 ? 1 : 1 - .25 * t)
  const { comb, height, peakOffset, receding, ends } = haircut()

  paintLayers()

  function paintLayers() {
    if (side < 0) { c.translate(400, 0); c.scale(-1, 1) }
    ground()
    c.translate(200 - t * 9, 181)
    c.scale(scale, scale)
    c.save()
    costume()
    c.restore()
    c.rotate(tilt * side * rad)
    c.scale(width, length)
    backHair()
    model()
    eye(-1)
    eye(1)
    noseAndMouth()
    coiffure()
    whiskers()
    spectacles()
  }

  // Coloured ground, scumbled over the darker corners of the room.
  function ground() {
    c.fillStyle = grad(0, 50, 390, 350, dark(bg, .64), bg, dark(bg, .36), dark(bg, .81))
    c.fillRect(0, 0, 400, 500)
    spot(137, 178, 210, 265, pale(bg, .36), .74)
    spot(300, 228, 190, 210, black, .65)
    roomDetails()
    for (let i = 0; i < 620; i++) {
      const x = rnd() * 400, y = rnd() * 420, h = 2 + rnd() ** 2 * 51, w = 1 + rnd() * 16
      const k = Math.sin(y / 61 + x / 33) * h * .65
      wash(pick([pale(bg), dark(bg,.9), '#ae7850', '#99a59a']), rnd() * .111,
        [x, y], [x + w, y + 2], [x + w + k, y + h], [x + k, y + h - 4])
    }
  }

  function roomDetails() {
    const column = (x, w, top, bottom, color, a) => wash(color, a, [x, top], [x + w, top], [x + w, bottom], [x, bottom])
    if (setting === 'window') {
      column(0, 81, 0, 281, grad(0, 0, 0, 281, '#8a999d', '#eddcb3', bg), .8)
      for (const x of [36, 76, 86]) column(x, 6, 0, 287, dark(bg), .82)
      for (const y of [65, 216, 274]) column(0, 88, y, y + 6, dark(bg), .8)
      column(0, 100, 286, 293, pale(bg), .46)
    } else if (setting === 'panel') {
      for (const x of [18, 59, 328, 374]) column(x, 17, 0, 320, grad(x, 0, x + 17, 0, dark(bg), pale(bg,.22), bg, dark(bg,.65)), .87)
      for (const y of [22, 240, 254]) column(0, 400, y, y + 12, grad(0, y, 0, y + 12, dark(bg), bg, pale(bg,.27), dark(bg)), .7)
    } else if (setting === 'drape') {
      for (let i = 0; i < 6; i++) {
        const x = 225 + 31 * i
        wash(grad(x, 150, x + 46, 135, dark(bg), pale(bg, .16), dark(bg,.8)), .9,
          [x - 65, 0], [x + 12, 0], [x + 11, 138, x + 92, 361], [x + 17, 349], [x, 129, x - 65, 0])
      }
    }
  }

  // The cut of the coat and the shirt turn independently of the face.
  function costume() {
    c.transform(female ? .94 : 1.06, -.091 * pose, -.06 * pose, 1, 0, -3)
    const a = 31 * pose, b = 64 * pose
    const lightWool = mix(suit, '#abb7bd', .32), seam = dark(suit, .72)
    const linen = mix(shirt, '#414152', .46)
    woolCoat()
    const open = collar === 'open' || collar === 'pearls'
    if (collar !== 'crew') fill(grad(-68, 125, 57, 193, linen, shirt, linen, dark(linen)), [-65 + a, 119], [0, 91], [59 + a, 115], [b, 295])
    fill(grad(-49, 142, 43, 102, face, half, shade, deep), [-51, 54], [-51, 120, -62 + a, 122],
      open ? [a, 221] : [a + 5, 161], [56 + a, 121], [42, 112, 47, 54])
    spot(5, 106, 66, 34, deep, .71, -.1)
    if (collar === 'crew') {
      fill(grad(-130, 123, 80, 277, lightWool, suit, seam), [-117, 153], [-61, 110], [-52, 97], [-44, 177, 52, 162, 51, 101], [116, 153], [120, 350], [-120, 350])
      line(lightWool, .7, 4, [-53, 105], [-48, 180, 51, 175, 55, 107])
      return
    }
    if (collar === 'pearls') pearls()
    else if (!open) dressCollar()
    lapels()

    function woolCoat() {
      fill(grad(-183, 142, 169, 256, seam, lightWool, suit, seam, suit, seam),
        [-222, 360], [-194, 254, -204, 176, -148 + a, 157],
        [-120 + a, 146, -90 + a, 145, -53 + a, 109], [-42, 87], [42, 87],
        [69 + a, 130, 113 + a, 135, 163 + a, 163], [201 + a, 181, 190, 236, 228, 360])
      // The caller restores the drawing state after the coat.
      c.clip()
      for (const s of [-1, 1]) {
        const x = s * 156 + a
        wash(seam, .68, [x, 166], [x - s * 23, 205, x - s * 8, 251], [x - s * 10, 350], [x - s * 39, 350], [x - s * 19, 254, x, 166])
        for (let i = 0; i < 20; i++) {
          const dx = rnd() * 28, y = 172 + rnd() * 132
          line(i % 2 ? lightWool : seam, rnd() * .27, 1 + rnd() * 6, [x - s * dx, y], [x - s * (dx - 13), y + 31])
        }
      }
      // Broken reflected lights across each plane of wool.
      spot(-116 + a, 178, 76, 26, lightWool, .56, -.41)
      spot(135 + a, 198, 30, 66, lightWool, .22, -.45)
      spot(-103 + a, 259, 44, 99, seam, .68, -.75)
      for (let i = 0; i < 31; i++) {
        const x = rnd() * 283 - 143, y = 201 + rnd() * 121
        const w = rnd() * 16
        const dx = (x > 0 ? 1 : -1) * (18 + rnd() * 29)
        wash(i % 2 ? lightWool : seam, rnd() * .23, [x, y], [x + w, y + 4], [x + dx, y - 46], [x + dx - w, y - 33])
      }
    }

    function pearls() {
      for (let i = -10; i <= 10; i++) {
        const x = a + i * 4.3, y = 175 - .46 * i * i
        dab(x, y + 1, 2.8, 3.2, shade, .89)
        dab(x, y, 2.45, 2.45, linen, 1)
        dab(x - .65, y - .7, 1.5, 1.5, ivory, .94)
      }
    }

    function dressCollar() {
      const high = collar === 'high' || collar === 'cravat'
      const bow = collar === 'bow'
      const [top, spread, drop] = high ? [85, 12, 153] : [97, 28, 183]
      fill(grad(-60, top, 64, 148, linen, shirt, linen, dark(linen)), [-55, top], [a, top + 36, 50, top], [55 + a, 129], [a, 167], [-61 + a, 129])
      if (!bow) necktie()
      for (const s of [-1, 1]) {
        fill(grad(0, top, 0, 183, dark(linen,.5), shirt, linen), [s * 52, top], [s * 36 + a, 129, a + s * 6, 142],
          [s * spread + a, drop], [s * 58 + a, 128])
        line(ivory, .45, 2, [s * 51, top + 1], [a + s * 24, 136, a + s * 6, 142])
        if (bow) fill(grad(a, 129, a, 164, dark(tie), pale(tie, .19), tie, dark(tie)),
          [a, 146], [a + s * 34, 123, a + s * 39, 132], [a + s * 45, 168, a + s * 32, 163], [a, 155])
      }
      if (bow) dab(a, 150, 10, 12, tie, 1)
    }

    function necktie() {
      c.save()
      c.translate(a, 143)
      c.rotate(-pose * .17)
      const silk = grad(-18, 0, 17, 0, dark(tie), tie, pale(tie, .18), tie, dark(tie))
      fill(silk, [-8, 10], [-11, 112], [2, 149], [11, 112], [8, 12])
      if (collar === 'tie') {
        if (silkPattern === 1) for (let i = 0; i < 5; i++) {
          const w = 8 + i * .3
          line(ivory, .38, 1.8, [-w, 38 + i * 17], [w, 38 + i * 17 - w])
        }
        if (silkPattern === 2) for (let i = 0; i < 14; i++) {
          dab(i % 2 ? 3 : -4, 25 + i * 6, 1.6, 2, ivory, .42, .62)
        }
      } else {
        fill(silk, [-28, -6], [2, 15, 29, -7], [18, 76], [-19, 69])
        line(dark(tie), .68, 3, [-14, 23], [6, 32, 15, 42])
      }
      fill(grad(-13, 0, 15, 8, tie, pale(tie,.27), tie, dark(tie)), [-19, 1], [1, -8, 17, 1], [9, 19], [-7, 21])
      c.restore()
    }

    function lapels() {
      for (const s of [1, -1]) {
        const x = a + s * (90 + (width - 1) * 70 - pose * s * 16), end = b - s * 5
        fill(grad(x, 136, end, 294, s < 0 ? lightWool : suit, suit, seam), [a + s * 51, 100],
          [x, 137], [x - s * 16, 151], [x + s * 13, 154], [end, 326], [a + s * 38, 156])
        line(seam, .85, 2.5, [x, 137], [x - s * 16, 151], [x + s * 13, 154], [end, 326])
        line(lightWool, .55, 1.4, [x + s * 8, 155], [end, 319])
        wash(lightWool, s < 0 ? .43 : .15, [a + s * 50, 108], [x - s * 2, 135], [a + s * 60, 157], [end, 307])
      }
      dab(b, 323, 8, 8, seam, .9)
      line(lightWool, .83, 1.45, [b - 7, 322], [b - 5, 316, b + 3, 316])
      if (p.pocket) {
        fill(grad(0, 218, 0, 241, shirt, linen), [a + 73, 236], [a + 101, 218], [a + 108, 225], [a + 123, 219], [a + 125, 231])
        line(seam, 1, 5, [a + 70, 237], [a + 135, 230])
      }
      if (p.pin) {
        for (let i = 0; i < 4; i++) dab(a - 72, 177, 2, 8, '#d4af64', .9, i * Math.PI / 4)
        dab(a - 73, 176, 3, 3, ivory, 1)
      }
    }
  }

  function ear(s) {
    c.save()
    c.translate(s < 0 ? left + 9 * t : right - 4, 17)
    c.scale(s * ears * .85 * (s < 0 ? 1 + .13 * t : 1 - .7 * t), ears)
    fill(grad(13, -25, -5, 25, s < 0 ? lit : half, red, shade, half), [-6, -22],
      [4, -39, 19, -35, 18, -18], [17, 1, 10, 5, 10, 20], [10, 34, -6, 32, -6, 22])
    wash(deep, .63, [0, -17], [4, -31, 16, -27, 14, -17], [11, -7, 5, -12, 6, 5], [1, 13], [-3, 5])
    line(face, .83, 3.4, [8, 10], [4, 1, 6, -9, 12, -16])
    spot(5, 22, 6, 7, face, .8)
    spot(-4, 10, 10, 21, shade, .68)
    line(lit, .86, 1.5, [3, -27], [13, -34, 18, -26, 17, -17])
    if (female) dab(6, 25, 3.5, 4.2, ivory, .94)
    c.restore()
  }

  function model() {
    ear(1)
    c.save()
    fill(grad(left, 0, right, 14, shade, half, face, face, half, shade, deep),
      [left, -12], [left - 10, -82, -50, -109, 0, -111],
      [49, -113, 81, -83, right, -22], [right - 3, -6, right + 3 + z, 17, right + z, 29],
      [right - 2 + z, 41, j + 7 * t, 65, j - 1 + 8 * t, 74],
      [j - 7 + 8 * t, 90 + z, cx + ch + 12, 100, cx + ch, 106],
      [cx + ch - 6, 114, cx - ch * .6, 116, cx - ch, 109],
      [cx - ch - 21, 101 + z, -j + 9 * t, 88, -j + 5 * t, 70],
      [-j - 5 + 6 * t, 47, left + 6 - z, 33, left, -12])
    c.clip()
    spot(-14, -58, 89, 73, lit, .89, -.34)
    spot(-55, -78, 35, 40, hairD, .31)
    spot(4, -102, 41, 12, lit, .36)
    spot(7, 110, 67, 25, shade, .85)
    spot(-31, -56, 31, 28, sun, .52)
    spot(56 + axis * .35, -21, 33, 75, '#84291f', .38)
    spot(left + 18, -17, 21, 64, ash, .8)
    spot(left + 3, -38, 17, 66, lit, .38, .13)
    spot(66, 64, 42, 87, shade, .87)
    spot(74, 30, 8, 66, red, .6, .12)
    shadeCheeksAndChin()
    // Short, broken forehead furrows and crow's feet sit below the final glaze.
    for (let i = 0; i < 4; i++) {
      const x = axis - 46 - rnd() * 9, y = -29 - i * 7 + rnd() * 3
      for (let k = 0; k < 2; k++) line(k ? sun : shade, old * (.29 - i * .04), k ? 1.5 : .92,
        [x, y + k], [x + 25, y - 5 + k, axis - 11, y + 3 + k, axis + 24, y - 3 + k])
    }
    for (const s of [-1, 1]) {
      const w = 1 - Math.max(0, s) * .34 * t
      const x = mx + s * 16 * nostril * w, u = mx + s * 31 * mouth * w
      spot(u, my - 5, 6, 21, shade, .22 + old * .3, -.53 * s)
      line(shade, .13 + old * .31, 1.4, [x, ny + 1], [u, my - 13, u + s * 3, my + 11])
      line(s < 0 ? lit : half, .19 + old * .32, 2.8, [x + s * 5, ny + 2], [u + s * 4, my - 16, u + s * 5, my + 1])
      line(shade, .16 + old * .36, 1.3, [axis + s * 3, -10], [axis + s * 5, -18, axis + s * 3, -24])
    }
    for (let i = 0; i < 140; i++) {
      const x = -76 + rnd() * 154, y = -90 + rnd() * 200
      dab(x, y, 1 + rnd() * 7, .4 + rnd() * 2.8, pick([shade, red, sun, ash]), rnd() * .1, x * -.01 + rnd())
    }
    c.restore()
    ear(-1)
  }

  function shadeCheeksAndChin() {
    const cheek = axis - 42
    spot(cheek - 4, 22, 47, 42, red, .65)
    spot(cheek, 20, 33, 22, lit, .62, .2)
    spot(cheek - 3, 18, 19, 10, sun, .31, .15)
    wash(lit, .23, [cheek - 29, 11], [cheek + 17, 19], [cheek + 21, 31], [cheek + 4, 38], [cheek - 20, 24])
    spot(cheek - 20, 46, 37, 19, shade, .45, -.43)
    spot(cheek - 15, 71, 29, 24, face, .64, .5)
    spot(cheek - 26, 69, 20, 54, ash, .5, -.43)
    spot(axis + 31 - t * 9, 23, 24, 21, red, .7)
    spot(axis + 33 - t * 9, 18, 18, 9, face, .72, -.2)
    spot(mx - 2, 67, 45, 37, female ? face : ash, .53)
    spot(mx - 5, my - 9, 29, 16, face, .95)
    spot(cx - 2, 94, 37, 22, face, .84)
    spot(cx - 8, 91, 23, 11, lit, .68, -.1)
    spot(cx + 2, 109, 44, 10, shade, .8)
    spot(cx - 43, 92, 48, 14, shade, .63, .51)
    spot(cx + 39, 93, 30, 17, shade, .71, -.66)
    spot(cheek - 24, 37, 19, 41, lit, .26, -.41)
    spot(mx - 23, 72, 10, 19, face, .62, -.26)
  }

  function eye(s) {
    c.save()
    c.translate(eyeX(s), s * -.8 * t)
    c.scale(s * eyeW(s), eyes)
    const { glint, browLight, crease, lidLight, white } = s < 0
      ? { glint: 1, browLight: sun, crease: lit, lidLight: lit, white: '#c9b9a2' }
      : { glint: .68, browLight: face, crease: half, lidLight: face, white: '#ab8976' }
    const h = (female ? 6.25 : 5.2) * lid * (1 - old * .24) * (1 - Math.max(0, smile) * .15)
    spot(1, -3, 31, 22, deep, .91, -.1)
    spot(11, -7, 13, 14, deep, .44)
    spot(-14, -2, 12, 17, '#6d241e', .62)
    spot(6, 5, 19, 9, red, .53)
    spot(4, -15, 23, 7, browLight, .78, -.19)
    spot(1, -5, 16, 5, face, .81, -.12)
    spot(1, 10, 20, 5, face, .67)
    spot(-3, 8, 11, 6, ash, .25 + old * .3)
    line(crease, old * .7, 1.9, [-13, 10], [-3, 15, 6, 14, 14, 7])
    line(shade, .68, 1.7, [-14, 1], [-10, -9, 0, -13, 16, -6])
    line(lidLight, .61, 1.9, [-11, -2], [-2, -10, 7, -7, 12, -5])
    // Convex eyeball in the shade of the upper lid.
    c.save()
    const top = [[-14, 1.8], [-7, -h * 1.26, 4, -h * 1.05, 14, -.7]]
    fill(grad(0, -h, 0, h, shade, white, half), ...top, [7, h * 1.08, -6, h, -14, 1.8])
    c.clip()
    const x = -s * (t * 2.4 - (p.gaze ?? 0) * side * 4.5)
    dab(x, -.75, 5.9, 6.4, '#211c1c', 1)
    dab(x, -.8, 5, 5.5, iris, 1)
    line(pale(iris), .65, .95, [x - 3, 2.3], [x, 5.5, x + 3, 2])
    dab(x, -1, 3.4, 4.2, black, 1)
    c.restore()
    line('#301817', .94, female ? 2.1 : 1.55, ...top)
    line(deep, .73, 1.15, [8, -3], [12, -1, 18, -2])
    dab(x - s * 1.95, -1.65, 1.15, .95, '#fffefa', glint)
    dab(x + s * 2.5, 1.55, .65, .5, '#d6e0df', .66)
    line(deep, .68, 1, [-12, 2], [-2, h, 5, h, 14, -.7])
    line(lidLight, .68, 1.6, [-9, 4], [-1, h + 1.6, 7, h, 11, 2])
    line(shade, .26 + old * .44, 1.3, [-14, 4], [-10, 12, 5, 14, 14, 5])
    for (let i = 0; i < 3; i++) line(shade, .12 + old * .42, 1, [14, i], [19, i + 1, 26, 5 * i - 4])
    eyebrow()
    c.restore()
  }

  function eyebrow() {
    const browColor = dark(hair, .41)
    c.translate(0, -11 - (female ? 5 : 0) - arch)
    c.scale(1, brow * .87)
    const rise = 4 + 5 * arch
    wash(browColor, .83, [-21, -1], [-10, -6, 7, -rise - 8, 25, -rise + 5], [6, -rise - 1, -4, 3, -17, 4])
    for (let i = 0; i < 19; i++) {
      const u = rnd(), bx = -19 + 39 * u, y = -rise * u - 4 * Math.sin(u * Math.PI) + rnd() * 5
      line(i % 5 ? browColor : hairL, .58, .85, [bx, y], [bx + 6, y + u * 7 - 4])
    }
  }

  function noseAndMouth() {
    c.save()
    c.translate(axis, 0)
    const x = tip - axis, w = 16 * nostril
    spot(x * .5, 14, 10, 31, lit, .73, -.31 * t)
    wash(grad(0, -9, 2, ny, shade, half, shade), .61,
      [4, -10], [x + 6, ny - 17], [x + 11, ny - 7, x + 7, ny - 1], [x + 2, ny + 3], [x - 2, ny - 7], [1, 2])
    spot(x + 6, ny - 7, 12, 17, shade, .75, -.5)
    spot(x * .34, ny + 3, w + 4, 7, deep, .81, -.12)
    wash(shade, .96, [-w, ny - 3], [x + 1, ny - 9], [w + x * .4, ny - 6], [w + x * .24, ny + 1],
      [x - 1, ny + 5], [-w + 4, ny + 2])
    spot(-w + 7, ny - 5, 11, 9, face, 1)
    spot(-w + 5, ny - 6, 7, 5, lit, .78)
    dab(-w + 8, ny, 5.3, 2.1, deep, .94, .19)
    dab(w - 6 + x * .49, ny - 1, 4, 2, deep, .89, -.31)
    spot(x - 1, ny - 7, 13, 12, face, 1)
    spot(x - 3, ny - 8, 8, 7, sun, .87)
    spot(x * .5 - 3, 16, 5, 22, sun, .44, -.29 * t)
    line(half, .76, 1.2, [-w + 4, ny - 12], [-w - 3, ny - 6, -w + 2, ny])
    c.restore()

    c.save()
    c.translate(mx, my)
    c.rotate(-.05 * t)
    c.scale(mouth * (1 - .1 * t), lips)
    const end = -6 * smile / lips
    const lip = mix(face, female ? '#931c2a' : '#853632', female ? .8 : .59)
    spot(0, -12, 6, 10, shade, .47)
    line(lit, .68, 1.6, [-6, -7], [-4, -14])
    spot(0, 10, 20, 6, deep, .61)
    fill(grad(-18, -4, 20, 0, lip, dark(lip, .22), shade), [-27, end],
      [-18, end - 1, -12, -5, -4, -5], [1, -3], [6, -5], [23, end - 2], [26, end], [3, 5], [-15, 1])
    fill(grad(0, 0, 1, 8, lip, female ? mix(lip, face, .42) : face, half), [-24, end],
      [-9, 2, 9, 1, 25, end], [15, 4, 15, 8, 2, 8], [-12, 8, -12, 6, -24, end])
    line(deep, .94, 1.7, [-27, end + .8], [-22, end - 1, -7, 1, -3, 0], [3, 2, 7, 0], [22, end + .6, 26, end])
    line(sun, .62, 1.4, [-9, 4], [-4, 5, 1, 4])
    for (const s of [-1, 1]) spot(26 * s, end, 5, 4, shade, .87)
    c.restore()
  }
  // Comb a bundle of bristles along a quadratic arc. Clumps establish
  // volume before fine flyaway strokes catch the light.
  function lock(x, y, u, v, X, Y, spread, color, bright = 1) {
    const d = dark(color, .46), l = pale(color, .38)
    for (let i = 0; i < 17; i++) {
      const o = (rnd() - .5) * spread, n = (rnd() - .5) * spread
      const w = i < 6 ? spread * .29 : .3 + rnd() * 1.3
      line(pick([d, color, color, l]), (.23 + rnd() * .52) * bright, w,
        [x + n * .5, y + o * .5], [u + n, v + o, X + n * .88, Y + o * .79])
    }
  }

  function haircut() {
    switch (style) {
      case 'bald': return { comb: null }
      case 'recede': return { comb: sweepBack, height: 9, peakOffset: 1, receding: true }
      case 'crop': return { comb: sweepBack, height: 6, peakOffset: 1 }
      case 'slick': return { comb: sweepBack, height: 14, peakOffset: 1 }
      case 'wave': return { comb: wave, height: 24, peakOffset: 8 }
      case 'long': return { comb: sidePart, height: 14, peakOffset: 8, ends: 111 }
      case 'bob': return { comb: sidePart, height: 14, peakOffset: 8, ends: 73 }
      default: return { comb: sidePart, height: 14, peakOffset: 8 }
    }
  }

  function backHair() {
    if (!ends) return
    const halfWidth = 79 + volume * 24
    fill(grad(-105, 0, 105, 20, hair, hairD, hairD, dark(hair,.84), hair),
      [-halfWidth, ends], [-halfWidth + 18, ends - 42, -halfWidth - 37, -91, -23, -116],
      [88, -134, halfWidth, -63, halfWidth - 3, 10],
      [halfWidth - 5, 59, halfWidth + 6, ends - 11, halfWidth + 14, ends], [45, ends + 9], [0, 50], [-54, ends + 13])
  }

  function coiffure() {
    const nearTemple = left + 10 * t
    if (comb) {
      const y = -59 - hairline * 20 - (receding ? 16 : 0), x = axis * .57 - (ends ? 12 : 31)
      const top = -108 - height * volume, peak = axis * .66 + peakOffset
      // A soft scalloped edge: higher at the temples, low at the forelock.
      spot(peak - 2, y - 10, 58, 24, shade, .52)
      fill(grad(-60, -109, 52, -52, dark(hair,.18), hair, dark(hair, .33), hairD),
        [nearTemple - 12, -9], [-101, -75, -57, top - 4, 4, top],
        [54, top - 2, 89, -88, right + 1, -6],
        [right - 6, -33], [63, y - 28, 55, y - 9, peak + 18, y - 4],
        [peak + 7, y + 3, peak - 7, y - 3, x, y - 7],
        [x - 24, y - 17, nearTemple + 11, -47, nearTemple + 11, -23], [nearTemple + 10, 7], [nearTemple, -7])
      comb({ x, y, top, peak, nearTemple })
      spot(-40, -85, 51, 22, hairL, .32, -.68)
      spot(58, -43, 26, 42, hairD, .41)
    }
    temples(nearTemple)
  }

  function sweepBack({ y, top, peak }) {
    for (let i = 0; i < 16; i++) {
      const u = -55 + 7.5 * i
      const v = Math.max(top + 13 + u * u * .009, y - Math.min(7, Math.abs(u - peak) * .19) - rnd() * 5)
      lock(u, v, u - 11, Math.max(top + 4 + u * u * .006, v - 23), u * .83 - 13, top + 8 + u * u * .007, 10, hair, .57)
    }
    for (let i = 0; i < 7; i++) {
      const u = -55 + i * 17
      const v = Math.max(top + 23 + u * u * .009, y - Math.min(7, Math.abs(u - peak) * .19))
      lock(u, v, u - 8, v - 11, u - 13, v - 20, 10, hair, .58)
    }
  }

  function sidePart({ x, y, top, nearTemple }) {
    for (let i = 0; i < 10; i++) {
      const f = i / 9, h = top + 6 + f * (y - top - 13)
      lock(x - 4, h, x - 49, h + 1, nearTemple - 5 + f * 13, -28 + f * 13, 13, hair, .71)
      lock(x + 2, h, 36, h - 26 + f * 21, 70, -68 + f * 16, 16, hair, .71)
    }
    line(half, .4, 1.1, [x, y - 9], [x - 12, top + 18, x - 8, top + 5])
  }

  function wave(part) {
    sidePart(part)
    const { x, y } = part
    for (let i = 0; i < 5; i++) {
      lock(60 - i * 6, -75 - i * 8, 48, y + 14 - 5 * i, x - 5, y - 12 - i * 6, 14, hair, .8)
    }
  }

  function temples(nearTemple) {
    const bare = !comb
    for (const s of [-1, 1]) {
      const a = s < 0 ? nearTemple : right
      c.save()
      c.translate(a, 0)
      c.scale(s * (s < 0 ? 1 : 1 - t * .6), 1)
      if (bare || receding) {
        const rise = bare ? -50 + hairline * 9 : -73
        wash(grad(-16, 0, 19, 0, hairD, hair, hairD), .72, [-13, 11], [-8, -29, -17, rise, -24, rise - 13],
          [0, rise + 4, 16, -45, 12, -11], [0, -18], [-5, 7])
        lock(-17, rise, 6, rise + 21, 6, -19, 19, hair, .72)
        lock(-21, rise - 6, 1, rise + 4, 5, -25, 16, hair, .65)
      }
      lock(-9, -45, -1, -32, -9, 3, 13, hair, .58)
      if (ends) {
        const out = 18 * volume
        fill(grad(-25, 0, out + 9, 0, hairD, hair, dark(hair,.31), hairD),
          [-28, -78], [out + 22, -86, out + 8, 11, out, ends - 13],
          [out - 4, ends + 24, -23, ends + 26, -39, ends + 12], [1, ends - 24, -19, -11, -28, -78])
        for (let i = 0; i < 8; i++) {
          const u = -15 + i * 6
          lock(-26, -79, u + 11, -60, u, 5, 14, hair, .85)
          lock(u, 5, u + 11, ends - 9, u - 28 + rnd() * 16, ends + rnd() * 27, 16, hair, .85)
        }
        lock(-26, -76, -24, -23, -11, 0, 15, hairL, .61)
        lock(-12, 0, -21, ends - 14, -49, ends + 4, 14, hair, .59)
        spot(-7, 37, 20, 52, hairD, .5, -.11)
        spot(-4, 8, 21, 27, hairL, .42)
      }
      c.restore()
    }
  }

  function whiskers() {
    if (beard === 'none') return
    const d = dark(facial, .61)
    const long = beard === 'long'
    if (beard === 'chops') return sideburns(47)
    if (beard === 'full' || long) {
      sideburns(18)
      chinBeard(49)
    } else if (beard === 'goatee') {
      chinBeard(25)
    }
    moustache(beard === 'walrus' || long ? 19 : 6)

    function sideburns(offset) {
      for (const s of [-1, 1]) {
        const start = s < 0 ? left + 17 * t : right - 4
        const end = cx + s * offset
        fill(grad(start, 0, end, 98, d, facial, d), [start, -3], [start + s * 4, 65, end + s * 20, 107, end, 114],
          [end - s * 5, 82], [start - s * 30, 55, start - s * 12, 21, start - s * 8, -8])
        for (let i = 0; i < 6; i++) lock(start - s * i * 2, 4 + rnd() * 21, start - s * i * 4, 86, end + s * i * 5, 99 - i * 3, 18, facial)
      }
    }

    function chinBeard(span) {
      const h = 104 + (long ? 71 : 28) * beardSize, w = span * beardSize
      fill(grad(cx - w, 82, cx + w, 109, d, facial, pale(facial,.22), facial, d),
        [mx - w, 58], [mx - 9, 90, mx + 15, 80, mx + w, 59], [mx + w + 3, h - 19, cx + 12, h, cx, h],
        [cx - w + 7, h - 7, mx - w, 107, mx - w, 58])
      for (let i = -7; i <= 7; i++) {
        const f = i / 7
        lock(mx + w * f, my + 16 - 16 * f * f, cx + f * w * 1.1, h - 27, cx + f * w * .6 + rnd() * 14 - 7, h - 15 * f * f - rnd() * 10, 23, facial, .81)
        if (long) lock(mx + w * f * .8, my + 15, cx + f * w + 19, h - 59, cx + f * w * .6 - 4, h - 27 * f * f + rnd() * 14, 17, facial, .72)
      }
      if (long) {
        spot(cx - 22, 126, 26, 31, pale(facial), .43)
        spot(cx + 26, 106, 19, 37, dark(facial), .6)
      }
    }

    function moustache(drop) {
      for (const s of [-1, 1]) {
        const x = mx + s * 34 * mouth * beardSize, y = my + drop * beardSize
        fill(grad(mx, my - 18, x, y, d, facial, d), [mx, ny + 7], [x - s * 3, ny + 1, x, y], [mx, my - 2])
        for (let i = 0; i < 4; i++) lock(mx + s * 3, ny + 9 + i * 3, x - s * 12, my - 19 + i * 5, x - s * 3, y - i * 3, 10, facial)
      }
    }
  }

  function frameShape() {
    switch (glasses) {
      case 'round': return { radius: 22, ry: 21, wire: 1.9 }
      case 'square': return { radius: 26, ry: 17, wire: 3.2, corner: 7 }
      case 'rimless': return { radius: 26, ry: 15, wire: .74, stroke: '#e5d3b88a' }
      default: return { radius: 26, ry: 15, wire: 1.9 }
    }
  }

  function spectacles() {
    if (glasses === 'none') return
    const { radius, ry, wire, corner = ry, stroke = rim } = frameShape()
    for (const s of [-1, 1]) {
      const x = eyeX(s) + 2 * t, rx = radius * eyeW(s)
      line(dark(rim), 1, wire, [x + s * rx, -4], [s < 0 ? left + 5 * t : right, -10])
      c.beginPath()
      c.roundRect(x - rx, 3 - ry, rx * 2, 2 * ry, corner)
      c.fillStyle = '#b7d9de17'
      c.fill()
      c.strokeStyle = stroke
      c.lineWidth = wire
      c.stroke()
      line(ivory, .55, .97, [x - rx * .6, 5 - ry], [x - rx * .32, 3 - ry, x + 3, 3 - ry])
      line('#c4ecff', .28, 2.8, [x - rx * .64, -3], [x - rx * .8, 6])
    }
    line(rim, 1, wire + .5, [eyeX(-1) + 23, 0], [axis, -7, eyeX(1) - 22 * eyeW(1), -1])
  }
}

// Broken colour. Across the weave, clusters of parallel bristle marks
// carry a little pigment from a neighbouring stroke into the wet paint.
function finish(c, rnd, brushScale = 1) {
  const falloff = .158 * brushScale * brushScale
  const image = c.getImageData(0, 0, 400, 500)
  const out = image.data, src = out.slice()
  const brush = new Float32Array(65536)
  for (let i = 0; i < brush.length; i++) brush[i] = rnd() - .5
  for (let y = 0; y < 500; y++) {
    const v = (y - 206) / 320
    for (let x = 0; x < 400; x++) {
      const u = (x - 200) / 240
      const edge = u * u + v * v
      const relief = Math.min(1, edge * 3)
      const coarse = (((x + (y >> 1)) >> 3) + ((y - (x >> 2)) >> 4) * 211) & 65535
      const n = (((x + (y >> 1)) >> 1) + ((y - (x >> 1)) >> 3) * 257) & 65535
      const b = brush[n] + .64 * brush[coarse], r = brush[(n + 1779) & 65535] + .6 * brush[(coarse + 713) & 65535]
      const i = (x + y * 400) * 4
      const reach = (2.3 + relief * 4) * brushScale
      const dx = Math.min(399, Math.max(0, x + Math.round(reach * b)))
      const dy = Math.min(499, Math.max(0, y + Math.round(reach * r)))
      const j = (dx + dy * 400) * 4
      const grain = (brush[(i * 13 + y) & 65535] + .02) * 13 + ((x ^ y) & 1) * 3 - 1.5 + b * 9 + r * 5 + brush[coarse] * 5
      const value = 1.035 - edge * edge * falloff
      const amount = .33 + relief * .16
      for (let k = 0; k < 3; k++) out[i + k] = (src[i + k] + (src[j + k] - src[i + k]) * amount) * value + grain * brushScale
    }
  }
  c.putImageData(image, 0, 0)
}
