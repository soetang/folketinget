// The two royal scenes are submitted together around the stair well.
// Scan them in one tree without reparenting either scene.
import {Box3,Vector3} from 'three'
import {scan} from './coplanar.mjs'

const regions={
  stables:[['out'],49,0,129.8,84.21,6,135.3],
  northFlight:[['ground'],38.96,3.55,-41,43.04,8.48,-26.95],
  southFlight:[['ground'],38.96,3.55,-10.05,43.04,8.48,4],
  jamb:[['arrival'],-41.001,2.8,6.001,-40.999,7.9,6.079],
  divider:[['arrival'],-34.351,5.91,13.36,-34.349,8.27,17],
  landing:[['arrival','suite'],-37.3,8,13.18,-34.2,8.51,18.9]
}

export function inspect(doors,name,custom=[]){
  const [names,...bounds]=custom.length?[[name],...custom]:regions[name]??[]
  if(!names||bounds.length!==6||!bounds.every(Number.isFinite)||bounds.slice(0,3).some((v,i)=>v>=bounds[i+3]))
    throw Error('Expected '+Object.keys(regions).join(', ')+' or scene xmin ymin zmin xmax ymax zmax')
  const scenes=names.map(key=>doors[key])
  if(!scenes.every(s=>s?.isScene))throw Error('Expected a scene: '+names)
  const box=new Box3(new Vector3(...bounds),new Vector3(...bounds.slice(3)))
  return scan(scenes,box)
}

export function survey(doors){
  const results={}
  for(const name of Object.keys(regions)){
    const {triangles,hits}=inspect(doors,name)
    console.log(`SCAN ${name}: ${triangles} triangles, ${hits.length} overlap fragments (geometry only)`)
    results[name]=hits
  }
  return results
}
