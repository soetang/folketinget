"""Small serial checks; no project assets, web server or remote browser."""
from contextlib import ExitStack
import os
from pathlib import Path
import subprocess
import sys

from browser import reserve

ROOT = Path(__file__).resolve().parents[1]
RUN = [sys.executable, "test/browser.py", "--timeout"]
JOB = """
import { withBrowser } from './test/browser.mjs'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
const mode = process.argv[1]
const events = []
try {
  await withBrowser(async browser => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.setContent('<title>local</title>')
    page.on('close', () => events.push('page'))
    context.on('close', () => events.push('context'))
    browser.on('disconnected', () => events.push('browser'))
    console.log('ready')
    if (mode === 'ok') {
      const other = spawnSync('python3', ['test/browser.py', '--', 'true'])
      assert.equal(other.status, 75)
    }
    if (mode === 'fail') throw Error('intentional')
    if (mode === 'interrupt') process.kill(process.ppid, 'SIGTERM')
    if (mode === 'interrupt' || mode === 'timeout') await new Promise(() => {})
  })
} catch (error) {
  console.error(error.message)
  process.exitCode ||= 1
} finally {
  console.log(events.join(','))
}
"""


def check(mode, expected):
    seconds = "4" if mode == "timeout" else "15"
    result = subprocess.run([*RUN, seconds, "--", "node", "--input-type=module", "-e", JOB, mode],
                            cwd=ROOT, capture_output=True, text=True)
    assert result.returncode == expected, result
    assert result.stdout.splitlines() == ["ready", "page,context,browser"], result
    if mode == "fail":
        assert "intentional" in result.stderr, result
    print(f"{mode}: closed page, context and browser; status {expected}")


if __name__ == "__main__":
    # Exercise slot contention without starting a fleet of browsers.
    with ExitStack() as stack:
        for i in range(5):
            assert reserve(stack, 5)
        assert not reserve(stack, 5)
        assert not reserve(stack, 1)
    os.environ["FOLKETINGET_BROWSER_SLOTS"] = "1"
    for case, status in [("fail", 1), ("interrupt", 143), ("timeout", 124), ("ok", 0)]:
        check(case, status)
