function speechPanel() {
  const style = document.createElement('style')
  style.textContent = `
    #speech {
      position:fixed; z-index:2; top:var(--map-top); right:max(var(--inset),env(safe-area-inset-right));
      width:min(278px,100vw - 2 * var(--inset)); padding:4px;
      max-height:max(54px,100dvh - var(--map-top) - 232px - env(safe-area-inset-bottom));
      overflow:auto; overscroll-behavior:contain; border:var(--edge); border-radius:24px;
      background:var(--glass); box-shadow:0 3px 14px #0002; backdrop-filter:blur(14px)
    }
    #atlas:not([hidden]) ~ #speech, body.hide #speech { display:none }
    #speech > div:first-child { display:flex; align-items:center; justify-content:space-between; padding-left:10px }
    #speech strong { font:17px Georgia,serif }
    #speech-clock { font:600 16px Arial,sans-serif; font-variant-numeric:tabular-nums; color:#ffebc1 }
    #speech button { padding:0 12px; min-height:44px; background:#fff1 }
    #speech button:hover { background:#fff3 }
    #speech button:disabled { opacity:.6; cursor:default }
    #speech-notes { padding:6px }
    #speech textarea {
      display:block; width:100%; height:clamp(72px,16dvh,154px); resize:none; user-select:text;
      border:none; border-radius:12px; background:#fffaf0; color:#142230; padding:10px;
      font:16px/1.4 Georgia,serif
    }
    #speech textarea:focus { outline:2px solid #ffda84 }
    #speech-read:not([hidden]) { margin:6px auto 0 }
    @media(min-width:601px) and (max-height:480px) {
      #speech { max-height:calc(100dvh - var(--map-top) - 88px) }
    }
    @media(min-width:510px) and (max-width:600px) and (max-height:370px) {
      #speech { top:auto; bottom:20px; right:72px; max-height:130px }
    }`
  document.head.append(style)
  const panel = document.createElement('section')
  panel.id = 'speech'
  panel.hidden = true
  panel.setAttribute('aria-label','Taletid og noter')
  panel.insertAdjacentHTML('beforeend',`
    <div>
      <strong></strong>
      <span id="speech-clock" role="timer" aria-label="Taletid"></span>
      <button type="button" aria-controls="speech-notes" aria-expanded="false">Noter</button>
    </div>
    <div id="speech-notes" hidden>
      <textarea aria-label="Talenoter" placeholder="Skriv dine talenoter her …"></textarea>
      <button type="button" id="speech-read" hidden>Læs højt</button>
    </div>`)
  document.body.append(panel)
  return panel
}

function localReader(notes, button) {
  const synth = window.speechSynthesis
  const Utterance = window.SpeechSynthesisUtterance
  if (!synth || !Utterance) return () => {}

  let voice, current
  function sync() {
    button.hidden = !voice && !current
    button.disabled = !current && !notes.value.trim()
    button.textContent = current ? 'Stop oplæsning' : 'Læs højt'
  }
  function voices() {
    // Never fall back to a network voice or the system default.
    voice = synth.getVoices().find(v => v.localService && /^da([-_]|$)/i.test(v.lang))
    sync()
  }
  function stop() {
    if (!current) return
    current = null
    synth.cancel()
    sync()
  }
  button.onclick = () => {
    if (current) return stop()
    if (!voice || !notes.value.trim()) return
    const utterance = new Utterance(notes.value.trim())
    utterance.lang = voice.lang
    utterance.voice = voice
    utterance.onend = utterance.onerror = () => {
      if (current !== utterance) return
      current = null
      sync()
    }
    current = utterance
    sync()
    synth.speak(utterance)
  }
  notes.oninput = sync
  synth.addEventListener('voiceschanged', voices)
  voices()
  return stop
}

const digits = n => String(n).padStart(2,'0')

export function createSpeech({focusView,clearControls}) {
  const panel = speechPanel()
  const heading = panel.querySelector('strong'), clock = panel.querySelector('#speech-clock')
  const toggle = panel.querySelector('button'), editor = panel.querySelector('#speech-notes')
  const notes = editor.querySelector('textarea')
  notes.value = ''
  const stopReading = localReader(notes, editor.querySelector('#speech-read'))
  let started, elapsed, editing = false

  function collapse() {
    stopReading()
    editing = false
    editor.hidden = true
    toggle.setAttribute('aria-expanded','false')
  }
  toggle.onclick = () => {
    if (!editor.hidden) {
      collapse()
      focusView()
      return
    }
    editor.hidden = false
    toggle.setAttribute('aria-expanded','true')
    notes.focus()
  }
  notes.onfocus = () => {
    clearControls()
    editing = true
  }
  notes.onblur = () => { editing = false }
  notes.onkeydown = event => {
    event.stopPropagation()
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault()
      editing = false
      focusView()
    }
  }

  function update() {
    if (panel.hidden) return
    const seconds = Math.floor((performance.now() - started)/1000)
    if (seconds === elapsed) return
    elapsed = seconds
    clock.textContent = `${digits(Math.floor(seconds/60))}:${digits(seconds%60)}`
  }
  function start(title) {
    collapse()
    heading.textContent = title
    started = performance.now()
    elapsed = -1
    panel.hidden = false
    update()
  }
  function stop() {
    if (panel.hidden) return
    collapse()
    panel.hidden = true
  }
  return {start, stop, update, get active(){return !panel.hidden}, get editing(){return editing}}
}
