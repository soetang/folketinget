import * as T from 'three'
import {joinery,spline} from './transoms.js'

const sides=[-1,1],P=Math.PI
const walnut=0x713b29,edge=0x945640,stain=0x41231d
const cut=0x81766b,raised=0xb3a99a

// Inner court, P-06/07/08. Positive u runs towards the tower.
export function innerDronningeporten(geometry,finishes,frame){
  const {obj}=geometry,{at,t}=frame
  const trim=joinery()
  const run=(points,section,m)=>trim.run(spline(points),section,m)
  function reed(points,r,d,m){
    run(points,[[-r,d-.074,.29],[-r,d-.025,.46],[-.42*r,d,1.34],
      [.32*r,d-.004,1.1],[r,d-.03,.68],[r,d-.074,.22]],m)
  }
  gate(geometry,finishes,frame,run,reed)
  arch(geometry,finishes,frame,reed)
  cartouche(geometry,finishes,frame,reed)
  for(const s of sides)well(frame.B,finishes,s)
  const carving=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
  obj(trim.geometry(),carving,...at(0,0,0),1,1,1,t)
}

function gate({obj,orb,gold,surface},{granite,panes},{B,at,t,top},run,reed){
  const oak=surface('wood_table',1,1,0xc08666)
  wicket(B,oak,granite,top)
  obj(new T.CircleGeometry(1.46,32,0,P),panes[2],...at(0,top,.574),1,1,1,t)
  B(panes[2],0,4.46,.546,2.85,.49,.055)
  for(const s of sides){
    B(oak,s*.69,3.396,.626,1.36,1.632,.128)
    B(walnut,s*1.282,2.34,.672,.193,4.68,.178)
    B(edge,s*1.37,2.34,.753,.056,4.68,.108)
    for(let i=-4;i<=4;i++)B(walnut,s*.704+i*.101,2.801,.695,.052,.161,.044)
    fanCarving(s,reed)
  }
  doorRails(run,reed)
  B(oak,.68,1.3,.624,1.33,2.59,.131)
  B(walnut,0,1.954,.712,.201,3.908,.184)
  for(const u of [-.076,.076])B(edge,u,1.973,.799,.032,3.87,.043)
  for(const [y,w,h] of [[.157,.205,.314],[.331,.226,.041],[3.795,.222,.08],[3.88,.258,.066]])
    B(edge,0,y,.757,w,h,.179)
  rightLeaf(B,oak)
  orb(gold,...at(-.145,1.38,.834),.045,.055,.05,t)
}

function wicket(B,oak,granite,top){
  // Solid leaf backs, with recessed oak panels facing the arrival hall.
  B(stain,0,(top+2.6)/2,.288,2.95,top-2.6,.48)
  B(stain,-1.3275,1.3,.288,.295,2.6,.48)
  B(stain,.6675,1.3,.288,1.615,2.6,.48)
  for(const s of sides){
    B(walnut,s*1.32,top/2,.038,.27,top,.064)
    B(oak,s*.657,3.4,.052,.99,1.34,.056)
    B(walnut,s*.657,2.664,.044,1.08,.104,.064)
  }
  B(walnut,0,top/2,.038,.27,top,.064)
  B(oak,.657,1.36,.052,.99,2.31,.056)
  for(const y of [.15,.823,2.567])B(walnut,.657,y,.044,1.08,.104,.064)

  // Continuous returns to v=0 (X=-31). Clear u=-1.128..-.1905
  // (Z=-24.3095..-23.372), Y=.108..2.547, on the u=-.66 wicket.
  B(stain,-.646,2.596,.3985,1.097,.098,.797)
  B(granite,-.65,.054,.525,1.097,.108,1.05)
  B(walnut,-1.167,1.2735,.37875,.078,2.547,.7575)
  B(edge,-.157,1.2735,.40125,.067,2.547,.8025)
}

