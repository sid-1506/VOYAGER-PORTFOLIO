"use client";

import { useRef } from "react";
import { Label } from "@/components/ui/Label";
import { PillLink } from "@/components/ui/PillButton";
import { statement } from "@/content/site";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Centred statement; each word goes 15% → 100% opacity as it passes through the viewport. */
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
    <section
      ref={root}
      aria-label={statement.label}
      className="px-page flex flex-col items-center py-[clamp(7rem,16vw,13rem)] text-center"
    >
      <Label>{statement.label}</Label>
      <p className="text-statement mt-8 max-w-[28ch]">
        <span className="sr-only">{statement.text}</span>
        <span ref={text} aria-hidden="true">
          {statement.text}
        </span>
      </p>
      <PillLink href={statement.cta.href} className="mt-10">
        {statement.cta.label}
      </PillLink>
    </section>
  );
}
