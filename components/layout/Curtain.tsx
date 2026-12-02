"use client";

import { useEffect, useRef } from "react";

/**
 * Footer reveal: the footer sits underneath and <main> (paper, above it)
 * scrolls up off it. Done with `position: sticky; bottom: 0` on the footer (see
 * .site-footer in globals.css), so it stays in the normal flow: no spacer to
 * measure, no layout shift when it switches on or off.
 *
 * Only on when the whole footer fits in the viewport (otherwise its top could
 * never be seen) and the visitor has not asked for reduced motion.
 */
export function Curtain() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = ref.current?.closest("footer");
    if (!footer) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const fits = footer.offsetHeight <= document.documentElement.clientHeight;
      footer.toggleAttribute("data-curtain", fits && !reduced.matches);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(footer);
    ro.observe(document.documentElement);
    reduced.addEventListener("change", update);
    return () => {
      ro.disconnect();
      reduced.removeEventListener("change", update);
      footer.removeAttribute("data-curtain");
    };
  }, []);

  return <span ref={ref} hidden />;
}
