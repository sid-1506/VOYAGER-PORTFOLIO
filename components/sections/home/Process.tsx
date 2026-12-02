"use client";

import { useId, useState } from "react";
import { home } from "@/content/site";

/**
 * Heading and a short paragraph on the left; the phases as an accordion on the
 * right. One panel open at a time. Each header is a real button with
 * aria-expanded; each panel is a labelled region, inert while closed.
 * Height animates with a grid-template-rows transition (none with reduced motion).
 */
export function Process() {
  const { heading, intro, phases } = home.process;
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-5 md:col-start-2">
          <h2 className="text-heading">{heading}</h2>
          <p className="text-muted mt-6 max-w-[44ch]">{intro}</p>
        </div>

        <ul className="col-span-12 border-b border-hairline md:col-span-6 md:col-start-7 md:mt-3">
          {phases.map((phase, i) => {
            const isOpen = open === i;
            const btn = `${id}-button-${i}`;
            const panel = `${id}-panel-${i}`;
            return (
              <li key={phase.title} className="border-t border-hairline">
                <h3>
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="text-lead flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    {phase.title}
                    <span
                      aria-hidden="true"
                      className={`relative size-3.5 shrink-0 transition-transform duration-500 ease-out-expo motion-reduce:transition-none ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-current" />
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-current" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panel}
                  role="region"
                  aria-labelledby={btn}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-600 ease-out-expo motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-muted max-w-[52ch] pb-6 pr-10">{phase.body}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
