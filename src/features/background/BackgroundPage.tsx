// The founder's page (/background, "Founder" in the navbar): the engineering experience behind Axihex,
// for clients who want to know who builds it, and for recruiters and companies. Secondary on purpose:
// the home page is about the studio, and its "Meet the founder" line leads here.
//   1. Personal introduction: the original hero ("Meet Ali Chahine", the avatar and its drawing)
//   2. Engineering mindset
//   3. Professional experience
//   4. Selected work: a short link to the projects on the home page (not the cards again)
//   5. Testimonials (only once real quotes are added, see src/data/founder.ts)
//   6. Technical expertise
//   7. Education & languages
//   8. Contact (the CV is in the hero)

import { lazy, Suspense, useLayoutEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { profile } from '../../data/profile.ts'
import { founderEmail } from '../../data/contact.ts'
import { BACKGROUND_DESCRIPTION, FOUNDER_TITLE } from '../../data/seo.ts'
import { useDocumentTitle } from '../../utils/useDocumentTitle.ts'
import { clearHash } from '../../utils/goToTop.ts'
import SectionTitle from '../../components/SectionTitle.tsx'
import Hero from '../home/Hero.tsx'
import { founderGuideTips } from '../../data/guide.ts'
import BackLink from '../../components/BackLink.tsx'
import ScrollUpBack from '../../components/ScrollUpBack.tsx'
import { useBack } from '../../utils/pageHistory.ts'
import { useAfterOpening } from '../../utils/useAfterOpening.ts'
import Mindset from './Mindset.tsx'
import Testimonials from './Testimonials.tsx'
import Experience from '../experience/Experience.tsx'
import Skills from '../skills/Skills.tsx'
import Education from '../education/Education.tsx'

// The avatar guide (its tips appear after a while): its own small file, loaded after the page.
const AvatarGuide = lazy(() => import('../../components/AvatarGuide.tsx'))

// After the work history: where to see that experience in practice. The project cards live on the
// home page (Selected Work), so this only links there instead of repeating them.
function SelectedWorkLink() {
  return (
    <section id="selected-work" className="section">
      <SectionTitle label="Selected Work" title="Experience in" accent="practice." />
      <p className="page-intro">What this experience looks like as finished work, each project credited to who it was built for.</p>
      <Link to="/#projects" className="button arrow-button">
        View selected projects <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

// The page's last step: a message. (The CV is in the hero, once.)
function FounderContact() {
  const back = useBack('/background', '/')
  return (
    <section id="founder-contact" className="section">
      <SectionTitle label="Contact" title="Let's" accent="talk." />
      <p className="page-intro">
        {profile.founderAvailability && `${profile.founderAvailability}, alongside ${profile.brand}. `}Hiring, or have a project
        for the studio? Send a message and I'll get back to you.
      </p>
      <div className="hero-actions">
        {/* The form opens with "A role for the founder" chosen (Contact.tsx). */}
        <Link to="/#contact" state={{ topic: 'role' }} className="button">
          Talk about a role
        </Link>
        {/* Visitors who came for the studio: the same form, with "New project" chosen. */}
        <Link to="/#contact" state={{ topic: 'project' }} className="button button-outline">
          Start a project
        </Link>
      </div>
      {/* Or straight to his own inbox. */}
      <p className="founder-email">
        Or email me directly at <a href={`mailto:${founderEmail}`}>{founderEmail}</a>
      </p>
      {/* The end of the page: the way back to the page you came from, like the link at the top. */}
      <BackLink back={back} className="founder-back" />
    </section>
  )
}

function BackgroundPage() {
  useDocumentTitle(FOUNDER_TITLE, { description: BACKGROUND_DESCRIPTION })
  // The avatar guide waits until the page has opened (its tips only come after a while anyway).
  const guideReady = useAfterOpening()
  // The way back to the page you came from (the home page if there's none).
  const back = useBack('/background', '/')

  // Open at the top (the hero), not where the previous page was scrolled to; or, with a #section
  // in the address (e.g. an old /#experience link sent here), at that section.
  // 'instant' skips the smooth scrolling set in global.css.
  const { hash } = useLocation()
  useLayoutEffect(() => {
    const section = hash ? document.getElementById(hash.slice(1)) : null
    if (section) section.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    clearHash() // a clean address: /background, not /background#experience
  }, [hash])

  return (
    <div className="page-enter">
      <Hero variant="founder" />
      <Mindset />
      <Experience />
      <SelectedWorkLink />
      <Testimonials />
      <Skills />
      <Education />
      <FounderContact />
      {/* Your avatar peeks out at each section, waving at one and standing at the next (see
          AvatarGuide.tsx). On phones it comes out up to 3 times, more than on the home page. */}
      {guideReady && (
        <Suspense fallback={null}>
          <AvatarGuide tips={founderGuideTips} turns={['wave', 'stand']} phoneMax={3} />
        </Suspense>
      )}
      {/* Phones, in the middle of the page: the same way back, under the thumb when you scroll up. */}
      <ScrollUpBack label={back.label} onClick={() => back.go()} />
    </div>
  )
}

export default BackgroundPage
