import type { SVGProps } from "react";

/**
 * Geometry shared by Logo.svg, LogoSpin.svg and LogoWithName.svg
 * (all use a 100×100 box for the mark):
 *  - ring: r=34, stroke 8, round caps, dasharray "170 43.6" → ~287° arc, gap top-right
 *  - dot:  r=6.5 at (77.5, 29.1), sitting in the gap
 */
export const MARK = {
  cx: 50,
  cy: 50,
  ringR: 34,
  ringStroke: 8,
  dash: "170 43.6",
  dot: { cx: 77.5, cy: 29.1, r: 6.5 },
} as const;

/**
 * The ring as a filled shape: the outline of the dashed stroke above, round caps
 * included, so it can be drawn as an outline (DrawSVG) and then filled, like the
 * intro's lettering. The dash (170) starts at 3 o'clock and runs clockwise,
 * 170/34 rad ≈ 286.5°. Outer edge from 3 o'clock to the end, round cap, inner
 * edge back, round cap.
 */
const ARC_END = MARK.dash.split(" ").map(Number)[0] / MARK.ringR; // radians
const RING_OUT = MARK.ringR + MARK.ringStroke / 2;
const RING_IN = MARK.ringR - MARK.ringStroke / 2;
const CAP_R = MARK.ringStroke / 2;
const at = (r: number, a: number) =>
  `${(MARK.cx + r * Math.cos(a)).toFixed(3)} ${(MARK.cy + r * Math.sin(a)).toFixed(3)}`;
export const MARK_RING_OUTLINE = [
  `M${at(RING_OUT, 0)}`,
  `A${RING_OUT} ${RING_OUT} 0 1 1 ${at(RING_OUT, ARC_END)}`,
  `A${CAP_R} ${CAP_R} 0 0 1 ${at(RING_IN, ARC_END)}`,
  `A${RING_IN} ${RING_IN} 0 1 0 ${at(RING_IN, 0)}`,
  `A${CAP_R} ${CAP_R} 0 0 1 ${at(RING_OUT, 0)}Z`,
].join(" ");

/** The two primitives of the mark, drawn in currentColor. Use inside an <svg>/<g>. */
export function MarkShapes() {
  return (
    <>
      <circle
        cx={MARK.cx}
        cy={MARK.cy}
        r={MARK.ringR}
        fill="none"
        stroke="currentColor"
        strokeWidth={MARK.ringStroke}
        strokeLinecap="round"
        strokeDasharray={MARK.dash}
      />
      <circle cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} fill="currentColor" />
    </>
  );
}

type SvgProps = SVGProps<SVGSVGElement> & { title?: string };

/** Static logo mark (Logo.svg). Decorative unless `title` is given. */
export function LogoMark({ title, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <MarkShapes />
    </svg>
  );
}

/**
 * LogoSpin.svg as a component: CSS rotation (1.2s linear, slower with reduced motion).
 * Used for small loading states, e.g. the contact form submit.
 * The preloader drives its own spinner with GSAP so it can ease to a stop.
 */
export function LogoSpin({ title = "Loading", ...props }: SvgProps) {
  return (
    <svg viewBox="0 0 100 100" role="img" focusable="false" {...props}>
      <title>{title}</title>
      <g className="vy-spin-ring">
        <MarkShapes />
      </g>
    </svg>
  );
}
