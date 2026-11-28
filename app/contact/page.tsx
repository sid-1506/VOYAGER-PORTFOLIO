import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactParallax } from "@/components/contact/ContactParallax";
import { Footer } from "@/components/layout/Footer";
import { GridGuides } from "@/components/layout/GridGuides";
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
      <main className="px-page pb-section relative isolate pt-32 md:pt-40">
        <ContactParallax />
        <GridGuides />
        <div className="grid-12 items-baseline gap-y-6">
          <Label className="col-span-12 md:col-span-2">{site.name}</Label>
          <h1 className="text-display col-span-12 uppercase md:col-span-10 md:col-start-3">
            <MaskText text={contact.heading} />
          </h1>
        </div>

        <div className="grid-12 mt-16 gap-y-16 md:mt-24">
          <div className="col-span-12 flex flex-col gap-6 md:col-span-10 md:col-start-3 lg:col-span-4 lg:col-start-3">
            <p className="text-statement max-w-[22ch]">{contact.intro}</p>
            {email ? (
              <a
                href={`mailto:${email}`}
                className="text-nav flex min-h-12 w-fit items-center underline decoration-1 underline-offset-4 hover:opacity-70"
              >
                {email}
              </a>
            ) : null}
            <p className="text-label text-muted">( {site.location} )</p>
          </div>
          <div className="col-span-12 md:col-span-10 md:col-start-3 lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer wordmark={false} />
    </>
  );
}
