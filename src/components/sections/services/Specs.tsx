import { about, type Service } from "@/content/site";

/** The hairline spec list of a service: scope, timeline and stack. */
export function Specs({ service }: { service: Service }) {
  const { specLabels } = about.services;
  return (
    <dl className="text-meta border-b border-hairline">
      {(Object.keys(specLabels) as (keyof typeof specLabels)[]).map((k) => (
        <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-6 border-t border-hairline py-2.5">
          <dt className="text-muted">{specLabels[k]}</dt>
          <dd className="text-right">{service.specs[k]}</dd>
        </div>
      ))}
    </dl>
  );
}
