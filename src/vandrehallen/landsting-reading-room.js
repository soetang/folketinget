const P=Math.PI
export const clockAxis=38.25

// Plan af 1ste Sal (1926), Landstingets Læsesal. The photographs look
// through the doors, not back at them. Close the two lateral openings;
// the return finishes, furniture layout and ceiling are approximate.
export function buildLandstingReadingRoom(geometry,{oak,white,brass},{parquet},{windowLight}){
  const {box,face}=geometry,u=clockAxis,plum=0x84798c
  box(oak,u,.035,8.77,1.56,.022,.13)
  face(parquet,u,.03,14.95,9,12.2,0,-P/2)
  box(white,u,4.59,14.95,9,.18,12.2)
  box(plum,u,3.47,8.76,9,2.06,.2)
  box(white,u,2.5,8.87,1.9,.15,.13)
  box(white,u,4.34,8.9,8.7,.12,.17)
  box(white,u,4.34,20.44,8.7,.12,.17)
  for(const s of [-1,1]){
    box(plum,u+s*2.69,1.22,8.76,3.62,2.44,.2)
    box(white,u+s*.82,1.23,8.865,.15,2.46,.125)
    box(white,u+s*2.63,.508,8.88,3.46,.956,.085)
    box(white,u+s*4.29,4.34,14.67,.17,.12,11.37)
    box(white,u+s*4.32,.51,14.67,.085,.96,11.63)
    box(white,u+s*4.3,1,14.67,.12,.067,11.63)
    const v=s>0?10.16:11.28
    box(white,u+s*4.26,1.32,v,.18,2.64,1.46)
    box(0xddd8ce,u+s*4.16,1.27,v,.034,2.48,1.21)
    for(const [h,y] of [[.62,.55],[1.28,1.65]])box(white,u+s*4.14,y,v,.027,h,.95)
    box(brass,u+s*4.06,1,v+.45,.15,.058,.06)
  }
  // Two court windows with a solid pier, one on the chamber side.
  box(plum,u,2.25,20.75,2.36,4.5,.5)
  for(const s of [-1,1]){
    box(plum,u+s*3.84,2.25,20.75,1.32,4.5,.5)
    readingWindow(geometry,white,windowLight,u+s*2.18,20.5,0)
  }
  box(white,u,.51,20.46,8.7,.96,.13)
  box(white,u,1,20.42,8.7,.066,.15)
  box(white,u,1.99,20.47,2.168,1.23,.118)
  box(0x3a3539,u,1.99,20.395,2.09,1.15,.048)
  box(plum,u-4.44,2.25,14.7,.18,4.5,11.9)
  box(plum,u+4.6,2.25,12.45,.5,4.5,7.3)
  box(plum,u+4.6,2.25,19.35,.5,4.5,2.5)
  readingWindow(geometry,white,windowLight,u+4.35,17.1,P/2)
  readingTable(geometry)
}

function readingWindow({box,face},white,light,u,v,r){
  const c=Math.cos(r),s=Math.sin(r)
  function trim(x,y,d,w,h,t){
    box(white,u+c*x+s*d,y,v-s*x+c*d,w,h,t,r)
  }
  trim(0,.5,.21,2,1,.59)
  trim(0,4.27,.25,2,.46,.5)
  face(light,u+s*.38,2.52,v+c*.38,2,3.04,P+r)
  for(const a of [-1,1])trim(a*.96,2.52,.184,.09,3.04,.4)
  trim(0,2.52,.31,.066,3.04,.1)
  for(const h of [1.05,2.45,3.99])trim(0,h,.3,1.84,.086,.13)
  for(const h of [1.41,1.76,2.11,2.84,3.23,3.62])trim(0,h,.335,1.84,.022,.055)
}

// Pale timber and open chair backs visible across the threshold.
function readingTable({box,shadow}){
  const u=clockAxis,v=16.8,wood=0xc89e6a
  shadow(u,v,5.1,3.3,.039)
  box(0xe4c49a,u,.79,v,4.36,.055,1.12)
  for(const s of [-1,1]){
    for(const a of [-1,1])box(wood,u+a*2,.4,v+s*.45,.072,.75,.072)
    for(const offset of [-1.56,-.52,.52,1.56]){
      const x=u+offset,z=v+s*.81
      box(0x535363,x,.48,z,.47,.063,.46)
      box(wood,x,.86,z+s*.212,.49,.11,.04)
      for(const a of [-1,1]){
        box(wood,x+a*.209,.45,z+s*.21,.034,.84,.034)
        box(wood,x+a*.209,.25,z-s*.21,.034,.44,.034)
        box(wood,x+a*.209,.25,z,.025,.025,.42)
      }
    }
  }
}
