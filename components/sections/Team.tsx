import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { team } from "@/content/site";

/**
 * /crew grid. Everyone at exactly the same size, in content order.
 * Desktop: 4 across, each spanning 2 of the page's 12 columns (columns 3–10, ≈ 920px).
 * Tablet: 3 across. Mobile: 2 across. Only animation: a fade on enter.
 */
export function CrewGrid() {
  return (
    <Reveal as="ul" stagger={0.06} y={0} className="grid-12 gap-y-12">
      {team.members.map((m) => (
        <li key={m.name} className="col-span-6 sm:col-span-4 lg:col-span-2 lg:[&:nth-child(4n+1)]:col-start-3">
          <div className="relative aspect-[4/5] overflow-hidden bg-hairline">
            <Image
              src={m.image.src}
              alt={`Portrait of ${m.name}, ${m.role} at Voyager`}
              fill
              sizes="(min-width: 1024px) 220px, (min-width: 640px) 31vw, 46vw"
              className="object-cover object-[50%_30%] grayscale"
            />
          </div>
          <p className="mt-4 text-[15px] font-medium leading-tight">{m.name}</p>
          <p className="text-muted text-[13px] leading-snug">{m.role}</p>
        </li>
      ))}
    </Reveal>
  );
}
