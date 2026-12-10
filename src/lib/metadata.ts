import type { Metadata } from "next";
import { seo, site } from "@/content/site";

/**
 * Per-page metadata. Next merges `openGraph` and `twitter` shallowly, so a page
 * that sets them must repeat the shared fields; this keeps that in one place.
 * Images are the generated app/opengraph-image.tsx and app/twitter-image.tsx;
 * child pages that set `openGraph` don't inherit them, so they're listed here.
 */
export function pageMetadata({
  path,
  metaTitle,
  description,
}: {
  path: string;
  /** The full <title>, used as-is: it already carries the brand. */
  metaTitle: string;
  description: string;
}): Metadata {
  const fullTitle = metaTitle;
  return {
    title: { absolute: metaTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: path,
      title: fullTitle,
      description,
      images: [
        { url: "/opengraph-image", width: 1200, height: 630, type: "image/png", alt: seo.ogAlt },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        { url: "/twitter-image", width: 1200, height: 630, type: "image/png", alt: seo.ogAlt },
      ],
    },
  };
}
