/**
 * The intro's phase lives on <html data-intro>, so CSS and any component can read
 * it without a React context:
 *
 *   (absent) no intro this load: back/forward navigation, or no JS
 *   play     the intro covers the page: scroll locked, hero entrances held
 *   reveal   the intro is clearing: entrances start, scroll still locked
 *   done     the intro is gone
 *
 * The boot script below runs in <head> before the first paint, on every full
 * page load (direct visits and every reload, on any page). Client-side
 * navigation never re-runs it, so it never replays inside the site. It also:
 *  - skips back/forward navigations, and ends the intro at once if the page is
 *    restored from the back/forward cache (pageshow, persisted);
 *  - sets history.scrollRestoration to "manual" while the intro runs, so a
 *    reload starts at the top, and restores the previous value when it ends;
 *  - holds the hard safety timeout, so the page frees itself even if the app's
 *    JS never runs.
 */
export const INTRO_ATTR = "data-intro";
export const INTRO_REVEAL_EVENT = "voyager:intro-reveal";
export const INTRO_DONE_EVENT = "voyager:intro-done";
/**
 * Hard stop: the overlay is removed this long after the document starts, unless
 * the intro has started by then and re-armed it for its own run (rearmIntroSafety).
 * The intro can only start once the page's JS has loaded and hydrated, which on a
 * slow phone connection can take several seconds: counted from the document start
 * alone, this used to cut a running intro off mid-word.
 */
export const INTRO_SAFETY_MS = 6000;
/** Global the boot script leaves for re-arming its safety timeout. */
const REARM = "__vyIntroRearm";

export type IntroPhase = "play" | "reveal" | "done";

const q = JSON.stringify;
export const INTRO_BOOT_SCRIPT = [
  "(function(){",
  "var d=document.documentElement,h=history,sr=null;",
  // Back/forward (not from the bfcache): no intro.
  "try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='back_forward')return}catch(e){}",
  `d.setAttribute(${q(INTRO_ATTR)},'play');`,
  "try{sr=h.scrollRestoration;h.scrollRestoration='manual'}catch(e){}",
  // Put the previous mode back, and re-save the history entry (same state, same
  // URL): Chrome otherwise keeps "manual" in the saved entry (copied there when
  // the router replaces state during hydration) and the next reload starts with it.
  "function restore(){try{if(sr&&h.scrollRestoration!==sr){h.scrollRestoration=sr;h.replaceState(h.state,'')}}catch(e){}}",
  `addEventListener(${q(INTRO_DONE_EVENT)},restore,{once:true});`,
  // Reloading or leaving mid-intro restores it too.
  "addEventListener('pagehide',restore);",
  // Ends the intro now (safety timeout, bfcache restore) and tells listeners.
  `function end(){var p=d.getAttribute(${q(INTRO_ATTR)});if(p==='play'||p==='reveal'){d.setAttribute(${q(INTRO_ATTR)},'done');`,
  `dispatchEvent(new Event(${q(INTRO_REVEAL_EVENT)}));dispatchEvent(new Event(${q(INTRO_DONE_EVENT)}))}}`,
  `var t=setTimeout(end,${INTRO_SAFETY_MS});`,
  `window[${q(REARM)}]=function(ms){clearTimeout(t);t=setTimeout(end,ms)};`,
  "addEventListener('pageshow',function(e){if(e.persisted)end()});",
  "})()",
].join("");

export function introPhase(): IntroPhase | null {
  if (typeof document === "undefined") return null;
  return document.documentElement.getAttribute(INTRO_ATTR) as IntroPhase | null;
}

/** Moves the boot script's hard stop to `ms` from now (no-op if it never ran). */
export function rearmIntroSafety(ms: number) {
  (window as unknown as Record<string, ((ms: number) => void) | undefined>)[REARM]?.(ms);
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
