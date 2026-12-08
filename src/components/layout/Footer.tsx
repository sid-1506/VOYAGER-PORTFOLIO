import Link from "next/link";
import { BackToTop } from "@/components/layout/BackToTop";
import { Clock } from "@/components/layout/Clock";
import { Field } from "@/components/brand/Field";
import { FooterWordmark } from "@/components/layout/FooterWordmark";
import { footer, isTodo, nav, site } from "@/content/site";

/* Touch: 44px tall links. Mouse/trackpad: set at the Studio column's line rhythm
   (12px under the label, 4px between lines), so the lists line up with it row
   for row instead of trailing far below it. */
const linkClass = "flex min-h-11 w-fit items-center hover:underline underline-offset-4 can-hover:min-h-0";
const listClass = "mt-1 can-hover:mt-3 can-hover:space-y-1";

/** The one ink block on every page. v2: lit from below by the signal field. */
export function Footer() {
  const socials = site.socials.filter((s) => !isTodo(s.href));

  return (
    <footer className="invert-section relative isolate overflow-hidden px-page pt-24 md:pt-32">
      <Field className="vy-foot-field" blobs={["band", "blue", "soft"]} drift />
      <div className="grid-12">
        <p className="text-heading col-span-12 md:col-span-9 md:col-start-2">{site.tagline}</p>
      </div>

      <div className="grid-12 text-meta mt-16 gap-y-10 md:mt-24">
        <div className="col-span-12 sm:col-span-6 md:col-span-4 md:col-start-2">
          <p className="text-muted">{footer.labels.email}</p>
          <a href={`mailto:${site.contact.email}`} className={`${linkClass} text-lead`}>
            {site.contact.email}
          </a>
        </div>

        <div className="col-span-6 md:col-span-3">
          <p className="text-muted">{footer.labels.studio}</p>
          <p className="mt-3">{site.location}</p>
          <Clock className="mt-1 block" />
        </div>

        <nav aria-label="Footer" className="col-span-6 md:col-span-2">
          <p className="text-muted">{footer.labels.pages}</p>
          <ul className={listClass}>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {socials.length > 0 ? (
          <div className="col-span-6 md:col-span-2">
            <p className="text-muted">{footer.labels.social}</p>
            <ul className={listClass}>
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <FooterWordmark />

      <div className="text-meta text-muted mt-6 flex items-center justify-between gap-x-6 border-t border-hairline py-2">
        <span>{footer.copyright}</span>
        <BackToTop />
      </div>
    </footer>
  );
}
