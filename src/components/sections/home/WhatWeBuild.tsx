"use client";

import Link from "next/link";
import { useRef } from "react";
import { Topo } from "@/components/brand/Topo";
import { TextLink } from "@/components/ui/TextLink";
import { home, serviceGroups } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { onWidthResize } from "@/lib/viewport";

/**
 * What we build: every service in one row, as big type with no boxes. Each one
 * hangs from a hairline with a dot at its top: number and group, the name large,
 * one plain sentence under it. A progress line, a counter and arrows below.
 *
 * Two modes, picked by width (styles in globals.css, .vy-build):
 *
 *  - Pinned (768px+ wide and 600px+ tall, or a phone held upright; motion
 *    allowed): the row sits in a sticky stage and the page scroll moves it
 *    sideways, 1:1 (`scrub: true`). On touch a sideways swipe steps one service.
 *    While a service is on its way in from the right, its number row lags and
 *    its name leads, more the further out it is, so the type reads in layers.
 *    Both settle into line by the time it reaches the reading place at the left,
 *    and stay in line as it leaves; the sentence never moves. The section
 *    is as tall as the screen plus the row's overflow, so everything after it
 *    (and the trajectory) is laid out for real: no pin spacer.
 *
 *  - Swipe (phones on their side, short screens, reduced motion, and before JS):
 *    a native horizontal scroller with snap points. The same layering runs on CSS
 *    scroll-driven animations (compositor only, no JS per frame), and the name
 *    and sentence drift up a little as the section passes; browsers without them
 *    show it still. Arrows step one service; the progress line follows the swipe.
 */

const groupOf = new Map(serviceGroups.flatMap((g) => g.services.map((s) => [s.name, g.name] as const)));
const items = serviceGroups.flatMap((g) => g.services);

/** How far the number row lags and the name leads, as a share of a service's width, one row-width out. */
const FAR = 0.09;
const NEAR = 0.05;

/* Phones are matched by orientation, not height: the address bar showing and hiding
   changes the height mid-scroll, and must never switch modes. Under 340px wide the
   text wraps too much to fit one screen, so those swipe. SWIPE is the exact
   complement of PINNED (a list can't be negated with `not all and`). */
const PINNED = [
  "(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
  "(min-width: 340px) and (max-width: 767.98px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)",
].join(", ");
const SWIPE = [
  "(prefers-reduced-motion: reduce)",
  "(min-width: 768px) and (max-height: 599.98px)",
  "(max-width: 767.98px) and (orientation: landscape)",
  "(max-width: 339.98px)",
].join(", ");

/** Sideways travel (px) that counts as a swipe in pinned mode. */
const SWIPE_MIN = 40;

