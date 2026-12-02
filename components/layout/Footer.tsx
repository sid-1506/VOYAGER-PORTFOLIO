import Link from "next/link";
import { BackToTop } from "@/components/layout/BackToTop";
import { Curtain } from "@/components/layout/Curtain";
import { Wordmark } from "@/components/layout/Wordmark";
import { creditLine } from "@/content/credits";
import { footer, isTodo, nav, site } from "@/content/site";

const linkClass = "flex min-h-11 w-fit items-center hover:underline underline-offset-4";

/** The one ink block on every page. */
export function Footer() {
  const socials = site.socials.filter((s) => !isTodo(s.href));

  return (
    <footer className="site-footer invert-section px-page pt-16 md:pt-24 lg:pt-20">
      <Curtain />
      {/* lg+: the tagline and the columns share one row, so the whole footer fits
          in the viewport and can sit under the page (Curtain). */}
      <div className="grid-12 text-meta gap-y-10">
        <p className="text-heading col-span-12 mb-4 md:col-span-9 md:col-start-2 lg:text-title lg:col-span-5 lg:col-start-2 lg:mb-0">
          {site.tagline}
        </p>

        <div className="col-span-12 sm:col-span-6 md:col-span-4 md:col-start-2 lg:col-span-3 lg:col-start-7">
          <p className="text-muted">{footer.labels.email}</p>
          <a href={`mailto:${site.contact.email}`} className={`${linkClass} text-lead lg:text-body`}>
            {site.contact.email}
          </a>
        </div>

        <div className="col-span-6 md:col-span-3 lg:col-span-2">
          <p className="text-muted">{footer.labels.studio}</p>
          <p className="mt-3">{site.location}</p>
        </div>

        <nav aria-label="Footer" className="col-span-6 md:col-span-2 lg:col-span-1">
          <p className="text-muted">{footer.labels.pages}</p>
          <ul className="mt-1">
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
            <ul className="mt-1">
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

      <Wordmark />

      <div className="text-meta text-muted flex flex-wrap items-center justify-between gap-x-6 border-t border-hairline py-2">
        <span>{footer.copyright}</span>
        <span className="order-last w-full pb-1 sm:order-none sm:w-auto sm:pb-0">{creditLine}</span>
        <BackToTop />
      </div>
    </footer>
  );
}
