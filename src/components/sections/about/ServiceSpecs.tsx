import { about, services } from "@/content/site";

/** Each service: name on the left; a paragraph and a hairline spec list on the right. */
export function ServiceSpecs() {
  const { heading, specLabels } = about.services;
  return (
    <section className="px-page pt-section">
      <div className="grid-12">
        <h2 className="text-heading col-span-12 md:col-span-9 md:col-start-2">{heading}</h2>
      </div>
      <ul className="mt-12 md:mt-20">
        {services.map((s) => (
          <li key={s.name} className="grid-12 gap-y-6 pb-14">
            <div aria-hidden="true" className="col-span-12 mb-0 border-t border-hairline md:col-span-11 md:col-start-2" />
            <h3 className="text-title col-span-12 md:col-span-4 md:col-start-2">{s.name}</h3>
            <div className="col-span-12 md:col-span-6 md:col-start-7">
              <p className="max-w-[60ch]">{s.detail}</p>
              <dl className="text-meta mt-8 border-b border-hairline">
                {(Object.keys(specLabels) as (keyof typeof specLabels)[]).map((k) => (
                  <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-6 border-t border-hairline py-2.5">
                    <dt className="text-muted">{specLabels[k]}</dt>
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
}
