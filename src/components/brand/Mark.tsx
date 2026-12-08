import type { SVGProps } from "react";

/**
 * Geometry shared by voyager-mark.svg, voyager-mark-spinner.svg and voyager-lockup.svg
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
 * The ring as an open arc path, for drawing it like a pen (DrawSVG). Same shape
 * as the dashed circle: the dash (170) starts at 3 o'clock and runs clockwise,
 * 170/34 rad ≈ 286.5°. Written the way a hand draws a "c": from the upper end
 * of the gap, counter-clockwise over the top and round to 3 o'clock.
 */
const ARC_END = MARK.dash.split(" ").map(Number)[0] / MARK.ringR; // radians
export const MARK_ARC_PATH = [
  `M${(MARK.cx + MARK.ringR * Math.cos(ARC_END)).toFixed(3)} ${(MARK.cy + MARK.ringR * Math.sin(ARC_END)).toFixed(3)}`,
  `A${MARK.ringR} ${MARK.ringR} 0 1 0 ${MARK.cx + MARK.ringR} ${MARK.cy}`,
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

/**
 * Static logo mark (voyager-mark.svg). Decorative unless `title` is given.
 * `turnClassName` styles the ring and the dot as one group (the nav logo turns
 * them together on hover, so the dot never leaves the gap).
 */
export function LogoMark({ title, turnClassName, ...props }: SvgProps & { turnClassName?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g className={turnClassName}>
        <MarkShapes />
      </g>
    </svg>
  );
}

/**
 * voyager-mark-spinner.svg as a component: CSS rotation (1.2s linear, slower with reduced motion).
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
