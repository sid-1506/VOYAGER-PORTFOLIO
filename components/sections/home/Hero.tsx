import { Field, FloatingProbe, ProbeLabel } from "@/components/brand/Field";
import { Doodle } from "@/components/motion/Doodle";
import { MaskText } from "@/components/motion/MaskText";
import { TextLink } from "@/components/ui/TextLink";
import { home } from "@/content/site";

/**
 * Huge sentence-case headline, a small descriptor beside its last line (lg+),
 * then one lead paragraph and a text link. On desktop the trajectory starts in
 * the gap under the headline ([data-trajectory="start"]); on phones a short
 * doodle underlines the lead instead.
 *
 * v2: the signal field. Tablet and up it rises from the top-right with Voyager 1
 * in it ([data-trajectory="probe"]: the trajectory sends a dotted signal line
 * out to it). On phones the field fills the whole first screen and the text
 * turns paper. [data-nav-field-end] tells the nav where the field stops.
 */
export function Hero() {
  const { headline, descriptor, lead, cta } = home.hero;
  return (
    <section className="relative isolate px-page pt-[calc(var(--nav-h)+clamp(56px,10svh,128px))] max-md:on-field">
      <Field className="vy-hero-field" blobs={["blue", "soft", "core", "band"]} drift />
      <div
        aria-hidden="true"
        data-nav-field-end
        className="pointer-events-none absolute left-0 h-px w-px max-md:bottom-28 md:top-[36vw]"
      />

      {/* Voyager 1, top right, on the blue (phones) or in the dark core (tablet and up). */}
      <div className="pointer-events-none absolute right-5 top-[calc(var(--nav-h)+12px)] flex flex-col items-end gap-1 md:hidden">
        <FloatingProbe probeClassName="w-[56px]" ping />
        <ProbeLabel line="Since 1977." className="text-right text-paper" />
      </div>
      <div className="pointer-events-none absolute left-[calc(100%-23.2vw)] top-[17vw] hidden items-start gap-3.5 md:flex">
        <span data-trajectory="probe" className="block">
          <FloatingProbe probeClassName="w-[clamp(56px,5vw,84px)]" ping />
        </span>
        <ProbeLabel line="Launched 1977. Still going." className="hidden pt-0.5 text-paper lg:block" />
      </div>

      <div className="grid-12">
        <MaskText
          as="h1"
          lines={headline}
          data-trajectory="start"
          className="text-display col-span-12 row-start-1 max-sm:text-[3rem] md:col-span-11 md:col-start-2"
        />
        <p className="text-meta row-start-1 hidden max-w-[30ch] self-end pb-[0.2em] text-paper/85 lg:col-span-3 lg:col-start-10 lg:block">
          {descriptor}
        </p>
      </div>

      <div className="grid-12 mt-[clamp(64px,8vw,128px)] gap-y-6">
        <p className="text-meta col-span-12 max-w-[34ch] max-md:opacity-75 md:col-span-5 md:col-start-2 lg:hidden">{descriptor}</p>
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
