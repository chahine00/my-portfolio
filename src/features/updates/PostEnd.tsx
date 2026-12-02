// The quiet end of a post: the Axihex mark draws itself as you reach it, then one related post.

import { Link } from 'react-router'
import { formatDate, readingTime, type Update } from '../../data/updates.ts'
import { useReveal } from '../../utils/useReveal.ts'

function PostEnd({ related }: { related?: Update }) {
  // Adds "is-visible" to the mark once it's on screen, which draws it (global.css, "The end of a post").
  const ref = useReveal<HTMLElement>('.post-end__mark')

  return (
    <aside className="post-end" ref={ref} aria-label="Related post">
      <svg className="post-end__mark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z" pathLength={1} />
        <circle cx="12" cy="12" r="2.6" />
      </svg>
      {related && (
        <p className="post-end__related">
          <span>Related</span>
          <Link to={`/blog/${related.slug}`}>{related.title}</Link>
          <small>
            {formatDate(related.date)} · {readingTime(related.content)} min read
          </small>
        </p>
      )}
    </aside>
  )
}

export default PostEnd
