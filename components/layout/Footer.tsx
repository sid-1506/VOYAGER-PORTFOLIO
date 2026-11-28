"use client";

import Link from "next/link";
import { useRef } from "react";
import { Clock } from "@/components/layout/Clock";
import { GridGuides } from "@/components/layout/GridGuides";
import { Label } from "@/components/ui/Label";
import { footer, isTodo, nav, site } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Ink footer with a massive full-width VOYAGER wordmark that rises in as the
 * footer scrolls into view. `wordmark={false}` for pages that already show it.
 */
export function Footer({ wordmark = true }: { wordmark?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const socials = site.socials.filter((s) => !isTodo(s.href));
  const email = isTodo(site.contact.email) ? null : site.contact.email;

  useGSAP(
    () => {
      if (!wordmark || !word.current) return;
      const letters = word.current.querySelectorAll("[data-letter]");
      if (prefersReducedMotion()) {
        gsap.from(letters, {
          autoAlpha: 0,
          duration: 0.6,
          scrollTrigger: { trigger: word.current, start: "top 95%", once: true },
        });
        return;
      }
      gsap.fromTo(
        letters,
        { yPercent: 130 },
        {
          yPercent: 0,
          ease: "none",
          stagger: 0.04,
          scrollTrigger: {
            trigger: word.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: root, dependencies: [wordmark] },
  );

  return (
    <footer ref={root} className="invert-section px-page relative isolate overflow-hidden pt-16 md:pt-24">
      <GridGuides />
      <div className="grid-12 text-nav gap-y-10 border-t border-hairline pt-10">
        <div className="col-span-12 flex flex-col gap-2 sm:col-span-6 md:col-span-3">
          <Label className="text-muted">{footer.columns.contact}</Label>
          {email ? (
            <a href={`mailto:${email}`} className="flex min-h-12 min-w-12 w-fit items-center hover:opacity-70 md:min-h-8 md:min-w-0">
              {email}
            </a>
          ) : null}
        </div>

        <div className="col-span-12 flex flex-col gap-2 sm:col-span-6 md:col-span-3">
          <Label className="text-muted">{footer.columns.studio}</Label>
          <span>{site.location}</span>
          <Clock />
        </div>

        <nav aria-label="Footer" className="col-span-6 flex flex-col gap-2 md:col-span-3">
          <Label className="text-muted">{footer.columns.navigate}</Label>
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex min-h-12 min-w-12 w-fit items-center hover:opacity-70 md:min-h-8 md:min-w-0">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {socials.length > 0 ? (
          <div className="col-span-6 flex flex-col gap-2 md:col-span-3">
            <Label className="text-muted">{footer.columns.social}</Label>
            <ul className="flex flex-col">
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex min-h-12 min-w-12 w-fit items-center hover:opacity-70 md:min-h-8 md:min-w-0">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="text-label text-muted mt-16 flex items-center justify-between">
        <span>{footer.copyright}</span>
        <span>{site.location}</span>
      </div>

      {wordmark ? (
        <div ref={word} aria-hidden="true" className="@container mt-6 select-none md:mt-10">
          {/* Letters are spread with flex, so no tracking; 21.5cqw ≈ 96% of the width in Inter 500. */}
          <p className="flex justify-between text-[21.5cqw] font-medium leading-[0.8]">
            {site.wordmark.split("").map((ch, i) => (
              <span key={i} className="mask-line">
                <span data-letter className="block">
                  {ch}
                </span>
              </span>
            ))}
          </p>
        </div>
      ) : (
        <div className="h-[var(--page-x)]" />
      )}
    </footer>
  );
}
