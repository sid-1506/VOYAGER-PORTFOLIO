"use client";

import { useRef } from "react";
import { GridGuides } from "@/components/layout/GridGuides";
import { Label } from "@/components/ui/Label";
import { approach } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/** Panel width = exactly 4 grid columns, so panels sit on column lines. */
const PANEL_W = "calc((100vw - 2 * var(--page-x) - 11 * var(--gutter)) / 12 * 4 + 3 * var(--gutter))";

/**
 * "( Mission phases )". Desktop/tablet: pinned, scrubbed horizontal scroll with a
 * progress line. Phones and reduced motion: panels stacked vertically, native scroll.
 */
export function Approach() {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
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

  // Horizontal layout only from md and without reduced motion (md:motion-safe:*); otherwise stacked.
  return (
    <section
      ref={root}
      id="approach"
      aria-labelledby="approach-label"
      className="invert-section py-section relative isolate flex flex-col md:motion-safe:h-svh md:motion-safe:overflow-hidden md:motion-safe:pb-[var(--page-x)] md:motion-safe:pt-24"
    >
      <GridGuides />
      <div className="px-page grid-12 items-baseline gap-y-6">
        <h2 id="approach-label" className="col-span-12 md:col-span-2">
          <Label>{approach.label}</Label>
        </h2>
        <p className="text-muted col-span-12 max-w-[40ch] text-[15px] leading-snug md:col-span-5 md:col-start-3">
          {approach.note}
        </p>
      </div>

      <div ref={viewport} className="px-page mt-16 flex min-h-0 md:motion-safe:flex-1">
        <ol
          ref={track}
          className="flex w-full flex-col gap-[var(--gutter)] md:motion-safe:h-full md:motion-safe:w-max md:motion-safe:flex-row md:motion-safe:will-change-transform"
        >
          {approach.phases.map((p) => (
            <li
              key={p.number}
              style={{ ["--panel-w" as string]: PANEL_W }}
              className="flex w-full shrink-0 flex-col gap-10 border-t border-hairline pt-6 md:motion-safe:h-full md:motion-safe:w-[var(--panel-w)] md:motion-safe:justify-between md:motion-safe:gap-0 md:motion-safe:border-l md:motion-safe:border-t-0 md:motion-safe:pl-6 md:motion-safe:pt-0"
            >
              <span className="text-label text-muted">( {p.number} )</span>
              <div>
                <h3 className="text-[clamp(2.5rem,6vw,6rem)] font-medium uppercase leading-[0.9] tracking-[-0.03em]">
                  {p.title}
                </h3>
                <p className="text-statement mt-6 max-w-[18ch]">{p.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="px-page mt-8 hidden md:motion-safe:block" aria-hidden="true">
        <div className="relative h-px bg-hairline">
          <span ref={progress} className="absolute inset-0 origin-left scale-x-0 bg-current" />
        </div>
      </div>
    </section>
  );
}
