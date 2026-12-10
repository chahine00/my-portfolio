// The Axihex Canvas: the home hero's living sculpture. No labels, no diagram: a field of points and
// fine lines, drawn in the accent colors, that keeps assembling itself into what the studio makes.
// Its meaning: one independent studio, able to make many different products, its own or its
// clients'.
//
// - On arrival: the sculpture emerges from empty space, each point growing out of the center.
// - Over time: the points assemble, dissolve and reorganize into recognizable forms, one after
//   another: the Axihex mark (the studio, first), a light bulb (an idea comes in), a smartphone,
//   a browser, a game controller (what comes out), a honeycomb (one studio), then the mark again. Each one slowly turns while it holds, then scatters
//   and flows into the next, each point on its own schedule.
// - With the pointer: a subtle response. The sculpture turns a little toward it and comes a touch
//   closer (more depth), and the points near it lean softly aside. A finger does the same.
// - Playable: drag across it (mouse or finger) and the points are swept along and spread over the
//   screen; click or tap and they burst out from that spot. Each point then springs back into the
//   form on its own, with a little sway. On phones a vertical swipe still scrolls the page
//   (touch-action, global.css): taps and sideways swipes play.
// - On scroll: it flies apart into the stars. Part of its points travel out to the very stars of
//   the space behind the page (SpaceJourney.tsx), shrinking to their size and color, while the
//   rest scatter into depth and fade; as the hero ends, the real stars come in under them and
//   stay for the rest of the page, so the sculpture and the space read as one. Each one leaves a
//   short streak as it flies (longest mid-flight, gone as it lands) and flares as it lands, so the
//   change reads at a glance; the stars themselves stay as faint as ever.
//   Light mode: no stars on white, so the points land on a blueprint instead: a dot grid behind
//   the hero (global.css, "Light mode: the blueprint"), which opens out from where the shape was
//   as they go, each point pinned onto its dot with a small ring, then fades before the next
//   section, leaving the page as it was. Older browsers: it simply
//   separates and fades. "progress" (0 → 1) comes from the hero (HomeHero.tsx).
//
// One <canvas>, drawn with the 2D context: a few hundred points, the lines between neighbors
// worked out once per form, so a frame stays cheap on phones. It only runs while on screen and the
// tab is visible. Visitors who turn off animations get it still, fully built.

import { useEffect, useRef, type MutableRefObject } from 'react'
import { sideNetwork } from '../../utils/sideNetwork.ts'

type Vec = Float32Array // x, y, z for each point, one after another

// --- The forms. Each fills N points, roughly within a radius of 1 around the center (y points
// down, as on screen; z toward the viewer). Together they say one thing: one independent studio,
// making apps people come back to, its own and its clients'. Few on purpose: what we make, not
// every technology we use. In order:
//   the Axihex mark           the studio itself, first: everything starts from it
//   a light bulb              an idea: what comes in
//   a smartphone              mobile apps
//   a browser window          web apps
//   a game controller         playful experiences (our own, Axihex Originals)
//   a honeycomb               one studio (then the mark again)
// The recognizable ones are drawn as outlines (a front and a fainter back, for depth): their points
// are spread evenly along the lines, so each point's nearest neighbors (the lines drawn between
// points) follow the outline.

const TAU = Math.PI * 2

type V3 = [number, number, number]
type Path = { pts: V3[]; closed: boolean }

const line = (a: V3, b: V3): Path => ({ pts: [a, b], closed: false })

// A rounded rectangle around (cx, cy), at depth z.
function roundRect(cx: number, cy: number, w: number, h: number, r: number, z: number): Path {
  const pts: V3[] = []
  const corners: [number, number, number][] = [
    [cx + w / 2 - r, cy - h / 2 + r, -Math.PI / 2],
    [cx + w / 2 - r, cy + h / 2 - r, 0],
    [cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2],
    [cx - w / 2 + r, cy - h / 2 + r, Math.PI],
  ]
  for (const [x, y, a0] of corners) {
    for (let k = 0; k <= 6; k++) {
      const a = a0 + (k / 6) * (Math.PI / 2)
      pts.push([x + r * Math.cos(a), y + r * Math.sin(a), z])
    }
  }
  return { pts, closed: true }
}

function circle(cx: number, cy: number, r: number, z: number, k = 28): Path {
  return { pts: Array.from({ length: k }, (_, i) => [cx + r * Math.cos((i / k) * TAU), cy + r * Math.sin((i / k) * TAU), z] as V3), closed: true }
}

// Points spread evenly along some paths, by length.
function along(paths: Path[], count: number): V3[] {
  const segs: [V3, V3, number][] = []
  for (const { pts, closed } of paths) {
    const last = closed ? pts.length : pts.length - 1
    for (let i = 0; i < last; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      segs.push([a, b, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])])
    }
  }
  const total = segs.reduce((sum, seg) => sum + seg[2], 0)
  const out: V3[] = []
  let k = 0
  let walked = 0
  for (let i = 0; i < count; i++) {
    const d = ((i + 0.5) / count) * total
    while (k < segs.length - 1 && walked + segs[k][2] < d) walked += segs[k++][2]
    const [a, b, len] = segs[k]
    const f = len ? (d - walked) / len : 0
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f])
  }
  return out
}

// Which part of its form each point belongs to (the phone's front outline, its back outline, its
// icons…): lines only join points of the same part, so the front and the back never get stitched
// together with stray spikes. Forms without parts (the honeycomb) aren’t listed.
const partsOf = new WeakMap<Vec, Uint8Array>()
// A part whose points are joined to nothing (the opening logo's lettering).
const NO_LINES = 255

// A form from parts: each gets its share of the points ([share, its paths]).
function compose(n: number, parts: [number, Path[]][]): Vec {
  const total = parts.reduce((sum, [share]) => sum + share, 0)
  const out = new Float32Array(n * 3)
  const part = new Uint8Array(n)
  let i = 0
  let before = 0
  parts.forEach(([share, paths], index) => {
    // From running totals, so the counts always add up to exactly n (rounding each share on its
    // own could overshoot with many small parts, and crashed on phones).
    const count = Math.round(((before + share) / total) * n) - Math.round((before / total) * n)
    before += share
    if (count <= 0) return
    for (const v of along(paths, count)) {
      part[i] = index
      out.set(v, 3 * i++)
    }
  })
  partsOf.set(out, part)
  return out
}

// Mobile apps: a phone, upright, with its screen, a notch and a grid of app icons.
function smartphone(n: number): Vec {
  const W = 0.94
  const H = 1.9
  const z = 0.07
  const icons: Path[] = []
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) icons.push(roundRect((col - 1) * 0.25, -0.5 + row * 0.27, 0.15, 0.15, 0.04, z))
  }
  return compose(n, [
    [0.26, [roundRect(0, 0, W, H, 0.17, z)]],
    [0.12, [roundRect(0, 0, W, H, 0.17, -z)]],
    [0.16, [roundRect(0, 0.02, W - 0.13, H - 0.28, 0.09, z)]],
    [0.04, [roundRect(0, -H / 2 + 0.085, 0.24, 0.05, 0.025, z)]],
    [0.03, [line([-0.16, H / 2 - 0.08, z], [0.16, H / 2 - 0.08, z])]],
    [0.39, icons],
  ])
}

// Web apps and platforms: a browser window, its address bar and a page laid out inside.
function browser(n: number): Vec {
  const W = 2.15
  const H = 1.45
  const z = 0.05
  const top = -H / 2
  return compose(n, [
    [0.22, [roundRect(0, 0, W, H, 0.09, z)]],
    [0.09, [roundRect(0, 0, W, H, 0.09, -z)]],
    [0.06, [line([-W / 2, top + 0.2, z], [W / 2, top + 0.2, z])]],
    [0.05, [0, 1, 2].map((k) => circle(-W / 2 + 0.13 + k * 0.1, top + 0.1, 0.03, z, 10))],
    [0.08, [roundRect(0.15, top + 0.1, 1.15, 0.09, 0.045, z)]],
    [0.13, [roundRect(-0.4, -0.16, 1.15, 0.46, 0.05, z)]],
    [0.1, [-0.32, -0.2, -0.08].map((y) => line([0.35, y, z], [0.9, y, z]))],
    [0.27, [-0.67, 0, 0.67].map((x) => roundRect(x, 0.36, 0.56, 0.42, 0.05, z))],
  ])
}

