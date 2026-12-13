import { globSync, readFileSync } from 'node:fs'
import { parse } from 'parse5'

// Inspect parsed attributes: entities, quoted delimiters and mixed-case HTML
// must behave as they do in a browser. Ignore examples in comments and text.
function report(file, location, message) {
  console.error(`${file}:${location.startLine}:${location.startCol}  ${message}  no-inline-js`)
  process.exitCode = 1
}

function checkScript(file, node) {
  const {src, type} = Object.fromEntries(node.attrs.map(a => [a.name, a.value.trim()]))
  if (/^application\/(?:ld\+)?json$/i.test(type)) return
  const body = node.childNodes.some(child => child.value?.trim())
  if (!src || body || /^data:/i.test(src)) {
    report(file, node.sourceCodeLocation, 'Move the script into a separate JavaScript file.')
  }
}

function checkAttribute(file, node, {name, prefix, value}) {
  const key = prefix ? prefix + ':' + name : name
  const location = node.sourceCodeLocation.attrs[key] ?? node.sourceCodeLocation
  if (/^on[a-z]/i.test(name)) {
    report(file, location, 'Register event listeners in JavaScript.')
  }
  if (/^javascript:/i.test(value.replace(/[\t\n\r]/g, '').trimStart())) {
    report(file, location, 'Replace the javascript: URL with a normal link or button.')
  }
  if (name === 'srcdoc') checkHtml(`${file}:${location.startLine} (srcdoc)`, value)
}

function checkHtml(file, html) {
  const pending = [parse(html, {sourceCodeLocationInfo:true})]
  while (pending.length) {
    const node = pending.pop()
    if (node.tagName === 'script') checkScript(file, node)
    for (const attr of node.attrs ?? []) checkAttribute(file, node, attr)
    if (node.content) pending.push(node.content)
    if (node.childNodes) pending.push(...node.childNodes)
  }
}

const files = globSync('**/*.[hH][tT][mM]{,[lL]}', {exclude:['**/node_modules/**', '**/.git/**']})
for (const file of files) checkHtml(file, readFileSync(file, 'utf8'))
