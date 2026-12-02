import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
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
      <main className="px-page pb-section">
        <section className="relative pt-[calc(var(--nav-h)+clamp(56px,10vh,128px))]">
          <div className="grid-12">
            <MaskText
              as="h1"
              lines={contact.title}
              data-title-stroke=""
              className="text-display col-span-12 md:col-span-11 md:col-start-2"
            />
          </div>
          <TitleStroke />
          <div className="grid-12 mt-16 gap-y-4 md:mt-24">
            <p className="text-lead col-span-12 max-w-[34ch] md:col-span-6 md:col-start-2">{contact.intro}</p>
            <div className="col-span-12 md:col-span-6 md:col-start-2">
              <a href={`mailto:${site.contact.email}`} className="vy-link text-lead">
                <span className="vy-link-text">{site.contact.email}</span>
              </a>
            </div>
          </div>
        </section>

        <div className="grid-12 mt-20 md:mt-32">
          <div className="col-span-12 md:col-span-7 md:col-start-2">
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
