// The Studio page (/studio, "Studio" in the navbar): what Axihex is, told as a story, opportunity
// first. The home page's and the navbar's "Inside Axihex" lead here.
//   1. The right time. The right idea. Built right.: what Axihex does
//   2. How we think, in the same opening section under the title: when, what and how (opportunity,
//      product, engineering), each with its question, points and its part of the title
//   2b. The three things Axihex makes, our own products first; then where those products live
//       (with our name, or with its own), right after them
//   3. What we build: the five skills, and the axihex.build(…) line typing what we build
//   3b. How Axihex works: the Axihex engine (what goes in, what comes out), which turns into the five
//       pillars as you scroll (StudioEngine.tsx); then "Inside Axihex", the five pillars' honeycomb
//       (About.tsx)
//   4. Have an idea? The philosophy, the invitation, and what "independent" means
// The order: what we make, then what we build, then how we work, then why, then the invitation.
// Text: src/data/identity.ts. Writing rule: plain words, no slogans, nothing presented as launched
// before it is.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import SectionTitle from '../../components/SectionTitle.tsx'
import GradientText from '../../components/GradientText.tsx'
import AxihexMark from '../../components/AxihexMark.tsx'
import Icon from '../../components/Icon.tsx'
import { buildPhrases, channels, offerings, philosophy, studioLead, thinking } from '../../data/identity.ts'
import { STUDIO_DESCRIPTION, STUDIO_TITLE } from '../../data/seo.ts'
import { useDocumentTitle } from '../../utils/useDocumentTitle.ts'
import Capabilities from './Capabilities.tsx'
import StudioEngine from './StudioEngine.tsx'
import About from '../about/About.tsx'
import BackLink from '../../components/BackLink.tsx'
import ScrollUpBack from '../../components/ScrollUpBack.tsx'
import { useBack } from '../../utils/pageHistory.ts'
import { hasProducts } from '../products/shownProducts.ts'
import { longestOf, useTypingLoop } from './typing.ts'

