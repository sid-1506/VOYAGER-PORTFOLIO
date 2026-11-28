"use client";

import { useEffect, useRef, useState } from "react";
import { MarkShapes } from "@/components/brand/Mark";
import { useIntro } from "@/components/motion/Intro";
import { useLenis } from "@/components/motion/SmoothScroll";
import { preloader as copy, site } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { loading } from "@/lib/loading";

const LETTERS = site.wordmark.split("");
const SESSION_KEY = "voyager:intro-seen";

/** All timings in seconds. Tune here. */
const T = {
  spinPeriod: 1.2, // matches LogoSpin.svg
  // Counter never finishes faster than this (on the spinner's clock).
  minLoad: 0.6,
  maxLoad: 8, // safety net: reveal even if something never reports
  stopFrom: 300, // degrees: the spin decelerates over the last 60° of a turn
  stopDur: 0.6, // power2.out over 60° ≈ the 300°/s spin speed, so no visible jolt
  stopTail: 0.15, // the last 0.15s of the stop moves < 1°, so the next step can begin
  crossfade: 0.25,
  slide: 0.8,
  letter: 0.6,
  stagger: 0.05,
  hold: 0.3,
  lockupOut: 0.25,
  wipe: 0.6,
  repeatFade: 0.6,
} as const;

/**
 * The spinner starts pre-rotated so that after `minLoad` seconds it sits exactly at
 * `stopFrom` (120° + 300°/s × 0.6s = 300°). On fast loads the stop then begins
 * immediately, with no waiting for the next turn.
 */
const SPIN_START = T.stopFrom - (360 / T.spinPeriod) * T.minLoad;

/*
 * Geometry from LogoWithName.svg (viewBox 0 0 360 100):
 *   mark  → the two circles, centred at (50, 50)
 *   words → <text x=118 y=61 font-size=30 letter-spacing=10>VOYAGER</text>
 * The mark starts centred in the 360-wide box (translate 130) and slides home to 0.
 */
const WORD = { x: 118, y: 61, size: 30, tracking: 10 } as const;
const MARK_CENTER_OFFSET = 180 - 50;
const LETTER_RISE = WORD.size * 0.2; // y 20% → 0
const BLUR_PX = 6;

