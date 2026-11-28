"use client";

import { useEffect, useRef, useState } from "react";
import { ui } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Desktop-only custom cursor: a small dot with mix-blend-mode: difference.
 * Over elements marked data-cursor="view" it grows into a "View" circle.
 * Not rendered on touch / coarse pointers.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = dot.current!;
    const text = label.current!;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const lag = prefersReducedMotion() ? 0.01 : 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: lag, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: lag, ease: "power3.out" });
    gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    let mode: "dot" | "link" | "view" = "dot";
    const setMode = (next: typeof mode) => {
      if (next === mode) return;
      mode = next;
      const view = next === "view";
      el.dataset.mode = next;
      gsap.to(el, {
        width: view ? 88 : next === "link" ? 28 : 10,
        height: view ? 88 : next === "link" ? 28 : 10,
        duration: 0.5,
        ease: "expo.out",
        overwrite: "auto",
      });
      gsap.to(text, { autoAlpha: view ? 1 : 0, duration: 0.3, overwrite: "auto" });
    };

    const onMove = (e: PointerEvent) => {
      gsap.to(el, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target as Element | null;
      if (target?.closest("[data-cursor='view']")) setMode("view");
      else if (target?.closest("a, button, label, [role='button'], input[type='radio']")) setMode("link");
      else setMode("dot");
    };
    const onLeave = () => gsap.to(el, { autoAlpha: 0, duration: 0.3 });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([el, text]);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dot}
      aria-hidden="true"
      data-mode="dot"
      className="cursor-dot pointer-events-none fixed left-0 top-0 z-[90] flex size-[10px] items-center justify-center rounded-full"
    >
      <span ref={label} className="text-label invisible opacity-0">
        {ui.cursorView}
      </span>
    </div>
  );
}
