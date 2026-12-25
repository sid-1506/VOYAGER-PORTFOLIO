import Link from "next/link";
import type { ReactNode } from "react";
import { Field } from "@/components/brand/Field";
import { MaskText } from "@/components/motion/MaskText";
import { TitleStroke } from "@/components/motion/TitleStroke";
import { servicePageUi } from "@/content/service-pages";

/**
 * The top of the service and guide pages: an optional link back up, the title on
 * the small signal field (as on About), and the page's answer in one paragraph.
 * `children` sit to the right of the paragraph on desktop, under it on phones.
 */
export function PageIntro({
  crumb,
  title,
  size = "display",
  lead,
  children,
}: {
  crumb?: { label: string; href: string };
  title: readonly string[];
  /** `heading` for titles that are a full sentence. */
  size?: "display" | "heading";
  lead: string;
  children?: ReactNode;
}) {
  return (
    <section className="px-page relative isolate pt-[calc(var(--nav-h)+clamp(56px,10svh,128px))]">
      <Field className="vy-page-field" blobs={["blue", "soft", "core"]} drift />
      <div className="grid-12">
        {crumb ? (
          <nav
            aria-label={servicePageUi.breadcrumbLabel}
            className="text-meta col-span-12 mb-3 md:col-span-10 md:col-start-2"
          >
            <Link href={crumb.href} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
              <span aria-hidden="true">←</span>
              {crumb.label}
            </Link>
          </nav>
        ) : null}
        <MaskText
          as="h1"
          lines={title}
          data-title-stroke=""
          className={`col-span-12 md:col-start-2 ${size === "display" ? "text-display md:col-span-11" : "text-heading max-w-[18ch] md:col-span-8"}`}
        />
      </div>
      <TitleStroke />
      <div className="grid-12 mt-16 gap-y-12 md:mt-24">
        <p className="text-lead col-span-12 max-w-[46ch] md:col-span-6 md:col-start-2">{lead}</p>
        {children ? <div className="col-span-12 md:col-span-4 md:col-start-9">{children}</div> : null}
      </div>
    </section>
  );
}