export function Preloader() {
  const { setPhase } = useIntro();
  const lenis = useLenis();
  const [active, setActive] = useState(true);

  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const lockup = useRef<SVGGElement>(null);
  const markWrap = useRef<SVGGElement>(null);
  const spinner = useRef<SVGGElement>(null);
  const mark = useRef<SVGGElement>(null);
  const measure = useRef<SVGTextElement>(null);
  const letters = useRef<(SVGGElement | null)[]>([]);
  const blurs = useRef<(SVGFEGaussianBlurElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);

  // Lock Lenis while the preloader is up (CSS locks native scroll via :has()).
  useEffect(() => {
    if (!lenis) return;
    if (active) lenis.stop();
    else lenis.start();
  }, [lenis, active]);

  useGSAP(
    (_ctx, contextSafe) => {
      const safe = contextSafe!;
      const el = root.current!;
      let cancelled = false;

      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      const finish = () => {
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
        setPhase("done");
        setActive(false);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };

      /* ---------- Repeat visit: quick fade ---------- */
      let seen = false;
      try {
        seen = sessionStorage.getItem(SESSION_KEY) === "1";
      } catch {}

      if (seen) {
        gsap.set(spinner.current, { opacity: 0 });
        const fade = safe(() => {
          if (cancelled) return;
          setPhase("revealing");
          gsap.to(el, { autoAlpha: 0, duration: T.repeatFade, ease: "power2.out", onComplete: finish });
        });
        Promise.race([document.fonts.ready, wait(1500)]).then(fade);
        return () => {
          cancelled = true;
        };
      }

      /* ---------- First visit ---------- */
      const reduced = prefersReducedMotion();

      // Real loading tasks. Other components (e.g. the hero scene) may add more.
      const fontsDone = loading.add("fonts");
      const fontFamily = getComputedStyle(document.body).fontFamily;
      Promise.all([document.fonts.load(`400 30px ${fontFamily}`), document.fonts.ready])
        .catch(() => {})
        .then(fontsDone);

      const pageDone = loading.add("page");
      if (document.readyState === "complete") pageDone();
      else window.addEventListener("load", pageDone, { once: true });

      // Spinner: GSAP-driven so it can ease to a stop at exactly 0°.
      const spinTween = reduced
        ? null
        : gsap.fromTo(
            spinner.current,
            { rotation: SPIN_START, svgOrigin: "50 50" },
            {
              rotation: SPIN_START + 360,
              svgOrigin: "50 50",
            duration: T.spinPeriod,
              ease: "none",
              repeat: -1,
            },
          );
      if (reduced) gsap.set(spinner.current, { rotation: 0, svgOrigin: "50 50" });

      // Counter "(000)" → "(100)": real progress, capped by a minimum duration.
      // Real progress is smoothed; the time cap is not, so a fast load ends at exactly minLoad.
      const start = performance.now();
      let smoothReal = 0; // real progress, eased while tasks are still loading
      let shown = 0;
      let loaded = false;
      const tick = () => {
        const elapsed = (performance.now() - start) / 1000;
        // The time cap runs on the spinner's own clock so both stay in phase.
        const spinTime = spinTween ? spinTween.totalTime() : elapsed;
        const real = elapsed > T.maxLoad ? 1 : loading.progress();
        const cap = Math.min(spinTime / T.minLoad, 1);
        if (real >= 1) {
          // Everything is loaded: follow the clock directly (no smoothing lag), so the
          // counter completes exactly when the spin reaches its stop point.
          const next = cap >= 1 ? shown + (1 - shown) * 0.35 : cap;
          shown = Math.max(shown, next > 0.985 && cap >= 1 ? 1 : next);
        } else {
          smoothReal += (real - smoothReal) * 0.2;
          shown = Math.max(shown, Math.min(smoothReal, cap));
        }
        if (counter.current) counter.current.textContent = `(${pad3(Math.round(shown * 100))})`;
        if (shown === 1 && !loaded) {
          loaded = true;
          gsap.ticker.remove(tick);
          onLoaded();
        }
      };
      gsap.ticker.add(tick);

      const onLoaded = safe(() => {
        if (cancelled) return;
        const svgEl = svg.current!;
        const unit = svgEl.getBoundingClientRect().height / 100; // px per SVG unit

        // Place each letter exactly where the single <text> would draw it (incl. kerning).
        const m = measure.current!;
        const xs = LETTERS.map((_, i) => m.getStartPositionOfChar(i).x);
        letters.current.forEach((g, i) => g?.firstElementChild?.setAttribute("x", String(xs[i])));

        // Centre the finished lockup visually (mark left edge → wordmark right edge).
        const box = m.getBBox();
        const left = 50 - 34 - 4; // ring radius + half stroke
        const right = box.x + box.width - WORD.tracking; // trailing letter-spacing isn't ink
        const shift = 180 - (left + right) / 2;
        gsap.set(lockup.current, { x: shift });
        gsap.set(markWrap.current, { x: MARK_CENTER_OFFSET - shift });

        const letterEls = letters.current.filter(Boolean) as SVGGElement[];
        const blurEls = blurs.current.filter(Boolean) as SVGFEGaussianBlurElement[];
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (reduced) {
          // Simple fades only.
          letterEls.forEach((g) => g.removeAttribute("filter"));
          gsap.set(markWrap.current, { x: 0 });
          tl.to(spinner.current, { opacity: 0, duration: 0.3, ease: "none" })
            .to([mark.current, ...letterEls], { opacity: 1, duration: 0.6, ease: "none" }, "<")
            .to(lockup.current, { opacity: 0, duration: 0.4, ease: "none" }, `+=${T.hold}`)
            .add(() => setPhase("revealing"))
            .to(el, { autoAlpha: 0, duration: 0.6, ease: "none" })
            .add(finish);
          return;
        }

        // 1. Ease the spin to a stop at 0°, continuing from wherever it is.
        const angle = ((Number(gsap.getProperty(spinner.current, "rotation")) % 360) + 360) % 360;
        spinTween?.kill();
        const speed = 360 / T.spinPeriod;
        const rotate = (to: number, duration: number, ease = "none") =>
          tl.to(spinner.current, { rotation: to, svgOrigin: "50 50", duration, ease });
        // power2.out starts at 3× its average speed, so a decel over R degrees
        // matches the spin speed when it lasts 3R / speed seconds.
        const remaining = 360 - angle;
        const fullStop = 360 - T.stopFrom; // 60°
        if (remaining >= fullStop) {
          // Coast at full speed to `stopFrom`, then the standard stop.
          if (remaining - fullStop > 0.5) rotate(T.stopFrom, (remaining - fullStop) / speed);
          rotate(360, T.stopDur, "power2.out");
        } else if (remaining >= 20) {
          // Just past `stopFrom` (the usual case): stop from here, slightly quicker.
          rotate(360, (3 * remaining) / speed, "power2.out");
        } else {
          // Too close to stop smoothly: one more turn.
          rotate(360, remaining / speed);
          tl.set(spinner.current, { rotation: 0, svgOrigin: "50 50" });
          rotate(T.stopFrom, T.stopFrom / speed);
          rotate(360, T.stopDur, "power2.out");
        }
        tl.addLabel("stopped", `-=${T.stopTail}`);

        // 2. Cross-fade the spinner into the static mark (same position).
        tl.to(spinner.current, { opacity: 0, duration: T.crossfade, ease: "none" }, "stopped")
          .to(mark.current, { opacity: 1, duration: T.crossfade, ease: "none" }, "stopped");

        // 3. Mark slides left; wordmark letters rise, sharpen and fade in.
        tl.to(markWrap.current, { x: 0, duration: T.slide, ease: "expo.out" }, "stopped+=0.05");
        gsap.set(letterEls, { y: LETTER_RISE });
        blurEls.forEach((b) => b.setAttribute("stdDeviation", String(BLUR_PX / unit)));
        tl.to(
          letterEls,
          { opacity: 1, y: 0, duration: T.letter, stagger: T.stagger },
          "stopped+=0.15",
        ).to(
          blurEls,
          { attr: { stdDeviation: 0.01 }, duration: T.letter, stagger: T.stagger },
          "<",
        );
        tl.add(() => letterEls.forEach((g) => g.removeAttribute("filter")));

        // 4. Hold, fade the lockup, wipe the preloader upward, reveal the page.
        tl.to(lockup.current, { opacity: 0, duration: T.lockupOut, ease: "power2.in" }, `+=${T.hold}`)
          .addLabel("wipe", `-=${T.lockupOut - 0.1}`)
          .add(() => setPhase("revealing"), "wipe")
          .fromTo(
            el,
            { clipPath: "inset(0% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 100% 0%)", duration: T.wipe, ease: "expo.inOut" },
            "wipe",
          )
          .add(finish);
      });

      return () => {
        cancelled = true;
        gsap.ticker.remove(tick);
        window.removeEventListener("load", pageDone);
      };
    },
    { scope: root },
  );

  if (!active) return null;

  const fontStyle = { fontFamily: "var(--font-sans)", fontWeight: 400 } as const;

  return (
    <div
      ref={root}
      data-preloader=""
      role="status"
      aria-label={copy.ariaLabel}
      className="fixed inset-0 z-[100] bg-paper text-ink"
    >
      <svg
        ref={svg}
        viewBox="0 0 360 100"
        aria-hidden="true"
        focusable="false"
        className="absolute left-1/2 top-1/2 aspect-[36/10] h-[clamp(56px,7vw,96px)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <defs>
          {LETTERS.map((_, i) => (
            <filter key={i} id={`vy-blur-${i}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur
                ref={(n) => {
                  blurs.current[i] = n;
                }}
                stdDeviation="2"
              />
            </filter>
          ))}
        </defs>

        <g ref={lockup}>
          {/* Mark (from LogoWithName.svg), starts centred on screen */}
          <g ref={markWrap} transform={`translate(${MARK_CENTER_OFFSET} 0)`}>
            <g ref={spinner} transform={`rotate(${SPIN_START} 50 50)`}>
              <MarkShapes />
            </g>
            <g ref={mark} style={{ opacity: 0 }}>
              <MarkShapes />
            </g>
          </g>

          {/* Invisible reference copy of the original <text>, used only to measure glyph positions */}
          <text
            ref={measure}
            x={WORD.x}
            y={WORD.y}
            fontSize={WORD.size}
            letterSpacing={WORD.tracking}
            visibility="hidden"
            style={fontStyle}
          >
            {site.wordmark}
          </text>

          {/* Wordmark, one element per letter so each can animate separately */}
          {LETTERS.map((ch, i) => (
            <g
              key={i}
              ref={(n) => {
                letters.current[i] = n;
              }}
              filter={`url(#vy-blur-${i})`}
              style={{ opacity: 0 }}
            >
              <text x={WORD.x} y={WORD.y} fontSize={WORD.size} fill="currentColor" style={fontStyle}>
                {ch}
              </text>
            </g>
          ))}
        </g>
      </svg>

      <span
        ref={counter}
        aria-hidden="true"
        className="text-label absolute tabular-nums"
        style={{ right: "var(--page-x)", bottom: "var(--page-x)" }}
      >
        (000)
      </span>
    </div>
  );
}

const pad3 = (n: number) => String(n).padStart(3, "0");
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
