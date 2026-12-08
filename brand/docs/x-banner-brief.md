# X (Twitter) banner — prompts

Two versions: **A** for ChatGPT (image generation), **B** for Claude Code (builds it in code, so text and logo stay sharp).

Logos to attach for version A (paper-coloured, transparent):
- `brand/logos/exports/voyager-mark-white-2048.png` (mark only)
- `brand/logos/exports/voyager-lockup-white-2400.png` (mark + VOYAGER)

Note: the website itself uses only ink and paper. The blue glow is a new accent, used here because the reference banner calls for it.

---

## A. ChatGPT prompt

```
Create an X (Twitter) header banner for my company, Voyager.

I'm attaching two logo files:
1. The mark: a ring with an opening at the top right and a small dot sitting in that opening.
2. The same mark followed by the word VOYAGER.
Place them exactly as given. Don't redraw, restyle, recolour, outline or distort them.

SIZE: exactly 1500 × 500 px (3:1 ratio), PNG.

ABOUT THE BRAND
- Voyager is a Mumbai-based tech studio. We build CRMs, HRMS, mobile apps, AI-integrated apps, custom AI trained on a company's own data, and websites. 25+ projects shipped.
- The name comes from NASA's Voyager 1: launched in 1977 and still travelling, still sending signals home. That is our promise to clients: we don't disappear after launch. We stay for the long journey, with support and new features for years, not weeks.
- Tone: calm, confident, minimal. No hype, no exclamation marks.

LOOK (match the reference: dark background with a soft blue grain gradient)
- Background: near-black ink #0B0B0B over most of the banner.
- On the right side, a large, soft, out-of-focus glow of deep electric blue (#0A1F8F → #1A3FD1, with a lighter #6F8FE8 edge) sweeping in as a wide curved arc, fading into warm off-white paper #EAEAE7 in the top-right corner. It should feel like the curved edge of a planet's atmosphere, or light from a distant sun, seen from deep space. Very smooth and blurred, no hard edges.
- Fine film grain / noise over the whole image, visible but subtle, like a film photo or risograph print.
- Use only these colours: ink #0B0B0B, paper #EAEAE7 and the blue gradient. No purple, no neon cyan, no other hues.
- Flat, minimal, Swiss editorial style with lots of empty space. No 3D renders, rockets, ringed planets, astronauts, nebulas, lens flares or other stock space clichés.

THE VOYAGER 1 TOUCH (small and quiet, not the hero)
- A very small, precise flat silhouette of the Voyager 1 probe (big dish antenna + long thin boom), in paper colour, about 40–50 px wide, in the dark upper-left area of the banner, heading away into the dark.
- A thin 1.5 px paper-coloured trajectory line: one long, gentle arc running across the upper part of the banner, starting from the blue glow on the right (home, the light) and ending at the probe on the left. Add 3–4 tiny dots along the line like milestones. The idea: it left a long time ago and it's still going.
- Beside the probe, a tiny label in Inter Regular, 11 px, paper at 55% opacity:
  ( Voyager 1 · launched 1977 · still going )
- A few sparse tiny stars (1–2 px dots) in the dark area only. Very few.

TEXT
Font: Inter (or Helvetica Neue if Inter isn't available). Only Regular 400 and Medium 500. Spell every word exactly as written below. No other text anywhere.
- Headline, Inter Medium 500, ALL CAPS, tight letter-spacing (−0.03em), line height 0.9, paper colour #EAEAE7, about 64–72 px, two lines:
  WE STAY FOR
  THE LONG JOURNEY
- Under the headline, a 1 px hairline (paper at 16% opacity) the width of the text block.
- Under the hairline, a numbered list in Inter Regular 13 px, paper at 60% opacity, in two columns of three, styled like the list in the reference image:
  01. CRM Systems        04. AI-Integrated Apps
  02. HRMS               05. Custom AI
  03. Mobile Apps        06. Websites
- One small label in Inter Regular 11 px, paper at 55%: ( Mumbai, India · 25+ projects shipped )
- Logo with name (file 2), in paper colour, about 220 px wide, on the right side over the dark/blue part of the glow (never on the pale paper corner, where it would disappear), vertically aligned with the hairline.
- The mark alone (file 1) is optional: if used, only as a tiny 14 px separator, never large.

LAYOUT AND SAFE ZONES (important for X)
- The profile picture covers the bottom-left corner of the banner: keep the area from the left edge to x = 420 px and from y = 300 px to the bottom completely empty (background only).
- X crops the top and bottom on some screens: keep the headline, list, label and logo inside the middle band (y = 70 px to y = 430 px). Only the trajectory line and stars may go outside it.
- Put the text block (headline, hairline, list, label) starting around x = 440 px, so it clears the profile picture, and let the blue glow fill the right side.
- Everything aligned to a clean grid with sharp rectangular edges. No rounded boxes, no buttons, no icons, no badges.
```