// Games and interactive experiences: a game controller, its d-pad, buttons and thumbsticks.
function controller(n: number): Vec {
  const z = 0.09
  // The outline, traced once around clockwise from the top left: the top edge, a shoulder, the
  // right grip, the dip between the grips, the left grip, the other shoulder.
  const arc = (cx: number, cy: number, r: number, from: number, to: number, steps = 10): [number, number][] =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const a = ((from + ((to - from) * k) / steps) * Math.PI) / 180
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
    })
  const trace: [number, number][] = [
    [-0.55, -0.36],
    ...arc(0.55, -0.08, 0.28, -90, 0),
    ...arc(0.68, 0.34, 0.3, -10, 160, 16),
    [0.28, 0.24], [0.14, 0.2], [0, 0.19], [-0.14, 0.2], [-0.28, 0.24],
    ...arc(-0.68, 0.34, 0.3, 20, 190, 16),
    ...arc(-0.55, -0.08, 0.28, 180, 270),
  ]
  const outline = (depth: number): Path => ({ pts: trace.map(([x, y]) => [x, y, depth] as V3), closed: true })
  const dpad = (cx: number, cy: number, a: number, b: number): Path => ({
    pts: [
      [cx - b, cy - a], [cx + b, cy - a], [cx + b, cy - b], [cx + a, cy - b], [cx + a, cy + b], [cx + b, cy + b],
      [cx + b, cy + a], [cx - b, cy + a], [cx - b, cy + b], [cx - a, cy + b], [cx - a, cy - b], [cx - b, cy - b],
    ].map(([x, y]) => [x, y, z] as V3),
    closed: true,
  })
  return compose(n, [
    [0.34, [outline(z)]],
    [0.13, [outline(-z)]],
    [0.11, [dpad(-0.52, -0.06, 0.15, 0.05)]],
    [0.14, [[0, -0.13], [0.13, 0], [0, 0.13], [-0.13, 0]].map(([dx, dy]) => circle(0.52 + dx, -0.06 + dy, 0.05, z, 12))],
    [0.16, [-0.26, 0.26].flatMap((x) => [circle(x, 0.08, 0.1, z, 20), circle(x, 0.08, 0.045, z, 10)])],
    [0.04, [line([-0.12, -0.16, z], [-0.04, -0.16, z]), line([0.04, -0.16, z], [0.12, -0.16, z])]],
    [0.08, [line([-0.74, -0.42, z], [-0.36, -0.42, z]), line([0.36, -0.42, z], [0.74, -0.42, z])]],
  ])
}

// Part of a circle around (cx, cy), from one angle to another in degrees (y down: 90 is down,
// 270 is up, so growing angles go clockwise on screen).
function arcPts(cx: number, cy: number, r: number, from: number, to: number, z: number, steps = 14): V3[] {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = ((from + ((to - from) * k) / steps) * Math.PI) / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z] as V3
  })
}

// A word as points: drawn once on a small hidden canvas in the site's display font, then a grid of
// dots over its letters (dot-matrix lettering), spaced so they're about "count" dots: legible even
// with few points, on phones too. Centered on 0, "width" wide (in form units).
// Whether the last word was drawn in the real display font (not a fallback while it loads): then
// there's no need to draw it again once the fonts are ready.
let wordInRealFont = false

function wordDots(word: string, count: number, width: number, cy: number, z: number): V3[] {
  if (count <= 0 || typeof document === 'undefined') return []
  const size = 160
  const board = document.createElement('canvas')
  const g = board.getContext('2d', { willReadFrequently: true })
  if (!g) return []
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif'
  const font = `700 ${size}px ${family}`
  wordInRealFont = document.fonts?.check(font) ?? true
  g.font = font
  const textW = Math.ceil(g.measureText(word).width)
  board.width = textW + 20
  board.height = Math.round(size * 1.3)
  g.font = font
  g.textBaseline = 'middle'
  g.fillStyle = '#fff'
  g.fillText(word, 10, board.height / 2)
  const { data, width: W, height: H } = g.getImageData(0, 0, board.width, board.height)
  const solid = (x: number, y: number) => data[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 128
  let filled = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++
  // The grid's step: about "count" of its dots fall on the letters.
  let step = Math.max(2, Math.sqrt(filled / count))
  let dots: [number, number][] = []
  for (let tries = 0; tries < 6; tries++) {
    dots = []
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) if (solid(x, y)) dots.push([x, y])
    if (dots.length >= count) break
    step *= 0.9
  }
  if (!dots.length) return []
  const unit = width / textW
  return Array.from({ length: count }, (_, k) => {
    const [x, y] = dots[Math.floor(((k + 0.5) / count) * dots.length)]
    return [(x - 10 - textW / 2) * unit, cy + (y - H / 2) * unit, z] as V3
  })
}

// The opening and main form: the Axihex logo (AxihexMark.tsx and the name): the hexagon with its
// dot (the outline twice, a front and a fainter back, for depth; the dot as a few rings so it
// reads as filled), and the word "Axihex" under it.
function mark(n: number): Vec {
  const hex = (r: number, cy: number, z: number): Path => ({
    pts: Array.from({ length: 6 }, (_, k) => {
      const a = ((-90 + k * 60) * Math.PI) / 180
      return [r * Math.cos(a), cy + r * Math.sin(a), z] as V3
    }),
    closed: true,
  })
  const cy = -0.38
  const parts: [number, Path[]][] = [
    [0.2, [hex(0.55, cy, 0.08)]],
    [0.08, [hex(0.55, cy, -0.08)]],
    [0.12, [circle(0, cy, 0.14, 0.04, 20), circle(0, cy, 0.09, 0.04, 14), circle(0, cy, 0.04, 0.04, 8)]],
  ]
  const shapes = Math.round(n * 0.42)
  const out = compose(shapes, parts)
  const word = wordDots('Axihex', n - shapes, 1.9, 0.62, 0.04)
  const all = new Float32Array(n * 3)
  const part = new Uint8Array(n)
  all.set(out)
  part.set(partsOf.get(out) ?? new Uint8Array(shapes))
  // The word's dots draw no lines (NO_LINES): lettering, not a mesh.
  word.forEach((v, k) => {
    all.set(v, (shapes + k) * 3)
    part[shapes + k] = NO_LINES
  })
  // No word (no canvas to draw it on): its points rest in the dot.
  for (let k = shapes + word.length; k < n; k++) {
    all.set([0, cy, 0], k * 3)
    part[k] = NO_LINES
  }
  partsOf.set(all, part)
  return all
}

// What comes in: an idea. A light bulb, its glass, the filament, the screw base and a few rays.
function lightbulb(n: number): Vec {
  const glass = (z: number): Path => ({
    pts: [...arcPts(0, -0.2, 0.58, 125, 415, z, 40), [0.22, 0.46, z], [-0.22, 0.46, z]],
    closed: true,
  })
  const z = 0.06
  const filament: Path = {
    pts: ([[-0.12, 0.44], [-0.12, 0.05], [-0.06, -0.06], [0, 0.05], [0.06, -0.06], [0.12, 0.05], [0.12, 0.44]] as [number, number][]).map(
      ([x, y]) => [x, y, 0] as V3,
    ),
    closed: false,
  }
  const rays = [-150, -120, -90, -60, -30].map((deg) => {
    const a = (deg * Math.PI) / 180
    return line([Math.cos(a) * 0.72, -0.2 + Math.sin(a) * 0.72, z], [Math.cos(a) * 0.92, -0.2 + Math.sin(a) * 0.92, z])
  })
  return compose(n, [
    [0.34, [glass(z)]],
    [0.14, [glass(-z)]],
    [0.13, [filament]],
    [0.22, [roundRect(0, 0.55, 0.44, 0.07, 0.035, z), roundRect(0, 0.66, 0.4, 0.07, 0.035, z), roundRect(0, 0.77, 0.32, 0.07, 0.035, z)]],
    [0.03, [line([-0.07, 0.86, z], [0.07, 0.86, z])]],
    [0.14, rays],
  ])
}

// The honeycomb's cells.
const hexCorners = (r: number, turn = 0): [number, number][] =>
  Array.from({ length: 6 }, (_, k) => {
    const a = turn + (k * TAU) / 6 - Math.PI / 2
    return [r * Math.cos(a), r * Math.sin(a)]
  })

