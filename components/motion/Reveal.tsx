"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, EASE, DUR, prefersReducedMotion } from "@/lib/gsap";

/**
 * Fade + rise when the element enters the viewport.
 * With reduced motion it only fades.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 24,
  stagger = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** If > 0, direct children are staggered instead of the wrapper. */
  stagger?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const targets = stagger > 0 ? Array.from(el.children) : el;
      const reduced = prefersReducedMotion();
      gsap.from(targets, {
        autoAlpha: 0,
        y: reduced ? 0 : y,
        duration: reduced ? 0.6 : DUR.base,
        ease: EASE.out,
        delay,
        stagger,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
