# Voyager — Brand details

Everything here comes from the website codebase. Sources are named next to each section so they can be checked. Anything the codebase doesn't contain is marked **[TODO]**. Nothing has been made up.

Main sources: `content/site.ts` (all copy), `app/globals.css` (design tokens), `components/**` (how things are used), `README.md` (design-system notes).

---

## 1. Company

| Item | Value | Source |
| --- | --- | --- |
| Name | **Voyager** (wordmark is set as **VOYAGER**) | `site.name`, `site.wordmark` |
| Location | Mumbai, India (time zone: IST, Asia/Kolkata) | `site.location`, `site.timezone` |
| Statement | "Voyager is a Mumbai-based tech studio building CRMs, HRMS, apps and custom AI for growing businesses. We don't disappear after launch. We stay for the long journey." | `statement.text` |
| Short description (SEO) | "Voyager is a Mumbai-based tech studio building CRMs, HRMS, mobile apps, AI-integrated products and custom AI trained on your own data. We stay for the long journey." | `site.seo.description` |
| Page title line | "Voyager — CRMs, HRMS, apps and custom AI, built in Mumbai" | `site.seo.title` |
| Tagline | **[TODO: no separate short tagline is defined.]** Existing lines that could serve as one: "We stay for the long journey." (statement) · "Let's start the journey" (closing call to action) | `statement.text`, `cta.heading` |
| Voyager 1 story | "Voyager 1 launched in 1977 and it's still going. That's the kind of partnership we build." | `approach.note` |
| Stats | **25+ projects** delivered. This is the only stat in the codebase. | `site.projectsDelivered`, `projects.counter` |
| Closing line on the projects stack | "25+ projects shipped." / "Yours could be next." | `projects.finalCard` |
| Contact email | voyagertalk@gmail.com | `site.contact.email` |
| Website URL | **[TODO: custom domain not set.]** The live site currently uses an automatic Vercel `*.vercel.app` address, which isn't written anywhere in the code. | `site.domain`, `lib/site-url.ts` |
| Socials | **[TODO: none yet.]** The list is empty and the code comment says "coming soon". | `site.socials` |
| Phone | **[TODO: not in codebase]** | — |
| Street address | **[TODO: not in codebase]** (only "Mumbai, India") | — |
| Founding year | **[TODO: not in codebase]** (2026 in the code is the copyright year, not a founding year) | `site.year` |
| Copyright line | © 2026 Voyager | `footer.copyright` |

### Wording used on the site (for reuse)
- Primary call to action: **"Let's talk"** (always with a → arrow).
- Closing heading: **"Let's start the journey"**.
- Contact page heading and intro: **"Let's talk."** / "Tell us what you're building and pick a time for a call."
- Form success message: "Signal received. We'll get back to you soon."
- Crew link: "Meet the people behind Voyager".
- Space vocabulary used for section names: "Mission phases" (process), "Crew" (team), "Signal received" (confirmation), "Long haul" (support phase).
- Marquee keywords: CRM · HRMS · Mobile Apps · AI-Integrated Apps · Custom AI · Websites.

---

## 2. Services (all 6) — `services` in `content/site.ts`

Section label "( Services )", heading **WHAT WE BUILD**.

| # | Title | Description |
| --- | --- | --- |
| 01 | CRM Systems | Custom CRMs shaped around how your sales team actually works. |
| 02 | HRMS | Hiring, attendance, payroll and people data in one place. |
| 03 | Mobile Apps | iOS and Android apps, built fast and built to last. |
| 04 | AI-Integrated Apps | Chat, search and automation added to new or existing products. |
| 05 | Custom AI on Your Data | We tune AI models on your own company data, so it answers like your team. |
| 06 | Websites | Fast, animated, conversion-focused websites. |

## 3. Process: "Mission phases" — `approach` in `content/site.ts`

Section label "( Mission phases )". The section shows the Voyager 1 note: "Voyager 1 launched in 1977 and it's still going. That's the kind of partnership we build."

| # | Phase | Description |
| --- | --- | --- |
| 01 | Discover | We learn your business, users and data. |
| 02 | Build | Design and development in short, visible sprints. |
| 03 | Launch | Testing, deployment and handover. |
| 04 | Long haul | Support, improvements and new features for years, not weeks. |

