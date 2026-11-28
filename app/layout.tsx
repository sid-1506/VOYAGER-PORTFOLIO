import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Nav } from "@/components/layout/Nav";
import { Cursor } from "@/components/motion/Cursor";
import { IntroProvider } from "@/components/motion/Intro";
import { Preloader } from "@/components/motion/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.seo.title,
    template: `%s — ${site.name}`,
  },
  description: site.seo.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.seo.title,
    description: site.seo.description,
    locale: "en_IN",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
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
        {/* Without JS the preloader could never finish, so hide it. */}
        <noscript>
          <style>{"[data-preloader]{display:none!important}"}</style>
        </noscript>
        <SmoothScroll>
          <IntroProvider>
            <Preloader />
            <Nav />
            {/* Single skip-link target. Next keeps visited pages mounted but hidden, so
                per-page ids would be duplicated. */}
            <div id="main" tabIndex={-1} className="outline-none">
              {children}
            </div>
            <Cursor />
          </IntroProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
