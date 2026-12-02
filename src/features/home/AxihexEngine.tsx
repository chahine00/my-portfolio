// The home hero's picture: the Axihex engine. What goes in on the left (ideas, demand, problems),
// the Axihex hexagon in the middle, and what comes out on the right (web products, mobile apps,
// AI tools), joined by lines with light flowing along them.
//
// On arrival it powers up: the hexagon lights, the lines draw themselves in, then out, and the
// tiles pop in, before the light starts running. After that the core sends out a slow pulse. It
// powers up again each time the navbar's Home link (or the back-to-top button) brings you back.
//
// Interactive:
// - Point at (or focus) an input or an output: its line lights up, the light runs faster, and
//   the caption under the drawing says what it means. An input also shows what the engine does
//   with it: the hexagon flashes as the light reaches it, then the three outputs glow in turn (at rest, it's the studio's line: we spot
//   opportunities, engineer solutions, and bring products to market).
// - Each one leads somewhere: an output to a project of that kind (in Selected work), an
//   input to the Explore pillar. With a mouse or the keyboard, a click goes there; on a touch
//   screen, the first tap explains it and a second tap goes there.
// - Pointing at "Build with us" under it sends an idea through: in at Ideas, out as products.
// - With a mouse, the hexagon and its rings lean a little toward the pointer.
// - The hexagon is a way in: clicking it goes down to the five pillars.
// - Once the pillar nodes are out (below), clicking one opens that pillar in the honeycomb.
//
// Scrolling down turns it into the five pillars: the hero (HomeHero.tsx) sets --p on the page as
// it scrolls away (0 at the top, 1 once it's mostly gone). The inputs and outputs slide in and fade,
// the hexagon grows a little, and five pillar nodes come out around it, ready for the pillars
// section below (PillarHive.tsx), whose honeycomb then opens out of its own center.
// Drawn on a 1000 × 620 grid: the SVG uses it directly, the HTML labels use % of it (and cqw, so
// everything scales together). Looks: global.css, under "Axihex engine".

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import Icon from '../../components/Icon.tsx'
import type { IconName } from '../../components/iconNames.ts'
import { pillars } from '../../data/identity.ts'
import { profile } from '../../data/profile.ts'
import { openPillar } from '../about/pillarEvents.ts'
import { BACK_AT_TOP_EVENT } from '../../utils/goToTop.ts'

const W = 1000
const H = 620
const CX = 500
const CY = 310

// A pointy-top hexagon of radius r around the center.
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = ((-90 + 60 * k) * Math.PI) / 180
    return `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

const CORE_R = 128
// The hexagon's six corners (clockwise from the top), for the gem's facets and rivets.
const corner = (k: number, r = CORE_R) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const
}
// The six facets (center to each side), lit from the top left: how much light each one catches.
const FACET_LIGHT = [0.09, 0.03, 0, 0.02, 0.06, 0.14]
const facet = (k: number) => {
  const [x1, y1] = corner(k)
  const [x2, y2] = corner(k + 1)
  return `${CX},${CY} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
}
// The lens in the middle, and the Axihex mark (the logo's hexagon with a dot) inside it.
const LENS_R = CORE_R * 0.64
const MARK_Y = CY - 24
const mark = Array.from({ length: 6 }, (_, k) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180
  return `${(CX + 15 * Math.cos(a)).toFixed(1)},${(MARK_Y + 15 * Math.sin(a)).toFixed(1)}`
}).join(' ')
// The hexagon's left and right corners (where the lines join it).
const CORE_LEFT = CX - CORE_R * Math.cos(Math.PI / 6)
const CORE_RIGHT = CX + CORE_R * Math.cos(Math.PI / 6)

// The rows, shared by both sides: each input faces the output across from it (Ideas → Web
// products, Demand → Mobile apps, Problems → AI tools): both words sit on top, the input's
// right over its dot, the output's right over its tile, on the same line. The lines are exact
// mirror images: from each dot into the hexagon, and from the hexagon out to the point across from
// the dot, inside the tile (that last stretch hidden behind it). The tile hangs TILE_DROP below
// its line, so its top is level with the top of the dot's glow (15.5 units over the line): with
// the same gap over the tile as over the dot (global.css), the two words then sit on the same
// line, as close to their tile as to their dot. The line plugs into the upper part of the tile's
// side.
const ROWS = [150, 310, 470]
const OUT_X = 840
const IN_X = W - OUT_X
const TILE_DROP = 47 - 15.5
// The small "In →" / "Out →" over each column, above the top row's words.
const SIDE_LABEL_Y = 48
// How far each line runs flat out of a dot or into a tile, and out of or into the hexagon.
const BEND_OUTER = 150
const BEND_CORE = 110

