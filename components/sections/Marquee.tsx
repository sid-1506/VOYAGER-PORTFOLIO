"use client";

import { useRef } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { marquee } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const BASE_SPEED = 60; // px per second at rest

/**
 * Infinite services marquee. Drifts slowly; scrolling speeds it up and
 * scroll direction sets its direction. Reduced motion: static.
 */
export function Marquee() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = track.current!;
      const first = el.firstElementChild as HTMLElement;
      let width = first.offsetWidth;
      let x = 0;
      let direction = 1;
      let boost = 0;
      let visible = true;
      const setX = gsap.quickSetter(el, "x", "px");

      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (visible = self.isActive),
        onUpdate: (self) => {
          direction = self.direction;
          boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 4, 1200));
        },
      });
      const ro = new ResizeObserver(() => (width = first.offsetWidth));
      ro.observe(first);

      const tick = (_t: number, deltaMs: number) => {
        boost *= 0.94;
        if (!visible || !width) return;
        x -= ((BASE_SPEED + boost) * direction * deltaMs) / 1000;
        x = gsap.utils.wrap(-width, 0, x);
        setX(x);
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        st.kill();
      };
    },
    { scope: root },
  );

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {marquee.map((item) => (
        <li key={item} className="flex items-center whitespace-nowrap">
          <span className="px-[0.35em]">{item}</span>
          <LogoMark className="size-[0.32em] shrink-0" />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      ref={root}
      aria-label="What we do"
      className="overflow-hidden border-y border-hairline py-8 md:py-10"
    >
      <div ref={track} className="text-heading flex w-max uppercase will-change-transform">
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
    </section>
  );
}
