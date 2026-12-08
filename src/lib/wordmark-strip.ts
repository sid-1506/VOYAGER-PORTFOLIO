/**
 * The footer wordmark's image strip (components/layout/FooterWordmark.tsx),
 * built ahead of time by scripts/build-wordmark-strip.mjs from
 * footer.wordmarkImages in content/site.ts. No imports, so the build script can
 * load this file with Node directly.
 */

/** One shared, slight desaturation, baked into the strip. */
export const WORDMARK_SATURATION = 0.65;

/** Strip widths in px: phones (≤ 767px wide) get the first, larger screens the second. */
export const WORDMARK_STRIP_SIZES = [1200, 2400] as const;

export const wordmarkStripSrc = (width: (typeof WORDMARK_STRIP_SIZES)[number], format: "avif" | "webp") =>
  `/images/voyager/wordmark-strip-${width}.${format}`;