// What each one means (for the caption under the drawing) and where it leads: the inputs to the
// Explore pillar, each output to a project of that kind in Selected work ("project": its slug in
// src/data/projects.ts). The words follow the Studio page (src/data/identity.ts): the inputs are
// its lenses (ideas tested with a prototype, demand and timing, who a problem hurts and what fixing
// it is worth), the outputs its capabilities, for our own products and for clients. Plain words,
// nothing claimed bigger than it is.
const inputs = [
  { label: 'Ideas', note: 'Ours, and the ones clients and founders bring us. Each is tested with a quick prototype first.' },
  { label: 'Demand', note: 'What people already look for and can’t find yet. We move when the timing is right.' },
  { label: 'Problems', note: 'The slow, the broken and the missing. We ask who it hurts and what fixing it is worth.' },
]
const INPUT_GOES = 'see how we explore'
const outputs: { label: string; icon: IconName; note: string; project: string }[] = [
  { label: 'Web products', icon: 'globe', note: 'Web apps, platforms, dashboards and online tools, for us and for clients.', project: 'boxmind-academy' },
  { label: 'Mobile apps', icon: 'smartphone', note: 'Cross-platform apps for iOS and Android, from the first version to the stores.', project: 'cinetwork' },
  { label: 'AI tools', icon: 'ai', note: 'AI that does real work in a product: LLM features, smart search, assistants.', project: 'boxmind-ai-backend' },
]
// Not "one we built": some of this work is the founder's, from a previous job (src/data/projects.ts).
const OUTPUT_GOES = 'see related work'

// Where an input or output leads.
function go(side: 'in' | 'out', row: number) {
  if (side === 'in') {
    openPillar(0) // Explore
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' })
    return
  }
  const card = document.querySelector<HTMLElement>(`[data-project-slug="${outputs[row].project}"]`)
  if (!card) return
  card.scrollIntoView({ behavior: 'smooth', block: 'center' })
  // A short glow on the card, so the eye finds it.
  card.classList.remove('work-card--found')
  void card.offsetWidth
  card.classList.add('work-card--found')
  window.setTimeout(() => card.classList.remove('work-card--found'), 2400)
}
// At rest, the caption is the studio's line, in two parts (the second in the accent gradient):
// what the engine does, from opportunity to market.
const RESTING = ['We spot opportunities, engineer solutions,', 'and bring products to market.']
const CORE_NOTE = 'Inside: five pillars that turn one into the other. Click to look inside.'

const inPath = (row: number) => {
  const y = ROWS[row]
  return `M${IN_X} ${y} C${IN_X + BEND_OUTER} ${y}, ${CORE_LEFT - BEND_CORE} ${CY}, ${CORE_LEFT} ${CY}`
}
const outPath = (row: number) => {
  const y = ROWS[row]
  return `M${CORE_RIGHT} ${CY} C${CORE_RIGHT + BEND_CORE} ${CY}, ${OUT_X - BEND_OUTER} ${y}, ${OUT_X} ${y}`
}

// The five pillar nodes: a ring around the hexagon, Explore at the top, then clockwise.
const NODE_R = 238
const nodes = pillars.map((pillar, k) => {
  const a = ((-90 + 72 * k) * Math.PI) / 180
  return { pillar, x: CX + NODE_R * Math.cos(a), y: CY + NODE_R * Math.sin(a) }
})

// A spot on the grid, as the HTML's position, plus how far it is from the center (for the nodes,
// which come out of the hexagon).
const at = (x: number, y: number, extra: Record<string, string | number> = {}) =>
  ({
    left: `${(x / W) * 100}%`,
    top: `${(y / H) * 100}%`,
    '--to-cx': `${((CX - x) / W) * 100}cqw`,
    '--to-cy': `${((CY - y) / W) * 100}cqw`,
    ...extra,
  }) as CSSProperties

