import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { about } from "@/content/site";

/** Everyone at the same size: 4 across on desktop, 2 on mobile, 4:5 portraits. */
export function Team() {
  const { heading, intro, members } = about.team;
  return (
    <section className="px-page pt-section">
      <div className="grid-12 items-end gap-y-4">
        <h2 className="text-heading col-span-12 md:col-span-6 md:col-start-2">{heading}</h2>
        <p className="text-muted col-span-12 max-w-[40ch] md:col-span-4 md:col-start-9">{intro}</p>
      </div>
      <div className="grid-12 mt-12 md:mt-20">
        <Reveal as="ul" className="col-span-12 grid grid-cols-2 gap-x-(--gutter) gap-y-10 md:col-span-11 md:col-start-2 md:grid-cols-4 md:gap-y-14">
          {members.map((m) => (
            <li key={m.name} className="group">
              <div className="relative aspect-[4/5] overflow-hidden bg-hairline">
                <Image
                  src={m.image.src}
                  alt={`${m.name}, ${m.role} at Voyager`}
                  fill
                  sizes="(min-width: 768px) 22vw, 46vw"
                  className="object-cover object-[50%_30%] grayscale transition-[filter] duration-700 ease-out-power3 can-hover:group-hover:grayscale-0"
                />
              </div>
              <p className="text-meta mt-3 font-medium">{m.name}</p>
              <p className="text-meta text-muted">{m.role}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
