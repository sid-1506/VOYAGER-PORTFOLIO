<div align="center">

<br />

<a href="https://www.voyagerstudio.in/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/favicon-dark.svg">
    <img src="public/favicon-light.svg" alt="Voyager logo" width="84" height="84">
  </picture>
</a>

# Voyager

**We go the distance with you.**

Custom CRMs, HRMS, billing systems, mobile apps, AI apps and websites.<br />
A software studio in Mumbai, working with clients in India, Canada and Europe.

<br />

**[www.voyagerstudio.in](https://www.voyagerstudio.in/)**

[Our work](https://www.voyagerstudio.in/#work) &nbsp;·&nbsp; [About](https://www.voyagerstudio.in/about) &nbsp;·&nbsp; [Start a project](https://www.voyagerstudio.in/contact)

<br />

<a href="https://www.voyagerstudio.in/">
  <img src="public/images/laptop-hand.jpg" alt="Two hands holding an open laptop showing a product website" width="400">
</a>

<br />
<br />

</div>

## About Voyager

Voyager designs, builds and looks after the software a business runs on, and stays with it long after launch.

We named the studio after Voyager 1. It left Earth on 5 September 1977 on a mission planned for a few years. Nearly fifty years later it is more than 25 billion kilometres away and still sending signals home. That is how we want to work: build things companies can rely on for years, and keep improving them once they are live.

You work directly with the people building your product, from the first call to long after launch. No account managers in between and no hand-offs.

## What we build

Everything a company needs to exist, run and be seen: the systems behind it and the brand in front of it.

**Software, the systems your business runs on**

| | |
| --- | --- |
| **CRM systems** | A CRM built around how your sales team already works. |
| **HRMS** | Hiring, attendance, leave and payroll in one system your HR team controls. |
| **Billing systems** | Invoices, payments and records, built around the way you bill. |
| **Mobile apps** | iOS and Android apps for your customers or your teams in the field. |
| **AI-integrated apps** | Search, chat and automation added to software you already run. |
| **Custom AI on your data** | AI that answers from your own documents and records, privately. |
| **Websites** | Fast, considered websites that explain what you do and bring in enquiries. |

**Brand and presence, how the world sees you**

| | |
| --- | --- |
| **Brand identity and cards** | Logo, colours and visiting cards that give your company its look. |
| **Brand posts and creatives** | Posts, carousels and creatives designed in your brand colours and fonts. |
| **X and LinkedIn handling** | Regular posting and replies on X and LinkedIn, handled for you. |

## Selected work

Recent launches. Each image opens the live site.

<p align="center">
  <a href="https://www.ceragres.ca/">
    <img src=".github/readme/ceragres.jpg" alt="The Ceragres website home page" width="760">
  </a>
</p>

**Ceragres**, Quebec, Canada. Tiles, countertops and kitchen and bathroom fittings. We designed and built a new website that presents the full range clearly and makes it easy for homeowners and trade buyers to get in touch.

<p align="center">
  <a href="https://internestrealty.com/en/">
    <img src=".github/readme/internest-realty.jpg" alt="The Internest Realty website home page" width="760">
  </a>
</p>

**Internest Realty**, Hungary. An international property brokerage helping buyers find and purchase property in Hungary. We built the website for their listings and enquiries.

## How we work

- **Discover.** We learn your business first: who will use the software, how they work today and which numbers matter. You get a written scope and an estimate before anything is built.
- **Build.** Design and development run in short cycles. Every week or two you see working software, not slides.
- **Launch.** We test with real users and real data, move you over from the old system, train your team and go live with us on call.
- **Long haul.** After launch we stay. Support, fixes and new features continue for years, on a plan that matches how much you need us.

## Get in touch

Tell us what you need. We reply to every message within one working day.

- Website and contact form: [www.voyagerstudio.in/contact](https://www.voyagerstudio.in/contact)
- Email: [voyagertalk@gmail.com](mailto:voyagertalk@gmail.com)
- Instagram: [@voyager.software](https://www.instagram.com/voyager.software/)
- LinkedIn: [voyager1977](https://www.linkedin.com/company/voyager1977/)
- X: [@voyager_studio_](https://x.com/voyager_studio_)
- Facebook: [Voyager](https://www.facebook.com/profile.php?id=61597232747092)

<br />

---

<br />

# The website

This repository is the source of [www.voyagerstudio.in](https://www.voyagerstudio.in/), the Voyager studio site.

Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger, DrawSVG, MotionPath), Resend and zod. Native browser scrolling, no smoothing library. Hosted on Vercel.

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
pnpm typecheck
```

Animations run slower in `pnpm dev` than in a production build. Judge timing with `pnpm build && pnpm start`.

## Editing content

All text and data live in **`src/content/`**: `site.ts` has the copy, services, projects, contact form labels and UI wording; `service-pages.ts` has the text of the service pages; `guides.ts` has the guides. Components don't hard-code text.

- Values marked `// TODO:` are guesses waiting for confirmation; strings starting with `[TODO` are unknown and hidden.
- Use typographic punctuation in copy: ’ “ ” – and no em dashes between phrases.
- **Add a project:** put a screenshot in `public/projects/`, then add an entry to `projects`. It appears in the home work list and in About, Work abroad (the first project is the large feature).
- **Add a service:** add an entry to a group in `serviceGroups`. The home page, About page, contact form selector and `/llms.txt` all pick it up.
- **Add a service page:** give the service a `slug` in `site.ts`, add an entry with the same slug to `service-pages.ts`, and copy one of the files in `src/app/services/`, changing its slug. The links, sitemap, llms.txt and structured data follow.
- **Add a guide:** add an entry to `guides.ts` and copy one of the files in `src/app/guides/`. Change `updated` when the text really changes.
- **Social links:** edit `site.socials`. The footer row, the mobile menu and the Organization `sameAs` list all read from it.

## Environment variables

| Variable | Required | What it is |
| --- | --- | --- |
| `RESEND_API_KEY` | yes, for the contact form | API key from https://resend.com/api-keys |
| `CONTACT_TO_EMAIL` | yes, for the contact form | Inbox that receives enquiries: `voyagertalk@gmail.com` |
| `CONTACT_FROM_EMAIL` | yes, for the contact form | Sender address, e.g. `Voyager <hello@voyagerstudio.in>`. Its domain must be verified in Resend. Before that, Resend only allows `onboarding@resend.dev`, and only to your own Resend account email. |
| `NEXT_PUBLIC_SITE_URL` | yes, in production | Canonical URL: `https://www.voyagerstudio.in`. It feeds the canonical tag, sitemap, robots, Open Graph tags, structured data and `/llms.txt`. If it is empty on Vercel, the `*.vercel.app` production URL is used instead. |

If the three email variables are missing, the form still validates, but `/api/contact` responds `503` with a "not configured" message. Nothing breaks.

## Contact form

- The same zod schema (`src/lib/contact-schema.ts`) validates on the client and on the server. The service options come from `src/content/site.ts`, plus “Something else”; at least one is required.
- Required: name, email, at least one service, message. Optional: company, phone, budget, preferred call date and IST time (10:00–18:30 in 30-minute steps; past slots today are disabled).
- The email goes to `CONTACT_TO_EMAIL` with reply-to set to the visitor, subject `New enquiry — {name}, {company}`, an HTML table and a plain-text version. A `.ics` invite is attached only when both a date and a time were chosen.
- Spam and abuse: a hidden honeypot (bots get a fake success), an in-memory rate limit of 5 requests per 10 minutes per IP, and a 20 KB body cap (checked on the bytes read, not just the header).
  - On Vercel the rate limit applies per serverless instance, so it's a soft limit. For a global limit, swap `src/lib/rate-limit.ts` for Upstash Redis or Vercel KV.

## Deploy on Vercel

The production site is served at [www.voyagerstudio.in](https://www.voyagerstudio.in/).

1. Import the repository in Vercel (**Add New, Project**) and keep the detected **Next.js** framework settings. The build command is `pnpm build`, picked up from the `packageManager` field.
2. Under **Settings, Environment Variables**, set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` and `NEXT_PUBLIC_SITE_URL` for Production (and Preview, if you want the form to work on preview deployments).
3. Add the domain under **Settings, Domains**. The Resend sending domain must be verified before `CONTACT_FROM_EMAIL` can use it.
4. Redeploy after changing any `NEXT_PUBLIC_*` variable, because it is baked in at build time.

## Project structure

```
src/                      application code (Next.js `src` layout; `@/*` points here)
  app/
    layout.tsx            fonts, metadata, nav
    page.tsx              home: hero, feature image, what we build, work, how we work, closing line
    services/             /services, and one small page file per service
    guides/               one small page file per guide
    about/page.tsx        about (/crew permanently redirects here, see next.config.ts)
    contact/page.tsx      contact
    not-found.tsx         404: "signal lost", a constellation page that heads home in 10 s
    api/contact/route.ts  POST handler (zod + Resend + .ics + rate limit + size cap)
    llms.txt/route.ts     plain Markdown summary of the studio for AI assistants
    sitemap.ts, robots.ts, manifest.ts, apple-icon.png, opengraph-image.tsx, twitter-image.tsx
    globals.css           design tokens and global styles
  components/
    brand/       logo mark + spinner, Voyager probe (footer back-to-top), "Voyager" in single pen strokes for the intro (VoyagerLine.tsx), topo and signal-field art, social glyphs
    motion/      Trajectory (home scroll line), TitleStroke (About/Contact), MaskText, ClipReveal, Doodle
    layout/      Intro (page-load intro), ClickSound (installs the UI tick), Nav (+ mobile menu), Footer (+ socials, wordmark), Clock, BackToTop
    sections/    home/*, about/*, services/*, not-found/*, Closing
    contact/     ContactForm, ServiceSelector (Doto)
    seo/         JSON-LD
    ui/          TextLink / TextButton (the one link style)
  content/                ALL editable content: site.ts, service-pages.ts, guides.ts
  lib/                    gsap setup, intro phase + boot script, native scroll helpers, fonts (Doto; the intro face), click sound (Web Audio, `data-click-sound`), contact schema, ics, rate limit, metadata, structured data, site URL
public/                   static files served as-is (favicons, brand logos, optimised images, project screenshots)
scripts/                  one-off build helpers (contour pattern)
.github/readme/           images used by this README only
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
- **Trajectory** (`src/components/motion/Trajectory.tsx`): one line down the home page, built from three marked elements: `data-trajectory="start"` (hero headline), `"loop"` (the link it circles) and `"exit"` (the closing line it sweeps out under). Rebuilt on resize.
- Every animation has a `prefers-reduced-motion` fallback: static, fully drawn line and no dot; no clip reveal.

<br />

<div align="center">

© 2026 Voyager &nbsp;·&nbsp; Mumbai, India &nbsp;·&nbsp; [www.voyagerstudio.in](https://www.voyagerstudio.in/)

</div>
