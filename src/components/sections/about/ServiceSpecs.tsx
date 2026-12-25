import Link from "next/link";
import { about, serviceGroups } from "@/content/site";

/**
 * The services by group. Each group opens with a small label row (name left,
 * note right); each service has its name on the left, a paragraph and a hairline
 * spec list on the right.
 */
export function ServiceSpecs() {
  const { heading, specLabels } = about.services;
  return (
    <section className="px-page pt-section">
      <div className="grid-12">
        <h2 className="text-heading col-span-12 md:col-span-9 md:col-start-2">{heading}</h2>
      </div>
      {serviceGroups.map((g, i) => {
        const labels = { ...specLabels, ...(g.specLabel ? { stack: g.specLabel } : {}) };
        return (
          <section key={g.name} className={i === 0 ? "mt-12 md:mt-20" : "mt-6 md:mt-10"}>
            <div className="grid-12">
              <div className="text-meta col-span-12 flex items-baseline justify-between gap-x-6 pb-3 md:col-span-11 md:col-start-2">
                <h3>{g.name}</h3>
                <p className="text-muted text-right">{g.note}</p>
              </div>
            </div>
            <ul>
              {g.services.map((s) => (
                <li key={s.name} className="grid-12 gap-y-6 pb-14">
                  <div aria-hidden="true" className="col-span-12 mb-0 border-t border-hairline md:col-span-11 md:col-start-2" />
                  <h4 className="text-title col-span-12 md:col-span-4 md:col-start-2">
                    {s.slug ? (
                      <Link href={`/services/${s.slug}`} className="underline-offset-[0.2em] decoration-1 hover:underline">
                        {s.name}
                      </Link>
                    ) : (
                      s.name
                    )}
                  </h4>
                  <div className="col-span-12 md:col-span-6 md:col-start-7">
                    <p className="max-w-[60ch]">{s.detail}</p>
                    <dl className="text-meta mt-8 border-b border-hairline">
                      {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
                        <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-6 border-t border-hairline py-2.5">
                          <dt className="text-muted">{labels[k]}</dt>
                          <dd className="text-right">{s.specs[k]}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
