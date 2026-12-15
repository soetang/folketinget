import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,MeshBasicMaterial,Texture} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {populateHerd} from '../src/ridebanen/herd.js'

const data=await readFile(new URL('../docs/assets/horse.glb',import.meta.url))
const model=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')

export function checkDrinkingNormals(){
 const out=new Group(),walkers=[]
 const geometry={paint:()=>new Texture(),shade:new MeshBasicMaterial()}
 const actors={walkers,movingRoots:new Map([[out,[]]])}
 const state={mode:'outside'}
 populateHerd(model.scene.getObjectByProperty('isMesh',true).geometry,geometry,actors,state,
  {out,movingObstacles:[],C:{position:{z:80}}})
 const pair=out.children.filter(m=>m.geometry.index&&m.geometry.attributes.normal).slice(0,2)
 assert.equal(pair.length,2)
 const initial=pair.map(m=>m.geometry.attributes.normal.array.slice())
 for(const t of [0,.5,2,7,18,3]){
  for(const update of walkers)update(t)
  for(const {geometry:g} of pair){
   // A full recomputation must not repair or change any saved corner.
   const reference=g.clone()
   reference.computeVertexNormals()
   assert.deepEqual(g.attributes.normal.array,reference.attributes.normal.array)
  }
 }
 pair.forEach((m,i)=>assert.notDeepEqual(m.geometry.attributes.normal.array,initial[i]))
}