## 4. Projects — `projects` in `content/site.ts`

Section heading **LATEST PROJECTS**, label "( 25+ )".

| # | Name | Category | Location | Year | URL | Screenshot (web copy) | Screenshot (original) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Ceragres | Home Improvement / Building Materials | Quebec, Canada | 2026 | https://www.ceragres.ca/ | `public/projects/ceragres.png` (2880×1556) | `brand/photos/projects/ceragres.png` (2880×1556) |
| 02 | Internest Realty | Real Estate / International Property Brokerage | Hungary | 2026 | https://internestrealty.com/en/ | `public/projects/internest-realty.png` (2880×1552) | `brand/photos/projects/internest-realty.png` (2880×1552) |

- Ceragres, longer description (from a code comment): "retailer and supplier of tiles, countertops and bathroom & kitchen fittings".
- Internest Realty, longer description: **[TODO: none in codebase]**.
- What Voyager built for each project (scope, results): **[TODO: not in codebase]**.
- Other projects behind the "25+" figure: **[TODO: only these two are listed]**.
- Clients, logos and testimonials: **[TODO: none in codebase]**.
- Screenshots are landing pages, shown cropped from the top (`object-top`) and in grayscale. They go to full colour only on hover.

## 5. Crew — `team` in `content/site.ts`

Heading **THE CREW**. Listed in this order (founder and co-founder first):

| # | Name | Role | Photo (web copy, used on site) | Photo (original, for print) |
| --- | --- | --- | --- | --- |
| 1 | Krishnakant Rout | Founder | `public/team/krishnakant-rout.jpg` (1194×1600) | `brand/photos/team/krishnakant-rout-founder.jpg` (1792×2400) |
| 2 | Chinmay Khatu | Co-Founder | `public/team/chinmay-khatu.jpg` (1194×1600) | `brand/photos/team/chinmay-khatu-co-founder.jpg` (1792×2400) |
| 3 | Neeharika Jha | Lead Developer | `public/team/neeharika-jha.jpg` (1086×1448) | `brand/photos/team/neeharika-jha-lead-developer.png` (1086×1448) |
| 4 | Mayuresh Khanvilkar | App Developer | `public/team/mayuresh-khanvilkar.jpg` (1190×1322) | `brand/photos/team/mayuresh-khanvilkar-app-developer.png` (1190×1322) |
| 5 | Parth Mahadik | Agentic AI Developer | `public/team/parth-mahadik.jpg` (1032×1524) | `brand/photos/team/parth-mahadik-agentic-ai-developer.png` (1032×1524) |
| 6 | Pulkita Tyagi | Marketing Head | `public/team/pulkita-tyagi.jpg` (1086×1448) | `brand/photos/team/pulkita-tyagi-marketing-head.png` (1086×1448) |
| 7 | Rajiv Jha | Junior PERN Developer | `public/team/rajiv-jha.jpg` (693×943) | `brand/photos/team/rajiv-jha-junior-pern-developer.jpg` (693×943) |
| 8 | Priaranjan Bera | Logistics | `public/team/priaranjan-bera.jpg` (1303×1445) | `brand/photos/team/priaranjan-bera-logistics.jpg` (1303×1445) |

- All originals are colour RGB. The site turns them grayscale with CSS (`grayscale`), so print versions must be converted to grayscale.
- On the site every portrait is shown at the same size, cropped to **4:5**, focused slightly above centre (50% / 30%). The name is set in 15px Medium and the role in 13px muted.
- Print resolution at 300 dpi: the smallest photo (Rajiv Jha, 693×943) is sharp up to about **59 × 80 mm**, which is fine for a grid of 8 portraits on A4. Use the `brand/photos/team/` originals; the two founder photos are larger there.

---

## 6. Colour palette — `app/globals.css`

**Only two colours.** Tailwind's default palette is deliberately removed (`--color-*: initial`) so that no other hue can be used. Every other tone is one of these two at reduced opacity.

| Name | HEX | RGB | CMYK (approximate) | Used for |
| --- | --- | --- | --- | --- |
| **Ink** (black) | `#0B0B0B` | 11, 11, 11 | ≈ C0 M0 Y0 K96 | Text and logo on light sections; background of "ink" sections (Services, Mission phases, project cards, final call to action, footer, mobile menu) |
| **Paper** (off-white) | `#EAEAE7` | 234, 234, 231 | ≈ C0 M0 Y1 K8 | Page background; text and logo on ink sections; browser theme colour |

