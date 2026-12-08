/**
 * "Voyager" as single centre-line strokes, for the page-load intro: one pen line
 * per letter, drawn and left as a line (like the "hello" it is matched to).
 * Hand-built from straight lines and elliptical arcs, upright and geometric,
 * using Plus Jakarta Sans 500 (lib/fonts.ts) only as the guide for proportions
 * and spacing: its cap height, x-height, descender, letter widths and the gaps
 * between letters (kerning and -0.02em tracking included).
 *
 * Units are the guide font's (1000 per em), y down: y = 0 is the top of the V,
 * the baseline is at 745. All measurements are ink (stroke included), so the
 * inked letters land on the guide font's lines. Strokes run in writing order,
 * one path each: a letter with two strokes (y, a, g, r) has two paths. They are
 * kept apart because a browser restarts the dash pattern (which DrawSVG uses) at
 * every subpath, so two strokes in one path would draw at the same time.
 */

/** Stroke width. 13.25% of the x-height: the hello's stroke-to-x-height ratio. */
export const LINE_STROKE = 72;
const s = LINE_STROKE / 2;

const CAP = 745; // V top → baseline
const BASE = CAP;
const XH = 539; // x-height
const OVER = 12; // round letters overshoot the x-height and baseline a little
const DESC = 965; // bottom of the y and g

const TOP = BASE - XH + s; // flat strokes that start at the x-height
const BOT = BASE - s; // strokes that end on the baseline
const DBOT = DESC - s; // descenders
const CY = BASE - XH / 2; // middle of the x-height band: centre of every bowl
const RY = XH / 2 + OVER - s; // bowls' vertical radius

const n = (v: number) => String(Math.round(v * 10) / 10);
const pt = (x: number, y: number) => `${n(x)} ${n(y)}`;
/** Point at `deg` on an ellipse (y down: 90° is the bottom). */
const on = (cx: number, cy: number, rx: number, ry: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return pt(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
};
/** A whole ellipse, counter-clockwise from its right-hand point. */
const ellipse = (cx: number, rx: number) =>
  `M${on(cx, CY, rx, RY, 0)}A${n(rx)} ${n(RY)} 0 1 0 ${on(cx, CY, rx, RY, 180)}A${n(rx)} ${n(RY)} 0 1 0 ${on(cx, CY, rx, RY, 0)}`;

type Glyph = { width: number; d: (left: number) => string };

const GLYPHS: Record<string, Glyph> = {
  // Two lines in one stroke: down to the baseline and back up.
  V: { width: 645, d: (l) => `M${pt(l + s, s)}L${pt(l + 645 / 2, BOT)}L${pt(l + 645 - s, s)}` },
  // One circle, counter-clockwise from the upper right, like a pen.
  o: {
    width: 2 * (RY + s),
    d: (l) => {
      const cx = l + s + RY;
      return `M${on(cx, CY, RY, RY, -60)}A${n(RY)} ${n(RY)} 0 1 0 ${on(cx, CY, RY, RY, 120)}A${n(RY)} ${n(RY)} 0 1 0 ${on(cx, CY, RY, RY, -60)}`;
    },
  },
  // Two lines: the left arm meets the right one on the baseline; the right arm
  // runs straight on into the descender.
  y: {
    width: 531,
    d: (l) => {
      const w = 531;
      const [lx, rx, jx] = [l + s, l + w - s, l + w / 2];
      const slope = (jx - rx) / (BOT - TOP);
      return `M${pt(lx, TOP)}L${pt(jx, BOT)}M${pt(rx, TOP)}L${pt(rx + slope * (DBOT - TOP), DBOT)}`;
    },
  },
  // Bowl, then the stem on its right.
  a: {
    width: 2 * (215 + s),
    d: (l) => {
      const rx = 215;
      const cx = l + s + rx;
      return `${ellipse(cx, rx)}M${pt(cx + rx, TOP)}L${pt(cx + rx, BOT)}`;
    },
  },
  // Bowl, then the stem running down into a hook that curls back left.
  g: {
    width: 2 * (215 + s),
    d: (l) => {
      const rx = 215;
      const cx = l + s + rx;
      const sx = cx + rx;
      const knee = BASE + 20; // where the stem turns into the hook
      const hry = DBOT - knee;
      return `${ellipse(cx, rx)}M${pt(sx, TOP)}L${pt(sx, knee)}A${n(rx)} ${n(hry)} 0 0 1 ${on(cx, knee, rx, hry, 165)}`;
    },
  },
  // The bar, left to right, then on round the top and the left, open at the
  // lower right.
  e: {
    width: 2 * (225 + s),
    d: (l) => {
      const rx = 225;
      const cx = l + s + rx;
      return `M${pt(cx - rx, CY)}L${pt(cx + rx, CY)}A${n(rx)} ${n(RY)} 0 1 0 ${on(cx, CY, rx, RY, 40)}`;
    },
  },
  // The stem, then the shoulder branching off it up to the right.
  r: {
    width: 2 * s + 190,
    d: (l) => {
      const x = l + s;
      return `M${pt(x, TOP)}L${pt(x, BOT)}M${pt(x, 400)}C${pt(x, 285)} ${pt(x + 70, TOP)} ${pt(x + 190, TOP)}`;
    },
  },
};

/** Ink gaps between neighbouring letters, from the guide font as set. */
const GAPS = [-9, 30, 21, 102, 102, 101];

const TEXT = "Voyager";
const letters: string[][] = [];
let x = 0;
[...TEXT].forEach((ch, i) => {
  const g = GLYPHS[ch];
  letters.push(g.d(x).split(/(?=M)/));
  x += g.width + (GAPS[i] ?? 0);
});

export const VOYAGER_LINE = {
  text: TEXT,
  /** Ink box: V left edge to r right edge, V top to the bottom of the y and g. */
  width: Math.round(x),
  height: DESC,
  cap: CAP,
  xHeight: XH,
  stroke: LINE_STROKE,
  /** Per letter, in writing order: its strokes, one path each. */
  letters,
} as const;
