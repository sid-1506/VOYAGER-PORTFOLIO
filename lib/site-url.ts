/**
 * Absolute site URL, used for metadataBase, sitemap and robots.
 * Priority:
 *   1. NEXT_PUBLIC_SITE_URL (set this once a custom domain exists) — [TODO] domain
 *   2. Vercel's production URL (https://<project>.vercel.app), injected at build
 *   3. localhost for development
 */
export const siteUrl: string = (() => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
})();
