import {folketingPier,landstingPier} from './landing-plan.js'
import * as T from 'three'
import {sculpture} from '../render/sculpture.js'

const P=Math.PI

// At the fixed 4.70 m spring the two landings read as 22% dark stone,
// 15% carved foot, 43% drum and 20% capital. The step fits just inside
// the two strips of mosaic centred 55 cm off the chamber column axis.
export function buildLandingColumns({obj,cyl,paint,shadow},shaft){
  const stone=new T.MeshStandardMaterial({map:stoneMap(paint),vertexColors:true,roughness:.43})
  const drum=shaft.clone()
  drum.map=paint(512,768,c=>{
    c.drawImage(shaft.map.image,0,0)
    // Keep the joint and a faint ground under the coarser figure.
    c.fillStyle='#b5afa79c'
    c.fillRect(0,0,512,454);c.fillRect(0,457,512,311)
    c.translate(512,0);c.rotate(P/2)
    veins(c,0,455,39)
    veins(c,457,768,73)
  })
  drum.map.anisotropy=8
  drum.onBeforeCompile=stone.onBeforeCompile=shaft.onBeforeCompile

  for(const x of [folketingPier,landstingPier]){
    obj(landingStone(x<0),stone,x,0,0,1,1,1)
    cyl(drum,x,2.775,0,.371,2.04,.349,32,x*.43)
    shadow(x,0,1.67,1.67,.052)
  }
}

// Broken seams across the foot, along the shaft. Restart the veins
// on the far side of the fine horizontal joint between the drums.
function veins(c,start,end,seed){
  const next=()=>(seed=seed*16807%2147483647)/2147483647
  c.save();c.beginPath();c.rect(start,0,end-start,512);c.clip()
  // Follow a few long faults with short, much less regular tributaries.
  for(let i=0;i<12;i++){
    const ink=i%3?'#443d41':'#69503a'
    let y=next()*512,slope=(next()-.5)*.4
    const path=[]
    for(let x=start;x<end+3;x+=3){
      slope=.92*slope+(next()-.5)*.23
      y+=3*slope+(next()-.5)*3
      path.push(y)
    }
    for(let j=0;j<5;j++)fissure(c,start,path,ink,j,next)
  }
  c.restore()
}

function fissure(c,start,path,ink,j,next){
  const a=j?Math.floor(next()*path.length):0
  const b=j?Math.min(path.length,a+6+next()*32):path.length
  let offset=0,drift=(next()-.5)*3
  c.beginPath()
  for(let k=a;k<b;k++){
    c.lineTo(start+3*k,path[k]+offset)
    drift=.86*drift+(next()-.5)*.8
    if(j)offset+=drift*2
  }
  const r=j?.3+next()*.6:.6+next()
  for(const [w,col] of [[22,ink+'0e'],[5,ink+'22'],[1.6,j===4?'#fff8e690':ink+'63']]){
    c.strokeStyle=col;c.lineWidth=w*r;c.stroke()
  }
}

function stoneMap(paint){
  const map=paint(512,1024,c=>{
    c.fillStyle='#d8d2c8';c.fillRect(0,0,512,1024)
    veins(c,0,512,81)
    // A separate polished, densely flecked stone below the pale slab.
    const grit=c.createImageData(512,512)
    let seed=127
    const next=()=>(seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<grit.data.length;i+=4){
      const k=73+72*(next()+next()),ochre=next()*10
      grit.data[i]=k+ochre
      grit.data[i+1]=k
      grit.data[i+2]=k-4
      grit.data[i+3]=255
    }
    c.putImageData(grit,0,512)
  })
  map.wrapS=T.RepeatWrapping;map.anisotropy=8
  return map
}

