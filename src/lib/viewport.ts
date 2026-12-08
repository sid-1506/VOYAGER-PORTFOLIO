"use client";

/**
 * Runs `cb` (debounced) when the viewport WIDTH changes, never on height-only
 * changes: mobile browsers resize the viewport while their address bar shows and
 * hides during a scroll, and rebuilding geometry then would stall the scroll.
 * Returns the cleanup.
 */
export function onWidthResize(cb: () => void, delay = 200): () => void {
  let width = window.innerWidth;
  let timer = 0;
  const onResize = () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(timer);
    timer = window.setTimeout(cb, delay);
  };
  window.addEventListener("resize", onResize, { passive: true });
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("resize", onResize);
  };
}

/** Touch-first device (no precise pointer). */
export const isCoarsePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
