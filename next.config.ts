import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  async redirects() {
    return [{ source: "/crew", destination: "/about", permanent: true }];
  },
  // Baseline security headers on every response. HSTS already comes from Vercel.
  // No Content-Security-Policy yet: inline JSON-LD and GSAP would need nonces first.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  images: {
    // AVIF where the browser takes it (roughly a third smaller than WebP), WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Turbopack's persistent cache (on by default) produced a stale globals.css on
    // Vercel: the production rebuild restored the previous deployment's cache and
    // shipped old custom CSS next to new components. Locally, a stale dev cache
    // (this folder is synced by iCloud Drive) left /crew rendering an outdated module.
    // Clean compiles every time keep dev, local builds and Vercel identical.
    turbopackFileSystemCacheForBuild: false,
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
