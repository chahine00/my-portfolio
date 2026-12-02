// A section title inside a post, with a small link icon that copies the address of that section.

import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/Icon.tsx'

const COPIED_MS = 1800

function PostHeading({ id, text }: { id: string; text: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      // Some browsers block copying.
    }
  }

  return (
    <h2 className="post__subhead" id={id}>
      {text}
      <button type="button" className="post__anchor" onClick={copy} aria-label={`Copy the link to “${text}”`} title="Copy link">
        <Icon name="link" size={16} />
      </button>
      <span className="post__anchor-note" role="status">
        {copied ? 'Copied' : ''}
      </span>
    </h2>
  )
}

export default PostHeading
