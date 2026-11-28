"use client";

import Image from "next/image";
import { useRef } from "react";
import { GridGuides } from "@/components/layout/GridGuides";
import { Doodle } from "@/components/motion/Doodle";
import { MaskText } from "@/components/motion/MaskText";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { projects, ui, type Project } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * "Latest projects": section header, then a pinned stack of full-bleed cards.
 * Each new card slides up while the previous one scales down slightly and dims.
 * Reduced motion: no pin; cards are simply listed.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [first, ...rest] = projects.heading.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", stage.current);
        const steps = cards.length - 1;
        gsap.set(cards.slice(1), { yPercent: 101 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage.current,
            start: "top top",
            end: () => `+=${steps * window.innerHeight}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, i) => {
          if (i === 0) return;
          const prev = cards[i - 1];
          tl.to(card, { yPercent: 0, duration: 1 }, i - 1)
            .to(prev, { scale: 0.94, duration: 1 }, i - 1)
            .to(prev.querySelector("[data-dim]"), { opacity: 0.7, duration: 1 }, i - 1);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" aria-labelledby="work-heading">
      <div className="px-page pt-section relative isolate pb-16 md:pb-24">
        <GridGuides />
        <Doodle kind="straight" />
        <div className="grid-12 items-baseline gap-y-6">
          <Label className="col-span-12 md:col-span-2">{projects.counter}</Label>
          <h2 id="work-heading" className="text-display col-span-12 uppercase md:col-span-10 md:col-start-3">
            <MaskText text={first} trigger="scroll" className="block" />
            <MaskText text={rest.join(" ")} trigger="scroll" delay={0.08} className="block" />
          </h2>
        </div>
      </div>

      <div ref={stage} className="relative h-svh motion-reduce:h-auto">
        <div className="relative h-full motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-8">
          {projects.items.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
          <FinalCard />
        </div>
      </div>
    </section>
  );
}

const cardBase =
  "invert-section absolute inset-0 origin-[50%_0%] overflow-hidden motion-reduce:relative motion-reduce:min-h-[80svh]";

function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <article data-card aria-labelledby={`project-${p.slug}`} className={`${cardBase} px-page flex flex-col pb-[var(--page-x)] pt-20`}>
      <header className="grid-12 items-baseline gap-y-2 pb-6">
        <span className="text-label text-muted col-span-3 md:col-span-2">( 0{index + 1} )</span>
        <h3
          id={`project-${p.slug}`}
          className="col-span-9 text-[clamp(1.75rem,3.4vw,3rem)] font-medium leading-[0.95] tracking-[-0.03em] md:col-span-4 md:col-start-3"
        >
          {p.name}
        </h3>
        <p className="text-nav text-muted col-span-9 col-start-4 md:col-span-3 md:col-start-7">
          {p.category}
          <br />
          {p.location}
        </p>
        <span className="text-label text-muted col-span-4 col-start-4 md:col-span-1 md:col-start-10">( {p.year} )</span>
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-nav col-span-5 flex h-12 items-center justify-self-end underline decoration-1 underline-offset-4 hover:opacity-70 md:col-span-2 md:h-auto"
        >
          {ui.visitSite}&nbsp;<span aria-hidden="true">↗</span>
          <span className="sr-only"> {p.name} (opens in a new tab)</span>
        </a>
      </header>

      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="group relative block min-h-0 flex-1 overflow-hidden"
      >
        <Image
          src={p.image.src}
          alt={p.image.alt}
          fill
          sizes="100vw"
          className="object-cover object-top grayscale transition-[filter,scale] duration-1000 ease-out-expo group-hover:scale-[1.02] group-hover:grayscale-0"
        />
      </a>
      <div data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </article>
  );
}

function FinalCard() {
  const f = projects.finalCard;
  return (
    <article data-card className={`${cardBase} px-page flex items-center`}>
      <div className="grid-12 w-full gap-y-12">
        <h3 className="text-heading col-span-12 uppercase md:col-span-9 md:col-start-3">
          {f.title}
          <span className="text-muted block">{f.subtitle}</span>
        </h3>
        <div className="col-span-12 md:col-span-10 md:col-start-3">
          <ButtonLink href={f.cta.href}>{f.cta.label}</ButtonLink>
        </div>
      </div>
      <div data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </article>
  );
}
