import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Intro } from "@/components/sections/about/Intro";
import { ServiceSpecs } from "@/components/sections/about/ServiceSpecs";
import { Story } from "@/components/sections/about/Story";
import { Team } from "@/components/sections/about/Team";
import { WorkAbroad } from "@/components/sections/about/WorkAbroad";
import { ClosingQuote } from "@/components/sections/ClosingQuote";
import { seo } from "@/content/site";

export const metadata: Metadata = {
  title: seo.about.title,
  description: seo.about.description,
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title: `${seo.about.title} — Voyager`, description: seo.about.description },
};

export default function AboutPage() {
  return (
    <>
      <main>
        <Intro />
        <Story />
        <ServiceSpecs />
        <WorkAbroad />
        <Team />
        <ClosingQuote />
      </main>
      <Footer />
    </>
  );
}
