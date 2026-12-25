import type { Metadata } from "next";
import { Topo } from "@/components/brand/Topo";
import { Footer } from "@/components/layout/Footer";
import { Closing } from "@/components/sections/Closing";
import { Block, PageLinks } from "@/components/sections/services/Blocks";
import { PageIntro } from "@/components/sections/services/PageIntro";
import { JsonLd } from "@/components/seo/JsonLd";
import { guides } from "@/content/guides";
import { servicesHub } from "@/content/service-pages";
import { serviceGroups } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

const { metaTitle, description } = servicesHub;

export const metadata: Metadata = pageMetadata({ path: "/services", metaTitle, description });

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/services",
          type: "CollectionPage",
          name: metaTitle,
          description,
          breadcrumb: servicesHub.title[0],
        })}
      />
      <main>
        <div className="relative isolate pb-16 md:pb-24">
          <Topo />
          <PageIntro title={servicesHub.title} lead={servicesHub.answer} />
          {serviceGroups.map((group) => (
            <Block key={group.name} heading={group.name}>
              <p className="text-muted mb-6">{group.note}</p>
              {group.services.some((s) => s.slug) ? (
                <PageLinks
                  items={group.services.flatMap((s) =>
                    s.slug ? [{ href: `/services/${s.slug}`, label: s.name, note: s.summary }] : [],
                  )}
                />
              ) : (
                <ul>
                  {group.services.map((s) => (
                    <li key={s.name} className="border-t border-hairline py-5 last:border-b">
                      <p className="text-lead">{s.name}</p>
                      <p className="text-meta text-muted mt-1">{s.summary}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Block>
          ))}
          <Block heading={servicesHub.guides.heading}>
            <p className="text-muted mb-6">{servicesHub.guides.note}</p>
            <PageLinks items={guides.map((g) => ({ href: `/guides/${g.slug}`, label: g.title, note: g.summary }))} />
          </Block>
        </div>
        <Closing />
      </main>
      <Footer />
    </>
  );
}
