import {islandBank,cityBank} from './waterfront-plan.js'
import {outerIsland,outerCity} from './south-bank.js'
import {squareKerb} from './square-plan.js'
import {harbour,west,north,east,harbourRails} from './harbour-plan.js'

// Each polygon ends exactly on the next reach. Leave the mouth of
// Børsgraven open between the harbour points at x=318 and x=276.
export function layWaterfront({lay,course,water,ash,surface,buildBankRail}){
  const reverse=path=>path.slice().reverse()
  // Continue the same reflective surface through both outer-city cuts.
  // buildSkirt supplies the walls and paving alongside these reaches.
  lay(water,[[...islandBank,...reverse(cityBank)],harbour,
    [[276,-500],[376,-500],east[0],north.at(-1)],
    [harbour[0],harbour.at(-1),[335,96],...reverse(outerCity),
      ...outerIsland,[267,96]]
  ],-1.9)
  const setts=surface('cobblestone_floor_01',1/4.5,1/4.5,0xe9e5e2)
  lay(setts,[
    [...islandBank,...reverse(west.slice(0,-1)),[175,55],[175,-78.5],
      [94,-78.5],...reverse(squareKerb),[-94,-78.5],[-129,-78.5],[-129,55]],
    [...cityBank,...north.slice(1),[-210,-450],[-210,55]],
    [...east,[460,55],[460,-450]]
  ])
  // Retain the quay below the deck, but interrupt the coping and
  // railings between the two abutments of each crossing.
  const shores=[islandBank,cityBank,west,north,east]
  course(shores,.22,-1.96,0,ash)
  const open=[
    islandBank.slice(0,5),islandBank.slice(5,11),islandBank.slice(11,15),islandBank.slice(15),
    cityBank.slice(0,6),cityBank.slice(6,11),cityBank.slice(11,17),cityBank.slice(17),
    ...harbourRails
  ]
  course(open,.27,0,.24,0xaaa49a)
  for(const path of open)buildBankRail(path)
}
