"use client";

import { useEffect, useId, useRef, useState } from "react";
import { footer, site, type CreditedImage } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * The giant footer wordmark, its letters filled with the Voyager 1 imagery.
 *
 * One inline SVG: the word is a <text> used as a <clipPath>, and the images sit
 * under it as one horizontal strip. Imagery shows only through the letter shapes;
 * everything outside them is the footer's ink. While the word scrolls into view
 * the strip slides inside the letters, scrubbed 1:1 (`scrub: true`) from the
 * moment the word enters until the page ends.
 *
 * Units: the viewBox is 100 wide, so 1 unit = 1% of the footer content width, the
 * same scale as the earlier HTML wordmark (font-size 30cqw, line-height 1.2, a
 * 36-unit box). The descenders sit inside that box, clear of the row below.
 *
 * Images attach once the footer is about a screen away; until then the letters
 * are paper. Reduced motion: the main image alone, static.
 */
const FONT_SIZE = 30;
const BOX_H = 36; // line-height 1.2
const BASELINE = 28.8; // where a 1.2 line box puts the baseline (SF Pro and Inter)
const TILE_H = 46; // each image's height; taller than the box, so no gaps
const SATURATION = 0.65; // one shared, slight desaturation

type Fill = "strip" | "static";

/** Output levels: x → floor + (ceiling − floor)·x. */
function toneTransfer(img: CreditedImage) {
  const { floor, ceiling } = img.tone;
  return { slope: ceiling - floor, intercept: floor };
}

export function FooterWordmark() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const strip = useRef<SVGGElement>(null);
  const [fill, setFill] = useState<Fill | null>(null);

  const images = footer.wordmarkImages;
  const widths = images.map((img) => (img.width / img.height) * TILE_H);
  const travel = Math.max(0, widths.reduce((a, b) => a + b, 0) - 100);

  // Attach the images when the footer is about a screen away.
  useEffect(() => {
    const el = svg.current!;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setFill(prefersReducedMotion() ? "static" : "strip");
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        strip.current,
        { x: 0 },
        {
          x: -travel,
          ease: "none",
          scrollTrigger: { trigger: svg.current, start: "top bottom", end: "max", scrub: true },
        },
      );
    },
    { scope: svg },
  );

  const clipId = `${uid}-word`;
  const filterId = (i: number) => `${uid}-tone-${i}`;
  const offsets = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));

  // Reduced motion: the main image fills the box, held a little above centre.
  const main = images[0];
  const mainH = (main.height / main.width) * 100;

  return (
    // -3.9% (of the width) keeps the cap height where the earlier wordmark had it.
    <div className="mt-20 select-none md:mt-32">
      <svg
        ref={svg}
        viewBox={`0 0 100 ${BOX_H}`}
        role="img"
        aria-label={site.name}
        className="-mt-[3.9%] block h-auto w-full"
      >
        <defs>
          <clipPath id={clipId}>
            <text x="0" y={BASELINE} fontSize={FONT_SIZE} className="font-sans tracking-tighter">
              {site.name}
            </text>
          </clipPath>
          {images.map((img, i) => {
            const t = toneTransfer(img);
            return (
              <filter key={img.src} id={filterId(i)} colorInterpolationFilters="sRGB">
                <feColorMatrix type="saturate" values={String(SATURATION)} />
                <feComponentTransfer>
                  <feFuncR type="linear" slope={t.slope} intercept={t.intercept} />
                  <feFuncG type="linear" slope={t.slope} intercept={t.intercept} />
                  <feFuncB type="linear" slope={t.slope} intercept={t.intercept} />
                </feComponentTransfer>
              </filter>
            );
          })}
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Paper letters until the images arrive. */}
          <rect x="0" y="0" width="100" height={BOX_H} className="fill-paper" />
          <g ref={strip}>
            {fill === "strip"
              ? images.map((img, i) => (
                  <image
                    key={img.src}
                    href={img.src}
                    x={offsets[i]}
                    y={(BOX_H - TILE_H) / 2}
                    width={widths[i]}
                    height={TILE_H}
                    preserveAspectRatio="none"
                    filter={`url(#${filterId(i)})`}
                  />
                ))
              : null}
            {fill === "static" ? (
              <image
                href={main.src}
                x="0"
                y={-(mainH - BOX_H) * 0.45}
                width="100"
                height={mainH}
                preserveAspectRatio="none"
                filter={`url(#${filterId(0)})`}
              />
            ) : null}
          </g>
        </g>
      </svg>
    </div>
  );
}