function landingStone(folketing){
  const s=sculpture((rgb,n,i,t)=>{
    // Bounce off the paving is weaker deep under the curled lips.
    const k=t*(.84+.16*n.getY(i))
    rgb.push(k,k*1.04,k*1.15)
  })
  pedestal(s)
  foot(s,folketing)
  capital(s,folketing)
  const g=s.cast(),p=g.attributes.position,uv=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    // Saw through the relief in horizontal beds; the ivory capital
    // samples a single quiet patch instead of the veined figure.
    if(y>3)uv.push(.5,.75)
    else uv.push(x+.83*z,y<1.058?.01+.45*y:.54+.56*(y-1.06))
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  return g
}

function around(s,n,draw,offset=0){
  for(let i=0;i<n;i++){
    const a=offset+i*2*P/n
    s.pose(new T.Matrix4().makeRotationY(a),()=>draw(i))
  }
}

// Profiles run from the paving upward: height, half-width, light,
// fraction of the way from a turned section out to a square corner.
function turned(s,rows){
  s.sheet(rows.length,32,(i,j)=>{
    const a=i*P/16,x=Math.sin(a),z=Math.cos(a)
    const [y,r,t=1,f=0]=rows[j],w=r*(1-f+f/Math.max(Math.abs(x),Math.abs(z)))
    return [w*x,y,w*z,t]
  },true)
}

function square(s,rows){
  around(s,4,()=>s.sheet(rows.length,2,(i,j)=>{
    const [y,r,t=1]=rows[j]
    return [i?r:-r,y,r,t]
  }))
}

function pedestal(s){
  square(s,[[.022,.46,.64],[.221,.46],[.233,.457,1.24],[.242,.441,1.4],
    [.247,.44,.68],[.266,.44],[1.041,.44],[1.057,.44,.65]])
  square(s,[[1.057,.44,.52],[1.06,.441,.59],[1.069,.446],[1.088,.446],[1.094,.44,.68],
    [1.102,.448],[1.14,.448],[1.155,.436,1.14],[1.155,.36,.53]])
}

function foot(s,folketing){
  turned(s,[[1.145,.414,.66,.92],[1.234,.398,.48,.56],[1.298,.403,.51,.28],
    [1.318,.425,.96,.16],[1.339,.425],[1.352,.399,.52],[1.461,.399,.55],
    [1.481,.441,.91],[1.553,.441],[1.564,.424,.72],[1.58,.416,.45],
    [1.596,.422,.83],[1.61,.44],[1.638,.45],[1.669,.449],[1.699,.434,1.12],
    [1.719,.405],[1.73,.395,.64],[1.743,.408],[1.758,.407],[1.77,.385],[1.77,.355,.57]])
  around(s,4,()=>{
    swag(s,folketing)
    for(const side of [-1,1]){
      curl(s,side,.269,1.399,.43,folketing?.094:.101)
      // The Folketing foot sweeps into broad leaves; the opposite
      // block has slender drooping fruit stems in the same recess.
      if(folketing)footLeaf(s,side)
      else pendant(s,side)
      for(const x of [.046,.137]){
        const z=Math.sqrt(.404**2-x*x)
        s.form([[1.346,side*x,z,.03,.021],[1.379,side*x,z,.047,.034],
          [1.431,side*x,z,.046,.039],[1.468,side*x,z,.035,.023]],8)
      }
    }
  })
  around(s,4,()=>cornerFoot(s,folketing),P/4)
}

// From the supporting root over the crest, then back under itself.
// A full rounded return stands clear of the recessed ground.
function curl(s,side,x,y,z,r){
  const path=[]
  for(let i=0;i<=18;i++){
    const t=i/18,a=8.7*t-.4,d=r*(1.22-1.18*t)
    const w=r*(.33-.17*t+.14*t**8)
    path.push([side*(x+d*Math.cos(a)),y+d*Math.sin(a),z+.035*t,w,w*1.36])
  }
  path.push([side*(x-.012),y+.006,z+.016,.017],[side*(x-.014),y-.012,z-.014,.01])
  s.roll(path,1.07,6)
}

