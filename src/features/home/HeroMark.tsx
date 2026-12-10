// The home hero's picture: the Axihex hexagon reimagined as the three layers of an application
// (Interface, Backend, Infrastructure).
// - At rest the plates bob in a quick ripple up the stack (it keeps opening and closing), the shadow
//   breathes with them, and a pulse of light shoots up through them every few seconds.
// - Hovering the drawing with a mouse opens the stack up (an "exploded view"): the top plate rises,
//   the bottom sinks. Not on touch screens, where a tap would move the plates under the finger.
// - Click a plate (or its button below) to select it: it lifts, spins once around its own axis (top
//   and sides together, like a real hexagonal plate, overshooting a little and springing back), and
//   the caption, a console readout, says which layer is on.
// - On arrival the hexagons fly in from all over the drawing, scattered and tumbling, and come
//   together as a flying saucer, widest at the base: Infrastructure is its wide rim (the
//   foundation), Backend sits on it, Interface is the small dome on top, and the small scattered
//   hexagons become the lights around the rim. A soft beam then shines down from it. It plays each
//   time you scroll down to the drawing (not when scrolling back up to it), and again when the
//   navbar's Home link (or the back-to-top button) brings you back to the top.
// Colors follow the theme (light / dark): see "Home hero" in global.css.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BACK_AT_TOP_EVENT } from '../../utils/goToTop.ts'

// "y": where the plate sits in the saucer; "sx"/"sy": its size there (Infrastructure the biggest,
// then Backend, then Interface: the dome, small and a little taller). "from": where it starts,
// scattered: an offset, a tilt and a size.
const layers = [
  {
    name: 'Interface',
    y: 100,
    sx: 0.46,
    sy: 0.62,
    from: { x: -150, y: -70, turn: -38, scale: 0.7 },
  },
  {
    name: 'Backend',
    y: 124,
    sx: 0.72,
    sy: 0.8,
    from: { x: 170, y: -40, turn: 24, scale: 0.55 },
  },
  {
    name: 'Infrastructure',
    y: 146,
    sx: 1,
    sy: 1,
    from: { x: -120, y: 90, turn: 46, scale: 0.8 },
  },
]

// The part of the drawing shown: the saucer's 390 × 290 drawing, cropped evenly on every side
// (same center, so the shadow's breath keeps its origin) so the saucer fills more of its box. The
// pieces flying in start outside it, which is fine: the drawing doesn't clip.
const VIEW_W = 312
const VIEW_H = 232
const VIEW_BOX = `${(390 - VIEW_W) / 2} ${(290 - VIEW_H) / 2} ${VIEW_W} ${VIEW_H}`

// A plate: a regular hexagon of radius R lying flat, seen at an angle (its depth squashed by SQUASH,
// so the drawing is 44 units from the center to the front edge), and THICK units thick.
const R = 115
const SQUASH = 44 / (R * Math.sin(Math.PI / 3))
const THICK = 9
const SPIN_MS = 700
// Longer than the whole formation (the beam lands last, 4.2s in, global.css).
const FORMATION_MS = 5000

// The six corners after turning the plate by "turn" degrees around its vertical axis.
function corners(turn: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = ((turn + k * 60) * Math.PI) / 180
    return { x: R * Math.cos(a), y: SQUASH * R * Math.sin(a), mid: Math.sin(a + Math.PI / 6) }
  })
}

const fmt = (n: number) => n.toFixed(2)

// The top face, and the sides that face the viewer (each a strip pushed down by the thickness).
function plateShape(turn: number) {
  const c = corners(turn)
  const face = `M${c.map((p) => `${fmt(p.x)} ${fmt(p.y)}`).join(' L')} Z`
  const side = c
    .map((p, k) => {
      const q = c[(k + 1) % 6]
      // Only the sides whose middle is in front (toward the viewer) show.
      if (p.mid <= 0) return ''
      return `M${fmt(p.x)} ${fmt(p.y)} L${fmt(q.x)} ${fmt(q.y)} L${fmt(q.x)} ${fmt(q.y + THICK)} L${fmt(p.x)} ${fmt(p.y + THICK)} Z`
    })
    .join(' ')
  return { face, side }
}

