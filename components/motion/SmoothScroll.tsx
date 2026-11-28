"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

/** Access the shared Lenis instance (null until mounted). */
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis smooth scroll, driven by the GSAP ticker so Lenis and ScrollTrigger
 * share one clock. With prefers-reduced-motion, wheel smoothing is turned off
 * (native scroll), but the instance is kept so stop()/start() still work.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const instance = new Lenis({
      autoRaf: false,
      smoothWheel: !reduced,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo.out
      anchors: true,
    });

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Fonts and images can change layout; re-measure triggers once they are ready.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    // Expose the instance to consumers (Preloader, Nav, Marquee) after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);

    return () => {
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // Client-side navigation: start the new page at the top (or at its #hash),
  // and re-measure triggers once the new page's sections have mounted.
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!lenis) return;
    // Wait until the new page's sections have created their pins (which add scroll
    // height), then re-measure and jump to the top or to the #hash target.
    const run = () => {
      lenis.resize(); // Lenis caches the old page's height and would clamp the jump
      ScrollTrigger.refresh();
      const hash = window.location.hash;
      const target = hash ? document.querySelector(hash) : null;
      lenis.scrollTo(target instanceof HTMLElement ? target : 0, { immediate: true, force: true });
    };
    const timer = window.setTimeout(run, 150);
    return () => window.clearTimeout(timer);
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