function cornerFoot(s,folketing){
  // The diagonal carries the two adjoining volutes. At Landsting the
  // projecting point hangs above a cluster rather than spreading out.
  const heel=folketing?.586:.494
  s.form([[1.148,0,heel-.021,.091,.048],[1.206,0,.505,.084,.085],
    [1.314,0,.485,.08,.096],[1.352,0,.514,.116,.103],
    [1.455,0,.521,.102,.094],[1.5,0,.466,.079,.063],[1.517,0,.407,.031,.023]],10,.91)
  for(const a of [-1,0,1]){
    const x=a*.066
    s.roll([[x,1.147,heel-.04,.012],[x,1.175,heel-.02,.034,.061],
      [x*.81,1.224,.526,.026,.057],[x*.5,1.292,.545,.018],
      [x*.36,1.346,.569,.024],[x*.3,1.392,.548,.02]],1,6)
    if(!folketing)berry(s,x,1.178,.578-Math.abs(x),.038)
  }
  if(!folketing)s.roll([[0,1.244,.552,.01],[0,1.295,.613,.036],
    [0,1.373,.607,.043],[0,1.461,.558,.029]],1.07)
}

function footLeaf(s,a){
  for(const x of [.056,.141,.217]){
    const h=1.204+x*.35
    s.roll([[a*(x-.033),h-.022,.389,.006],[a*x,h,.425,.023,.037],
      [a*(x+.021),h+.043,.412,.035,.041],[a*(x+.048),h+.086,.365,.013]],.92,7)
    s.roll([[a*x,h,.454,.004],[a*(x+.013),h+.022,.459,.007],
      [a*(x+.04),h+.056,.421,.003]],1.17,5)
  }
}

function pendant(s,a){
  s.roll([[a*.245,1.386,.436,.009],[a*.229,1.295,.402,.018],
    [a*.176,1.25,.408,.013],[a*.095,1.229,.412,.008]],.76)
  for(let i=0;i<5;i++){
    const x=.061+.037*i
    berry(s,a*x,1.191+.068*(i/4)**2,.437-.05*i/4,.021)
  }
}

function berry(s,x,y,z,r){
  s.form([[y-r,x,z,.004,.004],[y-r*.36,x,z,r,r],
    [y+r*.4,x,z,r,r],[y+r,x,z,.005,.005]],6)
}

function swag(s,folketing){
  const path=[]
  const count=folketing?3:5
  for(let i=-count;i<=count;i++){
    const u=i/count,x=u*.305,y=1.194+.119*u*u,z=.417-.079*u*u
    path.push([x,y+.035,z-.009,folketing?.039:.017])
    if(folketing){
      s.roll([[x*.74,y+.089,z-.055,.027],[x*.87,y+.044,z,.055],
        [x,y+.006,z+.008,.049],[x,y-.025,z-.037,.017]],.97,6)
    }else{
      berry(s,x,y+.015,z,.033)
      if(i%2)berry(s,x-.022,y+.044,z+.008,.022)
    }
  }
  s.roll(path,.79,6)
}

function capital(s,folketing){
  turned(s,[[3.779,.34,.44],[3.78,.372,.58],[3.793,.386],
    [3.813,.388],[3.825,.38],[3.858,.38],[3.87,.386,.7],
    [4.027,.417,.55],[4.044,.451,.82],[4.053,.459],[4.1,.459],
    [4.111,.443,.7],[4.126,.428,.52],[4.315,.45,.56,.27],
    [4.375,.466,.84,.42],[4.39,.471,.9,.57],[4.518,.476,.64,.92],
    [4.566,.481,.8,1]])
  square(s,[[4.554,.467,.69],[4.571,.492],[4.593,.492],[4.606,.484,.69],
    [4.615,.492],[4.697,.492],[4.709,.503,1.08],[4.732,.503],[4.732,.001]])
  around(s,12,()=>lowerLeaf(s,folketing),P/12)
  around(s,8,()=>upperLeaf(s,folketing),P/8)
  around(s,4,i=>{
    for(const a of [-1,1])curl(s,a,.374,4.432,.486,.103)
    if(folketing)cartouche(s,i)
    else bud(s,4.38,.483,.088)
  })
}

