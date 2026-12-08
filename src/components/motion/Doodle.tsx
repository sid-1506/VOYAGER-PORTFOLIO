"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onIntroReveal } from "@/lib/intro";

/**
 * The home page's trajectory on phones (<768px): three short doodles instead of
 * one continuous rail. Each is a small SVG inside its own section, kept at least
 * 24px from the screen edge, and drawn once (DrawSVG 0 → 100%, 0.8s) when it
 * comes into view; nothing is scrubbed and nothing follows the scroll.
 *
 *   underline  a hand-drawn line under the hero lead
 *   loop       a loop around a link (place inside a `relative` box around it)
 *   exit       a short line ending in the probe dot, which then drifts off past
 *              the right edge (transform only)
 *
 * Hidden from 768px up, where the continuous trajectory runs instead.
 * Reduced motion: drawn, still.
 */
type Variant = "underline" | "loop" | "exit";

const STROKE = 1.25;
const DRAW = 0.8;

const PATHS: Record<Variant, { viewBox: string; d: string }> = {
  underline: { viewBox: "0 0 200 14", d: "M2 9 C 30 3, 62 3, 94 8 S 152 13, 198 5" },
  // Stretched over the link's box, so the stroke is kept non-scaling.
  loop: {
    viewBox: "0 0 100 40",
    d: "M80 5 C 46 0, 5 5, 3 20 C 1 35, 42 39, 72 37 C 95 35, 100 21, 95 12 C 91 5, 79 2, 60 5",
  },
  exit: { viewBox: "0 0 180 16", d: "M2 12 C 50 13, 96 3, 172 8" },
};
/** Where the exit line ends (viewBox units = px): the dot sits here. */
const EXIT_END = { x: 172, y: 8 };
const DOT = 8; // px

export function Doodle({ variant, className = "" }: { variant: Variant; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const { viewBox, d } = PATHS[variant];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(max-width: 767px)", () => {
        const el = root.current!;
        const path = el.querySelector("path")!;
        const dot = el.querySelector<HTMLElement>("[data-doodle-dot]");
        if (prefersReducedMotion()) {
          if (dot) gsap.set(dot, { autoAlpha: 1 });
          return;
        }
        gsap.set(path, { drawSVG: "0%" });
        if (dot) gsap.set(dot, { autoAlpha: 0, scale: 0 });

        let tl: gsap.core.Timeline | null = null;
        // After the page-load intro has cleared, so the hero one is seen.
        const stop = onIntroReveal(() => {
          tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
          tl.to(path, { drawSVG: "100%", duration: DRAW, ease: "power1.inOut" });
          if (dot) {
            // From the end of the line to just past the right edge of the screen.
            const drift = () => window.innerWidth - dot.getBoundingClientRect().left + DOT * 2;
            tl.to(dot, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }).to(
              dot,
              { x: drift, duration: 1.6, ease: "power2.in" },
              "+=0.25",
            );
          }
        });
        return () => {
          stop();
          tl?.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const svg = (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={variant === "loop" ? "none" : undefined}
      className={variant === "loop" ? "absolute inset-0 size-full overflow-visible" : "block h-auto w-full overflow-visible"}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect={variant === "loop" ? "non-scaling-stroke" : undefined}
      />
    </svg>
  );

  if (variant === "exit") {
    return (
      <div ref={root} aria-hidden="true" className={`relative w-[180px] md:hidden ${className}`}>
        {svg}
        <span
          data-doodle-dot
          className="absolute block rounded-full bg-current"
          style={{ left: EXIT_END.x - DOT / 2, top: EXIT_END.y - DOT / 2, width: DOT, height: DOT }}
        />
      </div>
    );
  }

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={`pointer-events-none md:hidden ${variant === "underline" ? "w-[200px]" : ""} ${className}`}
    >
      {svg}
    </div>
  );
}
