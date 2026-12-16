import { SocialGlyph } from "@/components/brand/SocialGlyph";
import { footer, isTodo, site } from "@/content/site";

/**
 * The footer's "Follow Voyager" row: one large cell per account, laid out
 * 2 then 4 across, ruled with hairlines (each cell draws its top and left
 * edge, the list its right and bottom, so the grid closes at any column count).
 * On hover a cell fills with signal blue, the brand's one accent.
 */
export function FooterSocials() {
  const socials = site.socials.filter((s) => !isTodo(s.href));
  if (socials.length === 0) return null;

  return (
    <div className="grid-12 mt-16 md:mt-24">
      <div className="col-span-12 md:col-span-10 md:col-start-2">
        <h2 className="text-meta text-muted">{footer.labels.social}</h2>
        <ul className="mt-4 grid grid-cols-2 border-r border-b border-hairline lg:grid-cols-4">
          {socials.map((s) => (
            <li key={s.href} className="border-t border-l border-hairline">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Voyager on ${s.label}`}
                data-click-sound
                className="group flex h-full min-h-32 flex-col justify-between gap-8 p-4 transition-colors sm:p-5 duration-300 md:min-h-44 md:p-6 can-hover:hover:bg-signal focus-visible:bg-signal"
              >
                <span className="flex items-start justify-between">
                  <SocialGlyph label={s.label} className="size-7 md:size-8" />
                  <span
                    aria-hidden="true"
                    className="text-lead text-muted transition duration-300 can-hover:group-hover:translate-x-1 can-hover:group-hover:-translate-y-1 can-hover:group-hover:text-paper"
                  >
                    ↗
                  </span>
                </span>
                <span>
                  <span className="text-lead block">{s.label}</span>
                  <span className="text-meta text-muted mt-1 block transition-colors duration-300 can-hover:group-hover:text-paper">
                    {s.handle}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
