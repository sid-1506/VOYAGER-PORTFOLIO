"use client";

import { useRef, type ElementType } from "react";
import { useIntroReady } from "@/components/motion/Intro";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Characters rise from a mask.
 *  - trigger="intro":  plays when the preloader starts lifting (hero headlines)
 *  - trigger="scroll": plays when the element scrolls into view
 * Always waits for the intro so nothing animates underneath the preloader.
 * Reduced motion: a plain fade.
 */
export function MaskText({
  text,
  as: Tag = "span",
  className = "",
  trigger = "intro",
  delay = 0,
  stagger = 0.035,
  duration = 1.2,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  trigger?: "intro" | "scroll";
  delay?: number;
  stagger?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const ready = useIntroReady();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !ready) return;
      const scrollTrigger =
        trigger === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined;

      if (prefersReducedMotion()) {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, delay, ease: "none", scrollTrigger });
        return;
      }

      SplitText.create(el, {
        type: "words,chars", // words keep multi-line headings from breaking mid-word
        mask: "chars",
        charsClass: "mt-char", // masks become .mt-char-mask (see globals.css)
        wordsClass: "mt-word", // never breaks inside a word (see globals.css)
        aria: "none", // the visual copy is aria-hidden; a screen-reader copy holds the text
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 150, // fully below the (padded) mask at the start
            duration,
            delay,
            stagger,
            ease: "expo.out",
            scrollTrigger,
          }),
      });
    },
    { scope: ref, dependencies: [ready] },
  );

  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
