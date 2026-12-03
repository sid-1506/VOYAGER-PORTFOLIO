"use client";

import { useRef, useState } from "react";
import { MARK, MARK_ARC_PATH } from "@/components/brand/Mark";
import { VOYAGER_SCRIPT } from "@/components/brand/VoyagerScript";
import { intro } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { INTRO_DONE_EVENT, introPhase, setIntroPhase } from "@/lib/intro";

/**
 * Intro on every full page load (direct visits and reloads, any page); never on
 * client-side navigation or a back/forward restore. See lib/intro.ts for the
 * phases and the boot script that decides it.
 *
 *   0.0  ink screen, "Voyager" and "Mumbai, India" fade in at the bottom corners
 *   0.2  the logo ring draws itself like a pen stroke, the dot pops in
 *   1.0  the mark slides left to make room
 *   1.4  "Voyager" is written beside it in one cursive line (V, pen lift, oyager)
 *   2.8  hold
 *   3.1  staircase exit: the ink breaks into columns of different widths that
 *        rise away one after another, left to right, revealing the page; the mark
 *        flies into the nav logo and hands over to it. Page entrances start as
 *        the columns clear.
 *
 * Any click, key, wheel or touch skips to a 0.4s exit. Reduced motion: the
 * finished lockup, still, for 0.6s, then a 0.3s fade.
 *
 * Two fixed layers, both aria-hidden: the ink overlay (columns, word, labels)
 * and above it the mark on its own, blended with `difference` in a colour chosen
 * so it reads paper over the ink and ink over the paper page (see globals.css).
 * The overlay is server-rendered; CSS shows it only while <html data-intro> says
 * so, which the boot script sets before the first paint.
 */

/** All timings in seconds. Tune here. */
const T = {
  ringAt: 0.2,
  ring: 0.8, // 0.2 → 1.0, power2.inOut
  dot: 0.35, // back.out pop, starting just before the ring ends
  slideAt: 1.0,
  slide: 0.4, // 1.0 → 1.4
  writeAt: 1.4,
  write: 1.4, // 1.4 → 2.8, both strokes, split by length so the pen speed is even
  penLift: 0.06, // between the V and "oyager"
  exitAt: 3.1, // after a 0.3s hold
  bands: 0.6, // each column's rise
  bandStagger: 0.055, // 6 columns → the exit ends at ≈ 3.98s
  flight: 0.75, // mark → nav logo
  fadeOut: 0.2, // word and labels, at the start of the exit
  revealAfter: 0.25, // page entrances start this far into the exit
  skipExit: 0.4, // the whole exit when skipped
  reducedHold: 0.6,
  reducedFade: 0.3,
} as const;

/**
 * Column widths (%), left to right. Different widths so the retreating edge
 * steps unevenly. Portrait screens get fewer, wider columns.
 */
const BANDS = {
  wide: [15, 19, 14, 20, 16, 16],
  narrow: [22, 30, 24, 24],
} as const;

/* Lockup geometry, in lockup units (u, see .vy-intro-* in globals.css). The ring
   is 176u across (68 mark units → 1 mark unit = 176/68 u). */
const MARK_SCALE = 176 / 68;
/** Pen weight: 5.3u ≈ 3px when the lockup is 576px wide (40vw at 1440). */
const PEN = 5.3;
const RING_PEN = PEN / MARK_SCALE;

function Bands({ widths, className }: { widths: readonly number[]; className: string }) {
  let left = 0;
  return widths.map((w, i) => {
    const style = { left: `${left}%`, width: `calc(${w}% + 1px)` };
    left += w;
    return <div key={i} data-band className={`absolute inset-y-0 bg-ink ${className}`} style={style} />;
  });
}

