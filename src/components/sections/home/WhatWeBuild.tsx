import { Topo } from "@/components/brand/Topo";
import { TextLink } from "@/components/ui/TextLink";
import { home, serviceGroups } from "@/content/site";

/**
 * Heading on the left; on the right the services by group. Each group opens with
 * a small label row (name left, note right), then a two-column list with
 * hairlines between rows. Faint contour lines run under the whole section.
 */
export function WhatWeBuild() {
  const { heading, intro, link } = home.build;
  return (
    <section className="px-page relative isolate pt-section">
      <Topo />
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 flex flex-col items-start gap-6 md:col-span-4 md:col-start-2">
          <h2 className="text-heading">{heading}</h2>
          <p className="text-muted max-w-[34ch]">{intro}</p>
          <TextLink href={link.href}>{link.label}</TextLink>
        </div>
        <div className="col-span-12 flex flex-col gap-y-6 md:col-span-7 md:col-start-6">
          {serviceGroups.map((g) => (
            <section key={g.name} aria-labelledby={`build-${slug(g.name)}`}>
              <div className="text-meta flex items-baseline justify-between gap-x-6 pb-3">
                <h3 id={`build-${slug(g.name)}`}>{g.name}</h3>
                <p className="text-muted text-right">{g.note}</p>
              </div>
              <ul className="grid grid-cols-1 gap-x-(--gutter) sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {g.services.map((s) => (
                  <li key={s.name} className="border-t border-hairline pb-12 pt-5">
                    <h4 className="text-title">{s.name}</h4>
                    <p className="text-muted mt-3 max-w-[36ch]">{s.summary}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
