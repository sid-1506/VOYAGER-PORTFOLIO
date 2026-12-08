"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onWidthResize } from "@/lib/viewport";

/**
 * The Voyager probe's path: one continuous line down the home page, desktop
 * only (768px and up). Phones get three short one-time doodles instead
 * (components/motion/Doodle.tsx): a full-height line beside the native scrollbar
 * read as a second scrollbar, and redrawing a page-tall SVG on every scroll frame
 * is what made phones stutter.
 *
 * Rail: through the middle of grid column 1 (content starts at column 2).
 * Three gestures, measured from the live layout:
 *   start: a short line under the hero headline that turns into the rail
 *   loop:  one loop around the "Start a project" link under the work list
 *   exit:  under the closing line it sweeps out past the right edge; the dot
 *           keeps going and disappears, the line stays drawn
 *
 * Mount once as the last child of a `relative` <main>. Drawn with DrawSVG, the
 * dot rides the tip with MotionPath (transforms only), all on one timeline scrubbed 1:1 with the
 * native scroll (`scrub: true`). Rebuilt (debounced) only when the viewport
 * width changes, and once fonts and images have settled.
 * Reduced motion: the whole line, static, no dot.
 *
 * v2: where the closing section's field has half risen, the line and the dot turn
 * from ink to paper. And from the start of the line, a dotted signal line runs
 * up to Voyager 1 in the hero ([data-trajectory="probe"]), its dots travelling
 * home (CSS, .vy-signal).
 */
const STROKE = 1.25;
const DOT_R = 4;
const INK = "#0b0b0b";
const PAPER = "#eaeae7";

type Key = { scroll: number; len: number };

/** The next sibling that is laid out (skips display:none ones, such as the phone doodles). */
function nextRendered(el: Element | null | undefined) {
  let n = el?.nextElementSibling ?? null;
  while (n && n.getClientRects().length === 0) n = n.nextElementSibling;
  return n;
}

