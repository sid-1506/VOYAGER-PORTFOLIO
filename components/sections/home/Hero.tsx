import { MaskText } from "@/components/motion/MaskText";
import { HeroMosaic, type Tile } from "@/components/sections/home/HeroMosaic";
import { home, space } from "@/content/site";

/*
 * Desktop (md+): 12 columns, three rows. Top: 2 tiles. Middle: 3 tiles with the
 * spacecraft widest in the centre. Bottom: 2 tiles behind the headline.
 * Mobile: 2 columns, 4 tiles, spacecraft first, the Milky Way behind the headline.
 * Bottom-row tiles are darkened further so the paper headline passes WCAG AA.
 */
const tiles: Tile[] = [
  {
    image: space.goldenRecord,
    place: "hidden md:block md:col-span-7 md:row-start-1",
    sizes: "(min-width: 768px) 60vw, 1px",
    speed: -6,
    focus: "50% 42%",
  },
  {
    image: space.paleBlueDot,
    place: "hidden md:block md:col-span-5 md:row-start-1",
    sizes: "(min-width: 768px) 43vw, 1px",
    speed: 5,
    focus: "50% 40%",
  },
  {
    image: space.jupiter,
    place: "col-span-1 row-start-2 md:col-span-3 md:row-start-2",
    sizes: "(min-width: 768px) 26vw, 52vw",
    speed: -4,
  },
  {
    image: space.spacecraft,
    place: "col-span-2 row-start-1 md:col-span-6 md:row-start-2",
    sizes: "(min-width: 768px) 52vw, 160vw",
    speed: 8,
    focus: "72% 45%",
    preload: true,
  },
  {
    image: space.saturn,
    place: "col-span-1 row-start-2 md:col-span-3 md:row-start-2",
    sizes: "(min-width: 768px) 26vw, 52vw",
    speed: -7,
    focus: "50% 50%",
  },
  {
    image: space.milkyWay,
    place: "col-span-2 row-start-3 md:col-span-5 md:row-start-3",
    sizes: "(min-width: 768px) 43vw, 100vw",
    speed: 4,
    tone: "brightness-60",
    focus: "50% 30%",
  },
  {
    image: space.earthTwilight,
    place: "hidden md:block md:col-span-7 md:row-start-3",
    sizes: "(min-width: 768px) 60vw, 1px",
    speed: -5,
    // Its bright twilight band sits behind the first headline line.
    tone: "brightness-45",
    focus: "50% 55%",
  },
];

/**
 * Full-viewport image mosaic on ink, with the headline in paper colour over the
 * bottom row. The descriptor and lead follow on paper; the trajectory starts
 * under them ([data-trajectory="start"]).
 */
export function Hero() {
  const { headline, descriptor, lead } = home.hero;
  return (
    <>
      <section className="relative mt-(--nav-h) h-[calc(100svh-var(--nav-h))] min-h-[520px] bg-ink p-2">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-page pb-[clamp(16px,3svh,40px)]">
          <div className="grid-12">
            <MaskText
              as="h1"
              lines={headline}
              className="hero-headline text-display col-span-12 text-paper md:col-span-11 md:col-start-2"
            />
          </div>
        </div>
        <HeroMosaic
          tiles={tiles}
          className="h-full grid-cols-2 grid-rows-[34fr_24fr_42fr] md:grid-cols-12 md:grid-rows-[22fr_36fr_42fr]"
        />
      </section>

      <section className="px-page pt-[clamp(56px,8vw,120px)] pb-[clamp(64px,7vw,112px)]">
        <div className="grid-12 gap-y-6">
          <p className="text-meta col-span-12 max-w-[34ch] md:col-span-3 md:col-start-2">{descriptor}</p>
          <p
            data-trajectory="start"
            className="text-lead col-span-12 max-w-[46ch] md:col-span-7 md:col-start-6"
          >
            {lead}
          </p>
        </div>
      </section>
    </>
  );
}
