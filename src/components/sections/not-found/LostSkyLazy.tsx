"use client";

import dynamic from "next/dynamic";

/* The root not-found is sent with every route, and the Client Components it
   imports load on every page. This wrapper is all that ships with them; the
   canvas itself is fetched only when a 404 actually renders. */
const LostSky = dynamic(() => import("./LostSky").then((m) => m.LostSky), { ssr: false });

export function LostSkyLazy({ text }: { text: string }) {
  return <LostSky text={text} />;
}
