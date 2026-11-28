import { MaskText } from "@/components/motion/MaskText";
import { PillLink } from "@/components/ui/PillButton";
import { cta } from "@/content/site";

/** Ink call to action above the footer. Characters rise in on scroll. */
export function CTA() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="invert-section px-page flex flex-col items-center pt-[clamp(7rem,16vw,13rem)] text-center"
    >
      <h2 id="cta-heading" className="max-w-[11ch] text-[min(var(--text-display),17vw)] font-medium leading-[0.88] tracking-[-0.05em]">
        <MaskText text={cta.heading} trigger="scroll" stagger={0.02} />
      </h2>
      <PillLink href={cta.button.href} variant="paper" className="mt-12">
        {cta.button.label}
      </PillLink>
    </section>
  );
}
