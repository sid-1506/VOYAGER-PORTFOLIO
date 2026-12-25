import type { Metadata } from "next";
import { Topo } from "@/components/brand/Topo";
import { Footer } from "@/components/layout/Footer";
import { Closing } from "@/components/sections/Closing";
import { Block, Lines, PageLinks, Points, Questions } from "@/components/sections/services/Blocks";
import { PageIntro } from "@/components/sections/services/PageIntro";
import { Specs } from "@/components/sections/services/Specs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TextLink } from "@/components/ui/TextLink";
import { serviceBySlug, servicePageBySlug, servicePageUi as t } from "@/content/service-pages";
import { home, projects, services, ui } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

/** Metadata for app/services/<slug>/page.tsx. */
export function serviceMetadata(slug: string): Metadata {
  const page = servicePageBySlug(slug);
  return pageMetadata({ path: `/services/${slug}`, metaTitle: page.metaTitle, description: page.description });
}

/**
 * A whole service page. Each one has its own small route file instead of one
 * [slug] route: with Cache Components a dynamic route answers unknown addresses
 * with status 200, and search engines should get a real 404.
 */
export function ServiceView({ slug }: { slug: string }) {
  const page = servicePageBySlug(slug);
  const service = serviceBySlug(slug);

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: `/services/${slug}`,
          name: page.metaTitle,
          description: page.description,
          breadcrumb: service.name,
          parent: { name: t.crumb, path: "/services" },
          service,
          work: page.showWork ? projects : undefined,
        })}
      />
      <main>
        <div className="relative isolate pb-16 md:pb-24">
          <Topo />
          <PageIntro crumb={{ label: t.crumb, href: "/services" }} title={page.title} lead={page.answer}>
            <Specs service={service} />
          </PageIntro>

          <Block heading={t.includes}>
            <Points items={page.includes} />
          </Block>

          {page.showWork ? (
            <Block heading={t.work}>
              <ul>
                {projects.map((p) => (
                  <li key={p.slug} className="border-t border-hairline py-5 last:border-b">
                    <h3 className="text-lead">
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 decoration-1 hover:underline">
                        {p.name}
                        <span className="sr-only">{ui.newTab}</span>
                      </a>
                    </h3>
                    <p className="text-meta text-muted mt-1">
                      {p.category}, {p.location}
                    </p>
                    <p className="mt-3 max-w-[60ch]">{p.summary}</p>
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          <Block heading={t.fit.heading}>
            <h3 className="text-muted pb-3">{t.fit.yes}</h3>
            <Lines items={page.fit.yes} />
            <h3 className="text-muted pb-3 pt-12">{t.fit.no}</h3>
            <Lines items={page.fit.no} />
          </Block>

          <Block heading={t.process.heading}>
            <Points items={home.process.phases} ordered />
            <TextLink href={t.process.link.href} className="mt-6" data-click-sound>
              {t.process.link.label}
            </TextLink>
          </Block>

          <Block heading={t.questions}>
            <Questions items={page.questions} />
          </Block>

          <Block heading={t.more}>
            <PageLinks
              items={services.flatMap((s) =>
                s.slug && s.slug !== slug ? [{ href: `/services/${s.slug}`, label: s.name, note: s.summary }] : [],
              )}
            />
          </Block>
        </div>
        <Closing />
      </main>
      <Footer />
    </>
  );
}
