import { footer } from "@/content/site";

/**
 * Credit for the spacecraft imagery in the footer wordmark: the last line of About.
 * v2: it sits on deep space, so the closing quote runs dark straight into the footer
 * instead of breaking for a strip of paper.
 */
export function ImageCredit() {
  return (
    <section className="on-field bg-space px-page pb-10">

      <div className="grid-12">
        <p className="text-meta text-muted col-span-12 md:col-span-9 md:col-start-2">{footer.imageCredit}</p>
      </div>
    </section>
  );
}
