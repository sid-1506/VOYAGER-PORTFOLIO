import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Grain } from "@/components/brand/Field";
import { ClickSound } from "@/components/layout/ClickSound";
import { Intro } from "@/components/layout/Intro";
import { Nav } from "@/components/layout/Nav";
import { JsonLd } from "@/components/seo/JsonLd";
import { seo, site } from "@/content/site";
import { INTRO_BOOT_SCRIPT } from "@/lib/intro";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";
import { siteGraph } from "@/lib/structured-data";
import "./globals.css";

/** Fallback for non-Apple devices; Apple devices use the system SF Pro. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  ...pageMetadata({ path: "/", metaTitle: seo.home.metaTitle, description: seo.home.description }),
  title: { default: seo.home.metaTitle, template: `%s | ${site.name}` },
  authors: [{ name: site.name, url: "/" }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  /* Lets Google show the full description and the large social card in results. */
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  /* Ink mark on light browser themes, paper mark on dark. A browser that ignores
     `media` on icons takes the last entry: the adaptive SVG, whose own media
     query picks the colour and which defaults to ink. */
  icons: {
    icon: [
      { url: "/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    // A metadata `icons` object replaces the file-based icons, so app/apple-icon.png
    // (still served at /apple-icon.png) is listed here.
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#eaeae7",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the boot script sets data-intro on <html> before React hydrates.
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Starts the intro before the first paint on every full page load (not on
            back/forward) and holds its 6s safety timeout. See lib/intro.ts. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      </head>
      <body>
        {/* The studio and the website, for search engines; each page adds its own node. */}
        <JsonLd data={siteGraph()} />
        {/* Without JS the intro could never run, so it never shows. */}
        <noscript>
          <style>{".vy-intro-layer{display:none!important}"}</style>
        </noscript>
        <Intro />
        <ClickSound />
        <Nav />
        {/* Single skip-link target. Next keeps visited pages mounted but hidden, so
            per-page ids would be duplicated. */}
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <Grain />
      </body>
    </html>
  );
}
