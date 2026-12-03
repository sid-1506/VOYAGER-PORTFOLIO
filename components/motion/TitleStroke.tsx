"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { introPending, onIntroReveal } from "@/lib/intro";

/**
 * The short version of the home-page trajectory, for About and Contact: one
 * gesture that underlines the page title. On desktop it drops from the rail in
 * column 1, turns and runs under the title; on mobile it is a plain underline.
 * Drawn once on load (after the first-load intro, if it is playing) and the dot
 * comes to rest at the end.
 * Reduced motion: drawn, static.
 *
 * Mount inside a `relative` element that also contains the title, marked
 * [data-title-stroke].
 */
export function TitleStroke() {
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svgEl = svg.current!;
      const host = svgEl.parentElement!;
      const title = host.querySelector<HTMLElement>("[data-title-stroke]");
      const pathEl = svgEl.querySelector("path")!;
      const dot = svgEl.querySelector("circle")!;
      if (!title) return;
      let played = false;
      let tl: gsap.core.Timeline | null = null;

      const build = () => {
        // Hidden page, or the intro still covers it (it builds again on reveal).
        if (title.getClientRects().length === 0 || introPending()) return;
        const hostBox = host.getBoundingClientRect();
        // Glyph extents: union of each text node's range (the line spans are blocks).
        const range = document.createRange();
        const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
        let inkLeft = Infinity;
        let inkRight = -Infinity;
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          range.selectNodeContents(n);
          const r = range.getBoundingClientRect();
          if (r.width === 0) continue;
          inkLeft = Math.min(inkLeft, r.left);
          inkRight = Math.max(inkRight, r.right);
        }
        // Horizontal extent from the text itself; vertical from the h1 box, which
        // is not transformed while its lines rise in.
        const box = title.getBoundingClientRect();
        const text = { left: inkLeft, right: inkRight, top: box.top, bottom: box.bottom };
        const W = hostBox.width;
        const css = getComputedStyle(document.documentElement);
        const page = parseFloat(css.getPropertyValue("--page-x")) || 16;
        const gutter = parseFloat(css.getPropertyValue("--gutter")) || 16;
        const desktop = window.matchMedia("(min-width: 768px)").matches;
        const col = (W - 2 * page - 11 * gutter) / 12;
        const left = text.left - hostBox.left;
        const right = Math.min(text.right - hostBox.left + 32, W - page);
        const y = text.bottom - hostBox.top + 20;
        const R = 32;

        const d = desktop
          ? `M ${page + col / 2} ${text.top - hostBox.top + 24} V ${y - R} A ${R} ${R} 0 0 0 ${page + col / 2 + R} ${y} H ${right}`
          : `M ${left} ${y} H ${right}`;
        pathEl.setAttribute("d", d);
        svgEl.setAttribute("width", String(W));
        svgEl.setAttribute("height", String(hostBox.height));
        svgEl.setAttribute("viewBox", `0 0 ${W} ${hostBox.height}`);

        tl?.kill();
        const motion = { path: pathEl, align: pathEl, alignOrigin: [0.5, 0.5] as [number, number] };
        if (prefersReducedMotion() || played) {
          gsap.set(pathEl, { drawSVG: "100%" });
          gsap.set(dot, { autoAlpha: 1, motionPath: { ...motion, start: 1, end: 1 } });
          return;
        }
        played = true;
        tl = gsap
          .timeline({ delay: 0.5, defaults: { duration: 1.2, ease: "power3.inOut" } })
          .set(dot, { autoAlpha: 1 })
          .fromTo(pathEl, { drawSVG: "0 0" }, { drawSVG: "0 100%" }, 0)
          .fromTo(dot, { motionPath: { ...motion, start: 0, end: 0 } }, { motionPath: { ...motion, start: 0, end: 1 } }, 0);
      };

      const stopWaiting = onIntroReveal(build);
      let timer = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(build, 150);
      });
      ro.observe(host);
      return () => {
        stopWaiting();
        window.clearTimeout(timer);
        ro.disconnect();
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
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width="0"
      height="0"
    >
      <path fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" />
      <circle r={4} cx={0} cy={0} fill="currentColor" style={{ visibility: "hidden" }} />
    </svg>
  );
}
