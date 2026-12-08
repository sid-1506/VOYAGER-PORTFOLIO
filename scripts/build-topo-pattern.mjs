// Builds the contour-line ("topo") background: faint map-like rings, drawn as one
// seamless tile, so it can repeat under sections of any height.
//
//   pnpm topo:pattern
//
// Writes public/patterns/topo.svg. The height field is a sum of sine waves whose
// wavelengths divide the tile exactly, so every line that leaves one edge
// re-enters at the opposite one. The seed is fixed: the same file every run.
// The stroke is the ink token read from globals.css; the opacity is set where
// the pattern is used (.vy-topo). The output is committed: the site build does
// not run this.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "patterns", "topo.svg");

/** Tile size in CSS px (matches background-size in globals.css). */
const W = 1600;
const H = 2000;
/** Grid step the contours are traced on. */
const CELL = 8;
/** Distance between the points each line is redrawn through. */
const STEP = 26;
/** Number of contour heights between the field's lowest and highest point. */
const LEVELS = 9;
/** Typical feature size: waves much shorter than this are damped. */
const FEATURE = 520;
const SEED = 1977;

const ink = /--color-ink:\s*(#[0-9a-fA-F]{3,8})/.exec(
  readFileSync(path.join(root, "src", "app", "globals.css"), "utf8"),
)?.[1];
if (!ink) throw new Error("--color-ink not found in globals.css");

/* ---------- Seeded random ---------- */

let state = SEED;
const rand = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

/* ---------- Periodic height field ---------- */

const waves = [];
for (let kx = -6; kx <= 6; kx++) {
  for (let ky = 0; ky <= 7; ky++) {
    if (ky === 0 && kx <= 0) continue; // half-plane: each wave once
    const f = Math.hypot(kx / W, ky / H);
    const amp = gauss() * Math.exp(-((f * FEATURE) ** 2));
    waves.push({ kx, ky, amp, phase: rand() * 2 * Math.PI });
  }
}

const nx = W / CELL;
const ny = H / CELL;
const field = new Float64Array((nx + 1) * (ny + 1));
let lo = Infinity;
let hi = -Infinity;
for (let j = 0; j <= ny; j++) {
  for (let i = 0; i <= nx; i++) {
    // i % nx, j % ny: the last row and column are exactly the first ones.
    const x = (i % nx) / nx;
    const y = (j % ny) / ny;
    let v = 0;
    for (const w of waves) v += w.amp * Math.cos(2 * Math.PI * (w.kx * x + w.ky * y) + w.phase);
    field[j * (nx + 1) + i] = v;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
}
const at = (i, j) => field[j * (nx + 1) + i];

/* ---------- Marching squares ---------- */

// A crossing lives on a grid edge: "h" edges run right from (i, j), "v" edges down.
const hKey = (i, j) => j * (nx + 1) + i;
const vKey = (i, j) => (ny + 1) * (nx + 1) + j * (nx + 1) + i;

function contour(level) {
  const point = new Map();
  const links = new Map();
  const cross = (key, x0, y0, x1, y1, a, b) => {
    if (!point.has(key)) {
      const t = (level - a) / (b - a);
      point.set(key, [(x0 + (x1 - x0) * t) * CELL, (y0 + (y1 - y0) * t) * CELL]);
    }
    return key;
  };
  const link = (p, q) => {
    if (!links.has(p)) links.set(p, []);
    if (!links.has(q)) links.set(q, []);
    links.get(p).push(q);
    links.get(q).push(p);
  };

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      const code = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const top = () => cross(hKey(i, j), i, j, i + 1, j, a, b);
      const right = () => cross(vKey(i + 1, j), i + 1, j, i + 1, j + 1, b, c);
      const bottom = () => cross(hKey(i, j + 1), i, j + 1, i + 1, j + 1, d, c);
      const left = () => cross(vKey(i, j), i, j, i, j + 1, a, d);
      switch (code) {
        case 1: case 14: link(left(), bottom()); break;
        case 2: case 13: link(bottom(), right()); break;
        case 3: case 12: link(left(), right()); break;
        case 4: case 11: link(top(), right()); break;
        case 6: case 9: link(top(), bottom()); break;
        case 7: case 8: link(left(), top()); break;
        // Saddles: the cell's centre decides which corners join.
        case 5: case 10: {
          const high = (a + b + c + d) / 4 > level;
          if ((code === 5) === high) {
            link(left(), top());
            link(bottom(), right());
          } else {
            link(left(), bottom());
            link(top(), right());
          }
          break;
        }
      }
    }
  }

  // Join the segments into lines: open ones (ending on the tile edge) first, then loops.
  const used = new Set();
  const walk = (start) => {
    const line = [start];
    used.add(start);
    let cur = start;
    for (;;) {
      const next = links.get(cur).find((k) => !used.has(k));
      if (next === undefined) break;
      used.add(next);
      line.push(next);
      cur = next;
    }
    return line;
  };
  const lines = [];
  for (const [key, to] of links) if (to.length === 1 && !used.has(key)) lines.push({ pts: walk(key), closed: false });
  for (const key of links.keys()) if (!used.has(key)) lines.push({ pts: walk(key), closed: true });
  return lines.map((l) => ({ closed: l.closed, pts: l.pts.map((k) => point.get(k)) }));
}

/* ---------- Paths ---------- */

const n = (v) => String(Math.round(v * 10) / 10);
const length = (pts) => pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/** The same line as points about STEP apart (ends kept), so the curve needs few of them. */
function resample({ pts, closed }) {
  const ring = closed ? [...pts, pts[0]] : pts;
  const total = length(ring);
  const count = Math.max(closed ? 8 : 2, Math.round(total / STEP));
  const outPts = [];
  let seg = 0;
  let walked = 0;
  for (let k = 0; k < (closed ? count : count + 1); k++) {
    const target = (total * k) / count;
    for (;;) {
      const len = Math.hypot(ring[seg + 1][0] - ring[seg][0], ring[seg + 1][1] - ring[seg][1]);
      if (walked + len >= target || seg === ring.length - 2) {
        const t = len ? Math.min(1, (target - walked) / len) : 0;
        outPts.push([ring[seg][0] + (ring[seg + 1][0] - ring[seg][0]) * t, ring[seg][1] + (ring[seg + 1][1] - ring[seg][1]) * t]);
        break;
      }
      walked += len;
      seg++;
    }
  }
  return { pts: outPts, closed };
}

/** A smooth curve through every point (Catmull-Rom, written as cubic Béziers). */
function toPath({ pts, closed }) {
  const count = pts.length;
  const get = (i) => (closed ? pts[(i + count) % count] : pts[Math.max(0, Math.min(count - 1, i))]);
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    d +=
      `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

const paths = [];
for (let l = 1; l <= LEVELS; l++) {
  const level = lo + ((hi - lo) * l) / (LEVELS + 1);
  for (const line of contour(level)) {
    // Specks (a loop a few cells round) read as dirt at this opacity: drop them.
    if (line.closed && length(line.pts) < 120) continue;
    paths.push(toPath(resample(line)));
  }
}

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
  `<path fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" d="${paths.join("")}"/>` +
  `</svg>\n`;

mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, svg);
console.log(`${path.relative(root, out)}: ${paths.length} lines, ${(statSync(out).size / 1024).toFixed(1)} KB`);
