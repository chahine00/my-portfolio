// The avatar as a little guide: when you scroll to a home section, it comes out right next to one
// of the section's posts (peeking over its top edge, or standing beside it), says a sentence about
// the section in a speech bubble, then sinks back down.
//
// - What and where: each section's sentence and spot are chosen in src/data/guide.ts.
//   avatarGuidePlacement.ts checks that neither the avatar nor its bubble covers any text or part
//   of a post there, and uses the nearest free spot when it would (on phones, for example).
//   No free spot on screen → it waits until there is one, instead of covering something.
// - The spots come from the page layout, so the mouse never moves it (not even a card lifting
//   on hover); the only thing the mouse does is send it away with a click.
// - When: as soon as a section's spot is on screen and you've stopped on it for a moment
//   (DWELL_MS), so scrolling quickly past a section doesn't make it pop up.
// - Scrolling fast through the page doesn't make it pop up on the way: it waits until the page
//   has really stopped (SETTLE_MS), and if it has to leave while you're still scrolling, it just
//   fades out (QUICK_MS) instead of sinking.
// - On bigger screens it stays as long as you're in its section. On phones it sinks away by itself
//   after about 4-5 seconds in all (PHONE_TOTAL_MS), so it doesn't keep covering the small screen.
//   Either way it leaves at once when you leave its section, or when you click it. Then the next
//   section's guide can come out.
// - On phones a tap on the guide (the avatar or robot, or its bubble) shows the ×, and a second tap
//   sends it away. The tap stays on the guide: it never reaches the link or card under it.
//   (Scrolling with a finger that starts on it still scrolls the page.)
// - A small × on its bubble (shown on hover, or after a tap on phones) sends it away for that section. Closed with the × twice, it's off until the page is reloaded
//   (guideStore.ts).
// - Scrolling on inside the same section (a long one like Projects) moves it to a post that's
//   still on screen there, and it carries on with its sentence.
// - Each section's tip shows once per visit (unless you left before reading it). On phones it
//   comes out at most PHONE_MAX_APPEARANCES times per visit, and only for tips without desktopOnly.
// - Who comes out is chosen per page ("turns"): on the home page (about the studio) only the tiny
//   robot from the hero (RobotSprite.tsx), waving its arm and saying the section's robotText
//   (guide.ts); on the founder's page only your avatar, taking turns waving (avatar-wave.webp) and
//   standing (avatar-stand.webp), one pose per stop. The robot is the studio's small assistant;
//   the avatar is the founder, so it appears on the founder's page only.
// - Both avatars are cropped to the upper body at the same size (520×600, head at the same place
//   and scale), so they use the same spots and CSS. Each is one picture, so it moves as a whole
//   (rises, tilts, bobs).
//   The animations are in global.css under "avatar guide".

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { asset } from '../utils/asset.ts'
import RobotSprite from './RobotSprite.tsx'
import { guideTips, type GuideTip } from '../data/guide.ts'
import { guideClosed, isGuideOff, useGuideOff } from './guideStore.ts'
import { dockSpot, edgeOf, findPlacements, fitsOnScreen, type Placement } from './avatarGuidePlacement.ts'

// "in": rising. "talk": typing and showing the bubble. "out": sinking back.
type Phase = 'in' | 'talk' | 'out'

const RISE_MS = 450 // same as the guide-rise animation in global.css
const SINK_MS = 450 // same as the guide-sink animation
const TYPE_MS = 30 // per letter
const DWELL_MS = 500 // how long a section stays in view before it comes out (counted while scrolling too)…
const SETTLE_MS = 450 // …and the page must have stopped scrolling this long. Long enough that a phone's
// fling (the page gliding on after your finger lets go) isn't taken for a stop, so scrolling fast
// through the page never makes it pop up on the way.
// Phones only: about how long it's out in all (typing included), then it sinks away by itself so
// it doesn't keep covering the small screen while you read…
const PHONE_TOTAL_MS = 4500
const PHONE_MIN_READ_MS = 2500 // …but the full sentence always stays at least this long.
const PHONE_REVEALED_MS = 5000 // Tapped (its × showing): it stays this long, time to hit the ×.
// On bigger screens it stays until you leave its section.
const PHONE_MAX = 720 // same breakpoint as in global.css and avatarGuidePlacement.ts
const QUICK_MS = 150 // when it has to leave while the page is still scrolling: a quick fade instead of sinking
// Phones: how many times per visit the guide comes out in all, so it rarely covers the small screen.
const PHONE_MAX_APPEARANCES = 1
const LEAVE_MS = 250 // its section must be off screen this long before it leaves (no flicker at the edge)
const SECTION_MARGIN = 60 // a section counts as on screen while more than this much of it shows
const LOWEST = 0.85 // the spot's edge must be in the top 85% of the screen (where you're reading)
const PLACES_TTL = 2000 // spots are measured again after this long (images load, cards reveal…)

