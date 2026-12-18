// Inderhavnen, simplified from © OpenStreetMap contributors (ODbL).
// Retain the bends of 4218486 and 176964124 at the bridge. Split at
// intersections with 379095029, not at a fixed offset from the street.
// The east gap crosses a corner, so its retaining wall needs three points.
export const westGap=[[345.381,-306.447],[340.243,-333.63]]
export const eastGap=[[407.443,-345.745],[412.422,-320.806],[412.36,-318.656]]
const westSouth=[
  [367,55],[368,-56],[356,-57],[349,-176],[357,-208],[351.99,-235.841],
  [348.051,-292.299],[345.485,-305.899],westGap[0]
]
const westNorth=[
  westGap[1],[340.108,-334.342],[338.065,-341.216],[335.716,-347.472],
  [332.826,-353.261],[329.574,-358.055],[331,-364],[326,-366],[318,-361]
]
const eastNorth=[[386,-450],[407.041,-347.762],eastGap[0]]
const eastSouth=[
  eastGap.at(-1),[412.323,-317.388],[412.179,-312.441],[425.586,-300.757],
  [440,-194],[440,-186],[443,-169],[434,-160],[440,-110],[442,-94],[456,-30],[456,55]
]

export const west=[...westSouth,...westNorth]
export const north=[[276,-388],[290,-398],[291,-427],[274,-429],[275,-450]]
export const east=[...eastNorth,eastGap[1],...eastSouth]
export const harbour=[...west,...north,...east]
export const harbourRails=[westSouth,westNorth,north,eastNorth,eastSouth]
