import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Nav } from "@/components/layout/Nav";
import { seo, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";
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
  ...pageMetadata({ path: "/", ...seo.home, absoluteTitle: true }),
  title: { default: seo.home.title, template: `%s — ${site.name}` },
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
    <html lang="en" className={inter.variable}>
      <body>
        <Nav />
        {/* Single skip-link target. Next keeps visited pages mounted but hidden, so
            per-page ids would be duplicated. */}
        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>
      </body>
    </html>
  );
}
