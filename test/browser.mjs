import { chromium } from 'playwright'
import { constants } from 'node:os'

let active = false

async function closeBrowser(browser) {
  // Close explicit contexts as well as browser.newPage()'s implicit ones.
  // A page may already be gone after a crash or a concurrent navigation.
  try {
    for (const context of browser.contexts()) {
      try {
        for (const page of context.pages()) await page.close()
      } finally {
        await context.close()
      }
    }
  } finally {
    await browser.close()
  }
}

export async function withBrowser(job, options = {}) {
  if (process.env.FOLKETINGET_BROWSER_PARENT !== String(process.ppid))
    throw Error('Run with python3 test/browser.py --timeout 420 -- node <script> [args]')
  if (active) throw Error('Only one browser job may run at a time')
  active = true
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGQUIT']
  const controller = new AbortController()
  const { signal } = controller
  function stop(name) {
    if (signal.aborted) return
    process.exitCode = 128 + constants.signals[name]
    controller.abort(Error(name))
  }
  for (const name of signals) process.on(name, stop)
  try {
    const browser = await chromium.launch({
      ...options, handleSIGINT:false, handleSIGTERM:false, handleSIGHUP:false,
    })
    try {
      signal.throwIfAborted()
      const interrupted = new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once:true })
      })
      return await Promise.race([job(browser, signal), interrupted])
    } finally {
      await closeBrowser(browser)
    }
  } finally {
    for (const name of signals) process.off(name, stop)
    active = false
  }
}
