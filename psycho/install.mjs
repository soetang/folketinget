import {URL} from 'node:url'
import console from 'node:console'
import process from 'node:process'
import {readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
import {join} from 'node:path'

const [project, ...args] = process.argv.slice(2)
const delta = args.length ? args.map(Number) : [0,0,0]
if (!project || delta.length !== 3 || !delta.every(Number.isFinite))
  throw Error('Usage: node install.mjs PROJECT [dx dy dz]')
const read = file => JSON.parse(readFileSync(join(project,file),'utf8'))
const save = (file,data) => writeFileSync(join(project,file), JSON.stringify(data,null,2)+'\n')
const game = read('game.json')
const file = 'scenes/'+game.scene+'.scene.json'
const scene = read(file)
const camera = scene.entities.find(e=>e.components.Camera)?.components
if (!camera || game.rules !== 'game') throw Error('Expected blank template camera and game rules')
const origin = [41,10.1,-64.1].map((n,i)=>n+delta[i])
game.name = 'Folketingssalen'
game.description = 'WASD to walk · Arrows to look · R to reset · B for a guided return walk'
game.play.state = {origin,x:0,z:0,yaw:0,pitch:0,route:0}
game.play.controls = {
  move:true, look:true, cursor:'captured',
  actions:[
    {id:'reset',key:'KeyR',label:'Reset pose'},
    {id:'benchmark',key:'KeyB',label:'Benchmark walk'}
  ]
}
camera.Transform.translation = origin
camera.Camera.target = [origin[0],origin[1],origin[2]-1]
camera.Camera.fov = 54
mkdirSync(join(project,'routes'),{recursive:true})
copyFileSync(new URL('./benchmark.json',import.meta.url),join(project,'routes/benchmark.json'))
copyFileSync(new URL('./game.psy',import.meta.url),join(project,'scripts/game.psy'))
save(file,scene)
save('game.json',game)
console.log('Opening eye:',origin)