// One layer of the drawing: an <svg> on the 1000 × 620 grid, filling the engine's box.
function Layer({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      className={className ? `engine__layer ${className}` : 'engine__layer'}
      viewBox={`0 0 ${W} ${H}`}
      focusable="false"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

// What's lit: an input ('in', row) or an output ('out', row), the core, or nothing.
type Hot = { side: 'in' | 'out'; row: number } | 'core' | null

// feeding: "Build with us" is pointed at (HomeHero.tsx): the visitor's idea goes in. It looks like pointing
// at "Ideas", but the caption stays, so the buttons under it never move.
function AxihexEngine({ feeding = false }: { feeding?: boolean }) {
  const [hot, setHot] = useState<Hot>(null)
  // How the last press came: by touch, the first tap only explains.
  const [touch, setTouch] = useState(false)
  const engineRef = useRef<HTMLDivElement>(null)
  // Whether the part being pressed was already lit when the press began, and whether it's a touch
  // (refs: the click comes before the re-render the press asked for).
  const wasHot = useRef(false)
  const pressByTouch = useRef(false)

  // Brought back to the top (the navbar's Home link, the back-to-top button): power up again (a new
  // key rebuilds the drawing, which replays its entrance).
  const [run, setRun] = useState(0)
  useEffect(() => {
    const replay = () => {
      setHot(null)
      setRun((n) => n + 1)
    }
    window.addEventListener(BACK_AT_TOP_EVENT, replay)
    return () => window.removeEventListener(BACK_AT_TOP_EVENT, replay)
  }, [])

  const isHot = (side: 'in' | 'out', row: number) =>
    hot === null ? feeding && side === 'in' && row === 0 : hot !== 'core' && hot.side === side && hot.row === row
  const lit = hot && hot !== 'core' ? (hot.side === 'in' ? inputs : outputs)[hot.row] : null
  const goes = hot && hot !== 'core' ? (hot.side === 'in' ? INPUT_GOES : OUTPUT_GOES) : ''
  const readout =
    hot === 'core' ? CORE_NOTE : lit ? `${lit.label}: ${lit.note} ${touch ? 'Tap again' : 'Click'} to ${goes} →` : null

  // The lean toward the pointer: --mx / --my from -1 to 1 across the drawing (mouse only).
  function lean(event: PointerEvent<HTMLDivElement>) {
    const engine = engineRef.current
    if (!engine || event.pointerType !== 'mouse') return
    const box = engine.getBoundingClientRect()
    engine.style.setProperty('--mx', (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3))
    engine.style.setProperty('--my', (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3))
  }
  function unlean() {
    engineRef.current?.style.setProperty('--mx', '0')
    engineRef.current?.style.setProperty('--my', '0')
  }

  // Pointing (mouse), focus and a tap all light the same thing; leaving puts it back. The hexagon
  // only lights (it's a link of its own).
  const lightUp = (value: Hot) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot(value)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHot(null)
    },
    onFocus: () => setHot(value),
    onBlur: () => setHot(null),
  })

  // An input or output: lights up, and leads to its place. A mouse click or the keyboard goes
  // straight there; a tap goes there only if it was already lit (the first tap explains it).
  const part = (side: 'in' | 'out', row: number) => ({
    ...lightUp({ side, row }),
    onPointerDown: (event: PointerEvent) => {
      pressByTouch.current = event.pointerType !== 'mouse'
      setTouch(pressByTouch.current)
      wasHot.current = isHot(side, row)
    },
    onClick: (event: MouseEvent) => {
      const tapped = event.detail > 0 && pressByTouch.current
      if (tapped && !wasHot.current) {
        setHot({ side, row })
        return
      }
      go(side, row)
    },
  })

  return (
    <div className="engine-wrap" key={run}>
      <div
        ref={engineRef}
        className={`engine${hot || feeding ? ' engine--hot' : ''}${hot === 'core' ? ' engine--core' : ''}${
          (hot ? hot !== 'core' && hot.side === 'in' : feeding) ? ' engine--feeding' : ''
        }`}
        onPointerMove={lean}
        onPointerLeave={unlean}
      >
        {/* The drawing, as a stack of layers on the same 1000 × 620 grid (each an <svg> filling the
            box, in the order they're drawn). Every part that moves all the time (the glow, the rings,
            the pulse, the middle hexagon's breath, the running light) is its own layer and moves as a
            whole, so the browser only slides or fades it, without redrawing the rest of the drawing
            (the blurred glow of the hexagon above all) on every frame. That keeps scrolling smooth. */}
        <span className="engine__layer engine__glow" aria-hidden="true" />
        {/* Two dashed rings, turning slowly in opposite directions. */}
        <span className="engine__layer engine__rings" aria-hidden="true">
          <Layer className="engine__ring">
            <circle cx={CX} cy={CY} r="178" />
            {/* A spark riding the ring as it turns. */}
            <circle className="engine__spark" cx={CX + 178 * Math.cos(-2.4)} cy={CY + 178 * Math.sin(-2.4)} r="3.2" />
          </Layer>
          <Layer className="engine__ring engine__ring--outer">
            <circle cx={CX} cy={CY} r="246" />
            <circle className="engine__spark engine__spark--alt" cx={CX + 246 * Math.cos(0.9)} cy={CY + 246 * Math.sin(0.9)} r="3.6" />
          </Layer>
        </span>

        {/* In and out: the lines, then the light running along them (its own layer). All six run in
            step: the pulses on the three inputs reach the hexagon together just as the next ones
            leave it on the three outputs, so it reads as one light flowing through, left to right. */}
        <Layer className="engine__links">
          <defs>
            {/* The lines brighten toward the core: dim where they start, cyan where they plug in. */}
            <linearGradient id="engine-line-in" gradientUnits="userSpaceOnUse" x1={IN_X} y1="0" x2={CORE_LEFT} y2="0">
              <stop style={{ stopColor: 'var(--e-line)' }} />
              <stop offset="1" style={{ stopColor: 'var(--accent-2)' }} />
            </linearGradient>
            <linearGradient id="engine-line-out" gradientUnits="userSpaceOnUse" x1={CORE_RIGHT} y1="0" x2={OUT_X} y2="0">
              <stop style={{ stopColor: 'var(--accent-2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--e-line)' }} />
            </linearGradient>
          </defs>
          {ROWS.map((y, row) => (
            <g key={`in-${y}`} className={isHot('in', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__line engine__line--in" d={inPath(row)} pathLength={100} style={{ '--row': row } as CSSProperties} />
            </g>
          ))}
          {ROWS.map((y, row) => (
            <g key={`out-${y}`} className={isHot('out', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__line engine__line--out" d={outPath(row)} pathLength={100} style={{ '--row': row } as CSSProperties} />
            </g>
          ))}
        </Layer>
        <Layer className="engine__links engine__flows">
          {ROWS.map((y, row) => (
            <g key={`in-${y}`} className={isHot('in', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__flow" d={inPath(row)} pathLength={100} />
            </g>
          ))}
          {ROWS.map((y, row) => (
            <g key={`out-${y}`} className={isHot('out', row) ? 'engine__link engine__link--hot' : 'engine__link'}>
              <path className="engine__flow" d={outPath(row)} pathLength={100} />
            </g>
          ))}
        </Layer>

        {/* The pulse: two waves going out from the hexagon, one after the other. */}
        <span className="engine__layer engine__pulses" aria-hidden="true">
          <Layer className="engine__pulse">
            <polygon points={hex(CORE_R)} />
          </Layer>
          <Layer className="engine__pulse engine__pulse--late">
            <polygon points={hex(CORE_R)} />
          </Layer>
        </span>

        {/* The core: a cut gem. A glassy hexagon lit from the top left, with six facets, a
            gradient rim and a fine bevel; two sockets where the lines plug in, and rivets at its
            corners; in the middle, a dark lens with the Axihex mark over the name. A glint of light
            sweeps across it now and then (its own layer). */}
        <span className="engine__layer engine__core" aria-hidden="true">
          <span className="engine__layer engine__lean">
            <Layer>
              <defs>
                <radialGradient id="engine-glass" cx="0.36" cy="0.26" r="0.85">
                  <stop style={{ stopColor: 'var(--e-glass-1)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-glass-2)' }} />
                </radialGradient>
                <linearGradient id="engine-rim" x1="0" y1="0" x2="1" y2="1">
                  <stop style={{ stopColor: 'var(--accent-2)' }} />
                  <stop offset="0.5" style={{ stopColor: 'var(--accent)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-rim-end)' }} />
                </linearGradient>
                <linearGradient id="engine-lens-rim" x1="0" y1="0" x2="0" y2="1">
                  <stop style={{ stopColor: 'var(--e-lens-hi)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--accent)' }} />
                </linearGradient>
                <linearGradient id="engine-word" x1="0" y1="0" x2="1" y2="0">
                  <stop style={{ stopColor: 'var(--text)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--e-word-end)' }} />
                </linearGradient>
              </defs>
              <polygon className="engine__hex engine__hex--outer" points={hex(CORE_R)} />
              <g className="engine__facets">
                {FACET_LIGHT.map((light, k) => (
                  <polygon key={k} points={facet(k)} fillOpacity={light} />
                ))}
              </g>
              <polygon className="engine__bevel" points={hex(CORE_R * 0.91)} />
            </Layer>
            <Layer className="engine__breathe">
              <polygon className="engine__hex engine__hex--mid" points={hex(CORE_R * 0.8)} />
            </Layer>
            <Layer>
              <polygon className="engine__lens" points={hex(LENS_R)} />
              <polygon className="engine__mark" points={mark} />
              <circle className="engine__mark-dot" cx={CX} cy={MARK_Y} r="4.2" />
              {/* The name, as the wordmark (the same as in the navbar and footer): an outline in the
                  lens's color under it, then the letters, thickened by an outline of their own. */}
              {['engine__name engine__name--halo', 'engine__name engine__name--bold'].map((className) => (
                <text key={className} className={className} x={CX} y={CY + 16} textAnchor="middle" dominantBaseline="central">
                  {profile.brand}
                </text>
              ))}
              {/* Under the name, engraved small: what the engine is, between two fine rules. */}
              <g className="engine__subline">
                <line x1={CX - 52} y1={CY + 44} x2={CX - 34} y2={CY + 44} />
                <text x={CX} y={CY + 44} textAnchor="middle" dominantBaseline="central">
                  STUDIO
                </text>
                <line x1={CX + 34} y1={CY + 44} x2={CX + 52} y2={CY + 44} />
              </g>
              {/* The sockets where the lines plug in, and a rivet at each corner. */}
              {[CORE_LEFT, CORE_RIGHT].map((x) => (
                <g key={x} className="engine__port">
                  <circle cx={x} cy={CY} r="8" />
                  <circle className="engine__port-dot" cx={x} cy={CY} r="3.4" />
                </g>
              ))}
              {Array.from({ length: 6 }, (_, k) => {
                const [x, y] = corner(k)
                return <circle key={k} className="engine__rivet" cx={x} cy={y} r="3" />
              })}
            </Layer>
            <span className="engine__shine" />
          </span>
        </span>

        {/* The hexagon, as a way in: down to the five pillars. */}
        <Link
          to="/#studio"
          className="engine__core-link"
          style={at(CX, CY)}
          aria-label="Look inside Axihex: the five pillars"
          {...lightUp('core')}
        />

        {/* What goes in: a dot at the start of each line, its word right over it, facing the tile and
            its word across from it. */}
        <div className="engine__side engine__side--in">
          {/* Over the column: which way it goes (in, then out: one flow, left to right). */}
          <span className="engine__side-label" style={at(IN_X, SIDE_LABEL_Y)} aria-hidden="true">
            In <span className="engine__side-arrow">→</span>
          </span>
          {inputs.map((input, row) => (
            <button
              key={input.label}
              type="button"
              className={isHot('in', row) ? 'engine__input is-hot' : 'engine__input'}
              style={at(IN_X, ROWS[row], { '--row': row })}
              aria-describedby="engine-readout"
              {...part('in', row)}
            >
              <span className="engine__dot" aria-hidden="true" />
              <span className="engine__input-word">{input.label}</span>
            </button>
          ))}
        </div>

        {/* What comes out: a tile with its icon, the name over it (like the inputs' words). */}
        <div className="engine__side engine__side--out">
          {/* Over the column: which way it goes (in, then out: one flow, left to right). */}
          <span className="engine__side-label" style={at(OUT_X, SIDE_LABEL_Y)} aria-hidden="true">
            Out <span className="engine__side-arrow">→</span>
          </span>
          {outputs.map((output, row) => (
            <button
              key={output.label}
              type="button"
              className={isHot('out', row) ? 'engine__output is-hot' : 'engine__output'}
              style={at(OUT_X, ROWS[row] + TILE_DROP, { '--row': row })}
              aria-describedby="engine-readout"
              {...part('out', row)}
            >
              <span className="engine__tile" aria-hidden="true">
                <Icon name={output.icon} size={28} />
              </span>
              <span className="engine__output-word">{output.label}</span>
            </button>
          ))}
        </div>

        {/* The five pillars, coming out of the hexagon as the hero scrolls away. Clicking one (once
            they're out) opens it in the honeycomb below. A pointer shortcut: the honeycomb's own
            tabs are the accessible way to the pillars. */}
        {nodes.map(({ pillar, x, y }, k) => (
          <button
            key={pillar.word}
            type="button"
            className="engine__node"
            style={at(x, y, { '--k': k })}
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => {
              openPillar(k)
              document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <span className="engine__node-hex">
              <Icon name={pillar.icon} size={18} />
            </span>
            <span className="engine__node-word">{pillar.word}</span>
          </button>
        ))}
      </div>

      {/* What the lit part means (or the whole idea, at rest). */}
      {/* The box around it fades it out as the hero scrolls away (global.css). */}
      <div className="engine__readout-turn">
        <p id="engine-readout" className={readout ? 'engine__readout' : 'engine__readout engine__readout--rest'} aria-live="polite">
          {readout ? (
            <span key={readout}>{readout}</span>
          ) : (
            <span key="rest" className="engine__tagline">
              {RESTING[0]} <strong>{RESTING[1]}</strong>
            </span>
          )}
        </p>
      </div>
    </div>
  )
}

export default AxihexEngine
