import type { Metadata, Viewport } from "next";
import { Doto, Inter } from "next/font/google";
import { Nav } from "@/components/layout/Nav";
import { seo, site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

/** Fallback for non-Apple devices; Apple devices use the system SF Pro. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

/** Dotted face, used only by the contact page's service selector. */
const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: seo.home.title,
    template: `%s — ${site.name}`,
  },
  description: seo.home.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: seo.home.title,
    description: seo.home.description,
    locale: "en_IN",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.home.title,
    description: seo.home.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#eaeae7",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${doto.variable}`}>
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
