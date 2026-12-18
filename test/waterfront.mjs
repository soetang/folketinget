import assert from 'node:assert/strict'

export function checkWaterfront(test,app,near){
  test('canal / stone, rail and recessed water on both banks',()=>{
    app.visit(0)
    const floor=(x,z)=>app.linkHit([x,.4,z],[0,-1,0],3)?.[1]
    // Independent stations along Vindebrogade, the square and Børsgraven.
    // The last two coordinates point one metre from the bank into the water.
    for(const [x,z,dx,dz] of [
      [-154.747,12,-1,0],[-179.657,1.5,1,0],
      [-22.5,-154,0,-1],[-55.5,-165.5,0,1],
      [244.5,-300.5,0,-1],[211,-329.5,0,1]
    ]){
      near(floor(x-dx,z-dz),0,.02,`missing quay at ${x}`)
      near(floor(x+dx,z+dz),-1.9,.02,`paved canal at ${x}`)
      assert(!app.valid(x+dx,z+dz),`walked on water at ${x}`)
      const rail=app.linkHit([x+dx,1.19,z+dz],[-dx,0,-dz],1.2)
      assert(rail && Math.hypot(rail[0]-x,rail[2]-z)<.12,`missing bank rail at ${x}`)
    }
    for(const x of [296,298])near(floor(x,-374.5),-1.9,.02,'closed canal mouth')
    assert(!app.linkHit([296,-1,-373],[2,0,-3],3.7),'wall across the mouth')
  })
  test('museum square / curved stable wall separates the street from the solid wing',()=>{
    app.visit(0)
    for(const [x,z] of [[-85,158],[-81,165]]){
      assert(!app.valid(x,z),'inside the stable range')
      assert(app.valid(-88,z),'street side of the bend')
    }
  })
  test('Stormbroen / west pavement supports both ends of the crossing',()=>{
    app.visit(0)
    for(const z of [211,233]){
      const hit=app.linkHit([-101,.3,z],[0,-1,0],3)
      near(hit?.[1],.046,.003,'Stormbroen west pavement')
    }
  })
  test('Knippelsbro / both quay rails return to the parapets',()=>{
    app.visit(0)
    // Independent intersections of the structural outline with 4218486
    // and 176964124. The last return is beyond the eastern quay bend.
    for(const [x,z,slope,side] of [
      [340.243,-333.63,.189,-1],[345.381,-306.447,.189,1],
      [407.443,-345.745,.2,-1],[412.36,-318.656,-.029,1]
    ]){
      const dz=1/Math.hypot(1,slope),dx=dz*slope
      const rail=d=>app.linkHit([x+side*d*dx-dz,1.19,z+side*d*dz+dx],[dz,0,-dx],2)
      assert(rail(.4),'missing quay return')
      assert(!rail(-.4),'rail across footway')
    }
  })
  test('Knippelsbro / traffic, walks, control towers and main piers',()=>{
    app.visit(0)
    // Four lanes and cycle lanes on 1694109, continuing across the
    // change of bearing on 1111604206 into Torvegade.
    const top=(x,z)=>app.linkHit([x,2,z],[0,-1,0],4)?.[1]
    for(const [x,z] of [[308.954,-313.372],[337.055,-318.789],
      [401.884,-330.49],[438.229,-335.933],[450.943,-338.594]]){
      for(const d of [-8.45,0,8.45])
        near(top(x+.17*d,z+.985*d),.014,.011,'road or cycle lane')
    }
    near(top(415.622,-322.807),.014,.011,'1111604205 crosses the kerb')
    for(const [x,z] of [[321,-315.75],[430,-334.76]]){
      for(const d of [-11.2,11.2])
        near(top(x+.17*d,z+.985*d),.135,.01,'approach walk')
    }
    // Independent stations inside 106463656 and 106463655; each
    // control house sits on its own side of the navigable channel.
    for(const [x,z] of [[347,-336.6],[397,-311.6]]){
      near(app.linkHit([x,12,z],[0,-1,0],4)?.[1],9.64,.01,'tower cap')
      const direction=x<370?1:-1
      const pier=app.linkHit([x+direction*8,-1.2,z],[-direction,0,0],8)
      assert(pier&&Math.abs(pier[0]-x)>2,'missing tower pier')
    }
  })
  // Independent centreline intersections with the quay walls, in palace metres.
  for(const [name,a,b,footway=6.3,bearing=1.2,probe=3] of [
    ['Højbro',[-136.065,-103.835],[-150.08,-117.06]],
    ['Holmens Bro',[35,-177.5],[29,-196]],
    ['Børsbroen',[189,-255.5],[159,-272]],
    ['Knippelsbro',[342.85,-319.835],[410.201,-331.929],11.3,1.7,2.3]
  ])test(`${name} / open approaches, deck and bearings`,()=>{
    app.visit(0)
    const length=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(const [[x,z],[u,v]] of [[a,b],[b,a]]){
      const dx=(u-x)/length,dz=(v-z)/length
      // Cross at coping and handrail heights. Below the soffit the first
      // hit must be the bearing, not the quay wall behind it.
      for(const y of [.12,1.19])
        assert(!app.linkHit([x-dx,y,z-dz],[dx,0,dz],2),`blocked approach at ${x}, ${y}`)
      // The west Knippelsbro pier begins 2.83 m from the quay.
      const hit=app.linkHit([x+probe*dx,-1.2,z+probe*dz],[-dx,0,-dz],probe)
      assert(hit,`no bearing at ${x}`)
      const inset=Math.hypot(hit[0]-x,hit[2]-z)
      near(inset,bearing,.25,`bearing at ${x}`)
    }
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    near(app.linkHit([x,.4,z],[0,-1,0],3)?.[1],.02,.012,'missing carriageway')
    near(app.linkHit([x,-1,z],[0,1,0],1)?.[1],-.76,.01,'missing soffit')
    near(app.linkHit([x,-1,z],[0,-1,0],2)?.[1],-1.9,.02,'dry span')
    // Knippelsbro includes two cycle lanes and four motor lanes.
    for(const side of [-1,1]){
      const d=side*footway/length
      const p=[x+d*(a[1]-b[1]),.4,z+d*(b[0]-a[0])]
      near(app.linkHit(p,[0,-1,0],1)?.[1],.135,.01,`missing footway ${side}`)
    }
    assert(!app.valid(x,z),'crossed the public walking boundary')
  })
}
