import type { Metadata } from "next";
import { Topo } from "@/components/brand/Topo";
import { Footer } from "@/components/layout/Footer";
import { Intro } from "@/components/sections/about/Intro";
import { People } from "@/components/sections/about/People";
import { ServiceSpecs } from "@/components/sections/about/ServiceSpecs";
import { Story } from "@/components/sections/about/Story";
import { WorkAbroad } from "@/components/sections/about/WorkAbroad";
import { Closing } from "@/components/sections/Closing";
import { JsonLd } from "@/components/seo/JsonLd";
import { projects, seo } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  metaTitle: seo.about.metaTitle,
  description: seo.about.description,
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/about",
          type: "AboutPage",
          name: seo.about.metaTitle,
          description: seo.about.description,
          breadcrumb: seo.about.title,
          work: projects,
        })}
      />
      <main>
        {/* Contour lines under everything that sits on paper, down to the closing line. */}
        <div className="relative isolate">
          <Topo />
          <Intro />
          <Story />
          <ServiceSpecs />
          <WorkAbroad />
          <People />
        </div>
        <Closing />
      </main>
      <Footer />
    </>
  );
}
