import { about } from "@/content/site";

/**
 * Why the name. A giant numeral is allowed here because it is a real fact (the
 * launch year), not an index. Two columns.
 */
export function Story() {
  const { numeral, numeralCaption, lead, body } = about.story;
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-10">
        <div className="col-span-12 md:col-span-5 md:col-start-2">
          <p aria-hidden="true" className="text-display tabular-nums">
            {numeral}
          </p>
          <p className="text-meta text-muted mt-4 max-w-[30ch]">{numeralCaption}</p>
        </div>
        <div className="col-span-12 md:col-span-5 md:col-start-8 md:pt-4">
          <p className="text-lead max-w-[38ch]">{lead}</p>
          <p className="text-muted mt-8 max-w-[52ch]">{body}</p>
        </div>
      </div>
    </section>
  );
}
