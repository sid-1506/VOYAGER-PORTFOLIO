"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Field, FloatingProbe } from "@/components/brand/Field";
import { LogoMark } from "@/components/brand/Mark";
import { SocialGlyph } from "@/components/brand/SocialGlyph";
import { TextLink } from "@/components/ui/TextLink";
import { isTodo, nav, site, ui } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { scrollToId, scrollToTop } from "@/lib/scroll";

/**
 * Fixed nav: 64px on mobile, 72px from md. On paper; once the page scrolls it
 * turns to frosted paper with a hairline under it.
 *
 * v2, home page: while the hero's signal field is under it the bar is clear and
 * its text turns paper where it sits on the field (all of it on phones, the
 * links from md). The hero marks where the field ends ([data-nav-field-end]).
 *
 * Mobile: a full-screen ink menu below the bar (v2: lit from below by the field,
 * with Voyager 1 drifting across). On open it is revealed from the
 * top with a clip-path, the hairlines draw in left to right and the links rise
 * from their masks one after another (≈0.6s in all). On close it fades quickly.
 * Reduced motion: a plain fade both ways.
 *
 * Desktop links: a 1px underline draws in on hover/focus and retracts on leave;
 * only the current page's link keeps it (globals.css, .vy-nav-*). The last item
 * (Contact) is the pill button, "Let's talk": ink on paper, paper on the field
 * (.vy-pill). The logo's ring turns a quarter on hover.
 */

/** The nav item for the current page: exact path match. "Work" is a section of
    the home page, not a page, so it is never the current one. */
const isCurrent = (href: string, pathname: string) =>
  !href.includes("#") && href === (pathname.replace(/\/+$/, "") || "/");

