"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { nav, site, ui } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scrollToId, scrollToTop } from "@/lib/scroll";

/**
 * Fixed nav on paper: 64px on mobile, 72px from md. A hairline appears under it once the page scrolls.
 * Mobile: a full-screen ink menu.
 */
export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  // Same-page anchors scroll natively; other links navigate as usual.
  const onNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (pathname === "/" && href.startsWith("/#") && scrollToId(href.slice(2))) {
      e.preventDefault();
      history.replaceState(null, "", href);
    }
  };

  // Mobile menu: lock scroll, trap focus, close on Escape, bring links in.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const panel = menu.current!;
    const links = Array.from(panel.querySelectorAll<HTMLElement>("a"));
    const focusables = [toggle.current!, ...links];
    links[0]?.focus();

    const reduced = prefersReducedMotion();
    const tween = gsap.fromTo(
      panel.querySelectorAll("[data-menu-item]"),
      { yPercent: reduced ? 0 : 100, autoAlpha: reduced ? 0 : 1 },
      { yPercent: 0, autoAlpha: 1, duration: reduced ? 0.3 : 0.8, stagger: 0.05, ease: "expo.out" },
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
      root.style.overflow = "";
    };
  }, [open]);

  // Close the menu on route change.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header>
      <a
        href="#main"
        className="text-meta fixed left-(--page-x) top-2 z-70 flex h-11 -translate-y-20 items-center bg-ink px-4 text-paper focus:translate-y-0"
      >
        {ui.skipLink}
      </a>

      <div
        className={`text-meta fixed inset-x-0 top-0 z-50 border-b bg-paper transition-colors duration-300 ${
          scrolled && !open ? "border-hairline" : "border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="px-page relative flex h-(--nav-h) items-center justify-between">
          <Link
            href="/"
            aria-label={ui.homeLabel}
            className="-ml-1 flex h-11 items-center gap-2.5 px-1 text-ink md:gap-3"
            onClick={(e) => {
              setOpen(false);
              if (pathname === "/") {
                e.preventDefault();
                scrollToTop();
              }
            }}
          >
            {/* SVG at whole-pixel sizes, so the mark renders crisp at both breakpoints. */}
            <LogoMark className="block size-[22px] shrink-0 md:size-[30px]" />
            <span className="text-[18px] font-medium leading-none md:text-[20px]">{site.name}</span>
          </Link>

          <ul className="hidden items-center gap-10 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  className="flex h-11 items-center text-[17px] font-medium text-ink underline-offset-4 hover:underline aria-[current=page]:underline"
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
            className="-mr-2 flex h-11 items-center px-2 md:hidden"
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
          className="invert-section px-page fixed inset-x-0 bottom-0 top-(--nav-h) z-40 flex flex-col justify-between pb-6 pt-10 md:hidden"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} className="overflow-clip border-b border-hairline">
                <Link
                  data-menu-item
                  href={item.href}
                  onClick={(e) => onNavClick(e, item.href)}
                  aria-current={item.href === pathname ? "page" : undefined}
                  className="text-heading block py-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="text-meta text-muted flex items-center">
            <a href={`mailto:${site.contact.email}`} className="flex min-h-11 items-center">
              {site.contact.email}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
