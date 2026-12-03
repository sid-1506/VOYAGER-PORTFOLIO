"use client";

import { useEffect, useId, useRef, useState } from "react";
import { footer, site } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { wordmarkStripSrc } from "@/lib/wordmark-strip";

/**
 * The giant footer wordmark, its letters filled with the Voyager 1 imagery.
 *
 * A box clipped to the word (an SVG <clipPath> holding the word as live <text>,
 * so it is set in the page's own font), and inside it ONE pre-built image: the
 * three images side by side with their colour treatment baked in
 * (scripts/build-wordmark-strip.mjs). Imagery shows only through the letters;
 * everything outside them is the footer's ink. The strip only ever moves by
 * transform, so scrolling never repaints it:
 *
 *  - Mouse/trackpad: it slides inside the letters, scrubbed 1:1 with the scroll
 *    (`scrub: true`) from the moment the word enters until the page ends.
 *  - Touch: a slow drift on the compositor (Web Animations), paused offscreen.
 *  - Reduced motion: still.
 *
 * Units: the word is set in a 100 × 36 box (1 unit = 1% of the footer content
 * width; font-size 30, line-height 1.2), so the descenders sit inside the box,
 * clear of the row below.
 *
 * Loading: the strip is requested once the footer is about a screen away (1200px
 * wide on phones, 2400px above), decoded off the main thread, and faded in over
 * 0.3s; until then the letters are paper. Save-Data and 2G connections never
 * load it.
 */
const FONT_SIZE = 30;
const BOX_W = 100;
const BOX_H = 36; // line-height 1.2
const BASELINE = 28.8; // where a 1.2 line box puts the baseline (SF Pro and Inter)
const TILE_H = 46; // the strip's height; taller than the box, so no gaps

/** Strip width in box units: each image at TILE_H tall, side by side (as the build script lays them out). */
const STRIP_W = footer.wordmarkImages.reduce((a, img) => a + (img.width / img.height) * TILE_H, 0);
/** How far the strip slides, as a percentage of its own width: until its right edge meets the box's. */
const TRAVEL = ((STRIP_W - BOX_W) / STRIP_W) * 100;
const DRIFT_S = 40; // touch: one pass, end to end

const pct = (v: number) => `${+v.toFixed(4)}%`;
/** Box units → container width units (the box spans the wrapper's full width). */
const cqw = (v: number) => `${(v / BOX_W) * 100}cqw`;

function lowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c?.saveData || /2g$/.test(c?.effectiveType ?? "");
}

export function FooterWordmark() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Request the strip once the footer is about a screen away.
  useEffect(() => {
    if (lowData()) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setLoad(true);
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  // Mouse/trackpad: scrubbed with the scroll.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          strip.current,
          { xPercent: 0 },
          {
            xPercent: -TRAVEL,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: box.current, start: "top bottom", end: "max", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: box },
  );

  // Touch: a slow drift once the strip is in, running only while it is on screen.
  useEffect(() => {
    if (!loaded || prefersReducedMotion() || window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = strip.current!;
    const drift = el.animate(
      [{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(${pct(-TRAVEL)}, 0, 0)` }],
      { duration: DRIFT_S * 1000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
    );
    drift.pause();
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? drift.play() : drift.pause()));
    io.observe(box.current!);
    return () => {
      io.disconnect();
      drift.cancel();
    };
  }, [loaded]);

  const clipId = `${uid}-word`;

  return (
    // -3.9% (of the width) keeps the cap height where the earlier wordmark had it.
    <div className="@container mt-20 select-none md:mt-32">
      <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
        {/* In the box's own pixels, from its top-left corner. Sized in container
            units (this wrapper is as wide as the box), so it follows the width
            with no script and is laid out at full size, like any other text. */}
        <clipPath id={clipId}>
          <text
            className="font-sans tracking-tighter"
            style={{ fontSize: cqw(FONT_SIZE), transform: `translateY(${cqw(BASELINE)})` }}
          >
            {site.name}
          </text>
        </clipPath>
      </svg>
      <div
        ref={box}
        role="img"
        aria-label={site.name}
        className="bg-paper relative -mt-[3.9%] w-full overflow-hidden"
        style={{ aspectRatio: `${BOX_W} / ${BOX_H}`, clipPath: `url(#${clipId})` }}
      >
        <div
          ref={strip}
          className="absolute left-0"
          style={{
            top: pct((-(TILE_H - BOX_H) / 2 / BOX_H) * 100),
            width: pct((STRIP_W / BOX_W) * 100),
            height: pct((TILE_H / BOX_H) * 100),
          }}
        >
          {load ? (
            <picture>
              <source media="(max-width: 767px)" type="image/avif" srcSet={wordmarkStripSrc(1200, "avif")} />
              <source media="(max-width: 767px)" type="image/webp" srcSet={wordmarkStripSrc(1200, "webp")} />
              <source type="image/avif" srcSet={wordmarkStripSrc(2400, "avif")} />
              {/* A pre-built, pre-sized strip in AVIF/WebP: nothing for next/image to add. */}
              <img
                src={wordmarkStripSrc(2400, "webp")}
                alt=""
                decoding="async"
                draggable={false}
                onLoad={() => setLoaded(true)}
                className="block size-full transition-opacity duration-300 ease-linear"
                style={{ opacity: loaded ? 1 : 0 }}
              />
            </picture>
          ) : null}
        </div>
      </div>
    </div>
  );
}
