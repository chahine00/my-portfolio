// A photo gallery, used by update posts and project pages: a big photo with arrows,
// a row of thumbnails, and a full-screen view when you click the big photo.
// With several photos it moves to the next one by itself every few seconds (see AUTOPLAY_MS).
// On touch screens a sideways swipe on the photo (or in the full-screen view) moves to the next or
// previous one, and the first touch stops the autoplay for good, so a photo never changes while
// someone is looking at it (phones can't hover, which is what pauses it with a mouse).

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { asset, fallbackTo, thumb, webpSet } from '../utils/asset.ts'

// How long each photo stays before the gallery moves on by itself, in milliseconds.
const AUTOPLAY_MS = 3000
// A swipe: at least this far sideways (px), and clearly more sideways than up or down.
const SWIPE_PX = 40

interface GalleryProps {
  images: string[]
  title: string // used to describe the photos for screen readers
  descriptions?: string[] // what each photo shows (its alt text), in the same order as images
}

function Gallery({ images, title, descriptions }: GalleryProps) {
  // Which photo is shown (0 = the first one).
  const [index, setIndex] = useState(0)
  // <dialog> is a built-in HTML pop-up. The ref lets us open it with showModal().
  const dialogRef = useRef<HTMLDialogElement>(null)
  const thumbsRef = useRef<HTMLUListElement>(null)
  // The autoplay waits while the mouse is on the gallery (so you can look at a photo)
  // and while the full-screen view is open.
  const [hovered, setHovered] = useState(false)
  const [fullScreen, setFullScreen] = useState(false)
  // Set by the first touch on the gallery: the autoplay stops for the rest of the visit.
  const [touched, setTouched] = useState(false)
  // Where a finger went down, and whether the last gesture was a swipe (so it doesn't also open
  // the full-screen view, which a tap on the photo does).
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  // People who turn off animations in their system settings don't get the autoplay.
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const count = images.length
  const hasMany = count > 1

  // Autoplay: show the next photo after AUTOPLAY_MS. "index" is in the list below, so every
  // change of photo (by itself, or with an arrow or a thumbnail) starts a fresh full wait.
  useEffect(() => {
    if (!hasMany || hovered || fullScreen || reduceMotion || touched) return
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, count, hasMany, hovered, fullScreen, reduceMotion, touched])

  // Keeps the current thumbnail visible in its row (the row scrolls sideways when there are many).
  // Only the row scrolls, never the page, so the autoplay can't pull you back up to the gallery.
  useEffect(() => {
    const row = thumbsRef.current
    const active = row?.children[index] as HTMLElement | undefined
    if (!row || !active) return
    const left = active.offsetLeft - row.offsetLeft
    if (left < row.scrollLeft || left + active.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - (row.clientWidth - active.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }, [index, reduceMotion])

  function openFullScreen() {
    dialogRef.current?.showModal()
    setFullScreen(true)
  }

  // Move by "step" photos (-1 back, +1 on). The % (remainder) makes it wrap around: after the last
  // comes the first. From the latest index, not the one this render saw, so fast clicks all count.
  function move(step: number) {
    setIndex((i) => (i + step + count) % count)
  }

  // Swipes with a finger or pen (a mouse drag stays a click). touch-action in global.css leaves
  // up-and-down to the page, so the page still scrolls from the photo.
  function onSwipeStart(event: PointerEvent) {
    swiped.current = false
    if (event.pointerType === 'mouse') return
    swipeStart.current = { x: event.clientX, y: event.clientY }
  }
  function onSwipeEnd(event: PointerEvent) {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start || !hasMany) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.2) return
    swiped.current = true
    move(dx < 0 ? 1 : -1)
  }
  const swipe = {
    onPointerDown: onSwipeStart,
    onPointerUp: onSwipeEnd,
    onPointerCancel: () => {
      swipeStart.current = null
    },
  }

  // Left/right arrow keys switch photos.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'ArrowRight') move(1)
  }

  // What the photo shows (for Google Images and screen readers), or its place in the set.
  const alt = descriptions?.[index] ?? `${title} — photo ${index + 1} of ${count}`

  // Previous / next buttons, used both in the gallery and in the full-screen view. One drawn chevron
  // for both (flipped for "previous" in CSS), centered on the circle: the old ‹ › text characters
  // sat off-center and weren't quite the same shape.
  const chevron = (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M9.5 6 15.5 12 9.5 18" />
    </svg>
  )
  const arrows = hasMany && (
    <>
      <button type="button" className="gallery__arrow gallery__arrow--prev" onClick={() => move(-1)} aria-label="Previous photo">
        {chevron}
      </button>
      <button type="button" className="gallery__arrow gallery__arrow--next" onClick={() => move(1)} aria-label="Next photo">
        {chevron}
      </button>
    </>
  )

  return (
    <div
      className="gallery"
      onKeyDown={handleKeyDown}
      // Only a real mouse pauses it: a finger tap on a phone shouldn't stop it for good.
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={(event) => event.pointerType !== 'mouse' && setTouched(true)}
    >
      <div className="gallery__main">
        <button
          type="button"
          className="gallery__open"
          {...swipe}
          onClick={() => {
            if (swiped.current) swiped.current = false
            else openFullScreen()
          }}
          aria-label="View full size"
        >
          {/* All the photos are here at once, stacked in the frame, and only the chosen one shows.
              So they're all downloaded as soon as the gallery comes near the screen, and a click on
              an arrow or a thumbnail shows its photo right away. (Swapping one photo's file made
              the browser download it first, up to a second, while the old photo stayed.)
              The light copies here; the full-screen view shows the original photo. */}
          {images.map((src, i) => (
            <img
              key={src}
              className={i === index ? 'is-shown' : undefined}
              src={asset(src)}
              srcSet={webpSet(src)}
              sizes="(max-width: 900px) 94vw, 860px"
              onError={fallbackTo(src)}
              alt={i === index ? alt : ''}
              aria-hidden={i === index ? undefined : true}
              decoding="async"
              loading={i === 0 ? undefined : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
          ))}
        </button>
        {arrows}
        {hasMany && (
          <span className="gallery__counter">
            {index + 1} / {count}
          </span>
        )}
      </div>

      {hasMany && (
        <ul className="gallery__thumbs" ref={thumbsRef}>
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className={i === index ? 'is-active' : undefined}
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
              >
                <img src={thumb(src)} onError={fallbackTo(src)} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Full-screen view. Esc closes it automatically; so does clicking the dark background. */}
      <dialog
        ref={dialogRef}
        className="lightbox"
        // Fires however it closes (the ✕, Esc, or a click on the background): the autoplay resumes.
        onClose={() => setFullScreen(false)}
        {...swipe}
        onClick={(event) => {
          if (swiped.current) {
            swiped.current = false
            return
          }
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
      >
        {/* Only drawn while open: a closed dialog's photo was downloaded for nothing. */}
        {fullScreen && <img src={asset(images[index])} alt={alt} decoding="async" />}
        {arrows}
        <button type="button" className="lightbox__close" onClick={() => dialogRef.current?.close()} aria-label="Close">
          ✕
        </button>
      </dialog>
    </div>
  )
}

export default Gallery
