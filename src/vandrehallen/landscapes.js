import {landscapeSteps} from '../assets/paintings/gallery-landscapes.js'

const works=[
 ['Morgendis','En bleg sol skinner gennem disen over vandet. Et mørkt skær står foran de fjerne bakker.'],
 ['Engen','To hjulspor og et hegn fører gennem engen mod en lys gård med rødt tag.'],
 ['Skovbrynet','En snoet sti fører ind mellem høje bøge. Gyldent lys falder gennem en åbning i skoven.'],
 ['Ved vandet','En lille jolle ligger ved en slidt træbro i det orange aftenlys.'],
 ['Kystlys','En sejlbåd passerer lyse klinter. Vandet skifter fra dybblåt til grønt inde ved kysten.']
]

// The paintings are original digital studies, not objects on the historic
// wall. The five sight lines still select the same studies along the aisle.
export function createLandscapeGallery(walkState,{C,$,paintings,inputBlocked,clearControls,focusView}){
  document.body.insertAdjacentHTML('beforeend', `
    <style>
      #artPrompt{position:fixed;z-index:3;left:50%;transform:translateX(-50%);bottom:95px;height:44px;background:#17232de6;border:1px solid #fff5;box-shadow:0 3px 14px #0003;white-space:nowrap;max-width:96vw}
      #artPrompt:hover{background:#942032}
      #artChoice{overflow:hidden;text-overflow:ellipsis}
      #artViewer button:first-child{margin-left:auto;order:1}
      @media(max-width:420px){#artViewer button{padding:0 10px}#artViewer kbd{display:none}}
      body.hide #artPrompt{display:none}
      @media(max-width:500px){#artPrompt{bottom:122px}}
      #artViewer{background:#11191f;color:#fffaf0;border:1px solid #fff3;border-radius:16px;padding:12px;width:min(96vw,1150px);height:94dvh;user-select:text}
      #artViewer[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px}
      #artViewer::backdrop{background:#080e15dc}
      #artViewer div{display:flex;align-items:center;justify-content:space-between;gap:8px}
      #artViewer button{border:1px solid #fff4;height:42px}
      #artViewer canvas{position:static;inset:auto;width:100%;height:100%;object-fit:contain;display:block;cursor:default}
      #artViewer section{text-align:center;font:13px/1.5 Arial;color:#cbd2d8}
      #artViewer h2{font:normal clamp(19px,2.4vw,28px)/1.2 Georgia;margin:0 0 6px;color:#fffaf0}
      #artBy{color:#ecd3a4}
    </style>
    <button id="artPrompt" hidden aria-haspopup="dialog" aria-keyshortcuts="F">Virtuelt galleri · <span id="artChoice"></span> <kbd>F</kbd></button>
    <dialog id="artViewer" aria-labelledby="artTitle" aria-describedby="artBy artCredit">
      <div>
        <button autofocus aria-keyshortcuts="Escape">Luk <kbd>Esc</kbd></button>
        <button id="artPrev" aria-keyshortcuts="ArrowLeft">Forrige</button>
        <button id="artNext" aria-keyshortcuts="ArrowRight">Næste</button>
      </div>
      <canvas role="img"></canvas>
      <section aria-live="polite">
        <h2 lang="da" id="artTitle"></h2>
        <span id="artBy"></span>
        <p id="artCredit" style="margin:0">Landskab skabt i browseren</p>
      </section>
    </dialog>`)
  const prompt = $('artPrompt')
  const viewer = $('artViewer')
  const image = viewer.querySelector('canvas')
  const direction = C.position.clone()
  let selected = -1, shown = -1, pending = null

  function advance() {
    // Defer only viewer-exclusive work, while the walk is paused for the
    // dialog. One cancellable job; no extra loop, worker or WebGL texture.
    if (pending) {
      const until = performance.now() + 2
      for (let batch=0; batch<8; batch++) {
        const part = pending.next()
        if (part.done) {
          paintings.set(shown,part.value)
          display(part.value)
          break
        }
        if (performance.now() >= until) break
      }
    }
  }

  function inGallery() {
    const {x,z} = C.position
    return walkState.mode === 'inside' && walkState.upper && !walkState.stair && !walkState.riding &&
      x > 43 && z >= -45 && z < -30
  }

  function facing() {
    if (!inGallery() || inputBlocked()) return -1
    const {x,z} = C.position
    C.getWorldDirection(direction)
    if (direction.x < .3 || direction.y < -.35) return -1
    // Intersect a virtual strip at the former canvas plane. Keep selection
    // stable when lowering the gaze from the old frames to eye level.
    const distance = (44.93-x)/direction.x
    if (distance <= 0 || distance > 3.2) return -1
    return Math.round((z+36+distance*direction.z)/2.52)+2
  }

  function update() {
    if (viewer.open) return advance()
    const index = facing()
    const next = index >= works.length || index < 0 ? -1 : index
    if (next === selected) return
    selected = next
    prompt.hidden = next < 0
    if (next >= 0) {
      $('artChoice').textContent = works[next][0]
      prompt.setAttribute('aria-label','Virtuelt galleri: '+works[next][0])
    }
  }

  function display(art) {
    pending = null
    image.width = art.width
    image.height = art.height
    image.getContext('2d').drawImage(art,0,0)
    image.style.visibility = 'visible'
    $('artCredit').textContent = 'Landskab skabt i browseren'
  }

  function choose(i) {
    shown = (i+works.length)%works.length
    const [title,description] = works[shown]
    image.setAttribute('aria-label',description)
    $('artTitle').textContent = title
    $('artBy').textContent = `Digitale landskaber · 2026 · ${shown+1} af ${works.length}`
    if (paintings.has(shown)) display(paintings.get(shown))
    else {
      image.style.visibility = 'hidden'
      $('artCredit').textContent = 'Maler landskabet …'
      pending = landscapeSteps(shown)
    }
  }

  function showPainting() {
    if (selected < 0 || inputBlocked()) return
    clearControls()
    viewer.showModal()
    prompt.hidden = true
    choose(selected)
    selected = -1
  }

  prompt.onclick = showPainting
  $('artPrev').onclick = () => choose(shown-1)
  $('artNext').onclick = () => choose(shown+1)
  viewer.querySelector('button').onclick = () => viewer.close()
  viewer.onclose = () => {
    if (viewer.open) return
    pending = null
    update()
    focusView()
  }

  function browse(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      viewer.close()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      choose(shown+(e.key==='ArrowLeft'?-1:1))
    }
  }
  window.addEventListener('keydown', e => {
    if (viewer.open) e.stopImmediatePropagation()
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
    if (viewer.open) return browse(e)
    if (selected >= 0 && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      showPainting()
    }
  }, true)

  function close() {
    if (viewer.open) viewer.close()
    selected = -1
    prompt.hidden = true
    pending = null
  }
  return {update, close}
}
