"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Scroll doodle: the logo's dot is a probe that draws its trajectory down the home page.
 *
 * One segment per section, all sharing one vertical "rail" so they read as one line:
 *   desktop: the rail runs through column 2 (left of all content, right of the labels)
 *   mobile:  the rail runs 8px from the right edge, inside the page padding
 * Built only from straight lines and circular arcs, measured from the live layout:
 *   "straight" — rail top to bottom
 *   "orbit"    — leaves the rail and circles the section label ([data-doodle-orbit]) 1.5×,
 *                then returns (desktop only; straight on mobile)
 *   "finale"   — ends with a full circle around [data-doodle-target] (the CTA button)
 *
 * Each segment is an SVG inside its section (which must be `relative isolate`), so it
 * inherits the section colour: ink on paper, paper on ink. Drawn with DrawSVG, a dot
 * rides the tip with MotionPath. Reduced motion: fully drawn, no dot.
 */
type Kind = "straight" | "orbit" | "finale";

const CORNER = 24; // radius of the rounded turns
const STROKE = 1.5;

const roundUp8 = (n: number) => Math.ceil(n / 8) * 8;

export function Doodle({ kind }: { kind: Kind }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);

  useGSAP(
    () => {
      const svgEl = svg.current!;
      const pathEl = path.current!;
      const dotEl = dot.current!;
      const host = svgEl.parentElement!;
      const reduced = prefersReducedMotion();
      let tl: gsap.core.Timeline | null = null;
      let lastKey = "";

      const rel = (el: Element) => {
        const r = el.getBoundingClientRect();
        const h = host.getBoundingClientRect();
        return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
      };

      const buildPath = (W: number, H: number) => {
        const cs = getComputedStyle(document.documentElement);
        const page = parseFloat(cs.getPropertyValue("--page-x")) || 16;
        const gutter = parseFloat(cs.getPropertyValue("--gutter")) || 16;
        const desktop = window.innerWidth >= 768;
        const col = (W - 2 * page - 11 * gutter) / 12;
        const x = desktop ? page + col + gutter + col / 2 : W - 8;
        const c = CORNER;
        let d = `M ${x} 0`;

        const label = host.querySelector("[data-doodle-orbit]");
        const target = host.querySelector("[data-doodle-target]");

        if (kind === "orbit" && desktop && label) {
          const L = rel(label);
          const cx = L.x + L.w / 2;
          const cy = L.y + L.h / 2;
          const r = roundUp8(L.w / 2 + 16);
          d += ` V ${cy - r - c} A ${c} ${c} 0 0 1 ${x - c} ${cy - r} H ${cx}`;
          // 1.5 turns counter-clockwise: top → left → bottom → right → top → left → bottom.
          d += ` A ${r} ${r} 0 0 0 ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx} ${cy + r}`;
          d += ` A ${r} ${r} 0 0 0 ${cx + r} ${cy} A ${r} ${r} 0 0 0 ${cx} ${cy - r}`;
          d += ` A ${r} ${r} 0 0 0 ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx} ${cy + r}`;
          d += ` H ${x - c} A ${c} ${c} 0 0 1 ${x} ${cy + r + c} V ${H}`;
        } else if (kind === "finale" && target) {
          const B = rel(target);
          const bx = B.x + B.w / 2;
          const by = B.y + B.h / 2;
          const r = roundUp8(B.w / 2 + 24);
          if (x < bx) {
            // Rail is left of the button: turn east, circle clockwise.
            d += ` V ${by - r - c} A ${c} ${c} 0 0 0 ${x + c} ${by - r} H ${bx}`;
            d += ` A ${r} ${r} 0 0 1 ${bx + r} ${by} A ${r} ${r} 0 0 1 ${bx} ${by + r}`;
            d += ` A ${r} ${r} 0 0 1 ${bx - r} ${by} A ${r} ${r} 0 0 1 ${bx} ${by - r}`;
          } else {
            // Rail is right of the button (mobile): turn west, circle counter-clockwise.
            d += ` V ${by - r - c} A ${c} ${c} 0 0 1 ${x - c} ${by - r} H ${bx}`;
            d += ` A ${r} ${r} 0 0 0 ${bx - r} ${by} A ${r} ${r} 0 0 0 ${bx} ${by + r}`;
            d += ` A ${r} ${r} 0 0 0 ${bx + r} ${by} A ${r} ${r} 0 0 0 ${bx} ${by - r}`;
          }
        } else {
          d += ` V ${H}`;
        }
        return d;
      };

      const build = () => {
        const W = host.clientWidth;
        const H = host.clientHeight;
        if (!W || !H) return;
        const d = buildPath(W, H);
        const key = `${W}x${H}:${d}`;
        if (key === lastKey) return;
        lastKey = key;

        tl?.scrollTrigger?.kill();
        tl?.kill();
        tl = null;

        svgEl.setAttribute("width", String(W));
        svgEl.setAttribute("height", String(H));
        svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
        pathEl.setAttribute("d", d);

        if (reduced) {
          gsap.set(pathEl, { drawSVG: "100%" });
          gsap.set(dotEl, { autoAlpha: 0 });
          return;
        }

        const final = kind === "finale";
        tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: host,
            start: "top 70%",
            end: final ? "bottom 95%" : "bottom 70%",
            scrub: 0.6,
            onUpdate: (self) => {
              const p = self.progress;
              dotEl.style.opacity = p > 0.002 && (p < 0.998 || final) ? "1" : "0";
            },
          },
        });
        tl.fromTo(pathEl, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 0).fromTo(
          dotEl,
          { motionPath: { path: pathEl, align: pathEl, alignOrigin: [0.5, 0.5], start: 0, end: 0 } },
          { motionPath: { path: pathEl, align: pathEl, alignOrigin: [0.5, 0.5], start: 0, end: 1 }, duration: 1 },
          0,
        );
      };

      let raf = 0;
      const schedule = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(build);
      };
      build();
      const ro = new ResizeObserver(schedule);
      ro.observe(host);
      ScrollTrigger.addEventListener("refreshInit", schedule);
      document.fonts?.ready.then(schedule);

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        ScrollTrigger.removeEventListener("refreshInit", schedule);
        tl?.scrollTrigger?.kill();
        tl?.kill();
      };
    },
    { scope: svg },
  );

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 top-0 -z-10 overflow-visible"
    >
      <path ref={path} fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <circle ref={dot} r={3.5} cx={0} cy={0} fill="currentColor" style={{ opacity: 0 }} />
    </svg>
  );
}
