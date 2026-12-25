import assert from 'node:assert/strict'
import {checkWalkerShader} from './walker-shader.mjs'

export function checkRoomShaders(test,doors){
  test('shared room shaders keep every real point light before the unused slots',()=>{
    const {ground,interior,visitor}=doors
    for(const [scene,count] of [[ground,4],[interior,10],[visitor,2]]){
      const lamps=scene.getObjectsByProperty('isPointLight',true)
      assert.equal(lamps.length,10)
      for(const light of lamps.slice(0,count)){
        assert(light.decay>=0 && light.intensity>0 && !light.castShadow)
      }
      for(const slot of lamps.slice(count)){
        assert(slot.decay<0 && slot.intensity===0 && !slot.castShadow)
      }
    }
  })

  test('covered walker samples use the same interpolation in both shader stages',()=>checkWalkerShader(doors))
}