// Many products, one studio: a honeycomb, laid flat and rippling, the corners of its cells
// nearest the center first.
function honeycomb(n: number): Vec {
  const pts: [number, number][] = []
  const s = 0.16
  for (let q = -14; q <= 14; q++) {
    for (let r = -14; r <= 14; r++) {
      const cx = s * Math.sqrt(3) * (q + r / 2)
      const cy = s * 1.5 * r
      for (const [x, y] of hexCorners(s, Math.PI / 6)) pts.push([cx + x, cy + y])
    }
  }
  // The same corner is shared by up to three cells: keep it once.
  const seen = new Set<string>()
  const unique = pts.filter(([x, y]) => {
    const key = `${Math.round(x * 1000)},${Math.round(y * 1000)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  unique.sort((a, b) => a[0] ** 2 + a[1] ** 2 - (b[0] ** 2 + b[1] ** 2))
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const [x, y] = unique[i % unique.length]
    const d = Math.hypot(x, y)
    const z = Math.sin(d * 5) * 0.16
    // Tilted back, so it reads as a landscape rather than a flat disc; sized to the same space as
    // the other forms, clear of the headline.
    out.set([x * 0.78, (y * 0.55 + z * 0.8) * 0.8, (y * 0.85 - z * 0.5) * 0.8], i * 3)
  }
  return out
}

const FORMS = [mark, lightbulb, smartphone, browser, controller, honeycomb]

// --- What each shape says on itself while it holds (the hero's tour, HomeHero.tsx, says the rest
// under it). Drawn with the shape, so they turn with it. "at": the spot on the shape, in its own
// units. A label with dx/dy hangs off a thin line from that spot (dx/dy: where the line ends, in
// screen pixels); "inside" sits on the spot itself, on a small backing so it reads over the lines.
// In FORMS order.
type Callout = { at: V3; text: string; dx?: number; dy?: number; inside?: boolean }

// A spot on the honeycomb (its flat x, y) where it ends up once rippled and tilted (as honeycomb()).
function honeyAt(x: number, y: number): V3 {
  const z = Math.sin(Math.hypot(x, y) * 5) * 0.16
  return [x * 0.78, (y * 0.55 + z * 0.8) * 0.8, (y * 0.85 - z * 0.5) * 0.8]
}

const CALLOUTS: Callout[][] = [
  // The mark: its own name is already on it.
  [],
  // An idea: the first questions we ask about it.
  [
    { at: [-0.545, -0.4, 0.06], text: 'who it’s for', dx: -26, dy: -16 },
    { at: [0.545, -0.4, 0.06], text: 'version one', dx: 26, dy: -16 },
  ],
  [
    { at: [-0.47, -0.4, 0.07], text: 'iOS', dx: -24, dy: -12 },
    { at: [0.47, 0.3, 0.07], text: 'Android', dx: 24, dy: 12 },
  ],
  [{ at: [0.15, -0.625, 0.05], text: 'axihex.com', inside: true }],
  [{ at: [0.55, -0.4, 0.09], text: 'made by Axihex', dx: 22, dy: -20 }],
  // One studio: the five pillars (the Studio page's honeycomb), around the middle.
  ['Explore', 'Build', 'Showcase', 'Share', 'Grow'].map((text, k) => {
    const a = ((-90 + k * 72) * Math.PI) / 180
    return { at: honeyAt(Math.cos(a) * 0.85, Math.sin(a) * 0.85), text, inside: true }
  }),
]

// While developing: ?form=3 starts on that form (0 = the Axihex mark), to look at one without waiting.
const FIRST_FORM = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('form')) || 0 : 0

// The lines of a form: each point joined to its two nearest neighbors (once per pair).
function neighbors(pos: Vec, n: number): Uint16Array {
  const pairs: number[] = []
  const seen = new Set<number>()
  const part = partsOf.get(pos)
  for (let i = 0; i < n; i++) {
    let best1 = -1
    let best2 = -1
    let d1 = Infinity
    let d2 = Infinity
    for (let j = 0; j < n; j++) {
      if (j === i || (part && (part[i] !== part[j] || part[i] === NO_LINES))) continue
      const dx = pos[i * 3] - pos[j * 3]
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1]
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2]
      const d = dx * dx + dy * dy + dz * dz
      if (d < 1e-6) continue
      if (d < d1) {
        d2 = d1
        best2 = best1
        d1 = d
        best1 = j
      } else if (d < d2) {
        d2 = d
        best2 = j
      }
    }
    for (const j of [best1, best2]) {
      if (j < 0) continue
      const key = Math.min(i, j) * n + Math.max(i, j)
      if (seen.has(key)) continue
      seen.add(key)
      pairs.push(i, j)
    }
  }
  return Uint16Array.from(pairs)
}

// --- The stars it becomes: a copy of the space's star pattern (global.css, "space__stars"; change
// both together). Each field is a tile repeated from the screen's top left: [x, y, radius, bright].
const STAR_FIELDS: { tile: [number, number]; stars: [number, number, number, boolean][] }[] = [
  {
    tile: [260, 270],
    stars: [[20, 30, 1, false], [90, 140, 1, false], [160, 60, 1, false], [210, 190, 1, false], [50, 220, 1, false], [130, 250, 1, false]],
  },
  {
    tile: [420, 400],
    stars: [[40, 80, 1.6, true], [230, 30, 1.2, false], [300, 260, 1.6, false], [120, 340, 1.2, true], [360, 150, 2, true]],
  },
]

// The stars inside the canvas, which starts "top" pixels below the screen's top: x, y (in the
// canvas), radius and brightness (1 = bright), each list as long as the stars.
function starsIn(w: number, top: number, h: number) {
  const list: number[] = []
  for (const { tile, stars } of STAR_FIELDS) {
    for (let ty = 0; ty < top + h; ty += tile[1]) {
      for (let tx = 0; tx < w; tx += tile[0]) {
        for (const [x, y, r, bright] of stars) {
          const vx = tx + x
          const vy = ty + y
          if (vx < w && vy >= top && vy < top + h) list.push(vx, vy - top, r, bright ? 1 : 0)
        }
      }
    }
  }
  return list
}

// Light mode's blueprint (global.css, "Light mode: the blueprint"; change both together): a dot
// every GRID px, the first GRID/2 from the screen's top left.
const GRID = 28
// Light mode: how long the shape takes to spread onto the blueprint and fade, by itself.
const AUTO_S = 1.6
// Its dots inside the canvas, in the same form as starsIn (radius, never bright), "count" of them
// picked at random all over (a fixed shuffle, so a resize keeps the same picture).
function gridIn(w: number, top: number, h: number, count: number) {
  const all: [number, number][] = []
  for (let y = GRID / 2; y < top + h; y += GRID) {
    if (y < top) continue
    for (let x = GRID / 2; x < w; x += GRID) all.push([x, y - top])
  }
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  const list: number[] = []
  for (const [x, y] of all.slice(0, count)) list.push(x, y, 1.4, 0)
  return list
}

// --- Timing -------------------------------------------------------------------------------------

const EMERGE_S = 2.6 // the first build, out of nothing
const HOLD_S = 3.8 // how long a form stays, slowly turning
// The opening form (the Axihex mark) holds as long as every other, its tour line under it (HomeHero.tsx),
// the same as each time the cycle comes back to it.
const FIRST_HOLD_S = HOLD_S
const MORPH_S = 3 // how long it takes to dissolve and reassemble as the next (each point's own share)

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

// Where the structure sits: to the right of the headline on wide screens, above it on phones.
// "room": on narrow screens, the height free above the words (they sit low there), so the
// structure fits between the navbar and the label on any phone, whatever its height. On wide
// screens, how far down it may reach: the tour's top (it sits level with the buttons).
function placement(w: number, h: number, room = h * 0.5) {
  const wide = w >= 900
  // Wide screens: the shapes' part of the centered box (shapesPart), in the height above the tour
  // (HomeHero.tsx).
  if (wide) return { cx: shapesPart(w).cx, cy: room / 2 + 6, scale: Math.min(w * 0.24, room * 0.46) }
  // Narrow screens: the sculpture fills the space above the words. Phones (under 721px) get it
  // bigger, as their words are set smaller (global.css) to make the room.
  if (w <= 720) return { cx: w * 0.5, cy: room / 2 + 4, scale: Math.min(w * 0.47, room * 0.46) }
  return { cx: w * 0.5, cy: room / 2, scale: Math.min(w * 0.4, room * 0.42) }
}

interface Colors {
  a: string
  b: string
  text: string
  bg: string
  dark: boolean
}

function readColors(): Colors {
  const style = getComputedStyle(document.documentElement)
  const bg = style.getPropertyValue('--bg').trim()
  // Dark backgrounds start with a low first hex digit (#0d1117); light ones are near white.
  const dark = /^#[0-3]/i.test(bg)
  return {
    a: style.getPropertyValue('--accent').trim() || '#6366f1',
    b: style.getPropertyValue('--accent-2').trim() || '#06b6d4',
    text: style.getPropertyValue('--text').trim() || '#e6edf3',
    bg: bg || '#0d1117',
    dark,
  }
}

// The tour under the shapes (HomeHero.tsx): told which shape is showing, and able to ask for one.
export interface CanvasControl {
  // Flow from whatever shows now into shape k (FORMS order), then carry on from there.
  jump: (k: number) => void
}

interface Props {
  // How far the hero has scrolled away, 0 → 1 (HomeHero.tsx keeps it up to date).
  progress: MutableRefObject<number>
  // Which shape is showing (FORMS order), each time it changes (halfway through a change).
  onStep?: (k: number) => void
  control?: MutableRefObject<CanvasControl | null>
}

// Narrow screens: the height kept free under the shapes for the tour (HomeHero.tsx, global.css).
// Phones (720px and under) show no dots under the caption (global.css): the room they took is kept
// as space between the caption and the words under it ("Axihex — Independent software studio").
const TOUR_ROOM = 78
const TOUR_ROOM_PHONE = 80
// Wide screens: the hero is one centered box (global.css, --hero-box on .canvas-hero__text): the
// words fill its left WORDS_SHARE, the shapes the rest, so the two sides sit together in the middle
// of the screen with even margins. Here: the shapes' part of it (its middle, and how far each way).
const BOX_MAX = 1160
const WORDS_SHARE = 0.54
function shapesPart(w: number) {
  const pad = Math.min(64, Math.max(20, w * 0.05))
  const box = Math.min(w - 2 * pad, BOX_MAX)
  const left = (w - box) / 2 + box * WORDS_SHARE + 24
  const right = (w + box) / 2
  return { cx: (left + right) / 2, half: (right - left) / 2 - 8 }
}
// Wide screens: how far down the stage the words' middle sits (global.css, .canvas-hero__text top).
const WORDS_AT = 0.53

function AxihexCanvas({ progress, onStep, control }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onStepRef = useRef(onStep)
  useEffect(() => {
    onStepRef.current = onStep
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // --- Size, and how many points that size deserves.
    let w = 0
    let h = 0
    let dpr = 1
    let n = 0
    let room = 0 // the free height above the words, on narrow screens (see placement)
    let forms: Vec[] = []
    let lines: Uint16Array[] = []
    let seeds = new Float32Array(0) // each point's own delay and drift, 0..1
    let colors = readColors()
    let gradient: CanvasGradient | null = null
    let glow: HTMLCanvasElement | null = null
    // The stars its points fly to, and each point's star (-1: none, it fades into depth instead).
    // Only where the space shows its stars (dark mode, a browser that runs it).
    let stars: number[] = []
    let starOf = new Int32Array(0)
    let starColors = ['', '']
    // Light mode, wide screens: the few points that fly to the background network in the margins
    // instead (sideNetwork.ts), their own grid dots kept to go back to, and where the canvas sits
    // on the screen.
    let sidePick: number[] = []
    let gridCopy: number[] = []
    let canvasLeft = 0
    let canvasTop = 0
    let sideLock: number[] | null = null
    // Light mode: the spread's own clock, 0 → 1 (see draw).
    let auto = 0
    let autoShown = ''

    // A soft round light, drawn once and stamped on the brightest points.
    function makeGlow() {
      const size = 64
      const g = document.createElement('canvas')
      g.width = g.height = size
      const gctx = g.getContext('2d')
      if (!gctx) return null
      const rad = gctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      rad.addColorStop(0, colors.b)
      rad.addColorStop(0.25, colors.a)
      rad.addColorStop(1, 'transparent')
      gctx.fillStyle = rad
      gctx.fillRect(0, 0, size, size)
      return g
    }

    // Each form's true size on screen (in units of "scale"), measured once: how wide and tall it
    // gets at any point of its sway, perspective included (the side turning toward you grows), and
    // its middle, so it can be kept centered and inside the screen (see "fit" in draw).
    let bounds: { minX: number; maxX: number; midY: number; halfW: number; halfH: number }[] = []
    function measure() {
      const cam = 2.4 // the closest the camera comes (pointer near)
      const cX = Math.cos(-0.16)
      const sX = Math.sin(-0.16)
      bounds = forms.map((pos) => {
        let minX = Infinity
        let maxX = -Infinity
        let minY = Infinity
        let maxY = -Infinity
        for (let i = 0; i < n; i++) {
          const x = pos[i * 3]
          const y = pos[i * 3 + 1]
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
        let halfW = 0
        let halfH = 0
        for (let a = -0.8; a <= 0.801; a += 0.1) {
          const cA = Math.cos(a)
          const sA = Math.sin(a)
          let l = Infinity
          let r = -Infinity
          let t = Infinity
          let b = -Infinity
          for (let i = 0; i < n; i++) {
            const x = pos[i * 3]
            const y = pos[i * 3 + 1]
            const z = pos[i * 3 + 2]
            const x1 = x * cA - z * sA
            const z1 = x * sA + z * cA
            const y1 = y * cX - z1 * sX
            const k = cam / (cam + y * sX + z1 * cX)
            if (x1 * k < l) l = x1 * k
            if (x1 * k > r) r = x1 * k
            if (y1 * k < t) t = y1 * k
            if (y1 * k > b) b = y1 * k
          }
          halfW = Math.max(halfW, (r - l) / 2)
          halfH = Math.max(halfH, (b - t) / 2)
        }
        // A little room for its breathing and the pointer bringing it closer.
        return { minX, maxX, midY: (minY + maxY) / 2, halfW: halfW * 1.08, halfH: halfH * 1.08 }
      })
    }

    // The lines of form k: worked out when first needed. Only the first two forms are needed while
    // the page opens; the others are worked out in the browser's quiet moments after (linesLater),
    // so the opening isn't slowed by lines for shapes that only come seconds later. Same lines,
    // same look: if one is needed before its quiet moment came, it's worked out right then.
    function linesOf(k: number) {
      return (lines[k] ??= neighbors(forms[k], n))
    }

    function linesLater() {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
      const next = () => {
        // Gone (the page left) or rebuilt meanwhile: the new build has queued its own.
        if (!alive) return
        const k = forms.findIndex((_, i) => !lines[i])
        if (k < 0) return
        linesOf(k)
        idle(next)
      }
      idle(next)
    }

    function build(count: number) {
      n = count
      forms = FORMS.map((form) => form(n))
      measure()
      lines = []
      linesOf(FIRST_FORM % FORMS.length)
      linesOf((FIRST_FORM + 1) % FORMS.length)
      linesLater()
      seeds = new Float32Array(n * 3)
      for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
    }

    function resize() {
      const box = canvas!.getBoundingClientRect()
      w = Math.max(1, box.width)
      h = Math.max(1, box.height)
      const phone = w < 720
      // Lite phones (src/utils/lite.ts): one canvas pixel per screen point, a lot less to draw.
      const lite = document.documentElement.hasAttribute('data-lite')
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : phone ? 1.5 : 2)
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      // The free height above the words (narrow screens): measured, as the words wrap differently
      // on every phone.
      // Its offset in the stage, which the canvas fills: unmoved by the scroll's own nudge.
      const words = canvas!.parentElement?.querySelector<HTMLElement>('.canvas-hero__text')
      room = words ? Math.max(h * 0.3, words.offsetTop - 12) : h * 0.5
      // Narrow screens: the tour sits between the shapes and the words, so the shapes keep clear of it.
      if (w < 900) room = Math.max(h * 0.25, room - (w <= 720 ? TOUR_ROOM_PHONE : TOUR_ROOM))
      // Wide screens: the tour's title and line are centered level with the buttons' middle (the
      // words sit at WORDS_AT, moved up by half their height; global.css centers the card on
      // --tour-y), and the shapes stay above it.
      let tourMid = 0
      if (w >= 900) {
        const actions = words?.querySelector<HTMLElement>('.canvas-hero__actions')
        if (words && actions) {
          const wordsTop = h * WORDS_AT - words.offsetHeight / 2
          tourMid = wordsTop + actions.offsetTop + actions.offsetHeight / 2
        } else tourMid = h * 0.75
        const card = canvas!.parentElement?.querySelector<HTMLElement>('.hero-tour__card')
        room = Math.max(h * 0.4, tourMid - (card?.offsetHeight || 52) / 2 - 16)
      }
      const count = phone ? 260 : w < 1200 ? 400 : 520
      if (count !== n) build(count)
      // Across the structure itself, indigo at the top left to cyan.
      const { cx: gx, cy: gy, scale: gr } = placement(w, h, room)
      // Where the tour goes (global.css, .hero-tour): under the shapes, centered on them.
      const stage = canvas!.parentElement
      stage?.style.setProperty('--tour-x', `${Math.round(gx)}px`)
      stage?.style.setProperty('--tour-y', `${Math.round(w >= 900 ? tourMid : room + 4)}px`)
      gradient = ctx!.createLinearGradient(gx - gr, gy - gr, gx + gr, gy + gr)
      gradient.addColorStop(0, colors.a)
      gradient.addColorStop(1, colors.b)
      findStars()
    }

    function findStars() {
      // The space shows stars in dark mode where the browser runs it (its layers themselves are
      // only laid out from the hero's end on, so they can't be measured yet).
      const field = document.querySelector<HTMLElement>('.space__stars--far')
      const space = document.querySelector<HTMLElement>('.space')
      const shown = !!field && !!space && space.getClientRects().length > 0
      stars = []
      starOf = new Int32Array(n).fill(-1)
      if (!shown || still) return
      const look = getComputedStyle(field)
      starColors = [look.getPropertyValue('--sj-star').trim() || '#e2e8f0', look.getPropertyValue('--sj-star-bright').trim() || '#a5f3fc']
      // While the hero is pinned, the canvas sits right under the navbar.
      const top = parseFloat(getComputedStyle(canvas!.parentElement ?? canvas!).top) || 0
      // Where the shape is on the screen: the blueprint opens out from there (global.css).
      const shape = placement(w, h, room)
      space!.style.setProperty('--burst-x', `${Math.round(shape.cx)}px`)
      space!.style.setProperty('--burst-y', `${Math.round(top + shape.cy)}px`)
      // Dark: the stars. Light: every point lands on one of the blueprint's dots.
      stars = colors.dark ? starsIn(w, top, h) : gridIn(w, top, h, n)
      // Every point gets a star, picked at random (by its own seed), so they fly out from all over
      // and none fades on its way: with fewer stars than points (a phone), some share one.
      const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => seeds[a * 3 + 2] - seeds[b * 3 + 2])
      const count = stars.length / 4
      if (count) for (let k = 0; k < n; k++) starOf[order[k]] = k % count
      canvasTop = top
      canvasLeft = canvas!.getBoundingClientRect().left
      gridCopy = stars.slice()
      // At most a dozen, picked at random: only a little of the shape goes to the sides.
      sidePick = colors.dark ? [] : order.slice(0, 12)
    }

    function recolor() {
      // The theme also decides whether the space has stars (resize finds them again).
      colors = readColors()
      glow = makeGlow()
      resize()
      if (still) draw(performance.now())
    }

    // --- The pointer, smoothed, in the canvas's own pixels. "energy" rises as it moves.
    const pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, vx: 0, vy: 0, energy: 0, inside: false }
    const turn = { x: 0, y: 0 } // where the pointer would like the structure to face (-1..1)
    const facing = { x: 0, y: 0 }

    function onPointer(event: PointerEvent) {
      const box = canvas!.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      pointer.inside = x >= 0 && y >= 0 && x <= box.width && y <= box.height
      if (!pointer.inside) return
      if (pointer.x > -9000) {
        pointer.vx = x - pointer.x
        pointer.vy = y - pointer.y
        pointer.energy = Math.min(1, pointer.energy + Math.hypot(pointer.vx, pointer.vy) / 120)
      } else {
        pointer.sx = x
        pointer.sy = y
      }
      pointer.x = x
      pointer.y = y
      turn.x = (x / box.width) * 2 - 1
      turn.y = (y / box.height) * 2 - 1
    }
    function onLeave() {
      pointer.inside = false
      turn.x = 0
      turn.y = 0
    }

    // --- Playing: a press on the hero, then either a drag (sweeps the points along) or a tap
    // (a burst). Drags add up between frames in "sweep"; a tap leaves a "burst" for the next frame.
    const press = { down: false, id: -1, x0: 0, y0: 0, t0: 0, lastX: 0, lastY: 0, moved: false }
    const sweep = { x: 0, y: 0, dx: 0, dy: 0 }
    let burst: { x: number; y: number } | null = null
    const hero = canvas.closest<HTMLElement>('.canvas-hero') ?? canvas.parentElement
    const local = (event: PointerEvent) => {
      const box = canvas!.getBoundingClientRect()
      return { x: event.clientX - box.left, y: event.clientY - box.top, inside: event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom }
    }
    function onPress(event: PointerEvent) {
      if (still || press.down || (event.pointerType === 'mouse' && event.button !== 0)) return
      // Links, buttons and text keep their own clicks and selection.
      if (event.target instanceof Element && event.target.closest('a, button, input, textarea, h1, p')) return
      const at = local(event)
      if (!at.inside) return
      Object.assign(press, { down: true, id: event.pointerId, x0: at.x, y0: at.y, t0: performance.now(), lastX: at.x, lastY: at.y, moved: false })
      hero?.classList.add('canvas-hero--playing')
    }
    function onDrag(event: PointerEvent) {
      if (!press.down || event.pointerId !== press.id) return
      const at = local(event)
      if (Math.hypot(at.x - press.x0, at.y - press.y0) > 6) press.moved = true
      sweep.dx += at.x - press.lastX
      sweep.dy += at.y - press.lastY
      sweep.x = at.x
      sweep.y = at.y
      press.lastX = at.x
      press.lastY = at.y
      schedule()
    }
    function onRelease(event: PointerEvent) {
      if (!press.down || event.pointerId !== press.id) return
      press.down = false
      hero?.classList.remove('canvas-hero--playing')
      if (event.type === 'pointerup' && !press.moved && performance.now() - press.t0 < 450) {
        burst = { x: press.x0, y: press.y0 }
        schedule()
      }
    }

    // --- One frame.
    // The clock starts at the first frame drawn, not when the page's code runs: on a phone still busy
    // opening the page, the first frames come late, and the structure's build out of nothing was then
    // partly over before it was ever seen.
    let start = -1
    let spin = 0 // the extra turn as it separates on scroll
    let near = 0 // how present the pointer is (0 → 1, smoothed): the sculpture comes a touch closer
    let last = 0
    // Screen positions this frame, and each point's depth and brightness.
    let sx = new Float32Array(0)
    let sy = new Float32Array(0)
    let sz = new Float32Array(0)
    let alpha = new Float32Array(0)
    let flight = new Float32Array(0) // how far each point has flown to its star, 0 → 1
    let lit = new Float32Array(0) // a flying point's brightness: what it had in the shape, rising to full
    // The streak behind each flying point: where it was a moment ago in its flight.
    let tx = new Float32Array(0)
    let ty = new Float32Array(0)
    // Where play has pushed each point, in screen pixels, and how fast it moves; a spring pulls it
    // back to the form.
    let ox = new Float32Array(0)
    let oy = new Float32Array(0)
    let ovx = new Float32Array(0)
    let ovy = new Float32Array(0)
    let playing = false // anything still pushed out
    // Where each point is right now, in the shapes' own units (before turning): what a jump flows
    // out of, so asking for another shape mid-change never makes the points snap.
    let now3 = new Float32Array(0)
    // The cycle's clock: "epoch" is when step 0 began (counted in the cycle's time), "kBase" the shape
    // of step 0. A jump resets both; "snap" then holds where the points were, flowing into the new
    // shape, and "snapForm" the shape it was nearest (for its size on screen).
    let epoch = EMERGE_S - (HOLD_S - FIRST_HOLD_S)
    let kBase = FIRST_FORM
    let snap: Vec | null = null
    let snapForm = 0
    let lastT = 0
    let shown = -1 // the shape last reported (onStep)
    let showing = FIRST_FORM % FORMS.length // the shape showing in the latest frame

    function draw(now: number) {
      if (start < 0) last = start = now
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = still ? 999 : (now - start) / 1000
      lastT = t
      const p = still ? 0 : clamp01(progress.current)
      // The real stars come in over the hero's last stretch (global.css, same numbers), while the
      // points that became them fade, so the two hand over without a flicker.
      // Light mode: it plays by itself, not with the scroll: the first bit of scroll sets it off,
      // the points spread onto the blueprint and everything fades on its own (AUTO_S), and back at
      // the top it comes back. The blueprint follows it through --bp-p (global.css).
      const quick = !colors.dark
      if (quick) {
        auto = clamp01(auto + (p > 0.03 ? dt / AUTO_S : -dt / 0.5))
        const shown = auto.toFixed(3)
        if (shown !== autoShown) {
          autoShown = shown
          // On the dots' layer alone: on .space it would restyle everything in the space each frame.
          document.querySelector<HTMLElement>('.space__stars--far')?.style.setProperty('--bp-p', shown)
        }
      }
      // Light mode: a few points head for the network's points in the margins instead of their
      // grid dots, followed as they drift; it fades in under them as they fade (the hand-over).
      // Which network point each one goes to is chosen as the spread starts, and kept.
      if (quick && sidePick.length) {
        if (auto <= 0) sideLock = null
        else if (!sideLock) sideLock = sideNetwork.points().map((pt) => pt.id)
        sidePick.forEach((i, j) => {
          const star = starOf[i]
          if (star < 0) return
          const id = sideLock?.[j]
          const target = id === undefined ? null : sideNetwork.at(id)
          stars[star * 4] = target ? target.x - canvasLeft : gridCopy[star * 4]
          stars[star * 4 + 1] = target ? target.y - canvasTop : gridCopy[star * 4 + 1]
          stars[star * 4 + 2] = target ? 1.6 : gridCopy[star * 4 + 2]
        })
      }
      sideNetwork.handedOver = quick && auto > 0.6
      const fly = quick ? clamp01(auto / 0.55) : p
      const handover = quick ? clamp01((auto - 0.6) / 0.4) : clamp01((p - 0.85) / 0.15)
      if (sx.length !== n) {
        sx = new Float32Array(n)
        sy = new Float32Array(n)
        sz = new Float32Array(n)
        alpha = new Float32Array(n)
        flight = new Float32Array(n)
        lit = new Float32Array(n)
        tx = new Float32Array(n)
        ty = new Float32Array(n)
        ox = new Float32Array(n)
        oy = new Float32Array(n)
        ovx = new Float32Array(n)
        ovy = new Float32Array(n)
        now3 = new Float32Array(n * 3)
        snap = null
      }

      // Play: this frame's sweep and burst, then the springs. Weaker as the hero scrolls away, so
      // the flight to the stars still lands exactly.
      const hold = 1 - clamp01(p / 0.35)
      const sweepX = sweep.dx
      const sweepY = sweep.dy
      sweep.dx = sweep.dy = 0
      const swept = hold > 0 && (sweepX !== 0 || sweepY !== 0)
      const blast = hold > 0 ? burst : null
      burst = null
      const sweepReach = Math.min(w, h) * 0.2
      const blastReach = Math.min(w, h) * 0.38
      // Pushes scale with the screen: on a phone the points spread out but stay in view.
      const force = Math.min(1, Math.max(0.45, Math.min(w, h) / 760))
      playing = swept || !!blast || playing

      // Which form, flowing into which. The first one builds out of nothing.
      // The first form only shows briefly before moving on, so from the start it reads as many
      // shapes, not one: counted as if its hold had already mostly passed.
      const cycle = HOLD_S + MORPH_S
      const since = Math.max(0, Math.max(t, EMERGE_S) - epoch)
      const step = Math.floor(since / cycle)
      const k = step + kBase
      const inCycle = since - step * cycle
      const flowing = !!snap && step === 0
      if (snap && step > 0) snap = null
      // "from" sizes and places it; "A" is where the points come from (a jump: where they were).
      const from = flowing ? snapForm : k % FORMS.length
      const to = (k + 1) % FORMS.length
      const morphing = still ? 0 : clamp01((inCycle - HOLD_S) / MORPH_S)
      // A jump names its shape right away (the tour answers the click at once).
      showing = flowing || morphing > 0.5 ? to : from
      if (showing !== shown) {
        shown = showing
        onStepRef.current?.(showing)
      }

      // Turning: a slow sway from side to side (never edge-on, so the phone, the browser and the
      // controller stay readable), a spin added as it separates, and a subtle lean toward the pointer.
      spin += dt * p * 0.9
      facing.x += (turn.x - facing.x) * Math.min(1, dt * 1.6)
      facing.y += (turn.y - facing.y) * Math.min(1, dt * 1.6)
      near += ((pointer.inside ? 1 : 0) - near) * Math.min(1, dt * 1.5)
      const ry = Math.sin(t * 0.24) * 0.62 + spin + facing.x * 0.35
      const rx = -0.16 + facing.y * 0.25 + Math.sin(t * 0.19) * 0.06
      // Closer with the pointer: the camera moves in a little, so the depth reads stronger.
      const camera = 2.8 - near * 0.4
      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const cosX = Math.cos(rx)
      const sinX = Math.sin(rx)

      // Fit: each form at its place's size, but never bigger than fits (narrow screens: the width
      // of the screen and the room above the words, with a margin), and centered on its own middle,
      // which moves a little as it sways (the near side grows). Blended from one form to the next.
      const base = placement(w, h, room)
      const fitScale = (f: number) => {
        const b = bounds[f]
        if (!b) return base.scale
        // Wide: inside its half of the screen, with a margin.
        if (w >= 900) return Math.min(base.scale, shapesPart(w).half / b.halfW, (room / 2 - 8) / b.halfH)
        return Math.min(base.scale, (w / 2 - 16) / b.halfW, (room / 2 - 6) / b.halfH)
      }
      // Its middle follows the sway, not the spin it gains as it flies apart: the centering then
      // holds still through the whole flight instead of drifting.
      const cosS = Math.cos(ry - spin)
      const sinS = Math.sin(ry - spin)
      const proj = (x: number) => (x * cosS * camera) / (camera + x * sinS * cosX)
      const middle = (f: number) => {
        const b = bounds[f]
        return b ? { x: (proj(b.minX) + proj(b.maxX)) / 2, y: b.midY } : { x: 0, y: 0 }
      }
      const blend = easeInOut(morphing)
      const scale = fitScale(from) + (fitScale(to) - fitScale(from)) * blend
      const mFrom = middle(from)
      const mTo = middle(to)
      // Kept as it flies apart (no slide as the scroll begins); the points still land on their
      // stars, which they fly to wherever they start from.
      const cx = base.cx - (mFrom.x + (mTo.x - mFrom.x) * blend) * scale
      // Each shape rests just above the tour, whatever its height, so a flat one (the controller,
      // the honeycomb) doesn't float far above the caption.
      const restY = (f: number) => {
        const b = bounds[f]
        if (!b) return base.cy
        const half = fitScale(f) * b.halfH
        return Math.max(half + 8, room - (w < 900 ? 4 : 10) - half)
      }
      const cy = restY(from) + (restY(to) - restY(from)) * blend - (mFrom.y + (mTo.y - mFrom.y) * blend) * scale
      const breathe = (1 + Math.sin(t * 0.6) * 0.02) * (1 + near * 0.05)

      // The pointer, followed smoothly; its pull fades when it rests.
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 9)
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 9)
      pointer.energy *= Math.pow(0.25, dt)
      const reach = Math.min(w, h) * 0.22
      const bend = pointer.inside ? 8 + pointer.energy * 22 : 0

      const A = flowing && snap ? snap : forms[from]
      const B = forms[to]
      for (let i = 0; i < n; i++) {
        const j = i * 3
        const delay = seeds[j]
        // This point's own share of the flow into the next form, so the change ripples through.
        const m = easeInOut(clamp01((morphing * 1.6 - delay * 0.6) / 1))
        let x = A[j] + (B[j] - A[j]) * m
        let y = A[j + 1] + (B[j + 1] - A[j + 1]) * m
        let z = A[j + 2] + (B[j + 2] - A[j + 2]) * m
        // Arriving: each point grows out of the center on its own schedule.
        const e = still ? 1 : clamp01((t - delay * 1.1) / (EMERGE_S - 1.1))
        const grow = e === 1 ? 1 : easeOutBack(e)
        // In between forms, it dissolves: each point drifts off its place into a loose cloud, then
        // settles into the next form.
        const loose = Math.sin(m * Math.PI) * 0.55
        x = x * grow * breathe + (seeds[j + 1] - 0.5) * loose
        y = y * grow * breathe + (seeds[j + 2] - 0.5) * loose
        z = z * grow * breathe + (delay - 0.5) * loose
        now3[j] = x / breathe
        now3[j + 1] = y / breathe
        now3[j + 2] = z / breathe
        const star = starOf[i]
        // Separating: the two halves move apart and the points scatter in depth (those without a
        // star; the others fly to theirs, below).
        if (p > 0 && star < 0) {
          const side = x >= 0 ? 1 : -1
          const go = fly ** 1.5
          x += side * go * (1.6 + delay)
          y += (seeds[j + 1] - 0.5) * go * 1.4
          z += (seeds[j + 2] - 0.3) * go * 2.2
        }
        // Turn, then perspective.
        const x1 = x * cosY - z * sinY
        const z1 = x * sinY + z * cosY
        const y1 = y * cosX - z1 * sinX
        const z2 = y * sinX + z1 * cosX
        const persp = camera / (camera + z2)
        let px = cx + x1 * scale * persp
        let py = cy + y1 * scale * persp
        if (playing) {
          // Pushed by a sweep: carried along the drag, and a little outward from the finger.
          if (swept) {
            const dx = px + ox[i] - sweep.x
            const dy = py + oy[i] - sweep.y
            const d2 = dx * dx + dy * dy
            const f = Math.exp(-d2 / (sweepReach * sweepReach))
            if (f > 0.01) {
              const d = Math.sqrt(d2) || 1
              ovx[i] += (sweepX * 9 + (dx / d) * 160 * force) * f * (0.6 + delay * 0.8)
              ovy[i] += (sweepY * 9 + (dy / d) * 160 * force) * f * (0.6 + delay * 0.8)
            }
          }
          // A burst: thrown out from the spot, the nearest the hardest, each a little its own way.
          if (blast) {
            const dx = px + ox[i] - blast.x
            const dy = py + oy[i] - blast.y
            const d2 = dx * dx + dy * dy
            const f = Math.exp(-d2 / (blastReach * blastReach))
            if (f > 0.01) {
              const d = Math.sqrt(d2) || 1
              const kick = 1100 * force * f * (0.55 + delay * 0.9)
              ovx[i] += ((dx / d) + (seeds[j + 1] - 0.5) * 0.8) * kick
              ovy[i] += ((dy / d) + (seeds[j + 2] - 0.5) * 0.8) * kick
            }
          }
          // The spring home: soft, so the spread lingers a moment and sways back into place.
          ovx[i] += (-5 * ox[i] - 2.6 * ovx[i]) * dt
          ovy[i] += (-5 * oy[i] - 2.6 * ovy[i]) * dt
          ox[i] += ovx[i] * dt
          oy[i] += ovy[i] * dt
          px += ox[i] * hold
          py += oy[i] * hold
        }
        // The space bends around the pointer: points lean away from it and swirl as it moves.
        if (bend) {
          const dx = px - pointer.sx
          const dy = py - pointer.sy
          const d2 = dx * dx + dy * dy
          const f = Math.exp(-d2 / (reach * reach))
          if (f > 0.002) {
            const d = Math.sqrt(d2) || 1
            px += (dx / d) * bend * f - (dy / d) * f * pointer.energy * 12
            py += (dy / d) * bend * f + (dx / d) * f * pointer.energy * 12
          }
        }
        // Dimmer while dissolved, so the forms read as forms and the change as a change.
        let a = Math.max(0, Math.min(1, (persp - 0.62) * 1.7)) * e * (1 - Math.sin(m * Math.PI) * 0.35)
        // Flying out to its star: each point on its own schedule, all there before the handover.
        const f = star >= 0 && p > 0 ? easeInOut(clamp01((fly - delay * 0.15) / 0.7)) : 0
        flight[i] = f
        if (f > 0) {
          // The streak's end: where this point was a little earlier in its flight.
          const back = easeInOut(clamp01((fly - delay * 0.15 - 0.09) / 0.7))
          tx[i] = px + (stars[star * 4] - px) * back
          ty[i] = py + (stars[star * 4 + 1] - py) * back
          px += (stars[star * 4] - px) * f
          py += (stars[star * 4 + 1] - py) * f
          // It doesn't fade as it flies: the star layer below draws it from here on, as bright as it
          // was in the shape and brighter as it goes, so the shape is seen spreading out, not dimming.
          lit[i] = a + (1 - a) * f
          a = f < 0.04 ? a : 0
        } else if (star < 0) {
          // The rest scatter into depth, still seen for most of the way, and fade only at the end.
          a *= 1 - clamp01((fly - 0.35) / 0.45)
        }
        sx[i] = px
        sy[i] = py
        sz[i] = persp
        alpha[i] = a
      }
      // Settled: stop the play sums until the next push.
      if (playing && !swept) {
        let rest = true
        for (let i = 0; i < n && rest; i++) if (Math.abs(ox[i]) > 0.3 || Math.abs(oy[i]) > 0.3 || Math.abs(ovx[i]) > 2 || Math.abs(ovy[i]) > 2) rest = false
        if (rest) {
          ox.fill(0)
          oy.fill(0)
          ovx.fill(0)
          ovy.fill(0)
          playing = false
        }
      }

      ctx!.clearRect(0, 0, w, h)
      ctx!.globalCompositeOperation = colors.dark ? 'lighter' : 'source-over'
      ctx!.strokeStyle = gradient!
      ctx!.fillStyle = gradient!

      // The lines: the old form's fading out as the new one's come in. Grouped by how bright they
      // are (a few paths instead of one per line), and dimmed as they stretch, so a line never
      // shoots across the screen while points travel.
      const unit = scale * 0.32
      const strength = colors.dark ? 0.55 : 0.42
      const drawLines = (pairs: Uint16Array, weight: number) => {
        if (weight < 0.02) return
        const buckets: number[][] = [[], [], [], []]
        for (let q = 0; q < pairs.length; q += 2) {
          const i = pairs[q]
          const j = pairs[q + 1]
          const dx = sx[i] - sx[j]
          const dy = sy[i] - sy[j]
          const len = Math.sqrt(dx * dx + dy * dy)
          const a = Math.min(alpha[i], alpha[j]) * weight * clamp01(1.6 - len / unit)
          if (a < 0.04) continue
          buckets[Math.min(3, Math.floor(a * 4))].push(i, j)
        }
        buckets.forEach((list, level) => {
          if (!list.length) return
          ctx!.globalAlpha = ((level + 0.6) / 4) * strength
          ctx!.beginPath()
          for (let q = 0; q < list.length; q += 2) {
            ctx!.moveTo(sx[list[q]], sy[list[q]])
            ctx!.lineTo(sx[list[q + 1]], sy[list[q + 1]])
          }
          ctx!.stroke()
        })
      }
      // The lines stay: they stretch and let go only as their points fly too far apart (drawLines).
      const held = 1
      ctx!.lineWidth = 0.8
      if (!flowing) drawLines(linesOf(from), (1 - morphing) * held)
      drawLines(linesOf(to), morphing * held)

      // The points, bigger and brighter nearer the eye.
      for (let level = 0; level < 4; level++) {
        ctx!.globalAlpha = (level + 0.8) / 4.4
        ctx!.beginPath()
        for (let i = 0; i < n; i++) {
          if (Math.min(3, Math.floor(alpha[i] * 4)) !== level || alpha[i] < 0.03) continue
          const r = Math.min(2.4, 0.7 + (sz[i] - 0.7) * 3.2)
          ctx!.moveTo(sx[i] + r, sy[i])
          ctx!.arc(sx[i], sy[i], r, 0, TAU)
        }
        ctx!.fill()
      }

      // A few points shine, one after another: a light passing through the structure.
      if (glow) {
        for (let s = 0; s < 7; s++) {
          const i = Math.floor((((t * 0.9 + s * 0.37) % 1) + s * 0.141) * n * 0.999) % n
          const shine = Math.sin(((t * 0.9 + s * 0.37) % 1) * Math.PI)
          const a = alpha[i] * shine
          if (a < 0.05) continue
          const size = 14 + sz[i] * 16
          ctx!.globalAlpha = a * (colors.dark ? 0.9 : 0.55)
          ctx!.drawImage(glow, sx[i] - size / 2, sy[i] - size / 2, size, size)
        }
      }
      // What the shape says on itself (CALLOUTS): only while it holds, settled, and gone as the
      // hero scrolls away.
      const labels = flowing ? [] : CALLOUTS[from]
      const say = still
        ? 1
        : clamp01((inCycle - 0.5) / 0.6) * clamp01((HOLD_S - 0.2 - inCycle) / 0.5) * clamp01((t - EMERGE_S) / 0.6) * (1 - clamp01(p / 0.2))
      if (labels.length && say > 0.02) {
        const project = (v: V3) => {
          const x = v[0] * breathe
          const y = v[1] * breathe
          const z = v[2] * breathe
          const x1 = x * cosY - z * sinY
          const z1 = x * sinY + z * cosY
          const y1 = y * cosX - z1 * sinX
          const z2 = y * sinX + z1 * cosX
          const k3 = camera / (camera + z2)
          return [cx + x1 * scale * k3, cy + y1 * scale * k3]
        }
        ctx!.globalCompositeOperation = 'source-over'
        const size = w < 720 ? 10.5 : 12
        ctx!.font = `600 ${size}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`
        ctx!.textBaseline = 'middle'
        ctx!.lineWidth = 1
        for (const c of labels) {
          const [ax, ay] = project(c.at)
          const tw = ctx!.measureText(c.text).width
          if (c.inside) {
            const bw = tw + 12
            const bh = size + 8
            ctx!.globalAlpha = say * 0.82
            ctx!.fillStyle = colors.bg
            ctx!.beginPath()
            ctx!.roundRect(ax - bw / 2, ay - bh / 2, bw, bh, bh / 2)
            ctx!.fill()
            ctx!.globalAlpha = say * 0.7
            ctx!.strokeStyle = colors.a
            ctx!.stroke()
            ctx!.globalAlpha = say
            ctx!.fillStyle = colors.text
            ctx!.textAlign = 'center'
            ctx!.fillText(c.text, ax, ay + 0.5)
            continue
          }
          const dx = c.dx ?? 0
          const dir = dx < 0 ? -1 : 1
          const ex = ax + dx
          const ey = ay + (c.dy ?? 0)
          ctx!.globalAlpha = say * 0.75
          ctx!.strokeStyle = colors.b
          ctx!.beginPath()
          ctx!.moveTo(ax, ay)
          ctx!.lineTo(ex, ey)
          ctx!.lineTo(ex + dir * 10, ey)
          ctx!.stroke()
          ctx!.fillStyle = colors.b
          ctx!.beginPath()
          ctx!.arc(ax, ay, 2.4, 0, TAU)
          ctx!.fill()
          // The words after the line, kept on screen.
          let tx = ex + dir * 14
          if (dir < 0) tx = Math.max(tx, 6 + tw)
          else tx = Math.min(tx, w - 6 - tw)
          ctx!.globalAlpha = say
          ctx!.fillStyle = colors.text
          ctx!.textAlign = dir < 0 ? 'right' : 'left'
          ctx!.fillText(c.text, tx, ey)
        }
        ctx!.textAlign = 'left'
      }

      // The points that became stars: the stars' own size and color, coming in as they arrive and
      // handing over to the real ones at the end.
      if (p > 0 && stars.length) {
        // The streaks: a fine line behind each flying point, strongest mid-flight, gone as it lands.
        // Light mode: in the accent, a pencil line across the paper.
        ctx!.lineWidth = colors.dark ? 1 : 0.9
        ctx!.lineCap = 'round'
        const tail = w < 720 ? 20 : 30
        for (let level = 1; level <= 3; level++) {
          ctx!.globalAlpha = (level / 3) * (colors.dark ? 0.6 : 0.45) * (1 - handover)
          ctx!.strokeStyle = colors.dark ? starColors[1] : colors.a
          ctx!.beginPath()
          for (let i = 0; i < n; i++) {
            const f = flight[i]
            if (starOf[i] < 0 || f <= 0.02 || f >= 0.98) continue
            const mid = Math.sin(f * Math.PI)
            if (Math.min(3, Math.ceil(mid * 3)) !== level) continue
            // A short tail, like a shooting star: along its way, never longer than "tail".
            const dx = tx[i] - sx[i]
            const dy = ty[i] - sy[i]
            const len = Math.sqrt(dx * dx + dy * dy)
            if (len < 1) continue
            const cut = Math.min(1, (tail * mid) / len)
            ctx!.moveTo(sx[i] + dx * cut, sy[i] + dy * cut)
            ctx!.lineTo(sx[i], sy[i])
          }
          ctx!.stroke()
        }
        for (const bright of [0, 1]) {
          ctx!.fillStyle = colors.dark ? starColors[bright] : colors.a
          for (let level = 1; level <= 4; level++) {
            ctx!.globalAlpha = (level / 4) * (1 - handover) * (colors.dark ? 1 : 0.85)
            ctx!.beginPath()
            for (let i = 0; i < n; i++) {
              const star = starOf[i]
              if (star < 0 || flight[i] < 0.04 || stars[star * 4 + 3] !== bright || Math.min(4, Math.max(1, Math.ceil(lit[i] * 4))) !== level) continue
              // Keeps its size most of the way, so the flight itself is seen; small only as it lands.
              const r = 2.2 + (stars[star * 4 + 2] - 2.2) * flight[i] ** 3
              ctx!.moveTo(sx[i] + r, sy[i])
              ctx!.arc(sx[i], sy[i], r, 0, TAU)
            }
            ctx!.fill()
          }
        }
        // Landing. Dark: a brief flare, a soft light and a tiny cross, on the canvas only (the stars
        // behind stay as they are). Light: a small ring around the dot (one point in three), as if
        // pinned to the paper.
        const pins: number[][] = [[], [], [], []]
        const sparkle = (f: number) => (f > 0.82 && f < 1 ? Math.sin(((f - 0.82) / 0.18) * Math.PI) : 0)
        ctx!.lineWidth = 1
        for (let i = 0; i < n; i++) {
          const star = starOf[i]
          if (star < 0) continue
          const s2 = sparkle(flight[i]) * (1 - handover)
          if (s2 < 0.05) continue
          const x = sx[i]
          const y = sy[i]
          if (colors.dark) {
            if (glow) {
              ctx!.globalCompositeOperation = 'lighter'
              ctx!.globalAlpha = s2 * 0.7
              ctx!.drawImage(glow, x - 9, y - 9, 18, 18)
            }
            const arm = 3 + s2 * 5
            ctx!.globalAlpha = s2 * 0.8
            ctx!.strokeStyle = starColors[1]
            ctx!.beginPath()
            ctx!.moveTo(x - arm, y)
            ctx!.lineTo(x + arm, y)
            ctx!.moveTo(x, y - arm)
            ctx!.lineTo(x, y + arm)
            ctx!.stroke()
          } else if (i % 3 === 0) {
            // One point in three: enough to read as pinning, not a page of circles. Gathered by
            // brightness and drawn after, a few strokes instead of one per point.
            const grown = (flight[i] - 0.82) / 0.18
            const r = 2.5 + grown * 6
            pins[Math.min(3, Math.floor(s2 * 4))].push(x, y, r)
          }
        }
        if (!colors.dark) {
          ctx!.strokeStyle = colors.a
          pins.forEach((list, level) => {
            if (!list.length) return
            ctx!.globalAlpha = ((level + 0.5) / 4) * 0.5
            ctx!.beginPath()
            for (let q = 0; q < list.length; q += 3) {
              ctx!.moveTo(list[q] + list[q + 2], list[q + 1])
              ctx!.arc(list[q], list[q + 1], list[q + 2], 0, TAU)
            }
            ctx!.stroke()
            list.length = 0
          })
        }
        ctx!.globalCompositeOperation = colors.dark ? 'lighter' : 'source-over'
      }
      // Light mode: the blueprint's soft ring, passing outward at its edge (global.css opens the
      // dots with the same radius). Drawn here, not in the CSS, so the dots are never repainted.
      if (quick && auto > 0 && auto < 1) {
        const ringA = 0.14 * (1 - p) * (1 - handover)
        if (ringA > 0.005 && auto * 2.8 * Math.max(window.innerWidth, window.innerHeight) > 8) {
          const { cx: rx0, cy: ry0 } = placement(w, h, room)
          const r = auto * 2.8 * Math.max(window.innerWidth, window.innerHeight)
          const inner = Math.max(0, r - 70)
          const ring = ctx!.createRadialGradient(rx0, ry0, inner, rx0, ry0, r)
          ring.addColorStop(0, 'rgba(99, 102, 241, 0)')
          ring.addColorStop(clamp01((r - 4 - inner) / Math.max(1, r - inner)), `rgba(99, 102, 241, ${ringA})`)
          ring.addColorStop(1, 'rgba(99, 102, 241, 0)')
          ctx!.globalAlpha = 1
          ctx!.fillStyle = ring
          ctx!.beginPath()
          ctx!.arc(rx0, ry0, r, 0, TAU)
          if (inner > 0) ctx!.arc(rx0, ry0, inner, 0, TAU, true)
          ctx!.fill()
        }
      }
      ctx!.globalAlpha = 1
      ctx!.globalCompositeOperation = 'source-over'
    }

    // --- Running only while it can be seen.
    let frame = 0
    let onScreen = true
    const loop = (now: number) => {
      frame = 0
      draw(now)
      schedule()
    }
    const schedule = () => {
      if (!still && !frame && onScreen && !document.hidden) frame = requestAnimationFrame(loop)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) {
        last = performance.now()
        schedule()
      }
    })
    visibility.observe(canvas)
    const onVisible = () => {
      last = performance.now()
      schedule()
    }

    // Colors follow the theme (the toggle, or the computer's own setting).
    const themeWatch = new MutationObserver(recolor)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', recolor)

    const resized = new ResizeObserver(() => {
      resize()
      if (still) draw(performance.now())
    })
    resized.observe(canvas)
    // The words too: their height (fonts arriving, wrapping) moves the buttons the tour lines up with.
    const wordsBox = canvas.parentElement?.querySelector<HTMLElement>('.canvas-hero__text')
    if (wordsBox) resized.observe(wordsBox)

    glow = makeGlow()
    resize()
    // The word in the opening logo is drawn in the site's display font: once it has loaded, build
    // the forms again (the first build may have used a fallback font).
    let alive = true
    document.fonts?.ready.then(() => {
      // Already drawn in the real font (it usually arrives first, it's preloaded): nothing to redo.
      if (!alive || !n || wordInRealFont) return
      // Only the form that has the word (the opening logo) and its lines: the points keep their own
      // timing, so nothing jumps. The other forms don't use the font, and rebuilding them all was
      // a noticeable pause on phones while the page was opening.
      const k = FORMS.indexOf(mark)
      forms[k] = mark(n)
      lines[k] = neighbors(forms[k], n)
      measure()
      if (still) draw(performance.now())
    })
    if (still) draw(performance.now())
    else schedule()
    if (control) {
      control.current = {
        jump(target) {
          const L = FORMS.length
          if (still) {
            // Animations off: straight to it.
            kBase = target
            epoch = 999
            snap = null
            draw(performance.now())
            return
          }
          if (!n || target === showing) return
          // From where the points are now, into the shape asked for (its change starts right away).
          snap = now3.slice()
          snapForm = showing
          kBase = (target - 1 + L) % L
          epoch = Math.max(lastT, EMERGE_S) - HOLD_S
          schedule()
        },
      }
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPress, { passive: true })
    window.addEventListener('pointermove', onDrag, { passive: true })
    window.addEventListener('pointerup', onRelease, { passive: true })
    window.addEventListener('pointercancel', onRelease, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      alive = false
      sideNetwork.handedOver = false
      if (control) control.current = null
      cancelAnimationFrame(frame)
      visibility.disconnect()
      themeWatch.disconnect()
      resized.disconnect()
      scheme.removeEventListener('change', recolor)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('pointerdown', onPress)
      window.removeEventListener('pointermove', onDrag)
      window.removeEventListener('pointerup', onRelease)
      window.removeEventListener('pointercancel', onRelease)
      hero?.classList.remove('canvas-hero--playing')
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [progress, control])

  return <canvas ref={canvasRef} className="axihex-canvas" aria-hidden="true" />
}

export default AxihexCanvas
