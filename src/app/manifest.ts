import type { MetadataRoute } from "next";
import { seo, site } from "@/content/site";

/** Web app manifest: name, colours and icons for browsers and "Add to Home Screen". */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} | Custom software studio in ${site.city}`,
    short_name: site.name,
    description: seo.home.description,
    start_url: "/",
    scope: "/",
    display: "browser",
    lang: "en-IN",
    categories: ["business", "productivity"],
    // Same paper colour as the page and the viewport theme colour in app/layout.tsx.
    background_color: "#eaeae7",
    theme_color: "#eaeae7",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
