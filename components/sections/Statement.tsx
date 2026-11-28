"use client";

import { useRef } from "react";
import { GridGuides } from "@/components/layout/GridGuides";
import { Doodle } from "@/components/motion/Doodle";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { statement } from "@/content/site";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Statement; each word goes 15% → 100% opacity as it passes through the viewport. */
export function Statement() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = text.current!;
      if (prefersReducedMotion()) {
        gsap.from(el, { autoAlpha: 0, duration: 0.8, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        return;
      }
      SplitText.create(el, {
        type: "words",
        aria: "none", // the split copy is aria-hidden; screen readers read the sr-only copy
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.15 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
            },
          ),
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label={statement.label} className="px-page py-section relative isolate">
      <GridGuides />
      <Doodle kind="orbit" />
      <div className="grid-12 gap-y-8">
        <div className="col-span-12 md:col-span-2">
          <div data-doodle-orbit className="w-fit">
            <Label>{statement.label}</Label>
          </div>
        </div>
        <div className="col-span-12 md:col-span-7 md:col-start-3 lg:col-span-6">
          <p className="text-statement">
            <span className="sr-only">{statement.text}</span>
            <span ref={text} aria-hidden="true">
              {statement.text}
            </span>
          </p>
          <ButtonLink href={statement.cta.href} className="mt-12">
            {statement.cta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
