import { Field, FloatingProbe, ProbeLabel } from "@/components/brand/Field";
import { Doodle } from "@/components/motion/Doodle";
import { TextLink } from "@/components/ui/TextLink";
import { closing } from "@/content/site";

/**
 * The closing quote before the footer (home and About), then one line inviting
 * contact. On the home page the trajectory sweeps out past the right edge in the
 * gap under the quote ([data-trajectory="exit"]); on phones a short line ends in
 * the probe dot, which drifts off instead (`doodle`: home page only, where the
 * trajectory runs).
 *
 * v2: set on the full signal field, which fades in from the paper above and runs
 * dark into the footer. Voyager 1 sits top right, still pinging home.
 */
export function ClosingQuote({ doodle = false }: { doodle?: boolean }) {
  return (
    <section className="on-field relative isolate px-page py-section">
      <Field className="vy-quote-field" blobs={["blue", "soft", "core", "band"]} drift />

      <div className="pointer-events-none absolute right-5 top-[calc(var(--section)*0.3)] flex flex-col items-start gap-2 md:right-[10.8vw] md:top-[calc(var(--section)*0.55)]">
        <FloatingProbe probeClassName="w-[52px] md:w-[84px]" ping />
        <ProbeLabel line="Since 1977, still sending signals home." className="hidden text-paper md:block" />
      </div>

      <div className="grid-12">
        <blockquote data-trajectory="exit" className="col-span-12 md:col-span-9 md:col-start-2">
          {/* The opening mark hangs outside the text edge. */}
          <p className="text-heading md:-indent-[0.4em]">“{closing.quote}”</p>
        </blockquote>
        {doodle ? <Doodle variant="exit" className="col-span-12 mt-12 ml-2" /> : null}
        <p className="text-lead col-span-12 mt-20 flex flex-wrap items-center gap-x-3 md:col-span-9 md:col-start-2 md:mt-28">
          <span>{closing.lead}</span>
          <TextLink href={closing.cta.href} data-click-sound>{closing.cta.label}</TextLink>
        </p>
      </div>
    </section>
  );
}
