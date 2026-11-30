// Turns a path to a file in /public (like '/avatar.webp') into a path that works wherever
// the site is hosted. It now lives at the root of axihex.com (BASE_URL is '/'), but if it ever
// moves into a sub-folder again, "base" in vite.config.ts is the only thing to change.

export function asset(path: string) {
  // Links to other websites (https://…) are left as they are.
  if (/^https?:\/\//.test(path)) return path
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

// The small copy of a photo for cards, made by scripts/make-thumbs.sh:
// '/updates/my-post/1.jpg' → '/updates/my-post/thumbs/1.jpg'.
// SVGs are already small, so they're used as they are.
export function thumb(path: string) {
  if (path.endsWith('.svg') || /^https?:\/\//.test(path)) return asset(path)
  return asset(path.replace(/\/([^/]+)$/, '/thumbs/$1'))
}

// The light WebP copies of a photo, made by scripts/make-webp.mjs, as an <img>'s srcSet: the browser
// picks the one its screen needs (give it "sizes" too). "src" stays the original photo.
export function webpSet(path: string) {
  if (!/\.(jpe?g|png)$/i.test(path) || /^https?:\/\//.test(path)) return undefined
  const copy = (width: number) => `${asset(path.replace(/\/([^/]+)\.\w+$/, `/web/$1-${width}.webp`))} ${width}w`
  return `${copy(1200)}, ${copy(1600)}`
}

// If a thumbnail or a WebP copy doesn't exist yet (the script wasn't run after adding a photo),
// the <img> falls back to the full-size photo instead of showing a broken image.
export function fallbackTo(path: string) {
  return (event: { currentTarget: HTMLImageElement }) => {
    // A WebP copy is missing: without the list, the browser shows "src", the original.
    if (event.currentTarget.srcset) {
      event.currentTarget.removeAttribute('srcset')
      return
    }
    const full = asset(path)
    if (!event.currentTarget.src.endsWith(full)) event.currentTarget.src = full
  }
}
