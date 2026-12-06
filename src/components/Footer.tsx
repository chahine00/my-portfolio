// The footer at the bottom of every page: the Axihex mark with one line on what Axihex is, then three
// short columns (Explore: the site; Connect: the ways to reach us; Studio: where and what), then the
// copyright. Only links that exist: no Privacy or Terms pages yet, so none here.

import { lazy, Suspense, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import AxihexMark from './AxihexMark.tsx'
import { profile } from '../data/profile.ts'
import { contacts } from '../data/contact.ts'
import { useAfterOpening } from '../utils/useAfterOpening.ts'

// Explore: "to" is a page or a home page section. The founder's page closes the list: the Studio
// page introduces him, and recruiters look for it here.
const explore = [
  { to: '/#home', label: 'Home' },
  { to: '/studio', label: 'Studio' },
  { to: '/#expertise', label: 'Expertise' },
  { to: '/#projects', label: 'Work' },
  { to: '/blog', label: 'Insights' },
  { to: '/background', label: 'Founder' },
]

// Connect: the Contact section, then LinkedIn and GitHub (src/data/contact.ts).
// The year for the copyright, read once when the site loads.
const YEAR = new Date().getFullYear()

const social = contacts.filter((contact) => contact.icon === 'linkedin' || contact.icon === 'github')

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
          <p>An independent software studio building what comes next.</p>
        </div>

        <nav className="footer__cols" aria-label="Footer">
          <div className="footer__col">
            <h2>Explore</h2>
            <ul>
              {explore.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h2>Connect</h2>
            <ul>
              <li>
                <Link to="/#contact">Contact</Link>
              </li>
              {social.map((contact) => (
                <li key={contact.label}>
                  <a href={contact.href} target="_blank" rel="noopener noreferrer">
                    {contact.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__col">
            <h2>Studio</h2>
            <ul>
              <li>{profile.location}</li>
              <li>Independent software studio</li>
            </ul>
          </div>
        </nav>
      </div>
      <p className="footer__legal">© {YEAR} {profile.brand}</p>
    </footer>
  )
}

export default Footer
