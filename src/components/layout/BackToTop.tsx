"use client";

import { VoyagerProbe } from "@/components/brand/VoyagerProbe";
import { ui } from "@/content/site";
import { scrollToTop } from "@/lib/scroll";

/**
 * The probe at the end of the footer's hairline row: back to the top of the page
 * (smooth, instant with reduced motion). 44×44 hit area at least. On hover or
 * keyboard focus it lifts 4px and tilts a little; reduced motion keeps it still.
 */
export function BackToTop() {
  return (
    <button
      type="button"
      aria-label={ui.backToTop}
      onClick={() => {
        scrollToTop();
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className="group flex h-11 min-w-11 items-center justify-end text-paper"
    >
      <VoyagerProbe className="block h-auto w-9 transition-transform duration-400 ease-out-expo md:w-11 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-6 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-focus-visible:-rotate-6" />
    </button>
  );
}
