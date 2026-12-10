import { Footer } from "@/components/layout/Footer";
import { Trajectory } from "@/components/motion/Trajectory";
import { Closing } from "@/components/sections/Closing";
import { FeatureImage } from "@/components/sections/home/FeatureImage";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { WhatWeBuild } from "@/components/sections/home/WhatWeBuild";
import { WorkList } from "@/components/sections/home/WorkList";
import { JsonLd } from "@/components/seo/JsonLd";
import { seo } from "@/content/site";
import { pageGraph } from "@/lib/structured-data";

export default function Home() {
  return (
    <>
      <JsonLd data={pageGraph({ path: "/", name: seo.home.metaTitle, description: seo.home.description })} />
      <main className="relative">
        <Hero />
        <FeatureImage />
        <WhatWeBuild />
        <WorkList />
        <Process />
        <Closing doodle />
        <Trajectory />
      </main>
      <Footer />
    </>
  );
}
