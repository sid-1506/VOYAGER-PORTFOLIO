# Voyager — website

Marketing site for Voyager, a Mumbai-based tech studio.
Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger, DrawSVG, MotionPath) · Resend · zod. Native browser scrolling, no smoothing library.

## Run it locally

Requirements: Node 20+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values (see below)
pnpm dev                     # http://localhost:3000
```

Production build, which is what Vercel runs:

```bash
pnpm build
pnpm start                   # http://localhost:3000
pnpm lint
```

Animations run slower in `pnpm dev` than in a production build. Judge timing with `pnpm build && pnpm start`.

## Editing content

All text and data live in **`content/site.ts`**: copy, services, projects, contact form labels and UI wording. Components don't hard-code text.

- Values marked `// TODO:` are guesses waiting for confirmation; strings starting with `[TODO` are unknown and hidden.
- Use typographic punctuation in copy: ’ “ ” — –.
- **Add a project:** put a screenshot in `public/projects/`, then add an entry to `projects`. It appears in the home work list and in About → Work abroad (the first project is the large feature).
- **Social links:** add entries to `site.socials`; the footer shows the column only when the list has entries.

## Environment variables

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes, for the contact form | API key from https://resend.com/api-keys |
| `CONTACT_TO_EMAIL` | yes, for the contact form | Inbox that receives enquiries: `voyagertalk@gmail.com` |
| `CONTACT_FROM_EMAIL` | yes, for the contact form | Sender address, e.g. `Voyager <hello@yourdomain.com>`. Its domain must be verified in Resend. Before that, Resend only allows `onboarding@resend.dev`, and only to your own Resend account email. |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical URL once you have a custom domain. If it's empty on Vercel, the `*.vercel.app` production URL is used for the sitemap, robots and Open Graph tags. |

If the three email variables are missing, the form still validates, but `/api/contact` responds `503` with a "not configured" message. Nothing breaks.

## Contact form

- The same zod schema (`lib/contact-schema.ts`) validates on the client and on the server. The service options come from `content/site.ts`, plus “Something else”; at least one is required.
- Required: name, email, at least one service, message. Optional: company, phone, budget, preferred call date and IST time (10:00–18:30 in 30-minute steps; past slots today are disabled).
- The email goes to `CONTACT_TO_EMAIL` with reply-to set to the visitor, subject `New enquiry — {name}, {company}`, an HTML table and a plain-text version. A `.ics` invite is attached only when both a date and a time were chosen.
- Spam and abuse: a hidden honeypot (bots get a fake success), an in-memory rate limit of 5 requests per 10 minutes per IP, and a 20 KB body cap (checked on the bytes read, not just the header).
  - On Vercel the rate limit applies per serverless instance, so it's a soft limit. For a global limit, swap `lib/rate-limit.ts` for Upstash Redis or Vercel KV.

## Deploy on Vercel

1. Push this folder to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the detected **Next.js** framework settings. The build command is `pnpm build`, picked up from the `packageManager` field.
3. Under **Settings → Environment Variables**, add `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` for Production (and Preview, if you want the form to work on preview deployments).
4. Deploy.
5. Later, with a custom domain: add it under **Settings → Domains**, set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`, verify the domain in Resend, update `CONTACT_FROM_EMAIL`, and redeploy.

## Project structure

```
src/                      application code (Next.js `src` layout; `@/*` points here)
  app/
    layout.tsx            fonts, metadata, nav
    page.tsx              home: hero, feature image, what we build, work, how we work, closing quote
    about/page.tsx        about (/crew permanently redirects here, see next.config.ts)
    contact/page.tsx      contact
    api/contact/route.ts  POST handler (zod + Resend + .ics + rate limit + size cap)
    sitemap.ts, robots.ts, apple-icon.png, opengraph-image.tsx, twitter-image.tsx
    globals.css           design tokens and global styles
  components/
    brand/       logo mark + spinner, Voyager probe (footer back-to-top), "Voyager" in single pen strokes for the intro (VoyagerLine.tsx) as inline SVG components
    motion/      Trajectory (home scroll line), TitleStroke (About/Contact), MaskText, ClipReveal
    layout/      Intro (page-load intro), ClickSound (installs the UI tick), Nav (+ mobile menu), Footer, Clock, BackToTop
    sections/    home/*, about/*, ClosingQuote
    contact/     ContactForm, ServiceSelector (Doto)
    ui/          TextLink / TextButton (the one link style)
  content/site.ts         ALL editable content
  lib/                    gsap setup, intro phase + boot script, native scroll helpers, fonts (Doto; the intro face), click sound (Web Audio, `data-click-sound`), contact schema, ics, rate limit, site URL
public/                   static files served as-is (favicons, optimised images)
scripts/                  one-off build helpers (wordmark strip)
brand/                    design work, not part of the build (see brand/README.md)
archive/                  old duplicates kept for reference, not part of the build
```

## Design system

- **Colour:** ink `#0B0B0B` and paper `#EAEAE7`, defined once in `src/app/globals.css`. Muted text is ink at 60% (55% fails WCAG AA at 13px); hairlines are ink at 12%. The footer is the one ink block.
- **Type:** the system SF Pro on Apple devices, Inter (via `next/font`) elsewhere. Large sizes are weight 400. Six sizes only: `text-display`, `text-heading`, `text-title`, `text-lead`, body (16px), `text-meta` (13px). Sentence case everywhere. Doto (`font-dot`) is used only by the contact service selector.
- **Layout:** `px-page` (16 / 32 / 48px), `grid-12`, `py-section` (120 / 160 / 200px). On desktop, column 1 is a margin for the trajectory line and content starts at column 2. Corners are 0; rules are 1px hairlines.
- **Banned:** numbered labels (01, /01, Phase 01), “( label )” labels, counters and stat blocks, gradients, shadows, glows, rounded cards, pills, uppercase headings, filler words.

## Motion

- Native scrolling, 1:1 with the wheel or trackpad. In-page anchors use `scrollIntoView({ behavior: "smooth" })` (instant with reduced motion) and land below the 56px nav via `scroll-margin-top`.
- Scroll-linked tweens use `scrub: true`, never a number. Reveal-on-enter tweens play once. No pinning.
- Each section has at most one motion idea: the headline masks rise once (pure CSS), images open from a 12% clip as you scroll, the work list has a cursor-following preview.
- **Trajectory** (`src/components/motion/Trajectory.tsx`): one line down the home page, built from three marked elements: `data-trajectory="start"` (hero headline), `"loop"` (the link it circles) and `"exit"` (the closing quote it sweeps out under). Rebuilt on resize.
- Every animation has a `prefers-reduced-motion` fallback: static, fully drawn line and no dot; no clip reveal.
