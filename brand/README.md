# Brand

Design work for Voyager. None of this is part of the website build (`.vercelignore` leaves it out); the site uses the optimised copies in `/public`.

Each design is a self-contained folder: its HTML or Python source, the fonts and logos it uses, and an `exports/` folder with the finished files.

## Structure

```
docs/
  brand-guidelines.md     colours, type, logo rules, tone, team and project facts
  brochure-brief.md       brief for the brochure
  x-banner-brief.md       brief for the X header
logos/
  source/                 voyager-mark.svg, voyager-mark-spinner.svg, voyager-lockup.svg
  exports/                every mark and lockup as outlined SVG, vector PDF and PNG
  explorations/           logo sketches
visiting-cards/
  signal/                 the signal-field card: front.html, back.html, showcase scenes, exports/
  linen/                  the linen-board card on the wood scene, exports/
brochures/
  v1/, v2/                brochure sources and exports
  corporate/              the corporate brochure (digital PDF)
social/
  linkedin/               LinkedIn cover; archive-v1-distance/ is the earlier version
  x/
    post-01/              X post sources
    post-02-eye-test/
    exports/              X avatar, header and posts
advertising/
  billboard/              billboard artwork and mockup
invoices/                 invoice-light.html, invoice-dark.html, exports/
wallpapers/               phone wallpapers: index.html, exports/
website-mockups/
  launch-v1/              the first landing page, screen by screen
  home-redesign-v1/       desktop and mobile
photos/
  team/                   original team portraits
  projects/               original project screenshots
  sources/                original space, Voyager and tech photos (credits in src/content/site.ts)
```

## Naming

- Folders and files: lowercase, words joined by hyphens (`internest-realty.png`). Python scripts use underscores (`render_backgrounds.py`).
- Logos: the **mark** is the symbol alone, the **lockup** is the mark with the name. Files read `voyager-<mark|lockup>-<colour>[-on-<background>][-<size>]`, for example `voyager-lockup-white-on-black-2400.png`.
- Finished files start with `voyager-` and end with their size: `voyager-card-linen-mockup-navy-2160x2160.png`.
- Team photos: `<first>-<last>-<role>`.
- Original photos in `photos/sources/` keep their NASA or Unsplash IDs so they can be traced back to the source.
- A page with one HTML file calls it `index.html`.
