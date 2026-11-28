"use client";

import Image from "next/image";
import { useRef } from "react";
import { MaskText } from "@/components/motion/MaskText";
import { Label } from "@/components/ui/Label";
import { PillLink } from "@/components/ui/PillButton";
import { projects, ui, type Project } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * "Latest projects": giant heading, then a pinned stack. Each new card slides up
 * while the previous one scales down slightly and dims.
 * Reduced motion: no pin; cards are simply listed.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", stage.current);
        const steps = cards.length - 1;
        gsap.set(cards.slice(1), { yPercent: 105 });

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
            .to(prev, { scale: 0.9, duration: 1 }, i - 1)
            .to(prev.querySelector("[data-dim]"), { opacity: 0.65, duration: 1 }, i - 1);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" aria-labelledby="work-heading" className="pt-[clamp(6rem,12vw,10rem)]">
      <div className="px-page relative">
        <Label className="absolute bottom-[0.6em] left-[var(--page-x)] hidden md:block">{projects.counter}</Label>
        <h2 id="work-heading" className="text-display text-center">
          <MaskText text={projects.heading.split(" ")[0]} trigger="scroll" className="block" />
          <MaskText text={projects.heading.split(" ").slice(1).join(" ")} trigger="scroll" delay={0.08} className="block" />
        </h2>
        <Label className="mt-4 block text-center md:hidden">{projects.counter}</Label>
        <span aria-hidden="true" className="absolute bottom-[0.9em] right-[var(--page-x)] hidden size-1.5 rounded-full bg-current md:block" />
      </div>

      <div
        ref={stage}
        className="px-page relative mt-10 h-svh pb-[var(--page-x)] pt-16 md:mt-16 motion-reduce:h-auto"
      >
        <div className="relative h-full motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-6">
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
  "absolute inset-0 origin-[50%_0%] overflow-hidden rounded-card motion-reduce:relative motion-reduce:min-h-[70svh]";

function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <article data-card aria-labelledby={`project-${p.slug}`} className={`${cardBase} invert-section flex flex-col`}>
      <header className="grid-12 items-start gap-y-2 p-4 md:p-6">
        <span className="text-label text-muted col-span-2 md:col-span-1">( 0{index + 1} )</span>
        <h3
          id={`project-${p.slug}`}
          className="col-span-10 text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-[0.95] tracking-[-0.045em] md:col-span-4"
        >
          {p.name}
        </h3>
        <p className="text-nav text-muted col-span-10 col-start-3 md:col-span-4 md:col-start-auto">
          {p.category}
          <br />
          {p.location}
        </p>
        <span className="text-label text-muted col-span-5 col-start-3 md:col-span-1 md:col-start-auto">( {p.year} )</span>
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-nav col-span-5 justify-self-end underline decoration-1 underline-offset-4 hover:opacity-70 md:col-span-2"
        >
          {ui.visitSite} <span aria-hidden="true">↗</span>
          <span className="sr-only"> {p.name} (opens in a new tab)</span>
        </a>
      </header>

      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="view"
        tabIndex={-1}
        aria-hidden="true"
        className="group relative mx-2 mb-2 block flex-1 overflow-hidden rounded-[4px] md:mx-3 md:mb-3"
      >
        <Image
          src={p.image.src}
          alt={p.image.alt}
          fill
          sizes="(min-width: 768px) 96vw, 100vw"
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
    <article data-card className={`${cardBase} invert-section flex flex-col items-center justify-center gap-8 p-6 text-center`}>
      <h3 className="text-heading max-w-[14ch]">
        {f.title}
        <span className="text-muted block">{f.subtitle}</span>
      </h3>
      <PillLink href={f.cta.href} variant="paper">
        {f.cta.label}
      </PillLink>
      <div data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </article>
  );
}
