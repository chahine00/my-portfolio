// Getting ready for what comes next, once the first page has opened: what the other pages need is
// fetched in the background while the visitor looks around, so opening one later starts at once.
// Without it, the first visit to a page waited for its code to download (about a third of a
// second, more on a phone) before it could even start, while the page-change animation played.
// - The code of every page and of the extras (the founder page's robot and night desk, the guide,
//   the footer's robot): a few dozen kilobytes in all. Fetched and readied one at a time, each in a
//   quiet moment, so the opening page's own animations keep the phone to themselves.
// - The Studio hexagon's name font (a few letters of Unbounded), so it doesn't switch fonts there.
// - The founder's photo (the Founder page opens on it). Not with data saver on: only the code then.
// Started after the first page has opened (afterOpening), never during it.

import { afterOpening } from './useAfterOpening.ts'
import { asset } from './asset.ts'
import { profile } from '../data/profile.ts'

type Navigator_ = Navigator & { connection?: { saveData?: boolean } }

// The same imports as the pages' own (App.tsx, Hero.tsx, HomePage.tsx, Footer.tsx), so they share
// the same files: most likely first.
const LATER = [
  () => import('../features/studio/StudioPage.tsx'),
  () => import('../features/background/BackgroundPage.tsx'),
  () => import('../features/updates/UpdatesPage.tsx'),
  () => import('../features/updates/UpdatePost.tsx'),
  () => import('../features/projects/ProjectPage.tsx'),
  () => import('../features/home/RobotLab.tsx'),
  () => import('../components/HeroRobot.tsx'),
  () => import('../components/AvatarGuide.tsx'),
  () => import('../components/FooterRobot.tsx'),
  () => import('../features/products/ProductPage.tsx'),
  () => import('../features/not-found/NotFound.tsx'),
]

let started = false

export function warmUp() {
  if (started) return
  started = true
  const saveData = !!(navigator as Navigator_).connection?.saveData
  afterOpening(() => {
    const quiet = (run: () => void) =>
      typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 300)
    // One at a time, each in a quiet moment once the one before has arrived.
    const next = (index: number) => {
      if (index >= LATER.length) return
      quiet(() => {
        LATER[index]()
          .catch(() => {})
          .finally(() => next(index + 1))
      })
    }
    next(0)
    quiet(() => {
      document.fonts?.load("600 1em 'Unbounded'", 'Axihex').catch(() => {})
      if (saveData) return
      const photo = new Image()
      photo.decoding = 'async'
      photo.src = asset(profile.photo)
    })
  })
}
