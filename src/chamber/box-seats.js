// Kongelogen faces across the chamber towards the ministerial benches.
// The armrests are too close for a crossing route between the chairs.
// Sit from behind the rear rank or either red aisle. Standing restores
// the exact approach position, never a point inside the row.
const firstSeat=-71.14,spacing=.76
function nearestSeat(z){
 return Math.max(0,Math.min(3,Math.round((z-firstSeat)/spacing)))
}
export function boxSeats({$,look,clearControls,focusView}){
 const options=$('boxSeats')
 let saved=null,row=0,index=0
 function clear(){
  saved=null
  options.hidden=true
 }
 function settle(p){
  p.x=27.99-.91*row
  p.z=firstSeat+spacing*index
  look(-Math.PI/2,-.16)
  $('boxPlace').textContent=`${row?'Bageste':'Forreste'} række · ${index+1}/4`
  $('boxPrev').disabled=index===0
  $('boxNext').disabled=index===3
 }
 function change(delta){
  if(!saved)return
  index=Math.max(0,Math.min(3,index+delta))
  settle(saved.camera)
  focusView()
 }
 $('boxPrev').onclick=()=>change(-1)
 $('boxNext').onclick=()=>change(1)
 function toggle(p){
  clearControls()
  if(saved){
   p.x=saved.x
   p.z=saved.z
   clear()
   return
  }
  saved={x:p.x,z:p.z,camera:p}
  row=p.x<27.52?1:0
  index=nearestSeat(p.z)
  options.hidden=false
  settle(p)
 }
 function offer(p){
  if(!saved&&p.x<25.77)return
  const sit=p.x<27.52?'E  ·  Sæt dig bagest':'E  ·  Sæt dig forrest'
  return {label:saved?'E  ·  Rejs dig':sit,activate:()=>toggle(p)}
 }
 return {offer,clear,get seated(){return !!saved},get eye(){return 14.08+.36*row}}
}

// Long axis of the mezzanine runs horizontally on the map.
export const boxPlan={
 label:'Kongelogen · trappe ved paternosteren og adgang bag stolene (skitse)',
 projection:[0,4.7,-4.7,0,-252,-91],
 placeAt(x,z){
  if(z> -60.3)return 'Trappen til Kongelogen'
  return x<25.48?'Forrummet til Kongelogen':'Kongelogen'
 }
}

export function boxMap(){
 return `<g transform="matrix(${boxPlan.projection.join(' ')})" stroke="#766452" stroke-width=".08">
  <path fill="#efdcc2" d="M22.51 -55.6H25.9V-65.5H26.39V-73H23.7V-60.25H22.51Z"/>
  <path fill="#f3cf86" d="M22.6 -56.75H25.5V-60.25H22.6Z"/>
  <path stroke="#885925" d="${Array.from({length:13},(_,i)=>`M22.6 ${-57-i*.25}H25.5`).join('')}"/>
  <path fill="none" stroke="#006758" stroke-width=".24" d="M23.3 -60.4V-56.2H24.8V-70M24.35 -69.25L24.8 -70L25.25 -69.25"/>
  <path fill="#912838" d="M25.48 -72.27H28.3V-67.73H25.48Z"/>
  <path stroke="#493e32" stroke-width=".2" d="M25.4 -73V-70.58M25.4 -69.42V-65.5"/>
  <path fill="none" stroke="#fff1ba" stroke-width=".2" d="M24.8 -70H26.2M26.2 -71.87V-68.13"/>
  <g fill="#3c6853" stroke="#efe6d6">${[27.05,27.96].map(x=>[0,1,2,3].map(i=>`<rect x="${x-.29}" y="${-71.43+.76*i}" width=".58" height=".58" rx=".1"/>`).join('')).join('')}</g>
 </g><g fill="#493e32" font-size="4" text-anchor="middle">
  <text x="21" y="9">Trappe</text><text x="76" y="9">Kongelogen</text>
  <text x="74" y="51">Folketingssalen</text><text x="22" y="51">Til foyeren</text>
 </g>`
}