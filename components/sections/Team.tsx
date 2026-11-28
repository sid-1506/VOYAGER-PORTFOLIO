import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Label } from "@/components/ui/Label";
import { team } from "@/content/site";

/** Simple crew grid: 4 columns desktop, 2 mobile. Grayscale 4:5 portraits. */
export function Team() {
  return (
    <section id="about" aria-labelledby="team-heading" className="px-page py-[clamp(6rem,12vw,10rem)]">
      <div className="grid-12 items-end gap-y-6">
        <Label className="col-span-12 md:col-span-3">{team.label}</Label>
        <h2 id="team-heading" className="text-heading col-span-12 md:col-span-9">
          {team.heading}
        </h2>
      </div>

      <Reveal as="ul" stagger={0.08} className="mt-16 grid grid-cols-2 gap-x-[var(--gutter)] gap-y-10 md:mt-24 md:grid-cols-4 md:gap-y-14">
        {team.members.map((m) => (
          <li key={m.name} className="group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-hairline">
              <Image
                src={m.image.src}
                alt={`Portrait of ${m.name}, ${m.role} at Voyager`}
                fill
                sizes="(min-width: 768px) 24vw, 48vw"
                className="object-cover object-[50%_30%] grayscale transition-[scale] duration-1000 ease-out-expo group-hover:scale-[1.04]"
              />
            </div>
            <p className="text-nav mt-3 font-medium">{m.name}</p>
            <p className="text-nav text-muted">{m.role}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
