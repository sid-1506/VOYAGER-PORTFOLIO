import { Field, FloatingProbe, ProbeLabel } from "@/components/brand/Field";
import { Doodle } from "@/components/motion/Doodle";
import { TextLink } from "@/components/ui/TextLink";
import { closing } from "@/content/site";

/**
 * The close of the home and About pages, before the footer: one line inviting
 * contact, set on the signal field. On the home page the trajectory sweeps out
 * past the right edge under that line ([data-trajectory="exit"]); on phones a
 * short line ends in the probe dot, which drifts off instead (`doodle`: home
 * page only, where the trajectory runs).
 *
 * The field rises out of the paper slowly, through pale blue into signal blue
 * (the room above the line, .vy-closing, is where that happens), then runs to
 * deep space at the bottom, the colour the footer starts in. Voyager 1 sits top
 * right, still pinging home.
 */
export function Closing({ doodle = false }: { doodle?: boolean }) {
  return (
    <section className="vy-closing on-field relative isolate px-page">
      <Field className="vy-closing-field" blobs={["soft", "core"]} drift />

      <div className="vy-closing-probe pointer-events-none absolute right-5 flex flex-col items-start gap-2 md:right-[10.8vw]">
        <FloatingProbe probeClassName="w-[52px] md:w-[84px]" ping />
        <ProbeLabel line="Since 1977, still sending signals home." className="hidden text-paper md:block" />
      </div>

      <div className="grid-12">
        <p
          data-trajectory="exit"
          className="text-title col-span-12 flex flex-wrap items-center gap-x-[0.35em] md:col-span-9 md:col-start-2"
        >
          <span>{closing.lead}</span>
          <TextLink href={closing.cta.href} data-click-sound>{closing.cta.label}</TextLink>
        </p>
        {doodle ? <Doodle variant="exit" className="col-span-12 mt-8 ml-2" /> : null}
      </div>
    </section>
  );
}
