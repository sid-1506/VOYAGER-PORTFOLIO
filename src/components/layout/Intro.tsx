"use client";

import { useRef, useState, type CSSProperties } from "react";
import { FloatingProbe } from "@/components/brand/Field";
import { MARK, MARK_ARC_PATH } from "@/components/brand/Mark";
import { VOYAGER_LINE } from "@/components/brand/VoyagerLine";
import { intro } from "@/content/site";
import { introFont } from "@/lib/fonts";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { INTRO_DONE_EVENT, introPhase, rearmIntroSafety, setIntroPhase } from "@/lib/intro";

/**
 * Intro on every full page load (direct visits and reloads, any page); never on
 * client-side navigation or a back/forward restore. See lib/intro.ts for the
 * phases and the boot script that decides it.
 *
 *   0.0  ink screen, "Voyager" and "Mumbai, India" fade in at the bottom corners
 *   0.2  the ring draws itself as one pen line, the dot pops in
 *   1.0  the mark slides left to make room
 *   1.4  "Voyager" is written beside it, V o y a g e r, in monoline pen strokes
 *        (one or two per letter) at an even pen speed, and stays a line
 *   2.8  hold
 *   3.1  staircase exit: the ink breaks into columns of different widths that
 *        rise away one after another, left to right, revealing the page; the mark
 *        flies into the nav logo and hands over to it. Page entrances start as
 *        the columns clear.
 *
 * Any click, key, wheel or touch skips to a 0.4s exit. Reduced motion: the
 * finished lockup, still, for 0.6s, then a 0.3s fade.
 *
 * Phones: the sequence is JS, so it can only start once the page has hydrated,
 * and the first frames after that are busy (effects, chunks, decoding). So it
 * waits for the frames to settle before the ring starts (at most SETTLE_MS),
 * and long stalls during it pause the pen instead of making it jump. If the page
 * took so long to load that the intro would start after LATE_START_MS, the ink
 * has already been up long enough: it goes straight to the short exit. Once it
 * starts it re-arms the boot script's safety timeout for its own run, so a late
 * start is never cut off mid-word. While it plays, the page under the ink keeps
 * its looping animations paused (globals.css), and the mark only blends with
 * `difference` from the end of the writing on, when it is about to fly.
 *
 * Size: "Voyager"'s cap height is --cap (globals.css, .vy-intro-layer); the
 * ring's outer diameter equals it, and everything else follows from it. Ring
 * and letters share one stroke weight (LINE_STROKE in VoyagerLine.tsx).
 *
 * Two fixed layers, both aria-hidden: the ink overlay (columns, word, labels)
 * and above it the mark on its own, blended with `difference` in a colour chosen
 * so it reads paper over the ink and ink over the paper page (see globals.css).
 * The overlay is server-rendered; CSS shows it only while <html data-intro> says
 * so, which the boot script sets before the first paint.
 *
 * v2: the ink carries the signal field (blue from the top right, a little from
 * the bottom left; the centre, where the mark blends, stays ink). Each column
 * holds its own slice of it, so the field leaves with the columns. Voyager 1
 * drifts high on the right and fades with the labels. Each column also trails a
 * lit signal edge, parked below the screen until the exit: the page under the
 * intro is dark too (all of it on phones), so without it the columns would leave
 * unseen and the exit would read as a cut.
 */

