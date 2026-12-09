"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MARK, MARK_ARC_PATH } from "@/components/brand/Mark";
import { TextButton, TextLink } from "@/components/ui/TextLink";
import { notFound } from "@/content/site";
import { onIntroReveal } from "@/lib/intro";

type Phase = "wait" | "run" | "stay" | "home";

/**
 * The way home: the logo's ring draws itself over `notFound.seconds`, the dot
 * waiting faint in its gap like the probe out of contact. When the ring closes
 * the dot lights, the logo is whole and the page heads home (replace, so the
 * 404 is not left in the history). The count starts once the intro clears.
 *
 * "Stay here" stops it (WCAG 2.2.1: a time limit must be possible to turn off).
 * While mounted it also marks <html data-page-dark>, which turns the nav paper
 * on clear (globals.css).
 */
export function HomeCountdown() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("wait");
  const [left, setLeft] = useState<number>(notFound.seconds);
  const homeLink = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-page-dark", "");
    return () => root.removeAttribute("data-page-dark");
  }, []);

  useEffect(() => {
    router.prefetch("/");
    return onIntroReveal(() => setPhase((p) => (p === "wait" ? "run" : p)));
  }, [router]);

  useEffect(() => {
    if (phase !== "run") return;
    const start = performance.now();
    const total = notFound.seconds * 1000;
    const tick = setInterval(() => {
      const remaining = total - (performance.now() - start);
      setLeft(Math.max(0, Math.ceil(remaining / 1000)));
      if (remaining <= 0) {
        clearInterval(tick);
        setPhase("home");
      }
    }, 200);
    return () => clearInterval(tick);
  }, [phase]);

  // The ring has closed: a beat for the dot to light, then home.
  useEffect(() => {
    if (phase !== "home") return;
    const leaving = setTimeout(() => router.replace(notFound.home.href), 450);
    return () => clearTimeout(leaving);
  }, [phase, router]);

  const status = phase === "stay" ? notFound.stayed : notFound.countdown(left);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          data-phase={phase}
          className="vy-lost-ring block size-11 shrink-0 md:size-12"
          style={{ "--lost-s": `${notFound.seconds}s` } as CSSProperties}
        >
          {/* The ring as it will be, faint: the track the signal follows. */}
          <circle
            cx={MARK.cx}
            cy={MARK.cy}
            r={MARK.ringR}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.18}
            strokeWidth={MARK.ringStroke}
            strokeLinecap="round"
            strokeDasharray={MARK.dash}
          />
          <path
            className="vy-lost-arc"
            d={MARK_ARC_PATH}
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth={MARK.ringStroke}
            strokeLinecap="round"
          />
          <circle className="vy-lost-dot" cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r} fill="currentColor" />
        </svg>
        <p role="timer" className="text-meta tabular-nums">
          {status}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-8">
        <TextLink ref={homeLink} href={notFound.home.href} replace data-click-sound>
          {notFound.home.label}
        </TextLink>
        {phase === "run" || phase === "wait" ? (
          <TextButton
            type="button"
            arrow=""
            data-click-sound
            className="text-muted"
            onClick={() => {
              setPhase("stay");
              homeLink.current?.focus();
            }}
          >
            {notFound.stay}
          </TextButton>
        ) : null}
      </div>
    </div>
  );
}
