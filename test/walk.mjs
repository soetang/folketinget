import { withBrowser } from './browser.mjs'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { walk } from './walk-browser.mjs'

const devices = {
  mobile: { viewport: { width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true },
  desktop: { viewport: { width:1280, height:720 }, deviceScaleFactor:1, isMobile:false, hasTouch:false },
}
const seconds = { smoke:900, doors:1200, full:2700 }

async function options() {
  const { values: { suite, device, out } } = parseArgs({ options: {
    suite: { type:'string', default:'smoke' },
    device: { type:'string', default:'mobile' },
    out: { type:'string' },
  } })
  if (!Object.hasOwn(seconds, suite) || !['mobile','desktop','both'].includes(device) || out?.trim() === '')
    throw Error('Usage: npm run test:walk -- [--suite smoke|doors|full] [--device mobile|desktop|both] [--out DIR]')
  const base = tmpdir()
  await mkdir(out || base, { recursive:true })
  const directory = out ? resolve(out) : await mkdtemp(join(base, 'folketinget-walk-'))
  return { suite, device, directory }
}

// Only these published files can be served. Never resolve a request path
// against the file system, or run a rebuild as a side effect of testing.
async function site() {
  const files = new Map()
  for (const [file, type] of [
    ['index.html','text/html; charset=utf-8'],
    ['load-error.js','text/javascript; charset=utf-8'],
    ['bundle.js','text/javascript; charset=utf-8'],
    ['assets/horse.glb','model/gltf-binary'],
  ]) {
    const data = await readFile(new URL('../docs/'+file, import.meta.url))
    files.set('/'+file, { type, data })
  }
  files.set('/', files.get('/index.html'))
  return createServer((req, res) => {
    const file = files.get(req.url)
    if (req.method !== 'GET' || !file) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type':file.type,
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:",
    }).end(file.data)
  })
}

async function walkDevice(browser, origin, suite, directory, run, signal) {
  console.log(`${suite}: ${run.device}`)
  const context = await browser.newContext({ ...devices[run.device], serviceWorkers:'block' })
  try {
    context.setDefaultTimeout(0)
    context.setDefaultNavigationTimeout(0)
    signal.throwIfAborted()
    await walk(context, origin, suite, directory, run)
  } finally {
    await context.close()
  }
}

async function run({ suite, device, directory }) {
  console.log(`Walk results: ${directory}`)
  const results = { suite, device, runs:[], errors:[], ok:false }
  const profiles = device === 'both' ? Object.keys(devices) : [device]
  let server
  try {
    server = await site()
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const origin = `http://127.0.0.1:${server.address().port}`
    await withBrowser(async (browser, signal) => {
      results.chromium = browser.version()
      for (const name of profiles) {
        signal.throwIfAborted()
        const run = { device:name, ...devices[name], views:[], errors:[] }
        results.runs.push(run)
        await walkDevice(browser, origin, suite, directory, run, signal)
      }
    }, { args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  } catch (error) {
    results.errors.push(error.message)
  } finally {
    if (server?.listening) {
      const closed = once(server, 'close')
      server.close()
      server.closeAllConnections()
      await closed
    }
    results.ok = !results.errors.length && results.runs.every(run => !run.errors.length)
    await writeFile(join(directory, 'results.json'), JSON.stringify(results, null, 2)+'\n')
  }
  if (!results.ok) throw Error([...results.errors, ...results.runs.flatMap(run => run.errors)].join('\n'))
  console.log('Walk passed')
}

options().then(run).catch(error => {
  console.error(error.message)
  process.exitCode ||= 1
})
