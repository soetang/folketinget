import {knippelsbro,westPier,eastPier,westTower,eastTower} from './city/knippelsbro-plan.js'
import {storm,prinsens,eastRoad,westQuay,eastQuay,islandQuay} from './city/southern-spans.js'
import {canalSections, outerIsland, outerCity, shoreZ} from './city/south-bank.js'
import {footprint} from './city/marble-plan.js'
import {eastBend, westBend} from './ridebanen/south-plan.js'
import {pavilions} from './ridebanen/pavilion-plan.js'
import {gallery, wing, westFlags} from './exterior/west-return.js'
import {range, frontage, courtZ, towerZ, towerHalf, royalZ, guardTie, foyerTie, entryZ} from './exterior/palace-plan.js'
import {eastLink, westLink, archivePassages, archiveWidth} from './exterior/palace-links.js'
import {chapel} from './city/slotskirke-plan.js'
import {islandBank, cityBank, borsgade, vindebrogade, museumCity, museumIsland, museumRoad, nybrogade} from './city/waterfront-plan.js'
import {harbour} from './city/harbour-plan.js'
import {squareKerb, frederikVII, squareMapTrees} from './city/square-plan.js'
import {stableMap} from './ridebanen/stable-plan.js'

// Walk each wing from the bowed front to the terrace, then back up
// the inner court. Only the tower projects past the central seam.
function palaceOutline() {
  const wing = side => {
    const {outer, inner, waist, shoulder, start, end, rear} = range(side)
    return [...frontage(side).map(([x, z]) => [side * x, z]),
      [outer, rear], [shoulder, rear], [shoulder, end], [waist, end],
      [waist, start], [inner, start], [inner, courtZ],
      [side * towerHalf, courtZ], [side * towerHalf, towerZ]]
  }
  return [...wing(1), ...wing(-1).reverse()].join(' ')
}

