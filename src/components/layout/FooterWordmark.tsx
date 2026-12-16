import { site } from "@/content/site";

/**
 * The giant footer wordmark: the name as wide as the footer's content, in the
 * field's own blue, a tone above the dark, so the slanted light behind crosses
 * the letters too. It fades towards the bottom and runs off the footer's edge
 * just under the baseline (.vy-foot-word).
 *
 * Sized in container units (1cqw = 1% of the footer content width), so it
 * follows the width with no script. Centred with flex, not text-align, so it
 * stays centred even if a wide face pushes it past the edges. Decorative: the name is already in the nav.
 */
export function FooterWordmark() {
  return (
    <div aria-hidden="true" className="@container mt-8 select-none md:mt-12">
      <p className="vy-foot-word flex justify-center whitespace-nowrap font-sans text-[30cqw] font-medium leading-none tracking-tighter">
        {site.name}
      </p>
    </div>
  );
}
