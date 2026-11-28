"use client";

/**
 * Single place where GSAP plugins are registered.
 * Always import gsap / ScrollTrigger / SplitText / useGSAP from here.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 1.1 });
}

/** Motion tokens: calm, precise, premium. */
export const EASE = {
  out: "power3.out",
  expo: "expo.out",
  inOut: "power3.inOut",
} as const;

export const DUR = {
  fast: 0.8,
  base: 1.1,
  slow: 1.4,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
