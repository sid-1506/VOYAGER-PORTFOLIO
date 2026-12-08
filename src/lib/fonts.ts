import { Doto, Plus_Jakarta_Sans } from "next/font/google";

/**
 * Dotted face for the contact page's service selector, and nowhere else.
 * Scoped to that component (its `variable` class sets --font-doto, which the
 * `font-dot` utility reads), so other pages never download it.
 */
export const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: "variable",
  axes: ["ROND"],
  display: "swap",
});

/**
 * The intro's lettering face: the one place it is chosen. Plus Jakarta Sans 500
 * stands in for Gilroy (closest of the open-licence candidates: double-storey a,
 * single-storey g, geometric round o). Scoped to the intro overlay only.
 *
 * The intro writes "Voyager" as hand-built single pen strokes
 * (components/brand/VoyagerLine.tsx) that take their proportions and spacing
 * from this face, so no glyph is ever set in it and the browser never downloads
 * the file; this declaration keeps the choice, weight and tracking together. To
 * switch to licensed Gilroy: replace this with next/font/local pointing at the
 * Gilroy Medium file, and re-fit the metrics and gaps at the top of
 * VoyagerLine.tsx to it.
 */
export const introFont = Plus_Jakarta_Sans({
  variable: "--font-intro",
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
});
export const INTRO_FONT = { family: "Plus Jakarta Sans", weight: 500, tracking: "-0.02em" } as const;
