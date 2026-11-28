import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { GridGuides } from "@/components/layout/GridGuides";
import { MaskText } from "@/components/motion/MaskText";
import { CrewGrid } from "@/components/sections/Team";
import { Label } from "@/components/ui/Label";
import { team } from "@/content/site";

export const metadata: Metadata = {
  title: team.seo.title,
  description: team.seo.description,
  alternates: { canonical: "/crew" },
  openGraph: { url: "/crew" },
};

export default function CrewPage() {
  return (
    <>
      <main className="px-page pb-section relative isolate pt-32 md:pt-40">
        <GridGuides />
        <div className="grid-12 items-baseline gap-y-6">
          <Label className="col-span-12 md:col-span-2">{team.label}</Label>
          <h1 className="text-heading col-span-12 uppercase md:col-span-10 md:col-start-3">
            <MaskText text={team.heading} />
          </h1>
        </div>
        <div className="mt-16 md:mt-24">
          <CrewGrid />
        </div>
      </main>
      <Footer />
    </>
  );
}
