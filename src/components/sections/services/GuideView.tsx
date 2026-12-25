import type { Metadata } from "next";
import { Topo } from "@/components/brand/Topo";
import { Footer } from "@/components/layout/Footer";
import { Closing } from "@/components/sections/Closing";
import { Block, Lines, Points, Questions } from "@/components/sections/services/Blocks";
import { PageIntro } from "@/components/sections/services/PageIntro";
import { JsonLd } from "@/components/seo/JsonLd";
import { TextLink } from "@/components/ui/TextLink";
import { type GuideSection, guideBySlug, guideUi } from "@/content/guides";
import { serviceBySlug, servicePageUi } from "@/content/service-pages";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

/** Metadata for app/guides/<slug>/page.tsx. */
export function guideMetadata(slug: string): Metadata {
  const guide = guideBySlug(slug);
  return pageMetadata({ path: `/guides/${slug}`, metaTitle: guide.metaTitle, description: guide.description });
}

const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/** A whole guide. One small route file per guide, for the reason given in ServiceView. */
export function GuideView({ slug }: { slug: string }) {
  const guide = guideBySlug(slug);
  const service = serviceBySlug(guide.service);

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: `/guides/${slug}`,
          name: guide.metaTitle,
          description: guide.description,
          breadcrumb: guide.title,
          parent: { name: servicePageUi.crumb, path: "/services" },
          article: { headline: guide.title, published: guide.published, updated: guide.updated },
        })}
      />
      <main>
        <div className="relative isolate pb-16 md:pb-24">
          <Topo />
          <article>
            <PageIntro
              crumb={{ label: servicePageUi.crumb, href: "/services" }}
              title={[guide.title]}
              size="heading"
              lead={guide.answer}
            >
              <p className="text-meta text-muted">
                {guideUi.by}
                <br />
                {guideUi.updated} <time dateTime={guide.updated}>{longDate(guide.updated)}</time>
              </p>
            </PageIntro>

            {guide.sections.map((s) => (
              <Section key={s.heading} section={s} />
            ))}

            <Block heading={guide.studio.heading}>
              <p className="text-lead max-w-[46ch]">{guide.studio.body}</p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                <TextLink href={guideUi.contact.href} data-click-sound>
                  {guideUi.contact.label}
                </TextLink>
                <TextLink href={`/services/${service.slug}`}>{service.name}</TextLink>
              </div>
            </Block>

            <Block heading={guideUi.questions}>
              <Questions items={guide.questions} />
            </Block>
          </article>
        </div>
        <Closing />
      </main>
      <Footer />
    </>
  );
}

function Section({ section: s }: { section: GuideSection }) {
  if (s.kind === "table") return <Compare section={s} />;
  return (
    <Block heading={s.heading}>
      {"intro" in s && s.intro ? <p className="mb-6 max-w-[60ch]">{s.intro}</p> : null}
      {s.kind === "steps" ? <Points items={s.items} ordered /> : null}
      {s.kind === "list" ? <Lines items={s.items} /> : null}
      {s.kind === "text"
        ? s.body.map((text, i) => (
            <p key={text} className={`max-w-[60ch] ${i > 0 ? "mt-4" : ""}`}>
              {text}
            </p>
          ))
        : null}
    </Block>
  );
}

/** Full width comparison. On phones each row stacks, with its column name above each cell. */
function Compare({ section: s }: { section: Extract<GuideSection, { kind: "table" }> }) {
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-10">
        <h2 className="text-title col-span-12 md:col-span-9 md:col-start-2">{s.heading}</h2>
        <div className="col-span-12 md:col-span-11 md:col-start-2">
          <table className="w-full table-fixed border-b border-hairline text-left max-md:block">
            <thead className="text-meta text-muted max-md:sr-only">
              <tr>
                {s.columns.map((c, i) => (
                  <th key={c} scope="col" className={`pb-3 pr-6 font-normal ${i === 0 ? "w-1/4" : ""}`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-md:block">
              {s.rows.map((cells) => (
                <tr key={cells[0]} className="border-t border-hairline align-top max-md:block max-md:py-5">
                  <th scope="row" className="py-5 pr-6 font-medium max-md:block max-md:p-0">
                    {cells[0]}
                  </th>
                  {cells.slice(1).map((cell, i) => (
                    <td key={i} className="py-5 pr-6 max-md:mt-3 max-md:block max-md:p-0">
                      <span aria-hidden="true" className="text-meta text-muted mb-0.5 block md:hidden">
                        {s.columns[i + 1]}
                      </span>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
