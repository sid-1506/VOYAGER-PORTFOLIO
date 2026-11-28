import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactParallax } from "@/components/contact/ContactParallax";
import { Footer } from "@/components/layout/Footer";
import { MaskText } from "@/components/motion/MaskText";
import { Label } from "@/components/ui/Label";
import { contact, isTodo, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `${contact.intro} ${site.name} — ${site.location}.`,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

export default function ContactPage() {
  const email = isTodo(site.contact.email) ? null : site.contact.email;
  return (
    <>
      <main className="relative isolate">
        <ContactParallax />
        <div className="px-page pb-24 pt-28 md:pb-32 md:pt-36">
          <Label>{site.name}</Label>
          <h1 className="text-display mt-6">
            <MaskText text={contact.heading} />
          </h1>

          <div className="grid-12 mt-16 gap-y-14 md:mt-24">
            <div className="col-span-12 flex flex-col gap-6 md:col-span-4">
              <p className="text-statement max-w-[22ch] text-left">{contact.intro}</p>
              {email ? (
                <a href={`mailto:${email}`} className="text-nav w-fit underline decoration-1 underline-offset-4 hover:opacity-70">
                  {email}
                </a>
              ) : null}
              <p className="text-label text-muted">( {site.location} )</p>
            </div>
            <div className="col-span-12 md:col-span-7 md:col-start-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <Footer wordmark={false} />
    </>
  );
}
