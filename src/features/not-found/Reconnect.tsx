// The 404 page's small game: the Axihex mark has come apart, its six edges and its dot scattered.
// Drag each piece back into place (it snaps when close), or tap it and it flies home. With a
// keyboard: Tab to a piece, Enter or Space. Once all seven are back, the mark lights up.

import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

const R = 70
// The hexagon's corners, pointy side up, as in the logo.
const CORNERS = Array.from({ length: 6 }, (_, i) => {
  const a = ((-90 + 60 * i) * Math.PI) / 180
  return [Math.cos(a) * R, Math.sin(a) * R] as const
})

type Piece = { kind: 'edge' | 'dot'; d: string; cx: number; cy: number }
const PIECES: Piece[] = [
  ...CORNERS.map(([x1, y1], i) => {
    const [x2, y2] = CORNERS[(i + 1) % 6]
    return { kind: 'edge' as const, d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 }
  }),
  { kind: 'dot', d: '', cx: 0, cy: 0 },
]

// Where each piece drifted to: out from its place, turned a little. Fixed, so the puzzle is the
// same each visit, and every piece stays inside the drawing.
const SCATTER = [
  { x: 38, y: -42, r: 34 },
  { x: 52, y: -8, r: -48 },
  { x: 34, y: 46, r: 62 },
  { x: -40, y: 40, r: -28 },
  { x: -56, y: 2, r: 52 },
  { x: -30, y: -50, r: -66 },
  { x: 0, y: -108, r: 0 },
]

const SNAP = 22

function Reconnect() {
  const [offsets, setOffsets] = useState(SCATTER)
  const [dragging, setDragging] = useState(-1)
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef({ index: -1, startX: 0, startY: 0, fromX: 0, fromY: 0, moved: false })

  const placed = offsets.map((o) => o.x === 0 && o.y === 0 && o.r === 0)
  const done = placed.every(Boolean)

  const toSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return { x: clientX, y: clientY }
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }

  const home = (index: number) => setOffsets((list) => list.map((o, i) => (i === index ? { x: 0, y: 0, r: 0 } : o)))

  const onDown = (index: number) => (event: PointerEvent<SVGGElement>) => {
    if (placed[index]) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const p = toSvg(event.clientX, event.clientY)
    drag.current = { index, startX: p.x, startY: p.y, fromX: offsets[index].x, fromY: offsets[index].y, moved: false }
    setDragging(index)
  }

  const onMove = (event: PointerEvent<SVGGElement>) => {
    const d = drag.current
    if (d.index < 0) return
    const p = toSvg(event.clientX, event.clientY)
    const dx = p.x - d.startX
    const dy = p.y - d.startY
    if (Math.hypot(dx, dy) > 3) d.moved = true
    setOffsets((list) => list.map((o, i) => (i === d.index ? { ...o, x: d.fromX + dx, y: d.fromY + dy } : o)))
  }

  // Where it's dropped comes from the pointer itself (the last move may not be drawn yet).
  const onUp = (event: PointerEvent<SVGGElement>) => {
    const d = drag.current
    if (d.index < 0) return
    const p = toSvg(event.clientX, event.clientY)
    const x = d.fromX + p.x - d.startX
    const y = d.fromY + p.y - d.startY
    const moved = d.moved || Math.hypot(p.x - d.startX, p.y - d.startY) > 3
    const index = d.index
    drag.current.index = -1
    setDragging(-1)
    // A tap sends it home; a drag snaps when it's dropped close enough, or stays where it fell.
    if (!moved || Math.hypot(x, y) < SNAP) home(index)
    else setOffsets((list) => list.map((o, i) => (i === index ? { ...o, x, y } : o)))
  }

  const onKey = (index: number) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      home(index)
    }
  }

  return (
    <div className={done ? 'reconnect reconnect--done' : 'reconnect'}>
      <svg ref={svgRef} className="reconnect__board" viewBox="-130 -130 260 260" aria-label="The Axihex mark, in pieces">
        {/* Where the pieces belong: a faint outline. */}
        <path className="reconnect__ghost" d={`M${CORNERS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`} />
        <circle className="reconnect__ghost" r="13" />
        {PIECES.map((piece, i) => {
          const o = offsets[i]
          return (
            <g
              key={i}
              className={`reconnect__piece${placed[i] ? ' is-placed' : ''}${dragging === i ? ' is-dragging' : ''}`}
              style={{ transform: `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg)`, transformOrigin: `${piece.cx}px ${piece.cy}px` }}
              role="button"
              tabIndex={placed[i] ? -1 : 0}
              aria-label={`Piece ${i + 1} of ${PIECES.length}${placed[i] ? ', in place' : ': put it back'}`}
              onPointerDown={onDown(i)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={onKey(i)}
            >
              {/* A wider invisible line: easier to grab with a finger. */}
              {piece.kind === 'edge' ? (
                <>
                  <path className="reconnect__hit" d={piece.d} />
                  <path className="reconnect__edge" d={piece.d} />
                </>
              ) : (
                <>
                  <circle className="reconnect__hit" r="24" />
                  <circle className="reconnect__dot" r="13" />
                </>
              )}
            </g>
          )
        })}
      </svg>
      <p className="reconnect__hint" role="status">
        {done ? 'System reconnected. Now let’s get you home.' : 'This page came apart. Drag the pieces back, or tap them.'}
      </p>
      {done && (
        <button type="button" className="reconnect__again" onClick={() => setOffsets(SCATTER)}>
          Scatter it again
        </button>
      )}
    </div>
  )
}

export default Reconnect