> **CMYK values are approximate.** They are simple mathematical conversions from RGB, not values matched to a print profile. Ask the printer to proof them. For large solid black areas, a printer may recommend a rich black instead of a single-ink K96.

### Opacity tints (never a third colour)
| Token | Definition | Looks like on its background | Use |
| --- | --- | --- | --- |
| `--muted` (on paper) | Ink at **55%** | ≈ `#6F6F6E` | Secondary text: descriptions, roles, labels, meta |
| `--hairline` (on paper) | Ink at **12%** | ≈ `#CFCFCD` | 1px divider lines, frame edges, photo placeholders |
| `--guide` (on paper) | Ink at **5%** | ≈ `#DFDFDC` | Faint vertical grid guides |
| `--muted` (on ink) | Paper at **55%** | ≈ `#868684` | Secondary text on ink sections |
| `--hairline` (on ink) | Paper at **12%** | ≈ `#262625` | 1px lines on ink sections |
| `--guide` (on ink) | Paper at **8%** | ≈ `#1D1D1D` | Grid guides on ink sections |

- The "looks like" values are the flat colours a tint produces over its background. In print, use the opacity or these flat values.
- The statement paragraph also fades words in from 15% to 100% ink. That is a motion effect, not a colour to reuse.
- Text selection is inverted (ink background with paper text, or the reverse on ink sections).
- The source files `voyager-mark.svg` and `voyager-lockup.svg` use `#111111`, but the site itself (favicon, CSS, components) uses ink `#0B0B0B`. The new exports use `#0B0B0B`.

---

## 7. Typography — `app/layout.tsx`, `app/globals.css`

- **Typeface: Inter** (Google Fonts, variable, v4.001) with the optical-size axis (`opsz` 14–32) turned on. Optical sizing is automatic. Fallbacks are "Helvetica Neue", then Arial.
- **Weights used: 400 Regular and 500 Medium only.** No light, semibold or bold weights appear anywhere.
- Text is antialiased, with "optimizeLegibility" rendering on.

| Style | Size | Weight | Line height | Letter-spacing | Case | Where |
| --- | --- | --- | --- | --- | --- | --- |
| Display | fluid 64 → 224 px (`clamp(4rem, 13vw, 14rem)`) | 500 | 0.9 | −0.03em | **UPPERCASE** | "LATEST PROJECTS", "LET'S TALK.", "LET'S START THE JOURNEY", hero "VOYAGER — MUMBAI" |
| Heading | fluid 40 → 96 px (`clamp(2.5rem, 6vw, 6rem)`) | 500 | 0.9 | −0.03em | **UPPERCASE** | "WHAT WE BUILD", "THE CREW", marquee, phase titles |
| Service title | fluid 32 → 72 px | 500 | 0.9 | −0.03em | UPPERCASE | Service rows |
| Project name | fluid 28 → 48 px | 500 | 0.95 | −0.03em | Sentence case (not uppercase) | Project cards |
| Statement | fluid 24 → 36 px (`clamp(1.5rem, 2.4vw, 2.25rem)`) | 400 | 1.15 | −0.02em | Sentence case | Intro statement, phase descriptions, contact intro |
| Body / description | 15 px | 400 | ~1.375 | normal | Sentence case | Service descriptions, Voyager 1 note (muted) |
| Button | 14 px | 400 | 1 | normal | Sentence case | "Let's talk →" |
| Nav / small text | 13 px | 400 (logo name in nav: 500) | 1.2 | normal | Sentence case | Navigation, footer, project category/location |
| Label | 11 px | 400 | 1.2 | +0.01em | As written, inside "( … )" | Section labels, numbers, years, counters (tabular figures) |
| Footer wordmark | spans the full page width | 500 | 0.8 | letters spread evenly across the width | UPPERCASE | Giant "VOYAGER" in the footer |
| Logo wordmark | 30 units in the logo file | 400 | — | 10 units (≈ 0.33em) | UPPERCASE | Logo with name (see section 8) |

**Uppercase rule:** display text and headings are always UPPERCASE, with tight negative tracking (−0.03em) and a 0.9 line height. Everything else (statements, body, labels, buttons) stays in sentence case.

