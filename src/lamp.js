// Ridebanen, metres above the paving. Share one casting and one set of panes
// across both rows of lamps so obj() can instance them at flush time.
export function addLamps({T,box,cyl,orb,obj,block}){
  const iron=0x293734,edge=0x48605a,black=0x18211f,bronze=0xad874f,
        copper=0x426e64,seam=0x628a79

  // Rows: [height, radius, colour, distance from the post axis].
  // A moving centre lets small sections trace the stays and glazing bars.
  function sections(draw){
    const positions=[],colors=[],indices=[]
    function turn(n,rows,angle=0){
      const color=new T.Color(),sx=Math.sin(angle),sz=Math.cos(angle)
      for(let j=0;j<rows.length;j++){
        const [y,r,tint,offset=0]=rows[j],base=positions.length/3
        color.setHex(tint)
        for(let i=0;i<n;i++){
          const a=angle+i*2*Math.PI/n
          positions.push(offset*sx+r*Math.sin(a),y,offset*sz+r*Math.cos(a))
          colors.push(color.r,color.g,color.b)
          if(!j)continue
          const a0=base+i,a1=base+(i+1)%n
          if(rows[j-1][1])indices.push(a0-n,a1-n,a0)
          if(r)indices.push(a0,a1-n,a1)
        }
      }
    }
    draw(turn)
    const geo=new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    return geo
  }

  const casting=sections(turn=>{
    // Bell foot, reeded pedestal, turned collars and tapered shaft.
    turn(16,[
      [0,.19,black],[.056,.19,iron],[.073,.176,edge],[.087,.176,iron],
      [.1,.16,black],[.14,.154,iron],[.19,.124,edge],[.235,.117,iron],
      [.249,.129,edge],[.275,.129,iron],[.29,.109,black],[.798,.099,iron],
      [.816,.118,edge],[.842,.118,iron],[.856,.106,black],[.88,.113,iron],
      [.92,.107,edge],[.962,.078,iron],[.99,.066,black],
      [1.01,.082,iron],[1.028,.082,bronze],[1.04,.061,iron],
      [2.67,.042,iron],[2.68,.065,edge],[2.7,.065,iron],[2.71,.05,black],
      [2.76,.083,iron],[2.804,.089,edge],[2.862,.064,iron],
      [2.88,.072,bronze],[2.9,.072,iron],[2.91,.049,black],
      [3.022,.049,iron],[3.043,.114,edge],[3.055,0,iron]
    ])
    for(let i=0;i<12;i++)turn(4,[
      [.29,0,iron,.106],[.33,.012,edge,.108],
      [.754,.009,iron,.098],[.8,0,edge,.096]
    ],i*Math.PI/6)

    // Hexagonal sill and swept verdigris roof with rolled drip edge.
    turn(6,[
      [3.026,0,black],[3.047,.18,iron],[3.068,.217,edge],
      [3.094,.217,iron],[3.103,.202,bronze],[3.103,0,black]
    ])
    turn(6,[
      [3.615,0,black],[3.615,.283,iron],[3.651,.283,iron],
      [3.66,.301,bronze],[3.674,.317,black],[3.696,.317,edge],
      [3.715,.272,copper],[3.765,.204,copper],[3.84,.146,copper],
      [3.88,.107,seam],[3.88,0,iron]
    ])
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      // Curved stays leave daylight between the capital and the sill.
      turn(6,[
        [2.817,.016,iron,.06],[2.92,.013,edge,.11],
        [2.968,.014,iron,.143],[3.061,.019,iron,.165],
        [3.104,.018,edge,.197],[3.14,.013,iron,.202],
        [3.566,.013,iron,.256],[3.625,.022,edge,.264]
      ],a)
      turn(4,[
        [3.695,.009,edge,.311],[3.715,.008,seam,.272],
        [3.765,.007,seam,.204],[3.84,.006,seam,.146],[3.88,.004,edge,.105]
      ],a)
    }
    // Vented chimney, rain hat and a small gilt acorn.
    turn(12,[
      [3.872,.108,iron],[3.891,.114,edge],[3.901,.088,iron],
      [3.958,.088,black],[3.963,.132,iron],[3.98,.134,seam],
      [4.012,.07,copper],[4.023,.033,edge],[4.04,.033,iron],
      [4.055,.046,bronze],[4.088,.04,bronze],[4.135,0,bronze]
    ])
    for(let i=0;i<12;i++)turn(4,[
      [3.896,.008,edge,.088],[3.96,.008,iron,.088]
    ],i*Math.PI/6)
  })
  // Cool reflection below the eaves; warmer light through the lower glass.
  const panes=sections(turn=>turn(6,[
    [3.099,.196,0xa18a65],[3.165,.2045,0xf2d6a0],[3.32,.224,0xffefce],
    [3.5,.247,0xd7e3de],[3.585,.258,0xacbfbe],[3.62,.2625,0x718382]
  ]))
  const metal=new T.MeshStandardMaterial({
    vertexColors:true,flatShading:true,metalness:.28,roughness:.48
  })
  const opal=new T.MeshStandardMaterial({
    vertexColors:true,flatShading:true,roughness:.2,emissive:0xffda99,emissiveIntensity:.23
  })
  for(const sign of [-1,1]){
    for(const [q,z] of [[11,27],[9,54],[40,69],[40,107],[40,145],[12,172]]){
      const x=sign*q
      obj(casting,metal,x,0,z,1,1,1)
      obj(panes,opal,x,0,z,1,1,1)
      block(x,z,.38,.38)
    }
  }
}

