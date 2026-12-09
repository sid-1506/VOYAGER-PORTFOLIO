import type { Metadata, Viewport } from "next";
import { Field, FloatingProbe, ProbeLabel } from "@/components/brand/Field";
import { MaskText } from "@/components/motion/MaskText";
import { HomeCountdown } from "@/components/sections/not-found/HomeCountdown";
import { LostSkyLazy } from "@/components/sections/not-found/LostSkyLazy";
import { notFound } from "@/content/site";

export const metadata: Metadata = {
  title: notFound.title,
  // Next adds noindex to 404 responses on its own.
};

export const viewport: Viewport = {
  themeColor: "#04050b",
};

/**
 * 404: signal lost. One screen of deep space on the signal field. The digits are
 * a constellation (LostSky, a canvas): they gather once the intro clears, tear
 * sideways now and then like a dropped transmission, give way to the pointer and
 * ripple when Voyager 1, top right, pings the page. A click sends a ping too.
 * Bottom left, the line; bottom right, the way home: the logo's ring closes over
 * ten seconds and the page heads back to the home page (HomeCountdown).
 *
 * The digits' box ([data-lost-digits]) takes whatever height the text leaves,
 * so the constellation is always as large as the screen allows.
 */
export default function NotFound() {
  return (
    <main className="on-field relative isolate flex min-h-svh flex-col overflow-hidden px-page pt-[calc(var(--nav-h)+16px)] pb-[calc(32px+env(safe-area-inset-bottom))] md:pb-12">
      <Field className="vy-lost-field" blobs={["blue", "soft", "core"]} drift />
      <LostSkyLazy text={notFound.digits} />
      {/* Without JS there is no countdown; the browser goes home on its own. */}
      <noscript>
        <meta httpEquiv="refresh" content={`${notFound.seconds};url=/`} />
      </noscript>

      <div className="pointer-events-none absolute right-5 top-[calc(var(--nav-h)+16px)] flex flex-col items-end gap-1.5 md:right-[8vw] md:top-[calc(var(--nav-h)+4vw)] md:items-start md:gap-2">
        <span data-lost-probe className="block">
          <FloatingProbe probeClassName="w-[48px] md:w-[clamp(60px,5vw,84px)]" rotate={-22} ping />
        </span>
        <ProbeLabel line={notFound.probeLine} className="text-right text-paper md:text-left" />
      </div>

      {/* The constellation is drawn here, by the canvas. */}
      <div aria-hidden="true" className="grid-12 min-h-[34svh] flex-1 pt-20 pb-6 md:pt-[6vw] md:pb-10">
        <div data-lost-digits className="col-span-12 md:col-span-10 md:col-start-2" />
      </div>

      <div className="grid-12 items-end gap-y-10">
        <div className="col-span-12 md:col-span-7 md:col-start-2 lg:col-span-6 lg:col-start-2">
          <p className="text-meta text-muted">{notFound.kicker}</p>
          <MaskText as="h1" lines={notFound.headline} className="text-heading mt-4" />
          <p className="text-lead mt-5 max-w-[34ch] md:mt-6">{notFound.lead}</p>
        </div>
        <div className="col-span-12 md:col-span-4 md:col-start-9 lg:col-span-3 lg:col-start-10">
          <HomeCountdown />
          <p className="text-meta text-muted mt-4 hidden can-hover:block">{notFound.hint}</p>
        </div>
      </div>
    </main>
  );
}
