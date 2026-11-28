# Voyager — website

Marketing site for Voyager, a Mumbai-based tech studio.
Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger, SplitText) · Lenis · Three.js via React Three Fiber · Resend · zod.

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

All text lives in **`content/site.ts`**: copy, services, projects, team, contact form labels and UI wording. Components don't hard-code text.

- Search that file for `[TODO` to find anything still missing.
- To add social links, add entries to `site.socials`. The footer only shows the Social column when the list has entries.
- To add a team member, drop a photo in `public/team/` (kebab-case `.jpg`, portrait), then add an entry to `team.members` with the image's width and height.
- To add a project, add a screenshot to `public/projects/`, then add an entry to `projects.items`. The stacked-card animation adapts to any number of cards.

Brand assets live in `public/brand/`. The logo is also inlined as React components in `components/brand/Mark.tsx`, so the preloader and the 3D scene can animate its parts.

## Environment variables

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes, for the contact form | API key from https://resend.com/api-keys |
| `CONTACT_TO_EMAIL` | yes, for the contact form | Inbox that receives call requests |
| `CONTACT_FROM_EMAIL` | yes, for the contact form | Sender address, e.g. `Voyager <hello@yourdomain.com>`. Its domain must be verified in Resend. Before that, Resend only allows `onboarding@resend.dev`, and only to your own Resend account email. |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical URL once you have a custom domain. If it's empty on Vercel, the `*.vercel.app` production URL is used for the sitemap, robots and Open Graph tags. |

If the three email variables are missing, the form still validates, but `/api/contact` responds `503` with a "not configured" message. Nothing breaks.

## Contact form

- The same zod schema (`lib/contact-schema.ts`) validates on the client and on the server.
- Dates and times are in IST: past dates are disabled, and today's past slots are disabled. Slots run from 10:00 to 18:30 IST in 30-minute steps; the last call ends at 19:00.
- The email goes to `CONTACT_TO_EMAIL`. Its reply-to is the visitor's email, and its subject is `New call request — {name}, {company}`. It contains an HTML table plus a plain-text version, with a `.ics` calendar invite attached.
- Spam protection: a hidden honeypot field (bots that fill it get a fake success), plus an in-memory rate limit of 5 requests per 10 minutes per IP.
  - On Vercel the limit applies per serverless instance, so it's a soft limit. For a global limit, swap `lib/rate-limit.ts` for Upstash Redis or Vercel KV.

## Deploy on Vercel

1. Push this folder to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the detected **Next.js** framework settings. The build command is `pnpm build`, picked up from the `packageManager` field.
3. Under **Settings → Environment Variables**, add `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` for Production (and Preview, if you want the form to work on preview deployments).
4. Deploy.
5. Later, with a custom domain: add it under **Settings → Domains**, set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`, verify the domain in Resend, update `CONTACT_FROM_EMAIL`, and redeploy.

## Project structure

```
app/
  layout.tsx            fonts, metadata, Lenis, preloader, nav
  page.tsx              home page sections
  contact/page.tsx      contact page
  crew/page.tsx         the crew
  api/contact/route.ts  POST handler (zod + Resend + .ics + rate limit)
  sitemap.ts, robots.ts, icon.svg, apple-icon.png, opengraph-image.png
components/
  brand/       logo mark + spinner as inline SVG components
  motion/      Preloader, SmoothScroll (Lenis↔ScrollTrigger), MaskText, Reveal, Doodle (scroll line), Intro state
  layout/      Nav (+ mobile menu), Footer, Clock, GridGuides
  sections/    Hero, HeroVisual, HeroScene (Three.js), Statement, Marquee, Services, Projects, Approach, CrewRow, Team (crew grid), CTA
  contact/     ContactForm, Calendar, ContactParallax
  ui/          Label "( … )", Button / ButtonLink (the one button style)
content/site.ts         ALL editable content
lib/                    config (grid guides flag), gsap setup, loading registry, logo point sampling, contact schema, ics, rate limit, site URL
```

## Design system

- **Two colours only:** `ink #0B0B0B` and `paper #EAEAE7` (`app/globals.css`). Tailwind's default palette is removed, so other colours can't be used by accident.
  - Muted text is ink at 55%; hairlines are ink at 12%.
  - `.invert-section` flips both for ink sections.
- **Type:** Inter, variable, with the optical-size axis. Utilities: `text-display`, `text-heading`, `text-statement`, `text-label`, `text-nav`.
- **Layout:** `px-page` (16px / 24px), `grid-12` (every element starts and ends on a column line; section labels in columns 1–2, headings from column 3), `py-section` (one spacing token between sections: 96px mobile / 160px desktop, all spacing on an 8px scale).
- **Shapes:** only those from the logo (circle, arc, dot, 1px hairlines). Corner radius is 0 everywhere.
- **Display type** (`text-display`, `text-heading`) is set in UPPERCASE with -0.03em tracking and 0.9 line-height.
- **Grid guides:** faint column lines on desktop, toggled by `showGridGuides` in `lib/config.ts`.
- **Scroll doodle** (home page): `components/motion/Doodle.tsx`. Each section that hosts a segment needs `relative isolate`; mark the label to orbit with `data-doodle-orbit` and the final button with `data-doodle-target`.
- **Motion:** easings are power3.out / expo.out, with durations of 0.8–1.4s. Every animation has a `prefers-reduced-motion` fallback: no pinning, scrubbing or WebGL, just simple fades.

## How the welcome screen works

`components/motion/Preloader.tsx`:
- A spinner turns while a counter climbs `(000)` → `(100)`. The counter tracks real tasks registered through `lib/loading.ts`: fonts, page load, and the hero scene's first frame.
- The spinner then decelerates onto its upright position, cross-fades into the static mark, and slides left while `VOYAGER` appears letter by letter. Then it holds, and the screen wipes upward.
- **Timing:** all timings are in the `T` object at the top of the file. In local production builds, the first visit is gone in about 3.0–3.3s. Each task finishing adds a `performance.mark("voyager:loaded:…")` that you can see in DevTools.
- **Repeat visits:** within the same browser session, the intro is a 0.6s fade (via sessionStorage). To see the full intro again, clear it with `sessionStorage.clear()`.
