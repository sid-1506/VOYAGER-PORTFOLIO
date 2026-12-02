"use client";

import Image from "next/image";
import { useRef } from "react";
import type { SiteImage } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

export type Tile = {
  image: SiteImage;
  /** Grid placement and visibility, as Tailwind classes. */
  place: string;
  /** Rendered width of the tile, for next/image `sizes`. */
  sizes: string;
  /** Parallax travel of the image inside its tile, in yPercent (-8 to 8). */
  speed: number;
  /** Extra darkening for tiles behind the headline (CSS brightness). */
  tone?: string;
  /** object-position, to keep the subject in frame. */
  focus?: string;
  preload?: boolean;
};

/**
 * The hero mosaic: image tiles with thin ink gutters. All tiles share one
 * filter treatment so they read as one set.
 *
 * Motion (transform only):
 *  - idle: each image breathes 1 → 1.05 over 20s, yoyo, phases offset so no two
 *    tiles move together
 *  - scroll: each image drifts inside its clipped tile at its own speed
 *    (scrub: true, so it follows the native scroll 1:1)
 * Reduced motion: static.
 */
export function HeroMosaic({ tiles, className = "" }: { tiles: Tile[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const layers = gsap.utils.toArray<HTMLElement>("[data-tile-layer]");
      layers.forEach((layer, i) => {
        // Idle: phase-shifted so the tiles never breathe in step.
        gsap
          .fromTo(layer, { scale: 1 }, { scale: 1.05, duration: 20, ease: "sine.inOut", repeat: -1, yoyo: true })
          .totalTime((i * 7.3) % 40);

        // Scroll: from 0 at the top of the page, so the first frame matches the HTML.
        gsap.fromTo(
          layer,
          { yPercent: 0 },
          {
            yPercent: Number(layer.dataset.speed),
            ease: "none",
            scrollTrigger: { trigger: root.current, start: 0, end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`grid gap-2 ${className}`}>
      {tiles.map((t) => (
        <div key={t.image.src} className={`relative overflow-hidden bg-ink ${t.place}`}>
          {/* 120% tall, so the image can drift ±8% without showing the tile's edge. */}
          <div data-tile-layer data-speed={t.speed} className="absolute inset-x-0 -inset-y-[10%] will-change-transform">
            <Image
              src={t.image.src}
              alt={t.image.alt}
              fill
              sizes={t.sizes}
              preload={t.preload}
              className={`object-cover grayscale-70 contrast-90 ${t.tone ?? "brightness-80"}`}
              style={t.focus ? { objectPosition: t.focus } : undefined}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
