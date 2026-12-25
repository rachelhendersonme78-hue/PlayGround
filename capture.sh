#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory outside the project}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"

run() {
  /usr/bin/time -p "$@"
}

resolved_capture_dir="$(run realpath -m "$CAPTURE_DIR")"
case "$resolved_capture_dir/" in
  "$PROJECT_DIR/"*) echo 'CAPTURE_DIR must be outside the source project.' >&2; exit 1 ;;
esac
CAPTURE_DIR="$resolved_capture_dir"
run mkdir -p "$CAPTURE_DIR"
export CAPTURE_URL CAPTURE_DIR PROJECT_DIR RUNTIME_DIR
run node <<'NODE'
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const runtime = path.join(process.env.HOME, '.local/share/omgithub-playwright')
const localRequire = createRequire(path.join(runtime, 'package.json'))
const { chromium } = localRequire('playwright')
const configPath = path.join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + fs.readFileSync(path.join(runtime, 'display'), 'utf8').trim()
const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
const origin = new URL(url).origin
const infra = error => Object.assign(error instanceof Error ? error : new Error(String(error)), { exitCode: 75 })
const defect = message => Object.assign(new Error(message), { exitCode: 1 })
let browser
let exitCode = 0
;(async () => {
  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(infra)
    for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      let page
      try {
        page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }).catch(infra)
        page.setDefaultTimeout(15000)
        const pageErrors = []
        page.on('pageerror', error => pageErrors.push(error.message))
        page.on('response', response => {
          if (response.status() >= 400 && new URL(response.url()).origin === origin) pageErrors.push(`HTTP ${response.status()} ${response.url()}`)
        })
        let response
        try { response = await page.goto(url, { waitUntil: 'load', timeout: 45000 }) }
        catch (error) { throw infra(error) }
        if (!response?.ok()) {
          const status = response?.status()
          throw status === undefined || [408, 429, 500, 502, 503, 504].includes(status)
            ? infra(new Error(`Temporary navigation failure: HTTP ${status ?? 'none'}`))
            : defect(`Preview returned HTTP ${status}`)
        }
        const start = page.locator('#startBtn')
        await start.waitFor({ state: 'visible' }).catch(() => { throw defect('Game start control did not render') })
        const bodyVisible = await page.locator('body').evaluate(element => {
          const style = getComputedStyle(element), rect = element.getBoundingClientRect()
          return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
        })
        if (!bodyVisible) throw defect('Page body is hidden or has no rendered area')
        await start.click()
        await page.waitForFunction(() => {
          const canvas = document.querySelector('#game')
          if (!canvas || canvas.width < 1 || canvas.height < 1) return false
          const pixel = canvas.getContext('2d')?.getImageData(20, 20, 1, 1).data
          return Boolean(pixel && pixel[3] > 0 && getComputedStyle(document.querySelector('#startPanel')).display === 'none')
        }, { timeout: 10000 }).catch(() => { throw defect('Basketball court did not render after starting the game') })
        await page.waitForTimeout(300)
        if (pageErrors.length) throw defect(`Browser rendering errors: ${pageErrors.join('; ')}`)
        await page.screenshot({ path: path.join(output, `final-${name}.png`), timeout: 30000 }).catch(error => { throw infra(error) })
        console.log(`Saved ${name} screenshot at ${width}x${height}: ${path.join(output, `final-${name}.png`)}`)
      } finally {
        await page?.close().catch(() => {})
      }
    }
  } catch (error) {
    console.error(error)
    exitCode = error.exitCode || 1
  } finally {
    if (browser) await browser.close().catch(error => { console.error(error); exitCode ||= 75 })
  }
})().then(() => { process.exitCode = exitCode })
NODE
