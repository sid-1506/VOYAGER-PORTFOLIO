import type { SVGProps } from "react";

/**
 * "Voyager" in handwritten cursive, as single centre-line strokes (not a font
 * outline), so it can be drawn with DrawSVG like a pen.
 *
 * Two strokes in writing order: the capital V (an entry curl, down to a narrow
 * round bottom, up the right arm and a small loop that finishes at the x-height),
 * then a pen lift and "oyager" as one continuous line. Hand-authored as smooth
 * cubic Béziers on a 10× Hershey Script grid (x-height 130→220, cap top 12,
 * descenders to 314) and slanted about 12°.
 *
 * Designed for a stroke of about 5.3 units (3px when the word is ~440px wide).
 */
export const VOYAGER_SCRIPT = {
  viewBox: "77.2 12 779.2 302",
  width: 779.2,
  height: 302,
  /** Path lengths, for keeping the pen speed even across the pen lift. */
  lengths: [736.6, 2733.4],
  strokes: [
    // V
    "M109.2 78C94.8 70.5 73.3 65.7 77.8 48C82 31.9 97.2 14 113.3 14C130.5 14 140.7 32.9 135.4 50C121.9 93.8 118.2 126 107 170C101.9 190 98 220 118 220C147.9 220 155.5 176.4 175.4 150C206.6 108.5 228.5 76.3 246.8 30C250.2 21.5 244.4 12 235.8 12C223.6 12 218.9 29.9 215.2 42C207.5 66.8 204.8 88.9 216.6 108C223.8 119.6 233.5 126.7 248.2 128",
    // oyager
    "M331.6 140C323.9 132.1 314.1 130 301.8 130C281.3 130 264.2 155.5 259.7 176C255.3 195.9 262.1 220 282 220C301.8 220 320.2 197.8 325.2 178C329.5 161.1 337.9 141.5 325.1 133C321.3 130.5 313.6 136 311.6 140C308.8 145.8 317.5 152.6 325 152C342.1 150.5 361.4 139.9 371.1 133C365 148.5 367.7 175.4 364.4 200C362.9 211.1 371.8 220 383 220C399.1 220 407.6 199.3 415.9 184C426.3 164.9 435.9 145.4 441.6 131C432.6 155.8 427.5 190.6 416.9 225C408.8 251.4 402.6 271.4 387.3 296C381.9 304.7 374.7 314 365.3 314C358.6 314 357.2 304.6 359.8 298C369.3 274.2 380 255.9 400 238C423 217.5 437 199.5 460.8 180C473.6 169.5 479.1 158.2 490.3 146C500.3 135.1 513 127.8 526 129C536.1 129.9 545.7 136.8 549.6 140C543.5 137.6 530.8 130 517.8 130C497.4 130 478.6 153.6 474.1 174C469.7 194.1 473.9 220 494 220C511.1 220 522.1 201.1 533.5 186C547.2 167.8 552.7 145.9 557.6 131C551.6 149.3 546.1 174.7 541.4 200C539.5 210.4 545.4 221 555.8 221C567 221 562.5 200 572.2 192C588 179 588.4 161.1 602.3 146C612.3 135.1 625 127.8 638 129C648.1 129.9 657.7 136.8 661.6 140C655.5 137.6 642.8 130 629.8 130C609.4 130 590.6 153.6 586.1 174C581.7 194.1 585.9 220 606 220C623.1 220 634.1 201.1 645.5 186C659.2 167.8 664.7 145.9 669.6 131C661.5 156 654.5 190.6 643.9 225C635.8 251.4 629.6 271.4 614.3 296C608.9 304.7 601.7 314 592.3 314C585.6 314 584.2 304.6 586.8 298C596.3 274.1 607.8 256 628 238C651 217.5 670.5 205.8 696.6 190C714.4 179.2 731.6 168.7 737.4 150C740.1 141.1 736.8 130 727.8 130C713 130 705.4 150.4 700.1 165C692.3 186.5 688.3 220 710 220C727.7 220 741.5 207.9 757.3 196C781.7 177.7 792.9 147 803.2 128C809.4 130.5 823.6 132.3 823.2 142C822.2 164.8 814.4 182 807.3 205C804.8 213 809.5 222 817.6 222C832.4 222 842.9 209.5 856.4 200",
  ],
} as const;

type Props = SVGProps<SVGSVGElement> & { title?: string };

/** The script word in currentColor. Decorative unless `title` is given. */
export function VoyagerScript({ title, strokeWidth = 5.3, ...props }: Props) {
  return (
    <svg
      viewBox={VOYAGER_SCRIPT.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {VOYAGER_SCRIPT.strokes.map((d, i) => (
        <path key={i} d={d} data-stroke={i} />
      ))}
    </svg>
  );
}
