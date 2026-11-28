"use client";

import { useRef } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Contact page background layers, moving at different speeds on scroll:
 *   back:   giant VOYAGER wordmark at 6% ink, drifting slowly
 *   middle: the logo mark, rotating with scroll
 * (The foreground heading + form scroll normally on top.)
 * Reduced motion: layers stay still.
 */
export function ContactParallax() {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 1 };
        gsap.to(word.current, { yPercent: 60, ease: "none", scrollTrigger: st });
        gsap.to(mark.current, { rotation: 220, yPercent: 120, ease: "none", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <p
        ref={word}
        className="absolute inset-x-0 top-[12svh] select-none text-center text-[23vw] font-medium leading-none tracking-[-0.06em] text-ink/[0.06]"
      >
        {site.wordmark}
      </p>
      <div ref={mark} className="absolute right-[-8vw] top-[30svh] text-ink/[0.08] md:right-[4vw]">
        <LogoMark className="size-[min(60vw,520px)]" />
      </div>
    </div>
  );
}
