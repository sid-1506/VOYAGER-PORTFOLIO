"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LogoMark } from "@/components/brand/Mark";
import { nav, site, ui } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scrollToId, scrollToTop } from "@/lib/scroll";

/**
 * A solid 64px paper bar with a hairline under it, the same on every page and
 * over the dark hero: no transparency, no hide-on-scroll, no colour switching.
 * Desktop: logo left; links and a small ink "Start a project" button right.
 * Mobile: logo left, "Menu" right, opening a full-screen ink menu.
 */
export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const showCta = pathname !== ui.startProject.href;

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

      <div className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-paper">
        <nav aria-label="Primary" className="px-page flex h-(--nav-h) items-center justify-between text-[15px] font-medium">
          <Link
            href="/"
            aria-label={ui.homeLabel}
            className="-ml-1 flex h-11 items-center gap-2 px-1"
            onClick={(e) => {
              setOpen(false);
              if (pathname === "/") {
                e.preventDefault();
                scrollToTop();
              }
            }}
          >
            <LogoMark className="size-4" />
            <span>{site.name}</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <ul className="flex items-center gap-8">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => onNavClick(e, item.href)}
                    className="nav-link flex h-11 items-center"
                    aria-current={item.href === pathname ? "page" : undefined}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {showCta ? (
              <Link
                href={ui.startProject.href}
                className="flex h-9 items-center bg-ink px-4 text-paper transition-opacity duration-300 can-hover:hover:opacity-85"
              >
                {ui.startProject.label}
              </Link>
            ) : null}
          </div>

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
          <div className="flex flex-col gap-6">
            {showCta ? (
              <Link
                href={ui.startProject.href}
                onClick={() => setOpen(false)}
                className="flex h-12 items-center justify-center bg-paper px-4 text-[15px] font-medium text-ink"
              >
                {ui.startProject.label}
              </Link>
            ) : null}
            <a href={`mailto:${site.contact.email}`} className="text-meta text-muted flex min-h-11 w-fit items-center">
              {site.contact.email}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