export function Intro() {
  const [gone, setGone] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const markLayer = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      if (introPhase() !== "play") {
        setGone(true);
        return;
      }
      const safe = contextSafe!;
      const html = document.documentElement;
      // Every run starts at the top (the boot script has turned scroll restoration off).
      window.scrollTo(0, 0);

      const el = overlay.current!;
      const layer = markLayer.current!;
      const mark = layer.querySelector("svg")!;
      const ring = mark.querySelector("[data-ring]")!;
      const dot = mark.querySelector("[data-dot]")!;
      const word = el.querySelector<SVGSVGElement>("[data-word]")!;
      const strokes = Array.from(word.querySelectorAll("path"));
      const labels = el.querySelector("[data-labels]")!;
      const bands = () => Array.from(el.querySelectorAll<HTMLElement>("[data-band]")).filter((b) => b.getClientRects().length > 0);

      let exiting = false;
      let finished = false;
      let tl: gsap.core.Timeline | null = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        html.removeAttribute("data-intro-flight");
        setIntroPhase("done"); // the boot script puts the previous scrollRestoration back
        // ScrollTrigger cached scrollRestoration when it loaded (while the intro had it
        // on "manual") and re-applies that on every refresh: hand it the restored value.
        ScrollTrigger.clearScrollMemory(history.scrollRestoration);
        setGone(true);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };

      /* ---------- Reduced motion: the finished lockup, then a fade ---------- */
      if (prefersReducedMotion()) {
        gsap.set([mark, word], { visibility: "visible" });
        const fade = safe(() => {
          if (exiting) return;
          exiting = true;
          setIntroPhase("reveal");
          gsap.to([el, layer], { autoAlpha: 0, duration: T.reducedFade, ease: "none", onComplete: finish });
        });
        const call = gsap.delayedCall(T.reducedHold, fade);
        const skip = () => {
          call.kill();
          fade();
        };
        return listen(skip, finish);
      }

      /* ---------- Full sequence ---------- */
      html.setAttribute("data-intro-flight", ""); // hides the nav mark until the hand-over

      const box = mark.getBoundingClientRect();
      gsap.set(mark, { x: window.innerWidth / 2 - (box.left + box.width / 2), visibility: "visible" });
      gsap.set(ring, { drawSVG: "0% 0%", visibility: "hidden" });
      gsap.set(dot, { scale: 0, svgOrigin: `${MARK.dot.cx} ${MARK.dot.cy}` });
      gsap.set(word, { visibility: "visible" });
      gsap.set(strokes, { drawSVG: "0% 0%", visibility: "hidden" });

      const [lenV, lenWord] = VOYAGER_SCRIPT.lengths;
      const pen = T.write - T.penLift;
      const tV = (pen * lenV) / (lenV + lenWord);
      const tWord = pen - tV;
      const tWordAt = T.writeAt + tV + T.penLift;

      const exit = safe((fast: boolean) => {
        if (exiting) return;
        exiting = true;
        tl?.kill();
        el.style.pointerEvents = "none";

        const cols = bands();
        const colDur = fast ? 0.28 : T.bands;
        const stagger = fast ? (T.skipExit - colDur) / Math.max(1, cols.length - 1) : T.bandStagger;
        const flight = fast ? T.skipExit - 0.02 : T.flight;
        const out = gsap.timeline({ onComplete: finish });

        // A skipped intro finishes the mark on its way to the nav.
        out.to(ring, { drawSVG: "0% 100%", visibility: "visible", duration: fast ? 0.15 : 0, ease: "power2.out" }, 0);
        out.to(dot, { scale: 1, duration: fast ? 0.15 : 0 }, 0);
        out.to([word, labels], { autoAlpha: 0, duration: fast ? 0.15 : T.fadeOut, ease: "power1.out" }, 0);
        // power2 (not power3): the columns are visibly moving from the first frame.
        out.to(cols, { yPercent: -100, duration: colDur, stagger, ease: "power2.inOut" }, 0);
        out.call(() => setIntroPhase("reveal"), [], fast ? 0.1 : T.revealAfter);

        // Fly into the nav logo: measured now, as a transform from where it is.
        const nav = document.querySelector("[data-nav-mark]");
        if (nav && nav.getClientRects().length > 0) {
          const from = mark.getBoundingClientRect();
          const to = nav.getBoundingClientRect();
          const x = gsap.getProperty(mark, "x") as number;
          const y = gsap.getProperty(mark, "y") as number;
          gsap.set(mark, { transformOrigin: "0 0" });
          out.to(
            mark,
            { x: x + to.left - from.left, y: y + to.top - from.top, scale: to.width / from.width, duration: flight, ease: "power3.inOut" },
            0,
          );
          // From the pen weight to the logo's own ring weight, so it lands identical.
          out.to(ring, { attr: { "stroke-width": MARK.ringStroke }, duration: flight, ease: "power3.inOut" }, 0);
        } else {
          out.to(mark, { autoAlpha: 0, duration: T.fadeOut }, 0);
        }
      });

      tl = gsap
        .timeline()
        .set(ring, { visibility: "visible" }, T.ringAt)
        .to(ring, { drawSVG: "0% 100%", duration: T.ring, ease: "power2.inOut" }, T.ringAt)
        .to(dot, { scale: 1, duration: T.dot, ease: "back.out(2.6)" }, T.ringAt + T.ring - 0.05)
        .to(mark, { x: 0, duration: T.slide, ease: "power3.inOut" }, T.slideAt)
        .set(strokes[0], { visibility: "visible" }, T.writeAt)
        .to(strokes[0], { drawSVG: "0% 100%", duration: tV, ease: "power1.inOut" }, T.writeAt)
        .set(strokes[1], { visibility: "visible" }, tWordAt)
        .to(strokes[1], { drawSVG: "0% 100%", duration: tWord, ease: "sine.inOut" }, tWordAt)
        .add(() => exit(false), T.exitAt);

      return listen(() => exit(true), finish);
    },
    { dependencies: [] },
  );

  if (gone) return null;

  return (
    <>
      <div ref={overlay} aria-hidden="true" className="vy-intro-layer fixed inset-0 z-80 text-paper">
        <Bands widths={BANDS.wide} className="hidden md:block" />
        <Bands widths={BANDS.narrow} className="md:hidden" />

        <svg
          data-word
          viewBox={VOYAGER_SCRIPT.viewBox}
          fill="none"
          stroke="currentColor"
          strokeWidth={PEN}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="vy-intro-word overflow-visible"
          style={{ visibility: "hidden" }}
        >
          {VOYAGER_SCRIPT.strokes.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>

        <div data-labels className="absolute inset-x-0 bottom-0">
          <div className="vy-intro-labels px-page flex items-end justify-between pb-[calc(var(--page-x)+env(safe-area-inset-bottom))] text-[15px] leading-tight">
            <span>{intro.cornerLeft}</span>
            <span>{intro.cornerRight}</span>
          </div>
        </div>
      </div>

      <div ref={markLayer} aria-hidden="true" className="vy-intro-layer vy-intro-marklayer pointer-events-none fixed inset-0 z-81">
        <svg viewBox="0 0 100 100" className="vy-intro-mark overflow-visible" style={{ visibility: "hidden" }}>
          <path data-ring d={MARK_ARC_PATH} fill="none" stroke="currentColor" strokeWidth={RING_PEN} strokeLinecap="round" />
          <circle data-dot cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} fill="currentColor" />
        </svg>
      </div>
    </>
  );
}

/**
 * Skip on any click, key, wheel or touch. Tab is swallowed until the intro is
 * gone, so focus never lands on the page behind it. Also ends with the boot
 * script's safety timeout. Returns the cleanup.
 */
function listen(skip: () => void, finish: () => void) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") e.preventDefault();
    skip();
  };
  const opts = { passive: true } as const;
  window.addEventListener("pointerdown", skip);
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", skip, opts);
  window.addEventListener("touchstart", skip, opts);
  window.addEventListener(INTRO_DONE_EVENT, finish);
  return () => {
    window.removeEventListener("pointerdown", skip);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("wheel", skip);
    window.removeEventListener("touchstart", skip);
    window.removeEventListener(INTRO_DONE_EVENT, finish);
  };
}