// The map fills the 768 × 768 exterior viewBox. Geometry uses the walk's
// (x, z) metres; lettering stays upright in screen space above the projection.
export function outsideMap() {
  const row = (x, z, dx, dz, count) => Array.from({ length: count }, (_, i) =>
    `<circle cx="${x + i * dx}" cy="${z + i * dz}" r="3.3"/>`
  ).join('')

  // The short ranges have independent wall and opening axes.
  const links = [westLink, eastLink].map(({left, right, front, rear, axis, radius, walk}) => `
    <path d="M${left} ${front}H${right}V${rear}H${left}Z"/>
    <path stroke="#fffaf0" stroke-width="${2 * radius}" d="M${axis} ${front-1}V${rear+1}"/>
    <path stroke="#fffaf0" stroke-width="2.2" d="M${walk} ${front-1}V${rear+1}"/>`).join('')
  const southWing = [...westFlags(westLink).slice(1,-1), gallery[2], gallery[3], wing.at(-1)]
  const {west, east, front, rear, portico} = chapel
  const centre = (west + east) / 2
  // © OpenStreetMap contributors (ODbL), nodes 10126899722–25 and 10123404418–21.
  const approachTrees = [[-91.03,-79.35],[-82.2,-79.29],[-73.05,-79.22],[-64.42,-79.15],
    [64.45,-77.9],[71.64,-78.03],[81.58,-78],[87.81,-78.1]]

  // Read each deck from the two quay edges, in opposite winding order.
  const crossing = (near, far) => [islandBank[near], islandBank[near + 1],
    cityBank[far + 1], cityBank[far]].join(' ')
  const bank = column => canalSections.map(point => [point[0], point[column]])
  const courtEdge = (bend, side) => bend.sections.map(([x,z]) => [side*x,z])
  const wings = pavilions.map(p => {
    const {side,corner,front,end,inner,axis,gate,rear,road,outer} = p
    const bend = side > 0 ? eastBend : westBend
    const edge = courtEdge(bend, 1).reverse()
    const lane = bend.sections.map(([x,z,u,v]) => [(x+u)/2,(z+v)/2])
    return `
    <g transform="scale(${side} 1)">
      <path fill="#d2b69a" stroke="#99765f" d="${side > 0
        ? 'M64.96 36.55H84.67' : 'M66.56 41H85.9'}
        L${bend.street.join(' ')}L${outer} ${rear}H${road}V${gate}H${axis}
        L${p.neck.slice().reverse().join(' ')}L${inner} ${end}L${corner} ${front}
        L${edge.join(' ')}${side > 0
        ? 'V83.66Q56.9 79.38 65.5 79.38V47.21H64.96'
        : 'V83.94Q66.56 83.94 66.56 76.5'}Z"/>
      <path fill="none" stroke="#f4e3cd" d="${side > 0 ? 'M68.9 36.55V79.38H63.9' : 'M68 41V76.5H62'}
        L${lane.join(' ')}L${Math.abs(p.elbow[0])} ${p.elbow[1]}L${Math.abs(p.exit[0])} ${p.exit[1]}
        M${axis} ${gate}V${rear}"/>
      <path fill="#bc9278" stroke="#99765f" d="M61 87h17v19H61Z M${p.hip.join(' ')}Z"/>
      <path fill="none" stroke="#9e825e" d="M5 100H37.7V149A37.7 15 0 0 1 4 163.9 M5 77L8 74H32L35 77V95L32 98H8L5 95Z"/>
      <path fill="none" stroke="#819369" stroke-width="2.6" d="M5.5 69H40.85V78.8"/>
      ${row(42, 84, 0, 11, 8)}
      ${Array.from({length: 7}, (_, i) => row(20+10*i, shoreZ(side*(20+10*i),1)+4, 0, 0, 1)).join('')}
    </g>`
  }).join('')

  return `
    <title>Christiansborg – udendørs oversigtskort</title>
    <rect width="768" height="768" fill="#f5f0e5"/>
    <g transform="matrix(.852 1.341 -1.272 .821 542 269)" stroke-linejoin="round">
      <g fill="#e5dfd3" stroke="#d9d1c2">
        <path d="M-400 247H-300L-195 256L-104 250L-101 252L-99 317H-400Z M-86 246H-15V317H-86Z M15 246H84V317H15Z M98 246H245V317H98Z M259 243H480V317H259Z"/>
        <path d="M-400 333H-15V450H-400Z M15 333H112V450H15Z M126 333H245V450H126Z M259 333H480V450H259Z"/>
        <path d="M-400 -135H-216V67H-400Z M-400 82H-181L-156 182H-400Z"/>
        <path d="M130 -85H218V21H130Z M123 132H239V181H123Z"/>
      </g>
      <g fill="#b3d5d7" stroke="#85b5bc">
        <path d="M${islandBank.join(' ')} L${cityBank.slice().reverse().join(' ')}
          L${museumCity.slice(1).join(' ')}L${bank(2).slice(1).join(' ')}L${outerCity.slice(1).join(' ')}H400V196.7L${outerIsland.at(-1)}L${bank(1).reverse().join(' ')}L${museumIsland.slice().reverse().join(' ')}Z"/>
        <polygon points="${harbour.join(' ')}"/>
      </g>
      <g fill="#fffdf7" stroke="#bcae93">
        <polygon points="${crossing(4, 5)}"/>
        <polygon points="${crossing(10, 10)}"/>
        <polygon points="${crossing(14, 16)}"/>
        <path d="M${storm.join(' ')}Z M${prinsens.join(' ')}Z M${footprint.join(' ')}Z"/>
        <path d="M${westPier.join(' ')}Z M${eastPier.join(' ')}Z"/>
        <polygon points="${knippelsbro.join(' ')}"/>
        <path fill="#61958c" d="M${westTower.join(' ')}Z M${eastTower.join(' ')}Z"/>
      </g>
      <g fill="none" stroke="#fffdf7" stroke-width="10">
        <polyline points="${borsgade.join(' ')}"/>
        <path d="M${borsgade[0]} L${vindebrogade.slice().reverse().join(' ')}L${museumRoad.slice(1).join(' ')}V317
          M${nybrogade.join(' ')}
          M${borsgade[0]} L-133.27 -100.91L-136.21 -104.07L-150.1 -116.85
          M${borsgade[8]} L35.8 -177.49L29.45 -196.26L28 -204L30.6 -226
          M${borsgade[13]} L190.6 -248.43L185.55 -251.59L175.44 -262.01L158.12 -271.86L145.8 -278.8
          M${westQuay.join(' ')}L-14 240.086H14L${eastQuay.join(' ')}L400 232
          M92.1 36.55L${eastRoad.join(' ')} M${islandQuay.join(' ')} M-.565 233.12V450"/>
      </g>
      <path fill="#d6e0c3" d="M124 38H228V117H124Z"/>
      <path fill="none" stroke="#f9f7eb" stroke-width="5" d="M124 77H228 M176 38V117 M124 38L228 117 M124 117L228 38"/>
      <path fill="#fffaf0" stroke="#d6cbb7" d="M-98.78 41L${squareKerb.join(' ')} L97.21 41H65.5V79.38Q56.9 79.38 56.9 83.66
        L${courtEdge(eastBend,1).join(' ')}V185.364L-37.517 185.829L${courtEdge(westBend,-1).reverse().join(' ')}
        V83.94Q-66.56 83.94 -66.56 76.5V41Z"/>
      <path fill="#eed8ac" d="M-37.7 100L-35 97V77L-32 74H32L35 77V97L37.7 100V149A37.7 15 0 0 1 -37.7 149Z"/>
      <g fill="#9eb38d" stroke="#77916c" stroke-width=".7">
        ${wings}
        ${row(103, 234, 10, 0, 7)}
        ${row(-160, 237, 10, 0, 5)}
        ${row(-166, 69, 6, 24, 6)}
        ${[...squareMapTrees, ...approachTrees].map(([x, z]) =>
          `<circle cx="${x}" cy="${z}" r="2.1"/>`).join('')}
        ${row(116, 45, 0, 10, 8)}
      </g>

      <g fill="#cca88d" stroke="#916d59" stroke-width="1.2">
        <rect transform="translate(136.9 -165.3) rotate(${-.60475 * 180 / Math.PI})" width="128" height="20.66" y="-10.33"/>
        <path d="M-136.55 -12.62H-98.8V54.96H-136.55Z M-125.34 3.78V36.46H-110.54V3.78Z"/>
        ${links}
        <path d="M${west} ${front}H${centre-portico/2}v-4.5h${portico}V${front}H${east}V${rear}H${west}Z"/>
        <circle cx="${centre}" cy="${(front+rear)/2}" r="10" fill="#a2b3a5"/>
        <polygon points="${southWing.join(' ')} -98.62,35.8"/>
        <path d="M${eastLink.right} ${eastLink.front}h${archiveWidth}V41H${eastLink.right}Z
          M97.21 47H113.21V76H97.21Z M97.21 82H112.21V180H97.21Z M71 79.38H84.67V148H71Z"/>
        <path d="M57.6 27.75H97.21V36.55H57.6Z"/>
      </g>
      ${stableMap()}
      <polygon fill="#b77870" stroke="#7b4144" stroke-width="1.6" points="${palaceOutline()}"/>
      <path fill="none" stroke="#e2aaa0" stroke-width="1.4"
        d="M-46.26 42V-65H45.88V42 M-57.85 -78.5L-46.26 -65L-34.54 -51.46 M57.6 -78.5L45.88 -65L34.11 -51.36
          M-57.85 42.85L-46.26 26.85L-28 42.79 M57.6 42.6L45.88 26.4L28.56 42.66"/>
      <path fill="none" stroke="#fffaf0" stroke-width="5"
        d="M${westLink.right-1} ${royalZ}L${guardTie.x} ${guardTie.z}H-37L-34 -23.84
          M0 -80V${towerZ+1} M61.9 26.75V46 M92.3 26.75L92.1 44V112
          M58 44H92.1 M-58 44H-89"/>
      <path fill="none" stroke="#fffaf0" stroke-width="2.2"
        d="M67.88 26.75V38 M70.52 26.75V38 M85.48 26.75V38 M92.34 29.32L67.76 28.72V37.5L67.37 45.28L67.86 79.31
          M${eastLink.left} ${entryZ}L${foyerTie.x} ${foyerTie.z}"/>
      ${archivePassages.map(({z, r}) =>
        `<path stroke="#fffaf0" stroke-width="${2 * r}" d="M${eastLink.right-1} ${z}h${archiveWidth+2}"/>`).join('')}
      <path fill="none" stroke="#f3cf86" stroke-width="2.6" d="M2 -59H17V-63.1H23.28V-55"/>
      <path stroke="#765c4c" stroke-width="2" d="M-18 25H-3 M3 25H18"/>
      <g fill="#60796e" stroke="#fffaf0" stroke-width="1.5">
        <circle cx="${frederikVII[0]}" cy="${frederikVII[1]}" r="4.5"/><circle cy="61" r="4.5"/>
      </g>
    </g>

    <g fill="none" stroke="#665649" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M436 53H478L506 79 M678 36V119L656 167 M471 109H532L618 220
               M438 166H477L504 146 M385 234H425L510 290
               M258 365H390 M223 480L274 442 M663 406V380L632 362"/>
      <path stroke="#922c45" stroke-width="4" d="M613 332L510 423V486"/>
    </g>
    <g fill="#665649">
      <circle cx="506" cy="79" r="5"/><circle cx="656" cy="167" r="5"/>
      <circle cx="618" cy="220" r="5"/><circle cx="504" cy="146" r="5"/>
      <circle cx="510" cy="290" r="5"/><circle cx="390" cy="365" r="5"/>
      <circle cx="274" cy="442" r="5"/><circle cx="632" cy="362" r="5"/>
    </g>
    <circle cx="613" cy="332" r="10" fill="#922c45" stroke="white" stroke-width="4"/>
    <g font-family="Arial, sans-serif" font-weight="600" font-size="26" fill="#433932"
       stroke="#f5f0e5" stroke-width="7" stroke-linejoin="round" paint-order="stroke">
      <g text-anchor="end">
        <text x="426" y="61">Slotskirken</text>
        <text x="461" y="117">Kongeporten</text>
        <text x="428" y="174">Prins Jørgens Gård</text>
        <text x="375" y="242">Tårnporten</text>
        <text x="248" y="373">Ridebanen</text>
        <text x="213" y="496">Marmorbroen</text>
        <text x="759" y="26">Slotspladsen</text>
        <text x="744" y="432">Rigsdagsgården</text>
      </g>
      <g stroke="none" text-anchor="middle">
        <rect x="477" y="484" width="270" height="74" rx="12" fill="#922c45"/>
        <text x="612" y="514" fill="white">Folketingets<tspan x="612" dy="30">indgang</tspan></text>
        <text x="63" y="656">N</text>
        <path d="M63 665L78 713L63 703L48 713Z"/>
        <path stroke="#433932" stroke-width="4" fill="none" d="M110 702V712H188V702"/>
        <text x="149" y="692" font-size="22">50 m</text>
      </g>
    </g>`
}
