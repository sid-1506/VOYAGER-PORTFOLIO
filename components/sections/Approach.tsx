"use client";

import { useRef } from "react";
import { Label } from "@/components/ui/Label";
import { approach } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * "( Mission phases )": pinned, scrubbed horizontal scroll through 4 panels,
 * with a thin progress line along the bottom.
 * Reduced motion: panels stack vertically, no pin.
 */
export function Approach() {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const distance = () => Math.max(0, track.current!.scrollWidth - viewport.current!.clientWidth);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track.current, { x: () => -distance(), duration: 1 }, 0).fromTo(
          progress.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1 },
          0,
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="approach"
      aria-labelledby="approach-label"
      className="invert-section flex h-svh flex-col overflow-hidden pb-[var(--page-x)] pt-20 motion-reduce:h-auto md:pt-24"
    >
      <div className="px-page grid-12 items-start gap-y-4">
        <h2 id="approach-label" className="col-span-12 md:col-span-6">
          <Label>{approach.label}</Label>
        </h2>
        <p className="text-muted col-span-12 max-w-[36ch] text-[15px] leading-snug md:col-span-4 md:col-start-9">
          {approach.note}
        </p>
      </div>

      <div ref={viewport} className="px-page mt-10 flex min-h-0 flex-1 md:mt-16">
        <ol
          ref={track}
          className="flex h-full w-max gap-[var(--gutter)] will-change-transform motion-reduce:w-full motion-reduce:flex-col"
        >
          {approach.phases.map((p) => (
            <li
              key={p.number}
              className="flex h-full w-[82vw] shrink-0 flex-col justify-between border-l border-hairline pl-5 sm:w-[60vw] md:w-[44vw] md:pl-8 lg:w-[36vw] motion-reduce:h-auto motion-reduce:w-full motion-reduce:gap-10 motion-reduce:py-8"
            >
              <span className="text-label text-muted">( {p.number} )</span>
              <div>
                <h3 className="text-[clamp(3rem,8vw,8.5rem)] font-medium leading-[0.88] tracking-[-0.05em]">
                  {p.title}
                </h3>
                <p className="text-statement mt-6 max-w-[18ch]">{p.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="px-page mt-8 motion-reduce:hidden" aria-hidden="true">
        <div className="relative h-px bg-hairline">
          <span ref={progress} className="absolute inset-0 origin-left scale-x-0 bg-current" />
        </div>
      </div>
    </section>
  );
}
