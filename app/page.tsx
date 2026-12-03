import { Footer } from "@/components/layout/Footer";
import { Trajectory } from "@/components/motion/Trajectory";
import { ClosingQuote } from "@/components/sections/ClosingQuote";
import { FeatureImage } from "@/components/sections/home/FeatureImage";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { WhatWeBuild } from "@/components/sections/home/WhatWeBuild";
import { WorkList } from "@/components/sections/home/WorkList";

export default function Home() {
  return (
    <>
      <main className="relative">
        <Hero />
        <FeatureImage />
        <WhatWeBuild />
        <WorkList />
        <Process />
        <ClosingQuote doodle />
        <Trajectory />
      </main>
      <Footer />
    </>
  );
}
