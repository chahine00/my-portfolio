// "Open this pillar": sent by the Studio page's engine when one of its five pillar nodes is clicked
// (AxihexEngine.tsx); the honeycomb right below it (PillarHive.tsx) shows that pillar.
export const OPEN_PILLAR_EVENT = 'axihex:open-pillar'

export function openPillar(index: number) {
  window.dispatchEvent(new CustomEvent<number>(OPEN_PILLAR_EVENT, { detail: index }))
}
