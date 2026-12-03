import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { ImageCredit } from "@/components/sections/about/ImageCredit";
import { Intro } from "@/components/sections/about/Intro";
import { People } from "@/components/sections/about/People";
import { ServiceSpecs } from "@/components/sections/about/ServiceSpecs";
import { Story } from "@/components/sections/about/Story";
import { WorkAbroad } from "@/components/sections/about/WorkAbroad";
import { ClosingQuote } from "@/components/sections/ClosingQuote";
import { seo } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ path: "/about", ...seo.about });

export default function AboutPage() {
  return (
    <>
      <main>
        <Intro />
        <Story />
        <ServiceSpecs />
        <WorkAbroad />
        <People />
        <ClosingQuote />
        <ImageCredit />
      </main>
      <Footer />
    </>
  );
}
