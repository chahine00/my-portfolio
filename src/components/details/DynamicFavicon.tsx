// The tab's icon follows you down the home page: the Axihex hexagon lights up edge by edge, in the
// site's cyan, as you reach each section, closing the shape at Contact. A small sign of where you
// are when the tab sits among others. Other pages keep the plain icon. Browsers that don't take
// SVG icons (Safari) keep the PNG one.

import { useEffect } from 'react'
import { useLocation } from 'react-router'

const PLAIN = '/favicon.svg?v=2'
const HEX = 'M32 6 54.5 19v26L32 58 9.5 45V19Z'

function icon(lit: number) {
  const edges = lit > 0 ? `<path d='${HEX}' pathLength='6' fill='none' stroke='%2313b9d8' stroke-width='8' stroke-linejoin='round' stroke-linecap='round' stroke-dasharray='${lit} 6'/>` : ''
  return (
    "data:image/svg+xml," +
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path d='${HEX}' fill='none' stroke='%237178f6' stroke-width='8' stroke-linejoin='round'/>${edges}<circle cx='32' cy='32' r='8.5' fill='%2313b9d8'/></svg>`
  )
}

function DynamicFavicon() {
  const { pathname } = useLocation()

  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]')
    if (!link) return
    const set = (href: string) => {
      if (link.getAttribute('href') !== href) link.setAttribute('href', href)
    }
    if (pathname !== '/') {
      set(PLAIN)
      return
    }

    // The sections, in page order; the one crossing the middle of the screen is "here".
    let sections: HTMLElement[] = []
    let current = -1
    const show = (index: number) => {
      if (index === current) return
      current = index
      const lit = index <= 0 ? 0 : Math.round((index / Math.max(sections.length - 1, 1)) * 6)
      set(lit === 0 ? PLAIN : icon(lit))
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) show(sections.indexOf(entry.target as HTMLElement))
      },
      { rootMargin: '-45% 0px -54% 0px' },
    )
    // The home page's sections appear as it loads: list them again shortly after.
    const watch = () => {
      observer.disconnect()
      sections = [...document.querySelectorAll<HTMLElement>('main section[id]')]
      for (const section of sections) observer.observe(section)
    }
    watch()
    const again = window.setTimeout(watch, 1500)
    return () => {
      window.clearTimeout(again)
      observer.disconnect()
      set(PLAIN)
    }
  }, [pathname])

  return null
}

export default DynamicFavicon
