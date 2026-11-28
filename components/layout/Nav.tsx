"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { Clock } from "@/components/layout/Clock";
import { useLenis } from "@/components/motion/SmoothScroll";
import { nav, site, ui } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Fixed minimal nav. Uses mix-blend-mode: difference so it reads on paper and ink.
 * Hides on scroll down, shows on scroll up. Mobile: full-screen ink menu.
 */
export function Nav() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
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

  // Hide on scroll down / show on scroll up.
  useGSAP(
    () => {
      const el = bar.current!;
      const show = () => gsap.to(el, { yPercent: 0, duration: 0.6, ease: "power3.out", overwrite: true });
      const hide = () => gsap.to(el, { yPercent: -110, duration: 0.6, ease: "power3.out", overwrite: true });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (self.scroll() < 80 || self.direction === -1) show();
          else hide();
        },
      });
    },
    { scope: bar },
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
      { yPercent: reduced ? 0 : 110, autoAlpha: reduced ? 0 : 1 },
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

  return (
    <header>
      <a
        href="#main"
        className="text-nav fixed left-[var(--page-x)] top-3 z-[70] -translate-y-20 rounded-full bg-ink px-4 py-2 text-paper focus:translate-y-0"
      >
        {ui.skipLink}
      </a>

      <div
        ref={bar}
        className="text-nav fixed inset-x-0 top-0 z-50 text-paper mix-blend-difference"
      >
        <nav aria-label="Primary" className="px-page flex h-14 items-center justify-between">
          <Link
            href="/"
            aria-label={ui.homeLabel}
            className="flex items-center gap-2"
            onClick={(e) => {
              setOpen(false);
              if (pathname === "/" && lenis) {
                e.preventDefault();
                lenis.scrollTo(0, { duration: 1.4 });
              }
            }}
          >
            <LogoMark className="size-[18px]" />
            <span className="font-medium tracking-[-0.01em]">{site.name}</span>
          </Link>

          <Clock prefix={site.city} className="absolute left-1/2 hidden -translate-x-1/2 md:inline" />

          <ul className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-out-power3 hover:after:origin-left hover:after:scale-x-100"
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
            className="md:hidden"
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
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href} className="mask-line">
                <Link
                  data-menu-item
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  className="block text-[clamp(3rem,15vw,5.5rem)] font-medium leading-[1] tracking-[-0.05em]"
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
