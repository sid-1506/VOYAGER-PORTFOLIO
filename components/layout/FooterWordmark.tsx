"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { footer, site, type CreditedImage } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * The giant footer wordmark, its letters filled with the Voyager 1 imagery
 * (background-clip: text). The images sit side by side as one strip; while the
 * footer scrolls into view the strip slides behind the letters, scrubbed 1:1
 * (`scrub: true`) from the moment the word enters until the page ends. (Measured
 * from the word, not the footer top: the footer is taller than a screen, and the
 * word sits at its bottom, so a footer-based range would spend ~40% of the slide
 * off-screen.)
 *
 * Sizes are in cqw of the wordmark's container, so the strip scales with the word.
 * The fill is attached only once the footer is within a screen of the viewport,
 * so the images never load with the top of the page.
 * Reduced motion: the main image alone, static. No background-clip: text: paper text.
 */
const TILE_H = 46; // each image's height, cqw; taller than the 36cqw word box, so no gaps
const MAIN_POSITION = "72% 45%"; // keeps the spacecraft inside the letters

type Fill = "strip" | "static";

const tone = (img: CreditedImage) => {
  const v = Math.round(img.tone.grey * 255);
  return `linear-gradient(rgb(${v} ${v} ${v}), rgb(${v} ${v} ${v}))`;
};

function stripStyle(images: readonly CreditedImage[]): CSSProperties {
  const widths = images.map((img) => (img.width / img.height) * TILE_H);
  const total = widths.reduce((a, b) => a + b, 0);
  const travel = Math.max(0, total - 100); // the word is 100cqw wide
  const layers = images.flatMap((img, i) => {
    const x = widths.slice(0, i).reduce((a, b) => a + b, 0);
    const size = `${widths[i].toFixed(3)}cqw ${TILE_H}cqw`;
    const position = `calc(${x.toFixed(3)}cqw - var(--p, 0) * ${travel.toFixed(3)}cqw) 50%`;
    return [
      { image: tone(img), size, position, blend: img.tone.blend },
      { image: `url(${img.src})`, size, position, blend: "normal" },
    ];
  });
  return {
    backgroundImage: layers.map((l) => l.image).join(", "),
    backgroundSize: layers.map((l) => l.size).join(", "),
    backgroundPosition: layers.map((l) => l.position).join(", "),
    backgroundBlendMode: layers.map((l) => l.blend).join(", "),
    backgroundRepeat: "no-repeat",
  };
}

function staticStyle(img: CreditedImage): CSSProperties {
  return {
    backgroundImage: `${tone(img)}, url(${img.src})`,
    backgroundSize: "cover",
    backgroundPosition: MAIN_POSITION,
    backgroundBlendMode: `${img.tone.blend}, normal`,
    backgroundRepeat: "no-repeat",
  };
}

export function FooterWordmark() {
  const word = useRef<HTMLParagraphElement>(null);
  const [fill, setFill] = useState<Fill | null>(null);

  // Attach the images when the footer is about a screen away.
  useEffect(() => {
    const el = word.current!;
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
      const el = word.current!;
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { "--p": 0 },
        {
          "--p": 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "max", scrub: true },
        },
      );
    },
    { scope: word },
  );

  const images = footer.wordmarkImages;
  const style = fill === "strip" ? stripStyle(images) : fill === "static" ? staticStyle(images[0]) : undefined;

  return (
    // Sized to the container width, so it never overflows.
    <div className="@container mt-20 select-none md:mt-32">
      {/* line-height 1.2 holds the whole glyph, descenders included, inside the box:
          the fill only paints inside it, and the row below can't be overlapped.
          The negative top margin keeps the cap height where the 0.95 leading had it. */}
      <p
        ref={word}
        role="img"
        aria-label={site.name}
        data-fill={fill ?? undefined}
        style={style}
        className="vy-wordmark -mt-[0.13em] text-[30cqw] leading-[1.2] tracking-tighter"
      >
        {site.name}
      </p>
    </div>
  );
}
