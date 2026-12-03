import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { title?: string };

/**
 * A small, original silhouette of the Voyager 1 probe, drawn in currentColor.
 * Seen from a little above: the high-gain dish (rim face plus the crescent of its
 * back, with the feed above), the bus under it, the long magnetometer boom
 * reaching right and the shorter science boom, scan platform at its end, left.
 * 48×28 box; decorative unless `title` is given.
 */
export function VoyagerProbe({ title, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 48 28"
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {/* Feed and subreflector */}
      <path d="M19.5 3.6h1v6.4h-1z" />
      <circle cx="20" cy="3.2" r="1.3" />
      {/* Dish: rim face, then the back of the bowl */}
      <path d="M9 10a11 3.2 0 0 1 22 0a11 3.2 0 0 1 -22 0z" />
      <path d="M9.4 11.3a11 3.2 0 0 0 21.2 0q-5.3 5.3 -10.6 5.3t-10.6 -5.3z" />
      {/* Neck and bus */}
      <path d="M19 16h2v2h-2z" />
      <path d="M16.2 17.6h7.6l1.2 1.6v2.6l-1.2 1.6h-7.6l-1.2 -1.6v-2.6z" />
      {/* Magnetometer boom, long and thin */}
      <path d="M24.6 19.1l21.6 -5.6" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
      {/* Science boom with the scan platform */}
      <path d="M15.4 21.2l-8.6 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M2.2 22.6l4.4 -1.2l1.2 3.8l-4.4 1.2z" />
    </svg>
  );
}
