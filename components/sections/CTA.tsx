import { GridGuides } from "@/components/layout/GridGuides";
import { Doodle } from "@/components/motion/Doodle";
import { MaskText } from "@/components/motion/MaskText";
import { ButtonLink } from "@/components/ui/Button";
import { cta } from "@/content/site";

/**
 * Ink call to action above the footer. Characters rise in on scroll.
 * The scroll doodle ends with a full circle around the button ([data-doodle-target]),
 * so the gap above the button leaves room for that circle.
 */
export function CTA() {
  return (
    <section aria-labelledby="cta-heading" className="invert-section px-page py-section relative isolate">
      <GridGuides />
      <Doodle kind="finale" />
      <div className="grid-12">
        <h2
          id="cta-heading"
          className="col-span-12 text-[min(var(--text-display),15vw)] font-medium uppercase leading-[0.9] tracking-[-0.03em] md:col-span-10 md:col-start-3"
        >
          <MaskText text={cta.heading} trigger="scroll" stagger={0.02} />
        </h2>
        {/* Mobile: starts at column 4 so the doodle's circle fits on screen. */}
        <div className="col-span-9 col-start-4 mt-24 md:col-span-10 md:col-start-3">
          <ButtonLink href={cta.button.href} data-doodle-target>
            {cta.button.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
