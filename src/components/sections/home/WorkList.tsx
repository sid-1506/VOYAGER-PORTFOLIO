"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Doodle } from "@/components/motion/Doodle";
import { TextLink } from "@/components/ui/TextLink";
import { home, projects, ui } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Selected work as a list: big name, category and location underneath, year on
 * the right. Each row opens the live site in a new tab.
 * Desktop pointer: a small preview follows the cursor (lerped with quickTo) and
 * goes from grayscale to colour. Touch / small screens: the image sits inline.
 * The trajectory loops around the link below the list ([data-trajectory="loop"]).
 */
export function WorkList() {
  const { heading, note, cta } = home.work;
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      const list = root.current!.querySelector<HTMLElement>("[data-work-list]")!;
      const el = preview.current!;
      gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.92 });
      const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      let placed = false;
      let current: number | null = null;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!placed) {
          gsap.set(el, { x: e.clientX, y: e.clientY });
          placed = true;
        }
        x(e.clientX);
        y(e.clientY);
        const row = (e.target as Element).closest<HTMLElement>("[data-work-row]");
        const i = row ? Number(row.dataset.workRow) : null;
        if (i === current) return;
        current = i;
        setActive(i);
        gsap.to(el, {
          autoAlpha: i === null ? 0 : 1,
          scale: i === null ? 0.92 : 1,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
      };
      const onLeave = () => {
        placed = false;
        current = null;
        setActive(null);
        gsap.to(el, { autoAlpha: 0, scale: 0.92, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      };
      list.addEventListener("pointermove", onMove);
      list.addEventListener("pointerleave", onLeave);
      return () => {
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="px-page pt-section">
      <div className="grid-12 items-end gap-y-4">
        <h2 className="text-heading col-span-12 md:col-span-6 md:col-start-2">{heading}</h2>
        <p className="text-meta text-muted col-span-12 md:col-span-4 md:col-start-9 md:text-right">{note}</p>
      </div>

      <ul data-work-list className="grid-12 mt-10 md:mt-16">
        {projects.map((p, i) => (
          <li key={p.slug} className="col-span-12 border-t border-hairline last:border-b md:col-span-11 md:col-start-2">
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              data-work-row={i}
              className="group grid grid-cols-[1fr_auto] items-end gap-x-6 py-6 md:py-8"
            >
              <span>
                <span className="text-heading block transition-transform duration-500 ease-out-expo can-hover:group-hover:translate-x-3">
                  {p.name}
                </span>
                <span className="text-meta text-muted mt-2 block">
                  {p.category}, {p.location}
                </span>
                <span className="sr-only">{ui.newTab}</span>
              </span>
              <span className="text-title tabular-nums">{p.year}</span>
              <span className="col-span-2 mt-6 block md:hidden">
                <Image
                  src={p.image.src}
                  width={p.image.width}
                  height={p.image.height}
                  alt=""
                  sizes="calc(100vw - 32px)"
                  className="h-auto w-full"
                />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="grid-12 mt-10 md:mt-14">
        <div className="col-span-12 md:col-start-2">
          {/* Phones: indented so the doodle's loop stays clear of the screen edge. */}
          <div className="relative w-fit max-md:ml-5">
            <TextLink href={cta.href} data-trajectory="loop" data-click-sound>
              {cta.label}
            </TextLink>
            <Doodle variant="loop" className="absolute -inset-x-3 inset-y-0" />
          </div>
        </div>
      </div>

      {/* Cursor preview: desktop pointers only, decorative (the link carries the name). */}
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-30 hidden aspect-[1.85] w-[clamp(280px,24vw,420px)] overflow-hidden bg-hairline md:can-hover:block"
      >
        {projects.map((p, i) => (
          <Image
            key={p.slug}
            src={p.image.src}
            width={p.image.width}
            height={p.image.height}
            alt=""
            sizes="420px"
            className={`absolute inset-0 size-full object-cover object-top transition-[opacity,filter] duration-700 ease-out-power3 ${
              active === i ? "opacity-100 grayscale-0" : "opacity-0 grayscale"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
