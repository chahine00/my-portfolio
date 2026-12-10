// The living background: a faint network of points that drifts slowly, its links forming and
// breaking as the points move, so the page never feels quite still. Very light: a few dozen points,
// drawn about 24 times a second, only while the tab is shown. Visitors who turn off animations
// don't get it.
//
// It never competes with reading:
//  - only in the side margins, outside the text column (a mask in global.css hides it behind the
//    content), so only on screens wide enough to have margins (WIDE);
//  - never on the pages made for reading: blog posts and the blog, project and product pages, the
//    founder's page (READING);
//  - on the home page, only once the hero (which has its own point sculpture) has scrolled away,
//    or, in light mode, once the sculpture has spread out: a few of its points fly to the network's
//    points in the margins and it fades in where they land (sideNetwork.ts).

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { sideNetwork } from '../../utils/sideNetwork.ts'

// Screens narrower than this have no margins beside the text: nowhere to put it.
const WIDE = 1160
const READING = /^\/(blog|projects|products|background)(\/|$)/

const FPS = 24
const LINK = 150 // px: points closer than this are joined

function LivingNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { pathname } = useLocation()
  const reading = READING.test(pathname)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || reading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (canvas) canvas.style.opacity = '0'
      return
    }

    let w = 0
    let h = 0
    let dpr = 1
    let points: { x: number; y: number; vx: number; vy: number; phase: number }[] = []
    let color = '113, 120, 246'
    let strength = 1

    const readColor = () => {
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
      const probe = document.createElement('canvas').getContext('2d')
      if (probe && accent) {
        probe.fillStyle = accent
        const hex = probe.fillStyle // normalized to #rrggbb
        if (/^#[0-9a-f]{6}$/i.test(hex)) color = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')
      }
      // Light pages need a little more ink to be seen at all.
      const theme = document.documentElement.dataset.theme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      strength = theme === 'light' ? 1.3 : 1
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(34, Math.max(12, (w * h) / 38000)))
      // Keep the points there are (so a resize doesn't reshuffle the sky), add or drop the rest.
      while (points.length < count) {
        const angle = Math.random() * Math.PI * 2
        const speed = 5 + Math.random() * 7 // px a second: slow
        points.push({ x: Math.random() * w, y: Math.random() * h, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, phase: Math.random() * 6.28 })
      }
      points = points.slice(0, count)
    }

    let frame = 0
    let last = 0
    let shown = 0 // the canvas's own fade in and out, 0 to 1

    const heroGone = () => {
      const hero = document.getElementById('home')
      return !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.4
    }
    const allowed = () => w >= WIDE && (heroGone() || sideNetwork.handedOver)

    // Where its points are on screen (the same drift as the drawing below).
    const place = (p: (typeof points)[number], id: number) => {
      const drift = (window.scrollY * 0.06) % h
      return { id, x: p.x, y: ((((p.y - drift) % (h + 40)) + h + 40) % (h + 40)) - 20 }
    }
    const placed = () => points.map(place)
    sideNetwork.at = (id) => (points[id] ? place(points[id], id) : null)
    // The ones that show in the margins (the mask in global.css: clear up to 600px from the
    // middle), well inside the screen.
    sideNetwork.points = () =>
      w < WIDE ? [] : placed().filter((p) => Math.abs(p.x - w / 2) > 620 && p.x > 12 && p.x < w - 12 && p.y > 80 && p.y < h - 40)

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      if (now - last < 1000 / FPS) return
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now

      const target = allowed() ? 1 : 0
      shown += (target - shown) * 0.12
      if (shown < 0.01 && target === 0) {
        if (canvas.style.opacity !== '0') {
          canvas.style.opacity = '0'
          ctx.clearRect(0, 0, w, h)
        }
        return
      }
      canvas.style.opacity = shown.toFixed(3)

      // A gentle parallax: the network sits deep, so it slides a little against the scroll.
      const drift = (window.scrollY * 0.06) % h
      ctx.clearRect(0, 0, w, h)
      const t = now / 1000
      for (const p of points) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.x < -20) p.x = w + 20
        if (p.x > w + 20) p.x = -20
        if (p.y < -20) p.y = h + 20
        if (p.y > h + 20) p.y = -20
      }
      const ys = points.map((p) => (((p.y - drift) % (h + 40)) + h + 40) % (h + 40) - 20)

      ctx.lineWidth = 1
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x
          const dy = ys[i] - ys[j]
          const d2 = dx * dx + dy * dy
          if (d2 > LINK * LINK) continue
          const a = (1 - Math.sqrt(d2) / LINK) * 0.16 * strength
          ctx.strokeStyle = `rgba(${color}, ${a.toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(points[i].x, ys[i])
          ctx.lineTo(points[j].x, ys[j])
          ctx.stroke()
        }
      }
      for (let i = 0; i < points.length; i++) {
        // Each point breathes on its own beat.
        const a = (0.22 + Math.sin(t * 0.8 + points[i].phase) * 0.12) * strength
        ctx.fillStyle = `rgba(${color}, ${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(points[i].x, ys[i], 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Screens too narrow for it (phones, tablets) never run it at all: not even a check per frame.
    const start = () => {
      if (!frame && !document.hidden && w >= WIDE) frame = requestAnimationFrame(draw)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    readColor()
    resize()
    start()
    // Turning a tablet or resizing a window across the width where it starts or stops.
    const onResize = () => {
      resize()
      if (w >= WIDE) start()
      else {
        stop()
        shown = 0
        canvas.style.opacity = '0'
      }
    }
    const themeWatch = new MutationObserver(readColor)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    // The device switching mode with no toggle choice made changes no attribute, so watch it too.
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', readColor)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      sideNetwork.points = () => []
      sideNetwork.at = () => null
      themeWatch.disconnect()
      scheme.removeEventListener('change', readColor)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reading])

  return <canvas ref={canvasRef} className="living-network" aria-hidden="true" />
}

export default LivingNetwork