const still = plateShape(0)

// A small flat hexagon (the scattered pieces that become the rim's lights).
const smallHex = (r: number) =>
  `M${Array.from({ length: 6 }, (_, k) => {
    const a = (k * 60 * Math.PI) / 180
    return `${fmt(r * Math.cos(a))} ${fmt(r * SQUASH * 1.6 * Math.sin(a))}`
  }).join(' L')} Z`

// The rim's lights: along the plate's front sides (the ones facing the viewer), halfway down its
// thickness. Each starts somewhere around the drawing (dx, dy: how far from its place), tumbling.
const rimLights = (() => {
  const c = corners(0)
  const spots: { x: number; y: number }[] = []
  c.forEach((p, k) => {
    const q = c[(k + 1) % 6]
    if (p.mid <= 0) return
    for (const t of [0.25, 0.75]) spots.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t + THICK / 2 })
  })
  const starts = [
    { dx: 150, dy: -150 },
    { dx: -40, dy: -170 },
    { dx: 140, dy: 90 },
    { dx: -150, dy: 80 },
    { dx: 60, dy: -130 },
    { dx: -170, dy: -110 },
  ]
  return spots.map((spot, i) => ({ ...spot, ...starts[i % starts.length], turn: i % 2 ? 140 : -120 }))
})()
const lightHex = smallHex(3.6)

// The glyph on a plate turns with it: un-squash, turn, squash again.
const glyphTurn = (turn: number) => `scale(1 ${SQUASH}) rotate(${turn}) scale(1 ${1 / SQUASH})`

