// Builds the footer wordmark's image strip: the three Voyager images side by
// side, each at the same height, with the wordmark's colour treatment baked in
// (saturation 0.65, then each image's tone levels from content/site.ts). The
// browser then only has to move one image, with no filters.
//
//   pnpm wordmark:strip
//
// Writes public/images/voyager/wordmark-strip-{1200,2400}.{avif,webp}:
// 1200 wide for phones (≤ 80 KB), 2400 for larger screens (≤ 200 KB).
// Re-run it after changing footer.wordmarkImages in content/site.ts. The
// output is committed: the site build does not run this.

import { createRequire } from "node:module";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { footer } from "../src/content/site.ts";
import { WORDMARK_SATURATION, WORDMARK_STRIP_SIZES } from "../src/lib/wordmark-strip.ts";

// sharp ships with Next.js; load it from there rather than adding a dependency.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (p) => path.join(root, "public", p);

/** Per-format budgets and the qualities to try, best first. */
const BUDGET_KB = { 1200: 80, 2400: 200 };
const QUALITY = { avif: [72, 66, 60, 55, 50, 45, 40, 35, 30], webp: [90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40] };

/** The SVG feColorMatrix "saturate" matrix, applied to sRGB values like the old filter. */
function saturate(s) {
  return [
    [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
    [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
  ];
}

async function tile(img, width, height) {
  const { data, info } = await sharp(pub(img.src))
    .resize(width, height, { fit: "fill" })
    .toColourspace("srgb")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const m = saturate(WORDMARK_SATURATION);
  const { floor, ceiling } = img.tone;
  const out = Buffer.alloc(width * height * 3);
  for (let i = 0, o = 0; o < out.length; i += info.channels, o += 3) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    for (let c = 0; c < 3; c++) {
      const v = Math.min(1, Math.max(0, m[c][0] * r + m[c][1] * g + m[c][2] * b));
      out[o + c] = Math.round(Math.min(1, Math.max(0, floor + (ceiling - floor) * v)) * 255);
    }
  }
  return out;
}

async function strip(width) {
  const images = footer.wordmarkImages;
  const aspect = images.reduce((a, img) => a + img.width / img.height, 0);
  const height = Math.round(width / aspect);
  // Tile widths by aspect; the last one takes the rounding remainder.
  const widths = images.map((img) => Math.round((img.width / img.height) * height));
  widths[widths.length - 1] += width - widths.reduce((a, b) => a + b, 0);
  const tiles = await Promise.all(images.map((img, i) => tile(img, widths[i], height)));
  const raw = Buffer.alloc(width * height * 3);
  let x0 = 0;
  tiles.forEach((t, i) => {
    for (let y = 0; y < height; y++) t.copy(raw, (y * width + x0) * 3, y * widths[i] * 3, (y + 1) * widths[i] * 3);
    x0 += widths[i];
  });
  return { raw, height };
}

for (const width of WORDMARK_STRIP_SIZES) {
  const { raw, height } = await strip(width);
  for (const format of ["avif", "webp"]) {
    const file = pub(`/images/voyager/wordmark-strip-${width}.${format}`);
    let kb = Infinity;
    let q = 0;
    for (q of QUALITY[format]) {
      await sharp(raw, { raw: { width, height, channels: 3 } })
        [format](format === "avif" ? { quality: q, effort: 6 } : { quality: q, effort: 6, smartSubsample: true })
        .toFile(file);
      kb = statSync(file).size / 1024;
      if (kb <= BUDGET_KB[width]) break;
    }
    const ok = kb <= BUDGET_KB[width] ? "ok" : `OVER ${BUDGET_KB[width]} KB`;
    console.log(`${path.relative(root, file)}  ${width}×${height}  q${q}  ${kb.toFixed(1)} KB  ${ok}`);
  }
}