const menuSocials = site.socials.filter((s) => !isTodo(s.href));

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isOpen = useRef(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const topSentinel = useRef<HTMLDivElement>(null);
  const [onField, setOnField] = useState(pathname === "/");

  // "Scrolled" = the 5px sentinel at the very top of the page is out of view. An
  // IntersectionObserver, so nothing runs on each scroll event.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    io.observe(topSentinel.current!);
    return () => io.disconnect();
  }, [pathname]);

  // "On the field" = the hero's field-end marker is still below the bar. Hidden
  // (kept-mounted) pages have no layout box, so only the visible page counts.
  useEffect(() => {
    const end = Array.from(
      document.querySelectorAll<HTMLElement>("[data-nav-field-end]"),
    ).find((el) => el.getClientRects().length > 0);
    if (!end) return;
    const navH =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h"),
      ) || 64;
    const io = new IntersectionObserver(
      ([entry]) =>
        setOnField(entry.isIntersecting || entry.boundingClientRect.top > navH),
      { rootMargin: `-${navH}px 0px 0px 0px` },
    );
    io.observe(end);
    return () => io.disconnect();
  }, [pathname]);

  // Only the home page has the field.
  const field = pathname === "/" && onField && !open;
  const barTone = open
    ? "invert-section border-hairline"
    : field
      ? "vy-navbar-field border-transparent bg-transparent"
      : scrolled
        ? "border-hairline bg-paper/80 backdrop-blur-xl"
        : "border-transparent bg-paper";

  const openMenu = useCallback(() => {
    isOpen.current = true;
    setClosing(false);
    setOpen(true);
  }, []);

  // Closing keeps the panel mounted for its short fade.
  const closeMenu = useCallback(() => {
    if (!isOpen.current) return;
    isOpen.current = false;
    setOpen(false);
    setClosing(true);
  }, []);

  // Same-page anchors scroll natively; other links navigate as usual.
  const onNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMenu();
    if (
      pathname === "/" &&
      href.startsWith("/#") &&
      scrollToId(href.slice(2))
    ) {
      e.preventDefault();
      history.replaceState(null, "", href);
    }
  };

  // Open: lock scroll, trap focus, close on Escape, play the entrance.
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const panel = menu.current!;
    const links = Array.from(panel.querySelectorAll<HTMLElement>("a"));
    const focusables = [toggle.current!, ...links];

    // Visible before focusing (the panel mounts hidden, so it never flashes).
    gsap.set(panel, { autoAlpha: 1 });
    const tl = gsap.timeline();
    if (prefersReducedMotion()) {
      tl.fromTo(
        panel,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: "none" },
      );
    } else {
      tl.fromTo(
        panel,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "expo.out" },
        0,
      )
        .fromTo(
          panel.querySelectorAll("[data-menu-line]"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.42, stagger: 0.06, ease: "power3.out" },
          0.05,
        )
        .fromTo(
          panel.querySelectorAll("[data-menu-link]"),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.42, stagger: 0.06, ease: "expo.out" },
          0.06,
        )
        .fromTo(
          panel.querySelector("[data-menu-foot]"),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.3, ease: "none" },
          0.25,
        );
    }
    links[0]?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const i = focusables.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? i <= 0
          ? focusables.length - 1
          : i - 1
        : (i + 1) % focusables.length;
      e.preventDefault();
      focusables[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      tl.kill();
      root.style.overflow = "";
    };
  }, [open, closeMenu]);

  // Close: a quick fade, then unmount.
  useLayoutEffect(() => {
    if (!closing) return;
    const tween = gsap.to(menu.current, {
      autoAlpha: 0,
      duration: 0.2,
      ease: "none",
      onComplete: () => setClosing(false),
    });
    return () => {
      tween.kill();
    };
  }, [closing]);

  // Close the menu on route change.
  useEffect(() => closeMenu(), [pathname, closeMenu]);

  return (
    <header>
      <div
        ref={topSentinel}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[5px] w-px"
      />
      <a
        href="#main"
        className="text-meta fixed left-(--page-x) top-2 z-70 flex h-11 -translate-y-20 items-center bg-ink px-4 text-paper focus:translate-y-0"
      >
        {ui.skipLink}
      </a>

      <div
        className={`vy-bar text-meta fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,color,backdrop-filter] duration-300 ${barTone}`}
      >
        <nav
          aria-label="Primary"
          className="px-page relative flex h-(--nav-h) items-center justify-between"
        >
          <Link
            href="/"
            aria-label={ui.homeLabel}
            data-click-sound
            className="vy-logo -ml-1 flex h-11 items-center gap-2.5 px-1 md:gap-3"
            onClick={(e) => {
              closeMenu();
              if (pathname === "/") {
                e.preventDefault();
                scrollToTop();
              }
            }}
          >
            {/* SVG at whole-pixel sizes, so the mark renders crisp at both breakpoints. */}
            <LogoMark
              data-nav-mark
              turnClassName="vy-logo-turn"
              className="block size-[26px] shrink-0 md:size-[30px]"
            />
            <span className="text-[19px] font-medium leading-none md:text-[20px]">
              {site.name}
            </span>
          </Link>

          <ul className="hidden items-center gap-9 md:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  data-click-sound
                  onClick={(e) => onNavClick(e, item.href)}
                  className={`flex h-11 items-center transition-colors duration-300 ${
                    item.cta ? "vy-nav-cta" : "vy-nav-link text-[16px]"
                  }`}
                  aria-current={
                    isCurrent(item.href, pathname) ? "page" : undefined
                  }
                >
                  {item.cta ? (
                    <span className="vy-pill">{item.cta}</span>
                  ) : (
                    <span className="vy-nav-label">{item.label}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <button
            ref={toggle}
            type="button"
            data-click-sound
            className="-mr-2 flex h-11 min-w-11 items-center justify-center px-2 text-[16px] font-medium md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => (isOpen.current ? closeMenu() : openMenu())}
          >
            {open ? ui.menuClose : ui.menuOpen}
          </button>
        </nav>
      </div>

      {open || closing ? (
        <div
          ref={menu}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={ui.menuLabel}
          className="invert-section px-page invisible fixed inset-x-0 top-(--nav-h) bottom-0 isolate z-40 flex flex-col overflow-hidden md:hidden"
        >
          <Field className="vy-menu-field" blobs={["blue", "cream"]} />
          <FloatingProbe
            className="pointer-events-none absolute right-6 bottom-[26%]"
            probeClassName="w-[58px]"
            ping
          />
          <ul className="flex flex-1 flex-col">
            {nav.map((item) => {
              const current = isCurrent(item.href, pathname);
              return (
                <li
                  key={item.href}
                  className="relative flex flex-1 items-end overflow-clip"
                >
                  <Link
                    data-menu-link
                    data-click-sound
                    href={item.href}
                    onClick={(e) => onNavClick(e, item.href)}
                    aria-current={current ? "page" : undefined}
                    className="flex w-full items-center gap-[0.2em] pb-[0.14em] text-[clamp(3.5rem,16vw,5rem)] leading-none tracking-[-0.03em]"
                  >
                    {/* Current page: the probe dot from the logo. */}
                    {current ? (
                      <span
                        aria-hidden="true"
                        className="size-[0.14em] shrink-0 rounded-full bg-current"
                      />
                    ) : null}
                    {item.label}
                  </Link>
                  <span
                    aria-hidden="true"
                    data-menu-line
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-hairline"
                  />
                </li>
              );
            })}
          </ul>

          <div
            data-menu-foot
            className="pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-[15px]"
          >
            {/* Socials: 44px hit areas, pulled left so the first glyph sits on the text edge. */}
            {menuSocials.length > 0 ? (
              <ul className="-ml-[11px] flex">
                {menuSocials.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Voyager on ${s.label}`}
                      data-click-sound
                      className="flex size-11 items-center justify-center"
                    >
                      <SocialGlyph label={s.label} className="size-[22px]" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-2 flex items-end justify-between gap-4">
              <div>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="flex min-h-11 items-center"
                >
                  {site.contact.email}
                </a>
                <p className="text-muted">{site.location}</p>
              </div>
              <TextLink
                href={ui.menuCta.href}
                data-click-sound
                onClick={() => closeMenu()}
              >
                {ui.menuCta.label}
              </TextLink>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
