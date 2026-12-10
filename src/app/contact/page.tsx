import type { Metadata } from "next";
import { Field, FloatingProbe } from "@/components/brand/Field";
import { ContactForm } from "@/components/contact/ContactForm";
import { Footer } from "@/components/layout/Footer";
import { MaskText } from "@/components/motion/MaskText";
import { TitleStroke } from "@/components/motion/TitleStroke";
import { JsonLd } from "@/components/seo/JsonLd";
import { contact, seo, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  metaTitle: seo.contact.metaTitle,
  description: seo.contact.description,
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: "/contact",
          type: "ContactPage",
          name: seo.contact.metaTitle,
          description: seo.contact.description,
          breadcrumb: seo.contact.title,
        })}
      />
      <main className="px-page pb-section">
        <section className="relative isolate pt-[calc(var(--nav-h)+clamp(56px,10svh,128px))]">
          {/* v2: a small signal field at the right of the title, Voyager 1 pinging in its dark core. */}
          <Field className="vy-page-field -mx-[var(--page-x)]" blobs={["blue", "soft", "core"]} drift />
          <div className="pointer-events-none absolute right-[9vw] top-[clamp(150px,10.5vw,200px)] hidden md:block">
            <FloatingProbe probeClassName="w-[clamp(56px,5vw,84px)]" ping />
          </div>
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
