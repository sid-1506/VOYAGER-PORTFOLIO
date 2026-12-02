import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { MaskText } from "@/components/motion/MaskText";
import { TitleStroke } from "@/components/motion/TitleStroke";
import { contact, seo, site } from "@/content/site";

export const metadata: Metadata = {
  title: seo.contact.title,
  description: seo.contact.description,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", title: `${seo.contact.title} — Voyager`, description: seo.contact.description },
};

export default function ContactPage() {
  return (
    <>
      <main className="px-page pb-section relative pt-[calc(var(--nav-h)+80px)]">
        <div className="grid-12">
          <MaskText as="h1" lines={contact.title} data-title-stroke="" className="text-display col-span-12 md:col-start-2 md:col-span-11" />
          <p className="text-lead col-span-12 mt-8 md:col-start-2 md:col-span-6">{contact.intro}</p>
          <a href={`mailto:${site.contact.email}`} className="vy-link text-lead col-span-12 w-fit md:col-start-2">
            <span className="vy-link-text">{site.contact.email}</span>
          </a>
        </div>
        <TitleStroke />
      </main>
      <Footer />
    </>
  );
}
