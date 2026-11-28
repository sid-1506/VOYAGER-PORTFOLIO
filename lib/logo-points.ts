import { MARK } from "@/components/brand/Mark";

/**
 * Sample points evenly over the Voyager mark, straight from Logo.svg's geometry
 * (SVGLoader can't turn a stroked, dash-arrayed <circle> into fill shapes).
 *
 *  - ring: stroke band r ∈ [30, 38], from 3 o'clock clockwise for dash length 170
 *          (SVG circles start at 3 o'clock and run clockwise in y-down space)
 *  - caps: round line caps (radius 4) at both ends of the arc
 *  - dot:  disc r = 6.5 at (77.5, 29.1)
 *
 * Returns positions in a unit space where the ring's centre radius = 1, y up.
 */
export function sampleLogo(count: number, seed = 1977): Float32Array {
  const rand = mulberry32(seed);
  const half = MARK.ringStroke / 2;
  const rIn = MARK.ringR - half;
  const rOut = MARK.ringR + half;
  const dashLength = Number(MARK.dash.split(" ")[0]);
  const arcAngle = dashLength / MARK.ringR; // radians

  const areaArc = dashLength * MARK.ringStroke;
  const areaCaps = Math.PI * half * half; // two half-discs
  const areaDot = Math.PI * MARK.dot.r * MARK.dot.r;
  const total = areaArc + areaCaps + areaDot;

  const out = new Float32Array(count * 3);
  const inBand = (x: number, y: number) => {
    const dx = x - MARK.cx;
    const dy = y - MARK.cy;
    const r = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx);
    if (a < 0) a += Math.PI * 2;
    return r >= rIn && r <= rOut && a <= arcAngle;
  };

  for (let i = 0; i < count; i++) {
    const pick = rand() * total;
    let x: number;
    let y: number;
    if (pick < areaArc) {
      const a = rand() * arcAngle;
      const r = Math.sqrt(rand() * (rOut * rOut - rIn * rIn) + rIn * rIn);
      x = MARK.cx + r * Math.cos(a);
      y = MARK.cy + r * Math.sin(a);
    } else if (pick < areaArc + areaCaps) {
      // Round cap: disc at an arc end, keeping only the part outside the band.
      const end = rand() < 0.5 ? 0 : arcAngle;
      const ex = MARK.cx + MARK.ringR * Math.cos(end);
      const ey = MARK.cy + MARK.ringR * Math.sin(end);
      do {
        const a = rand() * Math.PI * 2;
        const r = half * Math.sqrt(rand());
        x = ex + r * Math.cos(a);
        y = ey + r * Math.sin(a);
      } while (inBand(x, y));
    } else {
      const a = rand() * Math.PI * 2;
      const r = MARK.dot.r * Math.sqrt(rand());
      x = MARK.dot.cx + r * Math.cos(a);
      y = MARK.dot.cy + r * Math.sin(a);
    }
    out[i * 3] = (x - MARK.cx) / MARK.ringR;
    out[i * 3 + 1] = -(y - MARK.cy) / MARK.ringR; // SVG y-down → GL y-up
    out[i * 3 + 2] = (rand() - 0.5) * 0.04;
  }
  return out;
}

/** Small deterministic PRNG so the field looks the same on every load. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
