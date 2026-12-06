// The one-page home: all the sections you scroll through, in order.

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import HomeHero from './HomeHero.tsx'
import SpaceJourney from './SpaceJourney.tsx'
import ProofStrip from './ProofStrip.tsx'
import Manifesto from './Manifesto.tsx'
import NowBuilding from './NowBuilding.tsx'
import HowWeThink from './HowWeThink.tsx'
import Products from '../products/Products.tsx'
import BuildSection from '../studio/BuildSection.tsx'
import Projects from '../projects/Projects.tsx'
import Contact from '../contact/Contact.tsx'
import { BACK_AT_TOP_EVENT, clearHash } from '../../utils/goToTop.ts'
import { forgetProjectLeft, projectJustLeft, scrollToProjectCard } from '../projects/projectReturn.ts'
import { useDocumentTitle } from '../../utils/useDocumentTitle.ts'
import { restoringTo } from '../../utils/pageHistory.ts'
import { useAfterOpening } from '../../utils/useAfterOpening.ts'

// The avatar guide (its tips appear after a while): its own small file, loaded after the page.
const AvatarGuide = lazy(() => import('../../components/AvatarGuide.tsx'))

// Sections that used to be on the home page, and where they are now. Old links (in the CV, on
// LinkedIn, in bookmarks) to /#experience and the like are sent there instead of the page's top.
const MOVED_SECTIONS: Record<string, string> = {
  '#about': '/studio',
  // The five pillars moved to the Studio page.
  '#studio': '/studio#pillars',
  // The Direction section left the home page (and the site): the Studio page has the rest.
  '#direction': '/studio',
  '#background': '/background',
  '#mindset': '/background#mindset',
  '#experience': '/background#experience',
  '#skills': '/background#skills',
  '#education': '/background#education',
  // The home page's new shape (Hero, Expertise, Work, the Axihex difference, the way we think,
  // Contact): "What we build" became Our expertise, "Working with us" became The way we think, and
  // the studio teaser and the blog's latest posts live on their own pages.
  '#build': '/#expertise',
  '#process': '/#thinking',
  '#inside': '/studio',
  '#blog': '/blog',
}

function HomePage() {
  // useLocation tells us the current URL. "hash" is the #part, e.g. '#skills'.
  // "key" changes on every navigation, so clicking the same link twice still scrolls.
  const { hash, key, state } = useLocation()
  // Set by the navbar's Home link: the welcome drawing plays once the page is at the top.
  const replayWelcome = (state as { replayWelcome?: boolean } | null)?.replayWelcome === true
  // Set by a project page's "All projects" links: the project whose card to come back to.
  const returnToProject = (state as { returnToProject?: string } | null)?.returnToProject
  // Set by links that open the Contact form with a topic chosen ("Build with us", "+ Your idea",
  // "Start a project"…): on phones they land on the "Send a message" box itself.
  const topic = (state as { topic?: string } | null)?.topic
  const navigationType = useNavigationType()
  const navigate = useNavigate()
  useDocumentTitle() // the site's usual title
  // The avatar guide waits until the page has opened (its tips only come after a while anyway).
  const guideReady = useAfterOpening()

  // An old link to a section that moved: go to its new place (replacing the old address).
  const moved = MOVED_SECTIONS[hash]
  useEffect(() => {
    if (moved) navigate(moved, { replace: true })
  }, [moved, navigate])

  // The phone's back gesture (or the browser's back button) from a project's page: open at that
  // project's card, like the page's "All projects" buttons do. Decided once, when the page opens.
  // Going back to an exact saved spot (App.tsx brings the page back to exactly where it was): the
  // page then does none of its own scrolling (project card, #section). Decided once, when it opens.
  const [restoring] = useState(() => restoringTo('/', navigationType === 'POP') !== undefined)
  const [backToCard] = useState(() => (navigationType === 'POP' && !restoring ? projectJustLeft() : null))
  const skipFirstScroll = useRef(restoring)
  // Set once it has scrolled there: the #section scroll below then leaves the page where it is.
  const atCard = useRef(false)
  useLayoutEffect(() => {
    forgetProjectLeft()
    if (backToCard && scrollToProjectCard(backToCard)) atCard.current = true
  }, [backToCard])

  // When the URL has a #section (for example coming back from /blog to /#skills),
  // scroll to that section once the page is on screen.
  // "#home" (your name in the navbar) always goes to the very top of the page, so the whole hero
  // shows below the menu. (Scrolling to the hero itself would hide its top under the taller
  // phone navbar.)
  useEffect(() => {
    // Just brought back to a project's card (above): stay there.
    if (atCard.current) {
      atCard.current = false
      return
    }
    if (moved) return // on its way to the section's new place (above)
    if (skipFirstScroll.current) {
      // Being brought back to the exact spot you left (App.tsx): no #section jump on top of it.
      skipFirstScroll.current = false
      if (hash) clearHash()
      return
    }
    if (hash === '#home') {
      window.scrollTo(0, 0)
      if (replayWelcome) window.dispatchEvent(new Event(BACK_AT_TOP_EVENT))
    } else if (hash) {
      // Back from a project's page: straight to that project's card (no glide past the sections
      // above), so you carry on from the project you were looking at.
      if (!returnToProject || !scrollToProjectCard(returnToProject)) {
        // On a phone the contact boxes come first and the form is far below the section's title,
        // so a link that's there to write a message goes straight to the form's box.
        const toForm = hash === '#contact' && topic && window.matchMedia('(max-width: 720px)').matches
        const target = toForm ? document.querySelector('.contact-panel') : document.getElementById(hash.slice(1))
        target?.scrollIntoView()
      }
    }
    // The section is on screen: take the "#section" out of the address (axihex.com/, not /#contact).
    if (hash) clearHash()
  }, [hash, key, replayWelcome, returnToProject, moved, topic])

  return (
    <>
      {/* Hero (the Axihex Canvas), whose structure separates to reveal the rest → proof → our
          products → our expertise → now building → selected work → the Axihex difference → the way
          we think → contact. Three messages carry it: what we believe (the hero), what we do (our
          expertise), why we're different (the Axihex difference); everything else supports them.
          The founder, the studio's story and the full process live on the Studio and founder pages;
          the writing on the blog (Insights in the menu). */}
      {/* The background travels with the scroll: nebula, planet, stars, then calm (SpaceJourney.tsx). */}
      <SpaceJourney />
      <HomeHero />
      {/* Where the work has shipped, and where the studio is: on the first scroll. */}
      <ProofStrip />
      {/* Axihex's own products, the main highlight once there are some. Not shown at all until
          there's a published product (src/data/products.ts). */}
      <Products />
      {/* What we do and how it helps, in one section: the five capabilities beside the app's layers. */}
      <BuildSection />
      {/* Axihex Originals still being built (none: not there), then the work. */}
      <NowBuilding />
      <Projects />
      {/* Why Axihex: owners, not contractors. */}
      <Manifesto />
      {/* When? What? How? The philosophy and the way we work, leading to the Studio page. */}
      <HowWeThink />
      <Contact />
      {/* The tiny robot peeks out at a few sections to say what they are (see AvatarGuide.tsx). The
          founder's avatar appears on the founder's page only. */}
      {guideReady && (
        <Suspense fallback={null}>
          <AvatarGuide turns={['robot']} />
        </Suspense>
      )}
    </>
  )
}

export default HomePage
