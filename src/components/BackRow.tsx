// The top of a post or project page: "← Back to <the page you came from>" (BackLink.tsx) and, on
// the right, a second way back, to the whole list ("← Back to Blog", "← Back to Work"). It only
// shows when it goes somewhere else than the first: coming from the Blog list to a post, the first
// already is "Back to Blog", so it would be the same button twice.

import BackLink from './BackLink.tsx'
import type { Back } from '../utils/pageHistory.ts'

function BackRow({
  back,
  onBack,
  allLabel,
  onAll,
  showAll,
}: {
  back: Back
  onBack: () => void
  allLabel: string
  onAll: () => void
  showAll: boolean
}) {
  if (!showAll) return <BackLink back={back} onClick={onBack} />
  return (
    <div className="back-row">
      <BackLink back={back} onClick={onBack} />
      <button type="button" className="back-link back-button back-row__all" onClick={onAll}>
        <span aria-hidden="true">←</span> <span className="back-link__label">{allLabel}</span>
      </button>
    </div>
  )
}

export default BackRow