/** All timings in seconds. Tune here. */
const T = {
  ringAt: 0.2,
  ring: 0.75, // 0.2 → 0.95, power2.inOut
  dot: 0.35, // back.out pop, starting just before the ring ends
  slideAt: 1.0,
  slide: 0.4, // 1.0 → 1.4
  writeAt: 1.4,
  write: 1.4, // 1.4 → 2.8, all the strokes, split by length so the pen speed is even
  overlap: 0.04, // each stroke starts this much before the last one ends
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

/** The whole run, from the ring to the last column, plus room: the re-armed hard stop. */
const RUN_MS = (T.exitAt + T.bands + T.bandStagger * 5 + T.flight + 2) * 1000;
/** Longest wait for the frames to settle after hydration before the ring starts. */
const SETTLE_MS = 500;
/** Starting later than this after the document began: skip to the short exit. */
const LATE_START_MS = 3000;
/** A frame longer than this is a stall: the timeline treats it as one 33ms frame. */
const STALL_MS = 100;

/**
 * Column widths (%), left to right. Different widths so the retreating edge
 * steps unevenly. Portrait screens get fewer, wider columns.
 */
const BANDS = {
  wide: [15, 19, 14, 20, 16, 16],
  narrow: [22, 30, 24, 24],
} as const;

/** Space between the ring and the V, in cap heights. */
const GAP = 0.36;

const W = VOYAGER_LINE;
/* The ring is drawn with the letters' stroke weight (a share of the cap height),
   in mark units: its centre-line radius stays 34, so its outer diameter is
   68 + RING_PEN mark units, and that is one cap height. It thickens to the
   logo's own weight (8) on its way into the nav. */
const PEN_SHARE = W.stroke / W.cap;
const RING_PEN = (2 * MARK.ringR * PEN_SHARE) / (1 - PEN_SHARE);
const RING_OUTER = 2 * MARK.ringR + RING_PEN;

/* Lockup geometry, in cap heights (multiplied by --cap in globals.css). */
const LOCKUP = {
  "--lock-w": 1 + GAP + W.width / W.cap,
  "--word-x": 1 + GAP,
  "--word-w": W.width / W.cap,
  "--word-h": W.height / W.cap,
  "--mark-box": 100 / RING_OUTER,
  "--mark-in": (MARK.cx - RING_OUTER / 2) / RING_OUTER,
} as CSSProperties;

const PEN_LINE = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Bands({ widths, className }: { widths: readonly number[]; className: string }) {
  let left = 0;
  return widths.map((w, i) => {
    const style = { left: `${left}%`, width: `calc(${w}% + 1px)` };
    const field = { left: `${-left}vw` };
    left += w;
    return (
      <div key={i} data-band className={`vy-intro-band absolute top-0 overflow-hidden bg-ink ${className}`} style={style}>
        <div className="vy-intro-field" style={field} />
        <div className="vy-intro-edge" />
      </div>
    );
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
      const probe = el.querySelector("[data-intro-probe]")!;
      const bands = () => Array.from(el.querySelectorAll<HTMLElement>("[data-band]")).filter((b) => b.getClientRects().length > 0);

      let exiting = false;
      let finished = false;
      // The intro's input listeners. They come off as soon as it finishes: this
      // component stays mounted (it only renders nothing), so an unmount cleanup
      // alone would leave Tab swallowed for the rest of the visit.
      let stopListening = () => {};
      let tl: gsap.core.Timeline | null = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        stopListening();
        gsap.ticker.lagSmoothing(500, 33); // GSAP's default again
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
        rearmIntroSafety(RUN_MS);
        const call = gsap.delayedCall(T.reducedHold, fade);
        const skip = () => {
          call.kill();
          fade();
        };
        stopListening = listen(skip, finish);
        return stopListening;
      }

      /* ---------- Full sequence ---------- */
      html.setAttribute("data-intro-flight", ""); // hides the nav mark until the hand-over

      const box = mark.getBoundingClientRect();
      gsap.set(mark, { x: window.innerWidth / 2 - (box.left + box.width / 2), visibility: "visible" });
      // Hidden until each starts: a zero-length round-capped line would show a dot.
      gsap.set(ring, { drawSVG: "0% 0%", visibility: "hidden" });
      gsap.set(dot, { scale: 0, svgOrigin: `${MARK.dot.cx} ${MARK.dot.cy}` });
      gsap.set(word, { visibility: "visible" });
      gsap.set(strokes, { drawSVG: "0% 0%", visibility: "hidden" });

      // Each stroke's time is its share of the total length: one even pen speed.
      const lengths = strokes.map((p) => p.getTotalLength());
      const total = lengths.reduce((a, b) => a + b, 0);
      const pen = T.write + T.overlap * (strokes.length - 1);

      const exit = safe((fast: boolean) => {
        if (exiting) return;
        exiting = true;
        tl?.kill();
        el.style.pointerEvents = "none";
        layer.classList.add("vy-blend");

        const cols = bands();
        const colDur = fast ? 0.28 : T.bands;
        const stagger = fast ? (T.skipExit - colDur) / Math.max(1, cols.length - 1) : T.bandStagger;
        const flight = fast ? T.skipExit - 0.02 : T.flight;
        const out = gsap.timeline({ onComplete: finish });

        // A skipped intro finishes the mark on its way to the nav.
        out.to(ring, { drawSVG: "0% 100%", visibility: "visible", duration: fast ? 0.15 : 0, ease: "power2.out" }, 0);
        out.to(dot, { scale: 1, duration: fast ? 0.15 : 0 }, 0);
        out.to([word, labels, probe], { autoAlpha: 0, duration: fast ? 0.15 : T.fadeOut, ease: "power1.out" }, 0);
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
        .timeline({ paused: true })
        .set(ring, { visibility: "visible" }, T.ringAt)
        .to(ring, { drawSVG: "0% 100%", duration: T.ring, ease: "power2.inOut" }, T.ringAt)
        .to(dot, { scale: 1, duration: T.dot, ease: "back.out(2.6)" }, T.ringAt + T.ring - 0.05)
        .to(mark, { x: 0, duration: T.slide, ease: "power3.inOut" }, T.slideAt);
      // Writing order, stroke after stroke, each overlapping the last a little.
      let at = T.writeAt;
      strokes.forEach((stroke, i) => {
        const dur = (pen * lengths[i]) / total;
        tl!
          .set(stroke, { visibility: "visible" }, at)
          .to(stroke, { drawSVG: "0% 100%", duration: dur, ease: "power1.inOut" }, at);
        at += dur - T.overlap;
      });
      // The writing is done and the mark still sits on ink: switch the blend on now,
      // ahead of the exit, so the switch never lands on a frame where things move.
      tl.call(() => layer.classList.add("vy-blend"), [], T.writeAt + T.write + 0.1);
      tl.add(() => exit(false), T.exitAt);

      const unlisten = listen(() => exit(true), finish);
      gsap.ticker.lagSmoothing(STALL_MS, 33);
      rearmIntroSafety(RUN_MS);

      let cancelSettle = () => {};
      if (performance.now() > LATE_START_MS) {
        exit(true);
      } else {
        cancelSettle = whenSettled(() => {
          if (exiting) return;
          rearmIntroSafety(RUN_MS);
          tl!.play(0);
        });
      }

      stopListening = () => {
        cancelSettle();
        unlisten();
      };
      return stopListening;
    },
    { dependencies: [] },
  );

  if (gone) return null;

  return (
    <>
      <div
        ref={overlay}
        aria-hidden="true"
        className={`vy-intro-layer ${introFont.variable} fixed inset-0 z-80 text-paper`}
        style={LOCKUP}
      >
        <Bands widths={BANDS.wide} className="hidden md:block" />
        <Bands widths={BANDS.narrow} className="md:hidden" />

        <svg
          data-word
          viewBox={`0 0 ${W.width} ${W.height}`}
          className="vy-intro-word overflow-visible"
          style={{ visibility: "hidden" }}
        >
          {W.letters.flatMap((strokes, i) =>
            strokes.map((d, j) => <path key={`${i}-${j}`} d={d} {...PEN_LINE} strokeWidth={W.stroke} />),
          )}
        </svg>

        <div data-intro-probe className="absolute right-[12vw] top-[14vh] md:right-[18vw] md:top-[16vh]">
          <FloatingProbe probeClassName="w-[46px] md:w-[60px] opacity-90" />
        </div>

        <div data-labels className="absolute inset-x-0 bottom-0">
          <div className="vy-intro-labels px-page flex items-end justify-between pb-[calc(var(--page-x)+env(safe-area-inset-bottom))] text-[15px] leading-tight">
            <span>{intro.cornerLeft}</span>
            <span>{intro.cornerRight}</span>
          </div>
        </div>
      </div>

      <div
        ref={markLayer}
        aria-hidden="true"
        className="vy-intro-layer vy-intro-marklayer pointer-events-none fixed inset-0 z-81"
        style={LOCKUP}
      >
        <svg viewBox="0 0 100 100" className="vy-intro-mark overflow-visible" style={{ visibility: "hidden" }}>
          <path data-ring d={MARK_ARC_PATH} {...PEN_LINE} strokeWidth={RING_PEN} />
          <circle data-dot cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} fill="currentColor" />
        </svg>
      </div>
    </>
  );
}

/**
 * Calls `cb` once two frames in a row arrive on time (the post-hydration burst is
 * over), or after SETTLE_MS at most. Returns a cancel.
 */
function whenSettled(cb: () => void) {
  const start = performance.now();
  let last = start;
  let calm = 0;
  let id = requestAnimationFrame(function step(now) {
    calm = now - last < 34 ? calm + 1 : 0;
    last = now;
    if (calm >= 2 || now - start > SETTLE_MS) cb();
    else id = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(id);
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
