import type { Metadata } from "next";
import { Topo } from "@/components/brand/Topo";
import { Footer } from "@/components/layout/Footer";
import { Intro } from "@/components/sections/about/Intro";
import { People } from "@/components/sections/about/People";
import { ServiceSpecs } from "@/components/sections/about/ServiceSpecs";
import { Story } from "@/components/sections/about/Story";
import { WorkAbroad } from "@/components/sections/about/WorkAbroad";
import { Closing } from "@/components/sections/Closing";
import { seo } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ path: "/about", ...seo.about });

export default function AboutPage() {
  return (
    <>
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