export function Trajectory() {
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svgEl = svg.current!;
      const host = svgEl.parentElement!;
      const pathEl = svgEl.querySelector<SVGPathElement>("[data-rail]")!;
      const dot = svgEl.querySelector("circle")!;
      const signal = svgEl.querySelector<SVGPathElement>("[data-signal]")!;
      const railGrad = svgEl.querySelector("#vy-rail-tone")!;
      const reduced = prefersReducedMotion();
      let tl: gsap.core.Timeline | null = null;
      let st: ScrollTrigger | null = null;
      let lastKey = "";

      const clear = () => {
        tl?.kill();
        st?.kill();
        tl = null;
        st = null;
        lastKey = "";
        pathEl.removeAttribute("d");
        signal.removeAttribute("d");
        svgEl.setAttribute("width", "0");
        svgEl.setAttribute("height", "0");
      };

      const build = () => {
        if (!window.matchMedia("(min-width: 768px)").matches) return clear();
        const anchors = (["start", "loop", "exit"] as const).map((name) =>
          host.querySelector<HTMLElement>(`[data-trajectory="${name}"]`),
        );
        // Missing, or the page is hidden (Activity keeps it in the DOM).
        if (anchors.some((a) => !a || a.getClientRects().length === 0)) return;
        const [startEl, loopEl, exitEl] = anchors as HTMLElement[];

        const hostBox = host.getBoundingClientRect();
        const W = hostBox.width;
        const H = hostBox.height;
        // Layout viewport height: stable while mobile browser bars show and hide.
        const vh = document.documentElement.clientHeight;
        const key = `${W}|${H}|${vh}`;
        if (key === lastKey) return;
        lastKey = key;

        const rel = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - hostBox.left, y: r.top - hostBox.top, w: r.width, h: r.height };
        };

        /* ---------- geometry ---------- */
        const css = getComputedStyle(document.documentElement);
        const page = parseFloat(css.getPropertyValue("--page-x")) || 16;
        const gutter = parseFloat(css.getPropertyValue("--gutter")) || 16;
        const col = (W - 2 * page - 11 * gutter) / 12;
        const railX = page + col / 2;
        const R = 32; // corner radius

        const parts: string[] = [];
        const marks: number[] = []; // path lengths at each keyframe
        const lengthNow = () => {
          pathEl.setAttribute("d", parts.join(" "));
          return pathEl.getTotalLength();
        };

        // (a) start: a short line under the headline, turning down into the rail.
        const h1 = rel(startEl);
        const next = nextRendered(startEl.parentElement);
        const nextTop = next ? rel(next).y : h1.y + h1.h + 96;
        const yU = h1.y + h1.h + (nextTop - h1.y - h1.h) * 0.45;
        const x0 = h1.x + Math.min(200, h1.w * 0.25);
        parts.push(`M ${x0} ${yU}`, `H ${railX + R}`, `A ${R} ${R} 0 0 0 ${railX} ${yU + R}`);
        marks.push(lengthNow());

        // (b) loop around the link: S-curve in, one full turn, S-curve back out.
        const l = rel(loopEl);
        const cx = l.x + l.w / 2;
        const cy = l.y + l.h / 2;
        const ry = l.h / 2 + 18;
        const rx = Math.min(l.w / 2 + 28, cx - 2);
        const nx = cx - rx; // near side of the loop, facing the rail
        const fx = cx + rx;
        const k = Math.max(ry * 2.2, 96);
        const sweep = 0; // leave the near side heading down
        parts.push(`V ${cy - k}`);
        marks.push(lengthNow());
        parts.push(
          `C ${railX} ${cy - k / 2} ${nx} ${cy - k / 2} ${nx} ${cy}`,
          `A ${rx} ${ry} 0 0 ${sweep} ${fx} ${cy}`,
          `A ${rx} ${ry} 0 0 ${sweep} ${nx} ${cy}`,
          `C ${nx} ${cy + k / 2} ${railX} ${cy + k / 2} ${railX} ${cy + k}`,
        );
        marks.push(lengthNow());

        // (c) exit: down the rail to under the closing line, turn right, out of the screen.
        const q = rel(exitEl);
        const after = nextRendered(exitEl);
        const afterTop = after ? rel(after).y : q.y + q.h + 120;
        const yX = q.y + q.h + (afterTop - q.y - q.h) * 0.5;
        parts.push(`V ${yX - R}`);
        marks.push(lengthNow());
        parts.push(`A ${R} ${R} 0 0 0 ${railX + R} ${yX}`, `H ${W + 120}`);
        marks.push(lengthNow());
        const total = marks[marks.length - 1];

        svgEl.setAttribute("width", String(W));
        svgEl.setAttribute("height", String(H));
        svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);

        /* ---------- v2: tone and signal ---------- */
        // Ink on the paper, paper on the closing field. The field starts a little
        // above the section and rises to just short of its line; the rail changes
        // tone where the field is half in.
        const closing = exitEl.closest("section");
        const field = closing?.querySelector<HTMLElement>(".vy-closing-field");
        let fieldY = H;
        if (closing) {
          const top = rel(closing).y;
          const fieldTop = field ? rel(field).y : top;
          const lineY = top + (parseFloat(getComputedStyle(closing).paddingTop) || 280);
          fieldY = fieldTop + (lineY - fieldTop) * 0.46;
        }
        railGrad.setAttribute("y2", String(H));
        const [inkStop, paperStop] = Array.from(railGrad.querySelectorAll("stop"));
        inkStop.setAttribute("offset", String(Math.min(1, Math.max(0, (fieldY - 70) / H))));
        paperStop.setAttribute("offset", String(Math.min(1, Math.max(0, (fieldY + 70) / H))));

        // The signal: from where the line starts, a long easy curve up to the probe.
        const probeEl = host.querySelector<HTMLElement>('[data-trajectory="probe"]');
        if (probeEl && probeEl.getClientRects().length > 0) {
          const p = rel(probeEl);
          const ex = p.x - 6;
          const ey = p.y + p.h * 0.6;
          const dx = ex - x0;
          const dy = yU - ey;
          signal.setAttribute(
            "d",
            `M ${x0} ${yU} C ${x0 + dx * 0.48} ${yU} ${x0 + dx * 0.74} ${yU - dy * 0.24} ${ex} ${ey}`,
          );
        } else {
          signal.removeAttribute("d");
        }

        /* ---------- motion ---------- */
        tl?.kill();
        st?.kill();
        tl = null;
        st = null;

        if (reduced) {
          gsap.set(pathEl, { drawSVG: "100%" });
          signal.classList.remove("vy-signal");
          gsap.set(dot, { autoAlpha: 0 });
          return;
        }

        // Scroll positions (page px) at which the tip reaches each mark. The tip
        // runs about 60% down the viewport; the loop and the exit get extra scroll
        // so they are drawn while they are on screen.
        const top = host.getBoundingClientRect().top + window.scrollY;
        const T = vh * 0.6;
        const maxScroll = document.documentElement.scrollHeight - vh;
        const raw = [
          0,
          top + cy - k - T,
          top + cy + k - T + vh * 0.2,
          top + yX - R - vh * 0.7,
          top + yX - R - vh * 0.7 + vh * 0.45,
        ];
        const keys: Key[] = [];
        raw.forEach((s, i) => {
          const prev = keys[i - 1]?.scroll ?? -1;
          keys.push({ scroll: Math.max(prev + 1, Math.min(s, maxScroll - (raw.length - 1 - i))), len: marks[i] });
        });

        tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        for (let i = 0; i < keys.length - 1; i++) {
          const a = keys[i];
          const b = keys[i + 1];
          const duration = b.scroll - a.scroll;
          tl.fromTo(pathEl, { drawSVG: `0 ${a.len}` }, { drawSVG: `0 ${b.len}`, duration }, a.scroll);
          tl.to(
            dot,
            {
              motionPath: { path: pathEl, align: pathEl, alignOrigin: [0.5, 0.5], start: a.len / total, end: b.len / total },
              duration,
              immediateRender: i === 0,
            },
            a.scroll,
          );
        }
        // The dot turns paper as it crosses into the quote's field, on the rail
        // (keys 2 → 3, straight down, so its height is linear in scroll there).
        const yA = cy + k;
        const yB = yX - R;
        if (fieldY > yA && fieldY < yB) {
          const at = keys[2].scroll + ((fieldY - yA) / (yB - yA)) * (keys[3].scroll - keys[2].scroll);
          gsap.set(dot, { attr: { fill: INK } });
          tl.set(dot, { attr: { fill: PAPER } }, at);
        }
        gsap.set(dot, { autoAlpha: 1 });
        st = ScrollTrigger.create({
          start: 0,
          end: keys[keys.length - 1].scroll,
          scrub: true,
          animation: tl,
        });
      };

      build();
      // Late layout shifts (web font swap, images) move the anchors: rebuild once
      // after each. The key check skips the rebuild when nothing moved.
      const settle = () => build();
      document.fonts?.ready.then(settle).catch(() => {});
      if (document.readyState !== "complete") window.addEventListener("load", settle, { once: true });
      const stopResize = onWidthResize(build);

      return () => {
        stopResize();
        window.removeEventListener("load", settle);
        tl?.kill();
        st?.kill();
      };
    },
    { scope: svg },
  );

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 top-0 z-10 hidden overflow-visible md:block"
      width="0"
      height="0"
    >
      <defs>
        <linearGradient id="vy-rail-tone" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.98" stopColor={INK} />
          <stop offset="0.99" stopColor={PAPER} />
        </linearGradient>
        {/* Along the signal: ink on the paper, paper by the time it reaches the probe. */}
        <linearGradient id="vy-signal-tone" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={INK} stopOpacity="0.55" />
          <stop offset="0.55" stopColor={INK} stopOpacity="0.45" />
          <stop offset="0.8" stopColor={PAPER} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <path
        data-signal
        className="vy-signal"
        fill="none"
        stroke="url(#vy-signal-tone)"
        strokeWidth={1.2}
        strokeDasharray="2 7"
        strokeLinecap="round"
      />
      <path
        data-rail
        fill="none"
        stroke="url(#vy-rail-tone)"
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle r={DOT_R} cx={0} cy={0} fill="currentColor" style={{ visibility: "hidden" }} />
    </svg>
  );
}
