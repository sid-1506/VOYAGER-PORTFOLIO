import { TextLink } from "@/components/ui/TextLink";
import { home, services } from "@/content/site";

/** Heading on the left; services as a two-column list on the right, hairlines between rows. */
export function WhatWeBuild() {
  const { heading, link } = home.build;
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 flex flex-col items-start gap-6 md:col-span-4 md:col-start-2">
          <h2 className="text-heading">{heading}</h2>
          <TextLink href={link.href}>{link.label}</TextLink>
        </div>
        <ul className="col-span-12 grid grid-cols-1 gap-x-(--gutter) sm:grid-cols-2 md:col-span-7 md:col-start-6 md:grid-cols-1 lg:grid-cols-2">
          {services.map((s) => (
            <li key={s.name} className="border-t border-hairline pb-12 pt-5">
              <h3 className="text-title">{s.name}</h3>
              <p className="text-muted mt-3 max-w-[36ch]">{s.summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
