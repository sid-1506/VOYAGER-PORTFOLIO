"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Depth for the closing quote: every [data-drift="n"] inside moves from
 * yPercent n to -n while the section crosses the viewport (scrub: true), so
 * elements with different values drift past at different speeds. Each sits at
 * its laid-out position when the section is centred. Transform only.
 * Reduced motion: static.
 */
export function Drift({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const v = Number(el.dataset.drift);
        gsap.fromTo(
          el,
          { yPercent: v },
          {
            yPercent: -v,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={className}>
      {children}
    </section>
  );
}