---

## 8. Logo and geometry — `voyager-mark.svg`, `voyager-lockup.svg`, `src/components/brand/Mark.tsx`

- **The mark** sits in a 100×100 box:
  - **Ring:** a circle with radius 34 and stroke 8 with round caps, drawn as an arc of about 287°. It starts at 3 o'clock and runs clockwise, leaving an opening at the top right.
  - **Dot:** a solid circle with radius 6.5 at (77.5, 29.1), sitting in the opening.
  - The ink spans 12 → 88, so there's built-in clear space of 12 units (about 16% of the mark's diameter) on every side.
- **Logo with name:** the mark followed by **VOYAGER** in Inter Regular 400. The text starts at x = 118, its baseline is at y = 61, the font size is 30, and the letter-spacing is 10.
- **Spinner variant** (`voyager-mark-spinner.svg`): the same mark, rotating. It's used for loading states and isn't needed for print.
- **Shapes allowed in layouts:** only those from the logo: **circle, arc, dot, and 1px hairlines**. On the site, a thin 1.5px line with a 3.5px dot at its tip traces a path down the home page and circles the section labels and the final button (`components/motion/Doodle.tsx`).
- The mark is also used as a small separator between marquee words, about 0.32em in size.

### Logo files
| File | What it is |
| --- | --- |
| `brand/logos/source/voyager-mark.svg`, `public/brand/logo.svg` | Original mark (identical files, colour `#111111`) |
| `brand/logos/source/voyager-lockup.svg`, `public/brand/logo-with-name.svg` | Original logo with name (identical files). Uses **live text**, so it falls back to another font on computers without Inter. **Don't use for print.** |
| `brand/logos/source/voyager-mark-spinner.svg`, `public/brand/logo-spin.svg` | Animated spinner |
| `app/icon.svg` | Favicon (mark in `#0B0B0B`) |
| `app/apple-icon.png` | 180×180 app icon (ink mark on paper) |
| `app/opengraph-image.png` | 1200×630 social share image |
| **`brand/logos/exports/`** | **Print and digital exports:** outlined SVG, vector PDF and PNG (see below) |

#### `brand/logos/exports/` (all in brand colours, wordmark converted to outlines)
"black" = ink `#0B0B0B`; "white" = paper `#EAEAE7`.

| | Mark (`voyager-mark-…`) | Logo with name (`voyager-lockup-…`) |
| --- | --- | --- |
| Vector, outlined SVG | `-black.svg`, `-white.svg` | `-black.svg`, `-white.svg` |
| Vector PDF (print) | `-black.pdf`, `-white.pdf` | `-black.pdf`, `-white.pdf` |
| Transparent PNG | `-black-{512,1024,2048}.png`, `-white-{512,1024,2048}.png` | `-black-{1200,2400,4800}.png`, `-white-{1200,2400,4800}.png` |
| PNG on solid background | `-black-on-white-{…}.png`, `-white-on-black-{…}.png` | `-black-on-white-{…}.png`, `-white-on-black-{…}.png` |

- The wordmark outlines come from the exact Inter font file the site loads (v4.001, weight 400, optical size 30), with Inter's own kerning. They were checked pixel by pixel against the original live-text logo rendered in Chrome.
- Every file has equal clear space on all sides: 12 units in a 100-unit-high artboard.
- The PDFs are RGB with no background.

---

## 9. Layout and visual rules

- **Two colours only:** ink and paper. Sections alternate between paper and ink backgrounds (`.invert-section` swaps them).
- **Photos are always grayscale:** team portraits and project screenshots alike.
- **Corner radius is 0 everywhere.** Everything is a sharp rectangle; the only curves come from the logo geometry.
- **Lines:** 1px hairlines (12% opacity) separate rows and frame things. Service rows have a hairline above each row and one below the last.
- **Grid:** 12 columns.
  - Page margin and gutter are 16px on mobile and 24px from 768px up.
  - Section labels sit in columns 1–2, and headings and content start at column 3.
  - Every element starts and ends on a column line.
  - Faint vertical guides appear at the page edges and every 3 columns (desktop).
