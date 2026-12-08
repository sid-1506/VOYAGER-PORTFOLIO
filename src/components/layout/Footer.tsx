import Link from "next/link";
import { Field } from "@/components/brand/Field";
import { LogoMark } from "@/components/brand/Mark";
import { BackToTop } from "@/components/layout/BackToTop";
import { Clock } from "@/components/layout/Clock";
import { FooterWordmark } from "@/components/layout/FooterWordmark";
import { footer, isTodo, nav, site } from "@/content/site";

/* Touch: 44px tall links. Mouse/trackpad: set at the Studio column's line rhythm
   (12px under the label, 4px between lines), so the lists line up with it row
   for row instead of trailing far below it. */
const linkClass = "flex min-h-11 w-fit items-center hover:underline underline-offset-4 can-hover:min-h-0";
const listClass = "mt-1 can-hover:mt-3 can-hover:space-y-1";

/**
 * The one dark block on every page: deep space crossed by slanted light
 * (.vy-foot-field).
 *
 * Top: the mark and the tagline on the left, the small columns (email, studio,
 * pages) on the right. Then one hairline row (copyright, back to top), and the
 * giant wordmark, which runs off the bottom edge.
 */
export function Footer() {
  const socials = site.socials.filter((s) => !isTodo(s.href));

  return (
    <footer className="invert-section relative isolate overflow-hidden px-page pt-16 md:pt-24">
      <Field className="vy-foot-field" blobs={[]} />

      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-5 md:col-start-2">
          <LogoMark className="block size-7 md:size-8" />
          <p className="text-title mt-5 max-w-[13ch] md:mt-6">{site.tagline}</p>
        </div>

        <div className="text-meta col-span-12 grid grid-cols-2 content-start gap-x-(--gutter) gap-y-8 sm:grid-cols-3 md:col-span-6 md:col-start-7 md:pt-1">
          <div className="col-span-2 sm:col-span-1">
            <p className="text-muted">{footer.labels.email}</p>
            <a href={`mailto:${site.contact.email}`} className={`${linkClass} mt-1 can-hover:mt-3`}>
              {site.contact.email}
            </a>
          </div>

          <div>
            <p className="text-muted">{footer.labels.studio}</p>
            <p className="mt-3">{site.location}</p>
            <Clock className="mt-1 block" />
          </div>

          <nav aria-label="Footer">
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
            <div>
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
      </div>

      <div className="grid-12 mt-14 md:mt-20">
        <div className="text-meta text-muted col-span-12 flex items-center justify-between gap-x-6 border-t border-hairline py-2 md:col-span-11 md:col-start-2">
          <span>{footer.copyright}</span>
          <BackToTop />
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}
