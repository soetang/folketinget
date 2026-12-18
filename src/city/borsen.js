import * as T from 'three'

const P=Math.PI,brick=0xa2553d,stone=0xd6c4a4,shade=0x8c7662,pane=0x353639
const copper=0x74a393,seam=0x476f66,lead=0x444749

// Historic Børsen in the palace-aligned map frame. Local +X follows the
// 128 m ridge from the square. No street seeds, walking surfaces or barriers.
export function buildBorsen({obj,cube,plane}){
  const positions=[],colors=[],indices=[],matrix=new T.Matrix4(),tone=new T.Color()
  const transform=new T.Object3D(),point=new T.Vector3()
  const roof=new T.CylinderGeometry(1,1,1,3,1,false,P/2).rotateZ(P/2)
  const arch=new T.CircleGeometry(1,16,0,P)
  const put=wall(0,0,0)
  put(shade,64,.18,0,129,1.1,22)
  // Wall lines from way 25466204 (© OpenStreetMap contributors, ODbL).
  // The projecting plinth and copper eaves have their own spans.
  const width=20.66
  put(brick,64,5.25,0,128,9.5,width)
  put(copper,64,13,0,128,6,12.42,roof)
  put(seam,64,19,0,128,.22,.3)
  for(const s of [-1,1]){
    flank(wall(64,s*width/2,s<0?P:0))
    end(wall(64+s*64,0,s*P/2),s<0)
  }
  lantern(put)
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  obj(mesh,new T.MeshStandardMaterial({vertexColors:true}),136.9,0,-165.3,1,1,1,.60475)

  // One static batch. Use shallow relief for the masonry and flat inlays
  // for distant glazing, so the narrow window bars need no extra solids.
  function wall(x,z,yaw){
    const base=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z)
    return (color,u,y,v,w,h,d,g=cube,turn=0,pitch=0,roll=0)=>{
      transform.position.set(u,y,v)
      transform.scale.set(w,h,d)
      transform.rotation.set(pitch,turn,roll,'YXZ')
      transform.updateMatrix()
      matrix.multiplyMatrices(base,transform.matrix)
      const p=g.attributes.position,first=positions.length/3
      tone.set(color)
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray(positions,positions.length)
        tone.toArray(colors,colors.length)
      }
      for(const i of g.index.array)indices.push(first+i)
    }
  }

  function windowAt(draw,x,y,v,w,h){
    draw(shade,x,y,v,w+.32,h+.3,1,plane)
    draw(pane,x,y,v+.035,w,h,1,plane)
    draw(stone,x,y,v+.07,.11,h,1,plane)
    draw(stone,x,y+h*.14,v+.08,w,.11,1,plane)
    draw(stone,x,y-h/2-.06,v+.1,w+.4,.14,.24)
  }

  function flank(draw){
    const span=128/41
    for(let i=-20;i<=20;i++){
      const x=i*span
      windowAt(draw,x,2.38,.05,1.68,2.46)
      windowAt(draw,x,7.23,.05,2.13,3.54)
      draw(stone,x-span/2,7.22,.04,.22,4.6,.24)
    }
    for(const y of [4.52,9.86])draw(stone,0,y,.06,128,.38,.54)
    // Transverse roofs bite into the main pitch. Narrow standing seams
    // continue between the dormers up to the ridge.
    for(let i=-63;i<=63;i+=2)
      draw(seam,i,14.55,5.13-width/2,.07,.09,14,cube,0,.697)
    for(let i=-4;i<=4;i++)dormer(draw,i*14,i===0)
    for(let x=-49;x<=49;x+=14){
      draw(copper,x,12.02,-2.62,2.1,2.6,3)
      draw(seam,x,13.49,-2.64,3.2,.54,1.39,roof,P/2)
      windowAt(draw,x,12.34,-1.06,1.18,1.31)
    }
  }

  function dormer(draw,x,central){
    const width=central?9.5:5.6
    draw(brick,x,11.67,-2.36,width,3.4,5.1)
    draw(copper,x,14.28,-4.32,9,2,(width+.6)/Math.sqrt(3),roof,P/2)
    steps(draw,x,.23,13.2,width+.3,1.12)
    windowAt(draw,x,11.7,.26,2,2.08)
    if(central)for(const s of [-1,1])windowAt(draw,x+s*3,11.7,.26,2,2.08)
    draw(lead,x,14.35,.49,.8,1,1,plane)
  }

  function steps(draw,x,v,y,width,rise){
    for(let i=0;i<3;i++){
      const w=width*(1-i*.27),b=y+i*rise
      draw(brick,x,b+rise/2,v,w,rise,.44)
      draw(stone,x,b+rise,v,w+.31,.19,.63)
      for(const s of [-1,1]){
        const u=x+s*(w/2-.19)
        draw(stone,u,b+rise/2,v+.25,.22,rise,.18)
        draw(seam,u,b+rise+.29,v,.24,.52,.24)
      }
    }
    draw(stone,x,y+3*rise,v+.34,width*.19,rise*.46,1,arch)
    draw(brick,x,y+3*rise,v+.36,width*.15,rise*.35,1,arch)
    draw(seam,x,y+3.4*rise,v,.16,1.2*rise,.16)
  }

  function end(draw,west){
    steps(draw,0,0,10,19,3.15)
    for(const y of [1.1,4.5,9.88])draw(stone,0,y,.04,width+.4,.36,.56)
    for(const y of [2.28,3.4,5.94,7.26,8.58])draw(stone,0,y,.03,width,.12,.1)
    draw(stone,0,11.54,.24,19,.12,.1)
    for(const s of [-1,1]){
      for(const x of [3.3,9.25])draw(stone,s*x,5.25,.12,.36,9.5,.4)
      windowAt(draw,s*6.28,2.72,.23,3.14,2.17)
      windowAt(draw,s*6.28,7.22,.23,3.14,3.62)
      windowAt(draw,s*4.68,11.58,.36,1.85,1.98)
      draw(stone,s*2.52,7.2,.46,.54,5.36,.98)
    }
    draw(shade,0,7.32,.32,4.62,5.44,.68)
    draw(stone,0,7.3,.74,1.81,1.84,1,arch)
    draw(0x262428,0,7.3,.79,1.51,1.55,1,arch)
    draw(0x262428,0,5.81,.72,3.02,2.98,.24)
    draw(stone,0,5.81,.86,.12,2.98,.19)
    draw(stone,0,7.3,.86,3.24,.15,.19)
    draw(stone,0,9.91,.54,6.25,.47,1.32)
    for(const y of [11.53,14.74,17.78])windowAt(draw,0,y,.39,2.12,1.88)
    if(!west){
      draw(shade,0,2.29,.41,5.6,4.62,.92)
      draw(0x392c26,0,2.06,.92,3.08,4.16,.22)
      draw(stone,0,4.44,.7,6.12,.36,1.27)
      draw(lead,0,5.28,.97,3.36,.1,.11)
      for(let i=-4;i<=4;i++)draw(lead,i*.4,4.91,.97,.06,.82,.08)
    }else{
      draw(shade,0,-.08,9.5,7,4.55,20.55,cube,0,.219)
      for(const s of [-1,1])draw(stone,s*3.48,2.62,10.06,.53,.78,20.56,cube,0,.219)
    }
  }
}

