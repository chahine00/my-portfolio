// The journey through space, behind the home page: the hero is deep space, and as you scroll the
// background travels with you. Behind the five pillars a violet nebula comes in; at "What we
// build" a planet rises at the bottom of the screen (you pass close to it); behind the work, two
// fields of stars drift past at different speeds; at Contact it's calm again, with the engine's
// glow at the end. Every part is driven by the browser from the scroll position itself (CSS
// scroll-driven animations, "Space journey" in global.css), so it costs nothing to the page's
// script and stays smooth on phones. Where the browser can't do it, or animations are turned off,
// it simply isn't there (the page looks as before).

function SpaceJourney() {
  return (
    <div className="space" aria-hidden="true">
      <div className="space__nebula" />
      <div className="space__planet" />
      <div className="space__stars space__stars--far" />
      <div className="space__stars space__stars--near" />
      <div className="space__core" />
    </div>
  )
}

export default SpaceJourney
