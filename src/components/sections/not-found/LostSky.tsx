"use client";

import { useEffect, useRef } from "react";
import { onIntroReveal } from "@/lib/intro";

/**
 * The 404's sky, on one canvas over the signal field.
 *
 *  - Stars drift slowly left (the probe moving through space) and shift a little
 *    with the pointer, the near ones more than the far ones.
 *  - The digits are a constellation: points sampled from the text in the site
 *    face, scattered at first, gathering once the intro clears.
 *  - The constellation is alive: it twinkles, gives way around the pointer, now
 *    and then a band of it tears sideways like a dropped transmission, and every
 *    few seconds Voyager 1 ([data-lost-probe]) sends a ping that ripples through.
 *  - A click (or tap) anywhere sends a ping from that point.
 *
 * The digits are placed in the box marked [data-lost-digits], so the layout stays
 * in CSS. Reduced motion: one still frame, the digits formed, no pings.
 * Loaded lazily (LostSkyLazy), so its code ships only with the 404.
 */

type Dot = {
  hx: number; hy: number; // home
  sx: number; sy: number; // where it starts, scattered
  x: number; y: number;
  vx: number; vy: number;
  r: number; a: number; tw: number; delay: number; blue: boolean;
};
type Star = { x: number; y: number; z: number; r: number; a: number; tw: number };
type Ping = { x: number; y: number; t: number; strength: number; max: number };

const PAPER = "234,234,231";
const BLUE = "143,163,255";
const FORM_MS = 1700;
const PROBE_PING_MS = 4800;
const POINTER_R = 120;

