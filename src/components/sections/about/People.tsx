import { about } from "@/content/site";

/** Who runs Voyager: a heading and two short paragraphs, text only. */
export function People() {
  const { heading, body } = about.people;
  return (
    <section className="px-page pt-section">
      <div className="grid-12 gap-y-8">
        <h2 className="text-heading col-span-12 md:col-span-9 md:col-start-2">{heading}</h2>
        <div className="col-span-12 md:col-span-6 md:col-start-2">
          {body.map((text, i) => (
            <p key={i} className={`text-lead max-w-[38ch] ${i > 0 ? "text-muted mt-6" : ""}`}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
