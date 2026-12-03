/**
 * The intro's phase lives on <html data-intro>, so CSS and any component can read
 * it without a React context:
 *
 *   (absent) no intro this load: seen earlier in the session, or no JS
 *   play     the intro covers the page: scroll locked, hero entrances held
 *   reveal   the intro is clearing: entrances start, scroll still locked
 *   done     the intro is gone
 *
 * The boot script below runs in <head> before the first paint. It decides whether
 * the intro plays (first full load of the session only) and holds the hard
 * safety timeout, so the page frees itself even if the app's JS never runs.
 */
export const INTRO_ATTR = "data-intro";
export const INTRO_SESSION_KEY = "voyager:intro-seen";
export const INTRO_REVEAL_EVENT = "voyager:intro-reveal";
export const INTRO_DONE_EVENT = "voyager:intro-done";
/** Hard stop: the overlay is removed this long after the document starts. */
export const INTRO_SAFETY_MS = 6000;

export type IntroPhase = "play" | "reveal" | "done";

export const INTRO_BOOT_SCRIPT = `(function(){var d=document.documentElement,s=null;try{s=sessionStorage.getItem(${JSON.stringify(
  INTRO_SESSION_KEY,
)})}catch(e){}if(s)return;d.setAttribute(${JSON.stringify(INTRO_ATTR)},"play");setTimeout(function(){var p=d.getAttribute(${JSON.stringify(
  INTRO_ATTR,
)});if(p==="play"||p==="reveal"){d.setAttribute(${JSON.stringify(INTRO_ATTR)},"done");dispatchEvent(new Event(${JSON.stringify(
  INTRO_REVEAL_EVENT,
)}));dispatchEvent(new Event(${JSON.stringify(INTRO_DONE_EVENT)}))}},${INTRO_SAFETY_MS})})()`;

export function introPhase(): IntroPhase | null {
  if (typeof document === "undefined") return null;
  return document.documentElement.getAttribute(INTRO_ATTR) as IntroPhase | null;
}

/** True while page entrances must wait (the intro still covers the page). */
export const introPending = () => introPhase() === "play";

/**
 * Runs `cb` once the intro starts clearing, or right away if there is no intro.
 * Returns a cleanup that cancels the wait.
 */
export function onIntroReveal(cb: () => void): () => void {
  if (!introPending()) {
    cb();
    return () => {};
  }
  const run = () => cb();
  window.addEventListener(INTRO_REVEAL_EVENT, run, { once: true });
  return () => window.removeEventListener(INTRO_REVEAL_EVENT, run);
}

/** Moves the phase on and tells listeners. */
export function setIntroPhase(phase: IntroPhase) {
  const root = document.documentElement;
  const was = root.getAttribute(INTRO_ATTR);
  if (was === phase || was === "done") return;
  root.setAttribute(INTRO_ATTR, phase);
  if (was === "play") window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
  if (phase === "done") window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}