export function LostSky({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const section = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let stars: Star[] = [];
    const pings: Ping[] = [];
    let digitsTop = 0;
    let digitsBottom = 0;
    let formStart = -1; // time the constellation starts gathering; -1: not yet
    let formed = reduce;
    let raf = 0;
    let last = 0;
    let nextGlitch = 0;
    let nextProbePing = 0;
    let alive = true;
    const pointer = { x: -1e4, y: -1e4, on: false };
    const par = { x: 0, y: 0 }; // eased parallax offset

    function build() {
      const rect = section.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(340, Math.round((w * h) / 5200));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.15 + Math.random() * 0.85,
        r: Math.random() < 0.06 ? 1.3 : 0.4 + Math.random() * 0.55,
        a: 0.12 + Math.random() * 0.5,
        tw: Math.random() * Math.PI * 2,
      }));

      dots = [];
      const box = section.querySelector<HTMLElement>("[data-lost-digits]");
      if (!box) return;
      const b = box.getBoundingClientRect();
      if (b.width < 60 || b.height < 40) return;

      // Draw the digits off screen in the site face, as large as the box allows.
      const family = getComputedStyle(section).fontFamily;
      const off = document.createElement("canvas");
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const setFont = (px: number) => {
        o.font = `500 ${px}px ${family}`;
        if ("letterSpacing" in o) o.letterSpacing = `${-0.04 * px}px`;
      };
      setFont(100);
      const m0 = o.measureText(text);
      const size = Math.min(
        ((b.width * 0.98) / (m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight)) * 100,
        ((b.height * 0.94) / (m0.actualBoundingBoxAscent + m0.actualBoundingBoxDescent)) * 100,
      );
      setFont(size);
      const m = o.measureText(text);
      const tw = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 4;
      const th = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 4;
      off.width = tw;
      off.height = th;
      setFont(size); // resizing a canvas resets its state
      o.fillStyle = "#fff";
      o.fillText(text, 2 + m.actualBoundingBoxLeft, 2 + m.actualBoundingBoxAscent);
      const pixels = o.getImageData(0, 0, tw, th).data;

      // Sample on a grid, jittered and thinned so it reads as stars, not a dot matrix.
      const gap = Math.max(5, Math.round(size / 40));
      const ox = b.left - rect.left + (b.width - tw) / 2;
      const oy = b.top - rect.top + (b.height - th) / 2;
      digitsTop = oy;
      digitsBottom = oy + th;
      for (let y = gap / 2; y < th; y += gap) {
        for (let x = gap / 2; x < tw; x += gap) {
          if (pixels[(Math.floor(y) * tw + Math.floor(x)) * 4 + 3] < 140) continue;
          if (Math.random() < 0.1) continue;
          const hx = ox + x + (Math.random() - 0.5) * gap * 0.7;
          const hy = oy + y + (Math.random() - 0.5) * gap * 0.7;
          const bright = Math.random() < 0.07;
          const sx = Math.random() * w;
          const sy = Math.random() * h;
          dots.push({
            hx, hy, sx, sy,
            x: formed ? hx : sx,
            y: formed ? hy : sy,
            vx: 0, vy: 0,
            r: bright ? 1.9 + Math.random() * 0.6 : 0.7 + Math.random() * 0.9,
            a: bright ? 1 : 0.5 + Math.random() * 0.45,
            tw: Math.random() * Math.PI * 2,
            delay: Math.random() * 520,
            blue: !bright && Math.random() < 0.16,
          });
        }
      }
    }

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

    function ping(x: number, y: number, strength: number, now: number) {
      pings.push({ x, y, t: now, strength, max: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) });
    }

    function probeCentre() {
      const el = Array.from(section.querySelectorAll<HTMLElement>("[data-lost-probe]")).find(
        (e) => e.getClientRects().length > 0,
      );
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = section.getBoundingClientRect();
      return { x: r.left - s.left + r.width * 0.4, y: r.top - s.top + r.height * 0.4 };
    }

    function frame(now: number) {
      const dt = Math.min(48, last ? now - last : 16.7);
      last = now;
      const f = dt / 16.7;
      ctx.clearRect(0, 0, w, h);

      // Parallax eases towards the pointer's offset from the centre.
      const tx = pointer.on ? (pointer.x - w / 2) / w : 0;
      const ty = pointer.on ? (pointer.y - h / 2) / h : 0;
      par.x += (tx - par.x) * 0.04 * f;
      par.y += (ty - par.y) * 0.04 * f;

      // Stars.
      for (const s of stars) {
        if (!reduce) {
          s.x -= 0.12 * s.z * f;
          if (s.x < -4) s.x += w + 8;
        }
        const x = s.x - par.x * 28 * s.z;
        const y = s.y - par.y * 20 * s.z;
        const alpha = s.a * (reduce ? 1 : 0.7 + 0.3 * Math.sin(now * 0.0016 + s.tw));
        ctx.fillStyle = `rgba(${PAPER},${alpha})`;
        if (s.r < 1) ctx.fillRect(x, y, s.r * 1.6, s.r * 1.6);
        else {
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Gathering: each point flies home along an ease-out, slightly staggered.
      if (!formed && formStart >= 0) {
        let done = true;
        for (const d of dots) {
          const p = Math.min(1, Math.max(0, (now - formStart - d.delay) / FORM_MS));
          if (p < 1) done = false;
          const e = easeOut(p);
          d.x = d.sx + (d.hx - d.sx) * e;
          d.y = d.sy + (d.hy - d.sy) * e;
        }
        if (done) {
          formed = true;
          nextGlitch = now + 900;
          nextProbePing = now + 600;
        }
      }

      if (formed && !reduce) {
        // A band of the digits tears sideways now and then: the signal dropping.
        if (now > nextGlitch) {
          const span = digitsBottom - digitsTop;
          const bandH = span * (0.06 + Math.random() * 0.14);
          const top = digitsTop + Math.random() * (span - bandH);
          const push = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 7);
          for (const d of dots) if (d.hy > top && d.hy < top + bandH) d.vx += push * (0.7 + Math.random() * 0.6);
          nextGlitch = now + 1800 + Math.random() * 2800;
        }
        // Voyager 1 keeps calling the lost page.
        if (now > nextProbePing) {
          const c = probeCentre();
          if (c) ping(c.x, c.y, 2.2, now);
          nextProbePing = now + PROBE_PING_MS;
        }
      }

      // Pings: a ring running out at a steady speed, nudging points as it passes.
      for (let i = pings.length - 1; i >= 0; i--) {
        const p = pings[i];
        const radius = (now - p.t) * 0.75;
        if (radius > p.max) {
          pings.splice(i, 1);
          continue;
        }
        const fade = 1 - radius / p.max;
        ctx.strokeStyle = `rgba(${PAPER},${0.32 * fade * fade})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        if (!formed) continue;
        const band = 16 * f;
        for (const d of dots) {
          const dx = d.x - p.x;
          const dy = d.y - p.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (Math.abs(dist - radius) < band) {
            const k = p.strength * (0.4 + 0.6 * fade);
            d.vx += (dx / dist) * k;
            d.vy += (dy / dist) * k;
          }
        }
      }

      // The constellation: springs home, gives way to the pointer, twinkles.
      for (const d of dots) {
        if (formed && !reduce) {
          let ax = (d.hx - d.x) * 0.05;
          let ay = (d.hy - d.y) * 0.05;
          if (pointer.on) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < POINTER_R * POINTER_R) {
              const dist = Math.sqrt(d2) || 1;
              const k = (1 - dist / POINTER_R) * 2.6;
              ax += (dx / dist) * k;
              ay += (dy / dist) * k;
            }
          }
          const damp = Math.pow(0.84, f);
          d.vx = (d.vx + ax * f) * damp;
          d.vy = (d.vy + ay * f) * damp;
          d.x += d.vx * f;
          d.y += d.vy * f;
        }
        if (!formed && formStart < 0) continue; // not shown until the intro clears
        const alpha = d.a * (reduce ? 1 : 0.72 + 0.28 * Math.sin(now * 0.0021 + d.tw));
        ctx.fillStyle = `rgba(${d.blue ? BLUE : PAPER},${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduce && alive) raf = requestAnimationFrame(frame);
    }

    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = e.pointerType === "mouse" || e.pointerType === "pen";
    };
    const onLeave = () => {
      pointer.on = false;
      pointer.x = pointer.y = -1e4;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      const r = section.getBoundingClientRect();
      ping(e.clientX - r.left, e.clientY - r.top, 4.2, performance.now());
    };

    let startedReveal = false;
    let cancelReveal = () => {};
    const start = () => {
      build();
      if (reduce) {
        frame(performance.now());
        return;
      }
      raf = requestAnimationFrame(frame);
      cancelReveal = onIntroReveal(() => {
        startedReveal = true;
        formStart = performance.now() + 250;
      });
    };

    // Sample the digits once the site face has loaded.
    document.fonts.ready.then(() => alive && start());

    let width = section.clientWidth;
    const ro = new ResizeObserver(() => {
      const next = section.clientWidth;
      if (Math.abs(next - width) < 1 && Math.abs(section.clientHeight - h) < 80) return;
      width = next;
      if (startedReveal || reduce) formed = true;
      build();
      if (reduce) frame(performance.now());
    });
    ro.observe(section);

    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      section.addEventListener("pointerdown", onDown);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelReveal();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
    };
  }, [text]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[1] size-full" />;
}
