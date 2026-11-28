import { config } from "@/lib/config";

/**
 * Faint 1px column guides for a section (desktop only): lines at the page edges and
 * every 3 columns of the 12-column grid. The colour comes from --guide, which flips on
 * ink sections. The parent section must be `relative isolate` so these sit behind content.
 */
export function GridGuides() {
  if (!config.showGridGuides) return null;
  return (
    <div aria-hidden="true" className="px-page pointer-events-none absolute inset-0 -z-10 hidden lg:block">
      <div className="grid-12 h-full">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="col-span-3 border-l border-[color:var(--guide)] last:border-r"
          />
        ))}
      </div>
    </div>
  );
}
