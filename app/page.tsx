import { Footer } from "@/components/layout/Footer";
import { Approach } from "@/components/sections/Approach";
import { CrewRow } from "@/components/sections/CrewRow";
import { CTA } from "@/components/sections/CTA";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Projects } from "@/components/sections/Projects";
import { Services } from "@/components/sections/Services";
import { Statement } from "@/components/sections/Statement";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Statement />
        <Marquee />
        <Services />
        <Projects />
        <Approach />
        <CrewRow />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
