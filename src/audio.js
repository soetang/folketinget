import {island, city, mid, railX} from './city/marble-plan.js'
import {eastPavilion, westPavilion} from './ridebanen/pavilion-plan.js'
import * as T from 'three'
import {onVisitorStep} from './navigation/visitor-stair.js'
import {officePlace} from './vandrehallen/office-plan.js'
import {onApproach,stairFlights,stairRun} from './navigation/elevation.js'
import {redX,redZ,inGroupRoom} from './navigation/red-route.js'

function redCarpet(x,z){
  return inGroupRoom(x) || Math.abs(redX-x)<.9 && z>redZ-35.63
}

function upperCarpet(x,z) {
  if (z< -62 && x>=26.05) return true // chamber, east of the reading rooms
  if (x>=48.25 && Math.abs(z+18.5)<6.6) return true // Samtaleværelset
  if (officePlace(z+18.5,x-41)) return true
  return onReadingRug(z+18.5,41-x)
}

function onReadingRug(u,v) {
  // The through room and both seating groups have rugs over parquet.
  // Use the same hall-local centres and spans as folketing-reading-room.js.
  return Math.abs(u+38.4)<7.22/2 && Math.abs(v-11.225)<6.54/2
    || Math.abs(u+49.91)<4.78/2 && Math.abs(v-20.1)<4.85/2
    || Math.abs(u+55.53)<4.04/2 && Math.abs(v-19.1)<5.87/2
}

function upperTimber(x,z) {
  if (z>14) return z>24 || x<32.15 // Landstingssalen and its reading room
  // The parquet starts at the clock door, then turns beside the chamber.
  return z< -52.8 && x<(z< -61 ? 26.05 : 33.5)
}

function onCarpet(state, x, z) {
  if (state.mode==='box') return z< -60.4
  if (state.mode==='royal') return royalCarpet(state.upper,x,z)
  if (state.mode==='red') return redCarpet(x,z)
  if (state.mode!=='inside' || state.stair || state.riding) return false
  return mainCarpet(state.upper,x,z)
}

function mainCarpet(upper,x,z) {
  if (upper) return upperCarpet(x,z)
  return Math.abs(x-49)<1.84 && z> -10.62 && z< -7.88
}

function visitorSteps(layer, x, z) {
  if (layer==='link') return z< -31.5 && z> -33.5
  if (layer==='gallery') return z< -58.5
  return onVisitorStep(layer,x,z)
}

function royalCarpet(upper,x,z) {
  if (upper) return x< -31.6 && z>7 && z<19
  return x> -31.32 && (Math.abs(z+52.6)<1.14 || Math.abs(x+20)<1.14)
}

function royalParquet(upper,x,z) {
  return upper && !(x< -31.6 && z> -65.4 && z< -25.4)
}

function onTimber(state, x, z) {
  if (state.mode==='royal') return royalParquet(state.upper,x,z)
  if (state.mode==='outside') return Math.abs(x)<2.23 && z> -78.5 && z< -42
  if (state.mode!=='inside') return false
  if (state.upper) return upperTimber(x,z)
  return z< -61.6 || x>45 && z> -11.5
}

function onSand(x, z) {
  return z>74 && Math.abs(x)<(z<98 ? 35 : 37.7)
    && (x/37.7)**2 + (Math.max(0,z-149)/15)**2 < 1
}

const hardFloor = {
  heelHz: 193, contact: 1, heelAttack: .004, edgeLevel: .06,
  rollHz: 940, rollLevel: .059, rollAttack: .011, rollDuration: .19,
}
const woodFloor = {...hardFloor, heelHz: 172}
const stairTread = {...hardFloor, heelHz: 237, contact: 1.11}
const carpetFloor = {
  ...hardFloor, heelHz: 119, contact: .41, heelAttack: .014, edgeLevel: .008,
  rollHz: 495, rollLevel: .024,
}
const sand = {
  heelHz: 132, contact: .62, heelAttack: .004, edgeLevel: .014,
  rollHz: 1890, rollLevel: .047, rollAttack: .035, rollDuration: .38,
}

function footstepProfile(carpet, steps, timber, sandy) {
  if (carpet) return carpetFloor
  if (steps) return stairTread
  if (timber) return woodFloor
  return sandy ? sand : hardFloor
}

