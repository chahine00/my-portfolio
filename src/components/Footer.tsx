// The footer at the bottom of every page, kept quiet: one row on wide screens (the Axihex mark with
// what it is and where | the links), two short rows on phones. No social icons (they're in Contact).

import { lazy, Suspense, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import AxihexMark from './AxihexMark.tsx'
import { profile } from '../data/profile.ts'
import { useAfterOpening } from '../utils/useAfterOpening.ts'

// The footer's links: "to" is a page or a home page section.
const links = [
  { to: '/studio', label: 'Inside Axihex' },
  { to: '/#projects', label: 'Selected work' },
  { to: '/blog', label: 'Blog' },
  { to: '/background', label: 'Founder & CV' },
  { to: '/#contact', label: 'Contact' },
]

// The footer robot: the founder's page only, and its file is only loaded there.
const FooterRobot = lazy(() => import('./FooterRobot.tsx'))

function Footer() {
  const founder = useLocation().pathname.replace(/\/$/, '') === '/background'
  // Loaded once the page has opened, or as soon as the footer comes near (useAfterOpening.ts).
  const footerRef = useRef<HTMLElement>(null)
  const robotReady = useAfterOpening(footerRef)
  return (
    <footer className="footer" ref={footerRef}>
      {/* It patrols the footer's top line. */}
      {founder && robotReady && (
        <div className="footer__track">
          <Suspense fallback={null}>
            <FooterRobot />
          </Suspense>
        </div>
      )}
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/#home" className="footer__logo" state={{ replayWelcome: true }}>
            <AxihexMark className="footer__mark" /> {profile.brand}
          </Link>
          {/* What it is and where. */}
          <p>
            <span>Independent software studio</span>
            <span className="footer__dot"> · </span>
            <span>{profile.location}</span>
          </p>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          <ul>
            {links.map((item) => (
              <li key={item.label}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
