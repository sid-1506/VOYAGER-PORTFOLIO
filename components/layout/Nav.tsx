"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { Clock } from "@/components/layout/Clock";
import { useLenis } from "@/components/motion/SmoothScroll";
import { nav, site, ui } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

type Theme = "paper" | "ink";
const NAV_PROBE_Y = 28; // vertical centre of the 56px bar

/** Colour of whatever is under the nav: ink sections (.invert-section) or data-nav-theme. */
function themeUnderNav(bar: HTMLElement): Theme {
  const els = document.elementsFromPoint(window.innerWidth / 2, NAV_PROBE_Y);
  for (const el of els) {
    if (bar.contains(el)) continue;
    let node: Element | null = el;
    while (node && node !== document.body) {
      const t = (node as HTMLElement).dataset?.navTheme;
      if (t === "ink" || t === "paper") return t;
      if (node.classList.contains("invert-section")) return "ink";
      node = node.parentElement;
    }
    return "paper";
  }
  return "paper";
}

/**
 * Fixed minimal nav, two colours only (no blend modes): ink text over paper,
 * paper text over ink. Always visible during the hero; afterwards it hides on
 * scroll down and shows on scroll up. Mobile: full-screen ink menu.
 */
export function Nav() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("paper");
  const bar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Smooth-scroll to sections when already on the home page.
  const onNavClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      setOpen(false);
      if (pathname === "/" && href.startsWith("/#") && lenis) {
        e.preventDefault();
        lenis.scrollTo(href.slice(1), { duration: 1.4 });
        history.replaceState(null, "", href);
      }
    },
    [pathname, lenis],
  );

  // Hide/show + colour detection, both driven by scroll updates.
  useGSAP(
    () => {
      const el = bar.current!;
      const show = () => gsap.to(el, { yPercent: 0, duration: 0.6, ease: "power3.out", overwrite: true });
      const hide = () => gsap.to(el, { yPercent: -110, duration: 0.6, ease: "power3.out", overwrite: true });
      // Read after this frame's ScrollTrigger callbacks have run (the hero may update
      // its colour in the same frame), coalesced to one read per frame.
      let raf = 0;
      const detect = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => setTheme(themeUnderNav(el)));
      };

      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          detect();
          const heroEnd = ScrollTrigger.getById("hero")?.end ?? 0;
          if (self.scroll() < Math.max(80, heroEnd) || self.direction === -1) show();
          else hide();
        },
      });
      ScrollTrigger.addEventListener("refresh", detect);
      window.addEventListener("voyager:nav-theme", detect);
      detect();
      return () => {
        cancelAnimationFrame(raf);
        st.kill();
        ScrollTrigger.removeEventListener("refresh", detect);
        window.removeEventListener("voyager:nav-theme", detect);
      };
    },
    { scope: bar, dependencies: [pathname] },
  );

  // Mobile menu: lock scroll, trap focus, close on Escape, stagger links in.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const panel = menu.current!;
    const links = Array.from(panel.querySelectorAll<HTMLElement>("a"));
    const focusables = [toggle.current!, ...links];
    links[0]?.focus();

    const reduced = prefersReducedMotion();
    const tween = gsap.fromTo(
      panel.querySelectorAll("[data-menu-item]"),
      { yPercent: reduced ? 0 : 150, autoAlpha: reduced ? 0 : 1 },
      { yPercent: 0, autoAlpha: 1, duration: reduced ? 0.4 : 1, stagger: 0.06, ease: "expo.out" },
    );

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const i = focusables.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
      e.preventDefault();
      focusables[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      tween.kill();
      lenis?.start();
    };
  }, [open, lenis]);

  // Close the menu on route change.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const ink = open || theme === "ink";

  return (
    <header>
      <a
        href="#main"
        className="text-nav fixed left-[var(--page-x)] top-2 z-[70] flex h-12 -translate-y-20 items-center bg-ink px-4 text-paper focus:translate-y-0"
      >
        {ui.skipLink}
      </a>

      <div
        ref={bar}
        className={`text-nav fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${ink ? "text-paper" : "text-ink"}`}
      >
        <nav aria-label="Primary" className="px-page flex h-14 items-center justify-between">
          <Link
            href="/"
            aria-label={ui.homeLabel}
            className="flex h-12 items-center gap-2"
            onClick={(e) => {
              setOpen(false);
              if (pathname === "/" && lenis) {
                e.preventDefault();
                lenis.scrollTo(0, { duration: 1.4 });
              }
            }}
          >
            <LogoMark className="size-[18px]" />
            <span className="font-medium">{site.name}</span>
          </Link>

          <Clock prefix={site.city} className="absolute left-1/2 hidden -translate-x-1/2 md:inline" />

          <ul className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  className="relative flex h-12 items-center after:absolute after:inset-x-0 after:bottom-3 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-out-power3 hover:after:origin-left hover:after:scale-x-100"
                  aria-current={item.href === pathname ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <button
            ref={toggle}
            type="button"
            className="-mr-2 flex h-12 items-center px-2 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? ui.menuClose : ui.menuOpen}
          </button>
        </nav>
      </div>

      {open ? (
        <div
          ref={menu}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={ui.menuLabel}
          className="invert-section px-page fixed inset-0 z-40 flex flex-col justify-between pb-[var(--page-x)] pt-24 md:hidden"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} className="mask-line">
                <Link
                  data-menu-item
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  className="block py-2 text-[clamp(3rem,15vw,5.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.03em]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="text-label text-muted flex items-end justify-between">
            <span>{site.location}</span>
            <Clock />
          </div>
        </div>
      ) : null}
    </header>
  );
}
