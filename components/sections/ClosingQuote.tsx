import Image from "next/image";
import { Drift } from "@/components/motion/Drift";
import { TextLink } from "@/components/ui/TextLink";
import { closing, space, type SiteImage } from "@/content/site";

/**
 * The closing quote before the footer (home and About), then one line inviting
 * contact. On the home page the trajectory sweeps out past the right edge in the
 * gap under the quote ([data-trajectory="exit"]; the lead must stay the
 * blockquote's next sibling).
 *
 * With `drift` (home): three space images placed asymmetrically around the
 * quote, each in columns the text never uses, drifting past at different speeds
 * while the quote stays still.
 */
export function ClosingQuote({ drift = false }: { drift?: boolean }) {
  const quote = (
    <blockquote
      data-trajectory="exit"
      className={`col-span-12 md:col-start-2 ${drift ? "md:col-span-8 md:row-start-2" : "md:col-span-9"}`}
    >
      {/* The opening mark hangs outside the text edge. */}
      <p className="text-heading md:-indent-[0.4em]">“{closing.quote}”</p>
    </blockquote>
  );
  const lead = (
    <p
      className={`text-lead col-span-12 mt-20 flex flex-wrap items-center gap-x-3 md:col-start-2 md:mt-28 ${
        drift ? "md:col-span-6 md:row-start-3 md:self-start" : "md:col-span-9"
      }`}
    >
      <span>{closing.lead}</span>
      <TextLink href={closing.cta.href}>{closing.cta.label}</TextLink>
    </p>
  );

  if (!drift) {
    return (
      <section className="px-page py-section">
        <div className="grid-12">
          {quote}
          {lead}
        </div>
      </section>
    );
  }

  return (
    <Drift className="px-page pt-[calc(var(--section)*0.6)] pb-section">
      <div className="grid-12">
        <Plate
          image={space.uranus}
          speed={14}
          sizes="(min-width: 768px) 24vw, 40vw"
          className="col-span-5 col-start-8 mb-12 aspect-square md:col-span-3 md:col-start-10 md:row-start-1 md:mb-20"
        />
        {quote}
        {lead}
        <Plate
          image={space.neptune}
          speed={-8}
          sizes="(min-width: 768px) 32vw, 58vw"
          className="col-span-7 col-start-6 mt-16 aspect-[4/3] md:col-span-4 md:col-start-9 md:row-start-3 md:mt-40"
        />
        <Plate
          image={space.earthHorizon}
          speed={15}
          sizes="(min-width: 768px) 32vw, 58vw"
          className="col-span-7 col-start-1 mt-12 aspect-[3/2] md:col-span-4 md:col-start-4 md:row-start-4 md:mt-24"
        />
      </div>
    </Drift>
  );
}

function Plate({
  image,
  speed,
  sizes,
  className,
}: {
  image: SiteImage;
  speed: number;
  sizes: string;
  className: string;
}) {
  return (
    <figure data-drift={speed} className={`relative overflow-hidden bg-ink will-change-transform ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        className="object-cover grayscale-70 contrast-90 brightness-80"
      />
    </figure>
  );
}
