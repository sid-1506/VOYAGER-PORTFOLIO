import { Field } from "@/components/brand/Field";
import { MaskText } from "@/components/motion/MaskText";
import { TitleStroke } from "@/components/motion/TitleStroke";
import { about } from "@/content/site";

/**
 * One giant word, then plain label columns (label left, values right) instead
 * of cards: Services on the left, Based and Working with stacked on the right.
 * v2: a small signal field glows at the right of the title.
 */
export function Intro() {
  const [servicesFact, ...rest] = about.facts;
  return (
    <section className="px-page relative isolate pt-[calc(var(--nav-h)+clamp(56px,10svh,128px))]">
      <Field className="vy-page-field" blobs={["blue", "soft", "core"]} drift />
      <div className="grid-12">
        <MaskText
          as="h1"
          lines={about.title}
          data-title-stroke=""
          className="text-display col-span-12 md:col-span-11 md:col-start-2"
        />
      </div>
      <TitleStroke />

      <dl className="grid-12 mt-20 gap-y-8 md:mt-28">
        <Fact {...servicesFact} className="md:col-span-5 md:col-start-2 md:row-span-2 md:row-start-1" />
        {rest.map((f, i) => (
          <Fact key={f.label} {...f} className={`md:col-span-5 md:col-start-8 ${i === 0 ? "md:row-start-1" : "md:row-start-2"}`} />
        ))}
      </dl>
    </section>
  );
}

function Fact({ label, values, className }: { label: string; values: readonly string[]; className: string }) {
  return (
    <div className={`col-span-12 grid grid-cols-subgrid content-start ${className}`}>
      <dt className="text-meta text-muted col-span-4 pt-0.5 md:col-span-2">{label}</dt>
      <dd className="col-span-8 md:col-span-3">
        <ul>
          {values.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </dd>
    </div>
  );
}
