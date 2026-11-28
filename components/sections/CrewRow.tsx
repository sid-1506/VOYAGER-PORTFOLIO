import Link from "next/link";
import { GridGuides } from "@/components/layout/GridGuides";
import { Doodle } from "@/components/motion/Doodle";
import { Label } from "@/components/ui/Label";
import { team } from "@/content/site";

/** Compact home-page row linking to /crew, with hairlines above and below. */
export function CrewRow() {
  return (
    <section id="crew" aria-label={team.label} className="px-page py-section relative isolate">
      <GridGuides />
      <Doodle kind="straight" />
      <div className="grid-12 items-center gap-y-4 border-y border-hairline py-8">
        <Label className="col-span-12 md:col-span-2">{team.label}</Label>
        <Link
          href={team.row.href}
          className="text-statement group col-span-12 flex min-h-12 items-center gap-4 md:col-span-10 md:col-start-3"
        >
          <span className="underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors duration-500 group-hover:decoration-current">
            {team.row.link}
          </span>
          <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
