"use client";

/**
 * Native scrolling helpers. No smoothing library: the browser scrolls 1:1 with the
 * wheel or trackpad, and these only animate explicit jumps (anchor links).
 * Reduced motion → instant.
 */
const behavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Scrolls to the element with this id. Returns false if it isn't on the page. */
export function scrollToId(id: string): boolean {
  const el = document.getElementById(id);
  // Hidden (Activity-preserved) pages keep their DOM; ignore elements not rendered.
  if (!el || el.getClientRects().length === 0) return false;
  el.scrollIntoView({ behavior: behavior(), block: "start" });
  return true;
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: behavior() });
}
