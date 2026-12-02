"use client";

import Image from "next/image";
import { useRef } from "react";
import { home } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * About 8 columns wide, offset right, never wider than 900px (the source is
 * 1199px wide). Scroll-linked reveal: the clip opens from a 12% inset while the
 * image settles from 1.06 to 1. Reduced motion: static.
 */
export function FeatureImage() {
  const frame = useRef<HTMLDivElement>(null);
  const { image, caption } = home.feature;

  useGSAP(
    () => {
      const el = frame.current!;
      if (prefersReducedMotion()) return;
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: true },
        })
        .fromTo(el, { clipPath: "inset(12%)" }, { clipPath: "inset(0%)" }, 0)
        .fromTo(el.querySelector("img"), { scale: 1.06 }, { scale: 1 }, 0);
    },
    { scope: frame },
  );

  return (
    <section className="px-page pt-section">
      <figure className="grid-12 items-end gap-y-6">
        <div
          ref={frame}
          className="col-span-12 w-full max-w-[900px] justify-self-end overflow-hidden md:col-span-8 md:col-start-5"
        >
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes="(min-width: 1280px) 900px, (min-width: 768px) 66vw, 100vw"
            className="h-auto w-full will-change-transform"
          />
        </div>
        <figcaption className="text-meta text-muted col-span-12 max-w-[28ch] md:col-span-3 md:col-start-2 md:row-start-1">
          {caption}
        </figcaption>
      </figure>
    </section>
  );
}
