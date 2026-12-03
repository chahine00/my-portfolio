// Secret developer mode: type "dev" anywhere (not in a text field), add ?dev to the address, or
// tap the footer's line "Independent software studio" five times quickly. The page then shows how
// it's built: an 8px grid, every section's box with its name and size, the blocks inside it, and,
// under the mouse or finger, the element itself with its tag, class and size. A small panel shows
// the screen size, the section you're in and the frame rate. Esc, "dev" again or the panel's ✕
// turns it off. All drawn on one canvas over the page, which takes no clicks: the page works as
// usual underneath.

import { useEffect, useRef, useState } from 'react'

const GRID = 8

function label(el: Element) {
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : ''
  return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}`
}

function DevMode() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('dev'))
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hud, setHud] = useState({ size: '', section: '', fps: 0 })

  // Turning it on and off.
  useEffect(() => {
    let typed = ''
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOn(false)
        return
      }
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return
      typed = (typed + event.key.toLowerCase()).slice(-3)
      if (typed === 'dev') {
        typed = ''
        setOn((value) => !value)
      }
    }
    let taps: number[] = []
    const onTap = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.footer__brand p')) return
      const now = performance.now()
      taps = [...taps.filter((t) => now - t < 2000), now]
      if (taps.length >= 5) {
        taps = []
        setOn((value) => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onTap)
    // A hint for the curious who open the console.
    console.info('%c⬡ Axihex%c  Curious how this page is built? Type "dev" anywhere on it.', 'color:#7178f6;font-weight:700', 'color:inherit')
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onTap)
    }
  }, [])

  // Drawing, while on.
  useEffect(() => {
    document.documentElement.classList.toggle('dev-mode', on)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!on || !canvas || !ctx) return

    let frame = 0
    let px = -1
    let py = -1
    let frames = 0
    let since = performance.now()
    let fps = 0
    let shownHud = { size: '', section: '', fps: -1 }
    const styles = getComputedStyle(document.documentElement)
    const accent = styles.getPropertyValue('--accent').trim() || '#7178f6'
    const cyan = styles.getPropertyValue('--accent-2').trim() || '#13b9d8'

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      frames++
      if (now - since > 500) {
        fps = Math.round((frames * 1000) / (now - since))
        frames = 0
        since = now
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // The grid: fine lines every 8px, stronger every 64px, moving with the page.
      const offset = -(window.scrollY % (GRID * 8))
      ctx.lineWidth = 1
      for (let x = 0; x <= w; x += GRID) {
        ctx.strokeStyle = x % (GRID * 8) === 0 ? 'rgba(19,185,216,0.16)' : 'rgba(19,185,216,0.05)'
        ctx.beginPath()
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, h)
        ctx.stroke()
      }
      for (let y = offset; y <= h; y += GRID) {
        const major = Math.round(y - offset) % (GRID * 8) === 0
        ctx.strokeStyle = major ? 'rgba(19,185,216,0.16)' : 'rgba(19,185,216,0.05)'
        ctx.beginPath()
        ctx.moveTo(0, Math.round(y) + 0.5)
        ctx.lineTo(w, Math.round(y) + 0.5)
        ctx.stroke()
      }

      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'
      const tag = (text: string, x: number, y: number, color: string) => {
        const tw = ctx.measureText(text).width + 10
        const ty = Math.max(y - 16, 2)
        // Always fully on screen, however narrow it is.
        const tx = Math.max(4, Math.min(x, w - tw - 4))
        ctx.fillStyle = color
        ctx.fillRect(tx, ty, tw, 16)
        ctx.fillStyle = '#fff'
        ctx.fillText(text, tx + 5, ty + 12)
      }

      // Sections and the blocks inside them.
      let here = ''
      for (const section of document.querySelectorAll<HTMLElement>('main section[id], footer.footer')) {
        const r = section.getBoundingClientRect()
        if (r.bottom < 0 || r.top > h || r.height === 0) continue
        if (r.top <= h / 2 && r.bottom >= h / 2) here = section.id || 'footer'
        ctx.setLineDash([6, 4])
        ctx.strokeStyle = accent
        ctx.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1)
        ctx.setLineDash([])
        for (const child of section.children) {
          const c = child.getBoundingClientRect()
          if (c.height < 4 || c.bottom < 0 || c.top > h) continue
          ctx.strokeStyle = 'rgba(19,185,216,0.45)'
          ctx.strokeRect(c.left + 0.5, c.top + 0.5, c.width - 1, c.height - 1)
        }
        tag(`<section> #${section.id || 'footer'}  ${Math.round(r.width)}×${Math.round(r.height)}`, Math.max(r.left, 4), Math.max(r.top, 20), accent)
      }

      // The element under the pointer.
      if (px >= 0) {
        canvas.style.display = 'none'
        const el = document.elementFromPoint(px, py)
        canvas.style.display = ''
        if (el && el !== document.documentElement && el !== document.body) {
          const r = el.getBoundingClientRect()
          ctx.fillStyle = 'rgba(19,185,216,0.12)'
          ctx.fillRect(r.left, r.top, r.width, r.height)
          ctx.strokeStyle = cyan
          ctx.lineWidth = 1.5
          ctx.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1)
          ctx.lineWidth = 1
          const pad = getComputedStyle(el).padding
          tag(`${label(el)}  ${Math.round(r.width)}×${Math.round(r.height)}  pad ${pad}`, r.left, r.top < 40 ? r.bottom + 18 : r.top, '#0e7490')
        }
      }

      // The panel re-draws only when one of its values changes.
      const size = `${w}×${h}`
      if (size !== shownHud.size || here !== shownHud.section || fps !== shownHud.fps) {
        shownHud = { size, section: here, fps }
        setHud(shownHud)
      }
    }

    const onMove = (event: PointerEvent) => {
      px = event.clientX
      py = event.clientY
    }
    frame = requestAnimationFrame(draw)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.documentElement.classList.remove('dev-mode')
    }
  }, [on])

  if (!on) return null
  return (
    <>
      <canvas ref={canvasRef} className="dev-mode__canvas" aria-hidden="true" />
      <div className="dev-mode__hud" role="status">
        <strong>⬡ dev mode</strong>
        <span>{hud.size}</span>
        <span>#{hud.section || '—'}</span>
        <span>{hud.fps} fps</span>
        <button type="button" onClick={() => setOn(false)} aria-label="Close developer mode">
          ✕
        </button>
      </div>
    </>
  )
}

export default DevMode