**Tip:** ChatGPT often bends logos and small text. If the logo or list comes out wrong, ask it for the same image **without the logo and without the small list**, then put the logo on top in Canva or Figma.

---

## B. Claude Code prompt

Run this inside the VOYAGER repo. The logos and brand details are already there, so nothing needs to be attached.

```
Build an X (Twitter) header banner for Voyager and export it as a PNG.

Read brand/docs/brand-guidelines.md first and follow it (typeface, weights, uppercase rule, labels, logo rules, tone).

Output:
- brand/social/x/exports/x-banner.png at 1500 × 500 px, plus brand/social/x/exports/x-banner@2x.png at 3000 × 1000 px.
- Keep the source as brand/social/x/banner/index.html (one self-contained HTML/SVG file) so I can tweak it later.
- Render it with headless Chrome (Playwright is fine) at deviceScaleFactor 1 and 2. Keep the PNG under 5 MB.

Assets:
- Logo with name: brand/logos/exports/voyager-lockup-white.svg (paper colour, outlined; use it as is, don't redraw it).
- Mark: brand/logos/exports/voyager-mark-white.svg (optional, tiny separator only).
- Font: Inter from Google Fonts, weights 400 and 500 only, optical sizing on. Wait for fonts to load before taking the screenshot.

Look (reference: dark background, soft blue glow, film grain, numbered list under a hairline):
- Background ink #0B0B0B.
- On the right, a large soft blue glow sweeping in as a curved arc (#0A1F8F → #1A3FD1, lighter #6F8FE8 edge), fading into paper #EAEAE7 in the top-right corner, like a planet's atmosphere seen from deep space. Build it with layered blurred radial gradients / blurred SVG ellipses, no hard edges.
- Film grain over everything: SVG feTurbulence noise, low opacity, mix-blend overlay.
- Only ink, paper and that blue. Sharp corners everywhere (radius 0). No icons, no buttons.

Voyager 1 touch (small, quiet):
- A tiny flat SVG silhouette of the Voyager 1 probe (dish + boom), paper colour, ~44 px wide, in the dark upper-left area.
- A 1.5 px paper trajectory line: one long gentle arc across the upper part of the banner from the glow on the right to the probe on the left, with 3–4 tiny milestone dots. Same style as the site's doodle line (components/motion/Doodle.tsx): thin line with a dot at the tip.
- Label next to the probe, Inter 400, 11 px, paper at 55%: ( Voyager 1 · launched 1977 · still going )
- A handful of 1–2 px stars in the dark area only.

Text (exact wording, nothing else):
- Headline, Inter 500, uppercase, letter-spacing −0.03em, line-height 0.9, paper, ~68 px, two lines: "WE STAY FOR" / "THE LONG JOURNEY".
- 1 px hairline under it, paper at 16%.
- Numbered list under the hairline, Inter 400, 13 px, paper at 60%, tabular figures, two columns of three:
  01. CRM Systems · 02. HRMS · 03. Mobile Apps · 04. AI-Integrated Apps · 05. Custom AI · 06. Websites
- Label, Inter 400, 11 px, paper at 55%: ( Mumbai, India · 25+ projects shipped )
- Logo with name, ~220 px wide, on the right over the dark/blue part of the glow (not on the pale corner), aligned with the hairline.

X safe zones:
- Bottom-left is covered by the profile picture: nothing but background from x 0–420 and y 300–500.
- Top and bottom get cropped on some screens: all text and the logo inside y 70–430. Text block starts at about x 440.

When done, open the PNG, check it against these rules (spelling, safe zones, logo not distorted, text readable at the size X shows it, about 600 px wide on desktop), fix anything off, and show me the result.
```
