// The hand-over between the home hero's sculpture and the living background in the side margins
// (light mode, wide screens). As the sculpture spreads onto the blueprint, a few of its points
// fly out to the background network's points that show in the margins instead of to the grid
// (AxihexCanvas.tsx), and the network fades in where they land (LivingNetwork.tsx), so the shape
// seems to become the network on the sides.

export const sideNetwork = {
  // The network's points that show in the margins right now, in screen pixels. Set by
  // LivingNetwork.tsx while it runs; nothing otherwise.
  // Each has an id (stable while the page is open), to follow it with "at".
  points: (): { id: number; x: number; y: number }[] => [],
  // Where one of them is now, in screen pixels.
  at: (_id: number): { x: number; y: number } | null => null,
  // The sculpture has handed over: the network may show although the hero is still on screen.
  handedOver: false,
}