function StudioPage() {
  useDocumentTitle(STUDIO_TITLE, { description: STUDIO_DESCRIPTION })
  // The way back to the page you came from (the home page if there's none).
  const back = useBack('/studio', '/')
  // The axihex.build(…) line under What we build.
  const typed = useTypingLoop(buildPhrases)

  // The sum under the lenses: it plays once, as it comes into view (global.css, .lens-sum--on).
  const sumRef = useRef<HTMLDivElement>(null)
  const [sumOn, setSumOn] = useState(false)
  useEffect(() => {
    const sum = sumRef.current
    if (!sum) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSumOn(true)
        observer.disconnect()
      },
      { threshold: 0.6 },
    )
    observer.observe(sum)
    return () => observer.disconnect()
  }, [])

  // Open at the top, not where the previous page was scrolled to.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])

  // A link to a part of this page (/studio#pillars, #approach…): go there, now or once it's clicked
  // while already on the page ("key" changes on every click, even to the same address).
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    target?.scrollIntoView({ behavior: 'smooth' })
  }, [hash, key])

  return (
    <div className="page-enter studio-page">
      {/* 1. What Axihex does, opportunity first */}
      <section id="identity" className="section identity">
        <BackLink back={back} className="hero__back" />
        <p className="eyebrow">The studio</p>
        <h1 className="identity__title">
          {/* Wide screens: the two conditions on one line, the result under them. Phones: one
              sentence per line, the two conditions smaller and quieter, "Built right." big
              (global.css, .identity__setup), so it reads as setup, then payoff. */}
          <span className="identity__setup">The right time.</span>{' '}
          <span className="identity__setup">The right idea.</span>
          <br />
          <GradientText text="Built right." />
        </h1>
        <p className="identity__lead">{studioLead}</p>

        {/* 2. How we think, part of the opening (one piece under the title): when, what and how,
            each with its question, its points, and at its foot its part of the title. Then the
            note for clients. "approach": where links to how we think land. */}
        <div id="approach" className="approach">
        <ul className={sumOn ? 'lenses lenses--summed' : 'lenses'}>
          {thinking.lenses.map((lens) => (
            <li key={lens.title} className="lens" style={{ '--k': thinking.lenses.indexOf(lens) } as React.CSSProperties}>
              <span className="trait__icon" aria-hidden="true">
                <Icon name={lens.icon} size={20} />
              </span>
              <span className="lens__tag">{lens.title}</span>
              <strong>{lens.word}</strong>
              <span className="lens__line">{lens.line}</span>
              <ul>
                {lens.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
              {/* Its part of "The right time. The right idea. Built right." */}
              <p className="lens__motto">{lens.motto}</p>
            </li>
          ))}
        </ul>
        {/* The sum: the three mottos at the cards' feet are the page's title. A thin line drops
            from each card (wide screens), the three join into one, and the title builds under
            them, part by part, each with its question word (when, what, how) under it; each
            card's motto lights as its line leaves it. Plays once, as it comes into view. */}
        <div
          ref={sumRef}
          className={sumOn ? 'lens-sum lens-sum--on' : 'lens-sum'}
          aria-label={`Together: ${thinking.lenses.map((lens) => lens.motto).join(' ')}`}
        >
          <div className="lens-sum__wires" aria-hidden="true">
            {thinking.lenses.map((lens, k) => (
              <i key={lens.title} style={{ '--k': k } as React.CSSProperties} />
            ))}
          </div>
          <span className="lens-sum__stem" aria-hidden="true" />
          <p className="lens-sum__title" aria-hidden="true">
            {thinking.lenses.map((lens, k) => (
              <span
                key={lens.title}
                className={k === thinking.lenses.length - 1 ? 'lens-sum__part lens-sum__part--last' : 'lens-sum__part'}
                style={{ '--k': k } as React.CSSProperties}
              >
                <span className="lens-sum__words">{lens.motto}</span>
                <small>{lens.word}</small>
              </span>
            ))}
          </p>
        </div>
        {/* Clients and founders: we help plan their idea with the same product thinking. */}
        <p className="thinking-client">
          <strong>For your idea:</strong> {thinking.clients}
        </p>
        </div>
      </section>

      {/* 2b. The three things you'll find from Axihex: our own products first. */}
      <section className="section offerings-section" aria-label="What you'll find from Axihex">
        <ul className="trait-grid trait-grid--3 offerings">
          {offerings.map((offering) => (
            <li key={offering.title} className="trait">
              <span className="trait__icon" aria-hidden="true">
                <Icon name={offering.icon} size={20} />
              </span>
              <strong>{offering.title}</strong>
              <span>{offering.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2b'. Where Axihex Originals live, right after them: with our name, or with its own. */}
      <section className="section brand-section" aria-label="Where Axihex Originals live">
        <div className="channels" id="brand">
          <div className="channels__text">
            <h3>With our name, or with its own.</h3>
            <p>
              Some of our own tools and digital experiences live right here on axihex.com. Others have their own name
              and website. Wherever you find an Axihex Original, look for this mark.
            </p>
            <span className="built-by built-by--feature">
              <AxihexMark className="built-by__mark" /> Built by <span className="built-by__name">Axihex</span>
            </span>
          </div>
          <ul className="channels__list">
            {channels.map((channel) => (
              <li key={channel.title}>
                <Icon name={channel.icon} size={18} />
                <span>
                  <strong>{channel.title}</strong>
                  {channel.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. What we build: the five skills, and the axihex.build(…) line. */}
      <section id="capabilities" className="section">
        {/* "build" said once: in the label (the Build pillar's place), not again in the title. */}
        <SectionTitle label="What we build" title="Focused in engineering." accent="Flexible in what we make." />
        <Capabilities hideTitle />
        {/* A line of "code" that keeps typing what Axihex builds, as the value it brings. Screen
            readers get the list once. */}
        <p className="hero__code build-code" aria-label={`Axihex builds ${buildPhrases.join(', ')}`}>
          <span className="hero__code-ghost" aria-hidden="true">
            &gt; axihex.build('{longestOf(buildPhrases)}')
          </span>
          <span aria-hidden="true">
            <span className="hero__code-prompt">&gt;</span> axihex.build(<span className="hero__code-string">'{typed}</span>
            <span className="hero__code-caret" />
            <span className="hero__code-string">'</span>)
          </span>
        </p>
      </section>

      {/* 3b. How Axihex works: in, through the studio, out; it turns into the five pillars, and
          the honeycomb opens right after ("Inside Axihex"). */}
      <StudioEngine />
      <About />

      {/* 4. The invitation: the philosophy, then the page's question, turned to the visitor. */}
      <section id="studio-contact" className="section studio-cta">
        <blockquote className="philosophy">
          <p>{philosophy}</p>
          <footer>Axihex philosophy</footer>
        </blockquote>
        <h2 className="studio-cta__title">
          Have an idea? <GradientText text="Now’s the time." />
        </h2>
        <div className="hero-actions studio-cta__actions">
          <Link to="/#contact" state={{ topic: 'project' }} className="button">
            Start a project <span aria-hidden="true">→</span>
          </Link>
          {/* Once Axihex has products to show, they're the other way in. */}
          {hasProducts ? (
            <Link to="/#products" className="button button-outline">
              See our products
            </Link>
          ) : (
            <Link to="/#contact" state={{ topic: 'collab' }} className="button button-outline">
              Collaborate
            </Link>
          )}
          <Link to="/background" className="forward-link">
            Meet the founder <span aria-hidden="true">→</span>
          </Link>
        </div>
        {/* The end of the page: the way back, like the link at the top (same look as the founder page's). */}
        <BackLink back={back} className="founder-back" />
      </section>

      {/* Phones, in the middle of the page: the same way back, under the thumb when you scroll up. */}
      <ScrollUpBack label={back.label} onClick={() => back.go()} />
    </div>
  )
}

export default StudioPage
