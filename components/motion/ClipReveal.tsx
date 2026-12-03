"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { isCoarsePointer } from "@/lib/viewport";

/**
 * Scroll-linked image reveal: the frame's clip opens from a 12% inset while the
 * image inside settles from 1.06 to 1. Scrubbed 1:1 with the native scroll.
 * Touch devices: a one-time fade and settle (opacity and transform only) when it
 * comes into view; animating clip-path on every scroll frame repaints there.
 * Reduced motion: static.
 */
export function ClipReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = frame.current!;
      if (prefersReducedMotion()) return;
      if (isCoarsePointer()) {
        gsap.fromTo(
          el.querySelector("img"),
          { autoAlpha: 0, scale: 1.06 },
          { autoAlpha: 1, scale: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } },
        );
        return;
      }
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: true },
        })
        .fromTo(el, { clipPath: "inset(12%)" }, { clipPath: "inset(0%)" }, 0)
        .fromTo(el.querySelector("img"), { scale: 1.06 }, { scale: 1 }, 0);
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