// layer / onLayer (optional): choosing a layer from outside (the capabilities beside it in
// BuildSection.tsx), and hearing which one the visitor picked here. poke (optional): each new
// value spins the chosen plate again and flashes its button as if pressed (the layer's card was
// tapped on a phone).
function HeroMark({
  layer,
  onLayer,
  poke,
}: { layer?: number; onLayer?: (index: number) => void; poke?: number } = {}) {
  const [selected, setSelected] = useState(0)
  // Whether the visitor has picked a layer themselves yet: until then, on phones, the buttons
  // nudge to say they can be tapped (global.css, data-touched).
  const [touched, setTouched] = useState(false)
  const pick = (i: number) => {
    setTouched(true)
    select(i)
  }
  // The spin of a chosen plate: drawn straight onto that plate's few shapes, frame by frame (see
  // select), so the rest of the drawing isn't rebuilt 60 times a second. spinning: which plate.
  const frame = useRef(0)
  const spinning = useRef(-1)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // The nudge only runs while the figure is on screen (data-onscreen, global.css): off screen it
  // kept the page redrawing for nothing. Set on the element itself, so nothing re-renders.
  const figureRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const figure = figureRef.current
    if (!figure) return
    const observer = new IntersectionObserver(([entry]) => figure.toggleAttribute('data-onscreen', entry.isIntersecting))
    observer.observe(figure)
    return () => observer.disconnect()
  }, [])

  // A layer chosen from outside: select it here too (with its spin), unless it already is.
  const selectedRef = useRef(selected)
  const selectRef = useRef(select)
  useLayoutEffect(() => {
    selectedRef.current = selected
    selectRef.current = select
  })
  useEffect(() => {
    if (layer !== undefined && layer !== selectedRef.current) selectRef.current(layer)
  }, [layer])

  // A poke: the chosen plate spins once more, and its button flashes as if pressed.
  const [pressed, setPressed] = useState(false)
  useEffect(() => {
    if (!poke) return
    selectRef.current(selectedRef.current)
    setPressed(true)
    const timer = window.setTimeout(() => setPressed(false), 450)
    return () => window.clearTimeout(timer)
  }, [poke])

  // The saucer comes together once the drawing is on screen (not while it's scrolled away), and
  // again each time the visitor is brought back to the top (a new "assembly" key replays it).
  const drawingRef = useRef<HTMLDivElement>(null)

  // The drawing is a stack of see-through layers (see the return below). Their endless movements
  // run on the layers themselves, moved by the graphics card, and need the size of one unit of the
  // drawing in pixels (it's scaled to fit its box): "--u".
  useEffect(() => {
    const drawing = drawingRef.current
    if (!drawing) return
    // The layers are made anew on each replay (their key), so the first one is looked up each time.
    const measure = () => {
      const svg = drawing.querySelector('svg')
      if (!svg) return
      const unit = Math.min(svg.clientWidth / VIEW_W, svg.clientHeight / VIEW_H)
      if (unit > 0) drawing.style.setProperty('--u', unit.toFixed(4))
    }
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(drawing)
    return () => resized.disconnect()
  }, [])
  const [assembling, setAssembling] = useState(false)
  const [assembly, setAssembly] = useState(0)
  useEffect(() => {
    const drawing = drawingRef.current
    if (!drawing) return
    // Coming into view: it flies together. Leaving out the bottom (the visitor scrolled back up
    // past it): it's quietly scattered again, so the next scroll down plays it once more.
    // Leaving out the top (scrolled down past it): it stays together, so scrolling back up
    // finds the saucer already assembled, with no replay.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setAssembling(true)
      } else if (entry.boundingClientRect.top > 0) {
        setAssembling(false)
        setAssembly((n) => n + 1)
      } else {
        setAssembling(true)
      }
    })
    observer.observe(drawing)
    const replay = () => setAssembly((n) => n + 1)
    window.addEventListener(BACK_AT_TOP_EVENT, replay)
    return () => {
      observer.disconnect()
      window.removeEventListener(BACK_AT_TOP_EVENT, replay)
    }
  }, [])

  // Out of sight, its endless movements (the plates' float, the lights) pause (global.css, data-away):
  // an SVG's parts are redrawn on every frame. Scrolled past it, that waits until the formation is
  // surely over, so coming back never finds it half done.
  useEffect(() => {
    const drawing = drawingRef.current
    if (!drawing) return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (entry.isIntersecting) drawing.removeAttribute('data-away')
        else if (entry.boundingClientRect.top > 0) drawing.setAttribute('data-away', '')
        else timer = window.setTimeout(() => drawing.setAttribute('data-away', ''), FORMATION_MS)
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(drawing)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  // Plate i drawn turned by "turn" degrees (0: at rest): its top (and its light), its sides and
  // its glyph, in every layer it has. Looked up each time: the layers are made anew on a replay.
  function drawTurn(i: number, turn: number) {
    const drawing = drawingRef.current
    if (!drawing) return
    const { face, side } = turn ? plateShape(turn) : still
    const slot = `.plate-slot--${i}`
    drawing.querySelectorAll(`${slot} .plate-face, ${slot} .plate-light`).forEach((path) => path.setAttribute('d', face))
    drawing.querySelectorAll(`${slot} .plate-edge`).forEach((path) => path.setAttribute('d', side))
    drawing.querySelectorAll(`${slot} .plate-turn`).forEach((group) => {
      if (turn) group.setAttribute('transform', glyphTurn(turn))
      else group.removeAttribute('transform')
    })
    // The rim's lights sit on the bottom plate's still edge: hidden while it turns.
    if (i === 2) drawing.toggleAttribute('data-rim-off', turn !== 0)
  }

  function stopSpin() {
    cancelAnimationFrame(frame.current)
    if (spinning.current >= 0) drawTurn(spinning.current, 0)
    spinning.current = -1
  }

  function select(i: number) {
    setSelected(i)
    onLayer?.(i)
    stopSpin()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    spinning.current = i
    let start = -1 // the first frame's time
    const step = (now: number) => {
      if (start < 0) start = now
      const t = Math.min((now - start) / SPIN_MS, 1)
      // Fast start, then a small overshoot past a full turn that springs back (an "ease out back").
      const c = 1.6
      const eased = 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
      if (t < 1) {
        drawTurn(i, eased * 360)
        frame.current = requestAnimationFrame(step)
      } else stopSpin()
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <figure ref={figureRef} className="layer-figure" data-touched={touched || undefined}>
      <figcaption>The anatomy of a product</figcaption>
      <div ref={drawingRef} className={assembling ? 'layer-drawing layer-drawing--assemble' : 'layer-drawing'}>
        {/* Pointer shortcut only: the radio buttons below are the accessible way to choose a layer.
            A stack of see-through layers, one drawing: the shadow, the beam, then each plate (bottom
            to top, so the upper ones sit in front). Each layer's endless movement (the shadow's
            breath, the beam's pulse, a plate's float) runs on the layer itself, so the graphics
            card slides a picture it has already drawn instead of the page redrawing the whole
            saucer, glows and all, on every frame. The arrival too: each plate's flight, the shadow
            growing and the beam coming on move whole layers (global.css), and each plate's climbing
            light and the rim's lights are layers of their own, so the plates are drawn once and
            never redrawn while they fly or shine. "key" (the assembly): a new value replays it. */}
        <svg key={`shadow-${assembly}`} className="layer-svg layer-breathe" viewBox={VIEW_BOX} focusable="false" aria-hidden="true">
          <defs>
            {/* style, not the stopColor attribute: CSS variables only work in style. Used by the
                other layers too (ids are shared across the page). */}
            <linearGradient id="plate-active" x1="0" y1="0" x2="1" y2="1">
              <stop style={{ stopColor: 'var(--plate-on-1)' }} />
              <stop offset="0.55" style={{ stopColor: 'var(--plate-on-2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--plate-on-3)' }} />
            </linearGradient>
            <linearGradient id="plate-idle" x1="0" y1="0" x2="1" y2="1">
              <stop style={{ stopColor: 'var(--plate-idle-1)' }} />
              <stop offset="1" style={{ stopColor: 'var(--plate-idle-2)' }} />
            </linearGradient>
            {/* The beam under the saucer: bright at the saucer, fading toward the ground. */}
            <linearGradient id="saucer-beam" x1="0" y1="0" x2="0" y2="1">
              <stop style={{ stopColor: 'var(--plate-light)', stopOpacity: 0.32 }} />
              <stop offset="1" style={{ stopColor: 'var(--plate-light)', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <g transform="translate(195 30)">
            <g className="saucer-shadow">
              <ellipse className="layer-shadow" cx="0" cy="232" rx="110" ry="14" />
            </g>
          </g>
        </svg>
        {/* The beam: the layer breathes, the group inside fades it in. */}
        <svg key={`beam-${assembly}`} className="layer-svg layer-beam" viewBox={VIEW_BOX} focusable="false" aria-hidden="true">
          <g transform="translate(195 30)">
            <g className="saucer-beam-place">
              <path className="saucer-beam" d="M-40 200 L40 200 L100 234 L-100 234 Z" fill="url(#saucer-beam)" />
            </g>
          </g>
        </svg>
        {[2, 1, 0].flatMap((i) => {
          const active = i === selected
          // Drawn at rest: the spin turns it directly (drawTurn).
          const { face, side } = still
          const { from } = layers[i]
          // The layer floats (the wave) and flies in from the scattered start (global.css): "--oy"
          // is where the plate sits from the drawing's middle (195, 145), the point it turns around.
          const style = {
            '--i': i,
            '--sy': layers[i].sy,
            '--oy': 30 + layers[i].y - 145,
            '--from-x': `${from.x}px`,
            '--from-y': `${from.y}px`,
            '--from-turn': `${from.turn}deg`,
            '--from-scale': from.scale,
          } as CSSProperties
          // One layer of a plate: its place (and size) in the saucer, where it goes when the stack
          // opens (hover), its lift when chosen, then what this layer draws.
          const plateLayer = (part: string, content: ReactNode, hit = false) => (
            <svg
              key={`${layers[i].name}-${part}-${assembly}`}
              className={`layer-svg plate-float plate-layer plate-layer--${part}`}
              style={style}
              viewBox={VIEW_BOX}
              focusable="false"
              aria-hidden="true"
            >
              <g transform="translate(195 30)">
                <g transform={`translate(0 ${layers[i].y})`}>
                  <g transform={`scale(${layers[i].sx} ${layers[i].sy})`}>
                    <g className={`plate-slot plate-slot--${i}`}>
                      <g className={active ? 'plate plate--active' : 'plate'}>{content}</g>
                      {/* The click area: an invisible plate that never lifts or spins, so the plate
                          under the pointer is always the one selected. (When the drawing itself was
                          clicked, a plate could move out from under the pointer mid-click and the
                          plate behind it got the click.) */}
                      {hit && <path className="plate-hit" d={`${still.face} ${still.side}`} onClick={() => pick(i)} />}
                    </g>
                  </g>
                </g>
              </g>
            </svg>
          )
          const parts = [
            plateLayer(
              'body',
              <>
                <path className="plate-edge" d={side} />
                <path className="plate-face" d={face} fill={active ? 'url(#plate-active)' : 'url(#plate-idle)'} />
                <g className="plate-turn">
                  {i === 0 && (
                    <g className="plate-glyph">
                      <path d="M-29 0 -14.5 -11h29L29 0 14.5 11h-29Z" />
                      <ellipse rx="6.5" ry="2.8" fill="currentColor" stroke="none" />
                    </g>
                  )}
                  {i === 1 && <path className="plate-glyph" d="m-41 1 25-10m-16 16 45-18m-32 23 29-12" />}
                  {i === 2 && <path className="plate-glyph" strokeDasharray="3 4" d="M-68 0 -34 -25h68L68 0 34 25h-68Z" />}
                </g>
              </>,
              true,
            ),
            // The climbing light: each plate's edge brightens in turn, bottom to top (the layer's
            // opacity pulses, so the glow is drawn once).
            plateLayer('light', <path className="plate-light" d={face} />),
          ]
          // The rim's lights: scattered hexagons that fly in and settle along its edge.
          if (i === 2)
            parts.push(
              plateLayer(
                'rim',
                rimLights.map((light, k) => (
                  <g key={k} transform={`translate(${fmt(light.x)} ${fmt(light.y)})`}>
                    <g
                      className="rim-light-place"
                      style={
                        {
                          '--from-x': `${light.dx}px`,
                          '--from-y': `${light.dy}px`,
                          '--from-turn': `${light.turn}deg`,
                          '--from-scale': 2.2,
                          '--k': k,
                        } as CSSProperties
                      }
                    >
                      <path className="rim-light" d={lightHex} style={{ '--k': k } as CSSProperties} />
                    </g>
                  </g>
                )),
              ),
            )
          return parts
        })}
      </div>
      <fieldset className={pressed ? 'layer-switch layer-switch--pressed' : 'layer-switch'}>
        <legend className="sr-only">Explore an application layer</legend>
        {layers.map((layer, i) => (
          <label key={layer.name}>
            <input type="radio" name="app-layer" checked={selected === i} onChange={() => pick(i)} />
            <span>{layer.name}</span>
          </label>
        ))}
      </fieldset>
      {/* A console readout: which layer is on. What it is and what it gives are told beside the
          saucer (BuildSection.tsx), so it isn't said twice. */}
      <p className="layer-caption" aria-live="polite">
        <span className="layer-caption__dot" aria-hidden="true" />
        Layer 0{selected + 1} / 0{layers.length} · <strong>{layers[selected].name}</strong> online
      </p>
    </figure>
  )
}

export default HeroMark