export function WhatWeBuild() {
  const { heading, intro, link } = home.build;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const runway = section.querySelector<HTMLElement>("[data-runway]")!;
      const clip = section.querySelector<HTMLElement>("[data-clip]")!;
      const track = section.querySelector<HTMLElement>("[data-track]")!;
      const els = Array.from(track.querySelectorAll<HTMLElement>("[data-item]"));
      const far = els.map((c) => c.querySelector<HTMLElement>("[data-far]")!);
      const near = els.map((c) => c.querySelector<HTMLElement>("[data-near]")!);
      const fill = section.querySelector<HTMLElement>("[data-fill]")!;
      const count = section.querySelector<HTMLElement>("[data-count]")!;
      const prev = section.querySelector<HTMLButtonElement>("[data-prev]")!;
      const next = section.querySelector<HTMLButtonElement>("[data-next]")!;
      const n = els.length;
      const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      /** The line shows the visible share of the row, moved along by `p`. */
      const setProgress = (p: number, visible: number) => {
        const v = Math.min(1, Math.max(0.08, visible));
        fill.style.width = `${v * 100}%`;
        fill.style.transform = `translate3d(${(p * (1 - v) * 100) / v}%,0,0)`;
        const i = Math.round(p * (n - 1));
        count.textContent = String(i + 1).padStart(2, "0");
        prev.disabled = p <= 0.001;
        next.disabled = p >= 0.999;
      };

      // The services rise in once, as the row comes into view.
      gsap.from(els, {
        y: 48,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.07,
        ease: "power3.out",
        scrollTrigger: { trigger: clip, start: "top 88%", once: true },
      });

      const mm = gsap.matchMedia();

      /* ---------- Pinned: vertical scroll moves the row ---------- */
      mm.add(PINNED, () => {
        section.dataset.mode = "pin";
        let run = 0; // px the row travels
        let centres: number[] = []; // service centres in the row, at rest
        let width = 0; // the clip's width
        let itemW = 0;
        let st: ScrollTrigger | null = null;

        const place = (p: number) => {
          const x = -p * run;
          track.style.transform = `translate3d(${x}px,0,0)`;
          for (let i = 0; i < n; i++) {
            const c = centres[i] + x;
            if (c < -itemW || c > width + itemW) continue; // off screen: leave it
            // 0 at the reading place (the first slot) and to its left: in line.
            const off = Math.max(0, (c - centres[0]) / width);
            far[i].style.transform = `translate3d(${off * FAR * itemW}px,0,0)`;
            near[i].style.transform = `translate3d(${-off * NEAR * itemW}px,0,0)`;
          }
          setProgress(p, (width - pad()) / (track.scrollWidth || 1));
        };

        const pad = () => parseFloat(getComputedStyle(section).getPropertyValue("--page-x")) || 0;

        const build = () => {
          st?.kill();
          track.style.transform = "";
          width = clip.clientWidth;
          itemW = els[0].offsetWidth;
          centres = els.map((c) => c.offsetLeft + c.offsetWidth / 2);
          // Stop when the last service's right edge meets the page margin.
          run = Math.max(0, track.scrollWidth - (width - pad()));
          section.style.setProperty("--build-run", `${run}px`);
          st = ScrollTrigger.create({
            trigger: runway,
            start: "top top",
            // The row's travel, not "bottom bottom": that moves with the address bar.
            end: `+=${run}`,
            onUpdate: (self) => place(self.progress),
            onRefresh: (self) => place(self.progress),
          });
          place(st.progress);
        };

        build();
        const stopResize = onWidthResize(() => {
          build();
          ScrollTrigger.refresh();
        });
        // Everything below moved by the runway's height.
        ScrollTrigger.refresh();

        const go = (dir: number) => {
          if (!st) return;
          const i = Math.round(st.progress * (n - 1)) + dir;
          const p = Math.min(1, Math.max(0, i / (n - 1)));
          window.scrollTo({ top: st.start + p * (st.end - st.start), behavior: reduced() ? "auto" : "smooth" });
        };
        const onPrev = () => go(-1);
        const onNext = () => go(1);
        prev.addEventListener("click", onPrev);
        next.addEventListener("click", onNext);

        // Touch: vertical pans stay native (touch-action: pan-y, which cancels the
        // pointer), so a pointerup here is a tap or a sideways swipe.
        let downX: number | null = null;
        const onDown = (e: PointerEvent) => {
          downX = e.pointerType === "touch" && e.isPrimary ? e.clientX : null;
        };
        const onUp = (e: PointerEvent) => {
          if (downX === null || !e.isPrimary) return;
          const dx = e.clientX - downX;
          downX = null;
          if (Math.abs(dx) >= SWIPE_MIN) go(dx < 0 ? 1 : -1);
        };
        const onCancel = () => {
          downX = null;
        };
        clip.addEventListener("pointerdown", onDown);
        clip.addEventListener("pointerup", onUp);
        clip.addEventListener("pointercancel", onCancel);

        return () => {
          stopResize();
          st?.kill();
          clip.removeEventListener("pointerdown", onDown);
          clip.removeEventListener("pointerup", onUp);
          clip.removeEventListener("pointercancel", onCancel);
          prev.removeEventListener("click", onPrev);
          next.removeEventListener("click", onNext);
          delete section.dataset.mode;
          section.style.removeProperty("--build-run");
          track.style.transform = "";
          [...far, ...near].forEach((el) => (el.style.transform = ""));
          requestAnimationFrame(() => ScrollTrigger.refresh());
        };
      });

      /* ---------- Swipe: a native scroller (parallax is CSS) ---------- */
      mm.add(SWIPE, () => {
        let frame = 0;
        const update = () => {
          frame = 0;
          const max = track.scrollWidth - track.clientWidth;
          setProgress(max > 0 ? track.scrollLeft / max : 0, track.clientWidth / (track.scrollWidth || 1));
        };
        const onScroll = () => {
          if (!frame) frame = requestAnimationFrame(update);
        };
        const step = () => (els[1]?.offsetLeft ?? 0) - (els[0]?.offsetLeft ?? 0) || track.clientWidth;
        const onPrev = () => track.scrollBy({ left: -step(), behavior: reduced() ? "auto" : "smooth" });
        const onNext = () => track.scrollBy({ left: step(), behavior: reduced() ? "auto" : "smooth" });

        update();
        track.addEventListener("scroll", onScroll, { passive: true });
        prev.addEventListener("click", onPrev);
        next.addEventListener("click", onNext);
        const stopResize = onWidthResize(update);
        return () => {
          cancelAnimationFrame(frame);
          stopResize();
          track.removeEventListener("scroll", onScroll);
          prev.removeEventListener("click", onPrev);
          next.removeEventListener("click", onNext);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="build-heading" className="vy-build relative isolate pt-section">
      <Topo />
      <div data-runway className="vy-build-runway">
        <div className="vy-build-stage">
          <div className="px-page grid-12 gap-y-6">
            <div className="col-span-12 flex flex-col items-start gap-5 md:col-span-6 md:col-start-2">
              <h2 id="build-heading" className="text-heading">
                {heading}
              </h2>
              <p className="text-muted max-w-[40ch]">{intro}</p>
            </div>
            <div className="col-span-12 flex items-end md:col-span-5 md:col-start-8 md:justify-end">
              <TextLink href={link.href}>{link.label}</TextLink>
            </div>
          </div>

          <div data-clip className="vy-build-clip">
            <ol data-track className="vy-build-track" aria-label={heading}>
              {items.map((s, i) => (
                <li key={s.name} data-item className="vy-item">
                  <p data-far className="vy-item-meta">
                    <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-muted">{groupOf.get(s.name)}</span>
                  </p>
                  <div className="vy-item-body">
                    <h3 data-near className="vy-item-name">
                      {s.slug ? (
                        <Link href={`/services/${s.slug}`} className="underline-offset-[0.14em] decoration-1 hover:underline">
                          {s.name}
                        </Link>
                      ) : (
                        s.name
                      )}
                    </h3>
                    <p className="vy-item-summary text-muted">{s.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="px-page grid-12">
            <div className="vy-build-controls col-span-12 md:col-span-11 md:col-start-2">
              <div className="vy-build-line" aria-hidden="true">
                <div data-fill className="vy-build-fill" />
              </div>
              <p className="text-meta tabular-nums" aria-hidden="true">
                <span data-count>01</span>
                <span className="text-muted"> / {String(items.length).padStart(2, "0")}</span>
              </p>
              <div className="flex gap-1">
                <button type="button" data-prev className="vy-build-arrow" aria-label="Previous service" disabled>
                  ←
                </button>
                <button type="button" data-next className="vy-build-arrow" aria-label="Next service">
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
