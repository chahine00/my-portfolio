// Makes light WebP copies of the post and project photos, for the big photo on their pages and the
// featured card on the home page (src/utils/asset.ts, "webpSet"):
//   public/projects/<slug>/1.jpg → public/projects/<slug>/web/1-1200.webp and 1-1600.webp
// (never wider than the photo itself). The full-screen view keeps the original photo.
// Run it after adding or replacing photos:  node scripts/make-webp.mjs
// It uses Google Chrome (no package to install). Photos whose copies are newer are skipped. A photo
// without copies still shows: the page falls back to the original.

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const WIDTHS = [1200, 1600]
// High, so the small text in screenshots stays sharp. The lower ones only when a copy would weigh
// more than the photo itself.
const QUALITIES = [0.86, 0.8, 0.72]

const root = path.resolve(import.meta.dirname, '../public')
const jobs = []
for (const group of ['projects', 'updates', 'products']) {
  const dir = path.join(root, group)
  if (!fs.existsSync(dir)) continue
  for (const slug of fs.readdirSync(dir)) {
    const folder = path.join(dir, slug)
    if (!fs.statSync(folder).isDirectory()) continue
    for (const file of fs.readdirSync(folder)) {
      if (!/\.(jpe?g|png)$/i.test(file)) continue
      const src = path.join(folder, file)
      for (const width of WIDTHS) {
        const out = path.join(folder, 'web', `${path.parse(file).name}-${width}.webp`)
        if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) continue
        jobs.push({ src, out, width })
      }
    }
  }
}
if (!jobs.length) {
  console.log('Nothing to do.')
  process.exit()
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'webp-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const port = await new Promise((resolve) => {
  chrome.stderr.on('data', (data) => {
    const found = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(data))
    if (found) resolve(found[1])
  })
})
let page
while (!page) page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((target) => target.type === 'page')
const socket = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve) => (socket.onopen = resolve))
const waiting = new Map()
let id = 0
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data)
  waiting.get(message.id)?.(message.result)
}
const run = (expression) =>
  new Promise((resolve, reject) => {
    waiting.set(++id, (result) => (result?.exceptionDetails ? reject(new Error(result.exceptionDetails.exception?.description)) : resolve(result.result.value)))
    socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
  })

for (const { src, out, width } of jobs) {
  const photo = fs.readFileSync(src)
  const type = /png$/i.test(src) ? 'image/png' : 'image/jpeg'
  for (const quality of QUALITIES) {
    const encoded = await run(`(async () => {
      const blob = await (await fetch('data:${type};base64,${photo.toString('base64')}')).blob()
      const whole = await createImageBitmap(blob)
      const w = Math.min(${width}, whole.width), h = Math.round(whole.height * w / whole.width)
      const small = await createImageBitmap(blob, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' })
      const canvas = new OffscreenCanvas(w, h)
      canvas.getContext('2d').drawImage(small, 0, 0)
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: ${quality} })).arrayBuffer())
      let text = ''
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192))
      return btoa(text)
    })()`)
    const webp = Buffer.from(encoded, 'base64')
    if (webp.length > photo.length && quality !== QUALITIES.at(-1)) continue
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, webp)
    console.log(`${path.relative(root, out)}  ${photo.length >> 10}k → ${webp.length >> 10}k${quality < QUALITIES[0] ? ` (quality ${quality})` : ''}`)
    break
  }
}
socket.close()
chrome.kill()
