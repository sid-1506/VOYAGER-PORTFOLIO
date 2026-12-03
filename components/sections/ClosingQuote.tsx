import { Doodle } from "@/components/motion/Doodle";
import { TextLink } from "@/components/ui/TextLink";
import { closing } from "@/content/site";

/**
 * The closing quote before the footer (home and About), then one line inviting
 * contact. On the home page the trajectory sweeps out past the right edge in the
 * gap under the quote ([data-trajectory="exit"]); on phones a short line ends in
 * the probe dot, which drifts off instead (`doodle`: home page only, where the
 * trajectory runs).
 */
export function ClosingQuote({ doodle = false }: { doodle?: boolean }) {
  return (
    <section className="px-page py-section">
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
