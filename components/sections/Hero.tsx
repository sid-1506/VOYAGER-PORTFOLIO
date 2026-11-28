"use client";

import { useRef } from "react";
import { HeroVisual, type Journey } from "@/components/sections/HeroVisual";
import { MaskText } from "@/components/motion/MaskText";
import { hero } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

const INK = "#0b0b0b";
const PAPER = "#eaeae7";

/**
 * Hero: a full-width rounded frame holding the particle scene, with
 * "Voyager ——— Mumbai" across the bottom.
 *
 * Scroll (pinned, scrubbed) = the journey:
 *   - particles release from the logo into a starfield (journey.progress)
 *   - the frame cross-fades paper → ink while points go ink → paper (journey.ink)
 *   - the hairline between the words grows
 * Reduced motion: no pin, no scrub; everything stays in its first state.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const journey = useRef<Journey>({ progress: 0, ink: 0 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.8,
          },
        });
        tl.to(journey.current, { progress: 1, duration: 1 }, 0)
          .fromTo(line.current, { scaleX: 0.12 }, { scaleX: 1, duration: 1 }, 0)
          .to(frame.current, { backgroundColor: INK, color: PAPER, borderColor: INK, duration: 0.16 }, 0.24)
          .to(journey.current, { ink: 1, duration: 0.16 }, 0.24);
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-label="Introduction" className="px-page h-svh pb-[var(--page-x)] pt-14">
      <div
        ref={frame}
        className="@container relative isolate h-full overflow-hidden rounded-card border border-hairline bg-paper text-ink"
      >
        <HeroVisual journey={journey} />

        <h1 className="absolute inset-x-0 bottom-0 flex items-baseline justify-between px-[1.6cqw] pb-[1.4cqw] text-[min(var(--text-display),12.4cqw)] font-medium leading-[0.88] tracking-[-0.05em]">
          <MaskText text={hero.left} className="shrink-0" />
          <span aria-hidden="true" className="mx-[0.25em] flex min-w-0 flex-1 translate-y-[-0.32em] justify-center">
            <span ref={line} className="block h-px w-full origin-center scale-x-[0.12] bg-current motion-reduce:scale-x-100" />
          </span>
          <MaskText text={hero.right} delay={0.1} className="shrink-0" />
        </h1>
      </div>
    </section>
  );
}
