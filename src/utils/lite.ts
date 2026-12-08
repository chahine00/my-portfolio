// "Lite" phones: a phone (narrow screen) that is low on power, or whose owner asked to save data or
// battery. Low on power: little memory (Chrome tells it, 2 GB or less) or few processor cores (4 or
// fewer). Saving: the browser's "data saver" (Chrome on Android).
// main.tsx sets data-lite on <html> for them: global.css ("Lite phones") then stills the purely
// decorative loops, and the hero's sculpture (AxihexCanvas.tsx) is drawn at a lighter resolution.
// The page looks the same, it just moves less. Wider screens are never lite.

type Navigator_ = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }

export function isLitePhone(): boolean {
  if (!window.matchMedia('(max-width: 720px)').matches) return false
  const nav = navigator as Navigator_
  if (nav.connection?.saveData) return true
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return true
  return nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4
}
