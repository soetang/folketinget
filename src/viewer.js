// One modal for the walk. The gallery keeps ownership of its texture canvases.
export function createPortraitViewer({onOpen, onClose} = {}) {
  document.body.insertAdjacentHTML('beforeend', `
    <style>
      #portraitViewer{box-sizing:border-box;width:min(96vw,760px);height:94dvh;max-height:96dvh;
        padding:0 12px 14px;overflow:auto;overscroll-behavior:contain;user-select:text;
        background:#11191f;color:#fffaf0;border:1px solid #fff3;border-radius:16px;
        text-align:center;font:15px/1.45 Arial,sans-serif;overflow-wrap:anywhere}
      #portraitViewer::backdrop{background:#080e15dc}
      #portraitViewer[open]{display:grid;grid-template-columns:minmax(0,1fr);
        grid-template-rows:auto minmax(180px,1fr) auto;row-gap:10px}
      #portraitViewer div{position:sticky;top:0;background:#11191f;padding:9px 0 2px;
        display:flex;align-items:center;gap:6px;flex-wrap:wrap;grid-column:1/-1}
      #portraitViewer button{border:1px solid #fff5;min-height:44px;padding:0 13px}
      #portraitViewer button:disabled{opacity:.55;cursor:default}
      #portraitViewer button:first-child{margin-left:auto;order:1}
      #portraitViewer span{font-variant-numeric:tabular-nums;color:#ecd3a4}
      #portraitViewer canvas{display:block;width:100%;height:100%;min-height:0;
        object-fit:contain;touch-action:auto;cursor:default}
      #portraitViewer section{align-self:center;color:#d4dce1}
      #portraitViewer h2{margin:0;color:#fffaf0;font:normal clamp(22px,3vw,30px)/1.2 Georgia,serif}
      #portraitViewer p{margin:4px auto 0;max-width:60ch}
      #portraitViewer p:first-of-type{color:#ecd3a4}
      @media(max-width:420px){
        #portraitViewer{padding-inline:8px}
        #portraitViewer button{padding:0 8px;gap:4px}
        #portraitViewer kbd{display:none}
      }
      @media(min-width:560px) and (max-height:540px){
        #portraitViewer[open]{grid-template-columns:45% 1fr;grid-template-rows:auto minmax(180px,1fr);column-gap:12px}
        #portraitViewer section{align-self:safe center}
      }
    </style>
    <dialog id="portraitViewer" lang="da" aria-label="Statsministerportrætter" aria-describedby="portraitDetails">
      <div>
        <button type="button" aria-keyshortcuts="Escape" autofocus>Luk <kbd>Esc</kbd></button>
        <button type="button" aria-label="Forrige portræt" aria-keyshortcuts="ArrowLeft">Forrige</button>
        <span></span>
        <button type="button" aria-label="Næste portræt" aria-keyshortcuts="ArrowRight">Næste</button>
      </div>
      <canvas role="img"></canvas>
      <section id="portraitDetails" aria-live="polite" aria-atomic="true">
        <h2></h2>
        <p></p>
        <p>Fri fortolkning – ikke det originale maleri.</p>
        <p hidden></p>
      </section>
    </dialog>`)

  const dialog = document.getElementById('portraitViewer')
  const [dismiss, previous, next] = dialog.querySelectorAll('button')
  const image = dialog.querySelector('canvas')
  const [years, , caption] = dialog.querySelectorAll('p')
  let items, canvasFor, index

  function show(i) {
    index = i
    const {name, years: term, caption: text} = items[i]
    const source = canvasFor(i)
    image.width = source.width
    image.height = source.height
    image.getContext('2d').drawImage(source, 0, 0)
    image.setAttribute('aria-label', 'Fortolket portræt af ' + name)
    dialog.querySelector('span').textContent = `${i+1} af ${items.length}`
    dialog.querySelector('h2').textContent = name
    years.textContent = 'Statsminister ' + term
    caption.textContent = text || ''
    caption.hidden = !text
    dialog.scrollTop = 0
  }

  function step(delta) {
    if (items.length > 1) show((index + delta + items.length) % items.length)
  }

  function close() {
    if (dialog.open) dialog.close()
  }

  dismiss.onclick = close
  previous.onclick = () => step(-1)
  next.onclick = () => step(1)
  dialog.onclose = () => {
    if (dialog.open) return
    items = canvasFor = null
    image.width = 0
    onClose?.()
  }

  // Keep walk shortcuts out of the modal, preserving Tab, button activation and scrolling.
  window.addEventListener('keydown', e => {
    if (!dialog.open) return
    e.stopImmediatePropagation()
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }, true)
  window.addEventListener('keyup', e => {
    if (dialog.open) e.stopImmediatePropagation()
  }, true)
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) {
    dialog.addEventListener(type, e => e.stopPropagation())
  }

  return {
    open(list, i, getCanvas) {
      if (!list[i]) return
      items = list
      canvasFor = getCanvas
      previous.disabled = next.disabled = list.length === 1
      show(i)
      if (!dialog.open) {
        dialog.showModal()
        onOpen?.()
      }
    },
    close,
    get isOpen() { return dialog.open }
  }
}
