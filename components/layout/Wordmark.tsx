"use client";

import { useRef } from "react";
import { site, wordmarkStrip } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * The big "Voyager" at the foot of every page, filled with a horizontal strip
 * of four images (background-clip: text). Each image is 50cqw wide, so the
 * strip is twice the wordmark's width; it slides left as the footer comes into
 * view (scrub: true), so different images pass through the letters.
 *
 * The images load only when the footer is near. Where background-clip: text
 * is unsupported the letters are plain paper (see .wordmark in globals.css).
 * Reduced motion: the strip stays still.
 */
export function Wordmark() {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    // Load the strip once the footer is near AND the visitor has scrolled, tapped
    // or typed. Loading on first paint would make the wordmark's background the
    // page's LCP on short pages and slow connections; browsers stop recording
    // LCP at the first interaction.
    let near = false;
    let interacted = false;
    const load = () => {
      if (!near || !interacted) return;
      el.style.backgroundImage = wordmarkStrip.map((src) => `url(${src})`).join(", ");
      io.disconnect();
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        load();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    const events = ["scroll", "pointerdown", "keydown"] as const;
    const onInteract = () => {
      interacted = true;
      events.forEach((e) => window.removeEventListener(e, onInteract));
      load();
    };
    events.forEach((e) => window.addEventListener(e, onInteract, { passive: true }));

    let st: ScrollTrigger | undefined;
    if (!prefersReducedMotion()) {
      // The footer is revealed as the end of <main> leaves the viewport, whether
      // the footer sits underneath (curtain) or follows in the normal flow.
      const main = el.closest("footer")?.previousElementSibling;
      const proxy = { x: 0 };
      st = ScrollTrigger.create({
        trigger: main ?? el,
        start: main ? "bottom bottom" : "top bottom",
        end: "max",
        scrub: true,
        animation: gsap.to(proxy, {
          x: -100,
          ease: "none",
          paused: true,
          onUpdate: () => el.style.setProperty("--strip-x", `${proxy.x}cqw`),
        }),
      });
    }

    return () => {
      io.disconnect();
      events.forEach((e) => window.removeEventListener(e, onInteract));
      st?.kill();
    };
  });

  return (
    <div className="@container mt-14 select-none md:mt-20 lg:mt-16">
      {/* The fill is decorative; the label carries the name. */}
      <p ref={ref} role="img" aria-label={site.name} className="wordmark">
        <span aria-hidden="true">{site.name}</span>
      </p>
    </div>
  );
}
