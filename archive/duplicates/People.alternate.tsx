import { about } from "@/content/site";

/** Who runs the studio: a heading and two short paragraphs, text only. */
export function People() {
  const { heading, body } = about.people;
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-8">
        <h2 className="text-heading col-span-12 md:col-span-5 md:col-start-2">{heading}</h2>
        <div className="col-span-12 md:col-span-5 md:col-start-8 md:pt-3">
          <p className="text-lead max-w-[38ch]">{body[0]}</p>
          <p className="text-muted mt-6 max-w-[52ch]">{body[1]}</p>
        </div>
      </div>
    </section>
  );
}
