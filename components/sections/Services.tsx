"use client";

import { useRef } from "react";
import { Label } from "@/components/ui/Label";
import { services } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Ink section. Six numbered rows separated by hairlines.
 * Descriptions reveal on hover where hover exists; always visible on touch.
 * Rows rise from a mask as they scroll in; hairlines draw left → right.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      const reduced = prefersReducedMotion();
      rows.forEach((row) => {
        const st = { trigger: row, start: "top 90%", once: true };
        if (reduced) {
          gsap.from(row, { autoAlpha: 0, duration: 0.6, scrollTrigger: st });
          return;
        }
        gsap.from(row.querySelector("[data-line]"), { scaleX: 0, duration: 1.4, ease: "expo.out", scrollTrigger: st });
        gsap.from(row.querySelectorAll("[data-rise]"), {
          yPercent: 110,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: st,
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="services"
      aria-labelledby="services-heading"
      className="invert-section px-page py-[clamp(6rem,12vw,10rem)]"
    >
      <div className="grid-12 items-end gap-y-6">
        <Label className="col-span-12 md:col-span-3">{services.label}</Label>
        <h2 id="services-heading" className="text-heading col-span-12 md:col-span-9">
          {services.heading}
        </h2>
      </div>

      <ol className="mt-16 md:mt-24">
        {services.items.map((s) => (
          <li key={s.number} data-row className="group relative">
            <span data-line aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-hairline" />
            <div className="grid-12 items-baseline gap-y-3 py-6 md:py-9">
              <span className="mask-line col-span-2 md:col-span-1">
                <span data-rise className="text-label text-muted block transition-colors duration-500 group-hover:text-paper">
                  ( {s.number} )
                </span>
              </span>
              <h3 className="mask-line col-span-10 md:col-span-7">
                <span data-rise className="block">
                  <span className="block text-[clamp(2rem,5.4vw,5rem)] font-medium leading-[0.95] tracking-[-0.045em] transition-[translate] duration-700 ease-out-expo can-hover:group-hover:translate-x-3">
                    {s.title}
                  </span>
                </span>
              </h3>
              <p className="mask-line col-span-10 col-start-3 md:col-span-4 md:col-start-9">
                <span data-rise className="block">
                  <span className="text-muted block max-w-[36ch] text-[15px] leading-snug transition-[opacity,translate] duration-700 ease-out-expo can-hover:translate-y-2 can-hover:opacity-0 can-hover:group-hover:translate-y-0 can-hover:group-hover:opacity-100">
                    {s.description}
                  </span>
                </span>
              </p>
            </div>
          </li>
        ))}
        <li aria-hidden="true" className="h-px bg-hairline" />
      </ol>
    </section>
  );
}
