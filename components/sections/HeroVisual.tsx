"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { hero } from "@/content/site";
import { prefersReducedMotion } from "@/lib/gsap";
import { loading } from "@/lib/loading";

/** Shared, mutable scroll state written by the hero timeline and read by the scene. */
export type Journey = { progress: number; ink: number };

// Three.js is only downloaded in the browser, and only when it will be used.
const HeroScene = dynamic(() => import("@/components/sections/HeroScene"), { ssr: false });

const supportsWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

/**
 * Picks the WebGL particle scene or the static Logo.svg fallback
 * (no WebGL, or prefers-reduced-motion). Registers the scene with the
 * preloader so the counter waits for its first frame.
 */
export function HeroVisual({ journey }: { journey: RefObject<Journey> }) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "webgl" | "static">("pending");
  const [onScreen, setOnScreen] = useState(true);
  const doneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const useScene = !prefersReducedMotion() && supportsWebGL();
    if (useScene) doneRef.current = loading.add("hero-scene");
    // Decided once on the client; the server always renders the static mark.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(useScene ? "webgl" : "static");
    // Safety net: never hold the preloader forever if the scene fails to start.
    const t = window.setTimeout(() => doneRef.current?.(), 6000);
    return () => window.clearTimeout(t);
  }, []);

  // Pause rendering while the hero is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el || mode !== "webgl") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const onReady = useCallback(() => doneRef.current?.(), []);

  return (
    <div ref={root} className="absolute inset-0">
      {mode === "webgl" ? (
        <>
          <HeroScene journey={journey} active={onScreen} onReady={onReady} />
          <span className="sr-only">{hero.sceneAlt}</span>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center pb-[12cqw]">
          <LogoMark title={hero.sceneAlt} className="size-[min(26cqw,34svh)]" />
        </div>
      )}
    </div>
  );
}
