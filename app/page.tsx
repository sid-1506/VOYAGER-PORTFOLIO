import { Footer } from "@/components/layout/Footer";
import { MaskText } from "@/components/motion/MaskText";
import { home } from "@/content/site";

export default function Home() {
  return (
    <>
      <main className="px-page pb-section pt-[calc(var(--nav-h)+80px)]">
        <div className="grid-12">
          <MaskText as="h1" lines={home.hero.headline} className="text-display col-span-12 md:col-start-2 md:col-span-11" />
        </div>
      </main>
      <Footer />
    </>
  );
}
