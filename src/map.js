import {islandBank, cityBank, borsgade, vindebrogade} from './city/waterfront-plan.js'
import {harbour} from './city/harbour-plan.js'
import {squareKerb, frederikVII, squareMapTrees} from './city/square-plan.js'
import {stableMap} from './ridebanen/stable-plan.js'

// The map fills the 768 × 768 exterior viewBox. Geometry uses the walk's
// (x, z) metres; lettering stays upright in screen space above the projection.
export function outsideMap() {
  const row = (x, z, dx, dz, count) => Array.from({ length: count }, (_, i) =>
    `<circle cx="${x + i * dx}" cy="${z + i * dz}" r="3.3"/>`
  ).join('')

  // Read each deck from the two quay edges, in opposite winding order.
  const crossing = (near, far) => [islandBank[near], islandBank[near + 1],
    cityBank[far + 1], cityBank[far]].join(' ')
  const wings = [-1, 1].map(side => `
    <g transform="scale(${side} 1)">
      <path fill="#d2b69a" stroke="#99765f" d="M61.26 41H74.26V66.81H71V154Q71 174 49 181V193H6V182H38.5V171A16.5 16.5 0 0 0 55 154V66.81H61.26Z"/>
      <path fill="none" stroke="#f4e3cd" d="M68 41V66.81H62V154Q62 171 44 175V187H9"/>
      <path fill="#bc9278" stroke="#99765f" d="M53 82H73V106H53Z M16 181H38V194H16Z"/>
      <path fill="none" stroke="#9e825e" d="M5 100H37.7V149A37.7 15 0 0 1 4 163.9 M5 77L8 74H32L35 77V95L32 98H8L5 95Z"/>
      <path fill="none" stroke="#819369" stroke-width="2.6" d="M5.5 69H40.85V78.8"/>
      ${row(42, 84, 0, 11, 8)}
      ${row(20, 228, 10, 0, 8)}
    </g>`).join('')

  return `
    <title>Christiansborg – udendørs oversigtskort</title>
    <rect width="768" height="768" fill="#f5f0e5"/>
    <g transform="matrix(.852 1.341 -1.272 .821 542 269)" stroke-linejoin="round">
      <g fill="#e5dfd3" stroke="#d9d1c2">
        <path d="M-400 243H-109V317H-400Z M-92 243H-15V317H-92Z M15 243H112V317H15Z M126 243H245V317H126Z M259 243H480V317H259Z"/>
        <path d="M-400 333H-15V450H-400Z M15 333H112V450H15Z M126 333H245V450H126Z M259 333H480V450H259Z"/>
        <path d="M-400 -135H-216V67H-400Z M-400 82H-181L-156 182H-400Z"/>
        <path d="M130 -85H218V21H130Z M123 132H239V181H123Z"/>
      </g>
      <g fill="#b3d5d7" stroke="#85b5bc">
        <path d="M${islandBank.join(' ')} L${cityBank.slice().reverse().join(' ')}
          L-131 191L-128 204L-124 214L-119 220L-112 224H400V198H-112V183L-116 159Z"/>
        <polygon points="${harbour.join(' ')}"/>
      </g>
      <g fill="#fffdf7" stroke="#bcae93">
        <polygon points="${crossing(4, 5)}"/>
        <polygon points="${crossing(10, 10)}"/>
        <polygon points="${crossing(14, 16)}"/>
        <path d="M-112 198H-92V224H-112Z M-8 197Q-5 197 -5 200V222Q-5 225 -8 225H8Q5 225 5 222V200Q5 197 8 197Z"/>
        <polyline fill="none" stroke-width="16" points="${borsgade.slice(-3, -1).join(' ')}"/>
      </g>
      <g fill="none" stroke="#fffdf7" stroke-width="10">
        <polyline points="${borsgade.join(' ')}"/>
        <path d="M${borsgade[0]} L${vindebrogade.slice().reverse().join(' ')}L-109 159L-104 176L-102 188V317
          M${borsgade[0]} L-133.27 -100.91L-136.21 -104.07L-150.1 -116.85
          M${borsgade[8]} L35.8 -177.49L29.45 -196.26L28 -204L30.6 -226
          M${borsgade[13]} L190.6 -248.43L185.55 -251.59L175.44 -262.01L158.12 -271.86L145.8 -278.8
          M-400 235H400 M0 224V450"/>
      </g>
      <path fill="#d6e0c3" d="M124 38H228V117H124Z"/>
      <path fill="none" stroke="#f9f7eb" stroke-width="5" d="M124 77H228 M176 38V117 M124 38L228 117 M124 117L228 38"/>
      <path fill="#fffaf0" stroke="#d6cbb7" d="M-92 41L${squareKerb.join(' ')} L92 41H61.26V66.81H55V155Q55 176 38 181H-38Q-55 176 -55 155V66.81H-61.26V41Z"/>
      <path fill="#eed8ac" d="M-37.7 100L-35 97V77L-32 74H32L35 77V97L37.7 100V149A37.7 15 0 0 1 -37.7 149Z"/>
      <g fill="#9eb38d" stroke="#77916c" stroke-width=".7">
        ${wings}
        ${stableMap()}
        ${row(100, 228, 10, 0, 7)}
        ${row(-160, 228, 10, 0, 5)}
        ${row(-166, 69, 6, 24, 6)}
        ${squareMapTrees.map(([x, z]) =>
          `<circle cx="${x}" cy="${z}" r="2.1"/>`).join('')}
        ${row(116, 45, 0, 10, 8)}
      </g>

      <g fill="#cca88d" stroke="#916d59" stroke-width="1.2">
        <rect transform="translate(136.9 -165.3) rotate(${-.60475 * 180 / Math.PI})" width="128" height="20.66" y="-10.33"/>
        <path d="M-128 -15.5H-92.5V49.5H-128Z M-119.5 -78.5H-92.5V-18.5H-119.5Z"/>
        <circle cx="-106" cy="-48" r="10" fill="#a2b3a5"/>
        <path d="M-81 16H-66V19H-54.5V41H-81Z M92 -78.5H106V41H92Z M92 47H108V76H92Z M92 82H107V180H92Z M71 47H79.46V148H71Z"/>
        <path d="M-92.5 -78.5H92V-66.5H-92.5Z M54.5 38.5H92V41H54.5Z"/>
      </g>
      <path fill="#b77870" stroke="#7b4144" stroke-width="1.6"
        d="M-54.5 -78.5H54.5V41H26.5V26.3H18V9H31V-50H8V-42H-8V-50H-31V9H-18V26.3H-26.5V41H-54.5Z"/>
      <path fill="none" stroke="#e2aaa0" stroke-width="1.4"
        d="M-42 41V-64H42V41 M-54 -78L-42 -64L-31 -50 M54 -78L42 -64L31 -50 M-54 41L-42 26L-27 41 M54 41L42 26L27 41"/>
      <path fill="none" stroke="#fffaf0" stroke-width="5"
        d="M-55 -24.5H-30 M0 -80V-41 M-73.5 -80V-65 M73 -80V-65 M58.6 37V46 M87.4 37V112H80.98V44 M54 44H89 M-54 44H-89"/>
      <path stroke="#fffaf0" stroke-width="2.2" d="M-56.26 -80V-60 M55.96 -80V-65 M64.18 37V44 M66.82 37V44 M80.98 37V44"/>
      <path fill="none" stroke="#f3cf86" stroke-width="2.6" d="M2 -59H17V-63.1H23.28V-55"/>
      <path stroke="#765c4c" stroke-width="2" d="M-18 25H-3 M3 25H18"/>
      <g fill="#60796e" stroke="#fffaf0" stroke-width="1.5">
        <circle cx="${frederikVII[0]}" cy="${frederikVII[1]}" r="4.5"/><circle cy="61" r="4.5"/>
      </g>
    </g>

    <g fill="none" stroke="#665649" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M436 53H478L513 87 M678 36V119L656 167 M471 109H532L618 220
               M438 166H477L503 156 M385 234H425L510 290
               M258 365H390 M223 480L274 442 M663 406V380L628 352"/>
      <path stroke="#922c45" stroke-width="4" d="M612 327L510 423V486"/>
    </g>
    <g fill="#665649">
      <circle cx="513" cy="87" r="5"/><circle cx="656" cy="167" r="5"/>
      <circle cx="618" cy="220" r="5"/><circle cx="503" cy="156" r="5"/>
      <circle cx="510" cy="290" r="5"/><circle cx="390" cy="365" r="5"/>
      <circle cx="274" cy="442" r="5"/><circle cx="628" cy="352" r="5"/>
    </g>
    <circle cx="612" cy="327" r="10" fill="#922c45" stroke="white" stroke-width="4"/>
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