// The sections whose tip was shown during this visit to the home page, with the element it hid
// behind and when. A tip shows once per visit; it's only removed again if you left before it
// finished talking (unread). A "visit" ends when you leave the home page (the guide unmounts and
// both are reset), so coming back from another page lets the tips show again.
const seen = new Map<string, { anchor: HTMLElement; at: number }>()
// How many times it came out this visit, counting only tips that were read (PHONE_MAX_APPEARANCES).
let appearances = 0

// When the page last scrolled. Leaving while it's still scrolling, it fades out at once instead
// of sinking, so flying through the page doesn't leave avatars animating everywhere.
let lastScrollAt = 0
const scrolling = () => Date.now() - lastScrollAt < 200

// Tips with afterScroll (guide.ts) wait until you've scrolled at least this far down since the page
// opened: a section already on screen when the page opens doesn't get a guide popping up at once.
const AFTER_SCROLL_PX = 40
let scrolledDown = false

// Who can come out (see "Who comes out" above). Each page passes its own list; they take turns.
export type Turn = 'robot' | 'wave' | 'stand'
let turn = 0

// The avatar pictures, by pose (both 520×600, framed the same way).
const POSE_SRC = { wave: '/avatar-wave.webp', stand: '/avatar-stand.webp' } as const

// The tip as said by the robot or the avatar (waving or standing): its text, and who says it.
function said(tip: GuideTip, who: Turn): GuideTip {
  return who === 'robot' ? { ...tip, text: tip.robotText, by: 'robot' } : { ...tip, by: 'avatar', pose: who }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The bottom of the navbar: nothing should come out underneath it. When the navbar isn't on
// screen (on phones it scrolls away with the page), that's the top of the screen.
function navBottom() {
  return Math.max(0, document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0)
}

// Mouse (or trackpad) screens show the guide's × on hover; touch screens on a first tap.
const canHover = () => window.matchMedia('(hover: hover)').matches

const isPhone = () => window.matchMedia(`(max-width: ${PHONE_MAX}px)`).matches

// Phones only: true when you're in the middle of this section's content (it fills the screen from
// near the top to near the bottom). Then, if none of its posts has room for the guide, it comes
// out in the screen's corner instead (dockSpot), so scrolling fast past the title doesn't skip it.
// On bigger screens the posts have room beside them, so it never uses the corner there.
// No longer used on phones either: parked in the corner it covered buttons and text (the contact
// form's topics, the founder page's headings), so phones only use spots that cover nothing.
function deepIn(section: HTMLElement) {
  void section
  return false
}

// True while some of this section is on screen (below the navbar). The guide stays as long as
// its section is: it leaves only once you've left the whole section. A tip with leaveBelow
// (see guide.ts) leaves sooner on the way up: once the section's top is lower than that share
// of the screen.
function sectionOnScreen(tip: GuideTip) {
  const rect = document.getElementById(tip.section)?.getBoundingClientRect()
  if (!rect) return false
  // Phones: it leaves once the footer comes up, so it never covers the footer's text and links.
  const footer = document.querySelector('.footer')?.getBoundingClientRect()
  if (isPhone() && footer && footer.top < window.innerHeight - SECTION_MARGIN) return false
  const lowestTop = tip.leaveBelow ? window.innerHeight * tip.leaveBelow : window.innerHeight - SECTION_MARGIN
  return rect.bottom > navBottom() + SECTION_MARGIN && rect.top < lowestTop
}

interface Shown {
  tip: GuideTip
  spot: Placement
}

interface AvatarGuideProps {
  tips?: GuideTip[] // the page's stops (src/data/guide.ts)
  turns?: Turn[] // who comes out, taking turns: the home page's robot, the founder's page's avatar
  phoneMax?: number // on phones, how many times it may come out per visit
}

function AvatarGuide({ tips = guideTips, turns = ['robot'], phoneMax = PHONE_MAX_APPEARANCES }: AvatarGuideProps) {
  // Read by the scroll watcher below (set up once), so it always sees this page's settings.
  const settings = useRef({ tips, turns, phoneMax })
  // Leaving the page ends the visit: the tips can show again next time (see "seen"), and the next
  // page starts with its first guide.
  useEffect(
    () => () => {
      seen.clear()
      appearances = 0
      turn = 0
      scrolledDown = false
    },
    [],
  )

  const [shown, setShown] = useState<Shown | null>(null)
  const [phase, setPhase] = useState<Phase>('in')
  const [typed, setTyped] = useState(0)
  // True while its spot is scrolled off screen (the reading time waits).
  const [away, setAway] = useState(false)
  // True when it's leaving while the page is scrolling: it fades out quickly instead of sinking.
  const [quick, setQuick] = useState(false)
  // Phones (no hover): true once the guide was tapped, which shows its ×.
  const [revealed, setRevealed] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  // True when it leaves before it was read (scrolled away, or the screen was resized): then the
  // section isn't counted as shown, and it comes out again there.
  const unreadRef = useRef(false)
  const shownRef = useRef<Shown | null>(null)
  const phaseRef = useRef<Phase>('in')
  const awayRef = useRef(false)
  // Where it goes next when it moves to another post in the same section (you scrolled on, but
  // you're still in that section): it sinks, then rises there and carries on with its sentence.
  const moveRef = useRef<Placement | null>(null)
  const off = useGuideOff()

  useEffect(() => {
    phaseRef.current = phase
    shownRef.current = shown
    awayRef.current = away
  }, [phase, shown, away])

  // Turned off (closed with its × twice): if it's still out, it leaves now.
  useEffect(() => {
    if (off && shownRef.current && phaseRef.current !== 'out') {
      moveRef.current = null
      setPhase('out')
    }
  }, [off])

  // 1. Watch the scroll and pick the section to talk about.
  useEffect(() => {
    // The free spots of each section, measured once in a while (it's the costly part).
    const places = new Map<string, { at: number; width: number; spots: Placement[] }>()
    let candidate: { section: string; since: number } | null = null
    let frame = 0
    let recheck = 0
    let scrolledAt = 0

    function spotsFor(tip: GuideTip, section: HTMLElement) {
      const now = Date.now()
      // Measured per section and per speaker (the two sentences have different lengths).
      const key = `${tip.section}:${tip.by}`
      const known = places.get(key)
      if (known && now - known.at < PLACES_TTL && known.width === window.innerWidth) return known.spots
      const spots = findPlacements(section, tip)
      places.set(key, { at: now, width: window.innerWidth, spots })
      return spots
    }

    function later(ms: number) {
      window.clearTimeout(recheck)
      recheck = window.setTimeout(check, ms)
    }

    function check() {
      frame = 0
      const now = Date.now()

      const nav = navBottom()

      // It's out, its post has scrolled away, but you're still in the same section (a long one
      // like Projects): once the page rests, it moves to a post of that section that's on screen.
      const current = shownRef.current
      // Phones: once its spot has scrolled away it simply leaves (counted as shown), instead of
      // following you down the section, where it ended up over the content.
      if (current && awayRef.current && phaseRef.current !== 'out' && !moveRef.current && isPhone()) {
        unreadRef.current = false
        setPhase('out')
        return
      }
      if (current && awayRef.current && phaseRef.current !== 'out' && !moveRef.current) {
        const section = document.getElementById(current.tip.section)
        if (section && sectionOnScreen(current.tip)) {
          const rest = SETTLE_MS - (now - scrolledAt)
          if (rest > 0) return later(rest + 20)
          places.delete(`${current.tip.section}:${current.tip.by}`) // measured afresh: the posts may have moved since
          // No post with room on screen: the screen's corner.
          const spot =
            spotsFor(current.tip, section).find((s) => fitsOnScreen(s, nav, LOWEST)) ??
            (deepIn(section) ? dockSpot(section) : undefined)
          if (spot) {
            moveRef.current = spot
            seen.set(current.tip.section, { anchor: spot.anchor, at: now })
            setPhase('out')
            return
          }
          return
        }
      }
      // One at a time: while it's out, no other section comes (it leaves once you've left its
      // section, see step 2, and the next one comes right after).
      if (current) return
      // Turned off: closed with its × twice (guideStore.ts).
      if (isGuideOff()) {
        candidate = null
        return
      }

      // Phones: once it has come out PHONE_MAX_APPEARANCES times, that's it for this visit.
      const { tips, turns, phoneMax } = settings.current
      if (isPhone() && appearances >= phoneMax) {
        candidate = null
        return
      }

      for (const plain of tips) {
        if (plain.desktopOnly && isPhone()) continue
        if (plain.afterScroll && !scrolledDown) continue
        const tip = said(plain, turns[turn % turns.length])
        if (seen.has(tip.section) || !sectionOnScreen(tip)) continue
        const section = document.getElementById(tip.section)
        if (!section) continue
        // Quick test first: is this section around the reading area at all?
        const rect = section.getBoundingClientRect()
        if (rect.top > window.innerHeight * LOWEST || rect.bottom < nav + 100) continue
        // Not while the page is scrolling: finding a spot measures the whole section, which cost a
        // frame or more on a phone, and it only comes out once the page rests anyway. The time the
        // section has been in view counts from now all the same.
        const rest = SETTLE_MS - (now - scrolledAt)
        if (rest > 0) {
          if (candidate?.section !== tip.section) candidate = { section: tip.section, since: now }
          return later(rest + 20)
        }
        // A post with room next to it on screen, or, when you've scrolled into the middle of the
        // section (past its title), the screen's corner.
        const spot =
          spotsFor(tip, section).find((s) => fitsOnScreen(s, nav, LOWEST)) ??
          (deepIn(section) ? dockSpot(section) : undefined)
        if (!spot) continue

        // The section has to stay in view a moment (DWELL_MS), and the page has to rest (SETTLE_MS),
        // so it doesn't pop in and out while you fly by. Both are counted at the same time.
        if (candidate?.section !== tip.section) candidate = { section: tip.section, since: now }
        const wait = Math.max(DWELL_MS - (now - candidate.since), SETTLE_MS - (now - scrolledAt))
        if (wait > 0) return later(wait + 20)

        candidate = null
        seen.set(tip.section, { anchor: spot.anchor, at: now })
        unreadRef.current = false
        turn = (turn + 1) % settings.current.turns.length
        appearances += 1
        setShown({ tip, spot })
        setQuick(false)
        setPhase('in')
        setTyped(0)
        setAway(false)
        setRevealed(false)
        return
      }
      candidate = null
    }

    function onScroll() {
      scrolledAt = Date.now()
      lastScrollAt = scrolledAt
      // Scrolled down a little since the page opened: tips with afterScroll may come out now.
      if (window.scrollY > AFTER_SCROLL_PX) scrolledDown = true
      if (!frame) frame = requestAnimationFrame(check)
    }

    function recheckSoon() {
      if (!frame) frame = requestAnimationFrame(check)
    }

    // Phones change the screen's height while you scroll (the address bar slides in and out):
    // that's not a new layout, so only a change of width counts.
    let lastWidth = window.innerWidth
    function onResize() {
      if (window.innerWidth === lastWidth) return recheckSoon()
      lastWidth = window.innerWidth
      places.clear()
      // Its spot was measured for the old size: let it go, a new one is found after.
      if (shownRef.current && phaseRef.current !== 'out') {
        unreadRef.current = true
        setPhase('out')
      }
      recheckSoon()
    }

    // A tip is over (step 4): the next section's can come out straight away.
    function onDone() {
      recheckSoon()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('avatar-guide:done', onDone)
    window.addEventListener('avatar-guide:away', recheckSoon)
    // A section may already be on screen when the page opens (e.g. a link to /#projects).
    recheckSoon()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('avatar-guide:done', onDone)
      window.removeEventListener('avatar-guide:away', recheckSoon)
      cancelAnimationFrame(frame)
      window.clearTimeout(recheck)
    }
  }, [])

  // 2. While it's out, keep it on its spot. It's placed in page coordinates (position: absolute on
  //    <body>), so the browser scrolls it together with the page: no lag, no shaking while
  //    scrolling. This loop only moves it if the layout itself shifts (images load…), and only by
  //    whole pixels. The spot comes from the layout (edgeOf), so it doesn't move when the post
  //    under the mouse lifts on hover.
  //    When almost all of the avatar is off screen (under the navbar, or below the bottom), it's
  //    "away": step 1 moves it to a post of the section that's on screen. It leaves only when
  //    its whole section is off screen (for LEAVE_MS).
  //    It looks again only when something can have changed: the page scrolled, the window or the
  //    page's height changed, and a few times a second for the rest (a picture loading, the time
  //    it waits before leaving). Looking on every frame measured the page 60 to 120 times a second
  //    for as long as it was out, which kept the page busy even while nobody scrolled.
  useEffect(() => {
    if (!shown) return
    const { spot, tip } = shown
    let frame = 0
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(follow)
    }
    let awaySince = 0 // 0 while it's on screen
    let leftSince = 0 // 0 while its section is on screen
    let placed: { x: number; y: number } | null = null
    function follow() {
      frame = 0
      const root = rootRef.current
      if (root && spot.dock) {
        // In the screen's corner: fixed there by the CSS, just above the phone's tab bar when it
        // shows. It's never "away"; it only leaves with its section (below).
        const tabbar = document.querySelector('.tabbar--visible')?.getBoundingClientRect()
        const lift = tabbar && tabbar.height ? Math.max(0, window.innerHeight - tabbar.top) : 0
        root.style.setProperty('--dock-bottom', `${Math.round(lift)}px`)
      } else if (root) {
        const edge = edgeOf(spot)
        const x = Math.round(edge.x + spot.dx)
        const y = Math.round(edge.y - spot.rise)
        // Sub-pixel noise from scrolling is ignored, so it never twitches.
        if (!placed || Math.abs(placed.x - x) > 1 || Math.abs(placed.y - y) > 1) {
          placed = { x, y }
          root.style.setProperty('--x', `${x}px`)
          root.style.setProperty('--y', `${y}px`)
        }
        // Away only once it's almost all hidden (less than a quarter of it showing), so a small
        // scroll back up or down doesn't send it away.
        const bottom = edge.y - window.scrollY
        const top = bottom - spot.rise
        const peek = spot.rise * 0.25
        const offScreen = bottom < navBottom() + peek || top > window.innerHeight - peek
        const now = Date.now()
        if (offScreen && !awaySince) {
          awaySince = now
          awayRef.current = true
          setAway(true)
          // Look again now for a post on screen to move to (the scroll that got it here may
          // already have been checked).
          window.dispatchEvent(new Event('avatar-guide:away'))
        } else if (!offScreen && awaySince) {
          awaySince = 0
          setAway(false)
        }
      }
      if (root) {
        // It leaves only once you've left its whole section.
        const now = Date.now()
        if (sectionOnScreen(tip)) leftSince = 0
        else if (!leftSince) leftSince = now
        else if (now - leftSince > LEAVE_MS && phaseRef.current !== 'out') {
          moveRef.current = null
          unreadRef.current = false
          setQuick(scrolling())
          setPhase('out')
        }
      }
      // In the corner it rides on the phone's tab bar, which slides in and out: every frame then.
      if (spot.dock) schedule()
    }
    follow()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const resized = new ResizeObserver(schedule)
    resized.observe(document.body)
    const beat = window.setInterval(schedule, 100)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resized.disconnect()
      window.clearInterval(beat)
    }
  }, [shown])

  // 3. Rise → type the sentence → wait while it's read → sink.
  useEffect(() => {
    if (!shown) return
    const { text } = shown.tip
    let timer = 0
    if (phase === 'in') {
      timer = window.setTimeout(() => setPhase('talk'), reducedMotion() ? 0 : RISE_MS)
    } else if (phase === 'talk' && typed < text.length) {
      // People who turn off animations get the whole sentence at once.
      timer = window.setTimeout(() => setTyped(reducedMotion() ? text.length : typed + 1), TYPE_MS)
    } else if (phase === 'talk' && !away && isPhone()) {
      // Phones, once read: it sinks away by itself (the reading time waits while it's scrolled off
      // screen). It doesn't come back in this section until you've left it and come back later.
      // Tapped (its × showing): it waits a bit longer, so there's time to hit the ×.
      const read = revealed
        ? PHONE_REVEALED_MS
        : Math.max(PHONE_MIN_READ_MS, PHONE_TOTAL_MS - text.length * TYPE_MS)
      timer = window.setTimeout(() => setPhase('out'), read)
    } else if (phase === 'out') {
      // 4. Gone: free the spot for the next section. Not read? Let it come out there again.
      timer = window.setTimeout(
        () => {
          // Moving to another post of the same section: it rises there and goes on with the
          // sentence where it was (no new typing from the start).
          const next = moveRef.current
          if (next) {
            moveRef.current = null
            unreadRef.current = false
            setShown({ tip: shown.tip, spot: next })
            setQuick(false)
            setPhase('in')
            setAway(false)
            return
          }
          // Left before it finished: that tip may come again, and it doesn't count on phones.
          if (unreadRef.current) {
            seen.delete(shown.tip.section)
            appearances = Math.max(0, appearances - 1)
          }
          setShown(null)
          window.dispatchEvent(new Event('avatar-guide:done'))
        },
        reducedMotion() || quick ? QUICK_MS : SINK_MS,
      )
    }
    return () => window.clearTimeout(timer)
  }, [shown, phase, typed, away, quick, revealed])

  if (!shown) return null

  const { tip, spot } = shown
  const talking = phase === 'talk'

  // Sent away: gone for this visit to the section (no move to another post, and counted as
  // shown), until you leave the section and come back.
  function hide() {
    moveRef.current = null
    unreadRef.current = false
    setPhase('out')
  }

  // Phones (no hover): a tap on the guide or its bubble shows its × (like hovering does with a
  // mouse); a second tap sends it away.
  function tapGuide() {
    if (canHover()) return
    if (revealed) hide()
    else setRevealed(true)
  }

  return createPortal(
    // A layer as wide as the screen that cuts off whatever sticks out past its right edge. Without
    // it, the guide's picture box (wider than the avatar, for the waving hand) could reach past the
    // screen's edge near the right, which made the page wider than the screen: phones then zoomed
    // the whole page out to fit, and the bottom tab bar looked shrunk until the guide left.
    <div className="avatar-guide-layer">
      <div
        ref={rootRef}
        className="avatar-guide"
        data-phase={phase}
        data-dock={spot.dock ? '' : undefined}
        data-quick={quick ? '' : undefined}
        data-revealed={revealed ? '' : undefined}
        style={{ height: spot.rise }}
      >
        {/* Read out once, in full, by screen readers (the letter-by-letter text is hidden from them). */}
        <span className="sr-only" aria-live="polite">
          {talking ? tip.text : ''}
        </span>

        <div
          className="avatar-guide__bubble"
          data-side={spot.side}
          style={{ maxWidth: spot.bubbleWidth }}
          onClick={tapGuide}
        >
          {/* Closes it for this section; twice, and it's off until a reload (guideStore.ts). */}
          <button
            type="button"
            className="avatar-guide__close"
            aria-label="Close the guide"
            title="Close"
            tabIndex={talking ? 0 : -1}
            onClick={(event) => {
              event.stopPropagation() // not a tap on the bubble
              hide()
              guideClosed()
            }}
          >
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <p aria-hidden="true">
            {tip.text.slice(0, typed)}
            {/* A blinking cursor while it types. It takes no space, so the bubble's size doesn't change. */}
            {typed < tip.text.length && <span className="avatar-guide__caret" />}
            {/* The rest is there but invisible, so the bubble has its full size from the start. */}
            <span className="avatar-guide__rest">{tip.text.slice(typed)}</span>
          </p>
        </div>

        {/* Only the bottom of this box cuts the picture: that's the edge it rises from. */}
        <div className="avatar-guide__peek">
          <button
            type="button"
            className="avatar-guide__body"
            aria-label="Hide the guide"
            tabIndex={talking ? 0 : -1}
            // Mouse: a click sends it away. Phones: the first tap shows the ×, like a tap on the bubble.
            onClick={() => (canHover() ? hide() : tapGuide())}
          >
            {tip.by === 'robot' ? (
              <RobotSprite className="avatar-guide__robot" />
            ) : (
              <img src={asset(POSE_SRC[tip.pose ?? 'wave'])} alt="" draggable={false} />
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default AvatarGuide