function rightLeaf(B,oak){
  B(stain,.722,1.448,.691,.876,1.653,.036)
  B(oak,.722,1.448,.712,.803,1.578,.044)
  for(const u of [.261,1.181])B(walnut,u,1.49,.714,.074,2.307,.104)
  for(const y of [.35,.823,2.312,2.599]){
    B(stain,.716,y,.724,.97,.072,.089)
    B(edge,.716,y+.028,.767,.98,.038,.049)
  }
  for(let i=-4;i<=4;i++)B(walnut,.719+i*.105,.939,.746,.055,.135,.034)
  B(0x705038,.717,1.386,.759,.401,.411,.057)
  B(0xb1935e,.717,1.386,.792,.361,.377,.021)
  for(const s of sides)for(const k of sides){
    B(stain,.716+s*.344,1.56+k*.719,.745,.112,.112,.054,P/4)
    B(edge,.716+s*.344,1.56+k*.719,.765,.068,.068,.036,P/4)
  }
}

// The layered transom follows the double rise in P-07. The two shorter
// rails below it drop towards the outer stiles and end in volutes.
function doorRails(run,reed){
  const half=[[.24,4.214],[.534,4.173],[.893,4.037],[1.121,3.956],[1.378,4.009]]
  const path=[...half.map(([x,y])=>[-x,y]).reverse(),[0,4.159],...half]
  run(path,[[-.227,.634,.28],[-.214,.774,.5],[-.177,.853,1.34],[-.136,.817,.43],
    [-.105,.857,1.14],[.041,.851,.93],[.082,.896,1.31],[.118,.848,.41],
    [.15,.889,1.22],[.2,.842,.64],[.233,.564,.34]],walnut)
  for(const s of sides){
    const curve=(points,r,d,m)=>reed(points.map(([x,y])=>[s*x,y]),r,d,m)
    curve([[.298,3.484],[.253,3.556],[.324,3.606],[.5,3.575],[.784,3.467],
      [1.124,3.354],[1.213,3.311],[1.184,3.246],[1.122,3.275]],.078,.8,walnut)
    curve([[.303,3.491],[.316,3.576],[.52,3.55],[.786,3.437],[1.15,3.325]],.022,.825,edge)
    curve([[.017,3.922],[.047,4.131],[.186,4.279],[.29,4.244],[.267,4.153],[.198,4.185]],.053,.964,edge)
    curve([[1.154,4.108],[1.265,4.202],[1.351,4.141],[1.29,4.074],[1.259,4.121]],.051,.918,edge)
  }
}

function fanCarving(s,reed){
  const curl=(points,r=.041,d=.758)=>reed(points.map(([x,y])=>[s*x,y]),r,d,walnut)
  curl([[0,4.456],[.152,4.861],[.178,5.121],[.349,5.303],[.588,5.305],
    [.842,5.123],[.817,4.895],[.594,4.808],[.476,4.934],[.56,5.056],[.63,4.998]])
  curl([[.118,4.499],[.291,4.674],[.558,4.644],[.875,4.451],[1.159,4.422],
    [1.282,4.584],[1.198,4.766],[.993,4.776],[.928,4.651],[1.065,4.562],[1.094,4.632]])
  curl([[.342,4.667],[.403,4.511],[.295,4.428],[.254,4.521]],.032,.802)
  curl([[.802,4.969],[1.064,5.067],[1.151,5.33],[1.045,5.42],[.993,5.312]],.037)
  curl([[.061,5.765],[.21,5.603],[.449,5.637],[.655,5.552],[.632,5.391],[.46,5.414],[.51,5.478]],.036)
  curl([[.012,4.404],[.114,4.565],[.053,4.702],[.01,4.672]],.038,.793)
}

