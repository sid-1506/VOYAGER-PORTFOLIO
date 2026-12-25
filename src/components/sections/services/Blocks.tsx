import Link from "next/link";
import type { ReactNode } from "react";
import { TextLink } from "@/components/ui/TextLink";
import type { Question } from "@/content/service-pages";

/** A section on paper: heading on the left, content on the right, as in About. */
export function Block({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-10">
        <h2 className="text-title col-span-12 md:col-span-4 md:col-start-2">{heading}</h2>
        <div className="col-span-12 md:col-span-6 md:col-start-7">{children}</div>
      </div>
    </section>
  );
}

const row = "border-t border-hairline py-5 last:border-b";

/** Titled points between hairlines. `ordered` when the order matters. */
export function Points({ items, ordered = false }: { items: readonly { title: string; body: string }[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List>
      {items.map((item) => (
        <li key={item.title} className={row}>
          <h3 className="font-medium">{item.title}</h3>
          <p className="text-muted mt-1.5 max-w-[60ch]">{item.body}</p>
        </li>
      ))}
    </List>
  );
}

/** Plain sentences between hairlines. */
export function Lines({ items }: { items: readonly string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item} className={row}>
          <p className="max-w-[60ch]">{item}</p>
        </li>
      ))}
    </ul>
  );
}

/** Questions as headings with the answer under each: always open, always in the HTML. */
export function Questions({ items }: { items: readonly Question[] }) {
  return (
    <div>
      {items.map((item) => (
        <div key={item.q} className={row}>
          <h3 className="font-medium">{item.q}</h3>
          <p className="text-muted mt-1.5 max-w-[60ch]">{item.a}</p>
          {item.link ? (
            <TextLink href={item.link.href} className="mt-1">
              {item.link.label}
            </TextLink>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** Links to other pages of the site, large, between hairlines. */
export function PageLinks({ items }: { items: readonly { href: string; label: string; note: string }[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.href} className="border-t border-hairline last:border-b">
          <Link href={item.href} className="group block py-5">
            <span className="text-lead block transition-transform duration-500 ease-out-expo can-hover:group-hover:translate-x-2">
              {item.label}
            </span>
            <span className="text-meta text-muted mt-1 block">{item.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
