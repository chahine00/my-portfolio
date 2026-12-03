// Shown when the address doesn't match any page (e.g. a typo in the URL). Its button always goes
// to the home page: people often land here from a broken outside link, with no useful page behind.
// The tiny robot looks for the page: it scans one way, turns, scans the other way. Clicking (or
// tapping) it makes it say something else.

import { useState } from 'react'
import { Link } from 'react-router'
import RobotSprite from '../../components/RobotSprite.tsx'
import Reconnect from './Reconnect.tsx'
import { useDocumentTitle } from '../../utils/useDocumentTitle.ts'

const LINES = [
  'I scanned everywhere. Not here.',
  'I even looked behind the footer.',
  'Maybe it was never built. Yet.',
  'Home is that way ↓. I know it well.',
]

function NotFound() {
  useDocumentTitle('Page not found', { noindex: true })
  const [line, setLine] = useState(0)

  return (
    <section className="section not-found">
      {/* key: each new sentence pops in again. */}
      <p key={line} className="not-found__says" role="status">
        {LINES[line]}
      </p>
      <button
        type="button"
        className="not-found__robot"
        data-robot="scan"
        aria-label="Tiny robot looking for the page. Click to hear what it says."
        onClick={() => setLine((current) => (current + 1) % LINES.length)}
      >
        <RobotSprite className="robot__sprite" />
      </button>
      <p className="not-found__code">404</p>
      <h1>Page not found</h1>
      <p>This page doesn't exist, or it moved.</p>
      <Reconnect />
      <Link to="/" className="button">
        Back to Home
      </Link>
    </section>
  )
}

export default NotFound