// Deep arch return, outer stepped frame and four opposed curls in each
// square spandrel. Keep the cheeks inside the existing granite footprints.
function arch({obj},{granite,mould,archRing},{B,at,t,top},reed){
  const field=new T.Shape()
  field.absarc(0,0,1.446,0,P,false)
  field.lineTo(-2.45,0);field.lineTo(-2.45,2.95)
  field.lineTo(2.45,2.95);field.lineTo(2.45,0);field.closePath()
  const slab=new T.ExtrudeGeometry(field,{depth:.47,bevelEnabled:false,curveSegments:24})
  obj(slab,granite,...at(0,top,.457),1,1,1,t)
  for(const [m,r,v] of [[walnut,1.412,.742],[mould,1.519,.926],[granite,1.666,.962]])
    obj(archRing,m,...at(0,top,v),r,r,1.65,t)
  for(const s of sides){
    B(granite,s*1.493,2.35,.692,.121,4.7,.47)
    B(mould,s*1.534,2.35,.925,.143,4.7,.154)
    B(granite,s*1.663,2.35,.958,.155,4.7,.162)
    B(granite,s*2.091,2.35,.881,.71,4.7,.106)
    // Both uprights carry one head, from the cartouche to the outer stile.
    const start=1.515/2,end=2.329+.156/2,soffit=7.29-.125/2
    for(const [u,w,v] of [[2.187,.084,1.028],[2.329,.156,1.003]])
      B(mould,s*u,(.76+soffit)/2,v,w,soffit-.76,.168)
    B(mould,s*(start+end)/2,7.29,1.0155,end-start,.125,.203)
    B(mould,s*2.07,.399,.921,.772,.794,.495)
    B(granite,s*2.07,.824,.959,.811,.101,.509)
    B(mould,s*1.93,6.764,.941,.498,.601,.06)
    for(const k of sides)for(const j of sides){
      const curl=[[0,0],[.128,.014],[.222,.123],[.163,.226],[.058,.216],[.079,.12],[.123,.133]]
      reed(curl.map(([u,y])=>[s*1.93+k*u,6.764+j*y]),.046,1.041,raised)
    }
    B(granite,s*2.07,.269,2.12,.87,.538,2.15)
    B(mould,s*2.07,.55,2.12,.917,.056,2.219)
    B(granite,s*2.07,.599,2.12,.893,.047,2.196)
    B(granite,s*2.07,.637,2.12,.812,.035,2.109)
  }
}

// P-07: the carved crown sits above a recessed oval with interlaced
// strokes; the lower scrolls return onto the arch rather than the glass.
function cartouche({obj,orb},{granite,mould,scroll},{at,t,B},reed){
  B(mould,0,7.36,1.053,1.515,.626,.296)
  B(granite,0,7.662,1.11,1.629,.082,.376)
  orb(cut,...at(0,6.962,1.063),.574,.629,.203)
  obj(scroll,granite,...at(0,6.982,1.266),3.284,3.535,2.62,t)
  for(const s of sides){
    function curl(points,r,d,m=raised){
      reed(points.map(([x,y])=>[s*x,y]),r,d,m)
    }
    curl([[.192,7.389],[.417,7.562],[.618,7.51],[.684,7.326],[.587,7.236],
      [.483,7.273],[.522,7.382]],.086,1.347)
    curl([[.21,6.363],[.112,6.465],[.186,6.536],[.346,6.499],[.494,6.702],
      [.55,6.958],[.696,7.114],[.651,7.225]],.079,1.357)
    curl([[.511,6.884],[.637,6.84],[.568,6.733]],.056,1.372)
    curl([[0,6.852],[.139,7.118],[.266,7.023],[.187,7.051],[.097,6.813],
      [.159,6.758],[.256,6.851]],.024,1.313)
    curl([[0,7.05],[.148,6.848],[.237,6.822]],.019,1.32)
    curl([[.16,7.381],[.269,7.529],[.134,7.574],[.038,7.438]],.034,1.411)
    orb(raised,...at(s*.227,7.548,1.393),.047,.048,.045)
  }
  B(raised,0,7.387,1.345,.375,.071,.168)
  B(raised,0,7.556,1.356,.052,.247,.131)
  B(raised,0,7.63,1.358,.144,.04,.133)
}

// P-08/09: pale, divided covers sit just behind the boxes. A raised
// stone lip encloses the panels on three sides, over continuous ground.
function well(B,{granite,mould,stones},s){
  const start=2.536,n=10,pitch=.858,w=n*pitch,u=s*(start+w/2)
  B(mould,u,.049,1.406,w,.098,1.762)
  for(let i=0;i<n;i++){
    const x=s*(start+pitch*(i+.5))
    B(0x89969d,x,.105,1.339,pitch-.027,.038,1.504)
    B(0xbabfc0,x,.12,1.339,.02,.018,1.497)
    B(stones[8+i%4],x,.083,2.193,pitch-.006,.166,.183)
  }
  // End lips sit on the bed (.098) and finish at .156.
  for(const k of sides)B(granite,u+k*(w/2-.056),.127,1.338,.112,.058,1.524)
  for(const v of [.629,2.054])B(0xbabfc0,u,.124,v,w-.23,.019,.041)
}
