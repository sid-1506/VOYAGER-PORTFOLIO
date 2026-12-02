import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { MaskText } from "@/components/motion/MaskText";
import { TitleStroke } from "@/components/motion/TitleStroke";
import { about, seo } from "@/content/site";

export const metadata: Metadata = {
  title: seo.about.title,
  description: seo.about.description,
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title: `${seo.about.title} — Voyager`, description: seo.about.description },
};

export default function AboutPage() {
  return (
    <>
      <main className="px-page pb-section relative pt-[calc(var(--nav-h)+80px)]">
        <div className="grid-12">
          <MaskText as="h1" lines={about.title} data-title-stroke="" className="text-display col-span-12 md:col-start-2 md:col-span-11" />
        </div>
        <TitleStroke />
      </main>
      <Footer />
    </>
  );
}