// Sections across a single leaf. Turn the tip out, over and down.
// The valleys recede into the bell, leaving the lobes in high relief.
function leaf(s,rows,folds){
  s.sheet(rows.length,folds.length,(i,j)=>{
    const [y,z,w,d,t=1]=rows[j],u=2*i/(folds.length-1)-1
    const k=folds[i]
    return [w*u,y-d*u*u,z+d*k-w*u*u*.19-.057*u**8,t*(.78+.22*k)]
  })
}

function lowerLeaf(s,folketing){
  const folds=folketing?[-1,.5,.94,1,.94,.5,-1]:[-1,.7,.1,1,.1,.7,-1]
  leaf(s,[[3.857,.374,.076,.008,.74],[3.914,.397,.098,.019],
    [4.004,.429,.113,.034],[4.022,.457,.109,.032,1.12],
    [3.992,.47,.087,.026],[3.965,.389,.048,.009,.61]],folds)
  if(!folketing){
    // The lower Landsting course has three slim lobes with split tips.
    for(const a of [-1,1])s.roll([[a*.024,3.877,.38,.004],[a*.036,3.951,.425,.009],
      [a*.066,3.982,.449,.013],[a*.073,3.947,.434,.006]],.94,5)
  }
  if(folketing)s.roll([[.104,3.892,.382,.004],[.116,3.976,.426,.012],
    [.118,4.028,.435,.017],[.11,4.054,.41,.009]],1.07,5)
}

function upperLeaf(s,folketing){
  const folds=folketing?[-1,.5,.26,.95,.26,.5,-1]:[-1,1,.05,.79,-.35,.79,.05,1,-1]
  leaf(s,[[4.096,.425,.082,.009,.66],[4.159,.437,.116,.027],
    [4.305,.469,.151,.044],[4.359,.488,.141,.04],
    [4.353,.539,.115,.029,1.12],[4.298,.543,.074,.025],
    [4.262,.422,.028,.011,.68]],folds)
}

function bud(s,y,z,w){
  for(const a of [-1,0,1]){
    const x=a*w,h=y+(a?.111:.169)
    s.roll([[0,y,z-.017,.018],[x*.45,y+.052,z+.052,.034],
      [x*.74,h-.015,z+.061,.038],[x*.86,h,z+.03,.031],
      [x*.75,h-.016,z-.021,.019]],1.08,6)
  }
}

function cartouche(s,i){
  // Oval apron narrowing towards the belt. Model the recessed field,
  // double rim and crest; suggest the relief without assigning arms.
  const rings=[[1,.412,.52],[1,.503,.76],[.926,.534,1.12],
    [.842,.539],[.804,.519,.63],[.765,.532,1.06],
    [.713,.523,.64],[.63,.526,.8],[.002,.533,.84]]
  s.sheet(rings.length,20,(k,j)=>{
    const [r,z,t]=rings[j],a=P*k/10
    const v=Math.sin(a)
    return [.232*r*Math.cos(a)*(1+.12*v),4.282+.206*v*r,z,t]
  },true)
  bud(s,4.443,.507,.091)
  // Scalloped chasing inside the projecting lip. The two visible
  // cartouches differ; avoid lettering or an inferred coat of arms.
  for(const side of [-1,1]){
    const cord=[]
    for(let j=0;j<=12;j++){
      const a=j*P/12
      cord.push([side*.144*Math.sin(a),4.278-.133*Math.cos(a),
        .535+.004*Math.cos(j*P),j===0?.004:.008])
    }
    s.roll(cord,.96,5)
  }
  for(const a of [-1,0,1]){
    const x=a*.055,spread=i%2?.02:.097
    s.roll([[0,4.159,.523,.007],[x,4.222,.538,.016],
      [a*spread,4.297,.539,.021],[x,4.355,.538,.018],
      [x*.73,4.381,.518,.008]],1,5)
  }
}
