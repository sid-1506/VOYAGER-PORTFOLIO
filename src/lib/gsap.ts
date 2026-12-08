"use client";

/**
 * Single place where GSAP plugins are registered.
 * Always import gsap / ScrollTrigger / useGSAP from here.
 *
 * Scroll rules: native scrolling only. Scroll-linked tweens use `scrub: true`
 * (never a number, which adds lag); reveal-on-enter tweens use `once: true`.
 * Mobile address-bar resizes never refresh ScrollTrigger (ignoreMobileResize),
 * and geometry is only rebuilt when the viewport width changes (lib/viewport.ts).
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, useGSAP };
