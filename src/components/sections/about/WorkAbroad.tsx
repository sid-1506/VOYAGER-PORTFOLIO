import Image from "next/image";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { about, projects, ui, type Project } from "@/content/site";

/**
 * Editorial product layout: a large image on one side; name, a paragraph and a
 * hairline spec table on the other. The first project is the large feature,
 * the rest follow at a smaller size in the same pattern.
 */
export function WorkAbroad() {
  const [first, ...others] = projects;
  return (
    <section className="px-page pt-section">
      <div className="grid-12">
        <h2 className="text-heading col-span-12 md:col-span-9 md:col-start-2">{about.abroad.heading}</h2>
      </div>
      <Feature project={first} size="large" />
      {others.map((p) => (
        <Feature key={p.slug} project={p} size="small" />
      ))}
    </section>
  );
}

const host = (url: string) => {
  const u = new URL(url);
  return u.hostname.replace(/^www\./, "");
};

function Feature({ project: p, size }: { project: Project; size: "large" | "small" }) {
  const large = size === "large";
  const l = about.abroad.labels;
  const rows: [string, React.ReactNode][] = [
    [l.client, p.client],
    [l.industry, p.industry],
    [l.location, p.location],
    [l.year, <time key="y">{p.year}</time>],
    [l.scope, p.scope],
    [
      l.website,
      <a key="w" href={p.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:no-underline">
        {host(p.url)}
        <span className="sr-only">{ui.newTab}</span>
      </a>,
    ],
  ];

  return (
    <article className={`grid-12 gap-y-8 ${large ? "mt-12 md:mt-20" : "mt-24 md:mt-40"}`}>
      <ClipReveal
        className={`col-span-12 self-start bg-hairline ${large ? "md:col-span-7 md:col-start-2" : "md:col-span-5 md:col-start-2"}`}
      >
        <Image
          src={p.image.src}
          width={p.image.width}
          height={p.image.height}
          alt={p.image.alt}
          sizes={large ? "(min-width: 768px) 58vw, calc(100vw - 32px)" : "(min-width: 768px) 42vw, calc(100vw - 32px)"}
          className="h-auto w-full"
        />
      </ClipReveal>
      <div className={`col-span-12 ${large ? "md:col-span-4 md:col-start-9" : "md:col-span-5 md:col-start-8"}`}>
        <h3 className={large ? "text-heading" : "text-title"}>{p.name}</h3>
        <p className="mt-5 max-w-[46ch]">{p.summary}</p>
        <dl className="text-meta mt-8 border-b border-hairline">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-6 border-t border-hairline py-2.5">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
