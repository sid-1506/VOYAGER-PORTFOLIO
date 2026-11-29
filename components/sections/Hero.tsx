"use client";

import { useRef } from "react";
import { HeroVisual, type Journey } from "@/components/sections/HeroVisual";
import { MaskText } from "@/components/motion/MaskText";
import { hero } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

const INK = "#0b0b0b";
const PAPER = "#eaeae7";

/** Frame inset at rest: below the 56px nav, 8px from the other edges. */
const INSET = { top: 56, side: 8 };
const CLIP_START = `inset(${INSET.top}px ${INSET.side}px ${INSET.side}px ${INSET.side}px)`;
const CLIP_END = "inset(0px 0px 0px 0px)";

/**
 * Hero. The frame is a full-bleed layer clipped to an inset rectangle. Pinned scroll:
 *   0.00–0.20  the clip expands to full-bleed (frame still paper: no paper band can show)
 *   0.20–0.35  the frame cross-fades paper → ink, points ink → paper
 *   0.00–1.00  particles release into the starfield; the hairline grows from 10vw
 * The hero publishes its colour on data-nav-theme so the nav can switch to paper text.
 * Reduced motion: no pin, no scrub; the inset frame stays as is.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const journey = useRef<Journey>({ progress: 0, ink: 0 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = section.current!;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "hero",
            trigger: el,
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = self.progress > 0.28 ? "ink" : "paper";
              if (el.dataset.navTheme !== next) {
                el.dataset.navTheme = next;
                window.dispatchEvent(new Event("voyager:nav-theme")); // tell the nav to re-check
              }
            },
          },
        });
        tl.to(journey.current, { progress: 1, duration: 1 }, 0)
          .fromTo(frame.current, { clipPath: CLIP_START }, { clipPath: CLIP_END, duration: 0.2 }, 0)
          .to(edge.current, { top: 0, left: 0, right: 0, bottom: 0, opacity: 0, duration: 0.2 }, 0)
          .fromTo(line.current, { width: "10vw" }, { width: "100%", duration: 1 }, 0)
          .to(frame.current, { backgroundColor: INK, color: PAPER, duration: 0.15 }, 0.2)
          .to(journey.current, { ink: 1, duration: 0.15 }, 0.2);
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} data-nav-theme="paper" aria-label="Introduction" className="relative h-svh">
      <div
        ref={frame}
        className="absolute inset-0 overflow-hidden bg-paper text-ink"
        style={{ clipPath: CLIP_START }}
      >
        <HeroVisual journey={journey} />

        {/* Fits the width at every breakpoint: one line from 768px, stacked below.
            Sizes allow for the kerning lost when the words are split into characters. */}
        <h1
          aria-label={`${hero.left} — ${hero.right}`}
          className="absolute inset-x-[var(--page-x)] bottom-[var(--page-x)] flex flex-col font-medium uppercase leading-[0.9] tracking-[-0.03em] text-[calc((100vw-2*var(--page-x))/5)] md:flex-row md:items-baseline md:justify-between md:text-[min(14rem,calc((78vw-2*var(--page-x))/8.6))]"
        >
          <MaskText text={hero.left} className="shrink-0 self-start" />
          <span
            aria-hidden="true"
            className="my-[0.16em] flex min-w-0 flex-1 justify-center md:mx-[0.25em] md:my-0 md:self-center md:pb-[0.08em]"
          >
            <span ref={line} className="block h-px w-[10vw] bg-current motion-reduce:w-full" />
          </span>
          <MaskText text={hero.right} delay={0.1} className="shrink-0 self-end" />
        </h1>
      </div>

      {/* 1px frame edge while the frame is inset (clip-path would hide a border). */}
      <div
        ref={edge}
        aria-hidden="true"
        className="pointer-events-none absolute border border-hairline"
        style={{ top: INSET.top, left: INSET.side, right: INSET.side, bottom: INSET.side }}
      />
    </section>
  );
}