export function createAudio(walkState,{C,height}){
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return () => {}
  const button = document.createElement('button'), style = document.createElement('style')
  style.textContent = `
    #walk-sound{position:fixed;right:26px;bottom:26px;z-index:2;width:46px;height:46px;
      justify-content:center;padding:0;border:1px solid #fff4;background:#17232dc9;
      box-shadow:0 3px 14px #0002;backdrop-filter:blur(14px)}
    #walk-sound:hover{background:#17232def}
    body.hide #walk-sound{display:none}
    @media(max-width:740px){#walk-sound{right:14px;bottom:24px}}`
  document.head.append(style)
  button.id = 'walk-sound'
  button.type = 'button'
  button.setAttribute('aria-label','Lyd')
  document.body.append(button)

  let ctx, master, noise, enabled = false, muteAt = 0
  let rumble, air, breeze, water, nextLap = 0
  let prevX, prevZ, prevWalk, stride, lastStep, foot = 1
  const voices = new Set()
  const vary = (lo, hi) => lo + Math.random() * (hi - lo)
  const smooth = T.MathUtils.smoothstep

  function gain(level, destination) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(destination)
    return node
  }

  function band(hz, pan, destination) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    if (ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      filter.connect(stereo).connect(destination)
    } else filter.connect(destination)
    return filter
  }

  // Random slices from one unpitched excitation buffer. No looping sources.
  function play(destination, time, duration) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.connect(destination)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start(time, vary(0, noise.duration - duration), duration)
  }

  // Overlap independent swells at roughly equal power. Only three persistent
  // filters; the moving listener controls their levels, not the carrier.
  const swell = new Float32Array([0,.38,.71,.92,1,.92,.71,.38,0])
  function bed(hz, pan, half) {
    const volume = gain(0, master), input = band(hz, pan, volume)
    let next = -1, target = -1
    return (time, level, reset) => {
      if (reset || Math.abs(target - level) > .0001) {
        target = level
        volume.gain.setTargetAtTime(level, time, reset ? .03 : .14)
      }
      if (reset || time >= next) {
        if (reset) {
          const first = gain(1, input)
          first.gain.setValueCurveAtTime(swell.subarray(4), time, half)
          play(first, time, half)
        }
        const fade = gain(0, input)
        fade.gain.setValueCurveAtTime(swell, time, 2 * half)
        play(fade, time, 2 * half)
        next = time + half
      }
    }
  }

  function init() {
    ctx = new Audio()
    master = gain(0, ctx.destination)
    noise = ctx.createBuffer(1, 7 * 24000, 24000)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    rumble = bed(148, 0, 2.79)
    air = bed(630, -.32, 2.21)
    breeze = bed(2350, .37, 1.67)
    water = gain(0, master)
  }

  function silence() {
    muteAt = 0
    for (const voice of voices) voice.stop()
    voices.clear()
    ctx.suspend()
  }

  function sync() {
    button.setAttribute('aria-pressed', String(enabled))
    button.title = enabled ? 'Slå lyden fra' : 'Slå lyden til'
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/>
      <path d="${enabled ? 'M15.5 9a4 4 0 0 1 0 6M18 5.5a8.5 8.5 0 0 1 0 13' : 'M16 10l5 5m0-5-5 5'}"/></svg>`
    if (!ctx) return
    const time = ctx.currentTime
    if (enabled && !document.hidden) {
      if (!muteAt) prevWalk = undefined
      muteAt = 0
      lastStep = -1
      nextLap = time
      ctx.resume()
      master.gain.setTargetAtTime(.64, time, .009)
    } else {
      master.gain.setTargetAtTime(0, time, .003)
      // Let the existing render tick finish the short de-click fade.
      if (document.hidden || ctx.state !== 'running') silence()
      else muteAt = time + .018
    }
  }
  button.addEventListener('click', () => {
    if (!ctx) init()
    enabled = !enabled
    sync()
  })
  document.addEventListener('visibilitychange', sync)
  sync()

  function pulse(bus, time, hz, level, attack, duration, pan) {
    const env = gain(0, bus)
    env.gain.setValueAtTime(0, time)
    env.gain.linearRampToValueAtTime(level, time + attack)
    env.gain.exponentialRampToValueAtTime(.00001, time + duration)
    play(band(hz, pan, env), time, duration)
  }

  // Kongeporten (including its two flagged aisles) and the bridge pavilions.
  function vault(x, z) {
    const gate = smooth(6.6 - Math.abs(x), 0, 2) * smooth(Math.min(z+78.5, -42-z), -3, 6)
    const p = x < 0 ? westPavilion : eastPavilion
    const arch = smooth(3 - Math.abs(Math.abs(x)-p.axis), 0, 1.5) * smooth(Math.min(z-p.gate, p.rear-z), -1, 3)
    return Math.max(gate, .83 * arch)
  }

  // Bleed a little street air through the east doorway on both sides.
  function streetExposure(x, z, outside) {
    const door = Math.hypot(x-54.5, z+18.5)
    if (outside) return .5 + .5*smooth(door, 0, 4)
    if (walkState.mode==='inside' && !walkState.upper) return .5 * (1-smooth(door, 0, 7))
    return 0
  }

  function ambience(time, x, z, outside, stone, carpet, reset) {
    const open = streetExposure(x, z, outside)
    const road = smooth(-z, 85, 140)
    const room = carpet ? .74 : 1
    rumble(time, .032*room + open*(.031 + .026*road - .019*stone), reset)
    air(time, .008*room + open*(.011 - .009*stone), reset)
    breeze(time, .0008 + open*.006*(1-.89*stone), reset)
    waterside(time, x, z, outside, stone, reset)
  }

  let wet = -1
  function waterside(time, x, z, outside, stone, reset) {
    // Sound comes from either open side,
    // biased towards the nearer rail; the far quay at -152.5 is more distant.
    const south = z > 0
    const d = south ? Math.max(0, island-z, z-city) : Math.max(0, z+152.5)
    const proximity = outside ? (1-smooth(d, 0, 31)) * (1-.7*stone) : 0
    if (reset || Math.abs(wet-proximity) > .005) {
      wet = proximity
      water.gain.setTargetAtTime(wet, time, .12)
    }
    if (proximity < .015 || time < nextLap) return
    playLap(time, x, z, south, d)
    nextLap = time + vary(.32, 1.27)
  }

  function playLap(time, x, z, south, d) {
    let dx
    if (south) {
      const rail = railX(Math.random() < .5+x*.06 ? 1 : -1, z)
      dx = rail - x
    } else dx = vary(-12, 12)
    const dz = south ? T.MathUtils.clamp(mid-z, -d, d) : -d
    const pan = .73 * (dx*Math.cos(walkState.yaw) - dz*Math.sin(walkState.yaw)) / Math.max(1, Math.hypot(dx,dz))
    const wash = vary(.48, 1)
    pulse(water, time, vary(330,580), .051*wash, .12, 1.55, pan)
    pulse(water, time+vary(.04,.21), vary(1150,2100), .017*wash, .048, .91, pan)
  }

  function onStoneApron(x,z) {
    return !walkState.upper && onApproach(x,z)
  }

  function onSteps(x, z, outside) {
    if (outside) return x>56.5 && x<63.5 && height(C.position)>0
    if (walkState.mode==='box') return z> -60.4
    if (walkState.stair || onStoneApron(x,z)) {
      const run = stairRun(z)
      return stairFlights.some(({start,going,count})=>run>=start && run<start+going*count)
    }
    return visitorSteps(walkState.visitorLayer, x, z)
  }

  function reflectionLevel(outside, stone, carpet, timber) {
    if (outside) return stone
    if (carpet) return .12
    return timber ? .44 : .72
  }

  function footfall(time, x, z, outside, stone, carpet, steps) {
    const timber = onTimber(walkState, x, z)
    const floor = footstepProfile(carpet, steps, timber, outside && onSand(x,z))
    const pitch = vary(.91, 1.09), weight = vary(.88, 1.09)
    const pan = (foot = -foot) * .12
    // Weight transfer: low heel, a harder edge, then the sole rolling off.
    pulse(master, time, floor.heelHz*pitch, .39*weight*floor.contact, floor.heelAttack, .225, pan)
    // The timber underneath carpet or stairs still colours the edge.
    pulse(master, time+.003, (timber ? 795 : 1490)*pitch,
      floor.edgeLevel*weight, .002, steps ? .078 : .12, pan)
    pulse(master, time+vary(.043,.085), floor.rollHz*pitch,
      floor.rollLevel*weight, floor.rollAttack, floor.rollDuration, pan)
    // Diffuse, decorrelated returns rather than a repeating delayed footstep.
    const reflection = reflectionLevel(outside, stone, carpet, timber)
    if (reflection > .15) {
      pulse(master, time+vary(.017,.029), 710*pitch, .047*reflection, .009, .23, -pan*4)
      pulse(master, time+vary(.036,.054), 365*pitch, .064*reflection, .021, .44+.36*stone, pan*3)
    }
  }

  function walkingDistance(x, z) {
    const distance = Math.hypot(x-prevX, z-prevZ), travel = walkState.walk-prevWalk
    prevX = x
    prevZ = z
    prevWalk = walkState.walk
    // Integrate actual travel, excluding map/seat changes and lift motion.
    if (!(travel>0 && distance>.0001 && distance<=travel+.001)) return 0
    if (walkState.riding || walkState.waiting || walkState.seatView) return 0
    return distance
  }

  function footsteps(time, x, z, outside, stone, carpet) {
    const distance = walkingDistance(x,z)
    if (!distance) {
      stride = .5
      return
    }
    const steps = onSteps(x,z,outside)
    stride += distance / (outside ? 2.85 : 1.5) * (steps ? 1.22 : 1)
    if (stride>=1 && time-lastStep>=.255) {
      footfall(time, x, z, outside, stone, carpet, steps)
      lastStep = time
      stride = Math.min(.25, stride-1)
    }
  }

  return function updateAudio() {
    if (muteAt && ctx.currentTime >= muteAt) silence()
    if (!enabled || document.hidden || ctx.state !== 'running') return
    const {x,z} = C.position, time = ctx.currentTime, outside = walkState.mode==='outside'
    const stone = outside ? vault(x,z) : 0
    const carpet = onCarpet(walkState, x, z)
    ambience(time, x, z, outside, stone, carpet, prevWalk===undefined)
    footsteps(time, x, z, outside, stone, carpet)
  }
}
