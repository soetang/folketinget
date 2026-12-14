import * as T from 'three'

// In the 2013 high view, the two inner piers frame a continuous
// passage. Only the ends return the full depth to the reading-room side.
function pier(rail,{oak,edge,walnut},u,w,inner){
 const d=inner?.735:2.188
 rail(walnut,u,1.8,.668-d/2,w,3.6,d)
 rail(oak,u,1.8,.705,w,3.6,.074)
 for(const y of [.544,1.39,2.236,3.082]){
  rail(walnut,u,y,.748,w-.161,.782,.02)
  rail(oak,u,y,.761,w-.224,.702,.026)
 }
 for(let i=0;i<5;i++)rail(edge,u,.121+i*.846,.757,w-.024,.063,.093)
}

function cases(rail,finish,u,w){
 const {oak,edge,walnut}=finish
 // The oak cheeks run to the back wall at -1.52. Fit the walnut
 // between their inner faces so the open ends show just the oak.
 rail(walnut,u,1.36,-1.412,w-.144,2.72,.216)
 rail(0x291e18,u,1.515,-1.291,w-.069,1.947,.039)
 for(const s of [-1,1])rail(oak,u+s*(w/2-.036),1.37,-1.30,.072,2.74,.44)
 for(const y of [.55,1.71,2.136,2.546])rail(edge,u,y,-1.224,w-.075,.06,.308)
 for(let j=1;j<=6;j++)rail(oak,u,.55+j*.166,-1.205,w-.078,.027,.257)
 for(let j=1;j<5;j++)rail(oak,u+w*(j/5-.5),1.13,-1.184,.022,1.097,.253)
 for(let i=0;i<10;i++){
  const m=i<7?0x73352b:0x413336
  rail(m,u+w*(i-4.5)/11,1.916,-1.161,w/11-.012,.336,.185)
 }
 rail(0x211c1a,u,.295,-1.294,w-.089,.419,.056)
 rail(edge,u,2.76,-1.236,w+.01,.074,.419)
}

function centreDoors(rail,{oak,edge,walnut,brass}){
 rail(walnut,0,1.324,-1.398,1.588,2.648,.24)
 for(const s of [-1,1]){
  const u=s*.39
  rail(oak,u,1.305,-1.261,.751,2.59,.069)
  rail(0x252326,u,1.81,-1.212,.592,1.304,.033)
  rail(walnut,u,.585,-1.216,.594,.838,.04)
  rail(edge,u,.585,-1.189,.509,.741,.026)
  rail(edge,u,1.81,-1.182,.035,1.305,.047)
  for(const y of [1.525,2.116])rail(oak,u,y,-1.177,.592,.038,.049)
  rail(brass,s*.082,1.118,-1.158,.048,.224,.103)
 }
 rail(edge,0,2.677,-1.329,1.6,.109,.409)
}

// The lit break towards the dais is a return within the sealed lining.
// Local +u faces the dais, so the two notice sheets go at negative u.
function farLining(rail,paint,finish){
 const wash=paint(64,128,c=>{
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#262424')
  g.addColorStop(.4,'#c6bda8')
  g.addColorStop(.57,'#384442')
  g.addColorStop(1,'#789296')
  c.fillStyle=g;c.fillRect(0,0,64,128)
 })
 rail(new T.MeshBasicMaterial({map:wash}),4.12,1.287,-1.511,.904,2.574,.02)
 rail(finish.walnut,-4.656,1.33,-1.414,1.905,2.66,.196)
 for(const u of [-5.102,-4.278]){
  rail(0xc5c1b6,u,1.643,-1.302,.648,1.278,.036)
  for(let i=0;i<9;i++)rail(0x88847b,u,2.122-.116*i,-1.281,.494,.021,.009)
 }
 centreDoors(rail,finish)
 for(const s of [-1,1]){
  for(const u of [1.53,2.961])cases(rail,finish,s*u,1.421)
 }
 cases(rail,finish,5.21,1.251)
}

export function buildRoyalBays(rail,paint,finish){
 const {oak,edge,walnut}=finish
 rail(0x33231b,0,1.8,-1.56,16,3.6,.08)
 rail(0x302018,0,3.863,-.44,16,.526,2.16)
 rail(oak,0,3.67,.703,16,.14,.164)
 rail(edge,0,3.603,.786,16,.043,.088)
 rail(0x3e534f,0,-.025,-.76,16,.05,1.52)
 rail(walnut,0,2.872,-1.304,12,.152,.432)
 rail(edge,0,2.787,-1.237,12,.041,.37)
 farLining(rail,paint,finish)
 // Preserve clear spans of 3.68 / 2.62 / 3.68 at the clock jambs.
 for(const s of [-1,1]){
  pier(rail,finish,s*1.76,.9,true)
  pier(rail,finish,s*6.945,2.11,false)
  for(const u of [1.345,2.175,5.925])rail(edge,s*u,1.8,.783,.07,3.6,.082)
 }
}
