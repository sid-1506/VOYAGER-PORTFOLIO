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
