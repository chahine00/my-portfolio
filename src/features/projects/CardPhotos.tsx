// A project card's picture (ProjectCard.tsx). With several photos (cardImages in src/data/projects.ts)
// it fades from one to the next by itself. The cards take turns, on one shared clock (Projects.tsx):
// every card changes as often as the others, never two at the same moment.
// It stays calm: only while the card is on screen, never under the mouse or keyboard focus, two
// rounds and then it rests on the first photo. The other photos load only once the section is near.
// Visitors who turn off animations just get the first photo.

import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../data/projects.ts'
import { asset, fallbackTo, thumb, webpSet } from '../../utils/asset.ts'

const ROUNDS = 2

interface CardPhotosProps {
  project: Project
  featured: boolean
  turn: number // goes up by one each time it's this card's turn to change
  load: boolean // the section is near: the other photos may load
  onDone: () => void // both rounds are over
}

function CardPhotos({ project, featured, turn, load, onDone }: CardPhotosProps) {
  const photos = project.cardImages ?? project.images?.slice(0, 1) ?? []
  // The photo shown, and the one before it (it stays under the new one while that one fades in).
  const [shown, setShown] = useState({ now: 0, before: 0 })
  const boxRef = useRef<HTMLDivElement>(null)
  const changes = useRef(0)
  const onScreen = useRef(false)
  const lastTurn = useRef(turn)
  const count = photos.length

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const observer = new IntersectionObserver(([entry]) => (onScreen.current = entry.isIntersecting), { threshold: 0.5 })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (turn === lastTurn.current) return
    lastTurn.current = turn
    if (count < 2 || changes.current >= ROUNDS * count) {
      onDone()
      return
    }
    const box = boxRef.current
    // Not seen, or the visitor is on it: this turn is skipped (the rhythm stays the same).
    if (!box || !onScreen.current || box.closest('.work-card')?.matches(':hover, :focus-within')) return
    setShown(({ now }) => {
      const next = (now + 1) % count
      // Not downloaded yet: wait for the next turn.
      const photo = box.children[next] as HTMLImageElement | undefined
      if (!photo?.complete || !photo.naturalWidth) return { now, before: now }
      return { now: next, before: now }
    })
  }, [turn, count, onDone])

  // Counted here, once the change is really made.
  useEffect(() => {
    if (shown.now !== shown.before) changes.current += 1
  }, [shown])

  return (
    <div className="work-image work-photos" ref={boxRef}>
      {photos.map((photo, i) =>
        i === 0 || load ? (
          <img
            key={photo}
            className={i === shown.now ? 'is-on' : i === shown.before ? 'was-on' : undefined}
            src={featured ? asset(photo) : thumb(photo)}
            srcSet={featured ? webpSet(photo) : undefined}
            sizes={featured ? '(max-width: 720px) 92vw, 560px' : undefined}
            onError={fallbackTo(photo)}
            // The first photo says what the project looks like; the others are the same thing again.
            alt={i === 0 ? (project.coverAlt ?? project.title) : ''}
            width={1600}
            height={900}
            loading={i === 0 ? 'lazy' : 'eager'}
            decoding="async"
          />
        ) : null,
      )}
    </div>
  )
}

export default CardPhotos
