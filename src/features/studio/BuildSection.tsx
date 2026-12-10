// The home page's "What we build" (id="build"): the saucer (HeroMark.tsx: the anatomy of a
// product, its plates clickable) beside a schematic of the same three layers, top to bottom:
// Interface (Web, Mobile), Backend (Backend, AI integration), Infrastructure (Cloud). A spine runs
// down the left through a hexagon node per layer, and each capability says how it helps the
// customer (the headline) and what we build.
// The saucer follows the reading: as a layer comes to the middle of the screen it lights there
// (its plate spins), and pointing at a layer, clicking it, or picking a plate does the same. On
// wide screens the saucer stays in view beside the list (sticky). On tablets it sits
// above one box that stays put, and the layer picked (the switch or a plate) is shown inside it;
// on phones that box comes first, one fixed size, with the saucer and its buttons under it.
// Text: src/data/identity.ts.

import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import SectionTitle from '../../components/SectionTitle.tsx'
import Icon from '../../components/Icon.tsx'
import { appLayers, buildLead, capabilities, capabilitiesPrinciple } from '../../data/identity.ts'
import HeroMark from '../home/HeroMark.tsx'

const LABEL = 'What we do · How we help'

function BuildSection() {
  const [layer, setLayer] = useState(0)
  // Tapping the layer's card on phones and tablets (where it's one box showing the chosen layer):
  // the saucer spins that layer's plate and flashes its button (HeroMark.tsx, poke).
  const [poke, setPoke] = useState(0)
  // The card itself answers the tap too: a quick press (global.css, mission--pressed). Restarted on
  // each tap, even a quick second one.
  const [cardPressed, setCardPressed] = useState(false)
  const pressTimer = useRef(0)
  const pressCard = () => {
    window.clearTimeout(pressTimer.current)
    setCardPressed(false)
    requestAnimationFrame(() => {
      setCardPressed(true)
      pressTimer.current = window.setTimeout(() => setCardPressed(false), 450)
    })
  }
  useEffect(() => () => window.clearTimeout(pressTimer.current), [])

  // A short "you can click these" hint: when the section scrolls up into view (scrolling down,
  // not back up), a light sweeps once across each layer group and each layer button. It's reset
  // only when the section has left through the bottom, so the next scroll down shows it again.
  const sectionRef = useRef<HTMLElement>(null)
  const [hint, setHint] = useState(false)
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (entry.boundingClientRect.top > 0) setHint(true)
        } else if (entry.boundingClientRect.top > 0) {
          setHint(false)
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  // The small title's pill (see the render below), on wide screens only.
  const sentinelRef = useRef<HTMLSpanElement>(null)
  const layoutRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    let frame = 0
    // Shown between two moments: the sentence under the title has gone up under the navbar, and
    // the saucer and the layers haven't yet (so it's gone before the next section comes up).
    // Phones and tablets never show it (global.css hides it there too).
    const wide = window.matchMedia('(min-width: 861px)')
    const update = () => {
      frame = 0
      const sentinel = sentinelRef.current
      const layout = layoutRef.current
      if (!sentinel || !layout) return
      const navbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height')) || 64
      const on =
        wide.matches && sentinel.getBoundingClientRect().top < navbar && layout.getBoundingClientRect().bottom > navbar + 60
      setStuck((current) => (current === on ? current : on))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Scroll-spy: the layer nearest the reading line (a little above the middle of the screen)
  // lights, so scrolling through the list walks the saucer down its plates. Only while the section
  // is on screen, and only when the nearest layer changes.
  const groupsRef = useRef<(HTMLDivElement | null)[]>([])
  // Phones: the card's frame lights up each time its layer changes (global.css, data-flash). Two
  // values in turn, so each change starts the light again; set on the card itself, nothing re-renders.
  const missionRef = useRef<HTMLDivElement>(null)
  const firstLayer = useRef(true)
  useEffect(() => {
    if (firstLayer.current) {
      firstLayer.current = false
      return
    }
    const card = missionRef.current
    if (card) card.dataset.flash = card.dataset.flash === 'a' ? 'b' : 'a'
  }, [layer])
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const section = sectionRef.current
      if (!section) return
      const box = section.getBoundingClientRect()
      if (box.bottom < 0 || box.top > window.innerHeight) return
      // Narrower screens show one layer at a time in a single box: the switch picks it there.
      if (window.matchMedia('(max-width: 860px)').matches) return
      const line = window.innerHeight * 0.45
      let nearest = -1
      let best = Infinity
      groupsRef.current.forEach((group, i) => {
        if (!group) return
        const r = group.getBoundingClientRect()
        const distance = line < r.top ? r.top - line : line > r.bottom ? line - r.bottom : 0
        if (distance < best) {
          best = distance
          nearest = i
        }
      })
      if (nearest >= 0) setLayer((current) => (current === nearest ? current : nearest))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section ref={sectionRef} id="build" className={hint ? 'section build build--hint' : 'section build'}>
      <SectionTitle label={LABEL} title={capabilitiesPrinciple.title} accent={capabilitiesPrinciple.accent} />
      <p className="build__lead">{buildLead}</p>
      {/* Wide screens: once the title and its sentence have scrolled up under the navbar, the
          small title comes back as a pill just under it, and stays there while the rest of the
          section is read (it leaves with the section). The sentinel, right after the sentence,
          tells when. Takes no room in the page; a copy, so hidden from screen readers. */}
      <span ref={sentinelRef} className="build__sentinel" aria-hidden="true" />
      <div className="build__pin" aria-hidden="true">
        <p className={stuck ? 'eyebrow build__label build__label--on' : 'eyebrow build__label'}>{LABEL}</p>
      </div>
      <div ref={layoutRef} className="build__layout">
        <div className="build__drawing">
          <HeroMark layer={layer} onLayer={setLayer} poke={poke} />
        </div>
        <div ref={missionRef} className={cardPressed ? 'mission mission--pressed' : 'mission'}>
          {appLayers.map((appLayer, li) => (
            <div
              key={appLayer.name}
              ref={(node) => {
                groupsRef.current[li] = node
              }}
              className="mission__group"
              data-active={li === layer || undefined}
              // Pointing picks it with a mouse only: on a touch screen "enter" fires as soon as a
              // finger lands, so scrolling over the groups would keep picking them.
              onPointerEnter={(event: React.PointerEvent) => {
                if (event.pointerType === 'mouse') setLayer(li)
              }}
              // The whole group is a big target for the pointer; the heading is the real button.
              onClick={() => {
                if (li === layer && window.matchMedia('(max-width: 860px)').matches) {
                  setPoke((n) => n + 1)
                  pressCard()
                }
                else setLayer(li)
              }}
            >
              <button type="button" className="mission__head" aria-pressed={li === layer}>
                {/* The layer's node on the spine: a hexagon, like its plate. */}
                <span className="mission__node" aria-hidden="true">
                  0{li + 1}
                </span>
                <strong className="mission__name">{appLayer.name}</strong>
                <span className="mission__role">{appLayer.role}</span>
              </button>
              <ul className="mission__caps">
                {capabilities
                  .filter((capability) => capability.layer === li)
                  .map((capability) => (
                    <li key={capability.title} className="mission__cap">
                      <span className="mission__icon" aria-hidden="true">
                        <Icon name={capability.icon} size={18} />
                      </span>
                      <span className="mission__title">{capability.title}</span>
                      <strong className="mission__benefit">{capability.benefit}</strong>
                      <span className="mission__text">{capability.text}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default BuildSection
