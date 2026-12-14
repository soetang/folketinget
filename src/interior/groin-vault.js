const P=Math.PI

export function vaultGeometry(tintedVaultGeometry,recess=0){
const positions=[],normals=[],colors=[],indices=[]
// Each web spans from its diagonal seams to an arched opening.
// Rotate the web in plan before stretching the unit bay to its actual span.
function vertex(u,v,fascia,x,h,j){
 const z=fascia?1:(j?1:Math.abs(x))
 positions.push(u*x-v*z,fascia&&j?5.725:4.54+1.01*h,v*x+u*z)
 if(fascia)normals.push(-v,0,u)
 else normals.push(-u*x,-h/1.01,-v*x)
 // Side galleries receive less bounce at the spring and in the groins.
 const light=fascia?.93:(.74+.26*h)*(1-recess*(1-.65*h+(j?0:.24)))
 colors.push(light,light,light)
}
for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])web(u,v)
function web(u,v){
  for(const fascia of [false,true]){
    let start=positions.length/3
    for(let i=0;i<=32;i++){
      const angle=(i-16)*P/32,x=Math.sin(angle),h=Math.cos(angle)
      for(let j=0;j<2;j++)vertex(u,v,fascia,x,h,j)
      if(i){
        const k=start+i*2
        if(i!==1||fascia)indices.push(k-2,k,k-1)
        if(i!==32||fascia)indices.push(k-1,k,k+1)
      }
    }
  }
}
return tintedVaultGeometry(positions,normals,colors,indices)
}
