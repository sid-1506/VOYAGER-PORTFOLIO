import { Doodle } from "@/components/motion/Doodle";
import { MaskText } from "@/components/motion/MaskText";
import { TextLink } from "@/components/ui/TextLink";
import { home } from "@/content/site";

/**
 * Huge sentence-case headline, a small descriptor beside its last line (lg+),
 * then one lead paragraph and a text link. On desktop the trajectory starts in
 * the gap under the headline ([data-trajectory="start"]); on phones a short
 * doodle underlines the lead instead.
 */
export function Hero() {
  const { headline, descriptor, lead, cta } = home.hero;
  return (
    <section className="px-page pt-[calc(var(--nav-h)+clamp(56px,10svh,128px))]">
      <div className="grid-12">
        <MaskText
          as="h1"
          lines={headline}
          data-trajectory="start"
          className="text-display col-span-12 row-start-1 max-sm:text-[3rem] md:col-span-11 md:col-start-2"
        />
        <p className="text-meta row-start-1 hidden max-w-[30ch] self-end pb-[0.2em] lg:col-span-3 lg:col-start-10 lg:block">
          {descriptor}
        </p>
      </div>

      <div className="grid-12 mt-[clamp(64px,8vw,128px)] gap-y-6">
        <p className="text-meta col-span-12 max-w-[34ch] md:col-span-5 md:col-start-2 lg:hidden">{descriptor}</p>
        <p className="text-lead col-span-12 max-w-[50ch] md:col-span-9 md:col-start-2 lg:col-span-7 lg:col-start-2">
          {lead}
        </p>
        <Doodle variant="underline" className="col-span-12 -mt-3 ml-2" />
        <div className="col-span-12 md:col-start-2">
          <TextLink href={cta.href} data-click-sound>{cta.label}</TextLink>
        </div>
      </div>
    </section>
  );
}