- **Spacing:** an 8px scale. There's one gap between sections: 96px on mobile and 160px on desktop. The layout is generous with whitespace.
- **The "( label )" style:** small meta labels are 11px, wrapped in parentheses with a space inside, e.g. "( Services )", "( 01 )", "( 2026 )", "( Mumbai, India )". They're used for section labels, numbers, years and the counter, with tabular figures.
- **Numbering:** two digits, in labels: ( 01 ) … ( 06 ).
- **Button (the only button style):** a sharp rectangle, 48px tall, with a 1px border in the text colour.
  - 24px horizontal padding, 14px label, then a → arrow 16px after the label.
  - No fill at rest. On hover, the fill wipes in from the left, the text inverts and the arrow nudges right.
  - On ink sections the colours flip.
- **Links:** underlined with a 1px line and a 4px offset. External links use ↗.
- **Hero:** a full-bleed frame with "VOYAGER" bottom left and "MUMBAI" bottom right, joined by a thin horizontal line, with the logo drawn in points that drift into a starfield. A 1px hairline frames the hero at rest.
- **Footer:** an ink background with columns: Contact (email), Studio (Mumbai, India + live clock), Navigate (Work, Services, Crew, Contact). Below that is a giant full-width VOYAGER wordmark.

## 10. Tone of voice
Based on the site copy:
- **Short, plain, confident sentences.** Many are under ten words: "Built fast and built to last."
- **Partnership and staying power:** "We don't disappear after launch. We stay for the long journey." / "for years, not weeks."
- **A light space and journey metaphor**, drawn from Voyager 1: "Mission phases", "Crew", "Long haul", "Signal received", "Let's start the journey". It's used sparingly; services are still described literally.
- **Talks to the customer directly ("you", "your"):** "shaped around how your sales team actually works", "so it answers like your team".
- **No hype words, no exclamation marks, no invented numbers.** The only stat is "25+ projects".

---

## 11. Asset index (exact paths, from the repo root)

**Logo**
- `brand/logos/source/`: `voyager-mark.svg` · `voyager-lockup.svg` · `voyager-mark-spinner.svg`
- `public/brand/logo.svg` · `public/brand/logo-with-name.svg` · `public/brand/logo-spin.svg`
- `app/icon.svg` · `app/apple-icon.png` · `app/opengraph-image.png` (alt text in `app/opengraph-image.alt.txt`)
- `brand/logos/exports/` (32 files, listed in section 8)

**Team photos.** Originals in `brand/photos/team/`, web copies in `public/team/`:
- `brand/photos/team/krishnakant-rout-founder.jpg` — `public/team/krishnakant-rout.jpg`
- `brand/photos/team/chinmay-khatu-co-founder.jpg` — `public/team/chinmay-khatu.jpg`
- `brand/photos/team/neeharika-jha-lead-developer.png` — `public/team/neeharika-jha.jpg`
- `brand/photos/team/mayuresh-khanvilkar-app-developer.png` — `public/team/mayuresh-khanvilkar.jpg`
- `brand/photos/team/parth-mahadik-agentic-ai-developer.png` — `public/team/parth-mahadik.jpg`
- `brand/photos/team/pulkita-tyagi-marketing-head.png` — `public/team/pulkita-tyagi.jpg`
- `brand/photos/team/rajiv-jha-junior-pern-developer.jpg` — `public/team/rajiv-jha.jpg`
- `brand/photos/team/priaranjan-bera-logistics.jpg` — `public/team/priaranjan-bera.jpg`

**Project screenshots**
- `brand/photos/projects/ceragres.png` — `public/projects/ceragres.png`
- `brand/photos/projects/internest-realty.png` — `public/projects/internest-realty.png`

**Font**
- Inter is loaded from Google Fonts through `next/font` (`app/layout.tsx`). There is no font file in the repo. Download it from Google Fonts (Inter, variable) or https://rsms.me/inter/.

---

## 12. Open [TODO]s
1. Website URL / custom domain (`site.domain`).
2. Social media links (`site.socials`).
3. A short tagline, if wanted (or pick one of the existing lines listed in section 1).
4. Phone number (optional).
5. Street address (optional; only "Mumbai, India" exists).
6. Founding year (optional).
7. Internest Realty, longer description (optional).
8. Project scope/results, more projects behind "25+", clients and testimonials. None are in the codebase, so the brochure leaves them out.
