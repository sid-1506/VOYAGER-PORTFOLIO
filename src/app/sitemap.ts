import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

/**
 * Google ignores changefreq and priority but uses lastmod when it is accurate,
 * so each page carries the date its content last really changed. Bump the date
 * when you edit a page's copy, not on every deploy.
 */
const pages: { path: string; lastModified: string }[] = [
  { path: "/", lastModified: "2026-12-10" },
  { path: "/about", lastModified: "2026-12-10" },
  { path: "/contact", lastModified: "2026-12-10" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: `${siteUrl}${p.path}`,
    lastModified: p.lastModified,
  }));
}