// An open copper lantern and a tapering folded metal mast. The helical
// flutes are abstract roof geometry, without figures or heraldic emblems.
function lantern(put){
  const octagon=new T.CylinderGeometry(1,1,1,8)
  const drum=(m,y,h,r)=>put(m,64,y,0,r,h,r,octagon)
  drum(copper,20.1,9,3.85)
  for(const y of [24.5,29.3]){
    drum(lead,y,.3,4.26)
    drum(seam,y+.26,.25,4.02)
  }
  for(let i=0;i<16;i++){
    const a=i*P/8,r=i%2?3.48:3.76
    put(seam,64+r*Math.sin(a),26.91,r*Math.cos(a),.38,4.64,.52,octagon)
  }
  put(lead,64,31.29,0,1,3.5,1,new T.CylinderGeometry(1.84,4.35,1,8))
  const rings=[],faces=[],n=24
  for(let j=0;j<=48;j++){
    const t=j/48
    for(let i=0;i<n;i++){
      const a=i*2*P/n+t*P*2.7
      const r=(.14+1.98*(1-t)**1.17)*(1+.23*Math.cos(3*i*2*P/n))
      rings.push(r*Math.sin(a),32.16+t*21,r*Math.cos(a))
      if(j){
        const k=(j-1)*n+i,b=(j-1)*n+(i+1)%n
        faces.push(k,b,k+n,b,b+n,k+n)
      }
    }
  }
  const mast=new T.BufferGeometry()
  mast.setAttribute('position',new T.Float32BufferAttribute(rings,3))
  mast.setIndex(faces)
  put(0x626568,64,0,0,1,1,1,mast)
  drum(lead,54.45,3.1,.098)
  drum(0xcfaa52,53.35,.44,.28)
}
